/**
 * 18.10 "Sewing room": helpers shared by the twelve sewing-room pieces (sewing-machine, thread-tension, steam-iron,
 * bobbin-winder, seam-gauge, size-chart, fabric-bolt, embroidery-hoop, knitting-counter, button-gauge, grainline,
 * button-sewing).
 *
 * Pure arithmetic first (stitch lengths, tension balance, iron dots, bobbin capacity, seam allowances in inches, pattern
 * sizes, yardage, cross-stitch progress, pattern repeats, button lignes, grain and stretch, button stitch patterns …),
 * so it is easy to test. The DOM side reuses the 18.6 field helpers: the 18.1 press (`fieldPress`), the 18.3 rest in
 * light (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its value on `spring.alive`, then stands still).
 * Original Motionary designs; nothing is taken from another library or site. Docs: docs/sewing-room-18-10.md, demo
 * showcase/sewing-room.html.
 */
export { el, svgOf, liveNote, fieldPress, fieldGlow, fieldFollow, fieldDrag, fieldHold, sliderKey, ariaSlider, fclamp } from './field-kit-18';
export { radioKey } from './dark-kit-18';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));
const r1 = (n: number): number => Math.round(n * 10) / 10 + 0;
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;

/* ---------------------------------------------------------------- sewing machine */

/** Stitch length (mm) and zigzag width (mm) the machine sets. */
export const STITCH = /*#__PURE__*/ Object.freeze({ minLen: 0.5, maxLen: 5, maxWidth: 7 });
/** Stitches per inch for a stitch length in mm. */
export const perInch = (len: number): number => r1(25.4 / Math.max(0.1, fin(len, 2.5)));
/** Seam sewn by `n` stitches of `len` mm, in mm (a zigzag covers the same length along the seam). */
export const seamMm = (n: number, len: number): number => r1(Math.max(0, Math.round(fin(n, 0))) * Math.max(0, fin(len, 2.5)));
export const stitchKind = (width: number): string => (fin(width, 0) <= 0 ? 'straight' : 'zigzag');
/** `12.5 cm` or `8 mm`. */
export const lenText = (mm: number): string => (fin(mm, 0) >= 10 ? `${r1(fin(mm, 0) / 10)} cm` : `${r1(fin(mm, 0))} mm`);

/* ---------------------------------------------------------------- thread tension */

/** The dial setting where the stitch locks in the middle of the fabric, by fabric weight (a starting point). */
export const IDEAL_TENSION: Readonly<Record<string, number>> = /*#__PURE__*/ Object.freeze({ light: 3.5, medium: 4.5, heavy: 5.5 });
export const fabricWeight = (s: unknown): string => (String(s ?? '').trim().toLowerCase() in IDEAL_TENSION ? String(s).trim().toLowerCase() : 'medium');
/** Where the lock sits: −1 (loops under the fabric) to +1 (bobbin thread pulled to the top), 0 in the middle. */
export const lockAt = (t: number, ideal: number): number => r2(clamp((fin(t, 4.5) - fin(ideal, 4.5)) / 2, -1, 1));
export function tensionWord(lock: number): string {
  const b = fin(lock, 0);
  return Math.abs(b) < 0.25 ? 'balanced' : b > 0 ? 'too tight' : 'too loose';
}

/* ---------------------------------------------------------------- steam iron */

/** The care-label dots for an iron temperature: one dot up to 110 °C, two up to 150 °C, three above (0 when off). */
export const dotsFor = (temp: number): number => (fin(temp, 0) <= 0 ? 0 : fin(temp, 0) <= 110 ? 1 : fin(temp, 0) <= 150 ? 2 : 3);
/** The hottest a fabric takes, °C (from the usual care-label dots). */
export const FABRIC_MAX: Readonly<Record<string, number>> = /*#__PURE__*/ Object.freeze({ silk: 110, synthetic: 110, wool: 150, cotton: 200, linen: 200 });
export const fabricOf = (s: unknown): string => (String(s ?? '').trim().toLowerCase() in FABRIC_MAX ? String(s).trim().toLowerCase() : 'cotton');
/** This iron steams from two dots up; below that the water would only drip. */
export const canSteam = (temp: number): boolean => dotsFor(temp) >= 2;

