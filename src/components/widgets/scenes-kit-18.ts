/**
 * 18.7 "Six scenes": helpers shared by `<mo-glass-folder>`, `<mo-sand-player>`, `<mo-frost-card>`,
 * `<mo-studio-rail>`, `<mo-fluted-glass>` and `<mo-particle-orb>`, rebuilt from the six small scenes in a clip that
 * Dario (@dariosolenne) shared on X on 2026-12-19. Every part is an original implementation made from watching the
 * clip, with no code, art or wording from it.
 *
 * Pure maths first (fans, rings, a chart, flutes, particle shapes), so it can be tested and reused, then two small DOM
 * helpers (a sharp canvas and a spring follower on the shared frame scheduler).
 */
import { onFrame } from '../base';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
export const sclamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));
export const slerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Rounds to two decimals; never returns -0. */
export const r2 = (n: number): number => Math.round(fin(n, 0) * 100) / 100 + 0;
const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- glass folder */

export interface FanCard { x: number; y: number; r: number }
/**
 * Where the papers inside a folder sit. Closed they stand in a tidy stack just above the rim; open they lift and fan
 * out like a hand of cards (the middle one highest). `n` cards, `open` 0–1.
 */
export function folderFan(n: number, open: number): FanCard[] {
  const c = Math.max(0, Math.min(5, Math.round(fin(n, 3))));
  const k = sclamp(open, 0, 1);
  const out: FanCard[] = [];
  for (let i = 0; i < c; i++) {
    const m = c > 1 ? i / (c - 1) - 0.5 : 0; // -0.5 … 0.5
    out.push({
      x: r2(m * (8 + 70 * k)),
      y: r2(-(4 + i * 3) - k * (26 + (0.5 - Math.abs(m)) * 22)),
      r: r2(m * (4 + 22 * k)),
    });
  }
  return out;
}

/** Soft "photo" gradients for the papers, by tone. Original colours. */
export const FOLDER_PHOTOS = /*#__PURE__*/ Object.freeze({
  light: [
    'linear-gradient(160deg,#f6c99a 0%,#e48a6a 45%,#7b4a5c 100%)',
    'linear-gradient(170deg,#cfe3f4 0%,#9bb8d6 50%,#55688a 100%)',
    'linear-gradient(150deg,#f3e6c9 0%,#d8b98a 55%,#9a7650 100%)',
    'linear-gradient(165deg,#d9ecd9 0%,#9cc6a4 50%,#4f7a62 100%)',
  ],
  frost: [
    'linear-gradient(160deg,#eef2f6 0%,#cfd8e2 100%)',
    'linear-gradient(160deg,#e9edf2 0%,#c6cfda 100%)',
    'linear-gradient(160deg,#f2f4f7 0%,#d5dbe3 100%)',
  ],
  dark: [
    'linear-gradient(160deg,#ff9a62 0%,#9b2f5f 50%,#2a1730 100%)',
    'linear-gradient(170deg,#6e7cff 0%,#3a2a6e 55%,#120f22 100%)',
    'linear-gradient(150deg,#ffcf6b 0%,#c2503a 50%,#2b1410 100%)',
  ],
} as const);
export type FolderTone = keyof typeof FOLDER_PHOTOS;
export const folderTone = (v: unknown): FolderTone => (v === 'frost' || v === 'dark' ? v : 'light');

/* ---------------------------------------------------------------- sand player */

