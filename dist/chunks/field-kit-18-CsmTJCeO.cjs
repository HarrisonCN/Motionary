'use strict';

var base = require('./base-Gf7P220y.cjs');
var pressFeel = require('./press-feel-z4Rt9gFY.cjs');
var restFeel = require('./rest-feel-DyixWZBl.cjs');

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
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const fclamp = (n, lo, hi) => Math.min(hi, Math.max(lo, fin(n, lo)));
/** Rounds to two decimals; never returns -0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const mod = (n, m) => ((n % m) + m) % m;
const RAD = Math.PI / 180;
/* ---------------------------------------------------------------- the spring */
/** `spring.alive` of the 18 tokens (stiffness 140, damping 18, mass 1): about 3 % overshoot. */
const FIELD_SPRING = /*#__PURE__*/ Object.freeze({ stiffness: 140, damping: 18, mass: 1 });
/** One step of a spring towards `target` (semi-implicit Euler in 4 ms slices). Returns `[x, v]` (v in units per second). */
function springStep(x, v, target, dtMs, s = FIELD_SPRING) {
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
const springSettled = (x, v, target, eps = 0.01) => Math.abs(x - target) < eps && Math.abs(v) < eps * 10;
/* ---------------------------------------------------------------- headings */
const POINTS = /*#__PURE__*/ Object.freeze(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
const POINT_WORDS = /*#__PURE__*/ Object.freeze(['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']);
/** A bearing in 0–359 (whole degrees). */
const normDeg = (d) => mod(Math.round(fin(d, 0)), 360);
/** The nearest of the eight points (0 = N … 7 = NW). */
const pointOf = (deg) => Math.round(mod(fin(deg, 0), 360) / 45) % 8;
/** "NE 45°". */
const headingText = (deg) => `${POINTS[pointOf(deg)]} ${normDeg(deg)}°`;
/** The shortest signed turn from `from` to `to`, in (-180, 180]. */
function turnDelta(from, to) {
    const d = mod(fin(to, 0) - fin(from, 0), 360);
    return d > 180 ? d - 360 : d;
}
/** The angle of the point (x, y) around (cx, cy): 0 up, clockwise, 0 ≤ a < 360. */
const angleAt = (cx, cy, x, y) => r2(mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360));
/* ---------------------------------------------------------------- barometer */
const BARO = /*#__PURE__*/ Object.freeze({ min: 950, max: 1050 });
/** The word on an aneroid dial for a pressure in hPa. */
function baroWord(hPa) {
    const p = fin(hPa, 1013);
    return p < 975 ? 'Stormy' : p < 995 ? 'Rain' : p < 1015 ? 'Change' : p < 1035 ? 'Fair' : 'Very dry';
}
/** The hand's angle for a pressure: -135° at 950 hPa to +135° at 1050 hPa. */
const baroAngle = (hPa) => r2(-135 + ((fclamp(hPa, BARO.min, BARO.max) - BARO.min) / (BARO.max - BARO.min)) * 270);
/** Where the pressure went since the brass hand was set. */
function baroTrend(now, set, eps = 0.5) {
    if (set === null || !Number.isFinite(set))
        return 'steady';
    const d = fin(now, 0) - set;
    return d > eps ? 'rising' : d < -eps ? 'falling' : 'steady';
}
/* ---------------------------------------------------------------- rain gauge */
/** Add `add` mm to a gauge holding `mm`; it holds `max` at most and the rest runs over. */
function rainAfter(mm, add, max) {
    const cap = Math.max(1, fin(max, 50));
    const sum = Math.max(0, fin(mm, 0)) + Math.max(0, fin(add, 0));
    return { mm: r2(Math.min(cap, sum)), over: r2(Math.max(0, sum - cap)) };
}
/** How a day's rain reads. */
function rainWord(mm) {
    const m = fin(mm, 0);
    return m <= 0 ? 'Dry' : m < 2.5 ? 'A light shower' : m < 10 ? 'Moderate rain' : m < 30 ? 'Heavy rain' : 'Very heavy rain';
}
/* ---------------------------------------------------------------- anemometer */
const BEAUFORT_TOP = [0.5, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
const BEAUFORT_NAMES = /*#__PURE__*/ Object.freeze(['Calm', 'Light air', 'Light breeze', 'Gentle breeze', 'Moderate breeze', 'Fresh breeze', 'Strong breeze', 'Near gale', 'Gale', 'Strong gale', 'Storm', 'Violent storm', 'Hurricane force']);
/** The Beaufort force (0–12) for a wind speed in m/s. */
function beaufort(ms) {
    const v = Math.max(0, fin(ms, 0));
    let f = 0;
    while (f < BEAUFORT_TOP.length && v >= BEAUFORT_TOP[f])
        f++;
    return f;
}
/** Turns a minute of three cups on 7 cm arms: the cups go round at about a third of the wind speed. */
const cupRpm = (ms) => Math.round(((Math.max(0, fin(ms, 0)) / 3) / (2 * Math.PI * 0.07)) * 60);
/** The spin's rate after `dtMs` on its way to `target` (the cups have inertia: about 0.9 s to get most of the way). */
const spinToward = (rate, target, dtMs, tau = 900) => r2(target + (fin(rate, 0) - target) * Math.exp(-Math.max(0, fin(dtMs, 0)) / tau));
/** A gust of `peak` m/s, `ms` into it: up at once, gone after `len` ms. */
const gustAt = (ms, peak, len = 3000) => (ms < 0 || ms >= len ? 0 : r2(peak * Math.pow(1 - ms / len, 1.6)));
/* ---------------------------------------------------------------- sundial */
/**
 * A horizontal sundial at latitude `lat`: the hour line of solar time `hour` (tan θ = sin φ · tan 15°·(h − 12)), and how
 * long the shadow is on the day of an equinox (0 at noon on the equator, 1 for a sun 10° up or lower). Night: `null`.
 */
function sunShadow(hour, lat = 50) {
    const h = fin(hour, 12);
    const H = (h - 12) * 15;
    if (Math.abs(H) >= 90)
        return null;
    const phi = fclamp(lat, -66, 66) * RAD;
    let angle = Math.atan(Math.sin(Math.abs(phi)) * Math.tan(H * RAD)) / RAD;
    if (phi < 0)
        angle = -angle;
    const alt = Math.asin(Math.cos(phi) * Math.cos(H * RAD)) / RAD;
    const length = fclamp(Math.tan(10 * RAD) / Math.tan(Math.max(10, alt) * RAD), 0, 1);
    return { angle: r2(angle), length: r2(length) };
}
/** "14:30" for minutes after midnight. */
const clockText = (minutes) => {
    const m = mod(Math.round(fin(minutes, 0)), 1440);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
/* ---------------------------------------------------------------- campfire */
/** The heat left after `dtMs` of burning, for a fire that burns one full load in `burnMin` minutes. */
const heatAfter = (heat, dtMs, burnMin) => Math.max(0, fin(heat, 0) - Math.max(0, fin(dtMs, 0)) / (Math.max(0.1, fin(burnMin, 10)) * 60000));
/** One more log: about a third of a full load. */
const addLog = (heat) => r2(Math.min(1, Math.max(0, fin(heat, 0)) + 0.34));
/** How the fire reads. */
function fireWord(heat, lit, ember = 0) {
    if (!lit)
        return ember > 0.05 ? 'Embers' : 'Out';
    const h = fin(heat, 0);
    return h < 0.25 ? 'Low' : h < 0.65 ? 'Steady' : 'Roaring';
}
/** Embers cool over about a minute after the fire is put out. */
const emberAfter = (ember, dtMs) => Math.max(0, fin(ember, 0) - Math.max(0, fin(dtMs, 0)) / 60000);
/* ---------------------------------------------------------------- star finder */
/** Twelve bright constellations by their centre (right ascension in hours, declination in degrees). */
const SKY = /*#__PURE__*/ Object.freeze([
    { name: 'Andromeda', ra: 0.8, dec: 38 }, { name: 'Cassiopeia', ra: 1, dec: 60 }, { name: 'Taurus', ra: 4.7, dec: 15 },
    { name: 'Orion', ra: 5.6, dec: 5 }, { name: 'Gemini', ra: 7.1, dec: 22 }, { name: 'Leo', ra: 10.7, dec: 15 },
    { name: 'Ursa Major', ra: 11.3, dec: 55 }, { name: 'Boötes', ra: 14.7, dec: 31 }, { name: 'Scorpius', ra: 16.9, dec: -27 },
    { name: 'Lyra', ra: 18.8, dec: 36 }, { name: 'Cygnus', ra: 20.6, dec: 42 }, { name: 'Pegasus', ra: 22.7, dec: 20 },
]);
/** Day of the year (1–366) for a month (1–12) and day. */
function dayOfYear(month, day) {
    const m = fclamp(Math.round(fin(month, 1)), 1, 12), d = fclamp(Math.round(fin(day, 1)), 1, 31);
    const start = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    return start[m - 1] + d;
}
/**
 * Local sidereal time in hours, close enough for a planisphere: it is about 0 h at local midnight near 21 September and
 * gains about 2 hours a month (3 min 56 s a day). `hour` is local time, 0–24.
 */
const siderealHours = (doy, hour) => r2(mod(fin(hour, 0) + (fin(doy, 264) - 264.4) * (24 / 365.2422), 24));
/** The constellations above 15° at latitude `lat` for sidereal time `lst`, highest first. */
function upNow(lst, lat = 50) {
    const phi = fclamp(lat, -89, 89) * RAD;
    return SKY.map((c) => {
        const H = (fin(lst, 0) - c.ra) * 15 * RAD;
        const alt = Math.asin(Math.sin(phi) * Math.sin(c.dec * RAD) + Math.cos(phi) * Math.cos(c.dec * RAD) * Math.cos(H)) / RAD;
        return { name: c.name, alt: Math.round(alt) };
    }).filter((c) => c.alt > 15).sort((a, b) => b.alt - a.alt);
}
/* ---------------------------------------------------------------- trail map */
/** The stops of a trail from a list ("Car park, Bridge, Lake, Summit"): 2 to 9 names. */
function parseStops(s) {
    const list = String(s ?? '').split(/[,|]/).map((x) => x.trim()).filter(Boolean).slice(0, 9);
    return list.length >= 2 ? list : ['Start', 'Bridge', 'Lake', 'Summit'];
}
/** The trail itself: a winding line across a 320 × 140 map. */
const TRAIL = /*#__PURE__*/ Object.freeze([[18, 118], [64, 104], [96, 70], [138, 92], [178, 112], [214, 78], [236, 40], [276, 52], [302, 24]]);
/** The point at `f` (0–1) of the way along the trail, by length. */
function trailPoint(f, pts = TRAIL) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++)
        total += seg[i - 1] = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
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
const stopAt = (i, n) => (n > 1 ? fclamp(i / (n - 1), 0, 1) : 0);
/* ---------------------------------------------------------------- lantern */
/** The lantern at `level` (0–100): the radius of its pool of light (px) and how bright the flame is (0–1). */
function lanternLight(level) {
    const l = fclamp(level, 0, 100) / 100;
    return { radius: Math.round(l <= 0 ? 0 : 24 + 96 * Math.sqrt(l)), light: r2(l) };
}
/** The level after a key: arrows ±5, Page Up / Down ±20, Home 0, End 100; `null` for any other key. */
function levelKey(level, key, step = 5) {
    const l = fclamp(level, 0, 100);
    const d = key === 'ArrowUp' || key === 'ArrowRight' ? step : key === 'ArrowDown' || key === 'ArrowLeft' ? -step : key === 'PageUp' ? 20 : key === 'PageDown' ? -20 : null;
    if (key === 'Home')
        return 0;
    if (key === 'End')
        return 100;
    return d === null ? null : fclamp(l + d, 0, 100);
}
/* ---------------------------------------------------------------- kite */
/** How high a kite flies (m) on `line` metres in a wind of `wind` m/s: no lift below 2 m/s, up to 60° in a good wind. */
function kiteHeight(line, wind) {
    const w = Math.max(0, fin(wind, 0));
    if (w < 2)
        return 0;
    const deg = Math.min(60, 20 + (w - 2) * 5);
    return Math.round(Math.max(0, fin(line, 0)) * Math.sin(deg * RAD));
}
/** Metres per repeat while a reel button is held: it speeds up from 1 to 5. */
const reelStep = (repeats) => Math.min(5, 1 + Math.floor(Math.max(0, fin(repeats, 0)) / 4));
/* ---------------------------------------------------------------- binoculars */
/** The blur (px) when the focus ring stands at `focus` m and the subject is at `target` m (by dioptres, as a lens does). */
function blurFor(focus, target) {
    const f = Math.max(1, fin(focus, 1)), t = Math.max(1, fin(target, 1));
    return r2(Math.min(12, Math.abs(1 / f - 1 / t) * 60));
}
/** In focus: under half a pixel of blur. */
const isSharp = (focus, target) => blurFor(focus, target) < 0.5;
/** The focus ring's scale: 2 m to infinity on a log scale, as a position 0–1 and back. */
const focusOf = (pos) => Math.round(Math.min(500, 2 * Math.pow(250, fclamp(pos, 0, 1))));
const posOf = (focus) => r2(Math.log(fclamp(focus, 2, 500) / 2) / Math.log(250));
/* ---------------------------------------------------------------- firefly jar */
/** Where firefly `i` sits in the jar, as percentages: always the same place for the same `i`, never moving at rest. */
function fireflySpot(i) {
    const a = mod(Math.sin((i + 1) * 12.9898) * 43758.5453, 1);
    const b = mod(Math.sin((i + 1) * 78.233) * 12345.6789, 1);
    return [Math.round(18 + a * 64), Math.round(30 + b * 54)];
}
/** Firefly `i` glows at its own point of the page breath: a fraction of the period, so they never all glow at once. */
const fireflyPhase = (i) => r2(mod(i * 0.618034, 1));
/* ---------------------------------------------------------------- DOM helpers */
/** Elements and text (no HTML parsing). */
function el(tag, cls = '', text) {
    const e = document.createElement(tag);
    if (cls)
        e.className = cls;
    if (text !== undefined)
        e.textContent = text;
    return e;
}
/** A fixed SVG drawing (markup written in this file, never user text). */
function svgOf(markup, cls, box) {
    const t = document.createElement('template');
    t.innerHTML = `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${markup}</svg>`;
    return t.content.firstElementChild;
}
/** A visually hidden live region. */
function liveNote() {
    const o = el('output', 'usa-field-sr');
    o.setAttribute('aria-live', 'polite');
    return o;
}
/** The 18.1 press on every part that matches `sel` (and is not disabled). Sliders pass `keys: []`. */
function fieldPress(host, sel, opts = {}) {
    pressFeel.pressFeel(host, (e) => {
        const t = e.target?.closest?.(sel);
        return t && host.contains(t) && !t.disabled && t.getAttribute('aria-disabled') !== 'true' ? t : null;
    }, opts);
}
/** The 18.3 rest in light (family `glow`) for a part that gives off light while `live()` says so. Returns the re-read. */
const fieldGlow = (host, part, live) => restFeel.restFeel(host, part, 'glow', live, { offscreen: true });
/**
 * A value that follows its target on `spring.alive` on the shared frame scheduler, calling `apply(x)` each frame. Under
 * reduced motion (and without frames) it is set at once. `wrap` (e.g. 360) turns the shortest way round.
 */
function fieldFollow(host, apply, x0, wrap = 0) {
    let x = x0, v = 0, target = x0, id = 0, last = 0;
    const stop = () => {
        if (id)
            base.caf(id);
        id = 0;
    };
    const frame = (t) => {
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
        id = base.raf(frame, host);
    };
    host.onCleanup(stop);
    apply(x);
    return {
        get x() {
            return x;
        },
        set(n) {
            stop();
            x = target = n;
            v = 0;
            last = 0;
            apply(x);
        },
        to(n) {
            target = wrap ? x + turnDelta(x, n) : n;
            if (host.reduced || typeof requestAnimationFrame === 'undefined')
                return this.set(wrap ? mod(target, wrap) : target);
            if (!id) {
                last = 0;
                id = base.raf(frame, host);
            }
        },
    };
}
/** Pointer drag on `area`: `fn(x, y, phase)` with coordinates relative to its box. Captures the pointer. */
function fieldDrag(host, area, fn, enabled = () => true) {
    let id = null;
    const at = (e, phase) => {
        const r = area.getBoundingClientRect();
        fn(e.clientX - r.left, e.clientY - r.top, phase, r);
    };
    host.listen(area, 'pointerdown', (e) => {
        if (!enabled() || (e.button ?? 0) !== 0)
            return;
        id = e.pointerId ?? 1;
        try {
            area.setPointerCapture?.(id);
        }
        catch {
            /* not capturable (synthetic event) */
        }
        e.preventDefault?.();
        at(e, 'start');
    });
    host.listen(area, 'pointermove', (e) => {
        if (id !== null && (e.pointerId ?? 1) === id)
            at(e, 'move');
    });
    const end = (e) => {
        if (id === null || (e.pointerId ?? 1) !== id)
            return;
        id = null;
        at(e, 'end');
    };
    host.listen(area, 'pointerup', end);
    host.listen(area, 'pointercancel', end);
}
/** While `btn` is held (pointer, Space or Enter), `fn(repeats)` runs at once, then again every `every` ms after `first`. */
function fieldHold(host, btn, fn, first = 400, every = 120) {
    let t = 0, n = 0, by = '', keyed = false;
    const stop = () => {
        clearTimeout(t);
        t = 0;
        by = '';
    };
    const go = (src) => {
        if (btn.disabled || by)
            return;
        by = src;
        n = 0;
        fn(n++);
        const again = () => {
            fn(n++);
            t = window.setTimeout(again, every);
        };
        t = window.setTimeout(again, first);
    };
    host.listen(btn, 'pointerdown', (e) => (e.button ?? 0) === 0 && go('p'));
    host.listen(btn, 'pointerup', () => by === 'p' && stop());
    host.listen(btn, 'pointerleave', () => by === 'p' && stop());
    host.listen(btn, 'pointercancel', () => by === 'p' && stop());
    host.listen(btn, 'keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            go('k');
        }
    });
    host.listen(btn, 'keyup', (e) => {
        if ((e.key !== ' ' && e.key !== 'Enter') || by !== 'k')
            return;
        stop();
        // a button fires its own click (detail 0) right after Space comes up: that click belongs to this key press
        keyed = true;
        setTimeout(() => (keyed = false), 0);
    });
    host.listen(btn, 'blur', stop);
    // a click with no pointer and no key behind it (a screen reader, a script): one step
    host.listen(btn, 'click', (e) => e.detail === 0 && !by && !keyed && !btn.disabled && fn(0));
    host.onCleanup(stop);
}
/** Slider keys for a value between `min` and `max`: arrows ± `step`, Page Up / Down ± `page`, Home, End. */
function sliderKey(value, key, min, max, step, page) {
    const d = key === 'ArrowUp' || key === 'ArrowRight' ? step : key === 'ArrowDown' || key === 'ArrowLeft' ? -step : key === 'PageUp' ? page : key === 'PageDown' ? -page : null;
    if (key === 'Home')
        return min;
    if (key === 'End')
        return max;
    return d === null ? null : fclamp(value + d, min, max);
}
/** The ARIA of a slider part. */
function ariaSlider(part, label, value, min, max, text) {
    part.setAttribute('role', 'slider');
    part.setAttribute('aria-label', label);
    part.setAttribute('aria-valuemin', String(min));
    part.setAttribute('aria-valuemax', String(max));
    part.setAttribute('aria-valuenow', String(value));
    part.setAttribute('aria-valuetext', text);
}