/* ---------------------------------------------------------------- bobbin winder */

/** About how much thread a bobbin holds, in metres, by thread weight (finer thread, more of it). */
export const bobbinHolds = (weight: number): number => Math.round(clamp(weight, 12, 120) * 2.4);
/** Metres wound after `dtMs` more at `rate` metres a second, never past `max`. */
export const windAfter = (m: number, dtMs: number, rate: number, max: number): number => r1(clamp(fin(m, 0) + (Math.max(0, fin(dtMs, 0)) * Math.max(0, fin(rate, 8))) / 1000, 0, Math.max(1, fin(max, 120))));

/* ---------------------------------------------------------------- seam gauge */

/** The usual seam allowances, mm, with what they are for. */
export const ALLOWANCES = /*#__PURE__*/ Object.freeze([
  { mm: 6, use: 'quilting' },
  { mm: 10, use: 'facings and curves' },
  { mm: 15, use: 'dressmaking' },
  { mm: 25, use: 'hems' },
] as const);
/** A gauge setting snaps to an allowance within 1 mm of it. */
export const snapAllowance = (mm: number): number => {
  const v = Math.round(fin(mm, 15));
  const near = ALLOWANCES.find((a) => Math.abs(a.mm - v) <= 1);
  return near ? near.mm : v;
};
const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
/** Millimetres as inches to the nearest eighth: `⅝`, `1`, `1 ¼`. */
export function inchText(mm: number): string {
  const e = Math.round(Math.max(0, fin(mm, 0)) / 25.4 * 8);
  const whole = Math.floor(e / 8), part = e % 8;
  if (!whole && !part) return '0';
  return [whole ? String(whole) : '', EIGHTHS[part]].filter(Boolean).join(' ');
}

/* ---------------------------------------------------------------- size chart */

