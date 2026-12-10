/**
 * 17.34 helpers shared by the quiet-room widgets (candle, lava-lamp, breath-guide, heart-monitor, houseplant,
 * wind-chime, lighthouse, tea-cup, pendulum-clock, aquarium, moon-phase, pinwheel). Pure functions, so they are easy to
 * test, plus two small DOM helpers (`qSvg`, `linkQuietBreath`): the link to the page breath (`motionary/runtime/breath`, 17.33) that lets every
 * idle loop here follow the 18.0 rhythm. Original Motionary designs; nothing is taken from another library or site.
 * Docs: docs/quiet-room-17-34.md, demo showcase/quiet-room.html.
 */
import { registry } from '../../runtime/registry';
import { motionEra } from '../core/era';
import { parseNote, noteFreq } from './bench-kit-31';

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const mod = (n: number, m: number): number => ((n % m) + m) % m;
const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- the page breath */

/*
 * The breath maths of `motionary/runtime/breath` (17.33), repeated here because components may only import the core
 * (docs/architecture.md): one breath of 5.5 s, 40 % in. test/quiet-room-17-34.test.ts checks that both give the same
 * numbers, so a change to the runtime fails the test until this copy follows.
 */
export const QUIET_BREATH = /*#__PURE__*/ Object.freeze({ period: 5500, inhale: 0.4, restDepth: 0.5 });
/** The breath curve at phase `p` (0–1), as `breathCurve` of the runtime. */
export function quietBreathCurve(p: number, inhale: number = QUIET_BREATH.inhale): number {
  const q = mod(fin(p, 0), 1);
  const i = clamp(fin(inhale, QUIET_BREATH.inhale), 0.2, 0.6);
  if (q < i) return (1 - Math.cos((Math.PI * q) / i)) / 2;
  return (1 + Math.cos(Math.PI * Math.pow((q - i) / (1 - i), 0.75))) / 2;
}
/** Phase (0 ≤ p < 1) at `ms` on a clock that started at phase 0, as `breathPhase` of the runtime. */
export const quietBreathPhase = (ms: number, period: number = QUIET_BREATH.period): number => {
  const T = Math.max(1, fin(period, QUIET_BREATH.period));
  return mod(fin(ms, 0), T) / T;
};
/** Negative delay that lines a CSS loop up with the breath, as `alignDelay` of the runtime. */
export const quietAlignDelay = (nowMs: number, period: number = QUIET_BREATH.period, multiple = 1): number => {
  const len = Math.max(1, fin(period, QUIET_BREATH.period) * (fin(multiple, 1) > 0 ? fin(multiple, 1) : 1));
  const d = -mod(fin(nowMs, 0), len);
  return d === 0 ? 0 : d;
};

/**
 * Where an idle loop takes its rhythm from:
 * - `shared`: the page breath that `motionary/runtime/breath` runs (`use(breath)`), so every loop is in step with it;
 * - `era`: a page marked `<html data-mo-era="18">` without the runtime: the same 5.5 s breath on the same clock, so it
 *   lines up with the shared one the moment that starts;
 * - `own`: the 17 default: each widget keeps its own lap;
 * - `still`: reduced motion: nothing loops.
 */
export type QuietBreath = 'shared' | 'era' | 'own' | 'still';

interface PageBreath {
  align(el: Element | null | undefined, multiple?: number): void;
  sample(): { value: number; depth: number };
  readonly sync: boolean;
}

/** The page breath if `motionary/runtime/breath` runs one and lets components follow it (`sync` not false). */
export function pageBreath(): PageBreath | null {
  const b = registry().slots.breath as PageBreath | undefined;
  return b && typeof b.align === 'function' && b.sync !== false ? b : null;
}

/** The rhythm for a widget: `pref` is its `breath` attribute (`auto` (default), `page` or `own`). */
export function quietBreathMode(pref: unknown, reduced: boolean, era: '17' | '18' = '17', shared = false): QuietBreath {
  if (reduced) return 'still';
  const p = String(pref ?? '').trim();
  if (p === 'own') return 'own';
  if (shared) return 'shared';
  return p === 'page' || era === '18' ? 'era' : 'own';
}

