/**
 * motionary/scroll-presets (17.28) — scroll-linked presets: a section, its children or its drawings move with the scroll
 * position, forwards and backwards, through a range you choose. One engine drives every preset:
 *
 * - **native** where the browser has view timelines (`ViewTimeline`): the animation runs on the compositor and is
 *   linked to scrolling by the browser itself, with no script per frame;
 * - **js** elsewhere, or when you ask for something the browser cannot do natively (a spring that lags behind the
 *   scroll, `once`, a mapping function, `onProgress`): a passive scroll listener sets the animation's time each frame.
 *
 * Both use the same keyframes, so the result looks the same. Scrolling is never taken over: nothing prevents, delays or
 * smooths the page's own scrolling. With reduced motion a preset shows a plain fade instead (`reduced: 'fade'`, the
 * default), shows the end state (`'static'`), or runs as usual (`'full'`, only when the motion is the content). Without
 * script or animation support the content simply stays as written, visible.
 *
 * ```ts
 * import { scrollPreset } from 'motionary/scroll-presets';
 * const handle = scrollPreset(document.querySelector('#features'), 'rise-stagger', { range: ['entry 0%', 'cover 45%'], stagger: 0.12 });
 * handle.destroy();
 * ```
 *
 * Or in markup, then `applyScrollPresets()`: `<section data-mo-scroll="tilt-in" data-mo-scroll-range="entry 0%, contain 30%">`.
 *
 * Options: `range` (start and end, each `<cover | contain | entry | exit> <percent>`; per preset default), `map`
 * (`linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `cubic-bezier(…)`, `steps(n)` or a function 0–1 → 0–1),
 * `stagger` (share of the range between one child and the next, 0–0.5), `intensity` (0–2; 1), `spring` (true or
 * { stiffness, damping }: the motion trails the scroll and settles), `once` (play forwards only), `engine`
 * (auto | native | js), `reduced` (fade | static | full), `media` ({ '(max-width: 600px)': { intensity: 0.5 } }),
 * `onProgress(p)`.
 */
import { caf, prefersReducedMotion, raf } from './base';
import { createSpring } from './physics/spring';

export type RangeName = 'cover' | 'contain' | 'entry' | 'exit';
export type RangeEdge = `${RangeName} ${number}%` | string;

export interface ScrollPresetOptions {
  range?: [RangeEdge, RangeEdge];
  map?: string | ((p: number) => number);
  stagger?: number;
  intensity?: number;
  spring?: boolean | { stiffness?: number; damping?: number };
  once?: boolean;
  engine?: 'auto' | 'native' | 'js';
  reduced?: 'fade' | 'static' | 'full';
  media?: Record<string, Partial<Omit<ScrollPresetOptions, 'media'>>>;
  onProgress?: (progress: number) => void;
  /** Preset-specific settings (e.g. `direction` for `mask-wipe`). */
  [key: string]: unknown;
}

/** One moving part of a preset: what moves, its keyframes, and (optionally) another element whose scroll drives it. */
export interface PresetTarget {
  el: Element;
  keyframes: Keyframe[];
  /** The element whose position in the viewport drives this target (default: the preset's element). */
  subject?: Element;
  /** Index in the stagger order (default: its position in the list). */
  order?: number;
}

export interface ScrollPresetDefinition {
  name: string;
  description: string;
  /** Default range. */
  range: [RangeEdge, RangeEdge];
  /** Default stagger between targets. */
  stagger?: number;
  /** Build the moving parts for an element; `k` is the intensity. */
  targets(el: Element, k: number, options: ScrollPresetOptions): PresetTarget[];
  /** Style set on the element while the preset is on (and removed after), e.g. a perspective. */
  setup?(el: Element, options: ScrollPresetOptions): () => void;
}

export interface ScrollPresetHandle {
  readonly engine: 'native' | 'js' | 'static';
  /** Last progress (0–1) of the whole range (js engine; the native engine reports −1). */
  readonly progress: number;
  /** Re-measure (after a layout change the preset could not see). */
  refresh(): void;
  destroy(): void;
}

