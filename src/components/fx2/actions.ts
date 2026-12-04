/**
 * 17.30 — Actions pack (`motionary/fx/actions` = `motionary/components/fx-actions`): forty pieces of press feedback,
 * each one a recognisable metaphor for what the press did (copied, sent, archived, locked, muted …), plus three
 * persistent direct-manipulation behaviours (hold to confirm, swipe to dismiss, pull and spring back).
 *
 * Input: every one-shot effect is a `click` effect, so a mouse, a pen, a finger, Enter and Space all play it; nothing
 * needs hover. Effects that start at a point use the press point, or the centre of the element (or of its icon) when the
 * click came from the keyboard. The three persistent behaviours take pointer, touch and keyboard input and leave
 * vertical page scrolling to the browser (`touch-action: pan-y` while they are bound).
 *
 * What it is made with: every effect here is CSS — Web Animations on transform, opacity and clip-path, plus a few
 * `aria-hidden` layers (`data-usa-fx-layer`) that are removed when the effect ends. No canvas, no shader.
 * `ACTIONS_TECH` says so per effect.
 *
 * Reduced motion: one-shot effects replace their movement with a short dim of the element (no travel, no scaling);
 * `hold-fill` still shows its progress (it is information, not decoration) and `swipe-dismiss` / `pull-stretch`
 * follow the finger but come back without flying or bouncing.
 */
import type { EffectContext, EffectDefinition } from '../fx/registry';
import { registerEffects } from '../fx/registry';
import { onFrame, raf } from '../base';

/* ------------------------------------------------------------------ pure helpers (exported for tests) */

/** Clamp `v` to [lo, hi]; non-numbers give `fallback`. */
export function clampNum(v: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
}

/**
 * Where a press happened inside a box of `w` × `h`: the pointer position when the click came from a pointer
 * (`detail > 0` and inside the box), otherwise the centre. Keyboard clicks have `detail === 0`.
 */
export function pressPoint(ev: { clientX?: number; clientY?: number; detail?: number } | undefined, box: { left: number; top: number; width: number; height: number }): { x: number; y: number; fromPointer: boolean } {
  const cx = box.width / 2;
  const cy = box.height / 2;
  if (!ev || !(Number(ev.detail) > 0) || typeof ev.clientX !== 'number' || typeof ev.clientY !== 'number') return { x: cx, y: cy, fromPointer: false };
  const x = ev.clientX - box.left;
  const y = ev.clientY - box.top;
  if (x < 0 || y < 0 || x > box.width || y > box.height) return { x: cx, y: cy, fromPointer: false };
  return { x, y, fromPointer: true };
}

/** 3D tilt (degrees) that pushes the pressed point into the screen: pressing the right edge turns the right side away. */
export function tiltFor(x: number, y: number, w: number, h: number, max = 12): { rx: number; ry: number } {
  const dx = w > 0 ? Math.max(-1, Math.min(1, (x / w - 0.5) * 2)) : 0;
  const dy = h > 0 ? Math.max(-1, Math.min(1, (y / h - 0.5) * 2)) : 0;
  const r = (v: number) => Math.round(v * 100) / 100 + 0; // + 0: no -0
  return { rx: r(-dy * max), ry: r(dx * max) };
}

/** Unit vector pointing from the press point to the centre (the way a pressed object recoils); zero at the centre. */
export function recoilVector(x: number, y: number, w: number, h: number): { x: number; y: number } {
  const vx = w / 2 - x;
  const vy = h / 2 - y;
  const len = Math.hypot(vx, vy);
  if (len < Math.max(2, Math.min(w, h) * 0.05)) return { x: 0, y: 0 };
  const r = (v: number) => Math.round(v * 1000) / 1000 + 0;
  return { x: r(vx / len), y: r(vy / len) };
}

/** The order `sort-shuffle` moves children into: reversed, so every child (but a middle one) travels. */
export function shuffleOrder(n: number): number[] {
  return Array.from({ length: Math.max(0, n) }, (_, i) => n - 1 - i);
}

/** Offset of a dragged element under rubber-band resistance: free up to `free` px, then each further px counts for less. */
export function rubberBand(d: number, free: number, limit: number): number {
  const a = Math.abs(d);
  if (a <= free) return d;
  const extra = a - free;
  const room = Math.max(1, limit - free);
  return Math.sign(d) * (free + room * (1 - 1 / (extra / room + 1)));
}

/** A damped spring released at `x0`: its position after `t` seconds (period `period` s, settling in about `settle` s). */
export function springBack(x0: number, t: number, period = 0.42, settle = 0.7): number {
  if (t <= 0) return x0;
  const v = x0 * Math.exp((-t * 4.6) / settle) * Math.cos((2 * Math.PI * t) / period);
  return Math.abs(v) < 0.05 ? 0 : v;
}

/** Hold-to-confirm progress after `dtMs` more of holding (`held`) or of letting go (drains three times faster). */
export function holdProgress(p: number, dtMs: number, durationMs: number, held: boolean): number {
  const d = Math.max(1, durationMs);
  return Math.max(0, Math.min(1, p + (held ? dtMs / d : (-3 * dtMs) / d)));
}

/** Vertices of a five-pointed star centred in a 24 × 24 box (outer radius 11, inner 4.6), as an SVG `points` string. */
export function starPoints(outer = 11, inner = 4.6): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

/* ------------------------------------------------------------------ DOM helpers */

const NS = 'http://www.w3.org/2000/svg';

const colorOk = (v: unknown, fallback: string): string => {
  const s = String(v ?? '').trim();
  return s && typeof CSS !== 'undefined' && CSS.supports?.('color', s) ? s : fallback;
};

const held = /*#__PURE__*/ new WeakMap<HTMLElement, { count: number; position: string }>();
/** Make `el` a positioning context while an effect is on it; restore its own `position` afterwards. */
function hold(el: HTMLElement): () => void {
  let h = held.get(el);
  if (!h) {
    h = { count: 0, position: el.style.position };
    held.set(el, h);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  }
  h.count++;
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--h!.count) return;
    el.style.position = h!.position;
    held.delete(el);
  };
}

const once = (fn: () => void): (() => void) => {
  let done = false;
  return () => {
    if (!done) (done = true), fn();
  };
};

const isLayer = (n: Element) => n.hasAttribute('data-usa-fx-layer');

/** The element's icon: `[data-icon]`, else its first `svg` / `img`, else the element. */
function iconOf(el: HTMLElement): HTMLElement {
  const svg = Array.from(el.querySelectorAll('svg')).find((n) => !n.closest('[data-usa-fx-layer]'));
  return (el.querySelector('[data-icon]') || svg || el.querySelector('img') || el) as HTMLElement;
}

/** Copy of `el` for ghost layers: inert, hidden from assistive tech, without ids, names, embedded documents or media. */
function cloneForGhost(el: HTMLElement): HTMLElement {
  const g = el.cloneNode(true) as HTMLElement;
  g.querySelectorAll('[data-usa-fx-layer], iframe, video, audio, object, embed, script').forEach((n) => n.remove());
  for (const n of [g, ...Array.from(g.querySelectorAll<HTMLElement>('[id], [name], [tabindex], [autofocus]'))]) {
    n.removeAttribute('id');
    n.removeAttribute('name');
    n.removeAttribute('tabindex');
    n.removeAttribute('autofocus');
  }
  g.setAttribute('aria-hidden', 'true');
  g.setAttribute('inert', '');
  g.setAttribute('data-usa-fx-layer', 'ghost');
  return g;
}