/** The page's breath depth from `<html data-mo-breath>`: 1 awake, 0.5 resting, 0 asleep or still. */
export const breathDepthOf = (state: unknown): number => (state === 'rest' ? QUIET_BREATH.restDepth : state === 'sleep' || state === 'still' ? 0 : 1);

/**
 * The breath at `nowMs` for a widget whose own lap is `lapMs`: `value` 0 (empty) → 1 (full) and `depth` 0–1.
 * `own` is a plain sine at the widget's lap; `era` and `shared` are the page breath (`shared` reads the live one).
 */
export function quietBreathAt(mode: QuietBreath, nowMs: number, lapMs: number, pageState?: unknown): { value: number; depth: number } {
  if (mode === 'still') return { value: 0.5, depth: 0 };
  if (mode === 'own') return { value: r2((1 - Math.cos((TAU * fin(nowMs, 0)) / Math.max(1, fin(lapMs, 4000)))) / 2), depth: 1 };
  if (mode === 'shared') {
    const b = pageBreath();
    if (b) {
      const s = b.sample();
      return { value: s.value, depth: s.depth };
    }
  }
  return { value: quietBreathCurve(quietBreathPhase(nowMs, QUIET_BREATH.period)), depth: breathDepthOf(pageState) };
}

interface QuietHost {
  readonly reduced: boolean;
  str(name: string, fallback?: string): string;
  onCleanup(fn: () => void): void;
}

/**
 * Links a widget's loop element to its rhythm: sets `--mo-breath-period` and `--mo-breath-delay` on `el` (a CSS loop
 * reads `animation: x var(--mo-breath-period) var(--mo-breath-delay) infinite`) and `data-breath` on it. Watches
 * `<html data-mo-era>` and `<html data-mo-breath>`, so a page switched to 18 (or back), or a page breath that starts
 * later, moves the loop with it. Returns the current mode and a
 * sampler for script loops.
 */
export function linkQuietBreath(host: QuietHost, el: HTMLElement, lapMs: number, multiple = 1): { mode: () => QuietBreath; sample: () => { value: number; depth: number } } {
  const html = typeof document !== 'undefined' ? document.documentElement : null;
  let mode: QuietBreath = 'own';
  const apply = () => {
    const b = pageBreath();
    mode = quietBreathMode(host.str('breath', 'auto'), host.reduced, motionEra(html), !!b);
    el.dataset.breath = mode;
    const st = el.style;
    if (mode === 'shared' && b) b.align(el, multiple);
    else if (mode === 'era') {
      st.setProperty('--mo-breath-period', `${Math.round(QUIET_BREATH.period * multiple)}ms`);
      st.setProperty('--mo-breath-delay', `${Math.round(quietAlignDelay(performance.now(), QUIET_BREATH.period, multiple))}ms`);
    } else {
      st.setProperty('--mo-breath-period', `${Math.round(lapMs * multiple)}ms`);
      st.setProperty('--mo-breath-delay', '0ms');
    }
  };
  apply();
  if (html && typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(apply);
    mo.observe(html, { attributes: true, attributeFilter: ['data-mo-era', 'data-mo-breath'] });
    host.onCleanup(() => mo.disconnect());
  }
  return {
    mode: () => mode,
    sample: () => quietBreathAt(mode, performance.now(), lapMs, html?.getAttribute('data-mo-breath')),
  };
}

/** An SVG element with attributes (numbers are written as text). */
export function qSvg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