/* ------------------------------------------------------------------ pure helpers (exported for tests) */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Parse `"entry 25%"` → ['entry', 0.25]; a bare name means 0%, a bare percent means `cover`. */
export function parseEdge(edge: RangeEdge): [RangeName, number] {
  const m = /^\s*(cover|contain|entry|exit)?\s*(-?[\d.]+%?)?\s*$/.exec(String(edge ?? ''));
  if (!m) return ['cover', 0];
  const name = (m[1] as RangeName) || 'cover';
  const pct = m[2] ? parseFloat(m[2]) / 100 : 0;
  return [name, Number.isFinite(pct) ? pct : 0];
}

/**
 * The element's `top` (relative to the viewport) at which a range edge is reached, for an element `h` tall in a
 * viewport `vh` tall — the same geometry as CSS view timelines:
 * cover 0% = its top edge meets the bottom of the viewport; cover 100% = its bottom edge leaves at the top;
 * entry = cover 0% → fully in (or filling the view); exit = starting to leave → gone; contain = between the two.
 */
export function edgeTop(edge: RangeEdge, h: number, vh: number): number {
  const [name, p] = parseEdge(edge);
  const m = Math.min(h, vh);
  const containStart = vh - m;
  const containEnd = Math.min(0, vh - h);
  switch (name) {
    case 'entry':
      return vh - p * m;
    case 'exit':
      return containEnd - p * m;
    case 'contain':
      return containStart + p * (containEnd - containStart);
    default:
      return vh - p * (vh + h);
  }
}

/** Progress 0–1 through [start, end] for an element whose top is at `top`. */
export function rangeProgress(top: number, h: number, vh: number, start: RangeEdge, end: RangeEdge): number {
  const a = edgeTop(start, h, vh);
  const b = edgeTop(end, h, vh);
  return a === b ? (top <= b ? 1 : 0) : clamp01((a - top) / (a - b));
}

/**
 * Keyframes for target `i` of `n`, held at their first frame until its turn and at their last frame after it, so a
 * stagger lives inside the keyframes themselves and works the same on both engines. `easing` shapes its segment.
 */
export function staggerFrames(frames: Keyframe[], i: number, n: number, stagger: number, easing = 'linear'): Keyframe[] {
  if (!frames.length) return [];
  const s = Math.max(0, Math.min(0.5, stagger));
  const span = n > 1 ? Math.max(0.05, 1 - s * (n - 1)) : 1;
  const a = n > 1 ? Math.min(1 - span, i * s) : 0;
  const b = a + span;
  const last = frames.length - 1;
  const strip = (f: Keyframe): Keyframe => {
    const { offset: _o, easing: _e, composite: _c, ...rest } = f;
    return rest;
  };
  const out: Keyframe[] = [];
  if (a > 0) out.push({ ...strip(frames[0]), offset: 0 });
  frames.forEach((f, j) => {
    const own = typeof f.offset === 'number' ? f.offset : last ? j / last : 0;
    out.push({ ...strip(f), offset: +(a + own * (b - a)).toFixed(5), easing: j < last ? easing : 'linear' });
  });
  if (b < 1) out.push({ ...strip(frames[last]), offset: 1 });
  return out;
}

/** CSS easing for a `map` option, or null when it is a function (handled by the js engine). */
export function mapEasing(map: ScrollPresetOptions['map']): string | null {
  if (typeof map === 'function') return null;
  const m = String(map ?? 'linear').trim();
  return /^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|cubic-bezier\([^)]*\)|steps\([^)]*\)|linear\([^)]*\))$/.test(m) ? m : 'linear';
}

/** The order of grid cells by distance from the middle of the group (for `ripple-grid`). */
export function rippleOrder(rects: { x: number; y: number }[]): number[] {
  if (!rects.length) return [];
  const cx = rects.reduce((s, r) => s + r.x, 0) / rects.length;
  const cy = rects.reduce((s, r) => s + r.y, 0) / rects.length;
  const d = rects.map((r) => Math.hypot(r.x - cx, r.y - cy));
  const sorted = [...new Set(d.map((v) => Math.round(v)))].sort((a, b) => a - b);
  return d.map((v) => sorted.indexOf(Math.round(v)));
}

/* ------------------------------------------------------------------ presets */

const kids = (el: Element): Element[] => Array.from(el.children).filter((c) => !(c instanceof HTMLScriptElement || c instanceof HTMLTemplateElement));
const px = (v: number) => `${v.toFixed(2)}px`;

