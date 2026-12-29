'use strict';

/**
 * Pure arithmetic of <mo-watch-crown> (watch-crown.ts): parsing and writing a time, the gear train of a watch (the hour
 * hand turns at 1/12 of the minute hand, the day disc at 1/24 of it), the light on the two facets of a hand, the crown
 * roll and the fling after a turn of the crown. Kept apart from the DOM so the numbers are easy to test.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const mod = (n, m) => ((n % m) + m) % m;
/** Rounds to three decimals; never returns -0. */
const r3 = (n) => Math.round(n * 1000) / 1000 + 0;
const DAY = 1440;
/** The friction's time constant (ms) of a flick of the crown. */
const FLING_TAU = 180;
/** "HH:MM" (24 h, also "H:MM" and "HHMM") to minutes after midnight; `fallback` when it is not a time. */
function parseTime(s, fallback = 10 * 60 + 10) {
    const m = String(s ?? '').trim().match(/^(\d{1,2}):?(\d{2})$/);
    if (!m)
        return fallback;
    const h = Number(m[1]), mi = Number(m[2]);
    return h > 23 || mi > 59 ? fallback : h * 60 + mi;
}
/** Minutes (any number, wraps round the day) to "HH:MM". */
function timeValue(minutes) {
    const t = mod(Math.round(fin(minutes, 0)), DAY);
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}
/** The reading: `{ time, meridiem }`, "7:05" + "AM" on a 12-hour clock, "07:05" + "" on a 24-hour one. */
function timeText(minutes, clock = 12) {
    const t = mod(Math.round(fin(minutes, 0)), DAY);
    const h = Math.floor(t / 60), mi = String(t % 60).padStart(2, '0');
    if (clock === 24)
        return { time: `${String(h).padStart(2, '0')}:${mi}`, meridiem: '' };
    return { time: `${h % 12 || 12}:${mi}`, meridiem: h < 12 ? 'AM' : 'PM' };
}
/** The whole reading as one phrase (aria-valuetext, the live note). */
const timePhrase = (minutes, clock = 12) => {
    const { time, meridiem } = timeText(minutes, clock);
    return meridiem ? `${time} ${meridiem}` : time;
};
/**
 * The gear train. `minutes` may run past a day or below zero while it is being set; the hands only care about the angle.
 * minute hand: 6° a minute; hour hand: 0.5° a minute (one turn in 12 h); day disc: 0.25° a minute (one turn in 24 h).
 */
function handAngles(minutes) {
    const m = fin(minutes, 0);
    return { minute: r3(mod(m * 6, 360)), hour: r3(mod(m * 0.5, 360)), day: r3(mod(m * 0.25, 360)) };
}
/** The nearest whole `step` (minutes, 1 to 60) to `minutes`. */
const snapMinutes = (minutes, step = 1) => {
    const s = Math.min(60, Math.max(1, Math.round(fin(step, 1))));
    return Math.round(fin(minutes, 0) / s) * s;
};
/** How many hour marks the minute hand passed going from `from` to `to` (for one detent tick each). */
const hoursCrossed = (from, to) => Math.abs(Math.floor(fin(to, 0) / 60) - Math.floor(fin(from, 0) / 60));
/**
 * The light on the two facets of a dauphine hand pointing at `deg` (0 = 12 o'clock, clockwise), lit from the top left.
 * Each facet's normal is the hand's direction turned a quarter left or right; its light is how far that normal faces the
 * lamp, 0 to 1. A hand at 12 has a bright left facet and a dark right one; at 6 it is the other way round.
 */
function facetLight(deg, lamp = 315) {
    const a = (fin(deg, 0) * Math.PI) / 180, l = (fin(lamp, 315) * Math.PI) / 180;
    const dx = Math.sin(a), dy = -Math.cos(a);
    const lx = Math.sin(l), ly = -Math.cos(l);
    // left normal of (dx, dy) on a screen whose y grows downwards is (dy, -dx)
    const left = dy * lx - dx * ly;
    return { left: r3(Math.max(0, left)), right: r3(Math.max(0, -left)) };
}
/** Minutes for a vertical crown roll of `dy` px on a dial `size` px wide: rolling up winds the time forward. */
const crownMinutes = (dy, size = 220) => r3((-fin(dy, 0) * 0.9 * 220) / Math.max(80, fin(size, 220)));
/** The knurl's offset (in dial units) for `minutes` on the crown: the ridges roll 0.7 of a unit a minute. */
const crownRoll = (minutes) => r3(mod(fin(minutes, 0) * 0.7, 2.4));
/**
 * The fling after a turn of the crown is let go: the time keeps going at `v` (minutes a second) and slows on a friction
 * with time constant `tau` ms, so it travels `v * tau / 1000` minutes in all (two hours at most). Slow flicks (under 8 min/s)
 * add nothing.
 */
function flingMinutes(v, tau = FLING_TAU) {
    const s = fin(v, 0);
    if (Math.abs(s) < 8)
        return 0;
    return r3(Math.max(-120, Math.min(120, (s * fin(tau, FLING_TAU)) / 1000)));
}
/** The angle (0 = 12 o'clock, clockwise) of the point (x, y) seen from (cx, cy). */
const angleOf = (cx, cy, x, y) => r3(mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360));
/** The signed shortest turn from `from` to `to`, degrees in (-180, 180]. */
function turnBy(from, to) {
    const d = mod(fin(to, 0) - fin(from, 0), 360);
    return r3(d > 180 ? d - 360 : d);
}

exports.DAY = DAY;
exports.FLING_TAU = FLING_TAU;
exports.angleOf = angleOf;
exports.crownMinutes = crownMinutes;
exports.crownRoll = crownRoll;
exports.facetLight = facetLight;
exports.flingMinutes = flingMinutes;
exports.handAngles = handAngles;
exports.hoursCrossed = hoursCrossed;
exports.parseTime = parseTime;
exports.snapMinutes = snapMinutes;
exports.timePhrase = timePhrase;
exports.timeText = timeText;
exports.timeValue = timeValue;
exports.turnBy = turnBy;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/watch-crown-kit-18-1RIidsHm.cjs.map