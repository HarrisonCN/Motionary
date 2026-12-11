/**
 * 17.33 liquid glass: shapes of glass that melt into each other.
 *
 * Every body is a rounded rectangle; a group of them is drawn as one surface, their smooth union (a signed distance
 * field with a polynomial smooth minimum of width `k`). Two bodies closer than about `k / 2` grow a bridge, the sides
 * that face each other lean out first, and the bridge thins and snaps as they part, as two drops of liquid do.
 *
 * The outline is traced with marching squares and handed to CSS as `clip-path: path()`, so the glass under it is the
 * page's own backdrop (blur and saturation, as every other glass of the kit), and an SVG over it draws the rim and the
 * shadow along the same outline. Nothing is drawn per frame unless something moves.
 *
 * - `liquidLoops()` / `loopsPath()`: the outline of a group of bodies (pure, testable).
 * - `liquidLayer()`: the surface itself, in a host (absolute) or over the page (fixed, in the top layer).
 * - `liquidTrace()`: a layer that follows elements of a component frame by frame while they move, and draws only the
 *   glass between them (`bridge`), so the elements keep their own refracting glass.
 */
import { caf, onFrame, prefersReducedMotion, raf } from '../base';

const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;

/** One body: a rounded rectangle (`x`, `y` its top-left corner, `r` its corner radius, all px). */
export interface LiquidBlob {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

/** Signed distance from a point to a rounded rectangle (negative inside). */
export function sdRoundRect(px: number, py: number, b: LiquidBlob): number {
  const hw = b.w / 2;
  const hh = b.h / 2;
  const r = Math.max(0, Math.min(b.r, hw, hh));
  const qx = Math.abs(px - (b.x + hw)) - hw + r;
  const qy = Math.abs(py - (b.y + hh)) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

/** Polynomial smooth minimum: `min(a, b)` with the corner rounded over a width `k` (k ≤ 0 is the plain minimum). */
export function smin(a: number, b: number, k: number): number {
  if (!(k > 0)) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** The field of a group: its smooth union at `(x, y)`. */
export function liquidAt(blobs: readonly LiquidBlob[], k: number, x: number, y: number): number {
  let d = Infinity;
  for (const b of blobs) d = d === Infinity ? sdRoundRect(x, y, b) : smin(d, sdRoundRect(x, y, b), k);
  return d;
}

export interface LiquidOutline {
  /** The box the outline was traced in (px, same space as the bodies). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Closed loops, each a flat list of points `[x0, y0, x1, y1, …]` in the bodies' space. */
  loops: number[][];
}

const usable = (b: LiquidBlob) => b.w > 0.5 && b.h > 0.5 && Number.isFinite(b.x + b.y + b.w + b.h);

/**
 * Trace the outline of the smooth union of `blobs` (marching squares on a grid of `step` px, edges found by linear
 * interpolation, saddles settled by the cell's centre). The grid grows its step when the box is large, so a trace costs
 * at most about 40 000 samples.
 */
export function liquidLoops(blobs: readonly LiquidBlob[], k: number, step = 2): LiquidOutline {
  const bs = blobs.filter(usable);
  if (!bs.length) return { x: 0, y: 0, w: 0, h: 0, loops: [] };
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const b of bs) {
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.w);
    y1 = Math.max(y1, b.y + b.h);
  }
  const kk = Math.max(0, k);
  let s = Math.max(0.5, step);
  const pad0 = kk * 0.25 + 2;
  while (((x1 - x0 + 2 * pad0) / s) * ((y1 - y0 + 2 * pad0) / s) > 40000) s *= 1.25;
  const pad = pad0 + 2 * s;
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  const nx = Math.ceil((x1 - x0) / s) + 1;
  const ny = Math.ceil((y1 - y0) / s) + 1;
  const v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const y = y0 + j * s;
    for (let i = 0; i < nx; i++) v[j * nx + i] = liquidAt(bs, kk, x0 + i * s, y);
  }
  // edge ids: 2·(j·nx + i) is the edge from (i, j) to (i+1, j); +1 the edge from (i, j) to (i, j+1)
  const n1 = new Int32Array(2 * nx * ny).fill(-1);
  const n2 = new Int32Array(2 * nx * ny).fill(-1);
  const used: number[] = [];
  const link = (a: number, b: number) => {
    if (n1[a] < 0) {
      n1[a] = b;
      used.push(a);
    } else n2[a] = b;
    if (n1[b] < 0) {
      n1[b] = a;
      used.push(b);
    } else n2[b] = a;
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const p = j * nx + i;
      const tl = v[p];
      const tr = v[p + 1];
      const br = v[p + nx + 1];
      const bl = v[p + nx];
      const c = (tl < 0 ? 8 : 0) | (tr < 0 ? 4 : 0) | (br < 0 ? 2 : 0) | (bl < 0 ? 1 : 0);
      if (c === 0 || c === 15) continue;
      const T = 2 * p;
      const B = 2 * (p + nx);
      const L = 2 * p + 1;
      const R = 2 * (p + 1) + 1;
      const centre = (tl + tr + br + bl) / 4 < 0;
      switch (c) {
        case 1: case 14: link(L, B); break;
        case 2: case 13: link(B, R); break;
        case 3: case 12: link(L, R); break;
        case 4: case 11: link(T, R); break;
        case 6: case 9: link(T, B); break;
        case 7: case 8: link(T, L); break;
        case 5:
          if (centre) { link(T, L); link(B, R); } else { link(T, R); link(L, B); }
          break;
        case 10:
          if (centre) { link(T, R); link(L, B); } else { link(T, L); link(B, R); }
          break;
      }
    }
  }
  const point = (e: number, out: number[]) => {
    const p = e >> 1;
    const i = p % nx;
    const j = (p - i) / nx;
    const a = v[p];
    if (e & 1) {
      const b = v[p + nx];
      const t = a === b ? 0.5 : a / (a - b);
      out.push(x0 + i * s, y0 + (j + t) * s);
    } else {
      const b = v[p + 1];
      const t = a === b ? 0.5 : a / (a - b);
      out.push(x0 + (i + t) * s, y0 + j * s);
    }
  };
  const seen = new Uint8Array(2 * nx * ny);
  const loops: number[][] = [];
  for (const start of used) {
    if (seen[start]) continue;
    const pts: number[] = [];
    let prev = -1;
    let cur = start;
    while (cur >= 0 && !seen[cur]) {
      seen[cur] = 1;
      point(cur, pts);
      const next = n1[cur] !== prev ? n1[cur] : n2[cur];
      prev = cur;
      cur = next;
    }
    if (pts.length >= 6) loops.push(pts);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, loops };
}