const DEFS: ScrollPresetDefinition[] = [
  {
    name: 'rise-stagger',
    description: 'Each child rises a short way and fades in, one after another, as the section comes into view.',
    range: ['entry 0%', 'cover 45%'],
    stagger: 0.1,
    targets: (el, k) => kids(el).map((c) => ({ el: c, keyframes: [{ opacity: 0, transform: `translateY(${px(36 * k)})` }, { opacity: 1, transform: 'none' }] })),
  },
  {
    name: 'tilt-in',
    description: 'A large picture lies tilted back and slightly small, and straightens up to face you as you scroll to it.',
    range: ['entry 0%', 'contain 20%'],
    setup: (el) => {
      const p = el.parentElement;
      if (!p) return () => undefined;
      const prev = p.style.perspective;
      if (!getComputedStyle(p).perspective || getComputedStyle(p).perspective === 'none') p.style.perspective = '1400px';
      return () => (p.style.perspective = prev);
    },
    targets: (el, k) => [{ el, keyframes: [{ transform: `rotateX(${(26 * k).toFixed(2)}deg) scale(${(1 - 0.08 * k).toFixed(3)}) translateY(${(4 * k).toFixed(2)}%)`, transformOrigin: '50% 100%', opacity: 0.6 }, { transform: 'none', transformOrigin: '50% 100%', opacity: 1 }] }],
  },
  {
    name: 'blur-focus',
    description: 'The element comes into focus: from soft and a little large to sharp and in place.',
    range: ['entry 10%', 'cover 40%'],
    targets: (el, k) => [{ el, keyframes: [{ filter: `blur(${px(12 * k)})`, transform: `scale(${(1 + 0.06 * k).toFixed(3)})`, opacity: 0.25 }, { filter: 'blur(0px)', transform: 'none', opacity: 1 }] }],
  },
  {
    name: 'mask-wipe',
    description: 'The element is uncovered by a straight edge that moves across it with the scroll (`direction`: left, right, up, down).',
    range: ['entry 0%', 'cover 50%'],
    targets: (el, _k, o) => {
      const dir = String(o.direction ?? 'right');
      const from = dir === 'left' ? 'inset(0 0 0 100%)' : dir === 'up' ? 'inset(100% 0 0 0)' : dir === 'down' ? 'inset(0 0 100% 0)' : 'inset(0 100% 0 0)';
      return [{ el, keyframes: [{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }] }];
    },
  },
  {
    name: 'fade-through',
    description: 'On the way out, the section steps back: it shrinks a little, dims and drifts up as the next one arrives.',
    range: ['exit 0%', 'exit 100%'],
    targets: (el, k) => [{ el, keyframes: [{ opacity: 1, transform: 'none' }, { opacity: Math.max(0, 1 - 0.65 * k), transform: `translateY(${(-6 * k).toFixed(2)}%) scale(${(1 - 0.06 * k).toFixed(3)})` }] }],
  },
  {
    name: 'ripple-grid',
    description: 'Tiles of a grid grow into place from the middle of the grid outwards, ring by ring.',
    range: ['entry 0%', 'cover 50%'],
    stagger: 0.08,
    targets: (el, k) => {
      const cs = kids(el);
      const order = rippleOrder(cs.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }));
      return cs.map((c, i) => ({ el: c, order: order[i], keyframes: [{ opacity: 0, transform: `scale(${(1 - 0.4 * k).toFixed(3)})` }, { opacity: 1, transform: 'none' }] }));
    },
  },
  {
    name: 'fan-out',
    description: 'The children start as a neat pile on top of the first one and deal out to their own places.',
    range: ['entry 20%', 'contain 30%'],
    stagger: 0.04,
    targets: (el, k) => {
      const cs = kids(el);
      if (!cs.length) return [];
      const a = cs[0].getBoundingClientRect();
      return cs.map((c, i) => {
        const r = c.getBoundingClientRect();
        const dx = (a.left + a.width / 2 - (r.left + r.width / 2)) * k;
        const dy = (a.top + a.height / 2 - (r.top + r.height / 2)) * k;
        const rot = ((i % 2 ? 1 : -1) * (2 + (i % 3) * 2) * k).toFixed(2);
        return { el: c, keyframes: [{ transform: `translate(${px(dx)}, ${px(dy)}) rotate(${rot}deg)` }, { transform: 'none' }] };
      });
    },
  },
  {
    name: 'drift-rows',
    description: 'Rows slide sideways in opposite directions for as long as they are on screen, like type on moving belts.',
    range: ['cover 0%', 'cover 100%'],
    stagger: 0,
    targets: (el, k) => kids(el).map((c, i) => {
      const d = (i % 2 ? -1 : 1) * 12 * k;
      return { el: c, keyframes: [{ transform: `translateX(${(-d).toFixed(2)}%)` }, { transform: `translateX(${d.toFixed(2)}%)` }] };
    }),
  },
  {
    name: 'counter-scale',
    description: 'The frame settles to size while the picture inside it pulls back from close up: two scales in opposite directions.',
    range: ['entry 0%', 'contain 40%'],
    targets: (el, k) => {
      const inner = el.firstElementChild;
      const out: PresetTarget[] = [{ el, keyframes: [{ transform: `scale(${(1 - 0.08 * k).toFixed(3)})` }, { transform: 'none' }] }];
      if (inner) out.push({ el: inner, order: 0, keyframes: [{ transform: `scale(${(1 + 0.22 * k).toFixed(3)})` }, { transform: 'none' }] });
      return out;
    },
    setup: (el) => {
      const h = el as HTMLElement;
      const prev = h.style.overflow;
      h.style.overflow = 'hidden';
      return () => (h.style.overflow = prev);
    },
  },
  {
    name: 'spin-in',
    description: 'Children swing in from a slight angle on the left and settle level, one after another.',
    range: ['entry 0%', 'cover 45%'],
    stagger: 0.09,
    targets: (el, k) => kids(el).map((c) => ({ el: c, keyframes: [{ opacity: 0, transform: `translateX(${(-8 * k).toFixed(2)}%) rotate(${(-10 * k).toFixed(2)}deg)` }, { opacity: 1, transform: 'none' }] })),
  },
  {
    name: 'outline-draw',
    description: 'Every line of the SVG drawings inside is drawn with the scroll, one after another, and undrawn on the way back.',
    range: ['entry 10%', 'contain 40%'],
    stagger: 0.06,
    targets: (el) =>
      Array.from(el.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect')).map((p) => {
        if (!p.getAttribute('pathLength')) p.setAttribute('pathLength', '1');
        (p as SVGElement).style.strokeDasharray = '1';
        return { el: p, keyframes: [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }] };
      }),
  },
  {
    name: 'sticky-stack',
    description: 'Cards stick at the top one after another; each one shrinks back and dims while the next slides over it.',
    range: ['entry 0%', 'entry 100%'],
    stagger: 0,
    setup: (el, o) => {
      const top = String(o.top ?? '12vh');
      const cs = kids(el) as HTMLElement[];
      const prev = cs.map((c) => [c.style.position, c.style.top, c.style.transformOrigin] as const);
      cs.forEach((c, i) => {
        c.style.position = 'sticky';
        c.style.top = `calc(${top} + ${i * 10}px)`;
        c.style.transformOrigin = '50% 0';
      });
      return () => cs.forEach((c, i) => ([c.style.position, c.style.top, c.style.transformOrigin] = prev[i]));
    },
    targets: (el, k) => {
      const cs = kids(el);
      // each card is driven by the card after it entering the view
      return cs.slice(0, -1).map((c, i) => ({ el: c, subject: cs[i + 1], keyframes: [{ transform: 'none', filter: 'brightness(1)' }, { transform: `scale(${(1 - 0.06 * k).toFixed(3)})`, filter: `brightness(${(1 - 0.25 * k).toFixed(3)})` }] }));
    },
  },
];

