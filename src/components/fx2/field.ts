/**
 * 17.28 — Field pack (`motionary/fx/field` = `motionary/components/fx-field`): six effects for surfaces and backgrounds,
 * registered through `registerEffect()`. Each is persistent: run it once (`bindEffect(el, name, { trigger: 'load' })` or
 * `<usa-fx trigger="load">`) and it keeps reacting until the returned cleanup runs.
 *
 * What each one really is, so a page can choose honestly:
 * - `marbling` — Canvas 2D. Paper marbling: drops of ink float on the surface and keep their area exactly as they push
 *   each other aside; drag through them to comb, tap to drop more ink. Jaffer's marbling maths on the CPU, not a shader.
 * - `moire-field` — styles only. Two sets of fine rings interfere into large moving patterns; one set follows the pointer.
 * - `caustics` — a real WebGL2 fragment shader (rippled light like the floor of a pool), lit from the pointer. Without
 *   WebGL2 it falls back to a CSS gradient approximation and marks the element `data-usa-fx-fallback="css"`.
 * - `chromatic-split` — a CSS / SVG approximation of lens colour fringing: red and cyan copies of the element (as
 *   `drop-shadow` filters) part in the direction the pointer moves and settle back on a spring. No shader.
 * - `directional-hover` — a fill slides in from the edge the pointer came in by and leaves by the edge it went out by.
 *   CSS `clip-path` on a layer.
 * - `surface-dent` — the surface gives under a press: a soft dent with shading under the pointer (or the centre, for
 *   Enter / Space) that springs back without wobbling. CSS gradients.
 *
 * Input: everything works with mouse, pen, touch and trackpad (pointer events) and with the keyboard (focus counts as
 * hover; Enter / Space as a press). On screens without hover, hover effects answer to a press instead.
 * Performance: canvases stop off screen and in hidden tabs, keep the device-pixel ratio under a cap and size their work
 * by `quality` (`low` | `medium` | `high` | `ultra` | `auto`, the default, which reads the device). Reduced motion:
 * the background effects draw one still frame; the hover and press effects keep their end state without motion.
 */
import type { EffectContext, EffectDefinition } from '../fx/registry';
import { registerEffects } from '../fx/registry';
import { onFrame } from '../offscreen';

/* ------------------------------------------------------------------ shared helpers (exported for tests) */

export type Quality = 'low' | 'medium' | 'high' | 'ultra';
export const QUALITY_LEVELS: readonly Quality[] = ['low', 'medium', 'high', 'ultra'];
/** Work per quality level: the device-pixel-ratio cap for canvases and the most outline points per marbling drop. */
export const QUALITY: Record<Quality, { dpr: number; points: number }> = {
  low: { dpr: 1, points: 360 },
  medium: { dpr: 1.5, points: 640 },
  high: { dpr: 2, points: 900 },
  ultra: { dpr: 2.5, points: 1400 },
};

/**
 * `auto` picks a level from what the device says about itself: data saver or ≤ 2 cores → low, ≤ 4 cores or ≤ 4 GB → medium,
 * otherwise high (ultra only when asked for). Anything else is read as a level name.
 */
export function qualityLevel(option: unknown, device?: { cores?: number; memory?: number; saveData?: boolean }): Quality {
  const o = String(option ?? 'auto').toLowerCase();
  if ((QUALITY_LEVELS as readonly string[]).includes(o)) return o as Quality;
  const nav: any = typeof navigator === 'object' ? navigator : {};
  const cores = device?.cores ?? nav.hardwareConcurrency ?? 4;
  const memory = device?.memory ?? nav.deviceMemory ?? 8;
  const saveData = device?.saveData ?? !!nav.connection?.saveData;
  if (saveData || cores <= 2) return 'low';
  if (cores <= 4 || memory <= 4) return 'medium';
  return 'high';
}

/**
 * Mathematical marbling (after Jaffer): dropping ink of radius `r` at (cx, cy) pushes every point outward so that areas
 * are kept. Returns the new position of (x, y).
 */
