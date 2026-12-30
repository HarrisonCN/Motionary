/**
 * Pure arithmetic of the 18.11 drafting table (vernier-caliper.ts, drafting-compass.ts, slide-rule.ts): the vernier of a
 * caliper, the legs and the swept arc of a compass, and the logarithmic scales of a slide rule. Kept apart from the DOM
 * so the numbers are easy to test.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const mod = (n: number, m: number): number => ((n % m) + m) % m;
/** Rounds to three decimals; never returns -0. */
const r3 = (n: number): number => Math.round(n * 1000) / 1000 + 0;
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));

/* ------------------------------------------------------------------ the caliper */

/**
 * A long vernier: 20 divisions over 39 mm, so each is 1.95 mm and the caliper reads to 0.05 mm. With the jaw at
 * `n + 0.05 k`, vernier line `k` stands exactly on main-scale line `n + 2k`.
 */
export const VERNIER = /*#__PURE__*/ Object.freeze({ divisions: 20, pitch: 1.95, resolution: 0.05 });

/** The nearest reading (0.05 mm) to `mm`, between 0 and `max`. */
export const snapCaliper = (mm: number, max = 100): number => r3(clamp(Math.round(fin(mm, 0) / VERNIER.resolution) * VERNIER.resolution, 0, Math.max(1, fin(max, 100))));

/** The vernier line (0–19, or 20 for the end line) that stands on a main-scale line at `mm`; null between readings. */
export function vernierLine(mm: number): number | null {
  const f = mod(fin(mm, 0), 1) / VERNIER.resolution;
  const k = Math.round(f);
  return Math.abs(f - k) < 0.02 ? k % VERNIER.divisions : null;
}

/** How far vernier line `i` sits off its nearest main-scale line (mm), with the jaw at `mm`: 0 when they coincide. */
export const vernierMiss = (mm: number, i: number): number => {
  const p = fin(mm, 0) + fin(i, 0) * VERNIER.pitch;
  return r3(Math.abs(p - Math.round(p)));
};

/** The reading: "23.45 mm". */
export const caliperText = (mm: number): string => `${(Math.round(fin(mm, 0) * 100) / 100).toFixed(2)} mm`;

/** Degrees the thumbwheel (8 mm across) turns for the jaw to travel `mm`. */
export const wheelTurn = (mm: number): number => r3(mod((fin(mm, 0) / (Math.PI * 8)) * 360, 360));

/**
 * The jaw's run after it is let go at `v` mm a second, on a friction with time constant `tau` ms: `v * tau / 1000` mm in
 * all, 30 mm at most. Slow pushes (under 20 mm/s) add nothing.
 */
export function caliperRun(v: number, tau = 140): number {
  const s = fin(v, 0);
  if (Math.abs(s) < 20) return 0;
  return r3(clamp((s * fin(tau, 140)) / 1000, -30, 30));
}

/* ------------------------------------------------------------------ the compass */

/** The length of each leg (mm): with the tips `r` apart, the hinge stands `hingeHeight(r)` over the paper. */
export const LEG = 72;

/** How high the hinge stands over the paper (mm) with the tips `r` mm apart (each leg `leg` long). */
export const hingeHeight = (r: number, leg = LEG): number => r3(Math.sqrt(Math.max(0, fin(leg, LEG) ** 2 - (clamp(r, 0, 2 * fin(leg, LEG)) / 2) ** 2)));

/**
 * The look of the compass seen from above with the lamp at the top left: the hinge's shadow falls down and to the right
 * by an amount that grows with its height (`shadow`, 0–1), and the hinge seems a little bigger the higher it stands
 * (`scale`). Fully closed it stands at its full height.
 */
export function compassPose(r: number, leg = LEG): { height: number; shadow: number; scale: number } {
  const h = hingeHeight(r, leg);
  const f = h / fin(leg, LEG);
  return { height: h, shadow: r3(f), scale: r3(1 + 0.12 * f) };
}

/** The nearest whole `step` (mm) radius to `r`, between `min` and `max`. */
export const snapRadius = (r: number, step = 1, min = 5, max = 60): number => {
  const s = Math.max(0.1, fin(step, 1));
  return r3(clamp(Math.round(fin(r, min) / s) * s, Math.max(0.5, fin(min, 5)), Math.max(fin(min, 5) + s, fin(max, 60))));
};

/** The radius reading: "r 32 mm · Ø 64 mm". */
export const radiusText = (r: number): string => {
  const t = (n: number) => String(Math.round(fin(n, 0) * 10) / 10);
  return `r ${t(r)} mm · Ø ${t(2 * fin(r, 0))} mm`;
};

