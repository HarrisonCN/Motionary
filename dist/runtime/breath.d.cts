/**
 * 11.4: runtime tiers. **basic** — ticker, tween, timeline, scroll, text, CSS / WAAPI keyframes; **standard** — smooth
 * scrolling, drag-snap, SVG, sprites, GIF / APNG / WebP, Lottie; **advanced** — WebGL, 3D file parsing and decoders,
 * physics. A page that only uses basic modules never downloads standard or advanced code.
 */
type RuntimeTier = 'basic' | 'standard' | 'advanced';
/** A runtime module: `{ id, version, api }`, registered with `use()`. */
interface RuntimeModule<A = unknown> {
    /** Module id: 'core', 'format-css', 'scroll', … (import path `motionary/runtime/<id>`). */
    id: string;
    version: string;
    /** Other modules this one needs (registered first by `use()` callers). */
    requires?: string[];
    /** 11.4: runtime tier — basic · standard · advanced (docs/runtime-tiers.md). */
    tier?: RuntimeTier;
    /** The module's public API (what `requireModule(id)` returns). */
    api: A;
    /** Optional one-time setup, called on first registration. */
    setup?(registry: RuntimeRegistry): void;
}
interface RuntimeRegistry {
    version: string;
    modules: Map<string, RuntimeModule>;
    /** Shared per-page state slots (the ticker lives here). */
    slots: Record<string, unknown>;
}

type TickFn = (time: number, delta: number) => void;
interface Ticker {
    /** Add a listener; returns a remover. */
    add(fn: TickFn): () => void;
    remove(fn: TickFn): void;
    /** ms since the ticker started (frozen while sleeping). */
    readonly time: number;
    /** Smoothed frames per second. */
    readonly fps: number;
    /** Listener count (0 = asleep). */
    readonly size: number;
    /** Cap a single frame's delta (default 100 ms) so a background tab does not jump animations. */
    lagSmoothing(maxDelta: number): void;
    /** Global time scale (1 = normal, 0.5 = half speed, 0 = frozen). */
    timeScale: number;
    /** Advance by `ms` synchronously (tests, offline rendering, worker loops). */
    step(ms: number): void;
}

/**
 * 17.33 ("Life & breath"): small, deterministic irregularity — so a row of items does not move like a machine.
 * Pure, dependency-free and SSR-safe; shared by `staggerChildren({ variance })` and `motionary/runtime/breath`.
 */
/** A deterministic offset in [−amount, amount] for item `index` (same index and seed → same value; amount 0–1). */
declare function organicJitter(index: number, amount: number, seed?: number): number;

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

/** The defaults (ms where a time). */
declare const BREATH_DEFAULTS: Readonly<{
    /** One breath, in and out. */
    period: 5500;
    /** Share of the breath spent breathing in (0.2–0.6). */
    inhale: 0.4;
    /** Rest after this long without input. */
    restAfter: 45000;
    /** Sleep after this long without input (must be ≥ restAfter). */
    sleepAfter: 180000;
    /** Depth while resting (0–1). */
    restDepth: 0.5;
    /** How long the depth takes to return after input (one soft inhale). */
    wakeMs: 800;
}>;
type BreathState = 'wake' | 'rest' | 'sleep' | 'still';
interface BreathOptions {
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
interface BreathSample {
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
interface Breath {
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
/** The breath curve at phase `p` (0–1): a sine inhale over `inhale`, then an exhale that lets go fast and settles slowly. */
declare function breathCurve(p: number, inhale?: number): number;
/** Phase (0 ≤ p < 1) of the breath at `ms` on a clock that started at phase 0. */
declare function breathPhase(ms: number, period?: number): number;
/** State and depth after `idleMs` without input. `rest: false` stays awake. */
declare function restLevel(idleMs: number, o?: {
    rest?: boolean;
    restAfter?: number;
    sleepAfter?: number;
    restDepth?: number;
}): {
    state: BreathState;
    depth: number;
};
/**
 * The (negative) `animation-delay` in ms that puts a CSS loop of `period × multiple` started at `nowMs` in phase with
 * a breath that started at 0. Always in (−length, 0].
 */
declare function alignDelay(nowMs: number, period?: number, multiple?: number): number;

/** A resting scale: `1 ± amplitude` around the middle of the breath, times depth (amplitude 0.006 for surfaces, 0.015 for small marks). */
declare function breathScale(value: number, depth?: number, amplitude?: number): number;
/** A breath controller. Most pages want the shared one: `getBreath()`. */
declare function createBreath(opts?: BreathOptions): Breath;
/** The page-wide breath (created on first call, shared by every copy of the runtime). Options apply on creation; later calls `configure()` it. */
declare function getBreath(opts?: BreathOptions): Breath;
interface BreathApi {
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
declare const breath: RuntimeModule<BreathApi>;

export { BREATH_DEFAULTS, alignDelay, breath, breathCurve, breathPhase, breathScale, createBreath, getBreath, organicJitter, restLevel };
export type { Breath, BreathApi, BreathOptions, BreathSample, BreathState };