/** A small seeded random source (mulberry32): the same seed gives the same numbers, 0 ≤ n < 1. */
export function quietSeeded(seed: number): () => number {
  let a = (Math.floor(fin(seed, 1)) | 0) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- candle */

/** Wax left (0–1) after burning `ms` from `height`, when a whole candle burns in `burnMinutes`. */
export const waxAfter = (height: number, ms: number, burnMinutes: number): number =>
  Math.max(0, clamp(fin(height, 1), 0, 1) - Math.max(0, fin(ms, 0)) / (Math.max(0.1, fin(burnMinutes, 60)) * 60000));

/** How far a flame leans (degrees, −24…24) from a draft moving at `vx` px/ms: away from the air's direction. */
export const flameLean = (vx: number): number => r2(clamp(-fin(vx, 0) * 12, -24, 24));

/* ---------------------------------------------------------------- lava lamp */

export interface LavaBlob {
  /** Across the glass (0–1), down the glass (0 top, 1 bottom), size (fraction of the glass width), heat (0–1). */
  x: number;
  y: number;
  r: number;
  heat: number;
  vy: number;
}

/** `count` blobs (1–8) pooled cold at the bottom, sized and placed by `seed`. */
export function lavaInit(count: number, seed = 7): LavaBlob[] {
  const n = clamp(Math.round(fin(count, 5)), 1, 8);
  const rnd = quietSeeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const r = r2(0.1 + rnd() * 0.08);
    return { x: r2(0.25 + ((i + 0.5) / n) * 0.5 + (rnd() - 0.5) * 0.1), y: r2(1 - r * 0.8), r, heat: r2(rnd() * 0.2), vy: 0 };
  });
}

/**
 * One step of `dtMs` for the blobs (a new array). The lamp heats the bottom (`power` 0–1, 0 = off) and the top cools;
 * warm wax is lighter and rises, cool wax sinks, water drag keeps it slow. Big blobs warm and cool more slowly.
 */
export function lavaStep(blobs: LavaBlob[], dtMs: number, power: number): LavaBlob[] {
  const dt = clamp(fin(dtMs, 16), 0, 100) / 1000;
  const p = clamp(fin(power, 1), 0, 1);
  return blobs.map((b) => {
    const mass = 1 + b.r * 6;
    let heat = b.heat;
    if (b.y > 0.82) heat += (p * 0.5 * dt) / mass;
    if (b.y < 0.25) heat -= (0.45 * dt) / mass;
    heat -= (0.04 * dt) / mass;
    heat = clamp(heat, 0, 1);
    const lift = (heat - 0.5) * 0.7;
    let vy = (b.vy - lift * dt) * Math.pow(0.35, dt);
    let y = b.y + vy * dt;
    const lo = b.r * 0.8, hi = 1 - b.r * 0.8;
    if (y < lo) (y = lo), (vy = Math.abs(vy) * 0.2);
    if (y > hi) (y = hi), (vy = -Math.abs(vy) * 0.2);
    return { ...b, heat, vy, y };
  });
}

/* ---------------------------------------------------------------- breath guide */

export type GuidePhase = 'in' | 'hold' | 'out' | 'rest' | 'done';
const GUIDES: Record<string, number[]> = { box: [4, 4, 4, 4], '478': [4, 7, 8, 0], calm: [5.5, 0, 5.5, 0], sigh: [3, 1, 6, 0] };

/**
 * A pattern as `[in, hold, out, rest]` seconds: a name (`box` 4-4-4-4, `478` 4-7-8, `calm` 5.5-5.5, `sigh` 3-1-6) or up
 * to four numbers. Breathing in and out take 1–20 s, holds 0–20 s; anything else gives `box`.
 */
export function parseBreathPattern(text: unknown): number[] {
  const t = String(text ?? '').trim().toLowerCase();
  if (GUIDES[t]) return GUIDES[t].slice();
  const n = t.split(/[\s,/-]+/).filter(Boolean).map(Number);
  if (n.length < 2 || n.some((v) => !Number.isFinite(v))) return GUIDES.box.slice();
  const [a, b, c = a, d = 0] = n.length === 2 ? [n[0], 0, n[1], 0] : n;
  return [clamp(a, 1, 20), clamp(b, 0, 20), clamp(c, 1, 20), clamp(d, 0, 20)].map(r2);
}

