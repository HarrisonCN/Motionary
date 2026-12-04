/**
 * 17.28 shape & studio: pure helpers (no DOM) shared by `squircle`, `gradient-editor`, `tone-curve`, `audio-mixer`,
 * `contact-sheet` and `storyboard`, and exported for anyone who wants the maths without the elements.
 *
 * - Shape: continuous-curvature corners (a rounded rectangle whose corners blend into the edges without the visible
 *   "kink" of a circular arc), radii that adapt to the size of the box, and radii for boxes nested inside each other.
 * - Colour: hex parsing, OKLab mixing (so a stop inserted between two colours is the perceptual middle, not a muddy
 *   sRGB average) and CSS gradient strings.
 * - Curves: a monotone cubic spline (Fritsch–Carlson), so a tone curve never overshoots between its points, and lookup
 *   tables for SVG `feComponentTransfer`.
 * - Audio: fader taper (unity at three quarters of the travel), meter ballistics (fast attack, slow release, peak hold)
 *   and a constant-power pan law.
 * - Film and story: frame edge numbers, loupe placement, shot timing and timecode.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const r3 = (n: number): string => {
  const s = (Math.round(n * 1000) / 1000).toString();
  return s === '-0' ? '0' : s;
};

/* ------------------------------------------------------------------ shape */

/** A corner radius for each corner, clockwise from the top left. */
export type Corners = [number, number, number, number];

/** The drawing parameters of one continuous corner. */
export interface CornerParams {
  /** Radius of the circular part of the corner. */
  radius: number;
  /** How far along each edge the corner reaches (radius × (1 + smoothing), at most half the shorter side). */
  extent: number;
  a: number;
  b: number;
  c: number;
  d: number;
  /** Length of the chord of the circular part. */
  arc: number;
}

const rad = (deg: number): number => (deg * Math.PI) / 180;

/**
 * The parameters of one continuous ("squircle") corner. `smoothing` 0 is a plain circular corner; 1 spreads the
 * curvature over the whole extent, as on iOS app icons. The construction is the one described by Figma's engineers
 * ("Desperately seeking squircles"): two cubic Bézier transitions around a shortened circular arc. When the extent
 * would pass half the shorter side the smoothing is reduced first, then the radius, so corners never overlap.
 */
export function cornerParams(radius: number, smoothing: number, shortSide: number): CornerParams {
  const half = Math.max(0, fin(shortSide, 0) / 2);
  let R = clamp(fin(radius, 0), 0, half);
  let s = clamp(fin(smoothing, 0), 0, 1);
  let p = (1 + s) * R;
  if (p > half) {
    s = Math.max(0, half / Math.max(R, 1e-9) - 1);
    p = Math.min(half, (1 + s) * R);
  }
  if (R <= 0) return { radius: 0, extent: 0, a: 0, b: 0, c: 0, d: 0, arc: 0 };
  const arcMeasure = 90 * (1 - s);
  const arc = Math.sin(rad(arcMeasure / 2)) * R * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3p4 = R * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p3p4 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = Math.max(0, (p - arc - c - d) / 3);
  const a = 2 * b;
  return { radius: R, extent: p, a, b, c, d, arc };
}

/** Rotate a relative vector by `q` quarter turns clockwise (screen coordinates). */
const turn = (x: number, y: number, q: number): [number, number] => {
  switch (q & 3) {
    case 1:
      return [-y, x];
    case 2:
      return [-x, -y];
    case 3:
      return [y, -x];
    default:
      return [x, y];
  }
};

/** The relative commands of one corner, drawn as if it were the top-right one and then turned `q` quarters. */
function cornerPath(k: CornerParams, q: number): string {
  if (k.radius <= 0) return '';
  const { a, b, c, d, arc, radius: R } = k;
  const v = (x: number, y: number): string => turn(x, y, q).map(r3).join(' ');
  return (
    `c${v(a, 0)} ${v(a + b, 0)} ${v(a + b + c, d)}` +
    `a${r3(R)} ${r3(R)} 0 0 1 ${v(arc, arc)}` +
    `c${v(d, c)} ${v(d, b + c)} ${v(d, a + b + c)}`
  );
}

