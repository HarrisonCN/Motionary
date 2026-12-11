'use strict';

var registry = require('./registry-Bi95ma16.cjs');
var era = require('./era-CnNTaRcw.cjs');
var benchKit31 = require('./bench-kit-31-DAB5m6G6.cjs');

/**
 * 17.34 helpers shared by the quiet-room widgets (candle, lava-lamp, breath-guide, heart-monitor, houseplant,
 * wind-chime, lighthouse, tea-cup, pendulum-clock, aquarium, moon-phase, pinwheel). Pure functions, so they are easy to
 * test, plus two small DOM helpers (`qSvg`, `linkQuietBreath`): the link to the page breath (`motionary/runtime/breath`, 17.33) that lets every
 * idle loop here follow the 18.0 rhythm. Original Motionary designs; nothing is taken from another library or site.
 * Docs: docs/quiet-room-17-34.md, demo showcase/quiet-room.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const mod = (n, m) => ((n % m) + m) % m;
const TAU = Math.PI * 2;
/* ---------------------------------------------------------------- the page breath */
/*
 * The breath maths of `motionary/runtime/breath` (17.33), repeated here because components may only import the core
 * (docs/architecture.md): one breath of 5.5 s, 40 % in. test/quiet-room-17-34.test.ts checks that both give the same
 * numbers, so a change to the runtime fails the test until this copy follows.
 */
const QUIET_BREATH = /*#__PURE__*/ Object.freeze({ period: 5500, inhale: 0.4, restDepth: 0.5 });
/** The breath curve at phase `p` (0–1), as `breathCurve` of the runtime. */
function quietBreathCurve(p, inhale = QUIET_BREATH.inhale) {
    const q = mod(fin(p, 0), 1);
    const i = clamp(fin(inhale, QUIET_BREATH.inhale), 0.2, 0.6);
    if (q < i)
        return (1 - Math.cos((Math.PI * q) / i)) / 2;
    return (1 + Math.cos(Math.PI * Math.pow((q - i) / (1 - i), 0.75))) / 2;
}
/** Phase (0 ≤ p < 1) at `ms` on a clock that started at phase 0, as `breathPhase` of the runtime. */
const quietBreathPhase = (ms, period = QUIET_BREATH.period) => {
    const T = Math.max(1, fin(period, QUIET_BREATH.period));
    return mod(fin(ms, 0), T) / T;
};
/** Negative delay that lines a CSS loop up with the breath, as `alignDelay` of the runtime. */
const quietAlignDelay = (nowMs, period = QUIET_BREATH.period, multiple = 1) => {
    const len = Math.max(1, fin(period, QUIET_BREATH.period) * (fin(multiple, 1) > 0 ? fin(multiple, 1) : 1));
    const d = -mod(fin(nowMs, 0), len);
    return d === 0 ? 0 : d;
};
/** The page breath if `motionary/runtime/breath` runs one and lets components follow it (`sync` not false). */
function pageBreath() {
    const b = registry.registry().slots.breath;
    return b && typeof b.align === 'function' && b.sync !== false ? b : null;
}
/** The rhythm for a widget: `pref` is its `breath` attribute (`auto` (default), `page` or `own`). */
function quietBreathMode(pref, reduced, era = '17', shared = false) {
    if (reduced)
        return 'still';
    const p = String(pref ?? '').trim();
    if (p === 'own')
        return 'own';
    if (shared)
        return 'shared';
    return p === 'page' || era === '18' ? 'era' : 'own';
}
/** The page's breath depth from `<html data-mo-breath>`: 1 awake, 0.5 resting, 0 asleep or still. */
const breathDepthOf = (state) => (state === 'rest' ? QUIET_BREATH.restDepth : state === 'sleep' || state === 'still' ? 0 : 1);
/**
 * The breath at `nowMs` for a widget whose own lap is `lapMs`: `value` 0 (empty) → 1 (full) and `depth` 0–1.
 * `own` is a plain sine at the widget's lap; `era` and `shared` are the page breath (`shared` reads the live one).
 */
function quietBreathAt(mode, nowMs, lapMs, pageState) {
    if (mode === 'still')
        return { value: 0.5, depth: 0 };
    if (mode === 'own')
        return { value: r2((1 - Math.cos((TAU * fin(nowMs, 0)) / Math.max(1, fin(lapMs, 4000)))) / 2), depth: 1 };
    if (mode === 'shared') {
        const b = pageBreath();
        if (b) {
            const s = b.sample();
            return { value: s.value, depth: s.depth };
        }
    }
    return { value: quietBreathCurve(quietBreathPhase(nowMs, QUIET_BREATH.period)), depth: breathDepthOf(pageState) };
}
/**
 * Links a widget's loop element to its rhythm: sets `--mo-breath-period` and `--mo-breath-delay` on `el` (a CSS loop
 * reads `animation: x var(--mo-breath-period) var(--mo-breath-delay) infinite`) and `data-breath` on it. Watches
 * `<html data-mo-era>` and `<html data-mo-breath>`, so a page switched to 18 (or back), or a page breath that starts
 * later, moves the loop with it. Returns the current mode and a
 * sampler for script loops.
 */