/**
 * Where a guided breath is `ms` after it started: the round (from 1), the phase, whole seconds left in it, how far
 * through it (0–1) and the size of the circle (0 empty → 1 full; a soft sine on the way in and out).
 */
export function guideAt(ms: number, pattern: number[], rounds = 4): { round: number; phase: GuidePhase; left: number; progress: number; size: number } {
  const p = pattern.length === 4 ? pattern : GUIDES.box;
  const cycle = p.reduce((s, v) => s + v, 0) * 1000;
  const total = cycle * Math.max(1, Math.round(fin(rounds, 4)));
  const t = Math.max(0, fin(ms, 0));
  if (t >= total) return { round: Math.max(1, Math.round(fin(rounds, 4))), phase: 'done', left: 0, progress: 1, size: 0 };
  const round = Math.floor(t / cycle) + 1;
  let at = t % cycle;
  const names: GuidePhase[] = ['in', 'hold', 'out', 'rest'];
  for (let i = 0; i < 4; i++) {
    const len = p[i] * 1000;
    if (!len) continue;
    if (at < len) {
      const progress = at / len;
      const ease = (1 - Math.cos(Math.PI * progress)) / 2;
      const size = i === 0 ? ease : i === 1 ? 1 : i === 2 ? 1 - ease : 0;
      return { round, phase: names[i], left: Math.ceil((len - at) / 1000), progress: r2(progress), size: r2(size) };
    }
    at -= len;
  }
  return { round, phase: 'rest', left: 0, progress: 1, size: 0 };
}

/* ---------------------------------------------------------------- heart monitor */

/** The height of a heartbeat trace at `phase` (0–1 through one beat): P wave, the QRS spike and the T wave. */
export function ecgAt(phase: number): number {
  const p = mod(fin(phase, 0), 1);
  const g = (c: number, a: number, w: number) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
  return r2(g(0.12, 0.12, 0.025) + g(0.22, -0.12, 0.008) + g(0.25, 1, 0.011) + g(0.28, -0.25, 0.01) + g(0.46, 0.3, 0.04));
}

/** ms between beats at `bpm` (20–250). */
export const beatMs = (bpm: number): number => Math.round(60000 / clamp(fin(bpm, 72), 20, 250));

/** `'low'`, `'high'` or `null` for a rate against its alarm limits. */
export const heartAlarm = (bpm: number, low = 50, high = 120): 'low' | 'high' | null => (bpm < low ? 'low' : bpm > high ? 'high' : null);

/* ---------------------------------------------------------------- houseplant */

/**
 * Soil moisture (0–1) after `ms`: a full pot dries in `dryHours` (sped up `speed` times), and soil wetter than 1 (a pot
 * that was overwatered) drains back to 1 four times as fast.
 */
export function soilAfter(moisture: number, ms: number, dryHours = 72, speed = 1): number {
  let m = clamp(fin(moisture, 0.7), 0, 1.4);
  let hours = (Math.max(0, fin(ms, 0)) * Math.max(0, fin(speed, 1))) / 3600000;
  const rate = 1 / Math.max(0.01, fin(dryHours, 72));
  if (m > 1) {
    const drain = Math.min(hours, (m - 1) / (rate * 4));
    m -= drain * rate * 4;
    hours -= drain;
  }
  return Math.round(Math.max(0, m - hours * rate) * 1e6) / 1e6;
}

/** A word for the soil: dry, thirsty, moist, wet or soggy. */
export const soilWord = (m: number): 'dry' | 'thirsty' | 'moist' | 'wet' | 'soggy' => (m > 1 ? 'soggy' : m >= 0.8 ? 'wet' : m >= 0.35 ? 'moist' : m >= 0.12 ? 'thirsty' : 'dry');

/** How far the leaves hang (0 upright → 1 limp): they start to droop below 0.35 and go limp when dry. */
export const leafDroop = (m: number): number => r2(clamp((0.35 - fin(m, 0.7)) / 0.3, 0, 1));

/* ---------------------------------------------------------------- wind chime */

