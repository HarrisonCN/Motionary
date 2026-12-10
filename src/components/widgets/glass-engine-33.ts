/**
 * 17.33 liquid glass engine: the DOM half of the `mo-glass-*` family.
 *
 * - `glassify()` turns an element into refracting glass. Where the browser can run an SVG filter as a backdrop filter
 *   (Chromium), a lens map is drawn once per size on a canvas and the backdrop is pushed through it, so the rim bends and
 *   magnifies what is behind (optionally split into a hint of colour). Elsewhere the same element is frosted glass with
 *   the same rim light. Maps are cached by size, and nothing runs per frame.
 * - `createPop()` opens a panel out of its control: it grows from the control's shape (on a neck that stretches and
 *   snaps, poured from one edge, unfolded over the control, or rising), reverses smoothly when interrupted, and closes
 *   on Escape or an outside press with focus going back.
 * - `rovingList()` is the keyboard for menus and lists: arrows, Home / End, type-ahead, Enter / Space.
 * - `glassIcon()` draws the family's small stroke icons.
 */
import { caf, prefersReducedMotion, raf } from '../base';
import { createSpringGroup, type SpringGroup } from '../physics/spring-solver';
import { clamp, lensKey, lensPixels, placePanel, stepIndex, typeahead, type Align, type Side } from './glass-kit-33';
import { blobOf, liquidLayer, liquidOk, loopsPath, lookOf, type LiquidBlob, type LiquidLayer } from './glass-liquid-33';

const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;

/* ------------------------------------------------------------- support ------------------------------------------- */

let refracts: boolean | null = null;
/** Can this browser refract the backdrop (an SVG filter in `backdrop-filter`)? `<html data-mo-glass="flat">` turns it off. */
export function refractionOk(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mo-glass') === 'flat') return false;
  if (refracts !== null) return refracts;
  try {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\//.test(ua);
    refracts = chromium && typeof CSS !== 'undefined' && !!CSS.supports?.('backdrop-filter', 'blur(1px)');
  } catch {
    refracts = false;
  }
  return refracts;
}