const f1 = (n: number) => String(Math.round(n * 10) / 10);

/** An SVG / CSS path for the loops, moved by `(-ox, -oy)`. */
export function loopsPath(loops: readonly number[][], ox = 0, oy = 0): string {
  const out: string[] = [];
  for (const l of loops) {
    out.push(`M${f1(l[0] - ox)} ${f1(l[1] - oy)}`);
    for (let i = 2; i < l.length; i += 2) out.push(`L${f1(l[i] - ox)} ${f1(l[i + 1] - oy)}`);
    out.push('Z');
  }
  return out.join('');
}

/** A rounded rectangle as a path, moved by `(-ox, -oy)` and shrunk by `inset` on every side. */
export function roundRectPath(b: LiquidBlob, ox = 0, oy = 0, inset = 0): string {
  const x = b.x - ox + inset;
  const y = b.y - oy + inset;
  const w = Math.max(0, b.w - 2 * inset);
  const h = Math.max(0, b.h - 2 * inset);
  if (!w || !h) return '';
  const r = Math.max(0, Math.min(b.r - inset, w / 2, h / 2));
  return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`;
}

/** The bodies a surface leaves out, as one path (overlapping bodies are merged first, so even-odd filling stays a hole). */
export function holesPath(cut: readonly LiquidBlob[], ox: number, oy: number, inset: number): string {
  const bs = cut.filter(usable);
  if (!bs.length) return '';
  if (bs.length === 1) return roundRectPath(bs[0], ox, oy, inset);
  const grown = bs.map((b) => ({ x: b.x + inset, y: b.y + inset, w: Math.max(0, b.w - 2 * inset), h: Math.max(0, b.h - 2 * inset), r: Math.max(0, b.r - inset) }));
  return loopsPath(liquidLoops(grown, 0, 1.5).loops, ox, oy);
}

/** Linear blend between two bodies (`t` may overshoot). */
export function mixBlob(a: LiquidBlob, b: LiquidBlob, t: number): LiquidBlob {
  const m = (p: number, q: number) => p + (q - p) * t;
  return { x: m(a.x, b.x), y: m(a.y, b.y), w: Math.max(0, m(a.w, b.w)), h: Math.max(0, m(a.h, b.h)), r: Math.max(0, m(a.r, b.r)) };
}

/** A body from an element's box (`ox`, `oy`: the origin of the space, e.g. a host's top-left corner). */
export function blobOf(el: Element, ox = 0, oy = 0, radius?: number): LiquidBlob {
  const r = el.getBoundingClientRect();
  let rad = radius;
  if (rad === undefined) {
    const cs = getComputedStyle(el);
    const raw = parseFloat(cs.borderTopLeftRadius) || 0;
    const lw = (el as HTMLElement).offsetWidth || r.width;
    rad = lw ? raw * (r.width / lw) : raw;
  }
  return { x: r.left - ox, y: r.top - oy, w: r.width, h: r.height, r: Math.min(rad, r.width / 2, r.height / 2) };
}

/* ------------------------------------------------------------- support ------------------------------------------- */

let pathClip: boolean | null = null;
/** Can liquid glass run here: motion allowed and CSS `clip-path: path()` supported. `<html data-mo-glass="flat">` turns it off. */
export function liquidOk(): boolean {
  if (prefersReducedMotion()) return false;
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mo-glass') === 'flat') return false;
  if (pathClip === null) {
    try {
      pathClip = typeof CSS !== 'undefined' && !!CSS.supports?.('clip-path', 'path("M0 0H1V1Z")') && typeof getComputedStyle === 'function';
    } catch {
      pathClip = false;
    }
  }
  return pathClip;
}

/* ------------------------------------------------------------- the surface --------------------------------------- */

/** How the liquid glass looks: the fill and the backdrop filter it shares with the glass beside it. */
export interface LiquidLook {
  background: string;
  backdrop: string;
}

/** The look of a glass element, for liquid that has to pass for it (its SVG lens is left out: the shape is not its). */
export function lookOf(el: Element): LiquidLook {
  const cs = getComputedStyle(el);
  const raw = (cs.backdropFilter || (cs as any).webkitBackdropFilter || '').replace(/url\([^)]*\)/g, '').trim();
  return { background: cs.backgroundColor || 'rgba(255,255,255,.28)', backdrop: raw && raw !== 'none' ? raw : 'blur(8px) saturate(1.6)' };
}

export interface LiquidLayer {
  readonly el: HTMLElement;
  /**
   * Draw the union of `blobs` (in the parent's space: the viewport when fixed). `cut` bodies are left out of the fill
   * and the rim (glass that draws itself there). Returns the outline, or null when there is nothing to draw.
   */
  draw(blobs: readonly LiquidBlob[], k: number, cut?: readonly LiquidBlob[]): LiquidOutline | null;
  look(l: LiquidLook): void;
  show(on: boolean): void;
  dispose(): void;
}

const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string> = {}): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(SVG, tag);
  for (const [a, b] of Object.entries(attrs)) e.setAttribute(a, b);
  return e;
};

/**
 * A liquid glass surface. `fixed` puts it over the page (in the top layer where the browser has one, so open it before
 * the popover that should sit above it); otherwise it is the first child of `parent` (which must be positioned) and lies
 * under the parent's other children. `shadow` adds a soft drop shadow outside the outline.
 */
export function liquidLayer(parent: HTMLElement, o: { fixed?: boolean; top?: boolean; shadow?: boolean; className?: string } = {}): LiquidLayer {
  const id = `usa-lg-lq${++uid}`;
  const el = document.createElement('div');
  el.className = `usa-lg-liquid${o.className ? ` ${o.className}` : ''}`;
  el.setAttribute('aria-hidden', 'true');
  el.dataset.place = o.fixed ? 'fixed' : 'in';
  const glass = document.createElement('div');
  glass.className = 'usa-lg-liquid-glass';
  const svg = svgEl('svg', { class: 'usa-lg-liquid-svg', width: '0', height: '0' });
  const defs = svgEl('defs');
  const grad = svgEl('linearGradient', { id: `${id}g`, x1: '0', y1: '0', x2: '1', y2: '1' });
  for (const [off, a] of [['0', '.95'], ['.38', '.16'], ['.62', '.05'], ['1', '.6']] as const) grad.append(svgEl('stop', { offset: off, 'stop-color': '#fff', 'stop-opacity': a }));
  const clip = svgEl('clipPath', { id: `${id}c` });
  const clipShape = svgEl('path', { 'clip-rule': 'evenodd' });
  clip.append(clipShape);
  const blur = svgEl('filter', { id: `${id}b`, x: '-20%', y: '-20%', width: '140%', height: '140%' });
  blur.append(svgEl('feGaussianBlur', { stdDeviation: '9' }));
  const outside = svgEl('mask', { id: `${id}m`, maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: '0', height: '0' });
  const outsideAll = svgEl('rect', { fill: '#fff', x: '0', y: '0', width: '0', height: '0' });
  const outsideHole = svgEl('path', { fill: '#000' });
  outside.append(outsideAll, outsideHole);
  defs.append(grad, clip, blur, outside);
  const shadowG = svgEl('g', { mask: `url(#${id}m)` });
  const shadow = svgEl('path', { fill: 'rgba(10,20,40,.2)', filter: `url(#${id}b)`, transform: 'translate(0 9)' });
  shadowG.append(shadow);
  const rimG = svgEl('g', { 'clip-path': `url(#${id}c)` });
  const rim = svgEl('path', { fill: 'none', stroke: `url(#${id}g)`, 'stroke-width': '2.2' });
  const glow = svgEl('path', { fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': '6', filter: `url(#${id}b)` });
  rimG.append(glow, rim);
  svg.append(defs);
  if (o.shadow) svg.append(shadowG);
  svg.append(rimG);
  el.append(glass, svg);
  if (o.fixed) {
    (parent || document.body).append(el);
    if (o.top !== false && typeof (el as any).showPopover === 'function') el.setAttribute('popover', 'manual');
  } else parent.prepend(el);
  let shown = false;
  const show = (on: boolean) => {
    if (on === shown) return;
    shown = on;
    el.toggleAttribute('data-on', on);
    if (o.fixed && el.hasAttribute('popover')) {
      try {
        if (on) (el as any).showPopover();
        else (el as any).hidePopover();
      } catch {
        /* not connected */
      }
    }
  };
  return {
    el,
    draw(blobs, k, cut = []) {
      const out = liquidLoops(blobs, k);
      if (!out.loops.length) {
        glass.style.clipPath = 'path("M0 0Z")';
        return null;
      }
      const px = Math.floor(out.x);
      const py = Math.floor(out.y);
      const w = Math.ceil(out.w) + 1;
      const h = Math.ceil(out.h) + 1;
      // the shadow spreads past the outline: the layer is that much larger
      const m = o.shadow ? 28 : 4;
      const lx = px - m;
      const ly = py - m;
      const lw = w + 2 * m;
      const lh = h + 2 * m;
      el.style.left = `${lx}px`;
      el.style.top = `${ly}px`;
      el.style.width = `${lw}px`;
      el.style.height = `${lh}px`;
      const shape = loopsPath(out.loops, lx, ly);
      const holes = holesPath(cut, lx, ly, 0.75);
      glass.style.clipPath = `path(evenodd, "${shape}${holes}")`;
      svg.setAttribute('width', String(lw));
      svg.setAttribute('height', String(lh));
      svg.setAttribute('viewBox', `0 0 ${lw} ${lh}`);
      // the rim runs only where this glass has an edge of its own, not along the glass it leaves out
      clipShape.setAttribute('d', shape + holesPath(cut, lx, ly, -1.5));
      rim.setAttribute('d', shape);
      glow.setAttribute('d', shape);
      if (o.shadow) {
        for (const n of [outside, outsideAll]) {
          n.setAttribute('width', String(lw));
          n.setAttribute('height', String(lh));
        }
        outsideHole.setAttribute('d', shape);
        shadow.setAttribute('d', shape);
      }
      return out;
    },
    look(l) {
      glass.style.background = l.background;
      glass.style.setProperty('-webkit-backdrop-filter', l.backdrop);
      glass.style.backdropFilter = l.backdrop;
    },
    show,
    dispose() {
      show(false);
      el.remove();
    },
  };
}

/* ------------------------------------------------------------- tracing a component ------------------------------- */

export interface LiquidTracer {
  /** Is liquid drawn here (motion allowed, `clip-path: path()` supported)? */
  readonly on: boolean;
  /** Follow the elements every frame for the next `ms` (something is moving). */
  kick(ms?: number): void;
  /** Draw once now. */
  draw(): void;
  dispose(): void;
}

const noTracer: LiquidTracer = { on: false, kick() {}, draw() {}, dispose() {} };

/**
 * Liquid between the elements of a component: the glass of `parts()` (each keeps its own) is joined by bridges of
 * liquid glass wherever two come within reach of `k()`. The layer follows them frame by frame while a transition or
 * an animation runs in `host` (and for as long as `kick()` asks), then rests. `host` must be positioned; the parts are
 * lifted over the layer.
 */
export function liquidTrace(host: HTMLElement, parts: () => readonly (HTMLElement | null | undefined)[], k: () => number, o: { look?: () => Element | null; mark?: HTMLElement } = {}): LiquidTracer {
  if (!liquidOk()) return noTracer;
  const layer = liquidLayer(host);
  const mark = o.mark || host;
  mark.setAttribute('data-liquid', '');
  let until = 0;
  let stop: (() => void) | null = null;
  let first = 0;
  // a part that has faded out (a droplet that has melted in) is not a body any more
  const live = () => parts().filter((p): p is HTMLElement => !!p && p.isConnected && !p.hidden && parseFloat(getComputedStyle(p).opacity || '1') > 0.2);
  const draw = () => {
    const els = live();
    if (els.length < 2) {
      layer.show(false);
      return;
    }
    const hr = host.getBoundingClientRect();
    const blobs = els.map((e) => blobOf(e, hr.left, hr.top));
    const lookEl = o.look?.() || els[0];
    layer.look(lookOf(lookEl));
    const out = layer.draw(blobs, k(), blobs);
    layer.show(!!out);
  };
  const loop = () => {
    draw();
    if (performance.now() > until && stop) {
      stop();
      stop = null;
    }
  };
  const kick = (ms = 900) => {
    until = Math.max(until, performance.now() + ms);
    if (!stop) stop = onFrame(loop, host);
  };
  const onStart = () => kick(1200);
  const onEnd = () => kick(160);
  const types: [string, () => void][] = [['transitionrun', onStart], ['animationstart', onStart], ['transitionend', onEnd], ['transitioncancel', onEnd], ['animationend', onEnd]];
  for (const [t, f] of types) host.addEventListener(t, f);
  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => kick(120));
    ro.observe(host);
  }
  first = raf(() => {
    first = 0;
    kick(300);
  }, host);
  return {
    on: true,
    kick,
    draw,
    dispose() {
      for (const [t, f] of types) host.removeEventListener(t, f);
      ro?.disconnect();
      stop?.();
      stop = null;
      if (first) caf(first);
      first = 0;
      layer.dispose();
      mark.removeAttribute('data-liquid');
    },
  };
}