/** Tube notes as `{ name, freq }` (a pentatonic C major by default), 3–8 tubes. */
export function parseChimes(text: unknown): { name: string; freq: number }[] {
  const names = String(text ?? '').split(/[\s,|]+/).filter(Boolean).filter((n) => parseNote(n, -1) >= 0).slice(0, 8);
  const list = names.length >= 3 ? names : ['C5', 'D5', 'E5', 'G5', 'A5'];
  return list.map((n) => ({ name: n, freq: noteFreq(parseNote(n)) }));
}

/** One step of a swinging tube: a damped pendulum (`angle` in degrees, `vel` in degrees/s) pushed by `push` deg/s². */
export function chimeStep(s: { angle: number; vel: number }, dtMs: number, push = 0): { angle: number; vel: number } {
  const dt = clamp(fin(dtMs, 16), 0, 50) / 1000;
  const acc = -38 * s.angle - 1.6 * s.vel + fin(push, 0);
  const vel = s.vel + acc * dt;
  const angle = clamp(s.angle + vel * dt, -40, 40);
  return { angle: r2(angle) || 0, vel: r2(vel) || 0 };
}

/** The tubes a stroke from `x0` to `x1` crossed (their centres `xs`), in the order it met them. */
export function crossedTubes(x0: number, x1: number, xs: number[]): number[] {
  const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
  const hit = xs.map((x, i) => [x, i]).filter(([x]) => x > lo && x <= hi).map(([, i]) => i);
  return x1 < x0 ? hit.reverse() : hit;
}

/* ---------------------------------------------------------------- lighthouse */

export interface LightChar {
  /** The kind: F fixed, Fl flashing, LFl long-flashing, Oc occulting, Iso isophase, Q quick, VQ very quick. */
  kind: 'F' | 'Fl' | 'LFl' | 'Oc' | 'Iso' | 'Q' | 'VQ';
  /** Flashes (or eclipses) in a group. */
  group: number;
  /** Colour letters, e.g. `W` or `WR`. */
  color: string;
  /** ms for one full period. */
  period: number;
  /** Light and dark in turn, starting with light, ms; they add up to `period`. */
  steps: number[];
  /** The code, tidied: `Fl(2) W 10s`. */
  code: string;
}

/**
 * A light's characteristic from a chart code like `Fl(2) W 10s`, `Oc 6s`, `Iso G 4s`, `LFl 10s`, `Q R` or `F`
 * (kinds F, Fl, LFl, Oc, Iso, Q, VQ; a group of 1–6; colours W R G Y; a period of 1–60 s). Anything else is `Fl W 5s`.
 */
export function parseLight(text: unknown): LightChar {
  const m = /^\s*(F|Fl|LFl|Oc|Iso|Q|VQ)\s*(?:\((\d)\))?\s*([WRGY]{0,3})\s*(\d+(?:\.\d+)?)?\s*s?\s*$/i.exec(String(text ?? ''));
  const kinds: Record<string, LightChar['kind']> = { f: 'F', fl: 'Fl', lfl: 'LFl', oc: 'Oc', iso: 'Iso', q: 'Q', vq: 'VQ' };
  if (!m) return parseLight('Fl W 5s');
  const kind = kinds[m[1].toLowerCase()];
  const group = kind === 'Fl' || kind === 'Oc' ? clamp(Number(m[2] || 1), 1, 6) : 1;
  const color = (m[3] || 'W').toUpperCase();
  const fixed: Record<string, number> = { F: 1, Q: 1, VQ: 0.5 };
  const sec = fixed[kind] ?? clamp(Number(m[4] || (kind === 'Iso' ? 4 : kind === 'LFl' ? 10 : 5)), 1, 60);
  const P = sec * 1000;
  let steps: number[];
  if (kind === 'F') steps = [P, 0];
  else if (kind === 'Q' || kind === 'VQ') steps = [P * 0.4, P * 0.6];
  else if (kind === 'Iso') steps = [P / 2, P / 2];
  else if (kind === 'LFl') {
    const on = Math.min(2000, P / 3);
    steps = [on, P - on];
  } else {
    // Fl(n): a group of short flashes and a longer dark gap; Oc(n): mostly light, broken by a group of short eclipses
    const f = Math.min(1000, P / (3 * group));
    const run = Array.from({ length: 2 * group - 1 }, () => f);
    steps = kind === 'Fl' ? [...run, P - f * (2 * group - 1)] : [P - f * (2 * group - 1), ...run];
  }
  steps = steps.map((v) => Math.round(v));
  const code = `${kind}${group > 1 ? `(${group})` : ''} ${color}${kind === 'F' || kind === 'Q' || kind === 'VQ' ? '' : ` ${sec}s`}`;
  return { kind, group, color, period: P, steps, code };
}