export const SCROLL_PRESETS: Record<string, ScrollPresetDefinition> = /*#__PURE__*/ Object.fromEntries(DEFS.map((d) => [d.name, d]));
export type ScrollPresetName = 'rise-stagger' | 'tilt-in' | 'blur-focus' | 'mask-wipe' | 'fade-through' | 'ripple-grid' | 'fan-out' | 'drift-rows' | 'counter-scale' | 'spin-in' | 'outline-draw' | 'sticky-stack';

/** Add or replace a preset. */
export function registerScrollPreset(def: ScrollPresetDefinition): void {
  if (def && typeof def.name === 'string' && typeof def.targets === 'function') SCROLL_PRESETS[def.name] = def;
}

/* ------------------------------------------------------------------ engine */

const hasViewTimeline = (): boolean => typeof (globalThis as any).ViewTimeline === 'function';

/** Keyframes for the reduced-motion choice: opacity only (if the preset fades at all), the end state, or unchanged. */
function reducedFrames(frames: Keyframe[], mode: ScrollPresetOptions['reduced']): Keyframe[] | null {
  if (mode === 'full') return frames;
  if (mode === 'static') return null;
  const first = frames[0]?.opacity;
  const last = frames[frames.length - 1]?.opacity;
  if (first === undefined && last === undefined) return null;
  return [{ opacity: first ?? 1 }, { opacity: last ?? 1 }];
}

