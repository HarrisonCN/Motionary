/**
 * 18.9 "Darkroom": helpers shared by the twelve darkroom pieces (enlarger-timer, safelight, process-trays,
 * film-advance, step-wedge, negative-carrier, test-strip, lens-aperture, chem-thermometer, enlarging-easel,
 * paper-trimmer, paper-safe).
 *
 * Pure arithmetic first (f-stop timing, safelight filters, tray times, frame counters, the step wedge's densities,
 * orientations, test-strip series, apertures, time and temperature, easel borders, the trimmer's strips …), so it is
 * easy to test. The DOM side reuses the 18.6 field helpers: the 18.1 press (`fieldPress`), the 18.3 rest in light
 * (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its value on `spring.alive`, then stands still).
 * Original Motionary designs; nothing is taken from another library or site. Docs: docs/darkroom-18-9.md, demo
 * showcase/darkroom.html.
 */
export { el, svgOf, liveNote, fieldPress, fieldGlow, fieldFollow, fieldDrag, fieldHold, sliderKey, ariaSlider, fclamp } from './field-kit-18';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));
const r1 = (n: number): number => Math.round(n * 10) / 10 + 0;
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** Radio-group keys: arrows move to the next or previous choice and wrap, Home and End go to the ends. */
export function radioKey(i: number, key: string, n: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') return mod(i + 1, n);
  if (key === 'ArrowLeft' || key === 'ArrowUp') return mod(i - 1, n);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

/* ---------------------------------------------------------------- enlarger timer (f-stop timing) */

/** The shortest and longest time the timer sets, in seconds. */
export const TIMER = /*#__PURE__*/ Object.freeze({ min: 0.5, max: 99.9 });
/** A time `thirds` thirds of a stop away from `base` seconds (f-stop timing: each stop doubles the light), to 0.1 s. */
export const stopTime = (base: number, thirds: number): number => r1(clamp(Math.max(0.1, fin(base, 12)) * 2 ** (Math.round(fin(thirds, 0)) / 3), TIMER.min, TIMER.max));
/** The thirds of a stop the timer can go either way from `base` before it hits its ends. */
export function thirdsRange(base: number): [number, number] {
  const b = Math.max(0.1, fin(base, 12));
  return [Math.ceil(3 * Math.log2(TIMER.min / b) - 1e-9), Math.floor(3 * Math.log2(TIMER.max / b) + 1e-9)];
}
/** `+1 1/3 stops`, `−1/3 stop`, `base`. */
export function stopText(thirds: number): string {
  const t = Math.round(fin(thirds, 0));
  if (!t) return 'base';
  const a = Math.abs(t), whole = Math.floor(a / 3), part = a % 3;
  const words = [whole ? String(whole) : '', part ? `${part}/3` : ''].filter(Boolean).join(' ');
  return `${t > 0 ? '+' : '−'}${words} ${a === 3 ? 'stop' : a < 3 ? 'stop' : 'stops'}`;
}
/** `12.0 s`. */
export const secText = (s: number): string => `${Math.max(0, fin(s, 0)).toFixed(1)} s`;

/* ---------------------------------------------------------------- safelight */

/** The two filters and the materials each is (simply) safe with. A guide only: your paper's data sheet decides. */
export interface SafeFilter { id: string; name: string; safe: readonly string[] }
export const SAFE_FILTERS: readonly SafeFilter[] = /*#__PURE__*/ Object.freeze([
  { id: 'amber', name: 'Amber', safe: ['vc', 'graded'] },
  { id: 'red', name: 'Red', safe: ['graded', 'ortho'] },
]);
export const PAPER_WORDS: Readonly<Record<string, string>> = /*#__PURE__*/ Object.freeze({ vc: 'variable-contrast paper', graded: 'graded paper', ortho: 'ortho film' });
export const filterIndex = (id: unknown): number => Math.max(0, SAFE_FILTERS.findIndex((f) => f.id === String(id ?? '').trim().toLowerCase()));
export const isSafe = (filter: number, paper: string): boolean => (SAFE_FILTERS[filter] ?? SAFE_FILTERS[0]).safe.includes(paper);
export const paperOf = (s: unknown): string => (String(s ?? '').trim().toLowerCase() in PAPER_WORDS ? String(s).trim().toLowerCase() : 'vc');

/* ---------------------------------------------------------------- process trays */

/** A tray in the line: its bath and how long the print stays in it (seconds). */
export interface Tray { name: string; s: number }
export const TRAYS: readonly Tray[] = /*#__PURE__*/ Object.freeze([{ name: 'Developer', s: 60 }, { name: 'Stop', s: 15 }, { name: 'Fixer', s: 120 }]);
/** `trays="Developer:60, Stop:15, Fixer:120"` → 2 to 5 trays (anything else gives the default line). */
export function parseTrays(s: unknown): Tray[] {
  const out: Tray[] = [];
  for (const part of String(s ?? '').split(',')) {
    const m = /^\s*([^:]+?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
    if (m && +m[2] > 0) out.push({ name: m[1], s: +m[2] });
  }
  return out.length >= 2 && out.length <= 5 ? out : TRAYS.map((t) => ({ ...t }));
}
/** Seconds of bath after `dtMs` more at `speed` times real time (the demo runs at 10×). */
export const bathAfter = (s: number, dtMs: number, speed = 10): number => r1(Math.max(0, fin(s, 0)) + (Math.max(0, fin(dtMs, 0)) * Math.max(0.1, fin(speed, 10))) / 1000);
/** How far the image has come up in the developer (0–1): quick at first, then slower, all there at the full time. */
export const imageUp = (s: number, need: number): number => r2(clamp((1 - Math.exp((-3 * fin(s, 0)) / Math.max(1, need))) / (1 - Math.exp(-3)), 0, 1));
/** `1:05`. */
export const mmss = (s: number): string => {
  const t = Math.max(0, Math.round(fin(s, 0)));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/* ---------------------------------------------------------------- film advance */

/** What the frame counter window shows: S before the first frame, the frame, then E once the roll is used. */
export const frameLabel = (n: number, max = 36): string => (fin(n, 0) <= 0 ? 'S' : fin(n, 0) > max ? 'E' : String(Math.round(fin(n, 0))));
/** The counter wheel's angle: 10° a frame. */
export const counterAngle = (n: number): number => Math.round(clamp(n, 0, 99) * 10);

/* ---------------------------------------------------------------- step wedge */

/** The density of step `i` (step 0 is clear) for steps `inc` apart. */
export const densityAt = (i: number, inc = 0.15): number => r2(Math.max(0, Math.round(fin(i, 0))) * Math.max(0.01, fin(inc, 0.15)));
/** The share of light a density lets through, in per cent (D = log10 of 1 / transmission). */
export const transmission = (d: number): number => {
  const t = 100 * 10 ** -Math.max(0, fin(d, 0));
  return t >= 10 ? Math.round(t) : t >= 1 ? r1(t) : r2(t);
};
/** The step under `f` (0–1 along the wedge of `n` equal steps). */
export const stepAt = (f: number, n = 21): number => Math.min(Math.max(2, n) - 1, Math.floor(clamp(f, 0, 1) * Math.max(2, n)));

/* ---------------------------------------------------------------- negative carrier */

/** Quarter turns either way (+90 is a quarter turn clockwise). */
export const turnQuarter = (deg: number, d: number): number => mod(Math.round(fin(deg, 0) / 90) * 90 + Math.sign(fin(d, 0)) * 90, 360);
export function orientText(rot: number, flip: boolean): string {
  const r = mod(Math.round(fin(rot, 0) / 90) * 90, 360);
  const turn = r === 0 ? 'Upright' : r === 180 ? 'Upside down' : r === 90 ? 'Turned 90° right' : 'Turned 90° left';
  return flip ? `${turn}, flipped` : turn;
}

/* ---------------------------------------------------------------- test strip */

/** The exposure of each band: half a stop apart (`stops`) or the same step each time (`linear`), to 0.1 s. */
export function stripTimes(base: number, n = 6, mode = 'stops'): number[] {
  const b = clamp(base, 0.5, 60);
  const c = Math.round(clamp(n, 3, 10));
  return Array.from({ length: c }, (_, i) => r1(mode === 'linear' ? b * (i + 1) : b * 2 ** (i / 2)));
}
/** How dark a band prints (0–1) for its time against the longest: by the stops it gets, as a print does. */
export const bandShade = (t: number, longest: number): number => r2(clamp(0.12 + 0.8 * (Math.log2(Math.max(0.1, fin(t, 1))) / Math.max(0.1, Math.log2(Math.max(1.1, fin(longest, 2))))), 0, 1));

/* ---------------------------------------------------------------- lens aperture */

/** Whole stops on an enlarging lens. */
export const F_STOPS = /*#__PURE__*/ Object.freeze([2.8, 4, 5.6, 8, 11, 16, 22]);
export const fIndex = (f: unknown): number => {
  const n = fin(Number(f), 8);
  let best = 0;
  for (let i = 1; i < F_STOPS.length; i++) if (Math.abs(F_STOPS[i] - n) < Math.abs(F_STOPS[best] - n)) best = i;
  return best;
};
/** The time that gives the same exposure at stop `to` as `t` seconds at stop `from` (indexes into F_STOPS). */
export const sameExposure = (t: number, from: number, to: number): number => r1(Math.max(0, fin(t, 0)) * 2 ** (Math.round(fin(to, 0)) - Math.round(fin(from, 0))));
/** `f/5.6`. */
export const fText = (i: number): string => `f/${F_STOPS[clamp(Math.round(fin(i, 0)), 0, F_STOPS.length - 1)]}`;

/* ---------------------------------------------------------------- chemistry thermometer */

/** The usual working range for developer, °C. */
export const WARM = /*#__PURE__*/ Object.freeze({ lo: 18, hi: 24 });
/** Developing time at `temp` °C for `at20` seconds at 20 °C: about 8 % shorter a degree warmer (a common rule of thumb). */
export const devTimeAt = (at20: number, temp: number): number => Math.round(Math.max(1, fin(at20, 540)) * Math.exp(-0.081 * (fin(temp, 20) - 20)));
export function tempWord(temp: number): string {
  const t = fin(temp, 20);
  return t < WARM.lo ? 'too cold' : t > WARM.hi ? 'too warm' : 'in range';
}

/* ---------------------------------------------------------------- enlarging easel */

/** Paper sizes in millimetres (width × height, portrait). */
export const PAPERS: Readonly<Record<string, readonly [number, number]>> = /*#__PURE__*/ Object.freeze({ '5x7': [127, 178], '8x10': [203, 254], '11x14': [279, 356], a4: [210, 297] });
export function paperSize(s: unknown): [number, number] {
  const k = String(s ?? '').trim().toLowerCase();
  if (k in PAPERS) return [PAPERS[k][0], PAPERS[k][1]];
  const m = /^(\d{2,3})\s*[x×]\s*(\d{2,3})$/.exec(k);
  return m ? [clamp(+m[1], 60, 600), clamp(+m[2], 60, 600)] : [203, 254];
}
/** The widest an image can be on a side of `paper` mm with at least `border` mm each side, and never under 40 mm. */
export const easelMax = (paper: number, border: number): number => Math.max(40, Math.round(fin(paper, 203) - 2 * Math.max(0, fin(border, 5))));
/** The border each side for an image of `img` mm centred on `paper` mm. */
export const borderOf = (paper: number, img: number): number => r1((fin(paper, 0) - fin(img, 0)) / 2);

/* ---------------------------------------------------------------- paper trimmer */

/** The narrowest strip the trimmer cuts, mm. */
export const TRIM_MIN = 10;
/** What is left of a sheet `len` mm long after a strip of `w` mm is cut off, or null when the strip does not fit. */
export const afterCut = (len: number, w: number): number | null => (Math.round(fin(w, 0)) >= TRIM_MIN && Math.round(fin(w, 0)) < Math.round(fin(len, 0)) ? Math.round(fin(len, 0)) - Math.round(fin(w, 0)) : null);

/* ---------------------------------------------------------------- paper safe */

/** A box of paper holds 1 to 100 sheets. */
export const sheetsOf = (n: unknown): number => Math.round(clamp(Number(n ?? 25), 0, 100));
export const sheetWord = (n: number): string => (n === 1 ? '1 sheet' : `${Math.max(0, Math.round(fin(n, 0)))} sheets`);