/** Whether the light shows at `ms` into its cycle. */
export function lightOn(ms: number, light: LightChar): boolean {
  let at = mod(fin(ms, 0), light.period);
  for (let i = 0; i < light.steps.length; i++) {
    if (at < light.steps[i]) return i % 2 === 0;
    at -= light.steps[i];
  }
  return false;
}

/** The characteristic in words: `Group flashing (2), white, every 10 seconds`. */
export function lightWords(light: LightChar): string {
  const colours: Record<string, string> = { W: 'white', R: 'red', G: 'green', Y: 'yellow' };
  const col = light.color.split('').map((c) => colours[c] || c).join(' and ');
  const kinds: Record<string, string> = { F: 'Fixed', Fl: light.group > 1 ? `Group flashing (${light.group})` : 'Flashing', LFl: 'Long flashing', Oc: light.group > 1 ? `Group occulting (${light.group})` : 'Occulting', Iso: 'Isophase', Q: 'Quick flashing', VQ: 'Very quick flashing' };
  const every = light.kind === 'F' || light.kind === 'Q' || light.kind === 'VQ' ? '' : `, every ${light.period / 1000} seconds`;
  return `${kinds[light.kind]}, ${col}${every}`;
}

/* ---------------------------------------------------------------- tea cup */

export interface TeaKind {
  name: string;
  /** Water temperature (°C) and steeping time (s) for it, and the colour of a full steep. */
  temp: number;
  steep: number;
  color: string;
}

/** The teas a cup knows: water temperature and steeping time from common brewing guides. */
export const TEAS: Record<string, TeaKind> = /*#__PURE__*/ Object.freeze({
  green: { name: 'Green', temp: 80, steep: 120, color: '#a9b545' },
  white: { name: 'White', temp: 85, steep: 240, color: '#e0c47c' },
  oolong: { name: 'Oolong', temp: 90, steep: 180, color: '#b8792d' },
  black: { name: 'Black', temp: 95, steep: 240, color: '#7c3812' },
  herbal: { name: 'Herbal', temp: 100, steep: 300, color: '#c0502a' },
});

/** The temperature of a cup `minutes` after it was `t0` °C in a `room` °C room (Newton's cooling, `k` per minute). */
export const teaTemp = (t0: number, room: number, minutes: number, k = 0.038): number =>
  r2(fin(room, 21) + (fin(t0, 90) - fin(room, 21)) * Math.exp(-Math.max(0, fin(k, 0.038)) * Math.max(0, fin(minutes, 0))));

/** How much steam (0–1) a cup at `temp` °C gives off: none below 45 °C, full at 85 °C. */
export const steamLevel = (temp: number): number => r2(clamp((fin(temp, 20) - 45) / 40, 0, 1));

/** How far a cup has steeped (0 clear → 1 full colour) `s` seconds into a `steep`-second brew; about 0.95 at time. */
export const steepShade = (s: number, steep: number): number => r2(1 - Math.exp((-3 * Math.max(0, fin(s, 0))) / Math.max(1, fin(steep, 180))));