/**
 * Link a preset to the scroll position of `el`. Returns a handle; call `destroy()` to remove every style and listener
 * it added. Safe to call during server rendering (it does nothing there).
 */
export function scrollPreset(el: Element | null | undefined, preset: ScrollPresetName | string | ScrollPresetDefinition, options: ScrollPresetOptions = {}): ScrollPresetHandle {
  const dead: ScrollPresetHandle = { engine: 'static', progress: 0, refresh: () => undefined, destroy: () => undefined };
  if (!el || typeof window === 'undefined' || typeof document === 'undefined') return dead;
  const def = typeof preset === 'string' ? SCROLL_PRESETS[preset] : preset;
  if (!def || typeof (el as HTMLElement).animate !== 'function') return dead;

  let teardown: () => void = () => undefined;
  let state: { engine: 'native' | 'js' | 'static'; progress: number } = { engine: 'static', progress: 0 };
  let refreshFn = () => undefined as void;

  const start = () => {
    teardown();
    // responsive overrides: the first matching media query wins over the base options
    let o: ScrollPresetOptions = { ...options };
    for (const [q, over] of Object.entries(options.media ?? {})) if (typeof matchMedia === 'function' && matchMedia(q).matches) o = { ...o, ...over };
    const k = Math.max(0, Math.min(2, Number(o.intensity ?? 1)));
    const [rs, re] = o.range ?? def.range;
    const stagger = Math.max(0, Math.min(0.5, Number(o.stagger ?? def.stagger ?? 0)));
    const reduced = prefersReducedMotion();
    const easing = mapEasing(o.map);
    const mapFn = typeof o.map === 'function' ? o.map : null;
    const undoSetup = !reduced || o.reduced === 'full' ? def.setup?.(el, o) ?? (() => undefined) : () => undefined;
    const raw = def.targets(el, k, o);
    const n = raw.length ? Math.max(...raw.map((t, i) => t.order ?? i)) + 1 : 0;
    const parts = raw
      .map((t, i) => {
        const base = reduced ? reducedFrames(t.keyframes, o.reduced ?? 'fade') : t.keyframes;
        if (!base) return null;
        return { ...t, frames: staggerFrames(base, t.order ?? i, n, stagger, easing ?? 'linear') };
      })
      .filter(Boolean) as (PresetTarget & { frames: Keyframe[] })[];
    if (!parts.length) {
      undoSetup();
      state = { engine: 'static', progress: 1 };
      return;
    }
    const wantJs = o.engine === 'js' || !!o.spring || !!o.once || !!mapFn || typeof o.onProgress === 'function';
    const native = !wantJs && o.engine !== 'js' && hasViewTimeline();

    if (native) {
      const VT = (globalThis as any).ViewTimeline;
      const timelines = new Map<Element, unknown>();
      const tl = (s: Element) => timelines.get(s) ?? (timelines.set(s, new VT({ subject: s, axis: 'block' })), timelines.get(s));
      const anims = parts.map((p) => {
        try {
          return (p.el as HTMLElement).animate(p.frames, { fill: 'both', duration: 'auto' as any, timeline: tl(p.subject ?? el) as any, rangeStart: rs, rangeEnd: re } as any);
        } catch {
          return null;
        }
      });
      if (anims.every(Boolean)) {
        state = { engine: 'native', progress: -1 };
        teardown = () => {
          anims.forEach((a) => a?.cancel());
          undoSetup();
        };
        refreshFn = () => undefined;
        return;
      }
      anims.forEach((a) => a?.cancel());
    }

    // js engine: paused animations whose time follows the scroll position
    const D = 1000;
    const anims = parts.map((p) => {
      const a = (p.el as HTMLElement).animate(p.frames, { duration: D, fill: 'both', easing: 'linear' });
      a.pause();
      return { a, subject: p.subject ?? el };
    });
    state = { engine: 'js', progress: 0 };
    const springCfg = typeof o.spring === 'object' ? o.spring : {};
    const subjects = [...new Set(anims.map((x) => x.subject))];
    const progressOf = new Map<Element, number>();
    const springs = new Map<Element, ReturnType<typeof createSpring>>();
    const apply = () => {
      for (const { a, subject } of anims) {
        let p = progressOf.get(subject) ?? 0;
        if (mapFn) p = clamp01(Number(mapFn(p)) || 0);
        a.currentTime = p * D;
      }
      const main = progressOf.get(el) ?? progressOf.get(subjects[0]) ?? 0;
      state.progress = main;
      o.onProgress?.(main);
    };
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 1;
      for (const s of subjects) {
        const r = s.getBoundingClientRect();
        let p = rangeProgress(r.top, r.height, vh, rs, re);
        if (o.once) p = Math.max(p, progressOf.get(s) ?? 0);
        if (o.spring && !reduced) {
          let sp = springs.get(s);
          if (!sp) {
            sp = createSpring({ value: p, spring: { stiffness: springCfg.stiffness ?? 140, damping: springCfg.damping ?? 22, precision: 0.0002 }, onUpdate: (v) => (progressOf.set(s, clamp01(v)), apply()) });
            springs.set(s, sp);
            progressOf.set(s, p);
          }
          sp.set(p);
        } else progressOf.set(s, p);
      }
      apply();
    };
    const schedule = () => {
      if (!frame) frame = raf(measure);
    };
    // passive, capture: inner scrolling boxes count too, and nothing here can block or slow the scroll
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule, { passive: true });
    measure();
    refreshFn = schedule;
    teardown = () => {
      caf(frame);
      frame = 0;
      window.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
      springs.forEach((s) => s.stop());
      anims.forEach(({ a }) => a.cancel());
      undoSetup();
    };
  };

  start();
  // re-run when the reduced-motion setting or a responsive query changes
  const queries = typeof matchMedia === 'function' ? ['(prefers-reduced-motion: reduce)', ...Object.keys(options.media ?? {})].map((q) => matchMedia(q)) : [];
  queries.forEach((q) => q.addEventListener?.('change', start));
  return {
    get engine() {
      return state.engine;
    },
    get progress() {
      return state.progress;
    },
    refresh: () => refreshFn(),
    destroy: () => {
      queries.forEach((q) => q.removeEventListener?.('change', start));
      teardown();
      teardown = () => undefined;
    },
  };
}