export function inkDrop(x: number, y: number, cx: number, cy: number, r: number): [number, number] {
  const dx = x - cx;
  const dy = y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-9) return [x, y];
  const k = Math.sqrt(1 + (r * r) / d2);
  return [cx + dx * k, cy + dy * k];
}

/**
 * A stylus drawn through the ink along a line through (bx, by) in unit direction (mx, my): points are carried along the
 * line by `z`, less the further they are from it (half as far every `c` pixels). Also from Jaffer's marbling maths.
 */
export function tineLine(x: number, y: number, bx: number, by: number, mx: number, my: number, z: number, c: number): [number, number] {
  const d = Math.abs((x - bx) * -my + (y - by) * mx);
  const f = z * Math.pow(0.5, d / Math.max(1e-3, c));
  return [x + mx * f, y + my * f];
}

/** Which edge a point (px from the box's top left) is nearest to: the side a pointer came in or went out by. */
export function entryEdge(x: number, y: number, w: number, h: number): 'top' | 'right' | 'bottom' | 'left' {
  const d = { top: y, right: w - x, bottom: h - y, left: x };
  let edge: keyof typeof d = 'top';
  for (const k of ['right', 'bottom', 'left'] as const) if (d[k] < d[edge]) edge = k;
  return edge;
}

/** The `clip-path` that hides a fill layer against one edge (it then grows from that edge to `inset(0)`). */
export const edgeClip = (edge: 'top' | 'right' | 'bottom' | 'left'): string =>
  edge === 'top' ? 'inset(0 0 100% 0)' : edge === 'right' ? 'inset(0 0 0 100%)' : edge === 'bottom' ? 'inset(100% 0 0 0)' : 'inset(0 100% 0 0)';

/* ------------------------------------------------------------------ plumbing */

const prior = /*#__PURE__*/ new WeakMap<HTMLElement, { count: number; position: string }>();
/** Make `el` a positioning context while any of these effects is on it; put it back afterwards. */
function hold(el: HTMLElement): () => void {
  let h = prior.get(el);
  if (!h) {
    h = { count: 0, position: el.style.position };
    prior.set(el, h);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  }
  h.count++;
  return () => {
    if (--h!.count) return;
    el.style.position = h!.position;
    prior.delete(el);
  };
}

function layer(el: HTMLElement, name: string, tag: 'div' | 'canvas' = 'div'): HTMLElement {
  const o = document.createElement(tag);
  o.setAttribute('aria-hidden', 'true');
  o.setAttribute('data-usa-fx-layer', name);
  o.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;';
  el.prepend(o);
  return o;
}

/** A canvas behind the element's content, sized to it at a capped DPR; calls `draw` every frame while visible. */
function canvasLoop(el: HTMLElement, ctx: EffectContext, dprCap: number, start: (c: HTMLCanvasElement, w: number, h: number, dpr: number) => (t: number, dt: number) => void): () => void {
  const release = hold(el);
  const c = layer(el, 'canvas', 'canvas') as HTMLCanvasElement;
  c.style.zIndex = '0';
  let w = 0;
  let h = 0;
  let draw: ((t: number, dt: number) => void) | null = null;
  const size = () => {
    const r = el.getBoundingClientRect();
    const dpr = Math.min(dprCap, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1 && draw) return;
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    draw = start(c, w, h, dpr);
    if (ctx.reduced) draw(0, 16);
  };
  size();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null;
  ro?.observe(el);
  let clock = 0;
  const stop = ctx.reduced ? () => undefined : onFrame((_t, dt) => draw?.((clock += Math.min(64, dt) / 1000), Math.min(64, dt)), c);
  return () => {
    stop();
    ro?.disconnect();
    c.remove();
    release();
  };
}