/** What a one-shot effect builds with. */
interface Kit {
  el: HTMLElement;
  o: any;
  ctx: EffectContext;
  /** Border-box size. */
  w: number;
  h: number;
  /** Press point in the element's padding box (centre for keyboard clicks). */
  x: number;
  y: number;
  fromPointer: boolean;
  /** Effect duration in ms (`duration` option, clamped). */
  dur: number;
  /** Accent colour (`color` option, validated). */
  color: string;
  icon: HTMLElement;
  /** Centre of the icon in the element's padding box, and its smaller side. */
  ic: { x: number; y: number; s: number };
  layer(css: string, tag?: 'span' | 'svg'): HTMLElement;
  svg(css: string, viewBox: string): SVGSVGElement;
  shape(parent: SVGElement, tag: string, attrs: Record<string, string | number>): SVGElement;
  ghost(css?: string): HTMLElement;
  anim(target: Element, kf: Keyframe[], opt?: KeyframeAnimationOptions): Animation | null;
  /** Set an inline style for the duration of the effect; it is restored afterwards. */
  temp(target: HTMLElement | SVGElement, prop: string, value: string): void;
}

const DIM: Keyframe[] = [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }];

/**
 * Run a one-shot effect: build its layers and animations, then remove every layer and restore every style once they
 * all finish (or when the binding is cleaned up mid-way). Reduced motion: a short dim of the element instead.
 */
function shot(el: HTMLElement, o: any, ctx: EffectContext, defDur: number, build: (k: Kit) => void | Promise<void>, defColor = '#0a84ff'): Promise<void> {
  if (ctx.reduced) {
    const a = ctx.animate(el, DIM, { duration: 260, easing: 'ease-in-out' });
    return a ? a.finished.then(() => undefined, () => undefined) : Promise.resolve();
  }
  const release = hold(el);
  const layers: Element[] = [];
  const anims: Animation[] = [];
  const restores: Array<() => void> = [];
  const r = el.getBoundingClientRect();
  const p = pressPoint(ctx.event as MouseEvent | undefined, r);
  const icon = iconOf(el);
  const ir = icon === el ? r : icon.getBoundingClientRect();
  const ox = r.left + el.clientLeft;
  const oy = r.top + el.clientTop;
  const k: Kit = {
    el,
    o,
    ctx,
    w: r.width,
    h: r.height,
    x: p.x - el.clientLeft,
    y: p.y - el.clientTop,
    fromPointer: p.fromPointer,
    dur: clampNum(o.duration, 120, 4000, defDur),
    color: colorOk(o.color, defColor),
    icon,
    ic: { x: ir.left - ox + ir.width / 2, y: ir.top - oy + ir.height / 2, s: Math.max(8, Math.min(ir.width, ir.height)) },
    layer(css, tag = 'span') {
      const n = tag === 'svg' ? (document.createElementNS(NS, 'svg') as unknown as HTMLElement) : document.createElement('span');
      n.setAttribute('aria-hidden', 'true');
      n.setAttribute('data-usa-fx-layer', 'actions');
      n.setAttribute('style', 'position:absolute;pointer-events:none;display:block;box-sizing:border-box;margin:0;' + css);
      el.appendChild(n);
      layers.push(n);
      return n;
    },
    svg(css, viewBox) {
      const s = k.layer('overflow:visible;' + css, 'svg') as unknown as SVGSVGElement;
      s.setAttribute('viewBox', viewBox);
      s.setAttribute('focusable', 'false');
      return s;
    },
    shape(parent, tag, attrs) {
      const n = document.createElementNS(NS, tag);
      for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, String(v));
      parent.appendChild(n);
      return n;
    },
    ghost(css = '') {
      const g = cloneForGhost(el);
      g.style.cssText += `;position:absolute;left:${-el.clientLeft}px;top:${-el.clientTop}px;width:${r.width}px;height:${r.height}px;margin:0;box-sizing:border-box;pointer-events:none;z-index:2;transform:none;${css}`;
      el.appendChild(g);
      layers.push(g);
      return g;
    },
    anim(target, kf, opt = {}) {
      const a = ctx.animate(target, kf, { duration: k.dur, easing: 'cubic-bezier(.25,.8,.25,1)', ...opt });
      if (a) anims.push(a);
      return a;
    },
    temp(target, prop, value) {
      const st = (target as HTMLElement).style as unknown as Record<string, string>;
      const prev = st[prop];
      st[prop] = value;
      restores.push(() => (st[prop] = prev));
    },
  };
  const done = once(() => {
    for (const a of anims) if (a.playState !== 'finished') a.cancel();
    for (const n of layers) n.remove();
    for (const f of restores.reverse()) f();
    release();
  });
  ctx.onCleanup(done);
  return Promise.resolve()
    .then(() => build(k))
    .then(() => Promise.all(anims.map((a) => a.finished.catch(() => undefined))))
    .then(done, done);
}

/** A one-shot action effect. */
function fx(name: string, description: string, defaults: Record<string, unknown>, build: (k: Kit) => void | Promise<void>, defColor?: string): EffectDefinition {
  const defDur = Number(defaults.duration) || 700;
  return { name, kind: 'click', reduced: 'run', description, defaults, run: (el, o, ctx) => shot(el, o, ctx, defDur, build, defColor) };
}

const kids = (el: HTMLElement, max = 16): HTMLElement[] =>
  (Array.from(el.children) as HTMLElement[]).filter((c) => !isLayer(c) && c instanceof HTMLElement && getComputedStyle(c).display !== 'inline' && getComputedStyle(c).display !== 'none').slice(0, max);

const P = (px: number) => `${Math.round(px * 10) / 10}px`;

/* ------------------------------------------------------------------ one-shot effects */

// clipboard and editing