/** Apple platforms show ⌘ for the shortcut modifier. */
export function isMac(): boolean {
  try {
    const p = (navigator as any).userAgentData?.platform || navigator.platform || navigator.userAgent;
    return /mac|iphone|ipad|ipod/i.test(p);
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------- defs ---------------------------------------------- */

let defsRoot: SVGSVGElement | null = null;
function defs(): SVGSVGElement {
  if (defsRoot && defsRoot.isConnected) return defsRoot;
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('width', '0');
  s.setAttribute('height', '0');
  s.setAttribute('class', 'usa-lg-defs');
  s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.append(s);
  defsRoot = s;
  return s;
}

const maps = /*#__PURE__*/ new Map<string, string>();
/** The lens map of a size as a data URL (cached; at most 256 px on the long side). */
function lensUrl(w: number, h: number, r: number, bezel: number): string {
  const key = lensKey(w, h, r, bezel);
  const hit = maps.get(key);
  if (hit) return hit;
  const res = Math.min(1, 256 / Math.max(w, h, 1));
  const { data, width, height } = lensPixels(w, h, r, bezel, res);
  let url = '';
  try {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(width, height);
      img.data.set(data);
      ctx.putImageData(img, 0, 0);
      url = c.toDataURL('image/png');
    }
  } catch {
    url = '';
  }
  if (maps.size > 160) maps.delete(maps.keys().next().value as string);
  maps.set(key, url);
  return url;
}

/* ------------------------------------------------------------- glass --------------------------------------------- */

export interface GlassOpts {
  /** Displacement in px at the rim (default 18). */
  strength?: number;
  /** Width of the bent rim in px (default: 40 % of the short side, 6–36). */
  bezel?: number;
  /** Colour split at the rim, 0–0.4 (default 0.08). */
  dispersion?: number;
  /** Corner radius in px; default: the element's computed radius. */
  radius?: number;
}

export interface GlassHandle {
  readonly refracts: boolean;
  /** Re-read the size and radius now. */
  refresh(): void;
  set(opts: GlassOpts): void;
  dispose(): void;
}

/**
 * Make `el` refracting glass. Its CSS (class `usa-lg-glass`) gives the frost, tint and rim; this adds the bend. The
 * filter follows the element's layout size (transforms do not rebuild it, so a spring that scales the glass is free).
 */
export function glassify(el: HTMLElement, opts: GlassOpts = {}): GlassHandle {
  let o = { ...opts };
  if (!refractionOk() || typeof ResizeObserver === 'undefined') {
    el.setAttribute('data-lg', 'frost');
    return { refracts: false, refresh() {}, set(n) { o = { ...o, ...n }; }, dispose() { el.removeAttribute('data-lg'); } };
  }
  const id = `usa-lg-f${++uid}`;
  const filter = document.createElementNS(SVG, 'filter');
  filter.id = id;
  for (const [k, v] of Object.entries({ filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: '0', y: '0' })) filter.setAttribute(k, v);
  defs().append(filter);
  el.setAttribute('data-lg', 'refract');
  let w = 0;
  let h = 0;
  let r = -1;
  let frame = 0;
  const build = () => {
    frame = 0;
    const nw = Math.round(el.offsetWidth);
    const nh = Math.round(el.offsetHeight);
    if (!nw || !nh) return;
    const cr = o.radius ?? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
    const nr = Math.min(cr, nw / 2, nh / 2);
    if (Math.abs(nw - w) < 2 && Math.abs(nh - h) < 2 && Math.abs(nr - r) < 1 && filter.childNodes.length) return;
    w = nw;
    h = nh;
    r = nr;
    const bezel = o.bezel ?? clamp(Math.min(w, h) * 0.4, 6, 36);
    const strength = o.strength ?? 18;
    const disp = clamp(o.dispersion ?? 0.08, 0, 0.4);
    filter.setAttribute('width', String(w));
    filter.setAttribute('height', String(h));
    const parts: string[] = [`<feImage href="${lensUrl(w, h, r, bezel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>`];
    const dm = (scale: number, out: string) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="${out}"/>`;
    if (disp > 0.005) {
      parts.push(dm(strength * (1 - disp), 'dr'), dm(strength, 'dg'), dm(strength * (1 + disp), 'db'));
      parts.push('<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>');
      parts.push('<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>');
      parts.push('<feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>');
      parts.push('<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>');
    } else parts.push(dm(strength, 'out'));
    // innerHTML on an SVG element parses as SVG
    filter.innerHTML = parts.join('');
    el.style.setProperty('--lg-filter', `url(#${id})`);
  };
  const schedule = () => {
    if (!frame) frame = raf(build, el);
  };
  const ro = new ResizeObserver(schedule);
  ro.observe(el);
  build();
  return {
    refracts: true,
    refresh: build,
    set(n) {
      o = { ...o, ...n };
      w = h = 0;
      schedule();
    },
    dispose() {
      ro.disconnect();
      if (frame) caf(frame);
      filter.remove();
      el.style.removeProperty('--lg-filter');
      el.removeAttribute('data-lg');
    },
  };
}

/** Light the glass where a press lands (`--lg-px` / `--lg-py`, the CSS draws a glow that fades). */
export function pressLight(el: HTMLElement, e: { clientX: number; clientY: number } | null): void {
  const r = el.getBoundingClientRect();
  const x = e && r.width ? ((e.clientX - r.left) / r.width) * 100 : 50;
  const y = e && r.height ? ((e.clientY - r.top) / r.height) * 100 : 50;
  el.style.setProperty('--lg-px', `${x.toFixed(1)}%`);
  el.style.setProperty('--lg-py', `${y.toFixed(1)}%`);
  el.removeAttribute('data-lit');
  void el.offsetWidth;
  el.setAttribute('data-lit', '');
}

/** The specular sheen follows the pointer over `el` (and rests in the top-left corner). */
export function sheen(el: HTMLElement, listen: (t: EventTarget, type: string, fn: (e: any) => void) => void): void {
  listen(el, 'pointermove', (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    el.style.setProperty('--lg-hx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--lg-hy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  });
  listen(el, 'pointerleave', () => {
    el.style.removeProperty('--lg-hx');
    el.style.removeProperty('--lg-hy');
  });
}

/* ------------------------------------------------------------- tempo --------------------------------------------- */

export type Tempo = 'default' | 'quick';
let pageTempo: Tempo = 'default';
/** The page-wide tempo of glass openings (a component's own `tempo` wins). */
export function setGlassTempo(t: Tempo): void {
  pageTempo = t === 'quick' ? 'quick' : 'default';
}
export function tempoOf(el: Element): Tempo {
  const t = el.getAttribute('tempo');
  return t === 'quick' || t === 'default' ? t : pageTempo;
}
/** Open / close durations in ms for a tempo (0 under reduced motion). */
export function durations(t: Tempo, base: [number, number] = [520, 380]): [number, number] {
  if (prefersReducedMotion()) return [0, 0];
  return t === 'quick' ? [250, 200] : base;
}

export const SPRING_OUT = 'cubic-bezier(.3,1.35,.5,1)';
export const SOFT_OUT = 'cubic-bezier(.22,1,.36,1)';
export const SOFT_IN = 'cubic-bezier(.5,0,.75,0)';

/* ------------------------------------------------------------- pop ----------------------------------------------- */

export type PopMode = 'neck' | 'pour' | 'center' | 'edge';
export interface PopOpts {
  trigger: HTMLElement;
  panel: HTMLElement;
  /** Where the motion starts from (default: the trigger). */
  anchor?: () => HTMLElement;
  mode: PopMode;
  side?: Side;
  align?: Align;
  gap?: number;
  tempo?: () => Tempo;
  matchWidth?: boolean;
  /** Close on an outside press / focus leaving (default true). */
  light?: boolean;
  /** Other elements that count as inside (a submenu). */
  inside?: () => Element[];
  onOpen?: () => void;
  onClose?: (reason: string) => void;
  /** Called while closing finishes (the panel is hidden). */
  onHidden?: () => void;
  durations?: [number, number];
}

export interface Pop {
  readonly isOpen: boolean;
  open(): void;
  close(reason?: string, focusBack?: boolean): void;
  toggle(): void;
  place(): void;
  dispose(): void;
}

const topLayer = (p: HTMLElement) => typeof (p as any).showPopover === 'function';

/**
 * A panel that grows out of its control. The panel is shown in the top layer where the browser has one (popover API),
 * else fixed; it is placed beside the control (flipping when there is no room) or over it (`center`).
 */
export function createPop(o: PopOpts): Pop {
  const { panel, trigger } = o;
  const anchorOf = () => (o.anchor ? o.anchor() : trigger);
  let open = false;
  let anim: Animation | null = null;
  let neck: HTMLElement | null = null;
  let offs: (() => void)[] = [];
  // liquid: the panel's glass and its control's are one body while it opens and closes
  let lq: { layer: LiquidLayer; s: SpringGroup | null; opening: boolean; joined: boolean; t0: number; d: number } | null = null;
  let fade: Animation | null = null;
  panel.hidden = true;
  if (topLayer(panel)) panel.setAttribute('popover', 'manual');
  panel.classList.add('usa-lg-pop');

  const place = () => {
    const a = anchorOf().getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    if (o.matchWidth) panel.style.width = `${Math.round(a.width)}px`;
    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    let x: number;
    let y: number;
    let side: Side = o.side || 'bottom';
    if (o.mode === 'center') {
      x = clamp(a.left + (a.width - w) / 2, 8, Math.max(8, vw - w - 8));
      // over the control: its centre (bottom = rises up from the control, top = drops from it)
      y = side === 'top' ? a.top + a.height - h : a.top;
      y = clamp(y, 8, Math.max(8, vh - h - 8));
    } else {
      const p = placePanel(a, w, h, vw, vh, side, o.align || 'center', o.gap ?? 12, true);
      x = p.x;
      y = p.y;
      side = p.side;
    }
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
    panel.setAttribute('data-side', side);
    // the control's box in the panel's own coordinates: where the glass starts
    const ax = a.left - x;
    const ay = a.top - y;
    panel.style.setProperty('--pop-ax', `${ax}px`);
    panel.style.setProperty('--pop-ay', `${ay}px`);
    return { a, x, y, w, h, side, ax, ay };
  };

  const startClip = (g: ReturnType<typeof place>): string => {
    const { a, w, h, side, ax, ay } = g;
    const tr = parseFloat(getComputedStyle(anchorOf()).borderTopLeftRadius) || a.height / 2;
    const ins = (t: number, r: number, b: number, l: number, rad: number) => `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
    if (o.mode === 'center') {
      // exactly the control's shape, inside the panel
      return ins(ay, w - ax - a.width, h - ay - a.height, ax, tr);
    }
    if (o.mode === 'neck') {
      // a small bud at the edge that faces the control, centred on it
      const cx = clamp(ax + a.width / 2, 0, w);
      const cy = clamp(ay + a.height / 2, 0, h);
      const bud = 18;
      if (side === 'bottom') return ins(0, w - cx - bud, h - bud * 1.4, cx - bud, bud);
      if (side === 'top') return ins(h - bud * 1.4, w - cx - bud, 0, cx - bud, bud);
      if (side === 'right') return ins(cy - bud, w - bud * 1.4, h - cy - bud, 0, bud);
      return ins(cy - bud, 0, h - cy - bud, w - bud * 1.4, bud);
    }
    // pour / edge: a strip as wide as the control along the edge that faces it
    const l = clamp(ax, 0, w);
    const rgt = clamp(w - ax - a.width, 0, w);
    const t = clamp(ay, 0, h);
    const btm = clamp(h - ay - a.height, 0, h);
    const thin = Math.min(a.height, 40);
    if (side === 'bottom') return ins(0, rgt, h - thin, l, tr);
    if (side === 'top') return ins(h - thin, rgt, 0, l, tr);
    if (side === 'right') return ins(t, w - thin, btm, 0, tr);
    return ins(t, 0, btm, w - thin, tr);
  };

  const showNeck = (g: ReturnType<typeof place>, dur: number) => {
    if (o.mode !== 'neck' || !dur) return;
    const a = g.a;
    neck?.remove();
    neck = document.createElement('div');
    neck.className = 'usa-lg-neck';
    neck.setAttribute('aria-hidden', 'true');
    const vertical = g.side === 'top' || g.side === 'bottom';
    const cx = a.left + a.width / 2;
    const cy = a.top + a.height / 2;
    if (vertical) {
      const top = g.side === 'bottom' ? a.top + a.height - 6 : g.y + g.h - 6;
      const bottom = g.side === 'bottom' ? g.y + 6 : a.top + 6;
      Object.assign(neck.style, { left: `${cx - 14}px`, top: `${top}px`, width: '28px', height: `${Math.max(4, bottom - top)}px` });
    } else {
      const left = g.side === 'right' ? a.left + a.width - 6 : g.x + g.w - 6;
      const right = g.side === 'right' ? g.x + 6 : a.left + 6;
      Object.assign(neck.style, { left: `${left}px`, top: `${cy - 14}px`, width: `${Math.max(4, right - left)}px`, height: '28px' });
      neck.setAttribute('data-h', '');
    }
    const host = panel.parentElement || document.body;
    host.append(neck);
    if (topLayer(neck)) {
      neck.setAttribute('popover', 'manual');
      try {
        (neck as any).showPopover();
      } catch {
        /* not connected */
      }
    }
    const axis = vertical ? 'scaleY' : 'scaleX';
    const cross = vertical ? 'scaleX' : 'scaleY';
    const n = neck;
    const a1 = n.animate(
      [
        { transform: `${axis}(0) ${cross}(.6)`, opacity: 1, offset: 0 },
        { transform: `${axis}(1) ${cross}(.9)`, opacity: 1, offset: 0.45 },
        { transform: `${axis}(1) ${cross}(.18)`, opacity: 0.9, offset: 0.7 },
        { transform: `${axis}(1) ${cross}(0)`, opacity: 0, offset: 1 },
      ],
      { duration: dur * 1.1, easing: 'ease-out', fill: 'forwards' },
    );
    a1.onfinish = () => n.remove();
  };


  /* ---- liquid: the panel is a body of glass that swells out of its control and the neck between them snaps ---- */

  const smooth = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  /** Where the body starts (and goes back to): a bud inside the control (neck) or the control's own outline. */
  const startBlob = (a: LiquidBlob, p: LiquidBlob, side: Side): LiquidBlob => {
    if (o.mode !== 'neck') return { ...a };
    const vertical = side === 'top' || side === 'bottom';
    const w = vertical ? Math.min(a.w, p.w) * 0.55 : a.h * 0.9;
    const h = vertical ? a.h * 0.8 : Math.min(a.h, p.h) * 0.8;
    return { x: a.x + (a.w - w) / 2, y: a.y + (a.h - h) / 2, w, h, r: Math.min(w, h) / 2 };
  };
  const edges = (b: LiquidBlob) => ({ l: b.x, t: b.y, r: b.x + b.w, b: b.y + b.h });

  const liquidStart = () => {
    if (lq) return;
    const host = panel.parentElement || document.body;
    const layer = liquidLayer(host, { fixed: true, shadow: true });
    panel.before(layer.el);
    lq = { layer, s: null, opening: true, joined: true, t0: 0, d: 1 };
    layer.show(true);
  };
  const liquidEnd = () => {
    if (!lq) return;
    lq.s?.stop();
    lq.layer.dispose();
    lq = null;
    panel.removeAttribute('data-liquid');
    panel.style.clipPath = '';
    trigger.removeAttribute('data-lg-morph');
  };

  const runLiquid = (opening: boolean, dOpen: number, dClose: number) => {
    if (!lq) return;
    const L = lq;
    const g = place();
    const pr = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
    if (!panel.hasAttribute('data-liquid')) {
      L.layer.look(lookOf(panel));
      panel.setAttribute('data-liquid', '');
    }
    L.layer.el.style.visibility = '';
    const A = blobOf(anchorOf());
    const P: LiquidBlob = { x: g.x, y: g.y, w: g.w, h: g.h, r: pr };
    const S = startBlob(A, P, g.side);
    const from = edges(S);
    const to = edges(P);
    const vertical = g.side === 'top' || g.side === 'bottom';
    // the edge that runs ahead and the one that follows
    const lead = g.side === 'bottom' ? 'b' : g.side === 'top' ? 't' : g.side === 'right' ? 'r' : 'l';
    const trail = ({ b: 't', t: 'b', r: 'l', l: 'r' } as const)[lead];
    const center = o.mode === 'center';
    const kMax = o.mode === 'neck' ? 2 * (o.gap ?? 12) + 34 : center ? 22 : 2 * (o.gap ?? 12) + 18;
    if (center) trigger.toggleAttribute('data-lg-morph', opening);
    L.opening = opening;
    L.t0 = performance.now();
    L.d = opening ? dOpen : dClose;
    const frame = (v: Record<string, number>) => {
      const body: LiquidBlob = { x: v.l, y: v.t, w: v.r - v.l, h: v.b - v.t, r: 0 };
      // how far the body has come out, by the edge that follows
      const span = to[trail] - from[trail];
      const prog = Math.abs(span) > 0.5 ? clamp((v[trail] - from[trail]) / span, -0.2, 1.3) : clamp(vertical ? (body.h - S.h) / Math.max(1, P.h - S.h) : (body.w - S.w) / Math.max(1, P.w - S.w), -0.2, 1.3);
      body.r = Math.min(S.r + (P.r - S.r) * clamp(prog, 0, 1), body.w / 2, body.h / 2);
      // the neck holds while the body pulls away, then thins and snaps; closing, it forms again at once
      const el = (performance.now() - L.t0) / L.d;
      const k = L.opening ? kMax * (1 - smooth(0.6, 0.92, el)) : kMax * smooth(0, 0.35, el);
      const out = L.layer.draw([A, body], k, center ? [] : [A]);
      if (!out) return;
      panel.style.clipPath = `path("${loopsPath(out.loops, g.x, g.y)}")`;
      const joined = out.loops.length < 2;
      if (L.joined && !joined && L.opening) {
        // the neck snaps: both halves take the jolt
        const ax = vertical ? 'scaleY' : 'scaleX';
        trigger.animate([{ transform: 'none' }, { transform: `${ax}(1.06)` }, { transform: 'none' }], { duration: 380, easing: SOFT_OUT });
        L.s?.impulse({ [lead]: lead === 'b' || lead === 'r' ? 260 : -260 });
      }
      L.joined = joined;
    };
    const rest = () => {
      if (!lq || lq !== L) return;
      if (L.opening) {
        // settled: the panel's own glass takes over
        panel.removeAttribute('data-liquid');
        panel.style.clipPath = '';
        L.layer.el.style.visibility = 'hidden';
      } else {
        liquidEnd();
        hide();
      }
    };
    if (!L.s) {
      L.s = createSpringGroup(from, { owner: panel, onUpdate: frame, onRest: rest, always: true, precision: 0.05 });
      L.joined = true;
    }
    const s = L.s;
    if (opening) {
      const leadSpring = { duration: dOpen * 0.9, bounce: 0.3 };
      const trailSpring = { duration: dOpen, bounce: 0.12 };
      const crossSpring = { duration: dOpen * 1.05, bounce: 0.24 };
      const cross = vertical ? ['l', 'r'] : ['t', 'b'];
      s.set({ [lead]: to[lead] }, { spring: center ? crossSpring : leadSpring });
      s.set({ [trail]: to[trail] }, { spring: center ? crossSpring : trailSpring });
      s.set({ [cross[0]]: to[cross[0] as 'l'], [cross[1]]: to[cross[1] as 'r'] }, { spring: crossSpring });
    } else {
      if (!s.animating) s.jump(to);
      const back = edges(startBlob(blobOf(anchorOf()), P, g.side));
      s.set(back, { spring: { duration: dClose * 1.1, bounce: 0.04 } });
      L.joined = true;
    }
  };

  const items = () => Array.from(panel.querySelectorAll<HTMLElement>('[role="option"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[data-glass-item]'));

  const run = (opening: boolean) => {
    const [dOpen, dClose] = o.durations || durations(o.tempo ? o.tempo() : 'default');
    if (lq && dOpen) {
      runLiquid(opening, dOpen, dClose);
      if (opening) {
        fade?.cancel();
        fade = null;
        items().forEach((it, i) => {
          it.style.setProperty('--glass-i', String(i));
          it.animate([{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], {
            duration: dOpen * 0.6,
            delay: dOpen * 0.3 + Math.min(240, i * 30),
            easing: SOFT_OUT,
            fill: 'backwards',
          });
        });
      } else {
        fade?.cancel();
        fade = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(150, dClose * 0.4), easing: 'ease-out', fill: 'forwards' });
      }
      return;
    }
    const g = place();
    const from = startClip(g);
    const pr = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
    const to = `inset(0px 0px 0px 0px round ${pr}px)`;
    if (anim && anim.playState === 'running') {
      // interrupted: play the same path the other way from where it is now
      anim.reverse();
      panel.toggleAttribute('data-ending', !opening);
      return;
    }
    if (!dOpen) {
      panel.style.clipPath = '';
      if (!opening) hide();
      return;
    }
    const dur = opening ? dOpen : dClose;
    const lift = g.side === 'top' ? 6 : g.side === 'bottom' ? -6 : 0;
    const frames: Keyframe[] = [
      { clipPath: from, transform: `translateY(${lift}px) scale(.98)`, opacity: o.mode === 'neck' ? 0.6 : 1 },
      { clipPath: to, transform: 'translateY(0) scale(1)', opacity: 1 },
    ];
    anim = panel.animate(opening ? frames : frames.slice().reverse(), { duration: dur, easing: opening ? SPRING_OUT : SOFT_OUT, fill: 'both' });
    panel.toggleAttribute('data-ending', !opening);
    if (opening) {
      showNeck(g, dur);
      items().forEach((it, i) => {
        it.style.setProperty('--glass-i', String(i));
        it.animate([{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], {
          duration: dur * 0.6,
          delay: Math.min(dur * 0.5, 40 + i * 28),
          easing: SOFT_OUT,
          fill: 'backwards',
        });
      });
    }
    const mine = anim;
    mine.onfinish = () => {
      if (anim !== mine) return;
      anim = null;
      if (panel.hasAttribute('data-ending')) hide();
      else {
        mine.cancel();
        panel.style.clipPath = '';
      }
    };
  };

  const hide = () => {
    anim?.cancel();
    anim = null;
    liquidEnd();
    fade?.cancel();
    fade = null;
    panel.removeAttribute('data-ending');
    panel.removeAttribute('data-open');
    if (topLayer(panel)) {
      try {
        (panel as any).hidePopover();
      } catch {
        /* already hidden */
      }
    }
    panel.hidden = true;
    o.onHidden?.();
  };

  const within = (t: Node) => panel.contains(t) || trigger.contains(t) || (o.inside ? o.inside().some((el) => el.contains(t)) : false);
  const onDoc = (e: Event) => {
    const t = e.target as Node;
    if (within(t)) return;
    api.close('outside', false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      api.close('escape', true);
    }
  };
  const onFocusOut = (e: FocusEvent) => {
    const t = e.relatedTarget as Node | null;
    if (!t || within(t)) return;
    api.close('focus-out', false);
  };
  const onScroll = () => {
    if (open && !anim) place();
  };

  const api: Pop = {
    get isOpen() {
      return open;
    },
    open() {
      if (open) return;
      open = true;
      // the liquid surface goes into the top layer first, so the panel's content lies over it
      const [dOpen] = o.durations || durations(o.tempo ? o.tempo() : 'default');
      if (dOpen && !anim && liquidOk()) liquidStart();
      panel.hidden = false;
      if (topLayer(panel)) {
        try {
          (panel as any).showPopover();
        } catch {
          /* not connected */
        }
      }
      panel.setAttribute('data-open', '');
      trigger.setAttribute('aria-expanded', 'true');
      run(true);
      offs = [];
      const on = (t: EventTarget, type: string, fn: any, opt?: any) => {
        t.addEventListener(type, fn, opt);
        offs.push(() => t.removeEventListener(type, fn, opt));
      };
      if (o.light !== false) {
        on(document, 'pointerdown', onDoc, true);
        on(panel, 'focusout', onFocusOut);
      }
      on(panel, 'keydown', onKey);
      on(window, 'resize', onScroll);
      on(window, 'scroll', onScroll, true);
      o.onOpen?.();
    },
    close(reason = 'close', focusBack = true) {
      if (!open) return;
      open = false;
      offs.splice(0).forEach((f) => f());
      trigger.setAttribute('aria-expanded', 'false');
      run(false);
      if (focusBack) trigger.focus({ preventScroll: true });
      o.onClose?.(reason);
    },
    toggle() {
      if (open) api.close('toggle', true);
      else api.open();
    },
    place() {
      if (open) place();
    },
    dispose() {
      offs.splice(0).forEach((f) => f());
      anim?.cancel();
      neck?.remove();
      liquidEnd();
      fade?.cancel();
      open = false;
    },
  };
  return api;
}

/* ------------------------------------------------------------- lists --------------------------------------------- */

export interface Roving {
  items(): HTMLElement[];
  focus(i: number): void;
  current(): number;
}

/**
 * Roving focus over `selector` inside `root`: arrows (vertical, or horizontal with `horizontal`), Home / End and
 * type-ahead move; Enter / Space call `activate`. Disabled items (`aria-disabled="true"` or `disabled`) are skipped.
 */
export function rovingList(root: HTMLElement, selector: string, listen: (t: EventTarget, type: string, fn: (e: any) => void) => void, activate: (el: HTMLElement, e: KeyboardEvent) => void, opts: { horizontal?: boolean; both?: boolean; wrap?: boolean; skipDisabled?: boolean } = {}): Roving {
  const items = () => Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.closest('[hidden]') || el.closest('[hidden]') === null);
  const off = (el: HTMLElement) => opts.skipDisabled !== false && (el.getAttribute('aria-disabled') === 'true' || (el as HTMLButtonElement).disabled);
  let cur = -1;
  const focus = (i: number) => {
    const list = items();
    if (!list.length) return;
    cur = clamp(i, 0, list.length - 1);
    list.forEach((el, k) => (el.tabIndex = k === cur ? 0 : -1));
    list[cur].focus({ preventScroll: false });
  };
  let buf = '';
  let bufT = 0;
  listen(root, 'keydown', (e: KeyboardEvent) => {
    const list = items();
    if (!list.length) return;
    const i = Math.max(0, list.indexOf(document.activeElement as HTMLElement));
    const dis = list.map(off);
    const next = opts.horizontal ? ['ArrowRight'] : ['ArrowDown'];
    const prev = opts.horizontal ? ['ArrowLeft'] : ['ArrowUp'];
    if (opts.both) {
      next.push('ArrowRight', 'ArrowDown');
      prev.push('ArrowLeft', 'ArrowUp');
    }
    if (next.includes(e.key)) {
      e.preventDefault();
      focus(stepIndex(dis, i, 1, opts.wrap !== false));
    } else if (prev.includes(e.key)) {
      e.preventDefault();
      focus(stepIndex(dis, i, -1, opts.wrap !== false));
    } else if (e.key === 'Home') {
      e.preventDefault();
      focus(stepIndex(dis, -1, 1, false) < 0 ? 0 : dis.indexOf(false));
    } else if (e.key === 'End') {
      e.preventDefault();
      focus(dis.lastIndexOf(false));
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (list.includes(document.activeElement as HTMLElement)) {
        e.preventDefault();
        if (!off(list[i])) activate(list[i], e);
      }
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      buf = now - bufT > 700 ? e.key : buf + e.key;
      bufT = now;
      const labels = list.map((el) => el.getAttribute('data-label') || el.textContent || '');
      const j = typeahead(labels, dis, buf.length > 1 ? i - 1 : i, buf);
      if (j >= 0) {
        e.preventDefault();
        focus(j);
      }
    }
  });
  return { items, focus, current: () => cur };
}

/* ------------------------------------------------------------- icons --------------------------------------------- */

/** Stroke icons on a 24 grid (Motionary's own drawings). */
export const GLASS_ICONS: Record<string, string> = {
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8 5v14M16 5v14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
  'arrow-up': 'M12 19V5M6 11l6-6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  dot: 'M12 12h.01',
  chevron: 'M9 6l6 6-6 6',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6',
  mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z',
  archive: 'M4 6h16v4H4zM5.5 10v8.5h13V10M10 14h4',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13',
  share: 'M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12',
  folder: 'M3.5 6.5h6l2 2h9v10h-17z',
  tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8h.01',
  mail: 'M3.5 6h17v12h-17zM4 6.5l8 6 8-6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01',
  rows: 'M4 5h16v5H4zM4 14h16v5H4z',
  cursor: 'M5 4l6.5 16 2.3-6.7L20.5 11z',
  crop: 'M6 2.5V18h15.5M2.5 6H18v15.5',
  type: 'M5 6.5V4.5h14v2M12 4.5v15M9 19.5h6',
  layers: 'M12 3.5l9 5-9 5-9-5zM3 13l9 5 9-5',
  copy: 'M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4',
  branch: 'M6 3.5v11M6 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5c0 5-12 4-12 7',
  location: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  navigate: 'M20 4L4 11l7 2 2 7z',
  calendar: 'M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
  warning: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
  success: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
  zoomin: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M10.5 8v5M8 10.5h5',
  zoomout: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M8 10.5h5',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
  sparkle: 'M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  send: 'M4 12l16-8-6 16-2.5-6.5z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1.5-2-3.5-2.4.6-1.6-1L14.5 4h-5L9 6.6l-1.6 1L5 7 3 10.5 5 12l-2 1.5L5 17l2.4-.6 1.6 1 .5 2.6h5l.5-2.6 1.6-1 2.4.6 2-3.5z',
};

/** An icon as an inline SVG (`aria-hidden`), or null for an unknown name. */
export function glassIcon(name: string | null | undefined, size = 18): SVGSVGElement | null {
  const d = name ? GLASS_ICONS[name.trim().toLowerCase()] : undefined;
  if (!d) return null;
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'usa-lg-icon');
  const p = document.createElementNS(SVG, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', name === 'play' ? 'currentColor' : 'none');
  if (name === 'dot') p.setAttribute('stroke-width', '6');
  p.setAttribute('stroke', 'currentColor');
  if (!p.getAttribute('stroke-width')) p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  s.append(p);
  return s;
}

/** A spinner (CSS turns it). */
export function spinner(): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = 'usa-lg-spin';
  s.setAttribute('aria-hidden', 'true');
  return s;
}

/** A check mark that draws itself (CSS animates the stroke). */
export function checkMark(size = 18): SVGSVGElement {
  const s = glassIcon('check', size)!;
  s.classList.add('usa-lg-check');
  return s;
}

/** Split a label into letter spans (for labels that leave or arrive letter by letter); the text stays for readers. */
export function letters(text: string): HTMLSpanElement {
  const wrap = document.createElement('span');
  wrap.className = 'usa-lg-letters';
  wrap.setAttribute('aria-hidden', 'true');
  Array.from(text).forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch === ' ' ? ' ' : ch;
    s.style.setProperty('--li', String(i));
    wrap.append(s);
  });
  return wrap;
}

/** Swap a label letter by letter: the old one leaves upward with a blur while the new one rises in. */
export function swapLabel(slot: HTMLElement, text: string, ms = 400): void {
  if (slot.getAttribute('data-text') === text) return;
  slot.setAttribute('data-text', text);
  const sr = slot.querySelector('.usa-sr') as HTMLElement | null;
  if (sr) sr.textContent = text;
  const old = slot.querySelector('.usa-lg-letters') as HTMLElement | null;
  const next = letters(text);
  if (!old || prefersReducedMotion() || !ms) {
    old?.remove();
    slot.append(next);
    return;
  }
  const per = Math.min(28, ms / Math.max(4, text.length * 1.4));
  old.classList.add('usa-lg-out');
  Array.from(old.children).forEach((c, i) =>
    (c as HTMLElement).animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-40%)', filter: 'blur(3px)' }], { duration: ms * 0.45, delay: i * per * 0.5, easing: SOFT_IN, fill: 'forwards' }),
  );
  slot.append(next);
  Array.from(next.children).forEach((c, i) =>
    (c as HTMLElement).animate([{ opacity: 0, transform: 'translateY(45%)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: ms * 0.6, delay: ms * 0.2 + i * per, easing: SPRING_OUT, fill: 'backwards' }),
  );
  setTimeout(() => old.remove(), ms + 80);
}

/** A label slot: letters for the eye, a hidden copy for readers. */
export function labelSlot(text: string, cls = 'usa-lg-label'): HTMLSpanElement {
  const slot = document.createElement('span');
  slot.className = cls;
  slot.setAttribute('data-text', text);
  const sr = document.createElement('span');
  sr.className = 'usa-sr';
  sr.textContent = text;
  slot.append(sr, letters(text));
  return slot;
}

/* ------------------------------------------------------------- children ------------------------------------------ */

const KIDS = /*#__PURE__*/ new WeakMap<Element, Node[]>();
/** The host's own child nodes, taken once (later mounts reuse them; the component moves them where it needs them). */
export function keepChildren(host: Element): Node[] {
  let k = KIDS.get(host);
  if (!k) {
    k = Array.from(host.childNodes);
    KIDS.set(host, k);
  }
  return k;
}

/**
 * Keep the host's own children out of sight while the glass is mounted: they move into a hidden holder (still in the
 * document, so form controls and their click handlers keep working) and come back when the element unmounts. Returns
 * the function that puts them back.
 */
export function tuck(host: Element): () => void {
  const kids = keepChildren(host).filter((n) => n.parentNode === host);
  if (!kids.length) return () => undefined;
  const box = document.createElement('span');
  box.hidden = true;
  box.setAttribute('data-lg-kept', '');
  box.append(...kids);
  host.prepend(box);
  return () => {
    if (box.parentNode === host) box.replaceWith(...kids);
    else host.prepend(...kids);
  };
}

/** The plain text of the host's own children (taken once), trimmed and with runs of space collapsed. */
export function keepText(host: Element): string {
  return keepChildren(host)
    .map((n) => n.textContent || '')
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Element children of the kept nodes matching `sel`. */
export function keptElements<T extends Element = HTMLElement>(host: Element, sel = '*'): T[] {
  return keepChildren(host).filter((n): n is T => n.nodeType === 1 && (n as Element).matches(sel));
}