/** Pointer position in the element's box, tracked while the pointer is over it (any pointer type). */
function pointer(el: HTMLElement): { x: number; y: number; on: boolean; off: () => void } {
  const p = { x: 0, y: 0, on: false, off: () => undefined as void };
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
    p.on = true;
  };
  const leave = () => (p.on = false);
  el.addEventListener('pointermove', move, { passive: true });
  el.addEventListener('pointerdown', move, { passive: true });
  el.addEventListener('pointerleave', leave);
  p.off = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerdown', move);
    el.removeEventListener('pointerleave', leave);
  };
  return p;
}

const colorOk = (v: unknown, fallback: string): string => {
  const s = String(v ?? '');
  return s && typeof CSS !== 'undefined' && CSS.supports?.('color', s) ? s : fallback;
};

/** A critically damped follower: x moves toward `to` in about `ms`, never past it. */
const follow = (x: number, to: number, dtMs: number, ms = 140): number => to + (x - to) * Math.exp(-dtMs / Math.max(1, ms / 4));

/** Run a cleanup at most once, however many times it is called. */
const once = (fn: () => void): (() => void) => {
  let done = false;
  return () => {
    if (!done) (done = true), fn();
  };
};

/* ------------------------------------------------------------------ effects */

const marbling: EffectDefinition = {
  name: 'marbling',
  kind: 'background',
  reduced: 'run',
  description: 'Canvas 2D paper marbling: drops of ink float on the surface; drag through them to comb, click to drop more. Exact area-keeping maths, CPU.',
  defaults: { quality: 'auto', colors: '#1d3557,#e63946,#f1faee,#a8dadc,#457b9d', paper: '#f6f1e7', drops: 9, sharpness: 18 },
  run(el, o, ctx) {
    const palette = String(o.colors || '').split(',').map((c) => colorOk(c.trim(), '')).filter(Boolean);
    const colors = palette.length ? palette : ['#1d3557', '#e63946', '#f1faee', '#a8dadc', '#457b9d'];
    const paper = colorOk(o.paper, '#f6f1e7');
    const first = Math.max(0, Math.min(24, Math.round(Number(o.drops) || 9)));
    const sharp = Math.max(4, Math.min(80, Number(o.sharpness) || 18));
    const MAX_DROPS = 28;
    const q = QUALITY[qualityLevel(o.quality)];
    const MAX_POINTS = q.points;
    // each drop is a closed outline of points; later drops are drawn over earlier ones
    let drops: { color: string; pts: number[] }[] = [];
    let dirty = true;
    let w = 0;
    let h = 0;
    const each = (f: (x: number, y: number) => [number, number]) => {
      for (const d of drops)
        for (let i = 0; i < d.pts.length; i += 2) {
          const [x, y] = f(d.pts[i], d.pts[i + 1]);
          d.pts[i] = x;
          d.pts[i + 1] = y;
        }
    };
    // stretched outlines get extra points where neighbours drift apart, up to a cap
    const refine = () => {
      for (const d of drops) {
        if (d.pts.length / 2 >= MAX_POINTS) continue;
        const out: number[] = [];
        const p = d.pts;
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length;
          out.push(p[i], p[i + 1]);
          if (Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]) > 6 && out.length / 2 < MAX_POINTS) out.push((p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2);
        }
        d.pts = out;
      }
    };
    let n = 0;
    const drop = (cx: number, cy: number, r: number) => {
      each((x, y) => inkDrop(x, y, cx, cy, r));
      const pts: number[] = [];
      const k = Math.max(48, Math.min(240, Math.round(r * 1.2)));
      for (let i = 0; i < k; i++) pts.push(cx + Math.cos((i / k) * Math.PI * 2) * r, cy + Math.sin((i / k) * Math.PI * 2) * r);
      drops.push({ color: colors[n++ % colors.length], pts });
      if (drops.length > MAX_DROPS) drops = drops.slice(-MAX_DROPS);
      dirty = true;
    };
    const comb = (bx: number, by: number, dx: number, dy: number) => {
      const len = Math.hypot(dx, dy);
      if (len < 0.5) return;
      each((x, y) => tineLine(x, y, bx, by, dx / len, dy / len, len, sharp));
      refine();
      dirty = true;
    };
    let s = 5;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const stop = canvasLoop(el, ctx, q.dpr, (c, cw, ch, dpr) => {
      const g = c.getContext('2d')!;
      if (!drops.length || Math.abs(cw - w) > 1 || Math.abs(ch - h) > 1) {
        w = cw;
        h = ch;
        drops = [];
        n = 0;
        for (let i = 0; i < first; i++) drop(w * (0.15 + rnd() * 0.7), h * (0.15 + rnd() * 0.7), Math.min(w, h) * (0.08 + rnd() * 0.12));
      }
      dirty = true;
      return () => {
        if (!dirty) return;
        dirty = false;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.fillStyle = paper;
        g.fillRect(0, 0, w, h);
        for (const d of drops) {
          g.beginPath();
          for (let i = 0; i < d.pts.length; i += 2) i ? g.lineTo(d.pts[i], d.pts[i + 1]) : g.moveTo(d.pts[i], d.pts[i + 1]);
          g.closePath();
          g.fillStyle = d.color;
          g.fill();
        }
      };
    });
    // pointer: drag combs, a tap drops ink; keyboard: arrows comb through the middle, Enter drops ink there
    let last: { x: number; y: number; moved: boolean; id: number } | null = null;
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      last = { ...local(e), moved: false, id: e.pointerId };
    };
    const move = (e: PointerEvent) => {
      if (!last || e.pointerId !== last.id) return;
      const p = local(e);
      const dx = p.x - last.x;
      const dy = p.y - last.y;
      if (Math.hypot(dx, dy) < 2) return;
      last.moved = true;
      comb(last.x, last.y, dx, dy);
      last.x = p.x;
      last.y = p.y;
    };
    const up = (e: PointerEvent) => {
      if (!last || e.pointerId !== last.id) return;
      if (!last.moved) drop(last.x, last.y, Math.min(w, h) * (0.06 + rnd() * 0.08));
      last = null;
    };
    const key = (e: KeyboardEvent) => {
      if (e.target !== el) return;
      const step = Math.min(w, h) * 0.12;
      const dir: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (dir[e.key]) {
        e.preventDefault();
        comb(w / 2, h / 2, ...dir[e.key]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        drop(w / 2, h / 2, Math.min(w, h) * 0.1);
      }
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', key);
    const touch = el.style.touchAction;
    el.style.touchAction = 'none';
    return once(() => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
      el.style.touchAction = touch;
      stop();
    });
  },
};