/**
 * An SVG path (also valid in CSS `clip-path: path()`) for a `w` × `h` rectangle with continuous corners, offset by
 * `x`, `y`. `radius` is one number or four (clockwise from the top left).
 */
export function squirclePath(w: number, h: number, radius: number | number[], smoothing = 0.6, x = 0, y = 0): string {
  const W = Math.max(0, fin(w, 0));
  const H = Math.max(0, fin(h, 0));
  if (!W || !H) return '';
  const short = Math.min(W, H);
  const list = Array.isArray(radius) ? radius : [radius];
  const rs = [0, 1, 2, 3].map((i) => fin(list[i] ?? list[list.length - 1], 0));
  const [tl, tr, br, bl] = rs.map((r) => cornerParams(r, smoothing, short));
  const X = fin(x, 0);
  const Y = fin(y, 0);
  return (
    `M${r3(X + tl.extent)} ${r3(Y)}` +
    `L${r3(X + W - tr.extent)} ${r3(Y)}` +
    cornerPath(tr, 0) +
    `L${r3(X + W)} ${r3(Y + H - br.extent)}` +
    cornerPath(br, 1) +
    `L${r3(X + bl.extent)} ${r3(Y + H)}` +
    cornerPath(bl, 2) +
    `L${r3(X)} ${r3(Y + tl.extent)}` +
    cornerPath(tl, 3) +
    'Z'
  );
}

/**
 * A radius that suits the size of the box: a share (`ratio`) of the shorter side, kept between `min` and `max`. Small
 * chips get small corners and large panels larger ones, without one number for everything.
 */
export function adaptiveRadius(w: number, h: number, ratio = 0.16, min = 4, max = 44): number {
  const short = Math.max(0, Math.min(fin(w, 0), fin(h, 0)));
  const lo = Math.max(0, fin(min, 4));
  const hi = Math.max(lo, fin(max, 44));
  return clamp(short * clamp(fin(ratio, 0.16), 0, 0.5), lo, Math.min(hi, short / 2));
}

/**
 * The radius of a box inset by `gap` inside a box with radius `outer`, so both corners share a centre and the band
 * between them keeps the same width all the way round. `min` keeps very tight insets from turning square.
 */
export const nestedRadius = (outer: number, gap: number, min = 0): number => Math.max(Math.max(0, fin(min, 0)), fin(outer, 0) - Math.max(0, fin(gap, 0)));

