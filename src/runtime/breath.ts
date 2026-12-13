/**
 * `motionary/runtime/breath` (17.33, the first piece of 18.0 "Life & breath") — one shared breath for the page.
 *
 * Every idle loop on a page (a loader, a live dot, a standby glow) follows the same slow breath instead of its own
 * period, so a page breathes together instead of flickering out of step:
 *
 * - **one rhythm:** 5.5 s by default, 40 % inhale (a soft sine) and 60 % exhale (a quick release with a long tail);
 * - **CSS loops stay cheap:** `align(el)` gives an element `--mo-breath-period` and a negative `--mo-breath-delay`
 *   once, so a plain CSS animation lines up with the shared phase; nothing is written per frame;
 * - **script loops** read the phase from the shared ticker with `subscribe()` (the ticker sleeps when nobody listens);
 * - **one focus:** `focus(el)` names the one element that should breathe now (`breathes(el)`);
 * - **rest and sleep:** after `restAfter` ms without input the breath gets shallower (depth × `restDepth`), after
 *   `sleepAfter` ms it stops at the bottom of the exhale; any pointer, key, wheel or touch input wakes it, and a
 *   hidden tab sleeps at once. The state is mirrored on `<html data-mo-breath="wake|rest|sleep|still">` when it
 *   changes, so CSS can pause or soften its loops;
 * - **reduced motion:** with `prefers-reduced-motion: reduce` the state is `still`, depth 0: nothing breathes.
 *
 * Opt-in in 17.x; 18.0 turns it on for the built-in loops (docs/deprecations-v18.md). The maths (`breathCurve`,
 * `breathPhase`, `restLevel`, `alignDelay`, `organicJitter`, `breathScale`) is pure and exported for tests and workers.
 * SSR-safe: nothing touches `window` until a controller is created.
 *
 * ```ts
 * import { use } from 'motionary/runtime';
 * import { breath, getBreath } from 'motionary/runtime/breath';
 * use(breath);
 * const b = getBreath();
 * b.align(document.querySelector('.dot'));            // CSS: animation: pulse var(--mo-breath-period) var(--mo-breath-delay) infinite
 * b.subscribe(({ value, depth }) => (orb.style.scale = String(1 + 0.012 * (value - 0.5) * 2 * depth)));
 * ```
 */
import { RUNTIME_VERSION, registry, requireModule, type RuntimeModule } from './registry';
import type { CoreApi } from './index';
import type { Ticker } from './ticker';
import { organicJitter } from '../components/core/organic';

/** The defaults (ms where a time). */
export const BREATH_DEFAULTS = /*#__PURE__*/ Object.freeze({
  /** One breath, in and out. */
  period: 5500,
  /** Share of the breath spent breathing in (0.2–0.6). */
  inhale: 0.4,
  /** Rest after this long without input. */
  restAfter: 45000,
  /** Sleep after this long without input (must be ≥ restAfter). */
  sleepAfter: 180000,
  /** Depth while resting (0–1). */
  restDepth: 0.5,
  /** How long the depth takes to return after input (one soft inhale). */
  wakeMs: 800,
});

export type BreathState = 'wake' | 'rest' | 'sleep' | 'still';

export interface BreathOptions {
  /** ms for one breath (2000–20000, default 5500). */
  period?: number;
  /** Share of the breath that is the inhale (0.2–0.6, default 0.4). */
  inhale?: number;
  /** Rest and sleep when idle (default true). `false` keeps breathing at full depth while the tab is visible. */
  rest?: boolean;
  /** Whether the built-in idle loops follow this breath (default true; read by the components from 18.0 — `false` keeps each loop's own lap). */
  sync?: boolean;
  restAfter?: number;
  sleepAfter?: number;
  restDepth?: number;
  /** Mirror the state on `<html data-mo-breath>` (default true for the page controller). */
  mirror?: boolean;
  /** For tests: the ticker to run on (default: the shared ticker from motionary/runtime). */
  ticker?: Ticker;
  /** For tests: a clock in ms (default `performance.now()`). */
  now?: () => number;
  /** For tests: force reduced motion on or off (default: the media query). */
  reduced?: boolean;
}