const moireField: EffectDefinition = {
  name: 'moire-field',
  kind: 'background',
  reduced: 'run',
  description: 'CSS moiré: two sets of fine rings interfere into large shifting patterns; the second set follows the pointer. Styles only.',
  defaults: { color: 'rgba(20,20,30,.55)', spacing: 7, background: 'transparent' },
  run(el, o, ctx) {
    const release = hold(el);
    const ink = colorOk(o.color, 'rgba(20,20,30,.55)');
    const gap = Math.max(3, Math.min(40, Number(o.spacing) || 7));
    const l = layer(el, 'moire');
    l.style.zIndex = '0';
    l.style.backgroundColor = colorOk(o.background, 'transparent');
    const rings = (v: string) => `repeating-radial-gradient(circle at var(--${v}x) var(--${v}y), ${ink} 0 1px, transparent 1px ${gap}px)`;
    l.style.backgroundImage = `${rings('a')}, ${rings('b')}`;
    let ax = 0.42;
    let ay = 0.5;
    let bx = 0.58;
    let by = 0.5;
    let tx = bx;
    let ty = by;
    const paint = () => {
      l.style.setProperty('--ax', `${(ax * 100).toFixed(2)}%`);
      l.style.setProperty('--ay', `${(ay * 100).toFixed(2)}%`);
      l.style.setProperty('--bx', `${(bx * 100).toFixed(2)}%`);
      l.style.setProperty('--by', `${(by * 100).toFixed(2)}%`);
    };
    paint();
    const ptr = pointer(el);
    let clock = 0;
    const stop = ctx.reduced
      ? () => undefined
      : onFrame((_t, dtMs) => {
          const dt = Math.min(64, dtMs);
          clock += dt / 1000;
          if (ptr.on) {
            const r = el.getBoundingClientRect();
            tx = ptr.x / Math.max(1, r.width);
            ty = ptr.y / Math.max(1, r.height);
          } else {
            // with nobody pointing, the two centres circle each other slowly
            tx = 0.5 + Math.cos(clock * 0.25) * 0.1;
            ty = 0.5 + Math.sin(clock * 0.31) * 0.08;
          }
          ax = 0.5 - (tx - 0.5) * 0.35;
          ay = 0.5 - (ty - 0.5) * 0.35;
          bx = follow(bx, tx, dt, 300);
          by = follow(by, ty, dt, 300);
          paint();
        }, l);
    return once(() => {
      stop();
      ptr.off();
      l.remove();
      release();
    });
  },
};

