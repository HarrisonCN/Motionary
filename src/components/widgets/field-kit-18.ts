/**
 * 18.6 "Field kit": helpers shared by the twelve outdoor instruments (compass, barometer, rain-gauge, anemometer,
 * sundial, campfire, star-finder, trail-map, lantern, kite, binoculars, firefly-jar).
 *
 * Pure functions first (headings, the spring, Beaufort, the sundial's hour lines, a planisphere's sidereal time, …), so
 * the arithmetic is easy to test, then a few DOM helpers that give every instrument the 18 feel the same way:
 * - `fieldPress`: the 18.1 press (`pressFeel`): pressable parts sink and land on `spring.alive`;
 * - `fieldGlow`: the 18.3 rest (`restFeel`, family `glow`): a part that gives off light breathes in light only (±3 %),
 *   on the page breath, on screen only, inside the page cap of 6;
 * - `fieldFollow`: a needle, a shadow or a walker follows its value on `spring.alive` (about 3 % overshoot), on the
 *   shared frame scheduler (`raf` / `caf`), and jumps there under reduced motion.
 * Nothing moves position at rest: a value change moves a part, then it stands still. Original Motionary designs; nothing
 * is taken from another library or site. Docs: docs/field-kit-18-6.md, demo showcase/field-kit.html.
 */
import { raf, caf } from '../base';
import { pressFeel, type PressFeelHost } from '../physics/press-feel';
import { restFeel, type RestFeelHost } from '../physics/rest-feel';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
export const fclamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, fin(n, lo)));
/** Rounds to two decimals; never returns -0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const mod = (n: number, m: number): number => ((n % m) + m) % m;
const RAD = Math.PI / 180;

/* ---------------------------------------------------------------- the spring */

/** `spring.alive` of the 18 tokens (stiffness 140, damping 18, mass 1): about 3 % overshoot. */
export const FIELD_SPRING = /*#__PURE__*/ Object.freeze({ stiffness: 140, damping: 18, mass: 1 });

/** One step of a spring towards `target` (semi-implicit Euler in 4 ms slices). Returns `[x, v]` (v in units per second). */
export function springStep(x: number, v: number, target: number, dtMs: number, s: { stiffness: number; damping: number; mass: number } = FIELD_SPRING): [number, number] {
  let left = fclamp(dtMs, 0, 100) / 1000;
  while (left > 1e-9) {
    const h = Math.min(0.004, left);
    const a = (-s.stiffness * (x - target) - s.damping * v) / s.mass;
    v += a * h;
    x += v * h;
    left -= h;
  }
  return [x, v];
}
/** Whether a spring has come to rest at `target` (closer than `eps`, slower than `eps * 10` per second). */
export const springSettled = (x: number, v: number, target: number, eps = 0.01): boolean => Math.abs(x - target) < eps && Math.abs(v) < eps * 10;

/* ---------------------------------------------------------------- headings */