export interface BreathSample {
  /** 0 ≤ phase < 1 within the current breath (0 = start of the inhale). */
  phase: number;
  /** The curve at that phase: 0 = empty, 1 = full. */
  value: number;
  /** How deep the page breathes now: 1 awake, `restDepth` resting, 0 asleep or still. */
  depth: number;
  state: BreathState;
  /** ms on the controller's clock. */
  time: number;
}

export interface Breath {
  readonly phase: number;
  readonly value: number;
  readonly depth: number;
  readonly state: BreathState;
  readonly period: number;
  /** Whether the built-in idle loops follow the breath (`configure({ sync: false })` keeps their own laps). */
  readonly sync: boolean;
  /** The element that breathes now (see `focus()`), or null. */
  readonly focused: Element | null;
  /** Called every frame while anything listens. Returns a remover. */
  subscribe(fn: (s: BreathSample) => void): () => void;
  /** Line an element's CSS loop up with the breath: sets `--mo-breath-period` and `--mo-breath-delay` (× `multiple`). */
  align(el: Element | null | undefined, multiple?: number): void;
  /** Name the one element that breathes (null: none). */
  focus(el: Element | null): void;
  /** Whether `el` is the one that breathes now (and the page is breathing at all). */
  breathes(el: Element | null | undefined): boolean;
  /** Count as input: wake from rest or sleep. */
  wake(): void;
  configure(o: Partial<BreathOptions>): void;
  /** The current sample, without waiting for a frame. */
  sample(): BreathSample;
  /** Remove listeners, stop the ticker callback, clear `data-mo-breath`. */
  destroy(): void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const fin = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) ? v : d);

/** The breath curve at phase `p` (0–1): a sine inhale over `inhale`, then an exhale that lets go fast and settles slowly. */
export function breathCurve(p: number, inhale: number = BREATH_DEFAULTS.inhale): number {
  const q = ((p % 1) + 1) % 1;
  const i = clamp(fin(inhale, BREATH_DEFAULTS.inhale), 0.2, 0.6);
  if (q < i) return (1 - Math.cos((Math.PI * q) / i)) / 2;
  return (1 + Math.cos(Math.PI * Math.pow((q - i) / (1 - i), 0.75))) / 2;
}

/** Phase (0 ≤ p < 1) of the breath at `ms` on a clock that started at phase 0. */
export function breathPhase(ms: number, period: number = BREATH_DEFAULTS.period): number {
  const T = Math.max(1, fin(period, BREATH_DEFAULTS.period));
  return (((fin(ms, 0) % T) + T) % T) / T;
}

/** State and depth after `idleMs` without input. `rest: false` stays awake. */
export function restLevel(idleMs: number, o: { rest?: boolean; restAfter?: number; sleepAfter?: number; restDepth?: number } = {}): { state: BreathState; depth: number } {
  if (o.rest === false) return { state: 'wake', depth: 1 };
  const ra = Math.max(0, fin(o.restAfter, BREATH_DEFAULTS.restAfter));
  const sa = Math.max(ra, fin(o.sleepAfter, BREATH_DEFAULTS.sleepAfter));
  if (idleMs >= sa) return { state: 'sleep', depth: 0 };
  if (idleMs >= ra) return { state: 'rest', depth: clamp(fin(o.restDepth, BREATH_DEFAULTS.restDepth), 0, 1) };
  return { state: 'wake', depth: 1 };
}

/**
 * The (negative) `animation-delay` in ms that puts a CSS loop of `period × multiple` started at `nowMs` in phase with
 * a breath that started at 0. Always in (−length, 0].
 */