/** A word for drinking it: `scalding` (above 70 °C), `hot`, `just right` (50–60 °C), `warm` or `cold` (below 35 °C). */
export const sipWord = (temp: number): 'scalding' | 'hot' | 'just right' | 'warm' | 'cold' => (temp > 70 ? 'scalding' : temp > 60 ? 'hot' : temp >= 50 ? 'just right' : temp >= 35 ? 'warm' : 'cold');

/* ---------------------------------------------------------------- pendulum clock */

/** ms into the day for `HH:MM[:SS]`, or null. */
export const parseClockTime = (text: unknown): number | null => {
  const m = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*$/.exec(String(text ?? ''));
  if (!m || +m[1] > 23 || +m[2] > 59 || +(m[3] || 0) > 59) return null;
  return ((+m[1] * 60 + +m[2]) * 60 + +(m[3] || 0)) * 1000;
};

/** Hand angles in degrees from 12 o'clock for a time of day. */
export function clockAngles(h: number, m: number, s: number): { hour: number; minute: number; second: number } {
  const hh = mod(fin(h, 0), 12), mm = mod(fin(m, 0), 60), ss = mod(fin(s, 0), 60);
  return { hour: r2((hh + mm / 60) * 30), minute: r2((mm + ss / 60) * 6), second: r2(Math.floor(ss) * 6) };
}

/** How many times a clock strikes at h:m: the hour on the hour, once at half past, otherwise not at all. */
export const strikeCount = (h: number, m: number): number => (m === 0 ? mod(fin(h, 0), 12) || 12 : m === 30 ? 1 : 0);

/** The pendulum's angle (degrees) `ms` into a run: one swing a second, `amp` degrees each side. */
export const pendulumAngle = (ms: number, amp = 6): number => r2(fin(amp, 6) * Math.sin((Math.PI * fin(ms, 0)) / 1000)) + 0;

/* ---------------------------------------------------------------- aquarium */

export interface Fish {
  /** Position in the tank (0–1 each way), velocity per second, and the wander heading in radians. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  wander: number;
}

/**
 * One step of `dtMs` for a fish (a new object): it wanders, steers to `food` when there is some, darts from `scare`
 * within a third of the tank, keeps off the glass and holds a cruising speed. `rnd` gives the wander.
 */
export function fishStep(f: Fish, dtMs: number, rnd: () => number, food?: { x: number; y: number } | null, scare?: { x: number; y: number } | null): Fish {
  const dt = clamp(fin(dtMs, 16), 0, 60) / 1000;
  let wander = f.wander + (rnd() - 0.5) * 3 * dt;
  let ax = Math.cos(wander) * 0.06, ay = Math.sin(wander) * 0.03;
  let max = 0.12;
  if (food) {
    const dx = food.x - f.x, dy = food.y - f.y, d = Math.hypot(dx, dy) || 1;
    ax += (dx / d) * 0.4;
    ay += (dy / d) * 0.4;
    max = 0.22;
  }
  if (scare) {
    const dx = f.x - scare.x, dy = f.y - scare.y, d = Math.hypot(dx, dy) || 0.001;
    if (d < 0.33) {
      ax += (dx / d) * 2.4 * (1 - d / 0.33);
      ay += (dy / d) * 2.4 * (1 - d / 0.33);
      max = 0.6;
    }
  }
  const edge = 0.1;
  if (f.x < edge) ax += (edge - f.x) * 6;
  if (f.x > 1 - edge) ax -= (f.x - 1 + edge) * 6;
  if (f.y < edge) ay += (edge - f.y) * 6;
  if (f.y > 1 - edge * 1.6) ay -= (f.y - 1 + edge * 1.6) * 6;
  let vx = f.vx + ax * dt, vy = f.vy + ay * dt;
  const sp = Math.hypot(vx, vy);
  if (sp > max) (vx *= max / sp), (vy *= max / sp);
  if (sp < 0.03) {
    // nearly still: set off at a slow cruise the way it is being steered (or along its heading)
    const a = Math.hypot(ax, ay);
    vx = a ? (ax / a) * 0.03 : Math.cos(wander) * 0.03;
    vy = a ? (ay / a) * 0.03 : Math.sin(wander) * 0.03;
  }
  wander = Math.atan2(Math.sin(wander), Math.cos(wander));
  return { x: clamp(f.x + vx * dt, 0.02, 0.98), y: clamp(f.y + vy * dt, 0.04, 0.9), vx, vy, wander };
}

/* ---------------------------------------------------------------- moon phase */

/** Days in a synodic month (new moon to new moon). */
export const SYNODIC = 29.530588853;
/** A new moon: 2000-01-06 18:14 UTC. */
const NEW_MOON_2000 = /*#__PURE__*/ Date.UTC(2000, 0, 6, 18, 14);
const DAY = 86400000;

/** The moon's age in days (0 new → ~14.8 full → ~29.5) at a time (ms or a Date). */
export const moonAge = (t: number | Date): number => r2(mod((+t - NEW_MOON_2000) / DAY, SYNODIC));

/** How much of the disc is lit (0–1) at an age in days. */
export const moonLit = (age: number): number => r2((1 - Math.cos((TAU * fin(age, 0)) / SYNODIC)) / 2);

const MOON_NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];

