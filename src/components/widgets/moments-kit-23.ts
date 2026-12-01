/**
 * 17.23 helpers shared by the second set of parts rebuilt from 观默 (@guanmo_ai)'s UI Moments gallery (elastic-string,
 * merge-drops, jelly-cube, scrub-wave, zoom-slider, paper-plane, bell-toggle, tristate-check). Pure functions with no
 * DOM access, so they are easy to test. Original implementations of the ideas named in the gallery; no code, art or
 * wording from it. Sources: docs/ui-moments-17-23.md and showcase/guanmo-more.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;

/* ---------------------------------------------------------------- elastic string */

/**
 * How far a string pulled `pull` px off its line actually bends: freely up to half of `max`, then with growing
 * resistance, never past `max`. Keeps the sign.
 */
export function pluckBend(pull: number, max = 60): number {
  const m = Math.max(1, fin(max, 60));
  const p = fin(pull, 0);
  const a = Math.abs(p);
  const free = m / 2;
  const out = a <= free ? a : free + (m - free) * (1 - Math.exp(-(a - free) / (m - free)));
  return r2(Math.sign(p) * Math.min(m, out));
}

/**
 * The SVG path of a string `w` px long resting at height `y`. Held at (`at` × w, `y + bend`), it runs straight to the
 * point it is held at from both pins, the way a plucked string does; `at` is kept away from the pins.
 */
export function stringPath(w: number, y: number, bend: number, at = 0.5): string {
  const W = Math.max(1, fin(w, 200));
  const Y = fin(y, 0);
  const x = r2(W * clamp(fin(at, 0.5), 0.12, 0.88));
  return `M0 ${r2(Y)} L${x} ${r2(Y + fin(bend, 0))} L${r2(W)} ${r2(Y)}`;
}

/** The SVG path of a string swinging in its first mode: a smooth arch whose middle is `amp` px off the line. */
export function swingPath(w: number, y: number, amp: number): string {
  const W = Math.max(1, fin(w, 200));
  const Y = fin(y, 0);
  // a quadratic curve's middle sits halfway to its control point, so the control is twice as far out
  return `M0 ${r2(Y)} Q${r2(W / 2)} ${r2(Y + 2 * fin(amp, 0))} ${r2(W)} ${r2(Y)}`;
}

/**
 * The swing of a released string `t` ms after it was let go from `amp` px: a cosine at `freq` Hz under an exponential
 * decay that loses 1/e of its height every `decay` ms.
 */
export function stringSwing(amp: number, t: number, freq = 7, decay = 380): number {
  const ms = Math.max(0, fin(t, 0));
  const k = Math.max(1, fin(decay, 380));
  return r2(fin(amp, 0) * Math.exp(-ms / k) * Math.cos(2 * Math.PI * Math.max(0, fin(freq, 7)) * (ms / 1000)));
}

/** A string's swing frequency (Hz) for a `tension` (0.2–3, 1 = normal): it rises with the square root, as a real string's does. */
export function stringFreq(tension: number): number {
  return r2(7 * Math.sqrt(clamp(fin(tension, 1), 0.2, 3)));
}

/* ---------------------------------------------------------------- merge drops */

/** The radius of the drop two drops of radius `a` and `b` make when they merge: their areas add up. */
export function mergedRadius(a: number, b: number): number {
  return r2(Math.hypot(Math.max(0, fin(a, 0)), Math.max(0, fin(b, 0))));
}

/**
 * How strongly two drops pull on each other when their centres are `dist` px apart: 0 out of reach, rising to 1 when
 * their edges touch. `reach` is how far past touching the pull starts (px).
 */
export function dropPull(dist: number, a: number, b: number, reach = 40): number {
  const touch = Math.max(0, fin(a, 0)) + Math.max(0, fin(b, 0));
  const r = Math.max(1, fin(reach, 40));
  const gap = fin(dist, Infinity) - touch;
  if (!(gap < r)) return 0;
  if (gap <= 0) return 1;
  const f = 1 - gap / r;
  return r2(f * f);
}

/** Whether a drop let go `dist` px from the other drop's centre merges into it: when they overlap by a third of the small one. */
export const dropsMerge = (dist: number, big: number, small: number): boolean => fin(dist, Infinity) <= Math.max(0, fin(big, 0)) + Math.max(0, fin(small, 0)) * 0.34;