exports.BARO = BARO;
exports.BEAUFORT_NAMES = BEAUFORT_NAMES;
exports.POINT_WORDS = POINT_WORDS;
exports.SKY = SKY;
exports.TRAIL = TRAIL;
exports.addLog = addLog;
exports.angleAt = angleAt;
exports.ariaSlider = ariaSlider;
exports.baroAngle = baroAngle;
exports.baroTrend = baroTrend;
exports.baroWord = baroWord;
exports.beaufort = beaufort;
exports.blurFor = blurFor;
exports.clockText = clockText;
exports.cupRpm = cupRpm;
exports.dayOfYear = dayOfYear;
exports.el = el;
exports.emberAfter = emberAfter;
exports.fclamp = fclamp;
exports.fieldDrag = fieldDrag;
exports.fieldFollow = fieldFollow;
exports.fieldGlow = fieldGlow;
exports.fieldHold = fieldHold;
exports.fieldPress = fieldPress;
exports.fireWord = fireWord;
exports.fireflyPhase = fireflyPhase;
exports.fireflySpot = fireflySpot;
exports.focusOf = focusOf;
exports.gustAt = gustAt;
exports.headingText = headingText;
exports.heatAfter = heatAfter;
exports.isSharp = isSharp;
exports.kiteHeight = kiteHeight;
exports.lanternLight = lanternLight;
exports.levelKey = levelKey;
exports.liveNote = liveNote;
exports.normDeg = normDeg;
exports.parseStops = parseStops;
exports.pointOf = pointOf;
exports.posOf = posOf;
exports.rainAfter = rainAfter;
exports.rainWord = rainWord;
exports.reelStep = reelStep;
exports.siderealHours = siderealHours;
exports.sliderKey = sliderKey;
exports.spinToward = spinToward;
exports.springStep = springStep;
exports.stopAt = stopAt;
exports.sunShadow = sunShadow;
exports.svgOf = svgOf;
exports.trailPoint = trailPoint;
exports.upNow = upNow;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/chunks/field-kit-18-CsmTJCeO.cjs.map