/** `data-mo-scroll-*` attributes → options. */
export function optionsFromAttributes(el: Element): ScrollPresetOptions {
  const o: ScrollPresetOptions = {};
  const a = (n: string) => el.getAttribute(`data-mo-scroll-${n}`);
  const range = a('range');
  if (range && range.includes(',')) {
    const [s, e] = range.split(',').map((x) => x.trim());
    o.range = [s, e];
  }
  for (const n of ['map', 'engine', 'reduced', 'direction', 'top'] as const) if (a(n) !== null) (o as Record<string, unknown>)[n] = a(n)!;
  for (const n of ['stagger', 'intensity'] as const) if (a(n) !== null && Number.isFinite(Number(a(n)))) o[n] = Number(a(n));
  if (a('spring') !== null) o.spring = true;
  if (a('once') !== null) o.once = true;
  return o;
}

const applied = /*#__PURE__*/ new WeakMap<Element, ScrollPresetHandle>();

/** Start the preset named in `data-mo-scroll` on every element under `root` that has one (once per element). Returns a stop function. */
export function applyScrollPresets(root: ParentNode = typeof document !== 'undefined' ? document : (null as any)): () => void {
  if (!root?.querySelectorAll) return () => undefined;
  const mine: Element[] = [];
  root.querySelectorAll('[data-mo-scroll]').forEach((el) => {
    if (applied.has(el)) return;
    applied.set(el, scrollPreset(el, el.getAttribute('data-mo-scroll') || '', optionsFromAttributes(el)));
    mine.push(el);
  });
  return () =>
    mine.forEach((el) => {
      applied.get(el)?.destroy();
      applied.delete(el);
    });
}