function linkQuietBreath(host, el, lapMs, multiple = 1) {
    const html = typeof document !== 'undefined' ? document.documentElement : null;
    let mode = 'own';
    const apply = () => {
        const b = pageBreath();
        mode = quietBreathMode(host.str('breath', 'auto'), host.reduced, era.motionEra(html), !!b);
        el.dataset.breath = mode;
        const st = el.style;
        if (mode === 'shared' && b)
            b.align(el, multiple);
        else if (mode === 'era') {
            st.setProperty('--mo-breath-period', `${Math.round(QUIET_BREATH.period * multiple)}ms`);
            st.setProperty('--mo-breath-delay', `${Math.round(quietAlignDelay(performance.now(), QUIET_BREATH.period, multiple))}ms`);
        }
        else {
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
function qSvg(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs))
        el.setAttribute(k, String(v));
    return el;
}
/** A small seeded random source (mulberry32): the same seed gives the same numbers, 0 ≤ n < 1. */
function quietSeeded(seed) {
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
const waxAfter = (height, ms, burnMinutes) => Math.max(0, clamp(fin(height, 1), 0, 1) - Math.max(0, fin(ms, 0)) / (Math.max(0.1, fin(burnMinutes, 60)) * 60000));
/** How far a flame leans (degrees, −24…24) from a draft moving at `vx` px/ms: away from the air's direction. */
const flameLean = (vx) => r2(clamp(-fin(vx, 0) * 12, -24, 24));
/** `count` blobs (1–8) pooled cold at the bottom, sized and placed by `seed`. */
function lavaInit(count, seed = 7) {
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
function lavaStep(blobs, dtMs, power) {
    const dt = clamp(fin(dtMs, 16), 0, 100) / 1000;
    const p = clamp(fin(power, 1), 0, 1);
    return blobs.map((b) => {
        const mass = 1 + b.r * 6;
        let heat = b.heat;
        if (b.y > 0.82)
            heat += (p * 0.5 * dt) / mass;
        if (b.y < 0.25)
            heat -= (0.45 * dt) / mass;
        heat -= (0.04 * dt) / mass;
        heat = clamp(heat, 0, 1);
        const lift = (heat - 0.5) * 0.7;
        let vy = (b.vy - lift * dt) * Math.pow(0.35, dt);
        let y = b.y + vy * dt;
        const lo = b.r * 0.8, hi = 1 - b.r * 0.8;
        if (y < lo)
            (y = lo), (vy = Math.abs(vy) * 0.2);
        if (y > hi)
            (y = hi), (vy = -Math.abs(vy) * 0.2);
        return { ...b, heat, vy, y };
    });
}
const GUIDES = { box: [4, 4, 4, 4], '478': [4, 7, 8, 0], calm: [5.5, 0, 5.5, 0], sigh: [3, 1, 6, 0] };
/**
 * A pattern as `[in, hold, out, rest]` seconds: a name (`box` 4-4-4-4, `478` 4-7-8, `calm` 5.5-5.5, `sigh` 3-1-6) or up
 * to four numbers. Breathing in and out take 1–20 s, holds 0–20 s; anything else gives `box`.
 */
function parseBreathPattern(text) {
    const t = String(text ?? '').trim().toLowerCase();
    if (GUIDES[t])
        return GUIDES[t].slice();
    const n = t.split(/[\s,/-]+/).filter(Boolean).map(Number);
    if (n.length < 2 || n.some((v) => !Number.isFinite(v)))
        return GUIDES.box.slice();
    const [a, b, c = a, d = 0] = n.length === 2 ? [n[0], 0, n[1], 0] : n;
    return [clamp(a, 1, 20), clamp(b, 0, 20), clamp(c, 1, 20), clamp(d, 0, 20)].map(r2);
}
/**
 * Where a guided breath is `ms` after it started: the round (from 1), the phase, whole seconds left in it, how far
 * through it (0–1) and the size of the circle (0 empty → 1 full; a soft sine on the way in and out).
 */
function guideAt(ms, pattern, rounds = 4) {
    const p = pattern.length === 4 ? pattern : GUIDES.box;
    const cycle = p.reduce((s, v) => s + v, 0) * 1000;
    const total = cycle * Math.max(1, Math.round(fin(rounds, 4)));
    const t = Math.max(0, fin(ms, 0));
    if (t >= total)
        return { round: Math.max(1, Math.round(fin(rounds, 4))), phase: 'done', left: 0, progress: 1, size: 0 };
    const round = Math.floor(t / cycle) + 1;
    let at = t % cycle;
    const names = ['in', 'hold', 'out', 'rest'];
    for (let i = 0; i < 4; i++) {
        const len = p[i] * 1000;
        if (!len)
            continue;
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
function ecgAt(phase) {
    const p = mod(fin(phase, 0), 1);
    const g = (c, a, w) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
    return r2(g(0.12, 0.12, 0.025) + g(0.22, -0.12, 0.008) + g(0.25, 1, 0.011) + g(0.28, -0.25, 0.01) + g(0.46, 0.3, 0.04));
}
/** ms between beats at `bpm` (20–250). */
const beatMs = (bpm) => Math.round(60000 / clamp(fin(bpm, 72), 20, 250));
/** `'low'`, `'high'` or `null` for a rate against its alarm limits. */
const heartAlarm = (bpm, low = 50, high = 120) => (bpm < low ? 'low' : bpm > high ? 'high' : null);
/* ---------------------------------------------------------------- houseplant */
/**
 * Soil moisture (0–1) after `ms`: a full pot dries in `dryHours` (sped up `speed` times), and soil wetter than 1 (a pot
 * that was overwatered) drains back to 1 four times as fast.
 */
function soilAfter(moisture, ms, dryHours = 72, speed = 1) {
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
const soilWord = (m) => (m > 1 ? 'soggy' : m >= 0.8 ? 'wet' : m >= 0.35 ? 'moist' : m >= 0.12 ? 'thirsty' : 'dry');
/** How far the leaves hang (0 upright → 1 limp): they start to droop below 0.35 and go limp when dry. */
const leafDroop = (m) => r2(clamp((0.35 - fin(m, 0.7)) / 0.3, 0, 1));
/* ---------------------------------------------------------------- wind chime */
/** Tube notes as `{ name, freq }` (a pentatonic C major by default), 3–8 tubes. */
function parseChimes(text) {
    const names = String(text ?? '').split(/[\s,|]+/).filter(Boolean).filter((n) => benchKit31.parseNote(n, -1) >= 0).slice(0, 8);
    const list = names.length >= 3 ? names : ['C5', 'D5', 'E5', 'G5', 'A5'];
    return list.map((n) => ({ name: n, freq: benchKit31.noteFreq(benchKit31.parseNote(n)) }));
}
/** One step of a swinging tube: a damped pendulum (`angle` in degrees, `vel` in degrees/s) pushed by `push` deg/s². */
function chimeStep(s, dtMs, push = 0) {
    const dt = clamp(fin(dtMs, 16), 0, 50) / 1000;
    const acc = -38 * s.angle - 1.6 * s.vel + fin(push, 0);
    const vel = s.vel + acc * dt;
    const angle = clamp(s.angle + vel * dt, -40, 40);
    return { angle: r2(angle) || 0, vel: r2(vel) || 0 };
}
/** The tubes a stroke from `x0` to `x1` crossed (their centres `xs`), in the order it met them. */
function crossedTubes(x0, x1, xs) {
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    const hit = xs.map((x, i) => [x, i]).filter(([x]) => x > lo && x <= hi).map(([, i]) => i);
    return x1 < x0 ? hit.reverse() : hit;
}
/**
 * A light's characteristic from a chart code like `Fl(2) W 10s`, `Oc 6s`, `Iso G 4s`, `LFl 10s`, `Q R` or `F`
 * (kinds F, Fl, LFl, Oc, Iso, Q, VQ; a group of 1–6; colours W R G Y; a period of 1–60 s). Anything else is `Fl W 5s`.
 */
function parseLight(text) {
    const m = /^\s*(F|Fl|LFl|Oc|Iso|Q|VQ)\s*(?:\((\d)\))?\s*([WRGY]{0,3})\s*(\d+(?:\.\d+)?)?\s*s?\s*$/i.exec(String(text ?? ''));
    const kinds = { f: 'F', fl: 'Fl', lfl: 'LFl', oc: 'Oc', iso: 'Iso', q: 'Q', vq: 'VQ' };
    if (!m)
        return parseLight('Fl W 5s');
    const kind = kinds[m[1].toLowerCase()];
    const group = kind === 'Fl' || kind === 'Oc' ? clamp(Number(m[2] || 1), 1, 6) : 1;
    const color = (m[3] || 'W').toUpperCase();
    const fixed = { F: 1, Q: 1, VQ: 0.5 };
    const sec = fixed[kind] ?? clamp(Number(m[4] || (kind === 'Iso' ? 4 : kind === 'LFl' ? 10 : 5)), 1, 60);
    const P = sec * 1000;
    let steps;
    if (kind === 'F')
        steps = [P, 0];
    else if (kind === 'Q' || kind === 'VQ')
        steps = [P * 0.4, P * 0.6];
    else if (kind === 'Iso')
        steps = [P / 2, P / 2];
    else if (kind === 'LFl') {
        const on = Math.min(2000, P / 3);
        steps = [on, P - on];
    }
    else {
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
function lightOn(ms, light) {
    let at = mod(fin(ms, 0), light.period);
    for (let i = 0; i < light.steps.length; i++) {
        if (at < light.steps[i])
            return i % 2 === 0;
        at -= light.steps[i];
    }
    return false;
}
/** The characteristic in words: `Group flashing (2), white, every 10 seconds`. */
function lightWords(light) {
    const colours = { W: 'white', R: 'red', G: 'green', Y: 'yellow' };
    const col = light.color.split('').map((c) => colours[c] || c).join(' and ');
    const kinds = { F: 'Fixed', Fl: light.group > 1 ? `Group flashing (${light.group})` : 'Flashing', LFl: 'Long flashing', Oc: light.group > 1 ? `Group occulting (${light.group})` : 'Occulting', Iso: 'Isophase', Q: 'Quick flashing', VQ: 'Very quick flashing' };
    const every = light.kind === 'F' || light.kind === 'Q' || light.kind === 'VQ' ? '' : `, every ${light.period / 1000} seconds`;
    return `${kinds[light.kind]}, ${col}${every}`;
}
/** The teas a cup knows: water temperature and steeping time from common brewing guides. */
const TEAS = /*#__PURE__*/ Object.freeze({
    green: { name: 'Green', temp: 80, steep: 120, color: '#a9b545' },
    white: { name: 'White', temp: 85, steep: 240, color: '#e0c47c' },
    oolong: { name: 'Oolong', temp: 90, steep: 180, color: '#b8792d' },
    black: { name: 'Black', temp: 95, steep: 240, color: '#7c3812' },
    herbal: { name: 'Herbal', temp: 100, steep: 300, color: '#c0502a' },
});
/** The temperature of a cup `minutes` after it was `t0` °C in a `room` °C room (Newton's cooling, `k` per minute). */
const teaTemp = (t0, room, minutes, k = 0.038) => r2(fin(room, 21) + (fin(t0, 90) - fin(room, 21)) * Math.exp(-Math.max(0, fin(k, 0.038)) * Math.max(0, fin(minutes, 0))));
/** How much steam (0–1) a cup at `temp` °C gives off: none below 45 °C, full at 85 °C. */
const steamLevel = (temp) => r2(clamp((fin(temp, 20) - 45) / 40, 0, 1));
/** How far a cup has steeped (0 clear → 1 full colour) `s` seconds into a `steep`-second brew; about 0.95 at time. */
const steepShade = (s, steep) => r2(1 - Math.exp((-3 * Math.max(0, fin(s, 0))) / Math.max(1, fin(steep, 180))));
/** A word for drinking it: `scalding` (above 70 °C), `hot`, `just right` (50–60 °C), `warm` or `cold` (below 35 °C). */
const sipWord = (temp) => (temp > 70 ? 'scalding' : temp > 60 ? 'hot' : temp >= 50 ? 'just right' : temp >= 35 ? 'warm' : 'cold');
/* ---------------------------------------------------------------- pendulum clock */
/** ms into the day for `HH:MM[:SS]`, or null. */
const parseClockTime = (text) => {
    const m = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*$/.exec(String(text ?? ''));
    if (!m || +m[1] > 23 || +m[2] > 59 || +(m[3] || 0) > 59)
        return null;
    return ((+m[1] * 60 + +m[2]) * 60 + +(m[3] || 0)) * 1000;
};
/** Hand angles in degrees from 12 o'clock for a time of day. */
function clockAngles(h, m, s) {
    const hh = mod(fin(h, 0), 12), mm = mod(fin(m, 0), 60), ss = mod(fin(s, 0), 60);
    return { hour: r2((hh + mm / 60) * 30), minute: r2((mm + ss / 60) * 6), second: r2(Math.floor(ss) * 6) };
}
/** How many times a clock strikes at h:m: the hour on the hour, once at half past, otherwise not at all. */
const strikeCount = (h, m) => (m === 0 ? mod(fin(h, 0), 12) || 12 : m === 30 ? 1 : 0);
/** The pendulum's angle (degrees) `ms` into a run: one swing a second, `amp` degrees each side. */
const pendulumAngle = (ms, amp = 6) => r2(fin(amp, 6) * Math.sin((Math.PI * fin(ms, 0)) / 1000)) + 0;
/**
 * One step of `dtMs` for a fish (a new object): it wanders, steers to `food` when there is some, darts from `scare`
 * within a third of the tank, keeps off the glass and holds a cruising speed. `rnd` gives the wander.
 */
function fishStep(f, dtMs, rnd, food, scare) {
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
    if (f.x < edge)
        ax += (edge - f.x) * 6;
    if (f.x > 1 - edge)
        ax -= (f.x - 1 + edge) * 6;
    if (f.y < edge)
        ay += (edge - f.y) * 6;
    if (f.y > 1 - edge * 1.6)
        ay -= (f.y - 1 + edge * 1.6) * 6;
    let vx = f.vx + ax * dt, vy = f.vy + ay * dt;
    const sp = Math.hypot(vx, vy);
    if (sp > max)
        (vx *= max / sp), (vy *= max / sp);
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
const SYNODIC = 29.530588853;
/** A new moon: 2000-01-06 18:14 UTC. */
const NEW_MOON_2000 = /*#__PURE__*/ Date.UTC(2000, 0, 6, 18, 14);
const DAY = 86400000;
/** The moon's age in days (0 new → ~14.8 full → ~29.5) at a time (ms or a Date). */
const moonAge = (t) => r2(mod((+t - NEW_MOON_2000) / DAY, SYNODIC));
/** How much of the disc is lit (0–1) at an age in days. */
const moonLit = (age) => r2((1 - Math.cos((TAU * fin(age, 0)) / SYNODIC)) / 2);
const MOON_NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
/** The phase's name at an age in days (eight phases, each centred on its moment). */
const moonPhaseName = (age) => MOON_NAMES[Math.floor(mod(fin(age, 0) / SYNODIC, 1) * 8 + 0.5) % 8];
/** The next new moon (`fraction` 0), first quarter (0.25), full moon (0.5) or last quarter (0.75) after `t`, in ms. */
function nextMoon(t, fraction) {
    const now = (+t - NEW_MOON_2000) / DAY / SYNODIC;
    let k = Math.ceil(now - fin(fraction, 0));
    if (k + fraction - now < 1e-6)
        k += 1;
    return Math.round(NEW_MOON_2000 + (k + fraction) * SYNODIC * DAY);
}
/**
 * The lit part of a moon of radius `r` centred on 0,0 as an SVG path: the bright limb (right while waxing, left while
 * waning) and back along the terminator, an ellipse whose width follows the phase.
 */
function moonShadePath(age, r = 50) {
    const f = mod(fin(age, 0) / SYNODIC, 1);
    if (f < 0.002 || f > 0.998)
        return '';
    const waxing = f < 0.5;
    const rx = r2(Math.abs(Math.cos(TAU * f)) * r);
    const gibbous = f > 0.25 && f < 0.75;
    const side = waxing ? 1 : 0;
    const sweep = gibbous === waxing ? 1 : 0;
    return `M0 ${-r} A${r} ${r} 0 0 ${side} 0 ${r} A${rx} ${r} 0 0 ${sweep} 0 ${-r}Z`;
}
/* ---------------------------------------------------------------- pinwheel */
/** Spin (degrees/s) after `dtMs` of air drag (`friction` per second); a slow spin stops. */
function spinDecay(vel, dtMs, friction = 0.9) {
    const v = fin(vel, 0) * Math.exp(-Math.max(0, fin(friction, 0.9)) * clamp(fin(dtMs, 16), 0, 200) / 1000);
    return Math.abs(v) < 4 ? 0 : r2(v);
}
/** Turns a minute for a spin in degrees per second. */
const rpmOf = (degPerSec) => Math.round(Math.abs(fin(degPerSec, 0)) / 6);
/** Angular speed (degrees/s) of a drag from its last samples (`a` degrees, `t` ms); only the last 100 ms count. */
function flickSpeed(samples) {
    if (samples.length < 2)
        return 0;
    const last = samples[samples.length - 1];
    const first = samples.find((s) => last.t - s.t <= 100) ?? samples[samples.length - 2];
    const dt = last.t - first.t;
    if (dt <= 0)
        return 0;
    let da = last.a - first.a;
    da = mod(da + 180, 360) - 180;
    return r2(clamp((da / dt) * 1000, -2400, 2400));
}
/** The angle (degrees, 0 = up, clockwise) of a point from a centre. */
const angleFrom = (cx, cy, x, y) => r2(mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360));

var css = ":is(usa-candle,mo-candle,usa-lava-lamp,mo-lava-lamp,usa-breath-guide,mo-breath-guide,usa-houseplant,mo-houseplant,usa-lighthouse,mo-lighthouse,usa-tea-cup,mo-tea-cup,usa-pendulum-clock,mo-pendulum-clock,usa-moon-phase,mo-moon-phase,usa-pinwheel,mo-pinwheel){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-heart-monitor,mo-heart-monitor,usa-wind-chime,mo-wind-chime,usa-aquarium,mo-aquarium){display:block;min-width:0}.usa-quiet{--qk-ink:var(--mo-kit-ink,#26282c);--qk-paper:var(--mo-kit-paper,#ffffff);--qk-accent:var(--mo-kit-accent,#2f6fde);--qk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--qk-ink) 6%,var(--qk-paper)));--qk-line:var(--mo-kit-line,color-mix(in srgb,var(--qk-ink) 14%,transparent));--qk-mute:color-mix(in srgb,var(--qk-ink) 55%,transparent);--qk-radius:var(--mo-kit-radius,18px);--qk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--qk-ink) 45%,transparent));--qk-bw:var(--mo-kit-border-width,1px);--qk-bs:var(--mo-kit-border-style,solid);--qk-depth:1;position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:10px;color:var(--qk-ink);font:inherit;-webkit-tap-highlight-color:transparent}html[data-mo-breath=\"rest\"] .usa-quiet{--qk-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-quiet[data-breath] *{animation-play-state:paused!important}.usa-quiet[data-breath=\"still\"] *{animation:none!important}.usa-quiet *,.usa-quiet *::before,.usa-quiet *::after{box-sizing:border-box}:where(.usa-quiet button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-quiet :focus-visible{outline:2px solid var(--qk-accent);outline-offset:3px}.usa-quiet[data-disabled]{opacity:.55}.usa-quiet [disabled],.usa-quiet[data-disabled]{cursor:not-allowed}.usa-quiet-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-quiet-pill{padding:6px 12px;border-radius:999px;background:var(--qk-paper);border:var(--qk-bw) var(--qk-bs) var(--qk-line);font-size:.78em;line-height:1.3}.usa-quiet-pill[aria-pressed=\"true\"],.usa-quiet-pill[aria-checked=\"true\"]{background:var(--qk-ink);color:var(--qk-paper)}.usa-quiet-pill:disabled{opacity:.45}.usa-quiet-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px}.usa-quiet-note{font-size:.8em;color:var(--qk-mute);text-align:center}.usa-quiet-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-candle{--wax:var(--usa-candle-wax,#f3ead8);--flame:var(--usa-candle-flame,#ffb648)}.usa-candle-stage{position:relative;width:120px;height:190px;display:grid;justify-items:center;align-content:end;border-radius:var(--qk-radius);cursor:pointer}.usa-candle-glow{position:absolute;left:50%;top:calc(190px - 34px - var(--h) * 110px - 70px);width:150px;height:150px;margin-left:-75px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--flame) 38%,transparent),transparent);opacity:0;transition:opacity .5s;pointer-events:none}.usa-candle[data-lit] .usa-candle-glow{opacity:1;animation:usa-qk-glow var(--mo-breath-period,3s) var(--mo-breath-delay,0s) ease-in-out infinite}.usa-candle-body{position:relative;width:46px;height:calc(14px + var(--h) * 110px);border-radius:6px 6px 3px 3px;background:linear-gradient(90deg,color-mix(in srgb,var(--wax) 82%,#b89c74),var(--wax) 40%,color-mix(in srgb,var(--wax) 90%,#c4a67c));box-shadow:inset 0 -6px 10px rgb(0 0 0 / .05)}.usa-candle-body::before{content:'';position:absolute;left:6px;right:6px;top:0;height:6px;border-radius:50%;background:color-mix(in srgb,var(--wax) 88%,#a88a62)}.usa-candle-wick{position:absolute;left:50%;bottom:100%;width:2px;height:9px;margin-left:-1px;border-radius:1px;background:#2a2420}.usa-candle-flame{position:absolute;inset:0;transform-origin:50% 100%;transform:rotate(var(--lean,0deg)) scale(0);border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:radial-gradient(ellipse at 50% 78%,#fff 0 18%,#ffe39a 30%,var(--flame) 60%,color-mix(in srgb,var(--flame) 30%,transparent) 100%);filter:blur(.3px);transition:transform .25s cubic-bezier(.3,1.4,.5,1);pointer-events:none}.usa-candle[data-lit] .usa-candle-flame{transform:rotate(var(--lean,0deg)) scale(1)}.usa-candle[data-lit] .usa-candle-flame::after{content:'';position:absolute;inset:30% 30% 0;border-radius:50%;background:rgb(80 130 255 / .45);filter:blur(2px)}.usa-candle-flicker{position:absolute;left:50%;bottom:calc(100% + 6px);width:16px;height:30px;margin-left:-8px;transform-origin:50% 100%;pointer-events:none;animation:usa-qk-flicker var(--mo-breath-period,3s) var(--mo-breath-delay,0s) ease-in-out infinite}.usa-candle-dish{width:92px;height:12px;border-radius:0 0 46px 46px / 0 0 12px 12px;background:var(--usa-candle-dish,#b8bcc4)}.usa-candle-smoke{position:absolute;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:rgb(140 140 145 / .5);filter:blur(2px);pointer-events:none;animation:usa-candle-smoke 1.8s ease-out forwards}@keyframes usa-candle-smoke{to{transform:translate(var(--dx,6px),-80px) scale(4);opacity:0}}@keyframes usa-qk-flicker{0%,100%{transform:scale(1,calc(1 - .05 * var(--qk-depth)))}40%{transform:scale(calc(1 - .04 * var(--qk-depth)),calc(1 + .08 * var(--qk-depth)))}}@keyframes usa-qk-glow{0%,100%{opacity:calc(1 - .25 * var(--qk-depth))}40%{opacity:1}}.usa-lava{--lava:var(--usa-lava-lamp-wax,#ff5a3c);--water:var(--usa-lava-lamp-water,#ffb3a3)}.usa-lava-glass{display:block;width:120px;height:230px;overflow:visible}.usa-lava-liquid{fill:color-mix(in srgb,var(--water) 55%,#fff);transition:fill .8s}.usa-lava[data-on] .usa-lava-liquid{fill:var(--water)}.usa-lava-wax{fill:var(--lava)}.usa-lava-cap,.usa-lava-base{fill:var(--usa-lava-lamp-metal,#8c9199)}.usa-lava-bulb{fill:#fff3c4;opacity:0;transition:opacity .6s}.usa-lava[data-on] .usa-lava-bulb{opacity:1}.usa-lava-halo{position:absolute;left:50%;top:40px;width:200px;height:200px;margin-left:-100px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--lava) 30%,transparent),transparent);opacity:0;transition:opacity 1s;pointer-events:none}.usa-lava[data-on] .usa-lava-halo{opacity:1;animation:usa-qk-glow var(--mo-breath-period,6s) var(--mo-breath-delay,0s) ease-in-out infinite}.usa-lava-glass,.usa-lava .usa-quiet-row{position:relative}.usa-guide{--guide:var(--usa-breath-guide-color,var(--qk-accent))}.usa-guide-stage{position:relative;width:200px;height:200px;display:grid;place-items:center}.usa-guide-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--guide) calc(var(--p,0) * 1turn),var(--qk-line) 0);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(closest-side,transparent calc(100% - 4px),#000 calc(100% - 3px))}.usa-guide-disc{position:absolute;inset:18px;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--guide) 30%,var(--qk-paper)),color-mix(in srgb,var(--guide) 55%,var(--qk-paper)));transform:scale(calc(.45 + .55 * var(--s,.5)))}.usa-guide[data-idle] .usa-guide-disc{animation:usa-guide-idle var(--mo-breath-period,5.5s) var(--mo-breath-delay,0s) ease-in-out infinite}@keyframes usa-guide-idle{0%,100%{transform:scale(calc(.62 - .04 * var(--qk-depth)))}40%{transform:scale(calc(.62 + .06 * var(--qk-depth)))}}.usa-guide-face{position:relative;display:grid;justify-items:center;gap:2px;text-align:center}.usa-guide-word{font-size:1.15em;font-weight:600}.usa-guide-count{font-size:1.9em;font-weight:300;line-height:1}.usa-guide-round{font-size:.75em;color:var(--qk-mute)}.usa-heart{--trace:var(--usa-heart-monitor-trace,#4cff9a);--alarm:var(--usa-heart-monitor-alarm,#ff5a52);width:100%;max-width:520px;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;padding:12px;border-radius:var(--qk-radius);background:var(--usa-heart-monitor-screen,#0d1411);color:#dfe9e2;box-shadow:var(--qk-shadow)}.usa-heart-screen{display:block;width:100%;height:120px;border-radius:8px;background:repeating-linear-gradient(0deg,rgb(255 255 255 / .04) 0 1px,transparent 1px 20px),repeating-linear-gradient(90deg,rgb(255 255 255 / .04) 0 1px,transparent 1px 20px)}.usa-heart-side{display:grid;align-content:center;justify-items:center;gap:6px;min-width:110px}.usa-heart-rate{display:flex;align-items:baseline;gap:4px;color:var(--trace)}.usa-heart-rate b{font-size:2.4em;font-weight:500;line-height:1}.usa-heart-rate small{font-size:.7em;opacity:.75}.usa-heart-icon{display:inline-block;color:var(--trace);transition:transform .12s}.usa-heart-icon[data-beat]{transform:scale(1.3)}.usa-heart[data-alarm] :is(.usa-heart-rate,.usa-heart-icon){color:var(--alarm)}.usa-heart-flag{min-height:1.2em;font-size:.75em;font-weight:700;letter-spacing:.12em;color:var(--alarm)}.usa-heart[data-alarm] .usa-heart-flag{animation:usa-heart-blink 1s steps(1) infinite}@keyframes usa-heart-blink{50%{opacity:.25}}.usa-heart-side .usa-quiet-pill{background:transparent;border-color:rgb(255 255 255 / .25);color:inherit;min-width:32px}.usa-heart-spin{display:flex;gap:6px}@media (max-width:460px){.usa-heart{grid-template-columns:1fr}.usa-heart-side{grid-auto-flow:column;align-items:center}}.usa-plant{--leaf:var(--usa-houseplant-leaf,#4f9a55);--pot:var(--usa-houseplant-pot,#c8693f)}.usa-plant-stage{position:relative;width:150px;height:190px}.usa-plant-svg{display:block;width:150px;height:190px;overflow:visible}.usa-plant-sway{transform-origin:75px 132px;animation:usa-plant-sway var(--mo-breath-period,4.5s) var(--mo-breath-delay,0s) ease-in-out infinite}@keyframes usa-plant-sway{0%,100%{transform:rotate(calc(-1.2deg * var(--qk-depth)))}40%{transform:rotate(calc(1.6deg * var(--qk-depth)))}}.usa-plant-leaf{fill:var(--leaf);transform-box:fill-box;transition:transform 1.2s cubic-bezier(.3,1.2,.5,1),fill 1.2s}.usa-plant-leaf[data-side=\"l\"]{transform-origin:100% 100%;transform:rotate(calc(var(--droop,0) * -40deg))}.usa-plant-leaf[data-side=\"r\"]{transform-origin:0 100%;transform:rotate(calc(var(--droop,0) * 40deg))}.usa-plant[data-thirsty] .usa-plant-leaf{fill:color-mix(in srgb,var(--leaf) 70%,#b8a24a)}.usa-plant-stem{stroke:color-mix(in srgb,var(--leaf) 80%,#2a3a20);stroke-width:4;fill:none;stroke-linecap:round}.usa-plant-pot{fill:var(--pot)}.usa-plant-soil{fill:color-mix(in srgb,#5a3a22 calc(45% + var(--m,.5) * 55%),#b89470);transition:fill 1s}.usa-plant-drop{position:absolute;top:6px;width:6px;height:9px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:#5aa5e8;animation:usa-plant-drop .7s ease-in forwards;pointer-events:none}@keyframes usa-plant-drop{to{transform:translateY(112px);opacity:.2}}.usa-plant-meter{width:150px;height:6px;border-radius:3px;background:var(--qk-line);overflow:hidden}.usa-plant-meter i{display:block;height:100%;width:calc(min(1,var(--m,.5)) * 100%);background:#5aa5e8;transition:width .6s}.usa-plant[data-soggy] .usa-plant-meter i{background:#2f6fde}.usa-chime{--tube:var(--usa-wind-chime-tube,#c9ccd2);width:100%;max-width:440px}.usa-chime-stage{position:relative;width:100%;height:220px;touch-action:pan-y;cursor:crosshair}.usa-chime-bar{position:absolute;left:10%;right:10%;top:14px;height:10px;border-radius:5px;background:var(--usa-wind-chime-wood,#8a5a34)}.usa-chime-tube{position:absolute;top:24px;width:20px;margin-left:-10px;transform-origin:50% 0;transform:rotate(var(--a,0deg));display:grid;justify-items:center}.usa-chime-tube::before{content:'';width:1px;height:18px;background:var(--qk-mute)}.usa-chime-tube span{width:14px;height:var(--len);border-radius:7px;background:linear-gradient(90deg,color-mix(in srgb,var(--tube) 70%,#6e737b),#fff 40%,var(--tube) 60%,color-mix(in srgb,var(--tube) 75%,#5a5f66));box-shadow:0 4px 10px -6px rgb(0 0 0 / .4)}.usa-chime-tube[data-ring] span{filter:brightness(1.18)}.usa-chime-tube:focus-visible{outline-offset:1px}.usa-chime-sail{position:absolute;left:50%;top:24px;width:2px;height:150px;margin-left:-1px;background:var(--qk-mute);transform-origin:50% 0;animation:usa-chime-sail var(--mo-breath-period,5s) var(--mo-breath-delay,0s) ease-in-out infinite;pointer-events:none}.usa-chime-sail::after{content:'';position:absolute;left:-14px;bottom:-30px;width:30px;height:34px;border-radius:4px 4px 14px 14px;background:var(--usa-wind-chime-sail,#e7d6b8)}@keyframes usa-chime-sail{0%,100%{transform:rotate(calc(-2deg * var(--qk-depth) * var(--wind,.3)))}40%{transform:rotate(calc(3deg * var(--qk-depth) * var(--wind,.3)))}}.usa-house{--beam:var(--usa-lighthouse-beam,#fff6c8)}.usa-house-stage{position:relative;width:240px;height:220px;overflow:hidden;border-radius:var(--qk-radius);background:linear-gradient(var(--usa-lighthouse-sky,#1c2740),color-mix(in srgb,var(--usa-lighthouse-sky,#1c2740) 70%,#4b5f8c))}.usa-house-svg{position:absolute;inset:0;width:100%;height:100%}.usa-house-lamp{fill:#3a3f48;transition:fill .08s}.usa-house[data-on] .usa-house-lamp{fill:var(--lamp,var(--beam))}.usa-house-beam{opacity:0;transition:opacity .08s}.usa-house[data-on] .usa-house-beam{opacity:.85}.usa-house-sea{position:absolute;left:-20px;right:-20px;bottom:-6px;height:44px;border-radius:50% 50% 0 0 / 14px 14px 0 0;background:var(--usa-lighthouse-sea,#14324f);animation:usa-house-sea var(--mo-breath-period,5s) var(--mo-breath-delay,0s) ease-in-out infinite}.usa-house-sea + .usa-house-sea{bottom:-14px;opacity:.8;animation-direction:reverse}@keyframes usa-house-sea{0%,100%{transform:translate(calc(-6px * var(--qk-depth)),0)}40%{transform:translate(calc(6px * var(--qk-depth)),calc(-4px * var(--qk-depth)))}}.usa-house-code{font-size:.95em;font-weight:600}.usa-tea-stage{position:relative;width:200px;height:170px}.usa-tea-cup{position:absolute;left:30px;bottom:22px;width:120px;height:84px;border-radius:6px 6px 60px 60px / 6px 6px 70px 70px;background:var(--usa-tea-cup-china,#f6f3ee);box-shadow:inset 0 -8px 12px rgb(0 0 0 / .06),0 6px 12px -8px rgb(0 0 0 / .35);overflow:hidden}.usa-tea-handle{position:absolute;left:146px;bottom:60px;width:30px;height:34px;border:8px solid var(--usa-tea-cup-china,#f6f3ee);border-left:0;border-radius:0 18px 18px 0}.usa-tea-liquid{position:absolute;left:0;right:0;bottom:0;height:calc(var(--level,0) * 76px);background:color-mix(in srgb,var(--tea,#8a4a1c) calc(var(--shade,0) * 100%),#e9f2f5);transition:height .6s cubic-bezier(.3,1.1,.5,1)}.usa-tea-saucer{position:absolute;left:10px;right:10px;bottom:10px;height:16px;border-radius:50%;background:var(--usa-tea-cup-china,#f6f3ee);box-shadow:0 4px 8px -4px rgb(0 0 0 / .3)}.usa-tea-steam{position:absolute;left:60px;bottom:104px;width:60px;height:60px;opacity:var(--steam,0);transition:opacity 1.5s;pointer-events:none}.usa-tea-steam i{position:absolute;bottom:0;width:10px;height:46px;border-radius:50%;border-left:3px solid rgb(170 170 175 / .55);filter:blur(1.5px);animation:usa-tea-steam var(--mo-breath-period,4s) var(--mo-breath-delay,0s) ease-in-out infinite}.usa-tea-steam i:nth-child(1){left:8px}.usa-tea-steam i:nth-child(2){left:26px;animation-direction:reverse}.usa-tea-steam i:nth-child(3){left:44px}@keyframes usa-tea-steam{0%,100%{transform:translate(0,4px) skewX(calc(-8deg * var(--qk-depth)));opacity:.6}40%{transform:translate(calc(4px * var(--qk-depth)),calc(-6px * var(--qk-depth))) skewX(calc(10deg * var(--qk-depth)));opacity:1}}.usa-tea-read{display:flex;gap:10px;align-items:baseline}.usa-tea-temp{font-size:1.3em;font-weight:600}.usa-pclock{--case:var(--usa-pendulum-clock-case,#6b4428);--brass:var(--usa-pendulum-clock-brass,#c9a252)}.usa-pclock-case{position:relative;width:150px;height:250px;border-radius:76px 76px 14px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--case) 80%,#000),var(--case) 30%,color-mix(in srgb,var(--case) 85%,#000));box-shadow:var(--qk-shadow)}.usa-pclock-room{position:absolute;inset:-30px;z-index:-1;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--brass) 20%,transparent),transparent);animation:usa-qk-glow var(--mo-breath-period,6s) var(--mo-breath-delay,0s) ease-in-out infinite;pointer-events:none}.usa-pclock-face{position:absolute;left:11px;top:11px;width:128px;height:128px;border-radius:50%;background:var(--usa-pendulum-clock-face,#f7f2e6);box-shadow:inset 0 0 0 3px var(--brass)}.usa-pclock-face svg{width:100%;height:100%}.usa-pclock-hand{stroke:#20242a;stroke-linecap:round;transform-origin:64px 64px;transform:rotate(var(--a,0deg))}.usa-pclock-sec{stroke:#b23b2a}.usa-pclock-window{position:absolute;left:35px;right:35px;top:150px;bottom:14px;overflow:hidden;border-radius:40px 40px 8px 8px;background:color-mix(in srgb,var(--case) 55%,#000)}.usa-pclock-rod{position:absolute;left:50%;top:-6px;width:3px;height:76px;margin-left:-1.5px;background:var(--brass);transform-origin:50% 0;transform:rotate(var(--swing,0deg))}.usa-pclock-rod::after{content:'';position:absolute;left:-13px;bottom:-26px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f6deaa,var(--brass) 60%,color-mix(in srgb,var(--brass) 60%,#000))}.usa-pclock-spring{width:130px;height:6px;border-radius:3px;background:var(--qk-line);overflow:hidden}.usa-pclock-spring i{display:block;height:100%;width:calc(var(--k,0) * 100%);background:var(--brass);transition:width .3s}.usa-aqua{width:100%;max-width:520px}.usa-aqua-tank{position:relative;width:100%;aspect-ratio:16 / 9;overflow:hidden;border-radius:var(--qk-radius);border:3px solid color-mix(in srgb,var(--qk-ink) 25%,transparent);background:linear-gradient(var(--usa-aquarium-water,#7cc6df),color-mix(in srgb,var(--usa-aquarium-water,#7cc6df) 55%,#134a6a));cursor:pointer;touch-action:manipulation}.usa-aqua-sand{position:absolute;left:0;right:0;bottom:0;height:12%;background:var(--usa-aquarium-sand,#e3cf9d)}.usa-aqua-light{position:absolute;inset:0;background:repeating-linear-gradient(100deg,rgb(255 255 255 / .1) 0 18px,transparent 18px 60px);mix-blend-mode:soft-light;animation:usa-aqua-light var(--mo-breath-period,6s) var(--mo-breath-delay,0s) ease-in-out infinite;pointer-events:none}@keyframes usa-aqua-light{0%,100%{transform:translateX(calc(-10px * var(--qk-depth)))}40%{transform:translateX(calc(10px * var(--qk-depth)))}}.usa-aqua-weed{position:absolute;bottom:8%;width:10px;height:var(--h,40%);border-radius:6px 6px 0 0;background:var(--usa-aquarium-weed,#3f8f56);transform-origin:50% 100%;animation:usa-aqua-weed var(--mo-breath-period,6s) var(--mo-breath-delay,0s) ease-in-out infinite}@keyframes usa-aqua-weed{0%,100%{transform:rotate(calc(-4deg * var(--qk-depth)))}40%{transform:rotate(calc(5deg * var(--qk-depth)))}}.usa-aqua-fish{position:absolute;left:0;top:0;width:34px;height:20px;margin:-10px 0 0 -17px;transform:translate(var(--x),var(--y)) scaleX(var(--dir,1));will-change:transform;pointer-events:none}.usa-aqua-fish::before{content:'';position:absolute;left:8px;top:2px;width:26px;height:16px;border-radius:50%;background:var(--c,#ff8a3c)}.usa-aqua-fish::after{content:'';position:absolute;left:0;top:3px;border:7px solid transparent;border-left:10px solid var(--c,#ff8a3c);border-right:0;transform-origin:100% 50%;animation:usa-aqua-fin .45s ease-in-out infinite alternate}@keyframes usa-aqua-fin{to{transform:scaleY(.6)}}.usa-aqua-eye{position:absolute;right:6px;top:6px;width:4px;height:4px;border-radius:50%;background:#1b1b1d;z-index:1}.usa-aqua-flake{position:absolute;left:0;top:0;width:6px;height:4px;margin:-2px 0 0 -3px;border-radius:1px;background:#d3712a;transform:translate(var(--x),var(--y));pointer-events:none}.usa-aqua-bubble{position:absolute;bottom:10%;width:7px;height:7px;border-radius:50%;border:1px solid rgb(255 255 255 / .8);animation:usa-aqua-bubble 3.4s ease-in infinite;pointer-events:none}@keyframes usa-aqua-bubble{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(calc(-1 * var(--rise,200px)));opacity:0}}.usa-aqua-ripple{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2px solid rgb(255 255 255 / .7);animation:usa-aqua-ripple .6s ease-out forwards;pointer-events:none}@keyframes usa-aqua-ripple{to{transform:scale(4);opacity:0}}.usa-moon-disc{position:relative;width:180px;height:180px;display:grid;place-items:center;border-radius:50%;cursor:ew-resize;touch-action:pan-y}.usa-moon-halo{position:absolute;inset:-18px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--usa-moon-phase-light,#f4f0dc) 32%,transparent),transparent);animation:usa-qk-glow var(--mo-breath-period,6s) var(--mo-breath-delay,0s) ease-in-out infinite;pointer-events:none}.usa-moon-svg{position:relative;width:160px;height:160px}.usa-moon-dark{fill:var(--usa-moon-phase-dark,#2c3040)}.usa-moon-lit{fill:var(--usa-moon-phase-light,#f4f0dc)}.usa-moon-name{font-size:1.1em;font-weight:600}.usa-moon-facts{display:grid;grid-template-columns:auto auto;gap:2px 14px;font-size:.8em}.usa-moon-facts dt{color:var(--qk-mute)}.usa-moon-facts dd{margin:0}.usa-pin-stage{position:relative;width:180px;height:230px;display:grid;justify-items:center}.usa-pin-wheel{position:relative;width:160px;height:160px;border-radius:50%;cursor:grab;touch-action:none}.usa-pin-wheel:active{cursor:grabbing}.usa-pin-spin{width:100%;height:100%;transform:rotate(var(--r,0deg))}.usa-pin-breeze{width:100%;height:100%;animation:usa-pin-breeze var(--mo-breath-period,5s) var(--mo-breath-delay,0s) ease-in-out infinite}@keyframes usa-pin-breeze{0%,100%{transform:rotate(0deg)}40%{transform:rotate(calc(14deg * var(--qk-depth)))}}.usa-pin[data-spinning] .usa-pin-breeze{animation-play-state:paused}.usa-pin-stick{width:6px;height:84px;margin-top:-80px;border-radius:3px;background:var(--usa-pinwheel-stick,#b88a52)}.usa-pin-rpm{font-size:.85em}@media (prefers-reduced-motion:reduce){.usa-quiet,.usa-quiet *{transition:none!important;animation:none!important}}";

exports.SYNODIC = SYNODIC;
exports.TEAS = TEAS;
exports.angleFrom = angleFrom;
exports.beatMs = beatMs;
exports.breathDepthOf = breathDepthOf;
exports.chimeStep = chimeStep;
exports.clockAngles = clockAngles;
exports.crossedTubes = crossedTubes;
exports.css = css;
exports.ecgAt = ecgAt;
exports.fishStep = fishStep;
exports.flameLean = flameLean;
exports.flickSpeed = flickSpeed;
exports.guideAt = guideAt;
exports.heartAlarm = heartAlarm;
exports.lavaInit = lavaInit;
exports.lavaStep = lavaStep;
exports.leafDroop = leafDroop;
exports.lightOn = lightOn;
exports.lightWords = lightWords;
exports.linkQuietBreath = linkQuietBreath;
exports.moonAge = moonAge;
exports.moonLit = moonLit;
exports.moonPhaseName = moonPhaseName;
exports.moonShadePath = moonShadePath;
exports.nextMoon = nextMoon;
exports.pageBreath = pageBreath;
exports.parseBreathPattern = parseBreathPattern;
exports.parseChimes = parseChimes;
exports.parseClockTime = parseClockTime;
exports.parseLight = parseLight;
exports.pendulumAngle = pendulumAngle;
exports.qSvg = qSvg;
exports.quietBreathAt = quietBreathAt;
exports.quietBreathMode = quietBreathMode;
exports.quietSeeded = quietSeeded;
exports.rpmOf = rpmOf;
exports.sipWord = sipWord;
exports.soilAfter = soilAfter;
exports.soilWord = soilWord;
exports.spinDecay = spinDecay;
exports.steamLevel = steamLevel;
exports.steepShade = steepShade;
exports.strikeCount = strikeCount;
exports.teaTemp = teaTemp;
exports.waxAfter = waxAfter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/quiet-kit-34-DnPNg0In.cjs.map