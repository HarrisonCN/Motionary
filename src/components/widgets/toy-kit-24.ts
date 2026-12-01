/**
 * 17.24 helpers shared by the toy-like parts made after the interactions on yui.'s portfolio site yuidot.net
 * (talk-buddy, peek-buddy, float-bubbles, peel-card, tile-toss, mochi-jump, twin-title, follow-eyes). Pure functions
 * with no DOM access, so they are easy to test. Original implementations of general interaction ideas seen on the site;
 * no code, characters, art or wording from it. Sources: docs/toy-motion-17-24.md and showcase/yuidot.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;

/* ---------------------------------------------------------------- shared */

/** A small seeded random generator (mulberry32): the same `seed` always gives the same numbers in [0, 1). */
export function seeded(seed = 1): () => number {
  let s = Math.floor(Math.abs(fin(seed, 1))) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Where an eye's pupil sits when the thing it looks at is (`dx`, `dy`) px away: in that direction, at most `reach` px
 * from the middle, getting there smoothly (a target 60 px away already pulls it more than halfway).
 */
export function lookAt(dx: number, dy: number, reach = 4): { x: number; y: number } {
  const x = fin(dx, 0);
  const y = fin(dy, 0);
  const d = Math.hypot(x, y);
  if (!d) return { x: 0, y: 0 };
  const k = (Math.max(0, fin(reach, 4)) * (d / (d + 50))) / d;
  return { x: r2(x * k), y: r2(y * k) };
}

/** How closed a blinking eyelid is `t` ms into a blink that lasts `dur` ms: 0 open, 1 shut at the middle, open again. */
export function lidAt(t: number, dur = 160): number {
  const D = Math.max(1, fin(dur, 160));
  const ms = fin(t, -1);
  if (ms <= 0 || ms >= D) return 0;
  return r2(Math.sin((Math.PI * ms) / D));
}

/** The wait before the next blink, `min`–`max` ms, for a random `roll` (0–1). */
export const blinkGap = (roll: number, min = 2200, max = 5200): number =>
  Math.round(Math.max(0, fin(min, 2200)) + clamp(fin(roll, 0.5), 0, 1) * Math.max(0, fin(max, 5200) - fin(min, 2200)));

/**
 * The squash of a soft body pressed by `p` (−1–1; negative stretches it): it gets `max` × `p` shorter and wider, keeping
 * roughly the same area (the width grows with one over the square root of the height).
 */
export function squash(p: number, max = 0.3): { sx: number; sy: number } {
  const sy = clamp(1 - Math.max(0, fin(max, 0.3)) * clamp(fin(p, 0), -1, 1), 0.2, 2);
  return { sx: r2(1 / Math.sqrt(sy)), sy: r2(sy) };
}

/* ---------------------------------------------------------------- talk buddy */

/** The lines of a `lines` attribute: split at `|` or new lines, trimmed, empty ones dropped. */
export function parseLines(list: string | null | undefined): string[] {
  return String(list ?? '')
    .split(/\||\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * The line to say after line `i` of `n`: the next one round, or with `random` any other line (picked by `roll`, 0–1),
 * never the same one twice in a row. −1 when there are no lines.
 */
export function nextLine(i: number, n: number, random = false, roll = 0): number {
  const N = Math.max(0, Math.floor(fin(n, 0)));
  if (!N) return -1;
  const at = Math.floor(fin(i, -1));
  if (N === 1) return 0;
  if (!random || at < 0 || at >= N) return (((at + 1) % N) + N) % N;
  const k = Math.min(N - 2, Math.floor(clamp(fin(roll, 0), 0, 0.9999) * (N - 1)));
  return k >= at ? k + 1 : k;
}

/** How many of a line's `len` characters show `ms` after it starts typing at `cps` characters a second. */
export function typedCount(ms: number, len: number, cps = 28): number {
  const L = Math.max(0, Math.floor(fin(len, 0)));
  return clamp(Math.floor((Math.max(0, fin(ms, 0)) * Math.max(1, fin(cps, 28))) / 1000), 0, L);
}

/* ---------------------------------------------------------------- peek buddy */

export type PeekEdge = 'top' | 'right' | 'bottom' | 'left';
export const PEEK_EDGES: readonly PeekEdge[] = ['top', 'right', 'bottom', 'left'];

/** A `edge` attribute as an edge (top by default). */
export const peekEdge = (v: string | null | undefined): PeekEdge => (PEEK_EDGES.includes(v as PeekEdge) ? (v as PeekEdge) : 'top');

/**
 * The CSS transform of a buddy `size` px across that waits behind a card, just inside its `edge`, and rises `out` (0
 * tucked away, 1 out) of the way to show `show` (0–1) of itself past that edge, head first: upright over the top edge,
 * upside down under the bottom one and on its side past the left or right one.
 */
export function peekTransform(edge: string, out: number, size: number, show = 0.6): string {
  const S = Math.max(0, fin(size, 56));
  const d = r2(S * (1 - clamp(fin(out, 0), -0.2, 1.4) * clamp(fin(show, 0.6), 0, 1)));
  const e = peekEdge(edge);
  if (e === 'top') return `translate(0px, ${d}px)`;
  if (e === 'bottom') return `translate(0px, ${r2(-d)}px) rotate(180deg)`;
  if (e === 'left') return `translate(${d}px, 0px) rotate(-90deg)`;
  return `translate(${r2(-d)}px, 0px) rotate(90deg)`;
}

/* ---------------------------------------------------------------- float bubbles */

/**
 * Where bubble `i` drifts `t` ms in: a slow bob up and down with a sideways sway (`amp` px), each bubble out of step with
 * the others, and a gentle wobble of its skin (`sx`, `sy` about 1).
 */
export function bubbleDrift(t: number, i: number, amp = 8): { x: number; y: number; sx: number; sy: number } {
  const s = fin(t, 0) / 1000;
  const k = Math.max(0, Math.floor(fin(i, 0)));
  const A = Math.max(0, fin(amp, 8));
  const ph = k * 2.399; // the golden angle keeps neighbours out of step
  const w = Math.sin(s * 3.1 + ph * 1.7) * 0.035;
  return {
    x: r2(Math.sin(s * 0.9 + ph) * A * 0.6),
    y: r2(Math.sin(s * 1.3 + ph * 1.3) * A),
    sx: r2(1 + w),
    sy: r2(1 - w),
  };
}

/**
 * A thing dropped from rest falling `h` px to a floor under gravity `g` (px/s²) and bouncing, losing `bounce` of its
 * speed each time: how far down it is `t` ms after it was let go (0 at the start, `h` on the floor) and whether it has
 * come to rest.
 */
export function dropFall(t: number, h: number, g = 2400, bounce = 0.42): { y: number; done: boolean } {
  const H = Math.max(0, fin(h, 0));
  const G = Math.max(1, fin(g, 2400));
  const e = clamp(fin(bounce, 0.42), 0, 0.9);
  let s = Math.max(0, fin(t, 0)) / 1000;
  if (!H) return { y: 0, done: true };
  const t1 = Math.sqrt((2 * H) / G);
  if (s < t1) return { y: r2(0.5 * G * s * s), done: false };
  s -= t1;
  let v = e * G * t1;
  for (let k = 0; k < 8 && v > 30; k++) {
    const T = (2 * v) / G;
    if (s < T) return { y: r2(H - (v * s - 0.5 * G * s * s)), done: false };
    s -= T;
    v *= e;
  }
  return { y: r2(H), done: true };
}

/* ---------------------------------------------------------------- peel card */

export type PeelCorner = 'tl' | 'tr' | 'bl' | 'br';
export const PEEL_CORNERS: readonly PeelCorner[] = ['tl', 'tr', 'bl', 'br'];

/** A `corner` attribute as a corner (bottom right by default). */
export const peelCorner = (v: string | null | undefined): PeelCorner => (PEEL_CORNERS.includes(v as PeelCorner) ? (v as PeelCorner) : 'br');

/**
 * The shapes of a `w` × `h` card whose `corner` is folded back by `d` px along a 45° crease: `front` is what is left of
 * the face (a CSS `polygon()`), `flap` the folded-over triangle lying on it and `hole` the bared triangle where the back
 * shows. `d` is kept between 0 and the shorter side, so the crease never leaves the card.
 */
export function peelShapes(corner: string, w: number, h: number, d: number): { front: string; flap: string; hole: string } {
  const W = Math.max(0, fin(w, 0));
  const H = Math.max(0, fin(h, 0));
  const D = clamp(fin(d, 0), 0, Math.min(W, H));
  const c = peelCorner(corner);
  const fx = c === 'tl' || c === 'bl';
  const fy = c === 'tl' || c === 'tr';
  // drawn for the bottom right corner, then mirrored
  const pt = (x: number, y: number) => `${r2(fx ? W - x : x)}px ${r2(fy ? H - y : y)}px`;
  const poly = (...p: [number, number][]) => `polygon(${p.map(([x, y]) => pt(x, y)).join(', ')})`;
  return {
    front: poly([0, 0], [W, 0], [W, H - D], [W - D, H], [0, H]),
    flap: poly([W, H - D], [W - D, H], [W - D, H - D]),
    hole: poly([W, H - D], [W, H], [W - D, H]),
  };
}

/**
 * How far a corner is peeled when it is dragged (`dx`, `dy`) px from where it was grabbed: the drag measured along the
 * card's diagonal, towards its middle (a 45° crease moves half as far as the corner).
 */
export function peelDrag(corner: string, dx: number, dy: number): number {
  const c = peelCorner(corner);
  const sx = c === 'tl' || c === 'bl' ? 1 : -1;
  const sy = c === 'tl' || c === 'tr' ? 1 : -1;
  return r2(Math.max(0, (sx * fin(dx, 0) + sy * fin(dy, 0)) / 2));
}

/* ---------------------------------------------------------------- tile toss */

/** One tossed tile: its middle (`x`, `y`) in px, its speed (px/s), its turn `a` (deg) and spin `va` (deg/s), and whether it is at rest. */
export interface TossTile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  rest: boolean;
}

/**
 * Tile `i` of `n`, `size` px across, thrown into a box `w` px wide: it starts above the box, spread across it, with a
 * little sideways speed and spin from `rnd` (a 0–1 generator, e.g. `seeded()`).
 */
export function tossStart(i: number, n: number, w: number, size: number, rnd: () => number = Math.random): TossTile {
  const N = Math.max(1, Math.floor(fin(n, 1)));
  const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
  const S = Math.max(1, fin(size, 48));
  const W = Math.max(S, fin(w, 240));
  const lane = (W - S) / N;
  const r = () => clamp(fin(rnd(), 0.5), 0, 1);
  return {
    x: r2(S / 2 + lane * (k + 0.2 + r() * 0.6)),
    y: r2(-S * (0.8 + k * 0.9 + r() * 0.6)),
    vx: r2((r() - 0.5) * 260),
    vy: r2(80 + r() * 120),
    a: r2((r() - 0.5) * 60),
    va: r2((r() - 0.5) * 720),
    rest: false,
  };
}

/**
 * One step of `dt` ms for a tossed tile in a box `w` × `h` px: gravity `g` pulls it down, the walls and the floor bounce
 * it back (losing half its speed and some spin), the floor's friction slows it, and it comes to rest lying on the floor
 * at whatever tilt it landed with (kept within ±18°).
 */
export function tossStep(t: TossTile, dt: number, w: number, h: number, size: number, g = 2600): TossTile {
  if (t.rest) return t;
  const s = clamp(fin(dt, 16), 0, 64) / 1000;
  const S = Math.max(1, fin(size, 48));
  const W = Math.max(S, fin(w, 240));
  const H = Math.max(S, fin(h, 160));
  let { x, y, vx, vy, a, va } = t;
  vy += Math.max(0, fin(g, 2600)) * s;
  x += vx * s;
  y += vy * s;
  a += va * s;
  const half = S / 2;
  if (x < half) [x, vx, va] = [half, Math.abs(vx) * 0.5, -va * 0.6];
  else if (x > W - half) [x, vx, va] = [W - half, -Math.abs(vx) * 0.5, -va * 0.6];
  let rest = false;
  if (y > H - half) {
    y = H - half;
    vy = -Math.abs(vy) * 0.38;
    vx *= 0.72;
    va = va * 0.5 + (vx / half) * 20;
    if (Math.abs(vy) < 60 && Math.abs(vx) < 14) {
      rest = true;
      vx = vy = va = 0;
      a = clamp(((a % 360) + 540) % 360 - 180, -18, 18);
    }
  }
  return { x: r2(x), y: r2(y), vx: r2(vx), vy: r2(vy), a: r2(a), va: r2(va), rest };
}

/** Where tile `i` of `n` lies at rest when there is no motion (reduced motion): along the floor, each a little turned. */
export function tossRest(i: number, n: number, w: number, h: number, size: number): TossTile {
  const N = Math.max(1, Math.floor(fin(n, 1)));
  const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
  const S = Math.max(1, fin(size, 48));
  const W = Math.max(S, fin(w, 240));
  const lane = (W - S) / N;
  return { x: r2(S / 2 + lane * (k + 0.5)), y: r2(Math.max(S, fin(h, 160)) - S / 2), vx: 0, vy: 0, a: [-12, 8, -4, 14, -9, 5][k % 6], va: 0, rest: true };
}

/* ---------------------------------------------------------------- mochi jump */

/** How charged a jump is after the mochi has been held down `ms` ms: 0–1, filling fast at first and reaching 1 at `full` ms. */
export function mochiCharge(ms: number, full = 900): number {
  const f = clamp(fin(ms, 0) / Math.max(1, fin(full, 900)), 0, 1);
  return r2(1 - (1 - f) * (1 - f));
}

/** The height (px) of a jump with `power` (0–1): a hop of 14 px at least, up to `max`. */
export const jumpHeight = (power: number, max = 90): number => r2(14 + (Math.max(14, fin(max, 90)) - 14) * clamp(fin(power, 0), 0, 1));

/**
 * A mochi's jump `t` ms after take-off to a height of `H` px under gravity `g` (px/s²): how high it is (`y`, up is
 * positive), its stretch while it flies (taller and thinner the faster it goes), the squash and wobble when it lands, and
 * whether it has settled.
 */
export function mochiHop(t: number, H: number, g = 2600): { y: number; sx: number; sy: number; done: boolean } {
  const h = Math.max(0, fin(H, 0));
  const G = Math.max(1, fin(g, 2600));
  const s = Math.max(0, fin(t, 0)) / 1000;
  const v0 = Math.sqrt(2 * G * h);
  const T = (2 * v0) / G;
  if (h && s < T) {
    const v = v0 - G * s;
    const k = squash(-0.6 * (Math.abs(v) / v0), 0.3);
    return { y: r2(v0 * s - 0.5 * G * s * s), sx: k.sx, sy: k.sy, done: false };
  }
  const tau = s - T;
  const amp = 0.18 + 0.22 * Math.min(1, h / 90);
  const p = amp * Math.exp(-tau / 0.11) * Math.cos(2 * Math.PI * 4.2 * tau);
  const k = squash(p / 0.3, 0.3);
  return { y: 0, sx: k.sx, sy: k.sy, done: tau > 0.6 };
}

/* ---------------------------------------------------------------- twin title */

/** A text split into the characters people see (emoji and accented letters stay whole where the browser can tell). */
export function splitChars(text: string | null | undefined): string[] {
  const s = String(text ?? '');
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;
  if (Seg) return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment);
  return Array.from(s);
}

/** The start delay (ms) of letter `i` of `n` in a stagger of `stagger` ms that runs from the `start`, the `end` or the `center` out. */
export function letterDelay(i: number, n: number, stagger = 45, from = 'start'): number {
  const N = Math.max(1, Math.floor(fin(n, 1)));
  const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
  const st = Math.max(0, fin(stagger, 45));
  const pos = from === 'end' ? N - 1 - k : from === 'center' ? Math.abs(k - (N - 1) / 2) : k;
  return Math.round(pos * st);
}

/** The CSS translate of a title's outline twin `p` (0 in register, 1 fully apart) of the way to `offset` px down and right. */
export const twinShift = (p: number, offset = 6): string => {
  const d = r2(clamp(fin(p, 0), -0.5, 1.5) * fin(offset, 6));
  return `translate(${d}px, ${d}px)`;
};
