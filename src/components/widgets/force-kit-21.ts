/**
 * 17.21 force parts: the pure helpers behind `<usa-scatter-field>` — a field of items that a pointer pushes away and a
 * tap scatters, each pulled back home by its own damped spring. No DOM; exported from `motionary/components/widgets`.
 */

const fin = (v: number, d: number): number => (Number.isFinite(v) ? v : d);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** A point mass: offset from its home (`x`, `y`, px) and velocity (`vx`, `vy`, px/s). */
export interface ForceBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** The most columns a field lays out. */
export const SCATTER_MAX_COLUMNS = 24;

/** Columns for `count` items: `columns` when it is a positive integer, otherwise a near-square grid. */
export function scatterColumns(count: number, columns?: number): number {
  const c = Math.floor(fin(columns ?? NaN, NaN));
  if (c >= 1) return Math.min(c, SCATTER_MAX_COLUMNS);
  const n = Math.max(1, Math.floor(fin(count, 1)));
  return Math.min(SCATTER_MAX_COLUMNS, Math.ceil(Math.sqrt(n)));
}

/**
 * Where an item `dx`, `dy` px from the pointer is pushed: straight away from the pointer, hardest right next to it
 * and not at all from `radius` on (a smooth `(1 - d / radius)²` fall-off), at most `0.6 × radius × strength` px.
 * `strength` is clamped to 0–3. An item exactly under the pointer is pushed up.
 */
export function repelOffset(dx: number, dy: number, radius: number, strength = 1): { x: number; y: number } {
  const r = Math.max(0, fin(radius, 0));
  const s = clamp(fin(strength, 1), 0, 3);
  const x = fin(dx, 0);
  const y = fin(dy, 0);
  const d = Math.hypot(x, y);
  if (r === 0 || s === 0 || d >= r) return { x: 0, y: 0 };
  const f = 1 - d / r;
  const mag = f * f * r * 0.6 * s;
  if (d < 1e-6) return { x: 0, y: -mag };
  return { x: (x / d) * mag, y: (y / d) * mag };
}

/**
 * The outward kick (px/s) a tap gives an item `dx`, `dy` px from it: up to `1800 × power` px/s next to the tap,
 * falling off linearly to nothing at `reach`. `power` is clamped to 0–3. An item exactly under the tap is kicked up.
 */
export function shockKick(dx: number, dy: number, reach: number, power = 1): { x: number; y: number } {
  const r = Math.max(0, fin(reach, 0));
  const p = clamp(fin(power, 1), 0, 3);
  const x = fin(dx, 0);
  const y = fin(dy, 0);
  const d = Math.hypot(x, y);
  if (r === 0 || p === 0 || d >= r) return { x: 0, y: 0 };
  const speed = 1800 * p * (1 - d / r);
  if (d < 1e-6) return { x: 0, y: -speed };
  return { x: (x / d) * speed, y: (y / d) * speed };
}

/**
 * Advance a body towards `tx`, `ty` over `dt` ms on a damped spring (`stiffness` k, `damping` c per unit mass).
 * Sub-stepped in 4 ms steps, so a long frame stays stable; `dt` is clamped to 0–100 ms.
 */
export function settleStep(b: ForceBody, tx: number, ty: number, dt: number, stiffness = 240, damping = 16): ForceBody {
  let { x, y, vx, vy } = { x: fin(b.x, 0), y: fin(b.y, 0), vx: fin(b.vx, 0), vy: fin(b.vy, 0) };
  const gx = fin(tx, 0);
  const gy = fin(ty, 0);
  const k = Math.max(0, fin(stiffness, 240));
  const c = Math.max(0, fin(damping, 16));
  const total = clamp(fin(dt, 0), 0, 100) / 1000;
  const n = Math.max(1, Math.ceil(total / 0.004));
  const h = total / n;
  for (let i = 0; i < n; i++) {
    vx += (-k * (x - gx) - c * vx) * h;
    vy += (-k * (y - gy) - c * vy) * h;
    x += vx * h;
    y += vy * h;
  }
  return { x, y, vx, vy };
}

/** Whether a body has settled at `tx`, `ty`: within 0.25 px and slower than 2 px/s. */
export function bodyAtRest(b: ForceBody, tx = 0, ty = 0): boolean {
  return Math.abs(fin(b.x, 0) - fin(tx, 0)) < 0.25 && Math.abs(fin(b.y, 0) - fin(ty, 0)) < 0.25 && Math.hypot(fin(b.vx, 0), fin(b.vy, 0)) < 2;
}

/** The tilt (degrees) of an item pushed `x` px sideways: 0.22° per px, at most ±18°. */
export function scatterTilt(x: number): number {
  return clamp(fin(x, 0) * 0.22, -18, 18);
}
