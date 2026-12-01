/**
 * 17.25 helpers shared by the desk toys (newton-cradle, snow-globe, rubber-stamp, hourglass, dice-roll, fortune-cookie,
 * sand-rake, tear-pad). Pure functions with no DOM access, so they are easy to test. Original Motionary designs after
 * everyday desk toys; nothing is taken from another library or site. Docs: docs/desk-toys-17-25.md, demo
 * showcase/desk-toys.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const easeOut = (e: number): number => 1 - Math.pow(1 - clamp(e, 0, 1), 3);

/* ---------------------------------------------------------------- newton cradle */

/**
 * The swing of a Newton's cradle `t` ms after an end ball was let go from `amp`° (positive: the left ball was lifted,
 * negative: the right one). The two end balls take turns: the left one swings in, the click passes through the middle
 * balls and the right one swings out and back, and so on, each swing a little lower (`decay` ms time constant) until
 * it is still. `left` is the left ball's angle (0 or less), `right` the right ball's (0 or more), in degrees.
 */
export function cradleSwing(t: number, amp = 30, period = 1100, decay = 2600): { left: number; right: number; done: boolean } {
  const A = clamp(fin(amp, 30), -80, 80);
  const ms = Math.max(0, fin(t, 0));
  const k = Math.exp(-ms / Math.max(1, fin(decay, 2600)));
  if (Math.abs(A) * k < 0.4) return { left: 0, right: 0, done: true };
  const u = A * k * Math.cos((2 * Math.PI * ms) / Math.max(1, fin(period, 1100)));
  return { left: r2(-Math.max(0, u)), right: r2(Math.max(0, -u)), done: false };
}

/** How many clicks a cradle has made `t` ms into its swing: one each time the end balls meet the middle ones. */
export const cradleClicks = (t: number, period = 1100): number =>
  Math.max(0, Math.floor(Math.max(0, fin(t, 0)) / (Math.max(1, fin(period, 1100)) / 2) + 0.5));

/** The angle (degrees, within ±`max`) of an end ball on a string `len` px long, pulled `dx` px sideways. */
export function cradleLift(dx: number, len = 90, max = 50): number {
  const L = Math.max(1, fin(len, 90));
  const deg = (Math.asin(clamp(fin(dx, 0) / L, -1, 1)) * 180) / Math.PI;
  const M = Math.max(0, fin(max, 50));
  return r2(clamp(deg, -M, M));
}

/* ---------------------------------------------------------------- snow globe */

export interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rest: boolean;
}

/** The floor of a globe `h` px tall: the snow settles `base` (share of the height) above its bottom. */
export const globeFloor = (h: number, base = 0.2): number => r2(Math.max(0, fin(h, 0)) * (1 - clamp(fin(base, 0.2), 0, 0.9)));

/** Flake `i` of `n` lying on the floor of a globe `w` × `h` px, spread across it (`rnd` jitters it). */
export function flakeStart(i: number, n: number, w: number, h: number, rnd: () => number = Math.random): Flake {
  const N = Math.max(1, Math.floor(fin(n, 1)));
  const W = Math.max(0, fin(w, 0));
  const pad = W * 0.12;
  const x = pad + ((Math.floor(fin(i, 0)) + 0.5 + (rnd() - 0.5) * 0.8) / N) * Math.max(0, W - 2 * pad);
  return { x: r2(clamp(x, 0, W)), y: globeFloor(h), vx: 0, vy: 0, rest: true };
}

/** A shake of strength `power` (0–1) throws a flake up and sideways (`rnd` picks how far). */
export function globeShake(f: Flake, power = 1, rnd: () => number = Math.random): Flake {
  const p = clamp(fin(power, 1), 0, 1);
  return { ...f, vx: r2((rnd() - 0.5) * 420 * p), vy: r2(-(180 + rnd() * 380) * p), rest: false };
}

/**
 * One step of `dt` ms for a flake in a globe `w` × `h` px: thick water slows it, it drifts down slowly (a light pull,
 * a low top speed), bounces softly off the sides and lies still once it reaches the floor.
 */
export function flakeStep(f: Flake, dt: number, w: number, h: number): Flake {
  if (f.rest) return f;
  const s = clamp(fin(dt, 16), 0, 50) / 1000;
  const drag = Math.exp(-s * 2.4);
  let vx = f.vx * drag;
  let vy = f.vy * drag + 70 * s;
  vy = Math.min(vy, 42);
  let x = f.x + vx * s;
  let y = f.y + vy * s;
  const W = Math.max(0, fin(w, 0));
  if (x < 0) {
    x = -x;
    vx = Math.abs(vx) * 0.5;
  } else if (x > W) {
    x = 2 * W - x;
    vx = -Math.abs(vx) * 0.5;
  }
  if (y < 4) {
    y = 4;
    vy = Math.abs(vy) * 0.3;
  }
  const floor = globeFloor(h);
  if (y >= floor && vy >= 0) return { x: r2(clamp(x, 0, W)), y: floor, vx: 0, vy: 0, rest: true };
  return { x: r2(clamp(x, 0, W)), y: r2(y), vx: r2(vx), vy: r2(vy), rest: false };
}