/** "m:ss". */
export function clock(s: number): string {
  const t = Math.max(0, Math.floor(fin(s, 0)));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
/** "3:42" → 222 (seconds); anything else → 0. */
export function parseClock(s: string): number {
  const m = /^\s*(\d+):([0-5]\d)\s*$/.exec(String(s ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}
export interface QueueItem { title: string; length: number }
/** "Title|3:42;Other|4:10" → [{ title, length }]. Empty titles are dropped. */
export function parseQueue(s: string): QueueItem[] {
  return String(s ?? '').split(';').map((p) => p.split('|')).map(([t, l]) => ({ title: (t || '').trim(), length: parseClock(l || '') })).filter((q) => q.title);
}
/**
 * The rings raked round a stone: radii from just outside the stone outwards, `gap` apart. While music plays a swell
 * runs outwards (`phase` 0–1) and lifts the ring it passes: `lift` 0–1 per ring.
 */
export function sandRings(stone: number, count: number, gap: number, phase = -1): { r: number; lift: number }[] {
  const out: { r: number; lift: number }[] = [];
  const n = Math.max(0, Math.min(40, Math.round(fin(count, 8))));
  const g = Math.max(2, fin(gap, 10));
  for (let i = 0; i < n; i++) {
    const r = fin(stone, 20) + g * (i + 1);
    const at = phase < 0 ? -9 : phase * n;
    out.push({ r: r2(r), lift: r2(Math.max(0, 1 - Math.abs(i - at) / 1.6)) });
  }
  return out;
}

/* ---------------------------------------------------------------- frost card */

/** "−3, -5 ,-7" → [-3, -5, -7] (the typographic minus works too). Non-numbers are dropped. */
export function parseSeries(s: string): number[] {
  return String(s ?? '').replace(/\u2212/g, '-').split(/[,\s]+/).filter(Boolean).map(Number).filter(Number.isFinite);
}
/** The value at `k` (0–1) along a series, straight between points. */
export function seriesAt(values: number[], k: number): number {
  if (!values.length) return 0;
  if (values.length === 1) return values[0];
  const x = sclamp(k, 0, 1) * (values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(x));
  return r2(slerp(values[i], values[i + 1], x - i));
}
/** A smooth SVG path through the series in a `w` × `h` box (top = `hi`, bottom = `lo`); `close` adds the area under it. */
export function seriesPath(values: number[], w: number, h: number, lo: number, hi: number, close = false): string {
  if (!values.length) return '';
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [values.length > 1 ? (i / (values.length - 1)) * w : w / 2, h - ((sclamp(v, lo, hi) - lo) / span) * h] as [number, number]);
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C${r2(mx)} ${r2(y0)} ${r2(mx)} ${r2(y1)} ${r2(x1)} ${r2(y1)}`;
  }
  return close ? `${d} L${r2(w)} ${r2(h)} L0 ${r2(h)} Z` : d;
}
/** What the road does at a surface temperature (°C). */
export function iceWord(t: number): 'ice' | 'risk' | 'clear' {
  const v = fin(t, 5);
  return v <= -1 ? 'ice' : v <= 1 ? 'risk' : 'clear';
}
/** "9:20" for an hour offset from a start hour (wraps at 24). */
export function hourLabel(start: number, offsetHours: number): string {
  const mins = Math.round((fin(start, 6) + fin(offsetHours, 0)) * 60);
  const m = ((mins % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}
/** A frost branch: a seeded random walk from (x, y) heading `a`, with side shoots. Returns line segments. */
export function frostBranch(seed: number, x: number, y: number, a: number, len: number, depth = 2): [number, number, number, number][] {
  let s = (Math.floor(fin(seed, 1)) >>> 0) || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out: [number, number, number, number][] = [];
  const grow = (x0: number, y0: number, ang: number, l: number, d: number) => {
    const steps = Math.max(2, Math.round(l / 6));
    let cx = x0, cy = y0, ca = ang;
    for (let i = 0; i < steps; i++) {
      ca += (rnd() - 0.5) * 0.35;
      const nx = cx + Math.cos(ca) * (l / steps);
      const ny = cy + Math.sin(ca) * (l / steps);
      out.push([r2(cx), r2(cy), r2(nx), r2(ny)]);
      if (d > 0 && rnd() < 0.34) grow(nx, ny, ca + (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 0.5), l * (0.35 + rnd() * 0.25), d - 1);
      cx = nx;
      cy = ny;
    }
  };
  grow(x, y, a, Math.max(4, fin(len, 60)), Math.max(0, Math.min(3, depth)));
  return out;
}

/* ---------------------------------------------------------------- studio rail */

export interface RailItem { id: string; label: string; badge: number }
/** "overview:Overview|invoices:Invoices:2" → items (id, label, optional badge). */
export function parseRail(s: string): RailItem[] {
  return String(s ?? '').split('|').map((p) => p.split(':')).filter((p) => p[0]?.trim()).map(([id, label, badge]) => ({
    id: id.trim(),
    label: (label ?? id).trim() || id.trim(),
    badge: Math.max(0, Math.round(Number(badge) || 0)),
  }));
}
export interface RailProject { name: string; count: number; color: string }
const DOTS: Record<string, string> = { amber: '#f0a640', green: '#46b37a', pink: '#e86a9a', blue: '#4f8cf0', violet: '#9a7bf0' };
/** "Lisbon lookbook:34:amber|Studio Vela:9:green" → projects. Unknown colours fall back to grey. */
export function parseProjects(s: string): RailProject[] {
  return String(s ?? '').split('|').map((p) => p.split(':')).filter((p) => p[0]?.trim()).map(([n, c, col]) => ({
    name: n.trim(),
    count: Math.max(0, Math.round(Number(c) || 0)),
    color: DOTS[(col || '').trim()] || '#9aa0aa',
  }));
}
/** The next index for a roving focus: arrows step and wrap, Home / End jump. -1 for other keys. */
export function railKey(key: string, i: number, n: number): number {
  if (n <= 0) return -1;
  if (key === 'ArrowDown' || key === 'ArrowRight') return (i + 1) % n;
  if (key === 'ArrowUp' || key === 'ArrowLeft') return (i - 1 + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return -1;
}

/* ---------------------------------------------------------------- fluted glass */

/**
 * How far the picture behind one slice of a flute is shifted sideways. A flute is a half-cylinder lens: the middle
 * shows the picture nearly true, the edges pull it toward the centre and squash it. `u` is the position across the
 * flute (0–1), `width` the flute width in px, `bend` 0–1, `lean` -1–1 tilts the whole lens (follows the pointer).
 */
export function fluteShift(u: number, width: number, bend: number, lean = 0): number {
  const x = sclamp(u, 0, 1) * 2 - 1; // -1 … 1 across the flute
  const b = sclamp(bend, 0, 1);
  return r2((Math.sin(x * Math.PI * 0.5) * -0.5 * b + sclamp(lean, -1, 1) * 0.35 * b) * fin(width, 20));
}
/** Brightness of a slice: a highlight on the leading edge and a soft shade on the trailing one (−1 … 1). */
export function fluteShade(u: number, lean = 0): number {
  const x = sclamp(u, 0, 1);
  const hi = Math.exp(-((x - (0.22 + sclamp(lean, -1, 1) * 0.12)) ** 2) / 0.012);
  const lo = Math.exp(-((x - 0.96) ** 2) / 0.006);
  return r2(hi * 0.5 - lo * 0.6);
}

/* ---------------------------------------------------------------- particle orb */

export const ORB_STAGES = /*#__PURE__*/ Object.freeze(['reading', 'searching', 'weighing', 'shaping', 'writing', 'listening'] as const);
export type OrbStage = (typeof ORB_STAGES)[number];
export const ORB_WORDS: Readonly<Record<OrbStage, string>> = /*#__PURE__*/ Object.freeze({
  reading: 'Reading', searching: 'Searching', weighing: 'Weighing', shaping: 'Shaping', writing: 'Writing', listening: 'Listening',
});
export function orbStage(v: unknown, fallback: OrbStage = 'reading'): OrbStage {
  const s = String(v ?? '').trim().toLowerCase();
  return (ORB_STAGES as readonly string[]).includes(s) ? (s as OrbStage) : fallback;
}
export type P3 = [number, number, number];
/** A golden-angle point `i` of `n` on the unit sphere. */
export function fibSphere(i: number, n: number): P3 {
  const y = 1 - ((i + 0.5) / Math.max(1, n)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [r2(Math.cos(a) * r), r2(y), r2(Math.sin(a) * r)];
}
const hash = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/**
 * Where particle `i` of `n` sits for a stage, in a unit box. reading: three tilted rings (a gyroscope); searching: a
 * loose cloud; weighing: a sphere; shaping: a tight core with a thin halo; writing: a ribbon (a twisted band);
 * listening: a sphere whose radius the element swells with the voice.
 */
export function orbPoint(stage: OrbStage, i: number, n: number): P3 {
  const t = (i + 0.5) / Math.max(1, n);
  switch (stage) {
    case 'reading': {
      const ring = i % 3;
      const a = t * TAU * 3 + ring;
      const tilt = [0, 1.05, -1.05][ring];
      const x = Math.cos(a) * 0.86;
      const y = Math.sin(a) * 0.86;
      return [r2(x), r2(y * Math.cos(tilt)), r2(y * Math.sin(tilt))];
    }
    case 'searching': {
      const [x, y, z] = fibSphere(i, n);
      const r = 0.35 + hash(i, 1) * 0.75;
      return [r2(x * r * 1.15), r2(y * r * 0.85), r2(z * r)];
    }
    case 'shaping': {
      const [x, y, z] = fibSphere(i, n);
      const r = i % 5 === 0 ? 0.95 : 0.12 + hash(i, 2) * 0.22;
      return [r2(x * r), r2(y * r), r2(z * r)];
    }
    case 'writing': {
      const a = t * TAU * 1.5;
      const w = (hash(i, 3) - 0.5) * 0.34;
      return [r2(Math.cos(a) * 0.75), r2((t - 0.5) * 1.5 + Math.sin(a * 2) * 0.08), r2(Math.sin(a) * 0.75 + w)];
    }
    default:
      return fibSphere(i, n).map((v) => r2(v * 0.82)) as P3;
  }
}
/** The stage a run is at after `ms`, `period` ms per stage, looping. */
export const stageAfter = (ms: number, period = 3200): number => Math.floor(Math.max(0, fin(ms, 0)) / Math.max(100, fin(period, 3200))) % ORB_STAGES.length;

/* ---------------------------------------------------------------- DOM helpers */

/** Sizes a canvas to its box at the device pixel ratio (capped at 2). Returns the ratio, or 0 when it has no size. */
export function fitCanvas(canvas: HTMLCanvasElement, w: number, h: number): number {
  const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const pw = Math.round(Math.max(0, fin(w, 0)) * dpr);
  const ph = Math.round(Math.max(0, fin(h, 0)) * dpr);
  if (!pw || !ph) return 0;
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  return dpr;
}
/** A 2D context, or null where canvas is missing (tests, old engines). */
export function ctx2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}
/** Runs `draw(t, dt)` on the shared frame scheduler while `on`; returns a stop function. */
export function loop(on: boolean, draw: (t: number, dt: number) => void, owner: Element): () => void {
  if (!on) return () => {};
  return onFrame(draw, owner);
}
