'use strict';

var registry = require('../chunks/registry-lNvWjM1V.cjs');
var organic = require('../chunks/organic-C2sz4-RT.cjs');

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
const BREATH_DEFAULTS = /*#__PURE__*/ Object.freeze({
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
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
/** The breath curve at phase `p` (0–1): a sine inhale over `inhale`, then an exhale that lets go fast and settles slowly. */
function breathCurve(p, inhale = BREATH_DEFAULTS.inhale) {
    const q = ((p % 1) + 1) % 1;
    const i = clamp(fin(inhale, BREATH_DEFAULTS.inhale), 0.2, 0.6);
    if (q < i)
        return (1 - Math.cos((Math.PI * q) / i)) / 2;
    return (1 + Math.cos(Math.PI * Math.pow((q - i) / (1 - i), 0.75))) / 2;
}
/** Phase (0 ≤ p < 1) of the breath at `ms` on a clock that started at phase 0. */
function breathPhase(ms, period = BREATH_DEFAULTS.period) {
    const T = Math.max(1, fin(period, BREATH_DEFAULTS.period));
    return (((fin(ms, 0) % T) + T) % T) / T;
}
/** State and depth after `idleMs` without input. `rest: false` stays awake. */
function restLevel(idleMs, o = {}) {
    if (o.rest === false)
        return { state: 'wake', depth: 1 };
    const ra = Math.max(0, fin(o.restAfter, BREATH_DEFAULTS.restAfter));
    const sa = Math.max(ra, fin(o.sleepAfter, BREATH_DEFAULTS.sleepAfter));
    if (idleMs >= sa)
        return { state: 'sleep', depth: 0 };
    if (idleMs >= ra)
        return { state: 'rest', depth: clamp(fin(o.restDepth, BREATH_DEFAULTS.restDepth), 0, 1) };
    return { state: 'wake', depth: 1 };
}
/**
 * The (negative) `animation-delay` in ms that puts a CSS loop of `period × multiple` started at `nowMs` in phase with
 * a breath that started at 0. Always in (−length, 0].
 */
function alignDelay(nowMs, period = BREATH_DEFAULTS.period, multiple = 1) {
    const len = Math.max(1, fin(period, BREATH_DEFAULTS.period) * (fin(multiple, 1) > 0 ? fin(multiple, 1) : 1));
    const d = -(((fin(nowMs, 0) % len) + len) % len);
    return d === 0 ? 0 : d;
}
/** A resting scale: `1 ± amplitude` around the middle of the breath, times depth (amplitude 0.006 for surfaces, 0.015 for small marks). */
function breathScale(value, depth = 1, amplitude = 0.006) {
    return 1 + (clamp(fin(value, 0.5), 0, 1) - 0.5) * 2 * fin(amplitude, 0.006) * clamp(fin(depth, 1), 0, 1);
}
function normalize(o, base) {
    const period = clamp(fin(o.period, base.period), 2000, 20000);
    const inhale = clamp(fin(o.inhale, base.inhale), 0.2, 0.6);
    const restAfter = Math.max(0, fin(o.restAfter, base.restAfter));
    const sleepAfter = Math.max(restAfter, fin(o.sleepAfter, base.sleepAfter));
    const restDepth = clamp(fin(o.restDepth, base.restDepth), 0, 1);
    const rest = o.rest === undefined ? base.rest : !!o.rest;
    const sync = o.sync === undefined ? base.sync : !!o.sync;
    return { period, inhale, rest, sync, restAfter, sleepAfter, restDepth };
}
const INPUTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
/** A breath controller. Most pages want the shared one: `getBreath()`. */
function createBreath(opts = {}) {
    const g = globalThis;
    const now = opts.now || (() => (g.performance?.now ? g.performance.now() : Date.now()));
    let cfg = normalize(opts, { ...BREATH_DEFAULTS, rest: true, sync: true });
    const mirror = opts.mirror !== false;
    const ticker = opts.ticker || registry.requireModule('core', 'motionary/runtime/breath').getTicker();
    const subs = new Set();
    const mq = opts.reduced === undefined && typeof g.matchMedia === 'function' ? g.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduced = () => (opts.reduced !== undefined ? opts.reduced : !!mq?.matches);
    const doc = typeof document !== 'undefined' ? document : undefined;
    let last = now(), depth = reduced() ? 0 : 1, state = reduced() ? 'still' : 'wake', focused = null, hidden = !!doc?.hidden;
    let offTick = null;
    const target = (t) => {
        if (reduced())
            return { state: 'still', depth: 0 };
        if (hidden)
            return { state: 'sleep', depth: 0 };
        return restLevel(t - last, cfg);
    };
    const setState = (s) => {
        if (s === state)
            return;
        state = s;
        if (mirror && doc?.documentElement)
            doc.documentElement.setAttribute('data-mo-breath', s);
    };
    const sampleAt = (t, d) => {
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
        if (Math.abs(depth - tg.depth) < 0.001)
            depth = tg.depth;
        const s = sampleAt(t, depth);
        for (const fn of Array.from(subs))
            fn(s);
    };
    const tickFn = () => frame();
    const ensure = () => {
        if (subs.size && !offTick) {
            prevT = now();
            offTick = ticker.add(tickFn);
        }
        else if (!subs.size && offTick) {
            offTick();
            offTick = null;
        }
    };
    const onInput = () => { last = now(); };
    const onVis = () => { hidden = !!doc?.hidden; if (!hidden)
        last = now(); };
    const onMq = () => { if (!reduced()) {
        last = now();
        depth = 0;
    } setState(target(now()).state); };
    if (typeof g.addEventListener === 'function')
        for (const ev of INPUTS)
            g.addEventListener(ev, onInput, { passive: true, capture: true });
    doc?.addEventListener?.('visibilitychange', onVis);
    mq?.addEventListener?.('change', onMq);
    if (mirror && doc?.documentElement)
        doc.documentElement.setAttribute('data-mo-breath', state);
    const api = {
        get phase() { return breathPhase(now(), cfg.period); },
        get value() { return breathCurve(breathPhase(now(), cfg.period), cfg.inhale); },
        get depth() { return depth; },
        get state() { return state; },
        get period() { return cfg.period; },
        get sync() { return cfg.sync; },
        get focused() { return focused && focused.isConnected === false ? null : focused; },
        subscribe(fn) {
            subs.add(fn);
            ensure();
            return () => { subs.delete(fn); ensure(); };
        },
        align(el, multiple = 1) {
            const st = el?.style;
            if (!st)
                return;
            const m = fin(multiple, 1) > 0 ? fin(multiple, 1) : 1;
            st.setProperty('--mo-breath-period', `${Math.round(cfg.period * m)}ms`);
            st.setProperty('--mo-breath-delay', `${Math.round(alignDelay(now(), cfg.period, m))}ms`);
        },
        focus(el) {
            const was = focused;
            focused = el || null;
            // 18.5: parts that rest-breathe re-read who may breathe when the page hands the focus over
            if (was !== focused && doc && typeof Event === 'function')
                doc.dispatchEvent(new Event('mo-breath-focus'));
        },
        breathes(el) { return !!el && el === api.focused && state !== 'still' && state !== 'sleep'; },
        wake() { last = now(); },
        configure(o) { cfg = normalize(o, cfg); },
        sample() { return sampleAt(now(), depth); },
        destroy() {
            subs.clear();
            ensure();
            if (typeof g.removeEventListener === 'function')
                for (const ev of INPUTS)
                    g.removeEventListener(ev, onInput, { capture: true });
            doc?.removeEventListener?.('visibilitychange', onVis);
            mq?.removeEventListener?.('change', onMq);
            if (mirror && doc?.documentElement)
                doc.documentElement.removeAttribute('data-mo-breath');
            focused = null;
        },
    };
    return api;
}
/** The page-wide breath (created on first call, shared by every copy of the runtime). Options apply on creation; later calls `configure()` it. */
function getBreath(opts) {
    const s = registry.registry().slots;
    const b = s.breath;
    if (b) {
        if (opts)
            b.configure(opts);
        return b;
    }
    return (s.breath = createBreath(opts));
}
/** The module object: `use(breath)`. */
const breath = {
    id: 'breath',
    version: registry.RUNTIME_VERSION,
    tier: 'basic',
    requires: ['core'],
    api: { createBreath, getBreath, breathCurve, breathPhase, restLevel, alignDelay, organicJitter: organic.organicJitter, breathScale, BREATH_DEFAULTS },
};

exports.organicJitter = organic.organicJitter;
exports.BREATH_DEFAULTS = BREATH_DEFAULTS;
exports.alignDelay = alignDelay;
exports.breath = breath;
exports.breathCurve = breathCurve;
exports.breathPhase = breathPhase;
exports.breathScale = breathScale;
exports.createBreath = createBreath;
exports.getBreath = getBreath;
exports.restLevel = restLevel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/runtime/breath.cjs.map