const copyStack = /*#__PURE__*/ fx('copy-stack', 'A copy lifts off the element and slides up and away, leaving the original in place — "copied".', { duration: 700 }, (k) => {
  const g = k.ghost('box-shadow:0 10px 24px rgba(0,0,0,.18)');
  k.anim(g, [{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(8px,-10px) scale(1.02)', opacity: 0.9, offset: 0.35 }, { transform: 'translate(22px,-30px) scale(1.03)', opacity: 0 }]);
  k.anim(k.el, [{ transform: 'none' }, { transform: 'scale(.97)', offset: 0.25 }, { transform: 'none' }], { duration: k.dur * 0.55 });
});

const pasteDrop = /*#__PURE__*/ fx('paste-drop', 'A copy drops in from above and merges into the element, which gives a little under it — "pasted".', { duration: 700 }, (k) => {
  const g = k.ghost();
  k.anim(g, [{ transform: `translateY(${P(-k.h * 0.5)}) scale(.94)`, opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 0.75, offset: 0.55, easing: 'ease-in' }, { transform: 'scale(1.02)', opacity: 0 }]);
  k.anim(k.el, [{ transform: 'none' }, { transform: 'none', offset: 0.52 }, { transform: 'translateY(2px) scaleY(.96)', offset: 0.64 }, { transform: 'none' }]);
});

const cutSnip = /*#__PURE__*/ fx('cut-snip', 'A dashed cut line runs corner to corner, then the cut-off corner lifts away from a faint gap and drops back — "cut".', { duration: 900 }, (k) => {
  const line = k.svg('inset:0;width:100%;height:100%;z-index:4', `0 0 ${Math.max(1, k.w)} ${Math.max(1, k.h)}`);
  k.shape(line, 'line', { x1: 0, y1: k.h, x2: k.w, y2: 0, stroke: k.color, 'stroke-width': 2, 'stroke-dasharray': '6 5', 'vector-effect': 'non-scaling-stroke' });
  k.anim(line, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.35 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.8 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }]);
  const tri = 'polygon(0 0, 100% 0, 0 100%)';
  const gap = k.layer(`inset:0;background:rgba(127,127,127,.22);clip-path:${tri};z-index:1`);
  const g = k.ghost(`clip-path:${tri};filter:drop-shadow(0 6px 8px rgba(0,0,0,.25))`);
  const lift: Keyframe[] = [{ transform: 'none' }, { transform: 'none', offset: 0.38 }, { transform: 'translate(-6px,-8px) rotate(-2.5deg)', offset: 0.62 }, { transform: 'translate(-6px,-8px) rotate(-2.5deg)', offset: 0.75 }, { transform: 'none' }];
  k.anim(g, lift);
  k.anim(gap, [{ opacity: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 1, offset: 0.5 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }]);
});

// sending, storing, deleting

const sendOff = /*#__PURE__*/ fx('send-off', 'The icon launches up and away like a paper plane, then slides back in from below — "sent".', { duration: 800 }, (k) => {
  k.anim(k.icon, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-3px,2px) rotate(4deg)', opacity: 1, offset: 0.12 }, { transform: 'translate(36px,-30px) rotate(-14deg) scale(.8)', opacity: 0, offset: 0.45, easing: 'step-end' }, { transform: 'translate(0,18px) scale(.9)', opacity: 0, offset: 0.55 }, { transform: 'none', opacity: 1 }], { easing: 'ease-in-out' });
});

const archiveBox = /*#__PURE__*/ fx('archive-box', 'The element sinks into a slot along its bottom edge and rises back out — "archived".', { duration: 1000 }, (k) => {
  const d = k.h * 0.55;
  const slot = k.layer(`left:-6px;right:-6px;bottom:0;height:4px;border-radius:2px;background:${k.color};z-index:3`);
  const at = (f: number, y: number): Keyframe => ({ offset: f, transform: `translateY(${P(y)})`, clipPath: `inset(-20px -20px ${P(y)} -20px)` });
  k.anim(k.el, [at(0, 0), at(0.42, d), at(0.58, d), at(1, 0)], { easing: 'cubic-bezier(.45,0,.3,1)' });
  k.anim(slot, [{ transform: 'translateY(0)', opacity: 0 }, { transform: `translateY(${P(-d * 0.3)})`, opacity: 1, offset: 0.15 }, { transform: `translateY(${P(-d)})`, opacity: 1, offset: 0.42 }, { transform: `translateY(${P(-d)})`, opacity: 1, offset: 0.58 }, { transform: 'translateY(0)', opacity: 0 }], { easing: 'cubic-bezier(.45,0,.3,1)' });
});

const trashDrop = /*#__PURE__*/ fx('trash-drop', 'The element tips, shrinks and falls away as if into a bin, then fades back in place — "deleted".', { duration: 900 }, (k) => {
  k.anim(k.el, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-4px) rotate(-4deg)', opacity: 1, offset: 0.15 }, { transform: `translateY(${P(k.h * 0.45)}) rotate(16deg) scale(.5)`, opacity: 0, offset: 0.5, easing: 'step-end' }, { transform: 'scale(.9)', opacity: 0, offset: 0.62 }, { transform: 'none', opacity: 1 }], { easing: 'ease-in' });
});

const undoRewind = /*#__PURE__*/ fx('undo-rewind', 'The element swings back along an arc trailing two fading copies, then settles — "undo" (`direction: "forward"` swings the other way for redo).', { duration: 800, direction: 'back' }, (k) => {
  const s = k.o.direction === 'forward' ? 1 : -1;
  const origin = '50% 180%';
  k.temp(k.el, 'transformOrigin', origin);
  const path: Keyframe[] = [{ transform: 'rotate(0)' }, { transform: `rotate(${s * 12}deg)`, offset: 0.4 }, { transform: `rotate(${s * -3}deg)`, offset: 0.7 }, { transform: 'rotate(0)' }];
  k.anim(k.el, path, { easing: 'cubic-bezier(.3,0,.25,1)' });
  for (const [i, lag] of [0.1, 0.2].entries()) {
    const g = k.ghost(`transform-origin:${origin};opacity:0`);
    k.anim(g, [{ transform: 'rotate(0)', opacity: 0 }, { transform: `rotate(${s * 12 * (1 - lag * 3)}deg)`, opacity: 0.25 - i * 0.08, offset: 0.4 + lag }, { transform: 'rotate(0)', opacity: 0 }]);
  }
});

const refreshSpin = /*#__PURE__*/ fx('refresh-spin', 'The icon spins once, a little past the turn, and settles back — "refreshing".', { duration: 750 }, (k) => {
  k.anim(k.icon, [{ transform: 'rotate(0)' }, { transform: 'rotate(380deg)', offset: 0.78 }, { transform: 'rotate(360deg)' }], { easing: 'cubic-bezier(.6,0,.3,1)' });
});

const downloadDip = /*#__PURE__*/ fx('download-dip', 'The icon dips down while a bar fills along the bottom edge, then the bar fades — "downloaded".', { duration: 900 }, (k) => {
  k.anim(k.icon, [{ transform: 'none' }, { transform: 'translateY(5px)', offset: 0.2 }, { transform: 'translateY(-2px)', offset: 0.4 }, { transform: 'translateY(3px)', offset: 0.55 }, { transform: 'none', offset: 0.7 }, { transform: 'none' }]);
  const bar = k.layer(`left:0;right:0;bottom:0;height:3px;background:${k.color};transform-origin:0 50%;z-index:3`);
  k.anim(bar, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.75 }, { transform: 'scaleX(1)', opacity: 0 }], { easing: 'cubic-bezier(.4,0,.2,1)' });
});

// marking and choosing

const bookmarkFold = /*#__PURE__*/ fx('bookmark-fold', 'A ribbon tab drops from the top edge with a little bounce, hangs, and fades — "saved".', { duration: 1100 }, (k) => {
  const rib = k.layer(`top:0;right:14px;width:14px;height:24px;background:${k.color};clip-path:polygon(0 0,100% 0,100% 100%,50% 74%,0 100%);transform-origin:50% 0;z-index:3`);
  k.anim(rib, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1.18)', opacity: 1, offset: 0.25 }, { transform: 'scaleY(.94)', opacity: 1, offset: 0.36 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.45 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.82 }, { transform: 'scaleY(1)', opacity: 0 }]);
});

