'use strict';

var base = require('./base-Gf7P220y.cjs');
var pressFeel = require('./press-feel-z4Rt9gFY.cjs');
var restFeel = require('./rest-feel-CFuz4pEw.cjs');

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

var css = ":is(usa-compass,mo-compass,usa-barometer,mo-barometer,usa-rain-gauge,mo-rain-gauge,usa-anemometer,mo-anemometer,usa-sundial,mo-sundial,usa-campfire,mo-campfire,usa-star-finder,mo-star-finder,usa-lantern,mo-lantern,usa-binoculars,mo-binoculars,usa-firefly-jar,mo-firefly-jar){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-trail-map,mo-trail-map,usa-kite,mo-kite){display:block;min-width:0}.usa-field{--fk-ink:var(--mo-kit-ink,#23262b);--fk-paper:var(--mo-kit-paper,#ffffff);--fk-accent:var(--mo-kit-accent,#2f6fde);--fk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--fk-ink) 5%,var(--fk-paper)));--fk-line:var(--mo-kit-line,color-mix(in srgb,var(--fk-ink) 14%,transparent));--fk-mute:color-mix(in srgb,var(--fk-ink) 56%,transparent);--fk-radius:var(--mo-kit-radius,18px);--fk-shadow:var(--mo-kit-shadow,0 1px 2px color-mix(in srgb,var(--fk-ink) 10%,transparent),0 12px 28px -16px color-mix(in srgb,var(--fk-ink) 40%,transparent));--fk-light:#ffbf4d;position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:10px;color:var(--fk-ink);font:inherit;-webkit-tap-highlight-color:transparent}.usa-field *,.usa-field *::before,.usa-field *::after{box-sizing:border-box}:where(.usa-field button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-field :focus-visible{outline:2px solid var(--fk-accent);outline-offset:3px}.usa-field[data-disabled]{opacity:.55}.usa-field[data-disabled] *,.usa-field [disabled]{cursor:not-allowed}.usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-field-read{font-size:13px;color:var(--fk-mute);font-variant-numeric:tabular-nums;letter-spacing:.01em;text-align:center}.usa-field-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.usa-field-btn{min-height:34px;padding:0 14px;border-radius:999px;background:var(--fk-soft);border:1px solid var(--fk-line);font-size:13px;font-weight:550;touch-action:manipulation;user-select:none}.usa-field-btn:hover:not([disabled]){background:color-mix(in srgb,var(--fk-ink) 8%,var(--fk-paper))}.usa-field-btn[disabled]{opacity:.45}.usa-field-range{width:150px;accent-color:var(--fk-accent)}[role=\"slider\"]:where(.usa-field *){touch-action:none;user-select:none;cursor:grab}[role=\"slider\"]:where(.usa-field *):active{cursor:grabbing}.usa-field [data-mo-rest=\"glow\"]{animation:usa-field-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-field [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-field [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-field-rest{0%,100%{filter:brightness(calc(1 - .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{filter:brightness(calc(1 + .03 * var(--mo-rest-depth,1)));animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-compass-dial,.usa-barometer-dial,.usa-star-finder-wheel{position:relative;display:block;width:var(--size,168px);aspect-ratio:1;border-radius:50%;background:var(--fk-paper);box-shadow:var(--fk-shadow),inset 0 0 0 1px var(--fk-line)}.usa-field svg{display:block;width:100%;height:auto;overflow:visible}.usa-compass-face .ring,.usa-barometer-face .ring{fill:none;stroke:var(--fk-line)}.usa-compass-face .ticks line,.usa-barometer-face .ticks line,.usa-star-finder-disc .rim line{stroke:var(--fk-mute);stroke-width:1;stroke-linecap:round}.usa-compass-face .letters text{font-size:11px;font-weight:650;text-anchor:middle;fill:var(--fk-ink)}.usa-compass-face .letters text:first-child{fill:#d9442f}.usa-compass-needle{position:absolute;left:50%;top:50%;width:8px;height:64%;margin:-32% 0 0 -4px;rotate:var(--a,0deg)}.usa-compass-tip,.usa-compass-tail{position:absolute;left:0;width:8px;height:50%;clip-path:polygon(50% 0,100% 100%,0 100%)}.usa-compass-tip{top:0;background:var(--usa-compass-needle,#d9442f);box-shadow:0 0 10px color-mix(in srgb,var(--usa-compass-needle,#d9442f) 40%,transparent)}.usa-compass-tail{bottom:0;background:color-mix(in srgb,var(--fk-ink) 70%,var(--fk-paper));rotate:180deg}.usa-compass-cap,.usa-barometer-dial::after{position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px;border-radius:50%;background:var(--fk-paper);box-shadow:0 0 0 2px var(--fk-ink)}.usa-barometer-dial::after{content:\"\"}.usa-barometer-face .words text{font-size:7.5px;letter-spacing:.08em;text-anchor:middle;fill:var(--fk-mute);font-weight:600}.usa-barometer-hand,.usa-barometer-brass{position:absolute;left:50%;top:50%;transform-origin:50% 100%;rotate:var(--a,0deg)}.usa-barometer-hand{width:3px;height:40%;margin:-40% 0 0 -1.5px;border-radius:2px;background:var(--usa-barometer-hand,var(--fk-ink))}.usa-barometer-brass{width:2px;height:34%;margin:-34% 0 0 -1px;background:var(--usa-barometer-brass,#b8893b)}.usa-barometer-brass::before{content:\"\";position:absolute;left:50%;top:0;width:8px;height:8px;margin-left:-4px;border-radius:50%;border:2px solid var(--usa-barometer-brass,#b8893b)}.usa-barometer-glass{position:absolute;inset:6%;border-radius:50%;pointer-events:none;background:linear-gradient(145deg,color-mix(in srgb,#fff 55%,transparent),transparent 42%)}.usa-rain-gauge-tube{position:relative;width:46px;height:170px;border-radius:6px 6px 23px 23px;background:var(--usa-rain-gauge-glass,color-mix(in srgb,var(--fk-accent) 5%,var(--fk-paper)));box-shadow:var(--fk-shadow),inset 0 0 0 1px var(--fk-line);overflow:hidden}.usa-rain-gauge-water{position:absolute;left:0;right:0;bottom:0;height:calc(var(--f,0) * 92% + 4px);background:linear-gradient(180deg,color-mix(in srgb,var(--usa-rain-gauge-water,#3d8be8) 80%,#fff),var(--usa-rain-gauge-water,#3d8be8));opacity:.85}.usa-rain-gauge-water::before{content:\"\";position:absolute;left:0;right:0;top:-3px;height:6px;border-radius:50%;background:color-mix(in srgb,var(--usa-rain-gauge-water,#3d8be8) 55%,#fff)}.usa-rain-gauge-scale i{position:absolute;right:4px;bottom:calc(var(--f) * 92% + 4px);translate:0 50%;font:600 8px/1 ui-monospace,monospace;font-style:normal;color:var(--fk-mute);display:flex;align-items:center;gap:3px}.usa-rain-gauge-scale i::before{content:\"\";width:7px;height:1px;background:var(--fk-mute)}.usa-rain-gauge-drops i{position:absolute;left:var(--x);top:-8px;width:3px;height:9px;border-radius:2px;background:var(--usa-rain-gauge-water,#3d8be8);animation:usa-field-drop .55s cubic-bezier(.5,0,1,1) forwards}@keyframes usa-field-drop{to{transform:translateY(140px);opacity:0}}.usa-rain-gauge[data-full] .usa-rain-gauge-tube{box-shadow:var(--fk-shadow),inset 0 0 0 2px var(--usa-rain-gauge-water,#3d8be8)}.usa-anemometer-head{width:150px}.usa-anemometer-head .mast,.usa-anemometer-head .arms line{stroke:var(--fk-ink);stroke-width:2.5;stroke-linecap:round}.usa-anemometer-head .cup{fill:var(--usa-anemometer-cup,var(--fk-accent))}.usa-anemometer-head .hub{fill:var(--fk-paper);stroke:var(--fk-ink);stroke-width:2}.usa-sundial-plate{position:relative;display:block;width:var(--size,220px)}.usa-sundial-face .plate{fill:var(--usa-sundial-plate,color-mix(in srgb,#c7a060 18%,var(--fk-paper)));stroke:var(--fk-line)}.usa-sundial-face .hours line{stroke:var(--fk-mute);stroke-width:.8}.usa-sundial-face .hours text{font-size:8px;text-anchor:middle;fill:var(--fk-mute)}.usa-sundial-face .gnomon{fill:var(--fk-ink)}.usa-sundial-shadow{position:absolute;left:50%;top:92%;width:6px;height:calc(var(--l,.5) * 72%);margin-left:-3px;transform-origin:50% 0;rotate:calc(var(--a,0deg) + 180deg);border-radius:0 0 3px 3px;background:linear-gradient(var(--usa-sundial-shadow,color-mix(in srgb,var(--fk-ink) 35%,transparent)),transparent);pointer-events:none}.usa-campfire-pit{position:relative;width:150px;height:130px}.usa-campfire-logs{position:absolute;left:15px;right:15px;bottom:8px;height:30px}.usa-campfire-log{position:absolute;left:10%;right:10%;bottom:4px;height:12px;border-radius:6px;background:var(--usa-campfire-log,#7a5132);box-shadow:inset 0 -3px 0 color-mix(in srgb,#000 18%,transparent)}.usa-campfire-log:nth-child(1){rotate:14deg}.usa-campfire-log:nth-child(2){rotate:-14deg}.usa-campfire-log:nth-child(3){bottom:13px;left:22%;right:22%;display:none}.usa-campfire-logs[data-n=\"3\"] .usa-campfire-log:nth-child(3){display:block}.usa-campfire-embers{position:absolute;left:30px;right:30px;bottom:6px;height:24px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,#ff6a2b calc(var(--ember,0) * 100%),transparent),transparent);filter:blur(2px)}.usa-campfire-flames{position:absolute;left:50%;bottom:22px;width:70px;height:calc(20px + var(--heat,0) * 80px);margin-left:-35px;opacity:0;transform-origin:50% 100%;transition:opacity .4s,height .6s cubic-bezier(.22,1,.36,1)}.usa-campfire[data-lit] .usa-campfire-flames{opacity:1}.usa-campfire-flame{position:absolute;bottom:0;left:50%;width:42%;height:100%;margin-left:-21%;border-radius:50% 50% 45% 45% / 70% 70% 30% 30%;background:radial-gradient(ellipse at 50% 85%,#fff3c4,var(--usa-campfire-flame,#ffa42e) 40%,color-mix(in srgb,#ff5a1f 80%,transparent) 75%,transparent);transform-origin:50% 100%}.usa-campfire-flame:nth-child(2){left:30%;height:72%}.usa-campfire-flame:nth-child(3){left:70%;height:64%}.usa-campfire[data-lit] .usa-campfire-flame{animation:usa-field-lick 1.1s ease-in-out infinite alternate}.usa-campfire[data-lit] .usa-campfire-flame:nth-child(2){animation-duration:.9s;animation-delay:-.3s}.usa-campfire[data-lit] .usa-campfire-flame:nth-child(3){animation-duration:1.3s;animation-delay:-.6s}@keyframes usa-field-lick{from{scale:1 .9}to{scale:.94 1.06}}@media (prefers-reduced-motion:reduce){.usa-campfire .usa-campfire-flame{animation:none!important}.usa-campfire-flames{transition:none}}.usa-star-finder-wheel{background:var(--usa-star-finder-sky,#141a2e);overflow:hidden}.usa-star-finder-disc{rotate:var(--a,0deg)}.usa-star-finder-disc .sky{fill:var(--usa-star-finder-sky,#141a2e)}.usa-star-finder-disc .rim line{stroke:color-mix(in srgb,#fff 45%,transparent)}.usa-star-finder-disc .star{fill:color-mix(in srgb,#fff 32%,transparent)}.usa-star-finder-disc .star.up{fill:var(--usa-star-finder-star,#ffe9a8)}.usa-star-finder-disc .pole{fill:#fff}.usa-star-finder-horizon{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse 62% 56% at 50% 44%,transparent 98%,color-mix(in srgb,#000 55%,transparent) 100%)}.usa-star-finder-month{min-width:110px;text-align:center;font-weight:600;font-size:14px}.usa-star-finder-up{font-size:13px;max-width:230px;text-align:center}.usa-trail-map{display:grid;width:100%;max-width:420px}.usa-trail-map-map{position:relative;width:100%;border-radius:var(--fk-radius);background:color-mix(in srgb,#7fb069 12%,var(--fk-paper));box-shadow:var(--fk-shadow),inset 0 0 0 1px var(--fk-line);overflow:hidden}.usa-trail-map-art .ground{fill:color-mix(in srgb,#7fb069 22%,var(--fk-paper))}.usa-trail-map-art .trail{fill:none;stroke:var(--usa-trail-map-path,color-mix(in srgb,var(--fk-ink) 40%,transparent));stroke-width:2;stroke-dasharray:3 4;stroke-linecap:round;stroke-linejoin:round}.usa-trail-map-art .walked{fill:none;stroke:var(--usa-trail-map-walker,var(--fk-accent));stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:0 1}.usa-trail-map-art .walker{fill:var(--fk-paper);stroke:var(--usa-trail-map-walker,var(--fk-accent));stroke-width:3}.usa-trail-map-stops{position:absolute;inset:0;margin:0;padding:0;list-style:none}.usa-trail-map-stops li{position:absolute;left:var(--x);top:var(--y);translate:-50% -50%}.usa-trail-map-stop{display:grid;justify-items:center;gap:2px;padding:4px;border-radius:10px}.usa-trail-map-dot{width:10px;height:10px;border-radius:50%;background:var(--fk-paper);box-shadow:0 0 0 2px var(--fk-mute)}.usa-trail-map-stop[data-passed] .usa-trail-map-dot,.usa-trail-map-stop[aria-current] .usa-trail-map-dot{box-shadow:0 0 0 2px var(--usa-trail-map-walker,var(--fk-accent))}.usa-trail-map-name{font-size:11px;font-weight:600;white-space:nowrap;translate:0 12px;padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--fk-paper) 80%,transparent)}.usa-trail-map-stop[aria-current] .usa-trail-map-name{color:var(--usa-trail-map-walker,var(--fk-accent))}.usa-trail-map .usa-field-row{justify-content:space-between}.usa-lantern-lamp{position:relative;display:grid;justify-items:center;width:120px;padding:22px 0 8px;border-radius:var(--fk-radius);cursor:ns-resize;touch-action:none}.usa-lantern-pool{position:absolute;left:50%;top:62px;width:calc(var(--pool,0px) * 2);aspect-ratio:1;translate:-50% -50%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--usa-lantern-light,var(--fk-light)) calc(var(--glow,0) * 32%),transparent),transparent)}.usa-lantern-handle{width:34px;height:16px;border:3px solid var(--usa-lantern-frame,var(--fk-ink));border-bottom:0;border-radius:20px 20px 0 0}.usa-lantern-globe{position:relative;width:54px;height:70px;border-radius:26px;background:color-mix(in srgb,var(--usa-lantern-light,var(--fk-light)) calc(var(--glow,0) * 40%),color-mix(in srgb,var(--fk-paper) 70%,transparent));box-shadow:inset 0 0 0 2px var(--usa-lantern-frame,var(--fk-ink))}.usa-lantern-flame{position:absolute;left:50%;bottom:12px;width:14px;height:calc(6px + var(--glow,0) * 30px);margin-left:-7px;border-radius:50% 50% 45% 45% / 65% 65% 35% 35%;background:radial-gradient(ellipse at 50% 80%,#fff6cf,var(--usa-lantern-light,var(--fk-light)) 55%,transparent 80%);opacity:calc(var(--glow,0) * 4)}.usa-lantern-base{position:relative;width:66px;height:16px;border-radius:6px;background:var(--usa-lantern-frame,var(--fk-ink))}.usa-lantern-key{position:absolute;right:-10px;top:3px;width:10px;height:10px;border-radius:50%;background:#b8893b;rotate:var(--k,0deg)}.usa-lantern-key::after{content:\"\";position:absolute;left:4px;top:-2px;width:2px;height:14px;background:#7a5a24}.usa-kite{display:grid;width:100%;max-width:360px}.usa-kite-sky{border-radius:var(--fk-radius);background:linear-gradient(180deg,color-mix(in srgb,#8ec5ff 35%,var(--fk-paper)),var(--fk-paper));box-shadow:var(--fk-shadow),inset 0 0 0 1px var(--fk-line)}.usa-kite-art .line{fill:none;stroke:var(--usa-kite-line,color-mix(in srgb,var(--fk-ink) 45%,transparent));stroke-width:1}.usa-kite-art .sail{fill:var(--usa-kite-sail,#e2553f)}.usa-kite-art .spar{stroke:color-mix(in srgb,#000 30%,transparent);stroke-width:1;fill:none}.usa-kite-art .tail{fill:none;stroke:var(--usa-kite-sail,#e2553f);stroke-width:1.6;stroke-linecap:round}.usa-kite-art .reel{fill:var(--fk-ink)}.usa-kite-read{min-width:120px;padding:6px 10px;border-radius:10px;color:var(--fk-ink);font-weight:600}.usa-kite[data-grounded] .usa-kite-art .sail{opacity:.6}.usa-binoculars-view{width:220px;aspect-ratio:2;display:block;-webkit-mask:radial-gradient(circle at 30% 50%,#000 34%,transparent 35%),radial-gradient(circle at 70% 50%,#000 34%,transparent 35%);mask:radial-gradient(circle at 30% 50%,#000 34%,transparent 35%),radial-gradient(circle at 70% 50%,#000 34%,transparent 35%);background:#111}.usa-binoculars-scene{filter:blur(var(--blur,0px))}.usa-binoculars-scene .sky{fill:var(--usa-binoculars-sky,#cfe6f7)}.usa-binoculars-scene .hill{fill:#9cc28a}.usa-binoculars-scene .branch{fill:none;stroke:#6b4b33;stroke-width:4;stroke-linecap:round}.usa-binoculars-scene .bird{fill:#c4532f}.usa-binoculars-scene .beak{fill:#e3a33b}.usa-binoculars-scene .eye{fill:#111}.usa-binoculars-ring{position:relative;width:180px;height:30px;border-radius:15px;background:var(--usa-binoculars-body,#2b2f36);box-shadow:var(--fk-shadow);overflow:hidden}.usa-binoculars-grip{position:absolute;inset:0;background:repeating-linear-gradient(90deg,color-mix(in srgb,#fff 16%,transparent) 0 2px,transparent 2px 9px);background-position:calc(var(--turn,0%) * 3) 0}.usa-binoculars[data-sharp] .usa-field-read{color:var(--fk-accent)}.usa-firefly-jar-jar{position:relative;display:block;width:110px;height:150px;border-radius:22px}.usa-firefly-jar-lid{position:absolute;left:22px;right:22px;top:0;height:16px;border-radius:6px;background:color-mix(in srgb,var(--fk-ink) 70%,var(--fk-paper))}.usa-firefly-jar-glass{position:absolute;left:6px;right:6px;top:14px;bottom:0;border-radius:28px 28px 22px 22px;background:var(--usa-firefly-jar-glass,color-mix(in srgb,#1b2a3c 88%,transparent));box-shadow:var(--fk-shadow),inset 0 0 0 2px color-mix(in srgb,#fff 25%,transparent)}.usa-firefly-jar-glass i,.usa-firefly-jar-away i{position:absolute;left:var(--x);top:var(--y);width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--usa-firefly-jar-light,#d9ff6b);box-shadow:0 0 8px 2px color-mix(in srgb,var(--usa-firefly-jar-light,#d9ff6b) 60%,transparent);opacity:.8}.usa-firefly-jar-glass[data-mo-rest=\"glow\"] i{animation:usa-field-firefly var(--mo-rest-period,5500ms) calc(var(--mo-rest-delay,0ms) - var(--ph,0) * var(--mo-rest-period,5500ms)) infinite}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-firefly-jar-glass[data-mo-rest] i{animation-play-state:paused}@keyframes usa-field-firefly{0%,100%{opacity:calc(.8 - .5 * var(--mo-rest-depth,1))}40%{opacity:.95}}.usa-firefly-jar-away{position:absolute;left:6px;right:6px;top:14px;bottom:0;pointer-events:none}.usa-firefly-jar-away i{animation:usa-field-away 1.3s cubic-bezier(.3,.6,.4,1) forwards}.usa-firefly-jar-away i:nth-child(odd){--dx:30px}.usa-firefly-jar-away i:nth-child(even){--dx:-30px}@keyframes usa-field-away{to{transform:translate(var(--dx),-160px);opacity:0}}@media (prefers-reduced-motion:reduce){.usa-field [data-mo-rest],.usa-field [data-mo-rest] i,.usa-rain-gauge-drops i{animation:none!important}}";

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
exports.css = css;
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
exports.stopAt = stopAt;
exports.sunShadow = sunShadow;
exports.svgOf = svgOf;
exports.trailPoint = trailPoint;
exports.upNow = upNow;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.6.0/dist/chunks/field-kit-18-BsAeqAW9.cjs.map