/* ---------------------------------------------------------------- jelly cube */

/**
 * The squash and stretch of a jelly block moving at (`vx`, `vy`) px/s: it stretches along the motion and thins across
 * it, keeping its volume, by up to `max`. `angle` is the motion's direction in degrees.
 */
export function jellyStretch(vx: number, vy: number, max = 0.28, per = 2600): { angle: number; along: number; across: number } {
  const x = fin(vx, 0);
  const y = fin(vy, 0);
  const s = Math.min(Math.max(0, fin(max, 0.28)), Math.hypot(x, y) / Math.max(1, fin(per, 2600)));
  const along = 1 + s;
  return { angle: s ? r2((Math.atan2(y, x) * 180) / Math.PI) : 0, along: r2(along), across: r2(1 / Math.sqrt(along)) };
}

/** The CSS transform of a jelly block at (`x`, `y`) px, stretched as `jellyStretch()` says, with an extra squash `press` (0–1). */
export function jellyTransform(x: number, y: number, stretch: { angle: number; along: number; across: number }, press = 0): string {
  const p = clamp(fin(press, 0), -0.5, 0.5);
  const a = fin(stretch.angle, 0);
  return `translate(${r2(fin(x, 0))}px, ${r2(fin(y, 0))}px) rotate(${a}deg) scale(${r2(fin(stretch.along, 1) * (1 + p * 0.5))}, ${r2(fin(stretch.across, 1) * (1 - p))}) rotate(${r2(-a)}deg)`;
}

/** A drag (`dx`, `dy`) kept inside a box: free up to `room` px from home, then rubber-banded. */
export function jellyLeash(dx: number, dy: number, room = 70): { x: number; y: number } {
  const R = Math.max(1, fin(room, 70));
  const x = fin(dx, 0);
  const y = fin(dy, 0);
  const d = Math.hypot(x, y);
  if (d <= R) return { x: r2(x), y: r2(y) };
  const k = (R + R * 0.5 * (1 - Math.exp(-(d - R) / R))) / d;
  return { x: r2(x * k), y: r2(y * k) };
}

/* ---------------------------------------------------------------- scrub wave */

/** `n` bar heights (0.12–1) for a waveform, the same for the same `seed`: louder in the middle, like a voice note. */
export function wavePeaks(n: number, seed = 1): number[] {
  const k = clamp(Math.floor(fin(n, 48)), 1, 400);
  let s = (Math.floor(Math.abs(fin(seed, 1))) % 2147483646) + 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: k }, (_, i) => {
    const env = 0.45 + 0.55 * Math.sin(Math.PI * ((i + 0.5) / k));
    return r2(clamp(0.12 + 0.88 * env * (0.35 + 0.65 * rnd()), 0.12, 1));
  });
}

