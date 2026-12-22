/**
 * 18.8 "Post office": helpers shared by the twelve counter pieces (postage-scale, wax-seal, postmark, pigeonholes,
 * po-box, stamp-sheet, franking-meter, pneumatic-tube, parcel-twine, letter-opener, mail-bag, mail-slot).
 *
 * Pure arithmetic first (postage bands, the seal's set time, the postmark date, sorting codes, the combination dial, the
 * franking wheels, the tube's travel time …), so it is easy to test. The DOM side reuses the 18.6 field helpers: the
 * 18.1 press (`fieldPress`), the 18.3 rest in light (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its
 * value on `spring.alive`, then stands still). Original Motionary designs; nothing is taken from another library or
 * site. Docs: docs/post-office-18-8.md, demo showcase/post-office.html.
 */
export { el, svgOf, liveNote, fieldPress, fieldGlow, fieldFollow, fieldDrag, fieldHold, sliderKey, ariaSlider, fclamp } from './field-kit-18';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

/* ---------------------------------------------------------------- postage scale */

/** Postage bands by weight: name, top weight in grams, price (a made-up tariff; set your own with `rates`). */
export interface PostBand { name: string; max: number; price: number }
export const POST_BANDS: readonly PostBand[] = /*#__PURE__*/ Object.freeze([
  { name: 'Letter', max: 20, price: 0.85 },
  { name: 'Large letter', max: 100, price: 1.35 },
  { name: 'Small parcel', max: 250, price: 2.75 },
  { name: 'Small parcel', max: 500, price: 3.95 },
  { name: 'Parcel', max: 1000, price: 5.6 },
  { name: 'Parcel', max: 2000, price: 8.2 },
]);
/** `rates="20:0.85, 100:1.35, …"` → bands sorted by weight (names follow the default table by size). */
export function parseRates(s: unknown): PostBand[] {
  const out: PostBand[] = [];
  for (const part of String(s ?? '').split(',')) {
    const m = /^\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
    if (m && +m[1] > 0) out.push({ name: '', max: +m[1], price: +m[2] });
  }
  out.sort((a, b) => a.max - b.max);
  return out.map((b) => ({ ...b, name: b.max <= 20 ? 'Letter' : b.max <= 100 ? 'Large letter' : b.max <= 500 ? 'Small parcel' : 'Parcel' }));
}
/** The band a weight falls in, or -1 when it is heavier than the last band. */
export const bandOf = (g: number, bands: readonly PostBand[] = POST_BANDS): number => (fin(g, 0) <= 0 ? 0 : bands.findIndex((b) => fin(g, 0) <= b.max));
/** The needle angle for a weight: −120° at 0 to +120° at `max`. */
export const scaleAngle = (g: number, max = 2000): number => r2(-120 + (clamp(g, 0, max) / Math.max(1, max)) * 240);
/** Money with two decimals. */
export const money = (n: number, sign = '€'): string => `${sign}${fin(n, 0).toFixed(2)}`;

/* ---------------------------------------------------------------- wax seal */

/** How long the seal must be held down (ms) for the wax to set. */
export const SEAL_MS = 1200;
/** Progress after `dtMs` more of pressing (0–1). */
export const sealAfter = (p: number, dtMs: number, holdMs = SEAL_MS): number => r2(clamp(fin(p, 0) + Math.max(0, fin(dtMs, 0)) / Math.max(1, holdMs), 0, 1));
export function sealWord(p: number, sealed: boolean, broken: boolean): string {
  if (broken) return 'broken';
  if (sealed) return 'sealed';
  return p <= 0 ? 'open' : 'setting';
}