/** Parse a radius attribute: `auto`, one length or four (`12 12 4 4`). Returns null for `auto` or nothing valid. */
export function parseCorners(value: string | null | undefined): Corners | null {
  const parts = String(value ?? '')
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((p) => parseFloat(p));
  if (!parts.length || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  const [a, b = a, c = a, d = b] = parts;
  return [a, b, c, d];
}

/* ------------------------------------------------------------------ colour */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** `#rgb` / `#rrggbb` (case-insensitive) → 0–255 channels, or null. */
export function parseHex(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
  if (!m) return null;
  const s = m[1].length === 3 ? m[1].replace(/./g, (ch) => ch + ch) : m[1];
  const n = parseInt(s, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const toHex = ({ r, g, b }: Rgb): string =>
  '#' + [r, g, b].map((v) => clamp(Math.round(fin(v, 0)), 0, 255).toString(16).padStart(2, '0')).join('');

const lin = (c: number): number => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** sRGB → OKLab. */
export function toOklab({ r, g, b }: Rgb): [number, number, number] {
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → sRGB (clipped to the gamut). */
export function fromOklab([L, A, B]: [number, number, number]): Rgb {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const enc = (v: number): number => clamp(Math.round(v <= 0.0031308 ? 255 * 12.92 * v : 255 * (1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055)), 0, 255);
  return {
    r: enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

/** The colour `t` of the way from `a` to `b`, mixed in OKLab. Non-hex input falls back to the nearer end. */
export function mixColor(a: string, b: string, t: number): string {
  const A = parseHex(a);
  const B = parseHex(b);
  const k = clamp(fin(t, 0.5), 0, 1);
  if (!A || !B) return k < 0.5 ? a : b;
  const x = toOklab(A);
  const y = toOklab(B);
  return toHex(fromOklab([x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]));
}

/** Relative luminance (WCAG) of a hex colour, 0–1; NaN for anything else. */
export function luminance(hex: string): number {
  const c = parseHex(hex);
  if (!c) return NaN;
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

export interface Stop {
  color: string;
  /** 0–100 */
  pos: number;
}

export type GradientKind = 'linear' | 'radial' | 'conic';
export const GRADIENT_KINDS: readonly GradientKind[] = ['linear', 'radial', 'conic'];

/** `"#ff5f6d 0, #ffc371 100"` → stops sorted by position. Only hex colours are accepted; bad entries are dropped. */
export function parseStops(value: string | null | undefined): Stop[] {
  const out: Stop[] = [];
  for (const part of String(value ?? '').split(',')) {
    const [c, p] = part.trim().split(/\s+/);
    const rgb = parseHex(c || '');
    const pos = parseFloat(p ?? '');
    if (rgb) out.push({ color: toHex(rgb), pos: Number.isFinite(pos) ? clamp(pos, 0, 100) : NaN });
  }
  // stops without a position are spread evenly, as CSS does
  const n = out.length;
  out.forEach((s, i) => {
    if (!Number.isFinite(s.pos)) s.pos = n > 1 ? (i / (n - 1)) * 100 : 0;
  });
  return sortStops(out);
}

export const sortStops = (stops: Stop[]): Stop[] => stops.slice().sort((a, b) => a.pos - b.pos);

/** Stops back to the attribute form. */
export const stopsText = (stops: Stop[]): string => sortStops(stops).map((s) => `${s.color} ${r3(s.pos)}`).join(', ');

/** The CSS gradient for `kind` at `angle` degrees. */
export function gradientCss(kind: GradientKind, angle: number, stops: Stop[]): string {
  const list = sortStops(stops).map((s) => `${s.color} ${r3(s.pos)}%`).join(', ');
  if (!list) return 'none';
  const a = r3(((fin(angle, 90) % 360) + 360) % 360);
  if (kind === 'radial') return `radial-gradient(circle at 50% 50%, ${list})`;
  if (kind === 'conic') return `conic-gradient(from ${a}deg at 50% 50%, ${list})`;
  return `linear-gradient(${a}deg, ${list})`;
}

/** The colour of the gradient at `pos` (0–100), mixed in OKLab between the two stops around it. */
export function colorAt(stops: Stop[], pos: number): string {
  const s = sortStops(stops);
  if (!s.length) return '#000000';
  const p = clamp(fin(pos, 0), 0, 100);
  if (p <= s[0].pos) return s[0].color;
  for (let i = 1; i < s.length; i++) {
    if (p <= s[i].pos) {
      const span = s[i].pos - s[i - 1].pos;
      return mixColor(s[i - 1].color, s[i].color, span > 0 ? (p - s[i - 1].pos) / span : 0);
    }
  }
  return s[s.length - 1].color;
}

/** How far below the track a stop must be pulled before it tears off, and the resistance before that. */
export const TEAR_DISTANCE = 44;

/** Rubber band: the visible offset for a pull of `d` px against a limit `limit` (grows ever more slowly). */
export function rubberBand(d: number, limit: number, k = 0.55): number {
  const L = Math.max(1, fin(limit, 1));
  const x = Math.abs(fin(d, 0));
  return Math.sign(d) * ((1 - 1 / ((x * k) / L + 1)) * L);
}

/* ------------------------------------------------------------------ curves */

export interface CurvePoint {
  x: number;
  y: number;
}

/** `"0,0 0.25,0.2 1,1"` → points in 0–1, sorted by x, duplicates on x dropped; always includes x = 0 and x = 1. */
export function parsePoints(value: string | null | undefined): CurvePoint[] {
  const pts: CurvePoint[] = [];
  for (const pair of String(value ?? '').trim().split(/\s+/)) {
    const [a, b] = pair.split(',').map(Number);
    if (Number.isFinite(a) && Number.isFinite(b)) pts.push({ x: clamp(a, 0, 1), y: clamp(b, 0, 1) });
  }
  return normalizePoints(pts);
}

/** Sort, drop points closer than `gap` on x (keeping the later one), and make sure both ends exist. */
export function normalizePoints(points: CurvePoint[], gap = 0.01): CurvePoint[] {
  const s = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => ({ x: clamp(p.x, 0, 1), y: clamp(p.y, 0, 1) }));
  s.sort((a, b) => a.x - b.x);
  const out: CurvePoint[] = [];
  for (const p of s) {
    if (out.length && p.x - out[out.length - 1].x < gap) out[out.length - 1] = p;
    else out.push(p);
  }
  if (!out.length || out[0].x > 0) out.unshift({ x: 0, y: out[0]?.x === 0 ? out[0].y : 0 });
  if (out[out.length - 1].x < 1) out.push({ x: 1, y: 1 });
  return out;
}

export const pointsText = (points: CurvePoint[]): string => points.map((p) => `${r3(p.x)},${r3(p.y)}`).join(' ');

/**
 * A monotone cubic Hermite spline through `points` (Fritsch–Carlson tangents): between two points it never rises above
 * or dips below them, so dragging one point of a tone curve cannot invert tones elsewhere. Returns x → y, clamped 0–1.
 */
export function monotoneCurve(points: CurvePoint[]): (x: number) => number {
  const p = normalizePoints(points);
  const n = p.length;
  if (n < 2) return (x) => clamp(x, 0, 1);
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1].x - p[i].x;
    m[i] = dx[i] > 0 ? (p[i + 1].y - p[i].y) / dx[i] : 0;
  }
  const t: number[] = new Array(n);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }
  return (xIn: number) => {
    const x = clamp(fin(xIn, 0), 0, 1);
    let i = 0;
    while (i < n - 2 && x > p[i + 1].x) i++;
    const h = dx[i] || 1;
    const s = (x - p[i].x) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    const y = (2 * s3 - 3 * s2 + 1) * p[i].y + (s3 - 2 * s2 + s) * h * t[i] + (-2 * s3 + 3 * s2) * p[i + 1].y + (s3 - s2) * h * t[i + 1];
    return clamp(y, 0, 1);
  };
}

/** `size` samples of a curve, 0–1 (for `feComponentTransfer` `tableValues`, a canvas LUT or a preview path). */
export function curveTable(points: CurvePoint[], size = 33): number[] {
  const f = monotoneCurve(points);
  const N = Math.max(2, Math.round(fin(size, 33)));
  return Array.from({ length: N }, (_, i) => f(i / (N - 1)));
}

/** Compose two tables: `outer(inner(x))`, both sampled at the same evenly spaced inputs. */
export function composeTables(inner: number[], outer: number[]): number[] {
  const n = outer.length - 1;
  return inner.map((v) => {
    const f = clamp(v, 0, 1) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const k = f - i;
    return outer[i] + (outer[i + 1] - outer[i]) * k;
  });
}

/** An SVG path for a sampled curve inside a `w` × `h` box (y up). */
export function curvePath(samples: number[], w: number, h: number): string {
  const n = samples.length - 1;
  if (n < 1) return '';
  return samples.map((v, i) => `${i ? 'L' : 'M'}${r3((i / n) * w)} ${r3((1 - clamp(v, 0, 1)) * h)}`).join('');
}

/** Mix two sampled curves of the same length. */
export const mixTables = (a: number[], b: number[], t: number): number[] => a.map((v, i) => v + ((b[i] ?? v) - v) * t);

/** Named tone curves for the preset buttons. */
export const TONE_PRESETS: Record<string, CurvePoint[]> = {
  linear: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
  contrast: [{ x: 0, y: 0 }, { x: 0.25, y: 0.18 }, { x: 0.75, y: 0.84 }, { x: 1, y: 1 }],
  fade: [{ x: 0, y: 0.12 }, { x: 0.5, y: 0.52 }, { x: 1, y: 0.92 }],
  invert: [{ x: 0, y: 1 }, { x: 1, y: 0 }],
};

/* ------------------------------------------------------------------ audio */

/** Fader travel 0–1 → dB. Unity (0 dB) sits at 0.75; the top is +6 dB; the bottom 2% is −∞. */
export function faderToDb(p: number): number {
  const x = clamp(fin(p, 0), 0, 1);
  if (x <= 0.02) return -Infinity;
  if (x >= 0.75) return ((x - 0.75) / 0.25) * 6;
  return 60 * Math.log10(x / 0.75);
}

/** dB → fader travel (inverse of `faderToDb`). */
export function dbToFader(db: number): number {
  if (!Number.isFinite(db)) return db > 0 ? 1 : 0;
  if (db >= 0) return clamp(0.75 + (db / 6) * 0.25, 0, 1);
  return clamp(0.75 * 10 ** (db / 60), 0.02, 0.75);
}

export const dbToGain = (db: number): number => (Number.isFinite(db) ? 10 ** (db / 20) : 0);
export const gainToDb = (g: number): number => (g > 0 ? 20 * Math.log10(g) : -Infinity);

/** dB as text: `+2.5`, `0.0`, `−12.0`, `−∞`. */
export const dbText = (db: number): string => (!Number.isFinite(db) ? (db > 0 ? '+∞' : '−∞') : (db > 0.04 ? '+' : db < -0.04 ? '−' : '') + Math.abs(db).toFixed(1));

/**
 * One step of a meter's ballistics: the needle climbs toward a louder input with time constant `attack` and falls
 * toward a quieter one with `release` (seconds), so it reads like a meter and not like a flicker.
 */
export function meterStep(current: number, input: number, dt: number, attack = 0.01, release = 0.3): number {
  const x = clamp(fin(input, 0), 0, 1);
  const c = clamp(fin(current, 0), 0, 1);
  const tau = Math.max(1e-4, x > c ? attack : release);
  return c + (x - c) * (1 - Math.exp(-Math.max(0, fin(dt, 0)) / tau));
}

/** A peak marker that holds for `hold` seconds, then falls at `fall` per second. Returns [peak, heldFor]. */
export function peakStep(peak: number, held: number, input: number, dt: number, hold = 1.2, fall = 0.6): [number, number] {
  const x = clamp(fin(input, 0), 0, 1);
  const d = Math.max(0, fin(dt, 0));
  if (x >= peak) return [x, 0];
  const h = held + d;
  return h < hold ? [peak, h] : [Math.max(x, peak - fall * d), h];
}

/** Constant-power pan: −1 (left) … 1 (right) → [left gain, right gain]; both 0.707 in the middle. */
export function panGains(pan: number): [number, number] {
  const a = ((clamp(fin(pan, 0), -1, 1) + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
}

export const panText = (pan: number, left = 'L', right = 'R', centre = 'C'): string => {
  const p = Math.round(clamp(fin(pan, 0), -1, 1) * 100);
  return p === 0 ? centre : p < 0 ? `${left}${-p}` : `${right}${p}`;
};

export interface MixChannel {
  name: string;
  /** fader in dB */
  db: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  color?: string;
}

/** Which channels can be heard: with any solo only the soloed ones, and never a muted one. */
export function audible(channels: Pick<MixChannel, 'mute' | 'solo'>[]): boolean[] {
  const anySolo = channels.some((c) => c.solo);
  return channels.map((c) => !c.mute && (!anySolo || c.solo));
}

/** `channels` JSON → validated channels (at most 24). */
export function parseChannels(json: string | null | undefined): MixChannel[] {
  let list: unknown;
  try {
    list = JSON.parse(String(json ?? ''));
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list.slice(0, 24).map((c: any, i: number) => ({
    name: String(c?.name ?? `${i + 1}`).slice(0, 24),
    db: c?.db === '-inf' || c?.db === null ? -Infinity : clamp(fin(Number(c?.db), 0), -96, 6),
    pan: clamp(fin(Number(c?.pan), 0), -1, 1),
    mute: c?.mute === true,
    solo: c?.solo === true,
    color: parseHex(String(c?.color ?? '')) ? toHex(parseHex(String(c.color))!) : undefined,
  }));
}

/**
 * Pointer-speed-sensitive control: slow movement is scaled down so a fader or knob can be placed precisely, fast
 * movement passes through. `speed` in px / ms.
 */
export function precisionGain(speed: number, fine = 0.25, fast = 1.2): number {
  const v = Math.abs(fin(speed, 0));
  const k = clamp((v - 0.05) / (fast - 0.05), 0, 1);
  return fine + (1 - fine) * k * k;
}

/* ------------------------------------------------------------------ film */

export type FrameMark = 'pick' | 'reject';

export interface Frame {
  src: string;
  alt: string;
}

/** Edge print for frame `i` on a roll starting at `start`: `14`, then `14A` for the half-frame mark between. */
export const edgeNumber = (i: number, start = 1): string => String(Math.max(0, Math.round(fin(start, 1))) + Math.max(0, Math.round(fin(i, 0))));

/** Clamp a loupe of diameter `size` centred at (x, y) inside a `w` × `h` box; returns its top-left. */
export function loupeSpot(x: number, y: number, w: number, h: number, size: number): { left: number; top: number } {
  const s = Math.max(0, fin(size, 0));
  return { left: clamp(fin(x, 0) - s / 2, -s / 2, Math.max(-s / 2, fin(w, 0) - s / 2)), top: clamp(fin(y, 0) - s / 2, -s / 2, Math.max(-s / 2, fin(h, 0) - s / 2)) };
}

/** Index of the next cell in a grid of `count` cells, `cols` wide, after an arrow / Home / End key; −1 to ignore. */
export function gridMove(index: number, key: string, count: number, cols: number): number {
  const c = Math.max(1, Math.round(fin(cols, 1)));
  const n = Math.max(0, Math.round(fin(count, 0)));
  if (!n) return -1;
  const i = clamp(Math.round(fin(index, 0)), 0, n - 1);
  switch (key) {
    case 'ArrowRight':
      return Math.min(n - 1, i + 1);
    case 'ArrowLeft':
      return Math.max(0, i - 1);
    case 'ArrowDown':
      return i + c < n ? i + c : i;
    case 'ArrowUp':
      return i - c >= 0 ? i - c : i;
    case 'Home':
      return 0;
    case 'End':
      return n - 1;
    default:
      return -1;
  }
}

/**
 * A hand-drawn loop around a `w` × `h` frame, like a grease-pencil circle on a contact sheet: an ellipse that starts a
 * little past where it ends, with a seeded wobble so every mark is slightly different.
 */
export function pencilLoop(w: number, h: number, seed = 1, steps = 28): string {
  let s = (Math.abs(Math.round(fin(seed, 1))) % 2147483646) + 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.56;
  const ry = h * 0.6;
  const start = -0.4 + rnd() * 0.2;
  const sweep = Math.PI * 2 * 1.08;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = start + (sweep * i) / steps;
    const k = 1 + (rnd() - 0.5) * 0.06;
    d += `${i ? 'L' : 'M'}${r3(cx + Math.cos(t) * rx * k)} ${r3(cy + Math.sin(t) * ry * k)}`;
  }
  return d;
}

/* ------------------------------------------------------------------ story */

export type ShotMove = 'in' | 'out' | 'left' | 'right' | 'none';
export const SHOT_MOVES: readonly ShotMove[] = ['in', 'out', 'left', 'right', 'none'];

export interface Shot {
  title: string;
  /** seconds */
  duration: number;
  src: string;
  note: string;
  /** shot size, e.g. WS, MS, CU */
  size: string;
  move: ShotMove;
}

/** `shots` JSON → validated shots (at most 200); durations 0.5–600 s. `safe` filters picture URLs. */
export function parseShots(json: string | null | undefined, safe: (u: string) => string): Shot[] {
  let list: unknown;
  try {
    list = JSON.parse(String(json ?? ''));
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list.slice(0, 200).map((s: any, i: number) => ({
    title: String(s?.title ?? `${i + 1}`).slice(0, 80),
    duration: clamp(fin(Number(s?.duration), 3), 0.5, 600),
    src: safe(String(s?.src ?? '')),
    note: String(s?.note ?? '').slice(0, 280),
    size: String(s?.size ?? '').slice(0, 8),
    move: (SHOT_MOVES as readonly string[]).includes(s?.move) ? (s.move as ShotMove) : 'in',
  }));
}

export const totalDuration = (shots: Pick<Shot, 'duration'>[]): number => shots.reduce((t, s) => t + s.duration, 0);

/** The shot playing at time `t` (seconds) and the time into it. */
export function shotAt(shots: Pick<Shot, 'duration'>[], t: number): { index: number; local: number; start: number } {
  let start = 0;
  const T = Math.max(0, fin(t, 0));
  for (let i = 0; i < shots.length; i++) {
    if (T < start + shots[i].duration || i === shots.length - 1) return { index: i, local: Math.min(shots[i].duration, T - start), start };
    start += shots[i].duration;
  }
  return { index: -1, local: 0, start: 0 };
}

/** Start time of shot `i`. */
export const shotStart = (shots: Pick<Shot, 'duration'>[], i: number): number => shots.slice(0, Math.max(0, i)).reduce((t, s) => t + s.duration, 0);

/** `HH:MM:SS:FF` at `fps`. */
export function timecode(t: number, fps = 24): string {
  const f = Math.max(1, Math.round(fin(fps, 24)));
  const total = Math.max(0, Math.floor(fin(t, 0) * f + 1e-6));
  const ff = total % f;
  const s = Math.floor(total / f);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(ff)}`;
}

/**
 * The slow camera move over a still panel (a "Ken Burns" move) at progress `p` 0–1: scale and offset in percent.
 * Eased in and out so a cut never lands on a moving frame.
 */
export function shotMove(move: ShotMove, p: number, amount = 0.08): { scale: number; x: number; y: number } {
  const k = clamp(fin(p, 0), 0, 1);
  const e = k * k * (3 - 2 * k);
  const a = clamp(fin(amount, 0.08), 0, 0.3);
  switch (move) {
    case 'in':
      return { scale: 1 + a * e, x: 0, y: 0 };
    case 'out':
      return { scale: 1 + a * (1 - e), x: 0, y: 0 };
    case 'left':
      return { scale: 1 + a, x: (a / 2) * 100 * (1 - 2 * e), y: 0 };
    case 'right':
      return { scale: 1 + a, x: -(a / 2) * 100 * (1 - 2 * e), y: 0 };
    default:
      return { scale: 1, x: 0, y: 0 };
  }
}