/* ---------------------------------------------------------------- rubber stamp */

/**
 * A stamp coming down `t` ms into a press that lasts `dur` ms: it drops from `lift` px above the paper (speeding up),
 * squashes on the paper as the ink goes down, then lifts away. `ink` turns 1 the moment it touches.
 */
export function stampPress(t: number, dur = 460, lift = 70): { y: number; sy: number; ink: number; done: boolean } {
  const D = Math.max(1, fin(dur, 460));
  const H = Math.max(0, fin(lift, 70));
  const e = clamp(fin(t, 0) / D, 0, 1);
  if (e >= 1) return { y: r2(-H), sy: 1, ink: 1, done: true };
  if (e < 0.4) return { y: r2(-H * (1 - (e / 0.4) ** 2)), sy: 1, ink: 0, done: false };
  if (e < 0.6) {
    const q = Math.sin(((e - 0.4) / 0.2) * Math.PI);
    return { y: 0, sy: r2(1 - 0.14 * q), ink: 1, done: false };
  }
  return { y: r2(-H * easeOut((e - 0.6) / 0.4)), sy: 1, ink: 1, done: false };
}

/** The tilt of a stamped mark for a random `roll` (0–1): up to `max`° either way, so no two look the same. */
export const stampTilt = (roll: number, max = 9): number => Math.round((clamp(fin(roll, 0.5), 0, 1) * 2 - 1) * Math.max(0, fin(max, 9)) * 10) / 10 + 0;

/** Where a mark `size` px across lands for a press at (`x`, `y`) on paper `w` × `h` px: kept wholly on the paper. */
export function stampSpot(x: number, y: number, w: number, h: number, size = 96): { x: number; y: number } {
  const S = Math.max(0, fin(size, 96)) / 2;
  const W = Math.max(0, fin(w, 0));
  const H = Math.max(0, fin(h, 0));
  const cx = W < 2 * S ? W / 2 : clamp(fin(x, W / 2), S, W - S);
  const cy = H < 2 * S ? H / 2 : clamp(fin(y, H / 2), S, H - S);
  return { x: r2(cx), y: r2(cy) };
}

/* ---------------------------------------------------------------- hourglass */

/**
 * How full each bulb of an hourglass is (as a share of its height) once `p` (0–1) of the sand has run: the top bulb
 * is a cone with its tip at the neck, so its sand sinks slowly at first and fast at the end (height = ∛ of what is
 * left); the bottom one fills the other way.
 */
export function sandLevels(p: number): { top: number; bottom: number } {
  const left = 1 - clamp(fin(p, 0), 0, 1);
  const top = r2(Math.cbrt(left));
  return { top, bottom: r2(1 - top) };
}

/** After a flip the sand that had run (`elapsed` of `dur` ms) is on top again, so `dur − elapsed` has run. */
export const hourglassFlip = (elapsed: number, dur: number): number => {
  const D = Math.max(0, fin(dur, 0));
  return D - clamp(fin(elapsed, 0), 0, D);
};

/** `ms` as a clock, rounded up to the second: `0:05`, `1:30`, `1:02:03`. */
export function clockLabel(ms: number): string {
  const s = Math.ceil(Math.max(0, fin(ms, 0)) / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/* ---------------------------------------------------------------- dice */

/** The turn (degrees about x and y) that brings each face of a die to the front. */
export const DIE_FACES: Readonly<Record<number, { x: number; y: number }>> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

/** A die value, 1–6, for a random `roll` (0–1). */
export const dieValue = (roll: number): number => clamp(Math.floor(clamp(fin(roll, 0), 0, 0.9999) * 6) + 1, 1, 6);

/**
 * Where a die at `from` should turn to so it shows `value` after `spins` extra full turns on each axis, always turning
 * forwards from where it is.
 */
export function dieTarget(value: number, from: { x: number; y: number } = { x: 0, y: 0 }, spins = 2): { x: number; y: number } {
  const f = DIE_FACES[clamp(Math.round(fin(value, 1)), 1, 6)];
  const S = Math.max(0, Math.round(fin(spins, 2)));
  const base = (v: number) => Math.ceil(fin(v, 0) / 360) * 360;
  return { x: base(from.x) + 360 * S + f.x, y: base(from.y) + 360 * S + f.y };
}

/**
 * A die tumbling from `from` to `to` (degrees) `t` ms into a roll of `dur` ms: it turns fast and slows down, hopping
 * up `hop` px a couple of times, lower each time, and lands.
 */
export function dieRoll(t: number, from: { x: number; y: number }, to: { x: number; y: number }, dur = 900, hop = 34): { x: number; y: number; lift: number; done: boolean } {
  const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 900)), 0, 1);
  if (e >= 1) return { x: to.x, y: to.y, lift: 0, done: true };
  const k = easeOut(e);
  const lift = Math.max(0, fin(hop, 34)) * (1 - e) * Math.abs(Math.sin(e * 2 * Math.PI));
  return { x: r2(from.x + (to.x - from.x) * k), y: r2(from.y + (to.y - from.y) * k), lift: r2(lift), done: false };
}