/* ---------------------------------------------------------------- postmark */

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;
/** `2026-12-22` → a date at noon UTC (so no time zone moves the day); an invalid string gives `fallback`. */
export function parseDay(s: unknown, fallback = Date.UTC(2026, 11, 22, 12)): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '').trim());
  if (!m) return fallback;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], 12);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 ? t : fallback;
}
export const addDays = (t: number, n: number): number => fin(t, 0) + Math.round(fin(n, 0)) * 86400000;
/** `22 DEC 2026` (what the canceller prints). */
export function postmarkText(t: number): string {
  const d = new Date(fin(t, 0));
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
/** `2026-12-22`. */
export const isoDay = (t: number): string => new Date(fin(t, 0)).toISOString().slice(0, 10);

/* ---------------------------------------------------------------- pigeonholes */

/** The nine sorting codes, one per hole, left to right, top to bottom. */
export const SORT_CODES = /*#__PURE__*/ Object.freeze(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'] as const);
/** The hole a letter belongs in, from the first letter of its code (I reads as J), or -1. */
export const holeOf = (code: string): number => SORT_CODES.indexOf(String(code ?? '').trim().toUpperCase().replace(/^I/, 'J').charAt(0) as never);
/** `letters="A12, F3, …"` → codes that have a hole. */
export const parseLetters = (s: unknown): string[] => String(s ?? '').split(',').map((x) => x.trim().toUpperCase()).filter((x) => holeOf(x) >= 0).slice(0, 24);
/** Moves a selection in a 3 × 3 grid by arrow key (no wrap). */
export function gridMove(i: number, key: string, cols = 3, n = 9): number {
  const c = i % cols;
  if (key === 'ArrowRight' && c < cols - 1 && i + 1 < n) return i + 1;
  if (key === 'ArrowLeft' && c > 0) return i - 1;
  if (key === 'ArrowDown' && i + cols < n) return i + cols;
  if (key === 'ArrowUp' && i - cols >= 0) return i - cols;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return i;
}

/* ---------------------------------------------------------------- PO box */

/** The combination dial has 40 numbers. */
export const DIAL = 40;
export const dialStep = (n: number, d: number, size = DIAL): number => mod(Math.round(fin(n, 0)) + Math.round(fin(d, 0)), size);
/** `code="12-30-7"` → three numbers on the dial. */
export function parseCode(s: unknown, size = DIAL): number[] {
  const out = String(s ?? '').split(/[-\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < size);
  return out.length === 3 ? out : [12, 30, 7];
}
/** Whether what has been dialled so far still fits the code. */
export const comboFits = (got: readonly number[], code: readonly number[]): boolean => got.length <= code.length && got.every((n, i) => n === code[i]);
/** The dial angle for a number (0 at the top, clockwise). */
export const dialAngle = (n: number, size = DIAL): number => r2((mod(fin(n, 0), size) / size) * 360);

/* ---------------------------------------------------------------- stamp sheet */

/** The stamp torn next: the last one of the last row with any left (a sheet is torn from the bottom right). */
export function nextStamp(left: readonly boolean[]): number {
  for (let i = left.length - 1; i >= 0; i--) if (left[i]) return i;
  return -1;
}
export const stampsLeft = (left: readonly boolean[]): number => left.filter(Boolean).length;

/* ---------------------------------------------------------------- franking meter */

/** The wheels of a franking value in cents, most significant first (four wheels: up to 99.99). */
export function wheelsOf(cents: number, n = 4): number[] {
  const v = clamp(Math.round(fin(cents, 0)), 0, 10 ** n - 1);
  return String(v).padStart(n, '0').split('').map(Number);
}
export const centsOf = (wheels: readonly number[]): number => wheels.reduce((a, d) => a * 10 + mod(Math.round(fin(d, 0)), 10), 0);
/** One wheel turned by `d` (it wraps 9 → 0 on its own, like a real wheel; no carry). */
export const turnWheel = (wheels: readonly number[], i: number, d: number): number[] => wheels.map((w, j) => (j === i ? mod(w + Math.round(fin(d, 0)), 10) : w));

/* ---------------------------------------------------------------- pneumatic tube */

/** `stations="Counter, Sorting, Office, Vault"` → 2 to 6 names. */
export function parseStations(s: unknown): string[] {
  const out = String(s ?? '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 6);
  return out.length >= 2 ? out : ['Counter', 'Sorting', 'Office', 'Vault'];
}
/** Travel time between two stations: 600 ms plus 350 ms a stop. */
export const tubeMs = (from: number, to: number): number => 600 + 350 * Math.abs(Math.round(fin(to, 0)) - Math.round(fin(from, 0)));

/* ---------------------------------------------------------------- parcel twine */

/** A parcel is tied once round each way: two wraps one way, two across, then the knot. */
export const TWINE_WRAPS = 4;
export const canTie = (wraps: number): boolean => Math.round(fin(wraps, 0)) >= TWINE_WRAPS;
export function twineWord(wraps: number, tied: boolean): string {
  if (tied) return 'tied';
  const w = clamp(Math.round(fin(wraps, 0)), 0, TWINE_WRAPS);
  return w === 0 ? 'loose' : w >= TWINE_WRAPS ? 'ready to tie' : `${w} of ${TWINE_WRAPS} wraps`;
}

/* ---------------------------------------------------------------- letter opener */

/** The slit opens the envelope once the blade has gone 96 % of the way. */
export const isSlit = (p: number): boolean => fin(p, 0) >= 0.96;

/* ---------------------------------------------------------------- mail bag */

/** Bag fill (0–1) for `n` letters of `g` grams each against a `max` kilogram bag. */
export const bagFill = (n: number, g: number, maxKg: number): number => r2(clamp((Math.max(0, fin(n, 0)) * Math.max(0, fin(g, 0))) / (Math.max(0.1, fin(maxKg, 5)) * 1000), 0, 1));
/** Kilograms with one decimal. */
export const kgText = (n: number, g: number): string => `${(Math.max(0, fin(n, 0)) * Math.max(0, fin(g, 0)) / 1000).toFixed(1)} kg`;