const CAUSTICS_FS = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uTime; uniform vec2 uLight; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uScale;
out vec4 outColor;
// layered domain-warped sines: the classic cheap caustic, bright where the warped lines bunch together
float caustic(vec2 p, float t) {
  vec2 i = p; float c = 1.0; float inten = .005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1. - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = mod(uv * uScale * vec2(uSize.x / uSize.y, 1.) * 6.2831, 6.2831) - 250.;
  float c = caustic(p, uTime * .5 + 23.);
  float light = 1. - smoothstep(0., .9, distance(uv, uLight));
  vec3 col = mix(uDeep, uShallow, .35 + .45 * light) + vec3(c) * (.35 + .65 * light);
  outColor = vec4(clamp(col, 0., 1.), 1.);
}`;

const caustics: EffectDefinition = {
  name: 'caustics',
  kind: 'background',
  reduced: 'run',
  description: 'A WebGL2 fragment shader of rippled pool light, brighter under the pointer; a CSS gradient approximation without WebGL2.',
  defaults: { quality: 'auto', deep: '#06324a', shallow: '#1f8fb0', scale: 1, speed: 1 },
  run(el, o, ctx) {
    const lvl = qualityLevel(o.quality);
    const q = QUALITY[lvl];
    const ptr = pointer(el);
    const speed = Math.max(0, Math.min(4, Number(o.speed) || 1));
    const scale = Math.max(0.2, Math.min(4, Number(o.scale) || 1));
    const rgb = (hex: unknown, fb: [number, number, number]): [number, number, number] => {
      const m = /^#?([0-9a-f]{6})$/i.exec(String(hex ?? ''));
      return m ? ([0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) as [number, number, number]) : fb;
    };
    const deep = rgb(o.deep, [0.024, 0.196, 0.29]);
    const shallow = rgb(o.shallow, [0.12, 0.56, 0.69]);
    let fallback: HTMLElement | null = null;
    const cssFallback = () => {
      // no WebGL2: two slowly counter-moving radial gradients read as light on water, and say so on the element
      const release = hold(el);
      fallback = layer(el, 'caustics-css');
      const d = `rgb(${deep.map((v) => Math.round(v * 255)).join(',')})`;
      const s = `rgb(${shallow.map((v) => Math.round(v * 255)).join(',')})`;
      fallback.style.background = `radial-gradient(120% 90% at 30% 20%, ${s}, transparent 60%), radial-gradient(90% 120% at 80% 90%, ${s}, transparent 55%), ${d}`;
      fallback.style.backgroundSize = '200% 200%';
      el.setAttribute('data-usa-fx-fallback', 'css');
      const a = ctx.animate(fallback, [{ backgroundPosition: '0% 0%' }, { backgroundPosition: '100% 100%' }], { duration: 14000 / speed, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      return () => {
        a?.cancel();
        fallback?.remove();
        el.removeAttribute('data-usa-fx-fallback');
        release();
      };
    };
    let gl: WebGL2RenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let lightX = 0.5;
    let lightY = 0.7;
    let undo: () => void = () => undefined;
    const stop = canvasLoop(el, ctx, Math.min(q.dpr, lvl === 'low' ? 0.75 : 1.25), (c) => {
      gl = gl ?? (c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }) as WebGL2RenderingContext | null);
      if (!gl) return () => undefined;
      if (!prog) {
        const sh = (type: number, src: string) => {
          const s = gl!.createShader(type)!;
          gl!.shaderSource(s, src);
          gl!.compileShader(s);
          return gl!.getShaderParameter(s, gl!.COMPILE_STATUS) ? s : null;
        };
        const vs = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
        const fs = sh(gl.FRAGMENT_SHADER, CAUSTICS_FS);
        if (!vs || !fs) return () => undefined;
        prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          prog = null;
          return () => undefined;
        }
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
      const g = gl;
      const p = prog;
      const u = (n: string) => g.getUniformLocation(p, n);
      const uSize = u('uSize');
      const uTime = u('uTime');
      const uLight = u('uLight');
      g.useProgram(p);
      g.uniform3fv(u('uDeep'), deep);
      g.uniform3fv(u('uShallow'), shallow);
      g.uniform1f(u('uScale'), scale);
      g.viewport(0, 0, c.width, c.height);
      return (t, dt) => {
        if (ptr.on) {
          const r = el.getBoundingClientRect();
          lightX = follow(lightX, ptr.x / Math.max(1, r.width), dt, 260);
          lightY = follow(lightY, 1 - ptr.y / Math.max(1, r.height), dt, 260);
        }
        g.uniform2f(uSize, c.width, c.height);
        g.uniform1f(uTime, t * speed);
        g.uniform2f(uLight, lightX, lightY);
        g.drawArrays(g.TRIANGLES, 0, 3);
      };
    });
    if (!gl || !prog) {
      stop();
      undo = cssFallback();
    } else undo = stop;
    const lose = () => {
      // the GPU took the context back (sleep, driver reset): carry on with the CSS version
      undo();
      undo = cssFallback();
    };
    const canvas = (gl as WebGL2RenderingContext | null)?.canvas as HTMLCanvasElement | undefined;
    canvas?.addEventListener('webglcontextlost', lose, { once: true });
    const off = once(() => {
      canvas?.removeEventListener('webglcontextlost', lose);
      ptr.off();
      undo();
    });
    return off;
  },
};

const chromaticSplit: EffectDefinition = {
  name: 'chromatic-split',
  kind: 'hover',
  reduced: 'skip',
  description: 'CSS/SVG approximation of colour fringing: red and cyan copies part along the pointer’s motion and settle on a spring.',
  defaults: { amount: 6, a: 'rgba(255,40,80,.75)', b: 'rgba(0,200,255,.75)' },
  run(el, o, ctx) {
    const amount = Math.max(0, Math.min(24, Number(o.amount) || 6));
    const ca = colorOk(o.a, 'rgba(255,40,80,.75)');
    const cb = colorOk(o.b, 'rgba(0,200,255,.75)');
    const before = el.style.filter;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let tx = 0;
    let ty = 0;
    let last: { x: number; y: number; t: number } | null = null;
    let stop: (() => void) | null = null;
    const paint = () => {
      const m = Math.hypot(x, y);
      el.style.filter = m < 0.05 ? before : `${before} drop-shadow(${x.toFixed(2)}px ${y.toFixed(2)}px 0 ${ca}) drop-shadow(${(-x).toFixed(2)}px ${(-y).toFixed(2)}px 0 ${cb})`.trim();
    };
    // a spring (stiffness 300, damping ratio ≈ 0.8) from the split toward the target
    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(0.032, dtMs / 1000);
      const k = 300;
      const c = 2 * 0.8 * Math.sqrt(k);
      vx += (k * (tx - x) - c * vx) * dt;
      vy += (k * (ty - y) - c * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      tx *= Math.exp(-dt / 0.08);
      ty *= Math.exp(-dt / 0.08);
      paint();
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) + Math.abs(tx) + Math.abs(ty) < 0.02) {
        x = y = vx = vy = 0;
        paint();
        stop?.();
        stop = null;
      }
    };
    const kick = (dx: number, dy: number) => {
      const len = Math.hypot(dx, dy) || 1;
      const s = Math.min(1, len / 20) * amount;
      tx = (dx / len) * s;
      ty = (dy / len) * s;
      stop = stop ?? onFrame(tick, el);
    };
    const move = (e: PointerEvent) => {
      const p = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (last && p.t > last.t) kick(((p.x - last.x) / (p.t - last.t)) * 16, ((p.y - last.y) / (p.t - last.t)) * 16);
      last = p;
    };
    const leave = () => (last = null);
    const focus = () => kick(amount * 2, 0);
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focusin', focus);
    if (ctx.event instanceof PointerEvent) move(ctx.event);
    const off = once(() => {
      stop?.();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', focus);
      el.style.filter = before;
    });
    return off;
  },
};

const directionalHover: EffectDefinition = {
  name: 'directional-hover',
  kind: 'hover',
  reduced: 'run',
  description: 'A fill slides in from the edge the pointer entered by and leaves by the edge it exits by; focus fills from below.',
  defaults: { color: 'rgba(20,20,24,.92)', ink: '#fff', duration: 320 },
  run(el, o, ctx) {
    const release = hold(el);
    const fill = layer(el, 'directional');
    fill.style.background = colorOk(o.color, 'rgba(20,20,24,.92)');
    fill.style.clipPath = edgeClip('bottom');
    fill.style.zIndex = '0';
    const duration = Math.max(0, Math.min(2000, Number(o.duration) || 320));
    const ink = colorOk(o.ink, '#fff');
    const color = el.style.color;
    // content above the fill
    const lifted: HTMLElement[] = [];
    for (const kid of Array.from(el.children) as HTMLElement[]) if (kid !== fill && getComputedStyle(kid).position === 'static') (kid.style.position = 'relative'), lifted.push(kid);
    const noHover = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
    let anim: Animation | null = null;
    const go = (from: string, to: string) => {
      anim?.cancel();
      fill.style.clipPath = to;
      el.style.color = to === 'inset(0)' ? ink : color;
      anim = ctx.reduced || !duration ? null : ctx.animate(fill, [{ clipPath: from }, { clipPath: to }], { duration, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    const edgeOf = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return entryEdge(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    };
    let inside = false;
    const enter = (e: PointerEvent) => {
      if (noHover && e.pointerType !== 'mouse') return;
      inside = true;
      go(edgeClip(edgeOf(e)), 'inset(0)');
    };
    const leave = (e: PointerEvent) => {
      if (!inside) return;
      inside = false;
      go('inset(0)', edgeClip(edgeOf(e)));
    };
    const down = (e: PointerEvent) => {
      if (!noHover || inside) return;
      inside = true;
      go(edgeClip(edgeOf(e)), 'inset(0)');
    };
    const up = (e: PointerEvent) => noHover && leave(e);
    const fin = () => !inside && ((inside = true), go(edgeClip('bottom'), 'inset(0)'));
    const fout = (e: FocusEvent) => !el.contains(e.relatedTarget as Node) && inside && ((inside = false), go('inset(0)', edgeClip('bottom')));
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('focusin', fin);
    el.addEventListener('focusout', fout);
    const off = once(() => {
      anim?.cancel();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('focusin', fin);
      el.removeEventListener('focusout', fout);
      lifted.forEach((k) => (k.style.position = ''));
      el.style.color = color;
      fill.remove();
      release();
    });
    return off;
  },
};

const surfaceDent: EffectDefinition = {
  name: 'surface-dent',
  kind: 'click',
  reduced: 'run',
  description: 'The surface gives under a press: a shaded dent under the pointer (centre for Enter / Space) that springs back without wobble.',
  defaults: { depth: 1, radius: 90 },
  run(el, o, ctx) {
    const release = hold(el);
    const dent = layer(el, 'dent');
    dent.style.zIndex = '1';
    dent.style.mixBlendMode = 'multiply';
    const depth = Math.max(0, Math.min(2, Number(o.depth) || 1));
    const radius = Math.max(20, Math.min(400, Number(o.radius) || 90));
    const tr = el.style.transform;
    let at = { x: 0, y: 0 };
    let d = 0;
    let v = 0;
    let target = 0;
    let stop: (() => void) | null = null;
    const paint = () => {
      const k = Math.max(0, d) * depth;
      // a dark rim and a soft light on the far side read as a shallow bowl
      dent.style.background = k < 0.003 ? 'none' : `radial-gradient(${radius}px circle at ${at.x}px ${at.y}px, rgba(0,0,0,${(0.18 * k).toFixed(3)}), rgba(0,0,0,${(0.05 * k).toFixed(3)}) 55%, transparent 72%), radial-gradient(${radius * 1.2}px circle at ${at.x + radius * 0.25}px ${at.y + radius * 0.3}px, rgba(255,255,255,${(0.12 * k).toFixed(3)}), transparent 70%)`;
      el.style.transform = `${tr} scale(${(1 - 0.012 * k).toFixed(4)})`.trim();
    };
    // critically damped: the surface comes back up without wobbling
    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(0.032, dtMs / 1000);
      const k = 420;
      v += (k * (target - d) - 2 * Math.sqrt(k) * v) * dt;
      d += v * dt;
      paint();
      if (Math.abs(target - d) < 0.002 && Math.abs(v) < 0.01) {
        d = target;
        paint();
        stop?.();
        stop = null;
      }
    };
    const press = (x: number, y: number) => {
      at = { x, y };
      target = 1;
      if (ctx.reduced) (d = 1), paint();
      else stop = stop ?? onFrame(tick, el);
    };
    const lift = () => {
      target = 0;
      if (ctx.reduced) (d = 0), paint();
      else stop = stop ?? onFrame(tick, el);
    };
    const down = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      press(e.clientX - r.left, e.clientY - r.top);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat) return;
      const r = el.getBoundingClientRect();
      press(r.width / 2, r.height / 2);
    };
    const keyUp = (e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && lift();
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', lift);
    el.addEventListener('pointerleave', lift);
    el.addEventListener('pointercancel', lift);
    el.addEventListener('keydown', key);
    el.addEventListener('keyup', keyUp);
    el.addEventListener('blur', lift, true);
    if (ctx.event instanceof PointerEvent && ctx.event.type === 'pointerdown') down(ctx.event);
    const off = once(() => {
      stop?.();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', lift);
      el.removeEventListener('pointerleave', lift);
      el.removeEventListener('pointercancel', lift);
      el.removeEventListener('keydown', key);
      el.removeEventListener('keyup', keyUp);
      el.removeEventListener('blur', lift, true);
      el.style.transform = tr;
      dent.remove();
      release();
    });
    return off;
  },
};

export const FIELD_FX: EffectDefinition[] = [marbling, moireField, caustics, chromaticSplit, directionalHover, surfaceDent];

/** What each field effect is made with: `shader` (GPU program), `canvas` (2D canvas on the CPU) or `css` (styles only). */
export const FIELD_TECH: Record<string, 'shader' | 'canvas' | 'css'> = {
  marbling: 'canvas',
  'moire-field': 'css',
  caustics: 'shader',
  'chromatic-split': 'css',
  'directional-hover': 'css',
  'surface-dent': 'css',
};

export function registerFieldPack(): void {
  registerEffects(FIELD_FX);
}

/** The same quality table and resolver under the names the docs and demos use. */
export { QUALITY as FX_QUALITY, qualityLevel as fxQualityLevel };
