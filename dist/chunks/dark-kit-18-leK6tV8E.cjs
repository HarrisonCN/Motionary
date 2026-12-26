'use strict';

/**
 * 18.9 "Darkroom": helpers shared by the twelve darkroom pieces (enlarger-timer, safelight, process-trays,
 * film-advance, step-wedge, negative-carrier, test-strip, lens-aperture, chem-thermometer, enlarging-easel,
 * paper-trimmer, paper-safe).
 *
 * Pure arithmetic first (f-stop timing, safelight filters, tray times, frame counters, the step wedge's densities,
 * orientations, test-strip series, apertures, time and temperature, easel borders, the trimmer's strips …), so it is
 * easy to test. The DOM side reuses the 18.6 field helpers: the 18.1 press (`fieldPress`), the 18.3 rest in light
 * (`fieldGlow`, family `glow`) and `fieldFollow` (a part follows its value on `spring.alive`, then stands still).
 * Original Motionary designs; nothing is taken from another library or site. Docs: docs/darkroom-18-9.md, demo
 * showcase/darkroom.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, fin(n, lo)));
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const mod = (n, m) => ((n % m) + m) % m;
/** Radio-group keys: arrows move to the next or previous choice and wrap, Home and End go to the ends. */
function radioKey(i, key, n) {
    if (key === 'ArrowRight' || key === 'ArrowDown')
        return mod(i + 1, n);
    if (key === 'ArrowLeft' || key === 'ArrowUp')
        return mod(i - 1, n);
    if (key === 'Home')
        return 0;
    if (key === 'End')
        return n - 1;
    return null;
}
/* ---------------------------------------------------------------- enlarger timer (f-stop timing) */
/** The shortest and longest time the timer sets, in seconds. */
const TIMER = /*#__PURE__*/ Object.freeze({ min: 0.5, max: 99.9 });
/** A time `thirds` thirds of a stop away from `base` seconds (f-stop timing: each stop doubles the light), to 0.1 s. */
const stopTime = (base, thirds) => r1(clamp(Math.max(0.1, fin(base, 12)) * 2 ** (Math.round(fin(thirds, 0)) / 3), TIMER.min, TIMER.max));
/** The thirds of a stop the timer can go either way from `base` before it hits its ends. */
function thirdsRange(base) {
    const b = Math.max(0.1, fin(base, 12));
    return [Math.ceil(3 * Math.log2(TIMER.min / b) - 1e-9), Math.floor(3 * Math.log2(TIMER.max / b) + 1e-9)];
}
/** `+1 1/3 stops`, `−1/3 stop`, `base`. */
function stopText(thirds) {
    const t = Math.round(fin(thirds, 0));
    if (!t)
        return 'base';
    const a = Math.abs(t), whole = Math.floor(a / 3), part = a % 3;
    const words = [whole ? String(whole) : '', part ? `${part}/3` : ''].filter(Boolean).join(' ');
    return `${t > 0 ? '+' : '−'}${words} ${a === 3 ? 'stop' : a < 3 ? 'stop' : 'stops'}`;
}
/** `12.0 s`. */
const secText = (s) => `${Math.max(0, fin(s, 0)).toFixed(1)} s`;
const SAFE_FILTERS = /*#__PURE__*/ Object.freeze([
    { id: 'amber', name: 'Amber', safe: ['vc', 'graded'] },
    { id: 'red', name: 'Red', safe: ['graded', 'ortho'] },
]);
const PAPER_WORDS = /*#__PURE__*/ Object.freeze({ vc: 'variable-contrast paper', graded: 'graded paper', ortho: 'ortho film' });
const filterIndex = (id) => Math.max(0, SAFE_FILTERS.findIndex((f) => f.id === String(id ?? '').trim().toLowerCase()));
const isSafe = (filter, paper) => (SAFE_FILTERS[filter] ?? SAFE_FILTERS[0]).safe.includes(paper);
const paperOf = (s) => (String(s ?? '').trim().toLowerCase() in PAPER_WORDS ? String(s).trim().toLowerCase() : 'vc');
const TRAYS = /*#__PURE__*/ Object.freeze([{ name: 'Developer', s: 60 }, { name: 'Stop', s: 15 }, { name: 'Fixer', s: 120 }]);
/** `trays="Developer:60, Stop:15, Fixer:120"` → 2 to 5 trays (anything else gives the default line). */
function parseTrays(s) {
    const out = [];
    for (const part of String(s ?? '').split(',')) {
        const m = /^\s*([^:]+?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
        if (m && +m[2] > 0)
            out.push({ name: m[1], s: +m[2] });
    }
    return out.length >= 2 && out.length <= 5 ? out : TRAYS.map((t) => ({ ...t }));
}
/** Seconds of bath after `dtMs` more at `speed` times real time (the demo runs at 10×). */
const bathAfter = (s, dtMs, speed = 10) => r1(Math.max(0, fin(s, 0)) + (Math.max(0, fin(dtMs, 0)) * Math.max(0.1, fin(speed, 10))) / 1000);
/** How far the image has come up in the developer (0–1): quick at first, then slower, all there at the full time. */
const imageUp = (s, need) => r2(clamp((1 - Math.exp((-3 * fin(s, 0)) / Math.max(1, need))) / (1 - Math.exp(-3)), 0, 1));
/** `1:05`. */
const mmss = (s) => {
    const t = Math.max(0, Math.round(fin(s, 0)));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
/* ---------------------------------------------------------------- film advance */
/** What the frame counter window shows: S before the first frame, the frame, then E once the roll is used. */
const frameLabel = (n, max = 36) => (fin(n, 0) <= 0 ? 'S' : fin(n, 0) > max ? 'E' : String(Math.round(fin(n, 0))));
/** The counter wheel's angle: 10° a frame. */
const counterAngle = (n) => Math.round(clamp(n, 0, 99) * 10);
/* ---------------------------------------------------------------- step wedge */
/** The density of step `i` (step 0 is clear) for steps `inc` apart. */
const densityAt = (i, inc = 0.15) => r2(Math.max(0, Math.round(fin(i, 0))) * Math.max(0.01, fin(inc, 0.15)));
/** The share of light a density lets through, in per cent (D = log10 of 1 / transmission). */
const transmission = (d) => {
    const t = 100 * 10 ** -Math.max(0, fin(d, 0));
    return t >= 10 ? Math.round(t) : t >= 1 ? r1(t) : r2(t);
};
/** The step under `f` (0–1 along the wedge of `n` equal steps). */
const stepAt = (f, n = 21) => Math.min(Math.max(2, n) - 1, Math.floor(clamp(f, 0, 1) * Math.max(2, n)));
/* ---------------------------------------------------------------- negative carrier */
/** Quarter turns either way (+90 is a quarter turn clockwise). */
const turnQuarter = (deg, d) => mod(Math.round(fin(deg, 0) / 90) * 90 + Math.sign(fin(d, 0)) * 90, 360);
function orientText(rot, flip) {
    const r = mod(Math.round(fin(rot, 0) / 90) * 90, 360);
    const turn = r === 0 ? 'Upright' : r === 180 ? 'Upside down' : r === 90 ? 'Turned 90° right' : 'Turned 90° left';
    return flip ? `${turn}, flipped` : turn;
}
/* ---------------------------------------------------------------- test strip */
/** The exposure of each band: half a stop apart (`stops`) or the same step each time (`linear`), to 0.1 s. */
function stripTimes(base, n = 6, mode = 'stops') {
    const b = clamp(base, 0.5, 60);
    const c = Math.round(clamp(n, 3, 10));
    return Array.from({ length: c }, (_, i) => r1(mode === 'linear' ? b * (i + 1) : b * 2 ** (i / 2)));
}
/** How dark a band prints (0–1) for its time against the longest: by the stops it gets, as a print does. */
const bandShade = (t, longest) => r2(clamp(0.12 + 0.8 * (Math.log2(Math.max(0.1, fin(t, 1))) / Math.max(0.1, Math.log2(Math.max(1.1, fin(longest, 2))))), 0, 1));
/* ---------------------------------------------------------------- lens aperture */
/** Whole stops on an enlarging lens. */
const F_STOPS = /*#__PURE__*/ Object.freeze([2.8, 4, 5.6, 8, 11, 16, 22]);
const fIndex = (f) => {
    const n = fin(Number(f), 8);
    let best = 0;
    for (let i = 1; i < F_STOPS.length; i++)
        if (Math.abs(F_STOPS[i] - n) < Math.abs(F_STOPS[best] - n))
            best = i;
    return best;
};
/** The time that gives the same exposure at stop `to` as `t` seconds at stop `from` (indexes into F_STOPS). */
const sameExposure = (t, from, to) => r1(Math.max(0, fin(t, 0)) * 2 ** (Math.round(fin(to, 0)) - Math.round(fin(from, 0))));
/** `f/5.6`. */
const fText = (i) => `f/${F_STOPS[clamp(Math.round(fin(i, 0)), 0, F_STOPS.length - 1)]}`;
/* ---------------------------------------------------------------- chemistry thermometer */
/** The usual working range for developer, °C. */
const WARM = /*#__PURE__*/ Object.freeze({ lo: 18, hi: 24 });
/** Developing time at `temp` °C for `at20` seconds at 20 °C: about 8 % shorter a degree warmer (a common rule of thumb). */
const devTimeAt = (at20, temp) => Math.round(Math.max(1, fin(at20, 540)) * Math.exp(-0.081 * (fin(temp, 20) - 20)));
function tempWord(temp) {
    const t = fin(temp, 20);
    return t < WARM.lo ? 'too cold' : t > WARM.hi ? 'too warm' : 'in range';
}
/* ---------------------------------------------------------------- enlarging easel */
/** Paper sizes in millimetres (width × height, portrait). */
const PAPERS = /*#__PURE__*/ Object.freeze({ '5x7': [127, 178], '8x10': [203, 254], '11x14': [279, 356], a4: [210, 297] });
function paperSize(s) {
    const k = String(s ?? '').trim().toLowerCase();
    if (k in PAPERS)
        return [PAPERS[k][0], PAPERS[k][1]];
    const m = /^(\d{2,3})\s*[x×]\s*(\d{2,3})$/.exec(k);
    return m ? [clamp(+m[1], 60, 600), clamp(+m[2], 60, 600)] : [203, 254];
}
/** The widest an image can be on a side of `paper` mm with at least `border` mm each side, and never under 40 mm. */
const easelMax = (paper, border) => Math.max(40, Math.round(fin(paper, 203) - 2 * Math.max(0, fin(border, 5))));
/** The border each side for an image of `img` mm centred on `paper` mm. */
const borderOf = (paper, img) => r1((fin(paper, 0) - fin(img, 0)) / 2);
/* ---------------------------------------------------------------- paper trimmer */
/** The narrowest strip the trimmer cuts, mm. */
const TRIM_MIN = 10;
/** What is left of a sheet `len` mm long after a strip of `w` mm is cut off, or null when the strip does not fit. */
const afterCut = (len, w) => (Math.round(fin(w, 0)) >= TRIM_MIN && Math.round(fin(w, 0)) < Math.round(fin(len, 0)) ? Math.round(fin(len, 0)) - Math.round(fin(w, 0)) : null);
/* ---------------------------------------------------------------- paper safe */
/** A box of paper holds 1 to 100 sheets. */
const sheetsOf = (n) => Math.round(clamp(Number(n ?? 25), 0, 100));
const sheetWord = (n) => (n === 1 ? '1 sheet' : `${Math.max(0, Math.round(fin(n, 0)))} sheets`);

exports.F_STOPS = F_STOPS;
exports.PAPER_WORDS = PAPER_WORDS;
exports.SAFE_FILTERS = SAFE_FILTERS;
exports.TRIM_MIN = TRIM_MIN;
exports.WARM = WARM;
exports.afterCut = afterCut;
exports.bandShade = bandShade;
exports.bathAfter = bathAfter;
exports.borderOf = borderOf;
exports.counterAngle = counterAngle;
exports.densityAt = densityAt;
exports.devTimeAt = devTimeAt;
exports.easelMax = easelMax;
exports.fIndex = fIndex;
exports.fText = fText;
exports.filterIndex = filterIndex;
exports.frameLabel = frameLabel;
exports.imageUp = imageUp;
exports.isSafe = isSafe;
exports.mmss = mmss;
exports.orientText = orientText;
exports.paperOf = paperOf;
exports.paperSize = paperSize;
exports.parseTrays = parseTrays;
exports.radioKey = radioKey;
exports.sameExposure = sameExposure;
exports.secText = secText;
exports.sheetWord = sheetWord;
exports.sheetsOf = sheetsOf;
exports.stepAt = stepAt;
exports.stopText = stopText;
exports.stopTime = stopTime;
exports.stripTimes = stripTimes;
exports.tempWord = tempWord;
exports.thirdsRange = thirdsRange;
exports.transmission = transmission;
exports.turnQuarter = turnQuarter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/dark-kit-18-leK6tV8E.cjs.map