/** A made-up size table (cm): each size and the bust, waist and hip it is drafted for. Bring your own with `sizes`. */
export interface PatternSize { name: string; bust: number; waist: number; hip: number }
export const SIZES: readonly PatternSize[] = /*#__PURE__*/ Object.freeze([
  { name: '34', bust: 80, waist: 62, hip: 86 },
  { name: '36', bust: 84, waist: 66, hip: 90 },
  { name: '38', bust: 88, waist: 70, hip: 94 },
  { name: '40', bust: 92, waist: 74, hip: 98 },
  { name: '42', bust: 96, waist: 78, hip: 102 },
  { name: '44', bust: 100, waist: 82, hip: 106 },
  { name: '46', bust: 104, waist: 86, hip: 110 },
]);
/** `sizes="S:84/66/90, M:88/70/94"` → 2 to 10 sizes (anything else gives the default table). */
export function parseSizes(s: unknown): PatternSize[] {
  const out: PatternSize[] = [];
  for (const part of String(s ?? '').split(',')) {
    const m = /^\s*([^:]+?)\s*:\s*(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(part);
    if (m) out.push({ name: m[1], bust: +m[2], waist: +m[3], hip: +m[4] });
  }
  return out.length >= 2 && out.length <= 10 ? out : SIZES.map((x) => ({ ...x }));
}
/** The smallest size that fits one measurement (cm), or the last size when it is bigger than all. */
export const sizeFor = (cm: number, key: 'bust' | 'waist' | 'hip', sizes: readonly PatternSize[] = SIZES): number => {
  const i = sizes.findIndex((s) => fin(cm, 0) <= s[key]);
  return i < 0 ? sizes.length - 1 : i;
};
/** The size to cut: the largest any measurement needs, and which measurement decided it. */
export function pickSize(bust: number, waist: number, hip: number, sizes: readonly PatternSize[] = SIZES): { size: number; by: 'bust' | 'waist' | 'hip' } {
  const b = sizeFor(bust, 'bust', sizes), w = sizeFor(waist, 'waist', sizes), h = sizeFor(hip, 'hip', sizes);
  const size = Math.max(b, w, h);
  return { size, by: size === b ? 'bust' : size === h ? 'hip' : 'waist' };
}

/* ---------------------------------------------------------------- fabric bolt */

/** Fabric is cut in 10 cm steps; what you ask for rounds up. */
export const cutLength = (m: number): number => r1(Math.ceil(Math.max(0, fin(m, 0)) * 10 - 1e-9) / 10);
/** What a length costs at `price` a metre. */
export const fabricCost = (m: number, price: number): number => r2(cutLength(m) * Math.max(0, fin(price, 0)));
/** The area in square metres for a length and a width in cm. */
export const fabricArea = (m: number, widthCm: number): number => r2(cutLength(m) * Math.max(0, fin(widthCm, 140)) / 100);

/* ---------------------------------------------------------------- embroidery hoop */

/** An 8 × 8 heart, row by row: 1 is a cell of the pattern. */
export const HEART = /*#__PURE__*/ Object.freeze([
  '00000000', '01100110', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000',
].join('').split('').map(Number));
/** How far the work is: pattern cells stitched, pattern cells in all, and stitches off the pattern. */
export function hoopProgress(done: readonly boolean[], pattern: readonly number[] = HEART): { done: number; total: number; mistakes: number } {
  let d = 0, t = 0, m = 0;
  pattern.forEach((p, i) => {
    if (p) t++;
    if (done[i] && p) d++;
    if (done[i] && !p) m++;
  });
  return { done: d, total: t, mistakes: m };
}

/* ---------------------------------------------------------------- knitting counter */

/** The row within the pattern repeat (1 to `repeat`) and the repeats finished, for `rows` knitted. */
export function repeatOf(rows: number, repeat: number): { row: number; repeats: number } {
  const n = Math.max(0, Math.round(fin(rows, 0))), r = Math.max(1, Math.round(fin(repeat, 8)));
  if (!n) return { row: 0, repeats: 0 };
  return { row: ((n - 1) % r) + 1, repeats: Math.floor(n / r) };
}

/* ---------------------------------------------------------------- button gauge */

/** Button sizes in lignes, the trade measure (1 ligne = 0.635 mm). */
export const LIGNES = /*#__PURE__*/ Object.freeze([14, 16, 18, 20, 24, 28, 30, 36, 40]);
export const ligneMm = (l: number): number => r1(Math.max(0, fin(l, 0)) * 0.635);
/** A buttonhole is the button's diameter plus its thickness. */
export const holeLength = (l: number, thick = 3): number => r1(ligneMm(l) + Math.max(0, fin(thick, 3)));

/* ---------------------------------------------------------------- grainline */

/** The angle snaps to the straight grain (0°), the bias (45°) or the cross grain (90°) within 3°. */
export const snapGrain = (deg: number): number => {
  const d = Math.round(clamp(deg, 0, 90));
  for (const g of [0, 45, 90]) if (Math.abs(d - g) <= 3) return g;
  return d;
};
export const grainWord = (deg: number): string => (deg === 0 ? 'Straight grain' : deg === 45 ? 'True bias' : deg === 90 ? 'Cross grain' : 'Off grain');
/** About how much a woven fabric stretches cut at this angle, %: least along the threads, most on the bias. */
export const stretchAt = (deg: number, base = 2, bias = 15): number => Math.round(base + (bias - base) * Math.sin((clamp(deg, 0, 90) * Math.PI) / 90));

/* ---------------------------------------------------------------- sewing on a button */

/** The four holes of a button: top left, top right, bottom right, bottom left. */
export const HOLES = /*#__PURE__*/ Object.freeze(['top left', 'top right', 'bottom right', 'bottom left'] as const);
/** A pair of holes as one key, smaller first. */
export const pairKey = (a: number, b: number): string => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** The pattern two different pairs of holes make: a cross, two parallel bars, or none yet. */
export function buttonPattern(pairs: readonly string[]): 'cross' | 'parallel' | null {
  const set = [...new Set(pairs)].sort();
  if (set.length !== 2) return null;
  const k = set.join(' ');
  if (k === '0-2 1-3') return 'cross';
  if (k === '0-1 2-3' || k === '0-3 1-2') return 'parallel';
  return null;
}
