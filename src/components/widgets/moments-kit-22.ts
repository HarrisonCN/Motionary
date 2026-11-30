/**
 * 17.22 helpers shared by the parts rebuilt from 观默 (@guanmo_ai)'s UI Moments gallery on X (ink-switch,
 * bloom-toggle, rocker-switch, leaf-tabs, tide-progress, pebble-rating, domino-row, flip-coin). Pure functions with no
 * DOM access, so they are easy to test. Original implementations of the ideas named in the gallery; no code, art or
 * wording from it. Sources: docs/ui-moments-17-22.md and showcase/guanmo.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
const r2 = (n: number): number => Math.round(n * 100) / 100;

/* ---------------------------------------------------------------- ink switch */

/** The radius (px) a circle centred at (`cx`, `cy`) needs to cover a `w` × `h` box: the distance to its farthest corner. */
export function coverRadius(cx: number, cy: number, w: number, h: number): number {
  const x = Math.max(Math.abs(fin(cx, 0)), Math.abs(fin(w, 0) - fin(cx, 0)));
  const y = Math.max(Math.abs(fin(cy, 0)), Math.abs(fin(h, 0) - fin(cy, 0)));
  return r2(Math.hypot(x, y));
}

/** Where the `n` ink splashes fly when the ink lands: unit offsets fanned out behind the thumb, alternating up and down. */
export function splashes(n: number, seed = 0): { x: number; y: number; size: number }[] {
  const k = clamp(Math.floor(fin(n, 3)), 0, 8);
  return Array.from({ length: k }, (_, i) => {
    const a = (-0.55 + (1.1 * (i + 0.5)) / Math.max(1, k)) * Math.PI + Math.sin(fin(seed, 0) + i * 1.7) * 0.12;
    return { x: r2(-Math.cos(a)), y: r2(Math.sin(a) * (i % 2 ? 1 : -1)), size: r2(0.35 + ((i * 7 + 3) % 5) * 0.09) };
  });
}

/* ---------------------------------------------------------------- bloom toggle */

/**
 * The pose of petal `i` of `n` while a flower is `open` (0 closed – 1 open; a spring may overshoot): its angle round
 * the centre (degrees), how far it has opened (0–1+, from a later start for each petal, so they unfold one after
 * another) and its scale.
 */
export function petalPose(i: number, n: number, open: number, stagger = 0.08): { angle: number; open: number; scale: number } {
  const k = Math.max(1, Math.floor(fin(n, 6)));
  const s = clamp(fin(stagger, 0.08), 0, 0.5 / k);
  const start = clamp(Math.floor(fin(i, 0)), 0, k - 1) * s;
  const v = fin(open, 0);
  // every petal is fully open at 1; a spring's overshoot past 1 passes straight through to all of them
  const o = clamp((Math.min(v, 1) - start) / (1 - s * (k - 1) || 1), 0, 1) + clamp(v - 1, 0, 0.25);
  return { angle: r2((360 / k) * clamp(Math.floor(fin(i, 0)), 0, k - 1)), open: r2(o), scale: r2(0.35 + 0.65 * Math.min(1.15, o)) };
}

/* ---------------------------------------------------------------- leaf tabs */

/** Which way a page turns from tab `from` to tab `to`: 1 forward (the leaf folds to the left), -1 back, 0 none. */
export function leafTurn(from: number, to: number): -1 | 0 | 1 {
  const a = Math.floor(fin(from, 0));
  const b = Math.floor(fin(to, 0));
  return b > a ? 1 : b < a ? -1 : 0;
}

/* ---------------------------------------------------------------- tide progress */

/** `value` of `max` as a 0–1 fill (max ≤ 0 counts as empty). */
export function tideLevel(value: number, max = 100): number {
  const m = fin(max, 100);
  return m > 0 ? clamp(fin(value, 0) / m, 0, 1) : 0;
}

/**
 * An SVG path (in a `w` × `h` box) of water filled to `level` (0–1) whose surface is a sine wave of amplitude `amp`
 * (px), `waves` crests across and moved along by `phase` (radians). The wave flattens out at empty and full so the
 * water never spills past the box.
 */