/** Bar heights from a comma or space separated list of numbers (0–1); bad entries and an empty list give `null`. */
export function parsePeaks(list: string | null | undefined): number[] | null {
  const out = String(list ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .map((n) => r2(clamp(n, 0.05, 1)));
  return out.length ? out : null;
}

/** `m:ss` (or `h:mm:ss`) for `s` seconds. */
export function clockTime(s: number): string {
  const t = Math.max(0, Math.floor(fin(s, 0)));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/**
 * How much bar `i` of `n` swells when the pointer is at `at` (0–1 across the wave): 1 under the pointer, fading to 0
 * over `reach` bars on each side (a cosine bump). Nothing when `at` is null.
 */
export function swell(i: number, n: number, at: number | null, reach = 5): number {
  if (at === null || !Number.isFinite(at)) return 0;
  const k = Math.max(1, Math.floor(fin(n, 1)));
  const c = clamp(at, 0, 1) * k - 0.5;
  const d = Math.abs(fin(i, 0) - c);
  const r = Math.max(0.5, fin(reach, 5));
  return d >= r ? 0 : r2(0.5 + 0.5 * Math.cos((Math.PI * d) / r));
}

/* ---------------------------------------------------------------- zoom slider */

/**
 * The lift of tick `i` of `n` while the thumb is at `f` (0–1): ticks right by the thumb grow most, like icons in a
 * dock, falling off over `reach` ticks. 0–1.
 */
export function tickLift(i: number, n: number, f: number, reach = 3): number {
  const k = Math.max(2, Math.floor(fin(n, 24)));
  const at = clamp(fin(f, 0), 0, 1) * (k - 1);
  const d = Math.abs(fin(i, 0) - at);
  const r = Math.max(0.5, fin(reach, 3));
  return d >= r ? 0 : r2(Math.pow(1 - d / r, 2));
}

/** The text of a zoom value: `150%`, or with another unit `1.5×`. */
export function zoomText(v: number, unit = '%'): string {
  const n = fin(v, 0);
  const u = String(unit ?? '%');
  return `${Math.round(n * 100) / 100}${u}`;
}

/* ---------------------------------------------------------------- paper plane */

/**
 * Where a paper plane is `t` (0–1) into its flight off a button: it dips back a little, then climbs away up and to the
 * right on a curve, nose following its path, shrinking as it goes. `dist` is how far it flies (px).
 */
export function planeFlight(t: number, dist = 140): { x: number; y: number; angle: number; scale: number; opacity: number } {
  const p = clamp(fin(t, 0), 0, 1);
  const D = Math.max(1, fin(dist, 140));
  if (p < 0.15) {
    // a little wind-up: back and down, nose tipping up
    const w = Math.sin(Math.PI * (p / 0.15));
    return { x: r2(-6 * w), y: r2(3 * w), angle: r2(-8 * w), scale: 1, opacity: 1 };
  }
  const g = (p - 0.15) / 0.85;
  // a quadratic climb up and to the right; the nose follows the curve's slope
  const angle = (Math.atan2(-1.1 * D * g, D * (0.1 + 1.8 * g)) * 180) / Math.PI;
  return { x: r2(D * (0.1 * g + 0.9 * g * g)), y: r2(-0.55 * D * g * g), angle: r2(angle), scale: r2(1 - 0.45 * g), opacity: r2(p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3) };
}

/** A paper plane button's state. */
export type PlaneState = 'idle' | 'sending' | 'sent';

/* ---------------------------------------------------------------- bell toggle */

/**
 * A bell's swing (degrees) `t` ms after it was rung `amp` degrees: a damped pendulum. The clapper lags a quarter swing
 * behind and swings a little further (`clapper`).
 */
export function bellSwing(t: number, amp = 18, freq = 3.2, decay = 420): { bell: number; clapper: number } {
  const ms = Math.max(0, fin(t, 0));
  const A = fin(amp, 18) * Math.exp(-ms / Math.max(1, fin(decay, 420)));
  const w = 2 * Math.PI * Math.max(0, fin(freq, 3.2)) * (ms / 1000);
  return { bell: r2(A * Math.sin(w)), clapper: r2(A * 1.3 * Math.sin(w - Math.PI / 2) * (ms < 30 ? ms / 30 : 1)) };
}

/** A badge count as shown: nothing for 0 or less, `99+` past 99. */
export function bellBadge(n: number): string {
  const k = Math.floor(fin(n, 0));
  return k <= 0 ? '' : k > 99 ? '99+' : String(k);
}

/* ---------------------------------------------------------------- tristate check */

/** The state of a parent checkbox over children that are `checked`: all, none, or some (mixed). */
export function groupState(checked: boolean[]): 'all' | 'none' | 'some' {
  const list = Array.isArray(checked) ? checked : [];
  const on = list.filter(Boolean).length;
  return !list.length || on === 0 ? 'none' : on === list.length ? 'all' : 'some';
}

/** What the children become when the parent is pressed: all checked, unless they already all are. */
export const pressParent = (checked: boolean[]): boolean[] => {
  const all = groupState(checked) === 'all';
  return (Array.isArray(checked) ? checked : []).map(() => !all);
};

/**
 * The mark inside a checkbox as an SVG polyline in a 24 × 24 box, morphing with `m`: 0 a flat bar (mixed), 1 a tick.
 * The bar's three points slide to the tick's, so the line bends into the tick rather than being redrawn.
 */
export function markPoints(m: number): string {
  const t = clamp(fin(m, 1), -0.2, 1.2);
  const bar = [6, 12, 12, 12, 18, 12];
  const tick = [5.5, 12.5, 10, 17, 18.5, 7.5];
  return [0, 2, 4].map((i) => `${r2(bar[i] + (tick[i] - bar[i]) * t)},${r2(bar[i + 1] + (tick[i + 1] - bar[i + 1]) * t)}`).join(' ');
}