/* ---------------------------------------------------------------- fortune cookie */

/**
 * A fortune cookie `t` ms after it is tapped: it wobbles (`wobble`, degrees) for 280 ms, then its halves come apart
 * (`split` 0–1, with a little overshoot) and the paper slip slides out (`slip` 0–1). Done after 1100 ms.
 */
export function crackPhase(t: number): { wobble: number; split: number; slip: number; done: boolean } {
  const ms = Math.max(0, fin(t, 0));
  if (ms >= 1100) return { wobble: 0, split: 1, slip: 1, done: true };
  const w = ms < 280 ? 7 * Math.sin((ms / 280) * 3 * Math.PI) * (1 - ms / 280) : 0;
  const se = clamp((ms - 280) / 380, 0, 1);
  // ease out with a small overshoot past 1
  const split = se ? 1 + 2.2 * (se - 1) ** 3 + 1.2 * (se - 1) ** 2 : 0;
  return { wobble: r2(w), split: r2(split), slip: r2(easeOut((ms - 560) / 540)), done: false };
}

/* ---------------------------------------------------------------- sand rake */

/**
 * The tips of a rake with `tines` tines `gap` px apart, its middle at (`x`, `y`), dragged in the direction `angle`
 * (radians): they lie across the way it moves, so the grooves run side by side behind it.
 */
export function tinePoints(x: number, y: number, angle: number, tines = 4, gap = 9): { x: number; y: number }[] {
  const n = clamp(Math.round(fin(tines, 4)), 1, 9);
  const g = Math.max(0, fin(gap, 9));
  const a = fin(angle, 0) + Math.PI / 2;
  const ox = Math.cos(a);
  const oy = Math.sin(a);
  return Array.from({ length: n }, (_, i) => {
    const d = (i - (n - 1) / 2) * g;
    return { x: r2(fin(x, 0) + ox * d), y: r2(fin(y, 0) + oy * d) };
  });
}

/** The way a rake faces after moving (`dx`, `dy`): along the move, or `prev` for a move too small to tell. */
export function rakeAngle(dx: number, dy: number, prev = 0): number {
  const x = fin(dx, 0);
  const y = fin(dy, 0);
  if (Math.hypot(x, y) < 1.5) return fin(prev, 0);
  return Math.round(Math.atan2(y, x) * 1000) / 1000 + 0;
}

/** How deep a groove `age` ms old still looks when the sand smooths itself over `fade` ms (0: never). */
export const grooveAlpha = (age: number, fade = 0): number => {
  const F = fin(fade, 0);
  if (!(F > 0)) return 1;
  return r2(clamp(1 - Math.max(0, fin(age, 0)) / F, 0, 1));
};

/* ---------------------------------------------------------------- tear pad */

/** How far a sheet `h` px tall is torn after a drag of (`dx`, `dy`): 1 once it has been pulled 45% of its height. */
export function padTear(dx: number, dy: number, h: number): number {
  const pull = Math.max(fin(dy, 0), Math.abs(fin(dx, 0)) * 0.8);
  return r2(clamp(pull / Math.max(1, fin(h, 1) * 0.45), 0, 1));
}

/**
 * A sheet torn off a pad, `t` ms later: it flutters to the `dir` side (−1 left, 1 right), turning as it drops under a
 * light pull, and fades out. Done after 720 ms.
 */
export function padFall(t: number, dir = 1): { x: number; y: number; a: number; o: number; done: boolean } {
  const D = fin(dir, 1) < 0 ? -1 : 1;
  const ms = clamp(fin(t, 0), 0, 720);
  const s = ms / 1000;
  const e = ms / 720;
  return {
    x: r2(D * (150 * easeOut(e) + 14 * Math.sin(e * 3 * Math.PI))),
    y: r2(-30 * s + 0.5 * 1500 * s * s),
    a: r2(D * (34 * easeOut(e) + 6 * Math.sin(e * 4 * Math.PI))),
    o: r2(1 - e * e),
    done: ms >= 720,
  };
}