export function alignDelay(nowMs: number, period: number = BREATH_DEFAULTS.period, multiple = 1): number {
  const len = Math.max(1, fin(period, BREATH_DEFAULTS.period) * (fin(multiple, 1) > 0 ? fin(multiple, 1) : 1));
  const d = -(((fin(nowMs, 0) % len) + len) % len);
  return d === 0 ? 0 : d;
}

export { organicJitter };

/** A resting scale: `1 ± amplitude` around the middle of the breath, times depth (amplitude 0.006 for surfaces, 0.015 for small marks). */
export function breathScale(value: number, depth = 1, amplitude = 0.006): number {
  return 1 + (clamp(fin(value, 0.5), 0, 1) - 0.5) * 2 * fin(amplitude, 0.006) * clamp(fin(depth, 1), 0, 1);
}

function normalize(o: Partial<BreathOptions>, base: Required<Pick<BreathOptions, 'period' | 'inhale' | 'rest' | 'sync' | 'restAfter' | 'sleepAfter' | 'restDepth'>>) {
  const period = clamp(fin(o.period, base.period), 2000, 20000);
  const inhale = clamp(fin(o.inhale, base.inhale), 0.2, 0.6);
  const restAfter = Math.max(0, fin(o.restAfter, base.restAfter));
  const sleepAfter = Math.max(restAfter, fin(o.sleepAfter, base.sleepAfter));
  const restDepth = clamp(fin(o.restDepth, base.restDepth), 0, 1);
  const rest = o.rest === undefined ? base.rest : !!o.rest;
  const sync = o.sync === undefined ? base.sync : !!o.sync;
  return { period, inhale, rest, sync, restAfter, sleepAfter, restDepth };
}

const INPUTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** A breath controller. Most pages want the shared one: `getBreath()`. */
export function createBreath(opts: BreathOptions = {}): Breath {
  const g = globalThis as any;
  const now = opts.now || (() => (g.performance?.now ? g.performance.now() : Date.now()));
  let cfg = normalize(opts, { ...BREATH_DEFAULTS, rest: true, sync: true });
  const mirror = opts.mirror !== false;
  const ticker: Ticker = opts.ticker || requireModule<CoreApi>('core', 'motionary/runtime/breath').getTicker();
  const subs = new Set<(s: BreathSample) => void>();
  const mq = opts.reduced === undefined && typeof g.matchMedia === 'function' ? g.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => (opts.reduced !== undefined ? opts.reduced : !!mq?.matches);
  const doc: Document | undefined = typeof document !== 'undefined' ? document : undefined;
  let last = now(), depth = reduced() ? 0 : 1, state: BreathState = reduced() ? 'still' : 'wake', focused: Element | null = null, hidden = !!doc?.hidden;
  let offTick: (() => void) | null = null;

  const target = (t: number) => {
    if (reduced()) return { state: 'still' as BreathState, depth: 0 };
    if (hidden) return { state: 'sleep' as BreathState, depth: 0 };
    return restLevel(t - last, cfg);
  };
  const setState = (s: BreathState) => {
    if (s === state) return;
    state = s;
    if (mirror && doc?.documentElement) doc.documentElement.setAttribute('data-mo-breath', s);
  };
  const sampleAt = (t: number, d: number): BreathSample => {
    const phase = breathPhase(t, cfg.period);
    return { phase, value: breathCurve(phase, cfg.inhale), depth: d, state, time: t };
  };
  let prevT = now();
  const frame = () => {
    const t = now();
    const dt = Math.max(0, t - prevT);
    prevT = t;
    const tg = target(t);
    setState(tg.state);
    // depth eases toward its target: one soft inhale up (wakeMs), a slower fall into rest / sleep
    const k = tg.depth > depth ? dt / BREATH_DEFAULTS.wakeMs : dt / (BREATH_DEFAULTS.wakeMs * 3);
    depth = tg.state === 'still' ? 0 : depth + (tg.depth - depth) * clamp(k, 0, 1);
    if (Math.abs(depth - tg.depth) < 0.001) depth = tg.depth;
    const s = sampleAt(t, depth);
    for (const fn of Array.from(subs)) fn(s);
  };
  const tickFn = () => frame();
  const ensure = () => {
    if (subs.size && !offTick) { prevT = now(); offTick = ticker.add(tickFn); }
    else if (!subs.size && offTick) { offTick(); offTick = null; }
  };
  const onInput = () => { last = now(); };
  const onVis = () => { hidden = !!doc?.hidden; if (!hidden) last = now(); };
  const onMq = () => { if (!reduced()) { last = now(); depth = 0; } setState(target(now()).state); };
  if (typeof g.addEventListener === 'function') for (const ev of INPUTS) g.addEventListener(ev, onInput, { passive: true, capture: true });
  doc?.addEventListener?.('visibilitychange', onVis);
  mq?.addEventListener?.('change', onMq);
  if (mirror && doc?.documentElement) doc.documentElement.setAttribute('data-mo-breath', state);

  const api: Breath = {
    get phase() { return breathPhase(now(), cfg.period); },
    get value() { return breathCurve(breathPhase(now(), cfg.period), cfg.inhale); },
    get depth() { return depth; },
    get state() { return state; },
    get period() { return cfg.period; },
    get sync() { return cfg.sync; },
    get focused() { return focused && (focused as any).isConnected === false ? null : focused; },
    subscribe(fn) {
      subs.add(fn);
      ensure();
      return () => { subs.delete(fn); ensure(); };
    },
    align(el, multiple = 1) {
      const st = (el as HTMLElement | null | undefined)?.style;
      if (!st) return;
      const m = fin(multiple, 1) > 0 ? fin(multiple, 1) : 1;
      st.setProperty('--mo-breath-period', `${Math.round(cfg.period * m)}ms`);
      st.setProperty('--mo-breath-delay', `${Math.round(alignDelay(now(), cfg.period, m))}ms`);
    },
    focus(el) {
      const was = focused;
      focused = el || null;
      // 18.5: parts that rest-breathe re-read who may breathe when the page hands the focus over
      if (was !== focused && doc && typeof Event === 'function') doc.dispatchEvent(new Event('mo-breath-focus'));
    },
    breathes(el) { return !!el && el === api.focused && state !== 'still' && state !== 'sleep'; },
    wake() { last = now(); },
    configure(o) { cfg = normalize(o, cfg); },
    sample() { return sampleAt(now(), depth); },
    destroy() {
      subs.clear();
      ensure();
      if (typeof g.removeEventListener === 'function') for (const ev of INPUTS) g.removeEventListener(ev, onInput, { capture: true } as any);
      doc?.removeEventListener?.('visibilitychange', onVis);
      mq?.removeEventListener?.('change', onMq);
      if (mirror && doc?.documentElement) doc.documentElement.removeAttribute('data-mo-breath');
      focused = null;
    },
  };
  return api;
}

/** The page-wide breath (created on first call, shared by every copy of the runtime). Options apply on creation; later calls `configure()` it. */
export function getBreath(opts?: BreathOptions): Breath {
  const s = registry().slots as Record<string, unknown>;
  const b = s.breath as Breath | undefined;
  if (b) { if (opts) b.configure(opts); return b; }
  return (s.breath = createBreath(opts)) as Breath;
}

export interface BreathApi {
  createBreath: typeof createBreath;
  getBreath: typeof getBreath;
  breathCurve: typeof breathCurve;
  breathPhase: typeof breathPhase;
  restLevel: typeof restLevel;
  alignDelay: typeof alignDelay;
  organicJitter: typeof organicJitter;
  breathScale: typeof breathScale;
  BREATH_DEFAULTS: typeof BREATH_DEFAULTS;
}

/** The module object: `use(breath)`. */
export const breath: RuntimeModule<BreathApi> = {
  id: 'breath',
  version: RUNTIME_VERSION,
  tier: 'basic',
  requires: ['core'],
  api: { createBreath, getBreath, breathCurve, breathPhase, restLevel, alignDelay, organicJitter, breathScale, BREATH_DEFAULTS },
};