export const POINTS = /*#__PURE__*/ Object.freeze(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const);
export const POINT_WORDS = /*#__PURE__*/ Object.freeze(['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] as const);
/** A bearing in 0–359 (whole degrees). */
export const normDeg = (d: number): number => mod(Math.round(fin(d, 0)), 360);
/** The nearest of the eight points (0 = N … 7 = NW). */
export const pointOf = (deg: number): number => Math.round(mod(fin(deg, 0), 360) / 45) % 8;
/** "NE 45°". */
export const headingText = (deg: number): string => `${POINTS[pointOf(deg)]} ${normDeg(deg)}°`;
/** The shortest signed turn from `from` to `to`, in (-180, 180]. */
export function turnDelta(from: number, to: number): number {
  const d = mod(fin(to, 0) - fin(from, 0), 360);
  return d > 180 ? d - 360 : d;
}
/** The angle of the point (x, y) around (cx, cy): 0 up, clockwise, 0 ≤ a < 360. */
export const angleAt = (cx: number, cy: number, x: number, y: number): number => r2(mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360));

/* ---------------------------------------------------------------- barometer */

export const BARO = /*#__PURE__*/ Object.freeze({ min: 950, max: 1050 });
/** The word on an aneroid dial for a pressure in hPa. */
export function baroWord(hPa: number): string {
  const p = fin(hPa, 1013);
  return p < 975 ? 'Stormy' : p < 995 ? 'Rain' : p < 1015 ? 'Change' : p < 1035 ? 'Fair' : 'Very dry';
}
/** The hand's angle for a pressure: -135° at 950 hPa to +135° at 1050 hPa. */
export const baroAngle = (hPa: number): number => r2(-135 + ((fclamp(hPa, BARO.min, BARO.max) - BARO.min) / (BARO.max - BARO.min)) * 270);
/** Where the pressure went since the brass hand was set. */
export function baroTrend(now: number, set: number | null, eps = 0.5): 'rising' | 'falling' | 'steady' {
  if (set === null || !Number.isFinite(set)) return 'steady';
  const d = fin(now, 0) - set;
  return d > eps ? 'rising' : d < -eps ? 'falling' : 'steady';
}

/* ---------------------------------------------------------------- rain gauge */

/** Add `add` mm to a gauge holding `mm`; it holds `max` at most and the rest runs over. */
export function rainAfter(mm: number, add: number, max: number): { mm: number; over: number } {
  const cap = Math.max(1, fin(max, 50));
  const sum = Math.max(0, fin(mm, 0)) + Math.max(0, fin(add, 0));
  return { mm: r2(Math.min(cap, sum)), over: r2(Math.max(0, sum - cap)) };
}
/** How a day's rain reads. */
export function rainWord(mm: number): string {
  const m = fin(mm, 0);
  return m <= 0 ? 'Dry' : m < 2.5 ? 'A light shower' : m < 10 ? 'Moderate rain' : m < 30 ? 'Heavy rain' : 'Very heavy rain';
}

/* ---------------------------------------------------------------- anemometer */

const BEAUFORT_TOP = [0.5, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
export const BEAUFORT_NAMES = /*#__PURE__*/ Object.freeze(['Calm', 'Light air', 'Light breeze', 'Gentle breeze', 'Moderate breeze', 'Fresh breeze', 'Strong breeze', 'Near gale', 'Gale', 'Strong gale', 'Storm', 'Violent storm', 'Hurricane force']);
/** The Beaufort force (0–12) for a wind speed in m/s. */
export function beaufort(ms: number): number {
  const v = Math.max(0, fin(ms, 0));
  let f = 0;
  while (f < BEAUFORT_TOP.length && v >= BEAUFORT_TOP[f]) f++;
  return f;
}
/** Turns a minute of three cups on 7 cm arms: the cups go round at about a third of the wind speed. */
export const cupRpm = (ms: number): number => Math.round(((Math.max(0, fin(ms, 0)) / 3) / (2 * Math.PI * 0.07)) * 60);
/** The spin's rate after `dtMs` on its way to `target` (the cups have inertia: about 0.9 s to get most of the way). */
export const spinToward = (rate: number, target: number, dtMs: number, tau = 900): number => r2(target + (fin(rate, 0) - target) * Math.exp(-Math.max(0, fin(dtMs, 0)) / tau));
/** A gust of `peak` m/s, `ms` into it: up at once, gone after `len` ms. */
export const gustAt = (ms: number, peak: number, len = 3000): number => (ms < 0 || ms >= len ? 0 : r2(peak * Math.pow(1 - ms / len, 1.6)));

/* ---------------------------------------------------------------- sundial */

/**
 * A horizontal sundial at latitude `lat`: the hour line of solar time `hour` (tan θ = sin φ · tan 15°·(h − 12)), and how
 * long the shadow is on the day of an equinox (0 at noon on the equator, 1 for a sun 10° up or lower). Night: `null`.
 */
export function sunShadow(hour: number, lat = 50): { angle: number; length: number } | null {
  const h = fin(hour, 12);
  const H = (h - 12) * 15;
  if (Math.abs(H) >= 90) return null;
  const phi = fclamp(lat, -66, 66) * RAD;
  let angle = Math.atan(Math.sin(Math.abs(phi)) * Math.tan(H * RAD)) / RAD;
  if (phi < 0) angle = -angle;
  const alt = Math.asin(Math.cos(phi) * Math.cos(H * RAD)) / RAD;
  const length = fclamp(Math.tan(10 * RAD) / Math.tan(Math.max(10, alt) * RAD), 0, 1);
  return { angle: r2(angle), length: r2(length) };
}
/** "14:30" for minutes after midnight. */
export const clockText = (minutes: number): string => {
  const m = mod(Math.round(fin(minutes, 0)), 1440);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/* ---------------------------------------------------------------- campfire */

/** The heat left after `dtMs` of burning, for a fire that burns one full load in `burnMin` minutes. */
export const heatAfter = (heat: number, dtMs: number, burnMin: number): number => Math.max(0, fin(heat, 0) - Math.max(0, fin(dtMs, 0)) / (Math.max(0.1, fin(burnMin, 10)) * 60000));
/** One more log: about a third of a full load. */
export const addLog = (heat: number): number => r2(Math.min(1, Math.max(0, fin(heat, 0)) + 0.34));
/** How the fire reads. */
export function fireWord(heat: number, lit: boolean, ember = 0): string {
  if (!lit) return ember > 0.05 ? 'Embers' : 'Out';
  const h = fin(heat, 0);
  return h < 0.25 ? 'Low' : h < 0.65 ? 'Steady' : 'Roaring';
}
/** Embers cool over about a minute after the fire is put out. */
export const emberAfter = (ember: number, dtMs: number): number => Math.max(0, fin(ember, 0) - Math.max(0, fin(dtMs, 0)) / 60000);

/* ---------------------------------------------------------------- star finder */

/** Twelve bright constellations by their centre (right ascension in hours, declination in degrees). */
export const SKY = /*#__PURE__*/ Object.freeze([
  { name: 'Andromeda', ra: 0.8, dec: 38 }, { name: 'Cassiopeia', ra: 1, dec: 60 }, { name: 'Taurus', ra: 4.7, dec: 15 },
  { name: 'Orion', ra: 5.6, dec: 5 }, { name: 'Gemini', ra: 7.1, dec: 22 }, { name: 'Leo', ra: 10.7, dec: 15 },
  { name: 'Ursa Major', ra: 11.3, dec: 55 }, { name: 'Boötes', ra: 14.7, dec: 31 }, { name: 'Scorpius', ra: 16.9, dec: -27 },
  { name: 'Lyra', ra: 18.8, dec: 36 }, { name: 'Cygnus', ra: 20.6, dec: 42 }, { name: 'Pegasus', ra: 22.7, dec: 20 },
]);
/** Day of the year (1–366) for a month (1–12) and day. */
export function dayOfYear(month: number, day: number): number {
  const m = fclamp(Math.round(fin(month, 1)), 1, 12), d = fclamp(Math.round(fin(day, 1)), 1, 31);
  const start = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return start[m - 1] + d;
}
/**
 * Local sidereal time in hours, close enough for a planisphere: it is about 0 h at local midnight near 21 September and
 * gains about 2 hours a month (3 min 56 s a day). `hour` is local time, 0–24.
 */
export const siderealHours = (doy: number, hour: number): number => r2(mod(fin(hour, 0) + (fin(doy, 264) - 264.4) * (24 / 365.2422), 24));
/** The constellations above 15° at latitude `lat` for sidereal time `lst`, highest first. */
export function upNow(lst: number, lat = 50): { name: string; alt: number }[] {
  const phi = fclamp(lat, -89, 89) * RAD;
  return SKY.map((c) => {
    const H = (fin(lst, 0) - c.ra) * 15 * RAD;
    const alt = Math.asin(Math.sin(phi) * Math.sin(c.dec * RAD) + Math.cos(phi) * Math.cos(c.dec * RAD) * Math.cos(H)) / RAD;
    return { name: c.name, alt: Math.round(alt) };
  }).filter((c) => c.alt > 15).sort((a, b) => b.alt - a.alt);
}

/* ---------------------------------------------------------------- trail map */

/** The stops of a trail from a list ("Car park, Bridge, Lake, Summit"): 2 to 9 names. */
export function parseStops(s: unknown): string[] {
  const list = String(s ?? '').split(/[,|]/).map((x) => x.trim()).filter(Boolean).slice(0, 9);
  return list.length >= 2 ? list : ['Start', 'Bridge', 'Lake', 'Summit'];
}
/** The trail itself: a winding line across a 320 × 140 map. */
export const TRAIL = /*#__PURE__*/ Object.freeze([[18, 118], [64, 104], [96, 70], [138, 92], [178, 112], [214, 78], [236, 40], [276, 52], [302, 24]] as const);
/** The point at `f` (0–1) of the way along the trail, by length. */
export function trailPoint(f: number, pts: readonly (readonly [number, number])[] = TRAIL): [number, number] {
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += seg[i - 1] = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = fclamp(f, 0, 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, left / seg[i]) : 0;
      return [r2(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t), r2(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t)];
    }
    left -= seg[i];
  }
  return [pts[0][0], pts[0][1]];
}
/** How far along the trail stop `i` of `n` stands (0–1). */
export const stopAt = (i: number, n: number): number => (n > 1 ? fclamp(i / (n - 1), 0, 1) : 0);

/* ---------------------------------------------------------------- lantern */

/** The lantern at `level` (0–100): the radius of its pool of light (px) and how bright the flame is (0–1). */
export function lanternLight(level: number): { radius: number; light: number } {
  const l = fclamp(level, 0, 100) / 100;
  return { radius: Math.round(l <= 0 ? 0 : 24 + 96 * Math.sqrt(l)), light: r2(l) };
}
/** The level after a key: arrows ±5, Page Up / Down ±20, Home 0, End 100; `null` for any other key. */
export function levelKey(level: number, key: string, step = 5): number | null {
  const l = fclamp(level, 0, 100);
  const d = key === 'ArrowUp' || key === 'ArrowRight' ? step : key === 'ArrowDown' || key === 'ArrowLeft' ? -step : key === 'PageUp' ? 20 : key === 'PageDown' ? -20 : null;
  if (key === 'Home') return 0;
  if (key === 'End') return 100;
  return d === null ? null : fclamp(l + d, 0, 100);
}

/* ---------------------------------------------------------------- kite */

/** How high a kite flies (m) on `line` metres in a wind of `wind` m/s: no lift below 2 m/s, up to 60° in a good wind. */
export function kiteHeight(line: number, wind: number): number {
  const w = Math.max(0, fin(wind, 0));
  if (w < 2) return 0;
  const deg = Math.min(60, 20 + (w - 2) * 5);
  return Math.round(Math.max(0, fin(line, 0)) * Math.sin(deg * RAD));
}
/** Metres per repeat while a reel button is held: it speeds up from 1 to 5. */
export const reelStep = (repeats: number): number => Math.min(5, 1 + Math.floor(Math.max(0, fin(repeats, 0)) / 4));

/* ---------------------------------------------------------------- binoculars */

/** The blur (px) when the focus ring stands at `focus` m and the subject is at `target` m (by dioptres, as a lens does). */
export function blurFor(focus: number, target: number): number {
  const f = Math.max(1, fin(focus, 1)), t = Math.max(1, fin(target, 1));
  return r2(Math.min(12, Math.abs(1 / f - 1 / t) * 60));
}
/** In focus: under half a pixel of blur. */
export const isSharp = (focus: number, target: number): boolean => blurFor(focus, target) < 0.5;
/** The focus ring's scale: 2 m to infinity on a log scale, as a position 0–1 and back. */
export const focusOf = (pos: number): number => Math.round(Math.min(500, 2 * Math.pow(250, fclamp(pos, 0, 1))));
export const posOf = (focus: number): number => r2(Math.log(fclamp(focus, 2, 500) / 2) / Math.log(250));

/* ---------------------------------------------------------------- firefly jar */

/** Where firefly `i` sits in the jar, as percentages: always the same place for the same `i`, never moving at rest. */
export function fireflySpot(i: number): [number, number] {
  const a = mod(Math.sin((i + 1) * 12.9898) * 43758.5453, 1);
  const b = mod(Math.sin((i + 1) * 78.233) * 12345.6789, 1);
  return [Math.round(18 + a * 64), Math.round(30 + b * 54)];
}
/** Firefly `i` glows at its own point of the page breath: a fraction of the period, so they never all glow at once. */
export const fireflyPhase = (i: number): number => r2(mod(i * 0.618034, 1));

/* ---------------------------------------------------------------- DOM helpers */

/** Elements and text (no HTML parsing). */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
/** A fixed SVG drawing (markup written in this file, never user text). */
export function svgOf(markup: string, cls: string, box: string): SVGSVGElement {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${markup}</svg>`;
  return t.content.firstElementChild as SVGSVGElement;
}
/** A visually hidden live region. */
export function liveNote(): HTMLOutputElement {
  const o = el('output', 'usa-field-sr');
  o.setAttribute('aria-live', 'polite');
  return o;
}

type FieldHost = PressFeelHost & RestFeelHost & HTMLElement;

/** The 18.1 press on every part that matches `sel` (and is not disabled). Sliders pass `keys: []`. */
export function fieldPress(host: FieldHost, sel: string, opts: { sink?: number; keys?: readonly string[] } = {}): void {
  pressFeel(host, (e) => {
    const t = (e.target as Element | null)?.closest?.(sel) as HTMLElement | null;
    return t && host.contains(t) && !(t as HTMLButtonElement).disabled && t.getAttribute('aria-disabled') !== 'true' ? t : null;
  }, opts);
}
/** The 18.3 rest in light (family `glow`) for a part that gives off light while `live()` says so. Returns the re-read. */
export const fieldGlow = (host: FieldHost, part: HTMLElement, live: () => boolean): (() => void) => restFeel(host, part, 'glow', live, { offscreen: true });

export interface FieldFollow { to(target: number): void; set(x: number): void; readonly x: number }
/**
 * A value that follows its target on `spring.alive` on the shared frame scheduler, calling `apply(x)` each frame. Under
 * reduced motion (and without frames) it is set at once. `wrap` (e.g. 360) turns the shortest way round.
 */
export function fieldFollow(host: FieldHost, apply: (x: number) => void, x0: number, wrap = 0): FieldFollow {
  let x = x0, v = 0, target = x0, id = 0, last = 0;
  const stop = () => {
    if (id) caf(id);
    id = 0;
  };
  const frame = (t: number) => {
    id = 0;
    const dt = last ? Math.min(64, t - last) : 16;
    last = t;
    [x, v] = springStep(x, v, target, dt);
    if (springSettled(x, v, target, wrap ? 0.05 : 0.002 * Math.max(1, Math.abs(target)))) {
      x = target;
      v = 0;
      last = 0;
      apply(x);
      return;
    }
    apply(x);
    id = raf(frame, host);
  };
  host.onCleanup(stop);
  apply(x);
  return {
    get x() {
      return x;
    },
    set(n: number) {
      stop();
      x = target = n;
      v = 0;
      last = 0;
      apply(x);
    },
    to(n: number) {
      target = wrap ? x + turnDelta(x, n) : n;
      if (host.reduced || typeof requestAnimationFrame === 'undefined') return this.set(wrap ? mod(target, wrap) : target);
      if (!id) {
        last = 0;
        id = raf(frame, host);
      }
    },
  };
}

/** Pointer drag on `area`: `fn(x, y, phase)` with coordinates relative to its box. Captures the pointer. */
export function fieldDrag(host: FieldHost, area: HTMLElement, fn: (x: number, y: number, phase: 'start' | 'move' | 'end', rect: DOMRect) => void, enabled: () => boolean = () => true): void {
  let id: number | null = null;
  const at = (e: PointerEvent, phase: 'start' | 'move' | 'end') => {
    const r = area.getBoundingClientRect();
    fn(e.clientX - r.left, e.clientY - r.top, phase, r);
  };
  host.listen(area, 'pointerdown', (e: PointerEvent) => {
    if (!enabled() || (e.button ?? 0) !== 0) return;
    id = e.pointerId ?? 1;
    try {
      area.setPointerCapture?.(id);
    } catch {
      /* not capturable (synthetic event) */
    }
    e.preventDefault?.();
    at(e, 'start');
  });
  host.listen(area, 'pointermove', (e: PointerEvent) => {
    if (id !== null && (e.pointerId ?? 1) === id) at(e, 'move');
  });
  const end = (e: PointerEvent) => {
    if (id === null || (e.pointerId ?? 1) !== id) return;
    id = null;
    at(e, 'end');
  };
  host.listen(area, 'pointerup', end);
  host.listen(area, 'pointercancel', end);
}

/** While `btn` is held (pointer, Space or Enter), `fn(repeats)` runs at once, then again every `every` ms after `first`. */
export function fieldHold(host: FieldHost, btn: HTMLElement, fn: (repeats: number) => void, first = 400, every = 120): void {
  let t = 0, n = 0, by = '', keyed = false;
  const stop = () => {
    clearTimeout(t);
    t = 0;
    by = '';
  };
  const go = (src: string) => {
    if ((btn as HTMLButtonElement).disabled || by) return;
    by = src;
    n = 0;
    fn(n++);
    const again = () => {
      fn(n++);
      t = window.setTimeout(again, every);
    };
    t = window.setTimeout(again, first);
  };
  host.listen(btn, 'pointerdown', (e: PointerEvent) => (e.button ?? 0) === 0 && go('p'));
  host.listen(btn, 'pointerup', () => by === 'p' && stop());
  host.listen(btn, 'pointerleave', () => by === 'p' && stop());
  host.listen(btn, 'pointercancel', () => by === 'p' && stop());
  host.listen(btn, 'keydown', (e: KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      go('k');
    }
  });
  host.listen(btn, 'keyup', (e: KeyboardEvent) => {
    if ((e.key !== ' ' && e.key !== 'Enter') || by !== 'k') return;
    stop();
    // a button fires its own click (detail 0) right after Space comes up: that click belongs to this key press
    keyed = true;
    setTimeout(() => (keyed = false), 0);
  });
  host.listen(btn, 'blur', stop);
  // a click with no pointer and no key behind it (a screen reader, a script): one step
  host.listen(btn, 'click', (e: MouseEvent) => e.detail === 0 && !by && !keyed && !(btn as HTMLButtonElement).disabled && fn(0));
  host.onCleanup(stop);
}

/** Slider keys for a value between `min` and `max`: arrows ± `step`, Page Up / Down ± `page`, Home, End. */
export function sliderKey(value: number, key: string, min: number, max: number, step: number, page: number): number | null {
  const d = key === 'ArrowUp' || key === 'ArrowRight' ? step : key === 'ArrowDown' || key === 'ArrowLeft' ? -step : key === 'PageUp' ? page : key === 'PageDown' ? -page : null;
  if (key === 'Home') return min;
  if (key === 'End') return max;
  return d === null ? null : fclamp(value + d, min, max);
}

/** The ARIA of a slider part. */
export function ariaSlider(part: HTMLElement, label: string, value: number, min: number, max: number, text: string): void {
  part.setAttribute('role', 'slider');
  part.setAttribute('aria-label', label);
  part.setAttribute('aria-valuemin', String(min));
  part.setAttribute('aria-valuemax', String(max));
  part.setAttribute('aria-valuenow', String(value));
  part.setAttribute('aria-valuetext', text);
}