/** A circle is drawn once the pencil has swept this far (degrees), either way round. */
export const FULL_SWEEP = 352;

/**
 * The arc the pencil has drawn: from `start` (0 = 12 o'clock, clockwise) through `swept` degrees (negative is
 * anticlockwise), at radius `r` round (cx, cy). A sweep of a whole turn or more is the whole circle. "" when nothing is drawn.
 */
export function arcPath(cx: number, cy: number, r: number, start: number, swept: number): string {
  const s = fin(swept, 0), rad = Math.max(0, fin(r, 0));
  if (rad <= 0 || Math.abs(s) < 0.5) return '';
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${r3(cx + rad * Math.sin(a))} ${r3(cy - rad * Math.cos(a))}`;
  };
  if (Math.abs(s) >= 360) return `M${pt(start)}A${r3(rad)} ${r3(rad)} 0 1 1 ${pt(start + 180)}A${r3(rad)} ${r3(rad)} 0 1 1 ${pt(start)}Z`;
  const end = start + s;
  return `M${pt(start)}A${r3(rad)} ${r3(rad)} 0 ${Math.abs(s) > 180 ? 1 : 0} ${s > 0 ? 1 : 0} ${pt(end)}`;
}

/* ------------------------------------------------------------------ the slide rule */

/** The C and D scales run from 1 to 10 over one decade: a number's place is its common logarithm. */
export const logPlace = (n: number): number => r3(Math.log10(clamp(n, 1, 10)));
/** The number at place `x` (0–1) on a C or D scale. */
export const placeValue = (x: number): number => r3(10 ** clamp(x, 0, 1));

/** How finely a slide rule reads at `n` (1–10): to 0.01 below 2, 0.02 below 5 and 0.05 above. */
export const readStep = (n: number): number => (n < 2 ? 0.01 : n < 5 ? 0.02 : 0.05);
/** `n` (1–10) to the nearest mark you can read at that part of the scale. */
export function snapReading(n: number): number {
  const v = clamp(n, 1, 10);
  const s = readStep(v);
  return r3(clamp(Math.round(v / s) * s, 1, 10));
}

/**
 * Where the slide and the cursor stand to work `a × b`: the slide is moved so one of the C indices (the 1 at the left or
 * the 10 at the right) stands over `a` on D, and the hairline over `b` on C. The left index is used when the answer
 * fits on the rule; otherwise the right one, with the slide `slide` decades to the left (a negative number).
 */
export function ruleFor(a: number, b: number): { slide: number; cursor: number } {
  const la = Math.log10(clamp(a, 1, 10)), lb = Math.log10(clamp(b, 1, 10));
  const slide = la + lb <= 1 + 1e-9 ? la : la - 1;
  const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
  return { slide: r6(slide), cursor: r6(slide + lb) };
}

/** What the rule shows with the slide at `slide` (decades, -1 to 1) and the hairline at `cursor` (0–1). */
export function ruleRead(slide: number, cursor: number): { a: number; b: number | null; product: number | null } {
  const s = clamp(slide, -1, 1), x = clamp(cursor, 0, 1);
  const a = r3(10 ** (s < 0 ? s + 1 : s));
  const c = x - s;
  if (c < -0.0005 || c > 1.0005) return { a, b: null, product: null };
  const b = r3(10 ** clamp(c, 0, 1));
  return { a, b, product: r3(a * b) };
}

/** A number as the rule would be read, to three figures: 2.5, 12.5, 7.04, 31.6. */
export function figures(n: number): string {
  const v = fin(n, 0);
  if (v === 0) return '0';
  const d = Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v))));
  return String(Number(v.toFixed(Math.min(4, d))));
}

/**
 * The marks of a C or D scale over a rule `len` units long: each is `[x, size]`: 3 for a whole number, 2.4 for a half, 1.8
 * for a tenth, 1.3 for a twentieth below 2 and 1 for the other steps you read to. Below 2 there is a mark every 0.01, below 5 every 0.02 and above every 0.05.
 */
export function scaleMarks(len = 360): [number, number][] {
  const out: [number, number][] = [];
  const add = (n: number, size: number) => out.push([r3(Math.log10(n) * len), size]);
  for (let i = 100; i <= 1000; ) {
    const n = i / 100;
    const size = i % 100 === 0 ? 3 : i % 50 === 0 ? 2.4 : i % 10 === 0 ? 1.8 : i % 5 === 0 && n < 2 ? 1.3 : 1;
    add(n, size);
    i += i < 200 ? 1 : i < 500 ? 2 : 5;
  }
  return out;
}