const starFill = /*#__PURE__*/ fx('star-fill', 'A filled star turns into place over the icon with five short rays, then fades — "favourited".', { duration: 900 }, (k) => {
  const s = Math.max(18, Math.min(64, k.ic.s * 1.15));
  const sv = k.svg(`left:${P(k.ic.x - s / 2)};top:${P(k.ic.y - s / 2)};width:${P(s)};height:${P(s)};z-index:3`, '0 0 24 24');
  k.shape(sv, 'polygon', { points: starPoints(), fill: k.color });
  k.anim(sv, [{ transform: 'scale(0) rotate(-72deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(0)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 0 }]);
  for (let i = 0; i < 5; i++) {
    const a = -90 + i * 72;
    const ray = k.layer(`left:${P(k.ic.x - 1)};top:${P(k.ic.y - 3)};width:2px;height:6px;border-radius:1px;background:${k.color};z-index:3`);
    const far = s * 0.85;
    const t = (d: number) => `rotate(${a + 90}deg) translateY(${P(-d)})`;
    k.anim(ray, [{ transform: t(s * 0.3), opacity: 0 }, { transform: t(s * 0.45), opacity: 1, offset: 0.4 }, { transform: t(far), opacity: 0, offset: 0.75 }, { transform: t(far), opacity: 0 }]);
  }
}, '#ffb300');

const knobAt = /*#__PURE__*/ new WeakMap<HTMLElement, number>();
const toggleKnob = /*#__PURE__*/ fx('toggle-knob', 'For switches: after the click has changed the state, the knob (`[data-knob]` or first child) travels from where it was to where your styles now put it, stretching on the way.', { duration: 380 }, (k) => {
  const knob = (k.el.querySelector('[data-knob]') || kids(k.el, 1)[0]) as HTMLElement | undefined;
  if (!knob) {
    k.anim(k.el, [{ transform: 'none' }, { transform: 'scaleX(1.04)', offset: 0.4 }, { transform: 'none' }]);
    return;
  }
  // wait for the page's own click handler to flip aria-checked / a class, then animate from the old spot (FLIP)
  return new Promise<void>((resolve) => {
    raf(() => {
      const er = k.el.getBoundingClientRect();
      const kr = knob.getBoundingClientRect();
      const now = kr.left - er.left;
      const before = knobAt.has(knob) ? knobAt.get(knob)! : er.width - kr.width - now; // first time: the mirrored side
      knobAt.set(knob, now);
      const dx = before - now;
      if (Math.abs(dx) < 1) k.anim(knob, [{ transform: 'none' }, { transform: 'scaleX(1.25)', offset: 0.4 }, { transform: 'none' }]);
      else k.anim(knob, [{ transform: `translateX(${P(dx)})` }, { transform: `translateX(${P(dx * 0.45)}) scaleX(1.35)`, offset: 0.5 }, { transform: 'none' }], { easing: 'cubic-bezier(.3,.7,.3,1)' });
      resolve();
    }, k.el);
  });
});

const lockShut = /*#__PURE__*/ fx('lock-shut', 'The icon drops shut with a short tight shake, like a latch catching (`open: true` lifts it open instead).', { duration: 650, open: false }, (k) => {
  const open = k.o.open === true || k.o.open === 'true';
  if (open) k.anim(k.icon, [{ transform: 'none' }, { transform: 'translateY(-6px) rotate(-7deg)', offset: 0.45 }, { transform: 'translateY(-2px) rotate(-3deg)', offset: 0.7 }, { transform: 'none' }]);
  else k.anim(k.icon, [{ transform: 'none' }, { transform: 'translateY(-5px)', offset: 0.28 }, { transform: 'translateY(1.5px)', offset: 0.45 }, { transform: 'none', offset: 0.55 }, { transform: 'rotate(-5deg)', offset: 0.66 }, { transform: 'rotate(4deg)', offset: 0.77 }, { transform: 'rotate(-2deg)', offset: 0.88 }, { transform: 'none' }], { easing: 'ease-out' });
});

const muteWave = /*#__PURE__*/ fx('mute-wave', 'Three sound arcs leave the icon, then a slash draws across it — "muted".', { duration: 1000 }, (k) => {
  const s = Math.max(16, Math.min(56, k.ic.s));
  const arcs = k.svg(`left:${P(k.ic.x + s * 0.35)};top:${P(k.ic.y - s / 2)};width:${P(s)};height:${P(s)};z-index:3`, '0 0 24 24');
  for (let i = 0; i < 3; i++) {
    const r = 5 + i * 4;
    const a = k.shape(arcs, 'path', { d: `M ${2 + r * 0.2} ${12 - r} A ${r} ${r} 0 0 1 ${2 + r * 0.2} ${12 + r}`, fill: 'none', stroke: k.color, 'stroke-width': 2, 'stroke-linecap': 'round' });
    k.anim(a, [{ opacity: 0, transform: 'translateX(-3px)' }, { opacity: 0, transform: 'translateX(-3px)', offset: i * 0.1 }, { opacity: 1, transform: 'translateX(0)', offset: 0.2 + i * 0.1 }, { opacity: 0, transform: 'translateX(4px)', offset: 0.5 + i * 0.05 }, { opacity: 0 }]);
  }
  const sl = k.svg(`left:${P(k.ic.x - s / 2)};top:${P(k.ic.y - s / 2)};width:${P(s)};height:${P(s)};z-index:4`, '0 0 24 24');
  const line = k.shape(sl, 'line', { x1: 3, y1: 3, x2: 21, y2: 21, stroke: k.color, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-dasharray': 26, 'stroke-dashoffset': 26 });
  k.anim(line, [{ strokeDashoffset: '26px', opacity: 1 }, { strokeDashoffset: '26px', opacity: 1, offset: 0.55 }, { strokeDashoffset: '0px', opacity: 1, offset: 0.75 }, { strokeDashoffset: '0px', opacity: 1, offset: 0.9 }, { strokeDashoffset: '0px', opacity: 0 }]);
}, '#ff3b30');

const expandCorners = /*#__PURE__*/ fx('expand-corners', 'Four corner brackets push outward and the element grows a touch — "expand" / full screen (`collapse: true` pulls them in).', { duration: 650, collapse: false }, (k) => {
  const c = k.o.collapse === true || k.o.collapse === 'true' ? -1 : 1;
  const b = `2px solid ${k.color}`;
  const corners: Array<[string, number, number]> = [
    [`left:4px;top:4px;border-left:${b};border-top:${b}`, -1, -1],
    [`right:4px;top:4px;border-right:${b};border-top:${b}`, 1, -1],
    [`left:4px;bottom:4px;border-left:${b};border-bottom:${b}`, -1, 1],
    [`right:4px;bottom:4px;border-right:${b};border-bottom:${b}`, 1, 1],
  ];
  for (const [css, sx, sy] of corners) {
    const n = k.layer(`width:12px;height:12px;z-index:3;${css}`);
    const t = (d: number) => `translate(${sx * d * c}px,${sy * d * c}px)`;
    k.anim(n, [{ transform: t(-4), opacity: 0 }, { transform: t(0), opacity: 1, offset: 0.25 }, { transform: t(8), opacity: 1, offset: 0.6 }, { transform: t(8), opacity: 0 }]);
  }
  k.anim(k.el, [{ transform: 'none' }, { transform: `scale(${c > 0 ? 1.03 : 0.97})`, offset: 0.6 }, { transform: 'none' }]);
});

// lists and collections

const sortShuffle = /*#__PURE__*/ fx('sort-shuffle', 'The children swap into reverse order and back, as if being re-sorted (blocks or grid items; inline children stay).', { duration: 1000 }, (k) => {
  const list = kids(k.el);
  const rects = list.map((c) => c.getBoundingClientRect());
  const to = shuffleOrder(list.length);
  let moved = 0;
  list.forEach((c, i) => {
    const dx = rects[to[i]].left - rects[i].left;
    const dy = rects[to[i]].top - rects[i].top;
    if (!dx && !dy) return;
    moved++;
    const t = `translate(${P(dx)},${P(dy)})`;
    k.anim(c, [{ transform: 'none' }, { transform: t, offset: 0.4 }, { transform: t, offset: 0.6 }, { transform: 'none' }], { easing: 'cubic-bezier(.5,0,.3,1)' });
  });
  // fewer than two children, or all in one spot (stacked, hidden): a small side-to-side nudge still answers the press
  if (!moved) k.anim(k.el, [{ transform: 'none' }, { transform: 'translateX(-4px)', offset: 0.3 }, { transform: 'translateX(4px)', offset: 0.6 }, { transform: 'none' }]);
});

const filterFunnel = /*#__PURE__*/ fx('filter-funnel', 'The children are drawn down toward a point under the middle, shrinking, then spread back out one after another — "filtered".', { duration: 900, stagger: 30 }, (k) => {
  const list = kids(k.el);
  const er = k.el.getBoundingClientRect();
  const fx0 = er.left + er.width / 2;
  const fy0 = er.top + er.height;
  if (!list.length) {
    k.anim(k.el, [{ transform: 'none' }, { transform: 'scale(.9,.94) translateY(4px)', offset: 0.4 }, { transform: 'none' }]);
    return;
  }
  const st = clampNum(k.o.stagger, 0, 200, 30);
  list.forEach((c, i) => {
    const r = c.getBoundingClientRect();
    const dx = (fx0 - (r.left + r.width / 2)) * 0.45;
    const dy = (fy0 - (r.top + r.height / 2)) * 0.35;
    const t = `translate(${P(dx)},${P(dy)}) scale(.6)`;
    k.anim(c, [{ transform: 'none', opacity: 1 }, { transform: t, opacity: 0.35, offset: 0.4 }, { transform: t, opacity: 0.35, offset: 0.5 }, { transform: 'none', opacity: 1 }], { delay: i * st, easing: 'cubic-bezier(.5,0,.3,1)' });
  });
});

const addItem = /*#__PURE__*/ fx('add-item', 'A faint copy grows out below the element where the new item will go, then fades — "added".', { duration: 900 }, (k) => {
  const g = k.ghost('box-shadow:0 0 0 1px rgba(127,127,127,.25)');
  const y = k.h + 8;
  k.anim(g, [{ transform: `translateY(${P(y * 0.5)}) scale(.6)`, opacity: 0 }, { transform: `translateY(${P(y)}) scale(1)`, opacity: 0.55, offset: 0.45 }, { transform: `translateY(${P(y)}) scale(1)`, opacity: 0.55, offset: 0.7 }, { transform: `translateY(${P(y)}) scale(1)`, opacity: 0 }], { easing: 'cubic-bezier(.2,.8,.3,1)' });
});

const removeStrike = /*#__PURE__*/ fx('remove-strike', 'A line strikes through the middle of the element, which slips aside and comes back, and the line fades — "removed".', { duration: 900 }, (k) => {
  const line = k.layer(`left:6%;right:6%;top:calc(50% - 1px);height:2px;border-radius:1px;background:${k.color};transform-origin:0 50%;z-index:3`);
  k.anim(line, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.35 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.8 }, { transform: 'scaleX(1)', opacity: 0 }]);
  k.anim(k.el, [{ transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: 'translateX(-8px)', offset: 0.55 }, { transform: 'none', offset: 0.8 }, { transform: 'none' }]);
}, '#ff3b30');

const shareFan = /*#__PURE__*/ fx('share-fan', 'Three lines fan up out of the press point with a dot on each end, then pull back in — "shared".', { duration: 900 }, (k) => {
  const L = Math.max(26, Math.min(70, Math.min(k.w, k.h) * 0.6));
  const hub = k.layer(`left:${P(k.x - 5)};top:${P(k.y - 5)};width:10px;height:10px;border-radius:50%;background:${k.color};z-index:3`);
  k.anim(hub, [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.25 }, { transform: 'scale(1)', opacity: 1, offset: 0.75 }, { transform: 'scale(0)', opacity: 0 }]);
  for (const a of [-150, -90, -30]) {
    const rad = (a * Math.PI) / 180;
    const line = k.layer(`left:${P(k.x)};top:${P(k.y - 1)};width:${P(L)};height:2px;background:${k.color};transform-origin:0 50%;z-index:2`);
    const rot = `rotate(${a}deg)`;
    k.anim(line, [{ transform: `${rot} scaleX(0)` }, { transform: `${rot} scaleX(1)`, offset: 0.4 }, { transform: `${rot} scaleX(1)`, offset: 0.7 }, { transform: `${rot} scaleX(0)` }], { easing: 'cubic-bezier(.3,.7,.3,1)' });
    const dot = k.layer(`left:${P(k.x - 4)};top:${P(k.y - 4)};width:8px;height:8px;border-radius:50%;background:${k.color};z-index:3`);
    const end = `translate(${P(Math.cos(rad) * L)},${P(Math.sin(rad) * L)})`;
    k.anim(dot, [{ transform: 'translate(0,0) scale(.5)' }, { transform: `${end} scale(1)`, offset: 0.4 }, { transform: `${end} scale(1)`, offset: 0.7 }, { transform: 'translate(0,0) scale(.5)', opacity: 0 }], { easing: 'cubic-bezier(.3,.7,.3,1)' });
  }
});

// notifications and status

const bellRing = /*#__PURE__*/ fx('bell-ring', 'The icon swings from its top like a bell, ringing out in a few strokes, and a badge dot pops on the corner (`badge: false` leaves the dot out).', { duration: 1000, badge: true }, (k) => {
  k.temp(k.icon, 'transformOrigin', '50% 0');
  k.anim(k.icon, [{ transform: 'rotate(0)' }, { transform: 'rotate(16deg)', offset: 0.1 }, { transform: 'rotate(-14deg)', offset: 0.25 }, { transform: 'rotate(10deg)', offset: 0.4 }, { transform: 'rotate(-7deg)', offset: 0.55 }, { transform: 'rotate(3deg)', offset: 0.7 }, { transform: 'rotate(0)' }], { easing: 'ease-out' });
  if (k.o.badge === false || k.o.badge === 'false') return;
  const dot = k.layer(`top:-4px;right:-4px;width:10px;height:10px;border-radius:50%;background:${k.color};box-shadow:0 0 0 2px rgba(255,255,255,.9);z-index:4`);
  k.anim(dot, [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: 0.35 }, { transform: 'scale(1.3)', offset: 0.5 }, { transform: 'scale(1)', offset: 0.6 }, { transform: 'scale(1)', opacity: 1, offset: 0.88 }, { transform: 'scale(1)', opacity: 0 }]);
}, '#ff3b30');

const searchSweep = /*#__PURE__*/ fx('search-sweep', 'A magnifying-glass ring sweeps across the element along a gentle wave and leaves — "searching".', { duration: 1100 }, (k) => {
  const d = Math.max(16, Math.min(60, k.h * 0.7));
  const lens = k.layer(`left:0;top:${P(k.h / 2 - d / 2)};width:${P(d)};height:${P(d)};border:2px solid ${k.color};border-radius:50%;background:rgba(255,255,255,.12);z-index:3`);
  const handle = document.createElement('span');
  handle.setAttribute('style', `position:absolute;display:block;left:${P(d * 0.82)};top:${P(d * 0.82)};width:${P(d * 0.36)};height:3px;border-radius:2px;background:${k.color};transform:rotate(45deg);transform-origin:0 50%`);
  lens.appendChild(handle);
  const x0 = -d;
  const x1 = k.w;
  const pts = [0, 0.25, 0.5, 0.75, 1].map((f, i) => ({ transform: `translate(${P(x0 + (x1 - x0) * f)},${i % 2 ? -4 : 4}px)`, offset: f, opacity: f === 0 || f === 1 ? 0 : 1 }));
  k.anim(lens, pts, { easing: 'ease-in-out' });
});

const timerWedge = /*#__PURE__*/ fx('timer-wedge', 'A pie wedge sweeps once around the icon with a clock hand, then clears — "timer started".', { duration: 1200 }, (k) => {
  const s = Math.max(20, Math.min(80, Math.min(k.w, k.h) * 0.8));
  const sv = k.svg(`left:${P(k.ic.x - s / 2)};top:${P(k.ic.y - s / 2)};width:${P(s)};height:${P(s)};z-index:3`, '0 0 24 24');
  const C = 2 * Math.PI * 6;
  const wedge = k.shape(sv, 'circle', { cx: 12, cy: 12, r: 6, fill: 'none', stroke: k.color, 'stroke-opacity': 0.35, 'stroke-width': 12, 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': C.toFixed(2), transform: 'rotate(-90 12 12)' });
  const hand = k.shape(sv, 'line', { x1: 12, y1: 12, x2: 12, y2: 1.5, stroke: k.color, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  (hand as SVGElement).style.transformOrigin = '12px 12px';
  (hand as SVGElement).style.transformBox = 'view-box';
  k.anim(wedge, [{ strokeDashoffset: `${C.toFixed(2)}px`, opacity: 1 }, { strokeDashoffset: '0px', opacity: 1, offset: 0.8 }, { strokeDashoffset: '0px', opacity: 0 }], { easing: 'linear' });
  k.anim(hand, [{ transform: 'rotate(0)', opacity: 1 }, { transform: 'rotate(360deg)', opacity: 1, offset: 0.8 }, { transform: 'rotate(360deg)', opacity: 0 }], { easing: 'linear' });
});

const buzz = /*#__PURE__*/ fx('buzz', 'Two quick bursts of fine jitter, like a phone vibrating on a table — "incoming".', { duration: 700 }, (k) => {
  const kf: Keyframe[] = [];
  const burst = (from: number, to: number) => {
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const s = i === n ? 0 : i % 2 ? 1 : -1;
      kf.push({ transform: s ? `translateX(${s * 2}px) rotate(${s * 0.8}deg)` : 'none', offset: from + ((to - from) * i) / n });
    }
  };
  burst(0, 0.35);
  burst(0.55, 0.9);
  kf.push({ transform: 'none', offset: 1 });
  kf[0].offset = 0;
  k.anim(k.el, kf, { easing: 'linear' });
});

const blink = /*#__PURE__*/ fx('blink', 'The icon closes and opens like an eyelid — for show / hide toggles such as a password eye.', { duration: 420 }, (k) => {
  k.anim(k.icon, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)', offset: 0.4 }, { transform: 'scaleY(1.06)', offset: 0.75 }, { transform: 'scaleY(1)' }], { easing: 'ease-in-out' });
});

// physical feedback

const ticketTear = /*#__PURE__*/ fx('ticket-tear', 'A perforation appears near the right edge and the stub tears down on it, then swings back — "redeemed".', { duration: 1000, at: 0.7 }, (k) => {
  const at = clampNum(k.o.at, 0.3, 0.9, 0.7) * 100;
  const perf = k.layer(`left:${at}%;top:0;bottom:0;width:0;border-left:2px dashed ${k.color};z-index:4`);
  k.anim(perf, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]);
  const clip = `inset(0 0 0 ${at}%)`;
  const gap = k.layer(`inset:0;background:rgba(127,127,127,.22);clip-path:${clip};z-index:1`);
  const g = k.ghost(`clip-path:${clip};transform-origin:${at}% 0;filter:drop-shadow(0 6px 8px rgba(0,0,0,.2))`);
  k.anim(g, [{ transform: 'none' }, { transform: 'none', offset: 0.25 }, { transform: 'translate(4px,8px) rotate(9deg)', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(4px,8px) rotate(9deg)', offset: 0.7 }, { transform: 'none' }]);
  k.anim(gap, [{ opacity: 0 }, { opacity: 0, offset: 0.28 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }]);
});

const stampPress = /*#__PURE__*/ fx('stamp-press', 'The element lifts like a rubber stamp, comes down hard and an impact ring spreads from its edge — "approved".', { duration: 750 }, (k) => {
  k.anim(k.el, [{ transform: 'none' }, { transform: 'translateY(-8px) scale(1.12) rotate(-3deg)', offset: 0.3, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'scale(.95)', offset: 0.45 }, { transform: 'scale(1.01)', offset: 0.6 }, { transform: 'none' }]);
  const ring = k.layer(`inset:-2px;border:2px solid ${k.color};border-radius:inherit;z-index:3`);
  k.anim(ring, [{ transform: 'scale(1)', opacity: 0 }, { transform: 'scale(1)', opacity: 0, offset: 0.44 }, { transform: 'scale(1.02)', opacity: 0.8, offset: 0.48 }, { transform: 'scale(1.14)', opacity: 0 }]);
});

const edgeTilt = /*#__PURE__*/ fx('edge-tilt', 'The element tips in 3D under the press, as if that spot were pushed into the screen, and springs back (`depth` in degrees).', { duration: 600, depth: 12 }, (k) => {
  const t = tiltFor(k.x, k.y, k.w, k.h, clampNum(k.o.depth, 2, 25, 12));
  const at = (f: number) => `perspective(600px) rotateX(${t.rx * f}deg) rotateY(${t.ry * f}deg)`;
  k.anim(k.el, [{ transform: at(0) }, { transform: `${at(1)} scale(.985)`, offset: 0.25 }, { transform: at(-0.3), offset: 0.55 }, { transform: at(0.1), offset: 0.8 }, { transform: at(0) }], { easing: 'ease-out' });
});

const recoil = /*#__PURE__*/ fx('recoil', 'The element jolts away from the press point and rocks back into place, as if tapped from that side.', { duration: 550 }, (k) => {
  const v = recoilVector(k.x, k.y, k.w, k.h);
  if (!v.x && !v.y) {
    k.anim(k.el, [{ transform: 'none' }, { transform: 'scale(.95)', offset: 0.2 }, { transform: 'scale(1.015)', offset: 0.55 }, { transform: 'none' }]);
    return;
  }
  const t = (d: number) => `translate(${P(v.x * d)},${P(v.y * d)})`;
  k.anim(k.el, [{ transform: 'none' }, { transform: t(9), offset: 0.15 }, { transform: t(-3), offset: 0.45 }, { transform: t(1), offset: 0.7 }, { transform: 'none' }], { easing: 'ease-out' });
});

const coinToss = /*#__PURE__*/ fx('coin-toss', 'The element hops and turns over once like a tossed coin, landing with a small squash.', { duration: 900 }, (k) => {
  k.anim(k.el, [{ transform: 'perspective(700px)' }, { transform: 'perspective(700px) translateY(-26px) rotateY(180deg)', offset: 0.42, easing: 'ease-in' }, { transform: 'perspective(700px) translateY(0) rotateY(360deg)', offset: 0.8 }, { transform: 'perspective(700px) translateY(1px) rotateY(360deg) scaleY(.94)', offset: 0.88 }, { transform: 'perspective(700px) rotateY(360deg)' }], { easing: 'ease-out' });
});

const nod = /*#__PURE__*/ fx('nod', 'A small forward nod and back, the "yes" to shake\'s "no" — "confirmed".', { duration: 600 }, (k) => {
  k.temp(k.el, 'transformOrigin', '50% 100%');
  k.anim(k.el, [{ transform: 'perspective(500px)' }, { transform: 'perspective(500px) rotateX(16deg) translateY(3px)', offset: 0.3 }, { transform: 'perspective(500px) rotateX(-3deg)', offset: 0.55 }, { transform: 'perspective(500px) rotateX(7deg) translateY(1px)', offset: 0.75 }, { transform: 'perspective(500px)' }], { easing: 'ease-in-out' });
});

const drawerPull = /*#__PURE__*/ fx('drawer-pull', 'A part of the element (`[data-drawer]` or its last child) slides out downward like a drawer and closes again.', { duration: 900 }, (k) => {
  const part = (k.el.querySelector('[data-drawer]') || kids(k.el).slice(-1)[0]) as HTMLElement | undefined;
  const d = Math.min(40, Math.max(10, (part?.getBoundingClientRect().height || k.h) * 0.4));
  if (!part) {
    k.anim(k.el, [{ transform: 'none' }, { transform: `translateY(${P(d * 0.3)})`, offset: 0.4 }, { transform: 'none' }]);
    return;
  }
  k.anim(part, [{ transform: 'none' }, { transform: `translateY(${P(d)})`, offset: 0.35, easing: 'cubic-bezier(.2,.8,.3,1.2)' }, { transform: `translateY(${P(d)})`, offset: 0.62 }, { transform: 'none' }], { easing: 'cubic-bezier(.5,0,.3,1)' });
});

const pickUp = /*#__PURE__*/ fx('pick-up', 'The element is picked up off the page, carried a little with its shadow left on the ground, and set down.', { duration: 1100 }, (k) => {
  const shadow = k.layer('left:10%;right:10%;bottom:-12px;height:14px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.32),transparent);z-index:-1');
  const lift: Array<[number, number, number, number]> = [
    [0, 0, 0, 0],
    [0.28, 0, -9, -1.5],
    [0.6, 4, -10, 1],
    [0.85, 0, 1, 0],
    [1, 0, 0, 0],
  ];
  k.anim(k.el, lift.map(([f, x, y, r]) => ({ offset: f, transform: f === 0 || f === 1 ? 'none' : `translate(${x}px,${y}px) rotate(${r}deg) scale(${y < -1 ? 1.04 : f === 0.85 ? '1,.985' : 1})` })), { easing: 'ease-in-out' });
  // the shadow stays on the ground: undo the lift and the rotation, and spread it while the element is up
  k.anim(shadow, lift.map(([f, x, y, r]) => ({ offset: f, opacity: y < -1 ? 0.9 : 0.25, transform: `translate(${-x}px,${-y}px) rotate(${-r}deg) scale(${y < -1 ? 1.15 : 0.85})` })), { easing: 'ease-in-out' });
});

const gridSnap = /*#__PURE__*/ fx('grid-snap', 'A faint grid appears and the element moves across it in snapped steps and back — "snap to grid".', { duration: 900, step: 8 }, (k) => {
  const step = clampNum(k.o.step, 4, 32, 8);
  const d = step * 3;
  const grid = k.layer(`inset:-${step * 4}px;background-image:linear-gradient(${k.color} 1px,transparent 1px),linear-gradient(90deg,${k.color} 1px,transparent 1px);background-size:${step}px ${step}px;z-index:-1`);
  const move = (sign: number): Keyframe[] => [{ transform: 'translateX(0)', offset: 0, easing: 'steps(3, end)' }, { transform: `translateX(${sign * d}px)`, offset: 0.4 }, { transform: `translateX(${sign * d}px)`, offset: 0.6, easing: 'steps(3, end)' }, { transform: 'translateX(0)', offset: 1 }];
  k.anim(k.el, move(1), { easing: 'linear' });
  const g = move(-1).map((f, i) => ({ ...f, opacity: i === 0 || i === 3 ? 0 : 0.22 }));
  k.anim(grid, g, { easing: 'linear' });
});

const linkChain = /*#__PURE__*/ fx('link-chain', 'Two chain links slide together at the press point and hook into each other, then fade — "link copied".', { duration: 900 }, (k) => {
  const W = 46;
  const sv = k.svg(`left:${P(k.x - W / 2)};top:${P(k.y - 9)};width:${W}px;height:18px;z-index:3`, '0 0 46 18');
  const link = (x: number) => k.shape(sv, 'rect', { x, y: 2, width: 24, height: 14, rx: 7, fill: 'none', stroke: k.color, 'stroke-width': 2.6 });
  const a = link(2);
  const b = link(20);
  for (const n of [a, b]) {
    (n as SVGElement).style.transformBox = 'fill-box';
    (n as SVGElement).style.transformOrigin = 'center';
  }
  k.anim(a, [{ transform: 'translateX(-12px) rotate(-18deg)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 0 }], { easing: 'cubic-bezier(.2,.8,.3,1)' });
  k.anim(b, [{ transform: 'translateX(12px) rotate(18deg)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 0 }], { easing: 'cubic-bezier(.2,.8,.3,1)' });
});

const waveHand = /*#__PURE__*/ fx('wave-hand', 'The icon waves from its lower edge, a few quick strokes — "hello".', { duration: 1000 }, (k) => {
  k.temp(k.icon, 'transformOrigin', '70% 90%');
  k.anim(k.icon, [{ transform: 'rotate(0)' }, { transform: 'rotate(14deg)', offset: 0.15 }, { transform: 'rotate(-8deg)', offset: 0.3 }, { transform: 'rotate(14deg)', offset: 0.45 }, { transform: 'rotate(-4deg)', offset: 0.6 }, { transform: 'rotate(10deg)', offset: 0.75 }, { transform: 'rotate(0)' }], { easing: 'ease-in-out' });
});

const zipClose = /*#__PURE__*/ fx('zip-close', 'A zipper pull runs across the middle of the element, closing a row of teeth behind it — "compressed" / "closed".', { duration: 900 }, (k) => {
  const L = k.w * 0.84;
  const teeth = k.layer(`left:8%;width:${P(L)};top:calc(50% - 2px);height:4px;background:repeating-linear-gradient(90deg,${k.color} 0 3px,transparent 3px 6px);transform-origin:0 50%;z-index:3`);
  const pull = k.layer(`left:calc(8% - 6px);top:calc(50% - 5px);width:12px;height:10px;border-radius:3px;background:${k.color};z-index:4`);
  k.anim(teeth, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.65 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.85 }, { transform: 'scaleX(1)', opacity: 0 }], { easing: 'cubic-bezier(.4,0,.2,1)' });
  k.anim(pull, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${P(L)})`, opacity: 1, offset: 0.65 }, { transform: `translateX(${P(L)})`, opacity: 1, offset: 0.85 }, { transform: `translateX(${P(L)})`, opacity: 0 }], { easing: 'cubic-bezier(.4,0,.2,1)' });
});

/* ------------------------------------------------------------------ persistent behaviours */

/** Save inline styles of `el` and give a function that puts them back. */
function saveStyles(el: HTMLElement, props: string[]): () => void {
  const st = el.style as unknown as Record<string, string>;
  const prev = props.map((p) => st[p]);
  return () => props.forEach((p, i) => (st[p] = prev[i]));
}

const holdFill: EffectDefinition = {
  name: 'hold-fill',
  kind: 'click',
  reduced: 'run',
  description: 'Hold to confirm (persistent; bind with `trigger: "load"`): pressing and holding — pointer, finger, Enter or Space — fills the element from the left; letting go early drains it; a full fill dispatches `usa-hold-complete` (`duration` ms, `color`).',
  defaults: { duration: 900 },
  run(el, o, ctx) {
    const release = hold(el);
    const restore = saveStyles(el, ['touchAction', 'userSelect', 'webkitUserSelect']);
    el.style.touchAction = 'pan-y';
    el.style.userSelect = 'none';
    const color = colorOk(o.color, '#0a84ff');
    const dur = clampNum(o.duration, 200, 10000, 900);
    const fill = document.createElement('span');
    fill.setAttribute('aria-hidden', 'true');
    fill.setAttribute('data-usa-fx-layer', 'hold');
    fill.setAttribute('style', `position:absolute;inset:0;display:block;pointer-events:none;border-radius:inherit;background:${color};opacity:.28;transform:scaleX(0);transform-origin:0 50%;z-index:0`);
    el.prepend(fill);
    let p = 0;
    let pressing = false;
    let latched = false;
    let stop: (() => void) | null = null;
    const paint = () => (fill.style.transform = `scaleX(${p.toFixed(4)})`);
    const tick = (_t: number, dt: number) => {
      p = holdProgress(p, Math.min(64, dt), dur, pressing && !latched);
      paint();
      if (pressing && !latched && p >= 1) {
        latched = true;
        el.dispatchEvent(new CustomEvent('usa-hold-complete', { bubbles: true }));
        ctx.animate(fill, [{ opacity: 0.28 }, { opacity: 0.6 }, { opacity: 0.28 }], { duration: 260 });
      }
      if (!pressing && p <= 0) {
        stop?.();
        stop = null;
      }
    };
    const start = () => {
      if (pressing) return;
      pressing = true;
      latched = false;
      stop = stop ?? onFrame(tick, el);
    };
    const end = () => {
      if (!pressing) return;
      pressing = false;
      if (ctx.reduced) (p = 0), paint();
      stop = stop ?? onFrame(tick, el);
    };
    const down = (e: PointerEvent) => e.button <= 0 && e.isPrimary && start();
    const key = (e: KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && start();
    const keyUp = (e: KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && end();
    const evs: Array<[string, EventListener]> = [
      ['pointerdown', down as EventListener],
      ['pointerup', end],
      ['pointercancel', end],
      ['pointerleave', end],
      ['keydown', key as EventListener],
      ['keyup', keyUp as EventListener],
      ['blur', end],
    ];
    for (const [t, f] of evs) el.addEventListener(t, f);
    return once(() => {
      stop?.();
      for (const [t, f] of evs) el.removeEventListener(t, f);
      fill.remove();
      restore();
      release();
    });
  },
};

const swipeDismiss: EffectDefinition = {
  name: 'swipe-dismiss',
  kind: 'click',
  reduced: 'run',
  description: 'Swipe to dismiss (persistent; bind with `trigger: "load"`): drag the element sideways and it follows, fading; past `threshold` (share of its width) it flies off and dispatches `usa-dismiss` with the direction, short of it springs back. Delete or Backspace on the focused element dismisses to the left. Vertical drags stay page scrolls. `restore: false` leaves it hidden.',
  defaults: { threshold: 0.4, restore: true },
  run(el, o, ctx) {
    const restore = saveStyles(el, ['touchAction', 'transform', 'opacity', 'visibility']);
    el.style.touchAction = 'pan-y';
    const base = el.style.transform;
    const threshold = clampNum(o.threshold, 0.1, 0.9, 0.4);
    let start: { x: number; y: number; id: number } | null = null;
    let decided = false;
    let dragging = false;
    let dx = 0;
    let busy = false;
    const set = (x: number, w: number) => {
      el.style.transform = `${base} translateX(${x.toFixed(1)}px)`.trim();
      el.style.opacity = String(Math.max(0.35, 1 - (Math.abs(x) / Math.max(1, w)) * 0.8));
    };
    const back = () => {
      const from = el.style.transform;
      const op = el.style.opacity;
      el.style.transform = base;
      el.style.opacity = '';
      if (!ctx.reduced) ctx.animate(el, [{ transform: from || 'none', opacity: Number(op) || 1 }, { transform: base || 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    };
    const dismiss = (sign: number) => {
      if (busy) return;
      busy = true;
      const w = el.getBoundingClientRect().width;
      const fin = () => {
        el.dispatchEvent(new CustomEvent('usa-dismiss', { bubbles: true, detail: { direction: sign < 0 ? 'left' : 'right' } }));
        if (o.restore === false || o.restore === 'false') {
          el.style.visibility = 'hidden';
          busy = false;
          return;
        }
        el.style.transform = base;
        el.style.opacity = '';
        if (!ctx.reduced) ctx.animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
        busy = false;
      };
      if (ctx.reduced) return fin();
      const a = ctx.animate(el, [{ transform: el.style.transform || 'none', opacity: Number(el.style.opacity) || 1 }, { transform: `${base} translateX(${(sign * w * 1.2).toFixed(1)}px)`.trim(), opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
      if (!a) return fin();
      a.finished.then(
        () => {
          a.cancel();
          fin();
        },
        () => fin()
      );
    };
    const swallowClick = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
    };
    const down = (e: PointerEvent) => {
      if (busy || e.button > 0 || !e.isPrimary) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      decided = false;
      dragging = false;
      dx = 0;
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const mx = e.clientX - start.x;
      const my = e.clientY - start.y;
      if (!decided) {
        if (Math.hypot(mx, my) < 6) return;
        decided = true;
        dragging = Math.abs(mx) > Math.abs(my);
        if (!dragging) return void (start = null);
        el.setPointerCapture?.(e.pointerId);
      }
      dx = mx;
      set(dx, el.getBoundingClientRect().width);
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (!dragging) return;
      dragging = false;
      // a drag is not a click on whatever was under the finger
      el.addEventListener('click', swallowClick, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', swallowClick, true), 0);
      const w = el.getBoundingClientRect().width;
      if (Math.abs(dx) > threshold * w) dismiss(Math.sign(dx));
      else back();
    };
    const cancel = () => {
      if (dragging) back();
      start = null;
      dragging = false;
    };
    const key = (e: KeyboardEvent) => {
      if (e.target !== el || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
      e.preventDefault();
      dismiss(-1);
    };
    const evs: Array<[string, EventListener]> = [
      ['pointerdown', down as EventListener],
      ['pointermove', move as EventListener],
      ['pointerup', up as EventListener],
      ['pointercancel', cancel],
      ['keydown', key as EventListener],
    ];
    for (const [t, f] of evs) el.addEventListener(t, f);
    return once(() => {
      for (const [t, f] of evs) el.removeEventListener(t, f);
      el.removeEventListener('click', swallowClick, true);
      el.getAnimations?.().forEach((a) => a.cancel());
      restore();
    });
  },
};

const pullStretch: EffectDefinition = {
  name: 'pull-stretch',
  kind: 'click',
  reduced: 'run',
  description: 'Pull and let go (persistent; bind with `trigger: "load"`): drag the element and it stretches after the pointer against rubber-band resistance, then springs back with a damped wobble; arrow keys give it a nudge. Touch drags only work sideways, so the page still scrolls (`reach` px).',
  defaults: { reach: 40 },
  run(el, o, ctx) {
    const restore = saveStyles(el, ['touchAction', 'transform']);
    el.style.touchAction = 'pan-y';
    const base = el.style.transform;
    const reach = clampNum(o.reach, 10, 120, 40);
    let start: { x: number; y: number; id: number; touch: boolean } | null = null;
    let decided = false;
    let off = { x: 0, y: 0 };
    let stop: (() => void) | null = null;
    const paint = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const sx = 1 + Math.min(0.12, (Math.abs(x) / Math.max(1, r.width)) * 0.3);
      const sy = 1 + Math.min(0.12, (Math.abs(y) / Math.max(1, r.height)) * 0.3);
      el.style.transform = x || y ? `${base} translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`.trim() : base;
    };
    const letGo = () => {
      const from = { ...off };
      off = { x: 0, y: 0 };
      stop?.();
      stop = null;
      if (ctx.reduced) return paint(0, 0);
      let t = 0;
      stop = onFrame((_t, dt) => {
        t += Math.min(64, dt) / 1000;
        const x = springBack(from.x, t);
        const y = springBack(from.y, t);
        paint(x, y);
        if (!x && !y) {
          stop?.();
          stop = null;
        }
      }, el);
    };
    const down = (e: PointerEvent) => {
      if (e.button > 0 || !e.isPrimary) return;
      stop?.();
      stop = null;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' };
      decided = !start.touch; // a mouse or pen drag is ours at once; a finger first has to go sideways
      if (decided) el.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const mx = e.clientX - start.x;
      const my = e.clientY - start.y;
      if (!decided) {
        if (Math.hypot(mx, my) < 6) return;
        if (Math.abs(my) >= Math.abs(mx)) return void (start = null);
        decided = true;
        el.setPointerCapture?.(e.pointerId);
      }
      off = { x: rubberBand(mx * 0.5, reach * 0.4, reach), y: start.touch ? 0 : rubberBand(my * 0.5, reach * 0.4, reach) };
      paint(off.x, off.y);
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (off.x || off.y) letGo();
    };
    const key = (e: KeyboardEvent) => {
      const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const v = d[e.key];
      if (!v || e.target !== el) return;
      e.preventDefault();
      off = { x: v[0] * reach * 0.5, y: v[1] * reach * 0.5 };
      paint(off.x, off.y);
      letGo();
    };
    const evs: Array<[string, EventListener]> = [
      ['pointerdown', down as EventListener],
      ['pointermove', move as EventListener],
      ['pointerup', up as EventListener],
      ['pointercancel', up as EventListener],
      ['keydown', key as EventListener],
    ];
    for (const [t, f] of evs) el.addEventListener(t, f);
    return once(() => {
      stop?.();
      for (const [t, f] of evs) el.removeEventListener(t, f);
      restore();
    });
  },
};

/* ------------------------------------------------------------------ pack */

export const ACTIONS_FX: EffectDefinition[] = [
  copyStack, pasteDrop, cutSnip, sendOff, archiveBox, trashDrop, undoRewind, refreshSpin, downloadDip,
  bookmarkFold, starFill, toggleKnob, lockShut, muteWave, expandCorners,
  sortShuffle, filterFunnel, addItem, removeStrike, shareFan,
  bellRing, searchSweep, timerWedge, buzz, blink,
  ticketTear, stampPress, edgeTilt, recoil, coinToss, nod, drawerPull, pickUp, gridSnap, linkChain, waveHand, zipClose,
  holdFill, swipeDismiss, pullStretch,
];

/** Groups for docs and the demo page. */
export const ACTIONS_GROUPS: Record<string, string[]> = {
  clipboard: ['copy-stack', 'paste-drop', 'cut-snip'],
  'send & store': ['send-off', 'archive-box', 'trash-drop', 'undo-rewind', 'refresh-spin', 'download-dip'],
  'mark & toggle': ['bookmark-fold', 'star-fill', 'toggle-knob', 'lock-shut', 'mute-wave', 'expand-corners', 'blink'],
  lists: ['sort-shuffle', 'filter-funnel', 'add-item', 'remove-strike', 'share-fan'],
  status: ['bell-ring', 'search-sweep', 'timer-wedge', 'buzz', 'zip-close', 'link-chain'],
  physical: ['ticket-tear', 'stamp-press', 'edge-tilt', 'recoil', 'coin-toss', 'nod', 'drawer-pull', 'pick-up', 'grid-snap', 'wave-hand'],
  'direct manipulation': ['hold-fill', 'swipe-dismiss', 'pull-stretch'],
};

/** What each action effect is made with: all of them are `css` (Web Animations and styled layers, no canvas or shader). */
export const ACTIONS_TECH: Record<string, 'css'> = /*#__PURE__*/ Object.fromEntries(ACTIONS_FX.map((d) => [d.name, 'css' as const]));

/** Register the forty action effects (idempotent). */
export function registerActionsPack(): void {
  registerEffects(ACTIONS_FX);
}