/** The phase's name at an age in days (eight phases, each centred on its moment). */
export const moonPhaseName = (age: number): string => MOON_NAMES[Math.floor(mod(fin(age, 0) / SYNODIC, 1) * 8 + 0.5) % 8];

/** The next new moon (`fraction` 0), first quarter (0.25), full moon (0.5) or last quarter (0.75) after `t`, in ms. */
export function nextMoon(t: number | Date, fraction: number): number {
  const now = (+t - NEW_MOON_2000) / DAY / SYNODIC;
  let k = Math.ceil(now - fin(fraction, 0));
  if (k + fraction - now < 1e-6) k += 1;
  return Math.round(NEW_MOON_2000 + (k + fraction) * SYNODIC * DAY);
}

/**
 * The lit part of a moon of radius `r` centred on 0,0 as an SVG path: the bright limb (right while waxing, left while
 * waning) and back along the terminator, an ellipse whose width follows the phase.
 */
export function moonShadePath(age: number, r = 50): string {
  const f = mod(fin(age, 0) / SYNODIC, 1);
  if (f < 0.002 || f > 0.998) return '';
  const waxing = f < 0.5;
  const rx = r2(Math.abs(Math.cos(TAU * f)) * r);
  const gibbous = f > 0.25 && f < 0.75;
  const side = waxing ? 1 : 0;
  const sweep = gibbous === waxing ? 1 : 0;
  return `M0 ${-r} A${r} ${r} 0 0 ${side} 0 ${r} A${rx} ${r} 0 0 ${sweep} 0 ${-r}Z`;
}

/* ---------------------------------------------------------------- pinwheel */

/** Spin (degrees/s) after `dtMs` of air drag (`friction` per second); a slow spin stops. */
export function spinDecay(vel: number, dtMs: number, friction = 0.9): number {
  const v = fin(vel, 0) * Math.exp(-Math.max(0, fin(friction, 0.9)) * clamp(fin(dtMs, 16), 0, 200) / 1000);
  return Math.abs(v) < 4 ? 0 : r2(v);
}

/** Turns a minute for a spin in degrees per second. */
export const rpmOf = (degPerSec: number): number => Math.round(Math.abs(fin(degPerSec, 0)) / 6);

/** Angular speed (degrees/s) of a drag from its last samples (`a` degrees, `t` ms); only the last 100 ms count. */
export function flickSpeed(samples: { a: number; t: number }[]): number {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  const first = samples.find((s) => last.t - s.t <= 100) ?? samples[samples.length - 2];
  const dt = last.t - first.t;
  if (dt <= 0) return 0;
  let da = last.a - first.a;
  da = mod(da + 180, 360) - 180;
  return r2(clamp((da / dt) * 1000, -2400, 2400));
}

/** The angle (degrees, 0 = up, clockwise) of a point from a centre. */
export const angleFrom = (cx: number, cy: number, x: number, y: number): number => r2(mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360));