export function wavePath(level: number, amp: number, phase: number, w = 100, h = 100, waves = 1.5, steps = 24): string {
  const W = Math.max(1, fin(w, 100));
  const H = Math.max(1, fin(h, 100));
  const l = clamp(fin(level, 0), 0, 1);
  const y0 = H * (1 - l);
  const a = Math.max(0, fin(amp, 0)) * Math.min(1, l * 8, (1 - l) * 8);
  const n = clamp(Math.floor(fin(steps, 24)), 4, 96);
  const k = (fin(waves, 1.5) * Math.PI * 2) / W;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (W * i) / n;
    pts.push(`${r2(x)} ${r2(y0 + Math.sin(x * k + fin(phase, 0)) * a)}`);
  }
  return `M0 ${H} L${pts.join(' L')} L${r2(W)} ${H} Z`;
}

/** Extra wave height (px) when the water level moves at `speed` (fill per second): it sloshes, then calms. Up to `max`. */
export function slosh(speed: number, max = 9): number {
  return r2(Math.min(Math.max(0, fin(max, 9)), Math.abs(fin(speed, 0)) * 14));
}

/* ---------------------------------------------------------------- pebble rating */

/**
 * A cairn of `max` pebbles, bottom first: each one's width (px) and its centre's height above the ground (px). The
 * stones get smaller towards the top and sit slightly off centre, as a stacked cairn does.
 */
export function cairn(max: number, base = 64, height = 0.42): { w: number; h: number; y: number; x: number }[] {
  const n = clamp(Math.floor(fin(max, 5)), 1, 10);
  const b = Math.max(8, fin(base, 64));
  let y = 0;
  return Array.from({ length: n }, (_, i) => {
    const w = r2(b * (1 - (0.42 * i) / Math.max(1, n - 1)));
    const hh = r2(w * clamp(fin(height, 0.42), 0.2, 1));
    const out = { w, h: hh, y: r2(y + hh / 2), x: r2(((i % 2 ? -1 : 1) * w) / 14 * (i ? 1 : 0)) };
    y += hh * 0.86;
    return out;
  });
}

/** A rating clamped to whole steps between 0 and `max`. */
export function stepRating(v: number, max: number): number {
  return clamp(Math.round(fin(v, 0)), 0, Math.max(1, Math.floor(fin(max, 5))));
}

/* ---------------------------------------------------------------- domino row */

/**
 * The angle (degrees) a domino of `height` leans at when it falls onto the next one `spacing` away (measured between
 * their near faces): it pivots on its far bottom edge until its top touches the next domino.
 */
export function dominoLean(spacing: number, height: number): number {
  const h = Math.max(1, fin(height, 40));
  const s = clamp(fin(spacing, 0), 0, h);
  return r2((Math.asin(s / h) * 180) / Math.PI);
}

/** The resting angles of a row of `count` fallen dominoes: each leans on the next, the last one lies flat. */
export function dominoRest(count: number, spacing: number, height: number): number[] {
  const n = clamp(Math.floor(fin(count, 8)), 1, 32);
  const lean = dominoLean(spacing, height);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? 90 : lean));
}

/** When (ms after the push) domino `i` starts to fall, a little sooner each time as the run picks up speed. */
export function dominoDelay(i: number, step = 90): number {
  const k = Math.max(0, Math.floor(fin(i, 0)));
  const s = Math.max(0, fin(step, 90));
  let t = 0;
  for (let j = 0; j < k; j++) t += s * Math.max(0.55, 1 - j * 0.05);
  return Math.round(t);
}

/* ---------------------------------------------------------------- flip coin */

/** A coin side: `heads` or `tails` (anything else is heads). */
export type CoinSide = 'heads' | 'tails';
export const parseSide = (v: string | null | undefined): CoinSide => (String(v ?? '').trim().toLowerCase() === 'tails' ? 'tails' : 'heads');

/**
 * The rotation (degrees about the vertical axis) a coin at `current` degrees turns to so that it lands on `side`
 * after at least `spins` full turns: heads faces the viewer at multiples of 360, tails at 180 past them.
 */
export function coinRotation(current: number, side: CoinSide, spins = 4): number {
  const c = fin(current, 0);
  const target = c + Math.max(0, Math.floor(fin(spins, 4))) * 360;
  const want = side === 'tails' ? 180 : 0;
  const base = Math.floor(target / 360) * 360 + want;
  return base >= target ? base : base + 360;
}

/** The side a coin turned to `rotation` degrees shows. */
export function coinSide(rotation: number): CoinSide {
  const r = ((Math.round(fin(rotation, 0)) % 360) + 360) % 360;
  return r > 90 && r < 270 ? 'tails' : 'heads';
}
