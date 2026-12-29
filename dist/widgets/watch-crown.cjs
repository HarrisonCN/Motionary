'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18 = require('../chunks/field-kit-18-DiLXT6pW.cjs');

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

var css = ":is(usa-watch-crown,mo-watch-crown){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}.usa-wcr{--wc-accent:var(--usa-watch-accent,var(--mo-kit-accent,#2456E8));--wc-ink:var(--usa-watch-ink,#15171b);--wc-dial:var(--usa-watch-dial,#F8F9FB);--wc-steel:var(--usa-watch-steel,#c9cdd3);--wc-mute:color-mix(in srgb,var(--wc-ink) 52%,transparent);position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:10px;color:var(--wc-ink);font:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.usa-wcr *,.usa-wcr *::before,.usa-wcr *::after{box-sizing:border-box}.usa-wcr .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-wcr[data-disabled]{opacity:.55}.usa-wcr-watch{--_s:min(var(--size,220px),calc(100vw - 88px));position:relative;width:var(--_s);height:var(--_s);font-size:calc(var(--_s) / 200);margin:17em 34em 19em}.usa-wcr-lugs{position:absolute;left:50%;top:-16em;width:104em;height:232em;translate:-50% 0;filter:drop-shadow(0 .6em .6em rgb(18 19 22 / .22)) drop-shadow(0 8em 10em rgb(18 19 22 / .12))}.usa-wcr-lugs::before,.usa-wcr-lugs::after{content:\"\";position:absolute;top:0;bottom:0;width:15em;border-radius:7.5em;background:linear-gradient(rgb(255 255 255 / .55),rgb(255 255 255 / 0) 7%,rgb(255 255 255 / 0) 93%,rgb(18 19 22 / .25)),linear-gradient(90deg,#8f959d,#e9ebee 22%,#c2c7cd 46%,#fafbfc 64%,#a2a8b0 100%)}.usa-wcr-lugs::before{left:0}.usa-wcr-lugs::after{right:0}.usa-wcr-stem{position:absolute;left:195em;top:95em;height:10em;width:calc(5em + max(0,var(--pull,0)) * 11em);border-radius:0 1.5em 1.5em 0;background:linear-gradient(#f1f2f4,#8d939b 55%,#c9cdd2)}.usa-wcr-crown{position:absolute;left:197em;top:78em;width:20em;height:44em;translate:calc(var(--pull,0) * 11em) 0;cursor:grab;touch-action:none}.usa-wcr-crown::before{content:\"\";position:absolute;inset:-9em -14em -9em -4em}.usa-wcr-knurl{position:absolute;inset:0;border-radius:3em 5.5em 5.5em 3em;overflow:hidden;background:linear-gradient(rgb(255 255 255 / .78),rgb(255 255 255 / 0) 30%,rgb(18 19 22 / 0) 60%,rgb(18 19 22 / .5)),repeating-linear-gradient(to bottom,#fafbfc 0 1.1em,#858b94 1.1em 2.4em);background-position:0 0,0 var(--roll,0em);box-shadow:0 .8em 1.4em rgb(18 19 22 / .26),inset -.8em 0 1em rgb(18 19 22 / .18)}.usa-wcr-cap-end{position:absolute;left:.3em;top:5em;width:2.2em;height:34em;border-radius:1.1em;background:var(--wc-accent);box-shadow:inset 0 .7em .8em rgb(255 255 255 / .38),inset 0 -.8em .9em rgb(0 0 0 / .28)}.usa-wcr[data-setting] .usa-wcr-crown{cursor:grabbing}.usa-wcr-case{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 20%,rgb(255 255 255 / .75),rgb(255 255 255 / 0) 46%),conic-gradient(from 210deg,#dfe2e6,#fbfbfc 9%,#a9afb7 24%,#e6e9ec 38%,#b8bdc4 53%,#fdfdfe 67%,#9fa5ad 82%,#dfe2e6);box-shadow:0 1em 1.6em rgb(18 19 22 / .2),0 24em 34em -18em rgb(18 19 22 / .46),inset 0 0 0 .6em rgb(255 255 255 / .6),inset 0 -2em 3em rgb(18 19 22 / .16)}.usa-wcr-dial{position:absolute;inset:9.5em;border-radius:50%;outline:none;cursor:grab;touch-action:none;background:radial-gradient(circle at 36% 26%,color-mix(in srgb,var(--wc-dial) 70%,#fff) 0,var(--wc-dial) 52%,color-mix(in srgb,var(--wc-dial) 90%,var(--wc-ink)) 100%);box-shadow:0 0 0 .55em rgb(255 255 255 / .95),0 0 0 1.5em rgb(18 19 22 / .14),inset 0 2.6em 3.4em -1.6em rgb(18 19 22 / .3),inset 0 0 0 .5em rgb(18 19 22 / .07)}.usa-wcr[data-setting] .usa-wcr-dial{cursor:grabbing}.usa-wcr-dial:focus-visible{outline:2px solid var(--wc-accent);outline-offset:13em}.usa-wcr[data-disabled] :is(.usa-wcr-dial,.usa-wcr-crown){cursor:not-allowed}.usa-wcr-crystal{position:absolute;inset:9.5em;border-radius:50%;pointer-events:none;overflow:hidden;background:radial-gradient(150% 104% at 24% -22%,rgb(255 255 255 / .2) 0 40%,rgb(255 255 255 / 0) 40.6%),radial-gradient(circle at 72% 90%,rgb(255 255 255 / .12),rgb(255 255 255 / 0) 26%);box-shadow:inset 0 0 0 .6em rgb(255 255 255 / .32),inset 0 -.8em 1.4em rgb(255 255 255 / .22)}.usa-wcr-crystal::after{content:\"\";position:absolute;inset:0;opacity:0;background:linear-gradient(112deg,rgb(255 255 255 / 0) 40%,rgb(255 255 255 / .7) 49%,rgb(255 255 255 / 0) 58%) 140% 0 / 300% 100% no-repeat}.usa-wcr[data-seat] .usa-wcr-crystal::after{animation:usa-wcr-glint 820ms cubic-bezier(.2,.7,.15,1) both}@keyframes usa-wcr-glint{0%{opacity:1;background-position:140% 0}100%{opacity:1;background-position:-40% 0}}.usa-wcr [data-mo-rest=\"glow\"]{animation:usa-wcr-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-wcr [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-wcr [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-wcr-rest{0%,100%{opacity:calc(1 - .06 * var(--mo-rest-depth,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{opacity:1;animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-wcr-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.usa-wcr-ring{fill:none;stroke:color-mix(in srgb,var(--wc-ink) 15%,transparent);stroke-width:.5}.usa-wcr-track{fill:none;stroke:color-mix(in srgb,var(--wc-ink) 46%,transparent);stroke-width:.7;stroke-linecap:round}.usa-wcr-idx rect{fill:var(--wc-ink)}.usa-wcr-name{font:600 5.2px/1 Inter,'SF Pro Text',system-ui,sans-serif;letter-spacing:1.4px;text-anchor:middle;fill:color-mix(in srgb,var(--wc-ink) 70%,transparent)}.usa-wcr-night{fill:#0f1a3c}.usa-wcr-sun{fill:#fff4d2;stroke:#ffcf73;stroke-width:.9}.usa-wcr-moon{fill:#e6ebf6}.usa-wcr-star{fill:#dfe6f6}.usa-wcr-winshade{fill:none;stroke:rgb(0 0 0 / .2);stroke-width:3.4}.usa-wcr-winrim{fill:none;stroke:color-mix(in srgb,var(--wc-ink) 26%,transparent);stroke-width:.5;stroke-linejoin:round}.usa-wcr-hs polygon{fill:#000;opacity:.3}.usa-wcr-f{fill:var(--wc-ink)}.usa-wcr-lit{fill:#fff;fill-opacity:.42}.usa-wcr-ridge{fill:none;stroke:rgb(255 255 255 / .22);stroke-width:.35}.usa-wcr-cap{fill:var(--wc-ink)}.usa-wcr-jewel{fill:var(--wc-accent)}.usa-wcr-read{display:grid;justify-items:center;gap:2px}.usa-wcr-label{font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--wc-mute)}.usa-wcr-line{display:flex;align-items:baseline;gap:6px}.usa-wcr-time{font-size:28px;font-weight:600;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;transition:color .28s}.usa-wcr-mer{font-size:12px;font-weight:600;letter-spacing:.1em;color:var(--wc-mute)}.usa-wcr-mer:empty{display:none}.usa-wcr[data-setting] .usa-wcr-time{color:var(--wc-accent)}@media (prefers-reduced-motion:reduce){.usa-wcr-crystal::after{animation:none !important}.usa-wcr-time{transition:none}}";

/* the dial, in a 200-unit box: chapter ring, minute track, applied indices, the name, the day-and-night window */
const TRACK = /*#__PURE__*/ Array.from({ length: 60 }, (_, i) => {
    if (i % 5 === 0)
        return '';
    const a = (i * 6 * Math.PI) / 180;
    const p = (r) => `${(100 + r * Math.sin(a)).toFixed(2)} ${(100 - r * Math.cos(a)).toFixed(2)}`;
    return `M${p(87.2)}L${p(90.6)}`;
}).join('');
const INDICES = /*#__PURE__*/ Array.from({ length: 12 }, (_, i) => {
    const bar = (dx) => `<rect x="${(98.4 + dx).toFixed(1)}" y="12.4" width="3.2" height="13.6" rx="1.6" transform="rotate(${i * 30} 100 100)"/>`;
    return i === 0 ? bar(-2.7) + bar(2.7) : bar(0);
}).join('');
// dauphine hands pointing at 12: tip, left shoulder, tail, right shoulder; two facets each
const HOUR = { tip: '100 46', left: '95.2 98', tail: '100 111', right: '104.8 98' };
const MIN = { tip: '100 18', left: '96.6 99', tail: '100 114', right: '103.4 99' };
const facets = (h, cls) => `<g class="usa-wcr-hand ${cls}"><polygon class="usa-wcr-f" points="${h.tip} ${h.left} ${h.tail}"/><polygon class="usa-wcr-f" points="${h.tip} ${h.tail} ${h.right}"/>` +
    `<polygon class="usa-wcr-lit" data-side="l" points="${h.tip} ${h.left} ${h.tail}"/><polygon class="usa-wcr-lit" data-side="r" points="${h.tip} ${h.tail} ${h.right}"/>` +
    `<polyline class="usa-wcr-ridge" points="${h.tip} ${h.tail}"/></g>`;
const shadow = (h, cls) => `<g class="usa-wcr-hs ${cls}"><polygon points="${h.tip} ${h.left} ${h.tail} ${h.right}"/></g>`;
const DIAL = `
<defs>
  <radialGradient id="usa-wcr-sky" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#eef6ff"/><stop offset=".7" stop-color="#bcd9f7"/><stop offset="1" stop-color="#9fc4ec"/>
  </radialGradient>
  <filter id="usa-wcr-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>
  <clipPath id="usa-wcr-win"><path d="M86 146a14 14 0 0 1 28 0z"/></clipPath>
</defs>
<circle class="usa-wcr-ring" cx="100" cy="100" r="92.4"/>
<path class="usa-wcr-track" d="${TRACK}"/>
<g class="usa-wcr-idx">${INDICES}</g>
<text class="usa-wcr-name" x="100" y="64">MOTIONARY</text>
<g class="usa-wcr-window">
  <g clip-path="url(#usa-wcr-win)">
    <g class="usa-wcr-disc">
      <circle cx="100" cy="160" r="27" class="usa-wcr-night"/>
      <path d="M73 160a27 27 0 0 1 54 0z" fill="url(#usa-wcr-sky)"/>
      <circle cx="100" cy="140.6" r="3.8" class="usa-wcr-sun"/>
      <circle cx="100" cy="179.4" r="3.6" class="usa-wcr-moon"/><circle cx="98.4" cy="178.2" r="3.1" class="usa-wcr-night"/>
      <circle cx="94" cy="182" r=".55" class="usa-wcr-star"/><circle cx="108" cy="178" r=".5" class="usa-wcr-star"/><circle cx="105" cy="185" r=".4" class="usa-wcr-star"/>
    </g>
    <path class="usa-wcr-winshade" d="M86 146a14 14 0 0 1 28 0"/>
  </g>
  <path class="usa-wcr-winrim" d="M86 146a14 14 0 0 1 28 0z"/>
</g>
<g class="usa-wcr-shadows" filter="url(#usa-wcr-soft)" transform="translate(1.3 2.4)">${shadow(HOUR, 'usa-wcr-h')}${shadow(MIN, 'usa-wcr-m')}</g>
${facets(HOUR, 'usa-wcr-h')}
${facets(MIN, 'usa-wcr-m')}
<circle class="usa-wcr-cap" cx="100" cy="100" r="4.6"/>
<circle class="usa-wcr-jewel" cx="100" cy="100" r="1.7"/>`;
/* springs: the hands follow a turn closely (a little weight, no wobble); the crown is light and quick, with a seat */
const FOLLOW = { stiffness: 260, damping: 27, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 }; // spring.alive, ~3 % overshoot
const CROWN = { stiffness: 520, damping: 24, mass: 1 };
let seq = 0; // each watch's own ids for its gradients and clip
function defineWatchCrown(tag = 'usa-watch-crown') {
    const ctor = base.defineElement(tag, (Base) => class WatchCrown extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'step', 'clock', 'label', 'disabled', 'haptics'];
        }
        get minutes() {
            return this._api ? ((Math.round(this._api.get()) % DAY) + DAY) % DAY : parseTime(this.getAttribute('value'));
        }
        set minutes(m) {
            if (this._api)
                this._api.set(m, true);
            else
                this.setAttribute('value', timeValue(m));
        }
        get value() {
            return timeValue(this.minutes);
        }
        set value(v) {
            this.minutes = parseTime(v, this.minutes);
        }
        changed(name) {
            // a new value turns the hands there; every other attribute builds the watch again
            if (name === 'value' && this._api) {
                const m = parseTime(this.getAttribute('value'), -1);
                if (m >= 0 && m !== this.minutes)
                    this._api.set(m, true);
                return;
            }
            super.changed(name);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Time');
            const step = Math.min(60, Math.max(1, Math.round(this.num('step', 1))));
            const clock = this.num('clock', 12) === 24 ? 24 : 12;
            const root = fieldKit18.el('div', 'usa-wcr');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const watch = fieldKit18.el('div', 'usa-wcr-watch');
            const lugs = fieldKit18.el('div', 'usa-wcr-lugs');
            const stem = fieldKit18.el('div', 'usa-wcr-stem');
            const crown = fieldKit18.el('div', 'usa-wcr-crown');
            crown.append(fieldKit18.el('i', 'usa-wcr-knurl'), fieldKit18.el('i', 'usa-wcr-cap-end'));
            const kase = fieldKit18.el('div', 'usa-wcr-case');
            const dial = fieldKit18.el('div', 'usa-wcr-dial');
            const n = ++seq;
            const face = fieldKit18.svgOf(DIAL.replace(/usa-wcr-(sky|soft|win)\b/g, `$&-${n}`), 'usa-wcr-svg', '0 0 200 200');
            const crystal = fieldKit18.el('div', 'usa-wcr-crystal');
            dial.append(face);
            kase.append(dial, crystal);
            watch.append(lugs, stem, crown, kase);
            dial.tabIndex = disabled ? -1 : 0;
            dial.setAttribute('role', 'slider');
            dial.setAttribute('aria-label', label);
            dial.setAttribute('aria-valuemin', '0');
            dial.setAttribute('aria-valuemax', String(DAY - 1));
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            const read = fieldKit18.el('div', 'usa-wcr-read');
            const cap = fieldKit18.el('span', 'usa-wcr-label', label);
            const time = fieldKit18.el('span', 'usa-wcr-time');
            const mer = fieldKit18.el('span', 'usa-wcr-mer');
            const line = fieldKit18.el('span', 'usa-wcr-line');
            line.append(time, mer);
            read.append(cap, line);
            const status = fieldKit18.liveNote();
            root.append(watch, read, status);
            this.append(root);
            const q = (s) => face.querySelector(s);
            const hHand = q('.usa-wcr-hand.usa-wcr-h'), mHand = q('.usa-wcr-hand.usa-wcr-m');
            const hShadow = q('.usa-wcr-hs.usa-wcr-h'), mShadow = q('.usa-wcr-hs.usa-wcr-m');
            const disc = q('.usa-wcr-disc');
            const lit = (g, side) => g.querySelector(`[data-side="${side}"]`);
            const hL = lit(hHand, 'l'), hR = lit(hHand, 'r'), mL = lit(mHand, 'l'), mR = lit(mHand, 'r');
            /* state: `target` is where the time is going (minutes, not wrapped, so a turn past 12 keeps going), `shown` is where
               the hands are; `pull` is the crown, 0 home and 1 out */
            let target = parseTime(this.getAttribute('value'));
            let shown = target, sv = 0;
            let pull = 0, pv = 0, pullTo = 0;
            let committed = target;
            let spring = SETTLE;
            let fling = 0, flingV = 0; // minutes a second still to run after a flick of the crown
            let frame = 0, last = 0;
            let lastTick = target;
            const draw = () => {
                const a = handAngles(shown);
                hHand.setAttribute('transform', `rotate(${a.hour} 100 100)`);
                hShadow.setAttribute('transform', `rotate(${a.hour} 100 100)`);
                mHand.setAttribute('transform', `rotate(${a.minute} 100 100)`);
                mShadow.setAttribute('transform', `rotate(${a.minute} 100 100)`);
                disc.setAttribute('transform', `rotate(${a.day + 180} 100 160)`);
                const fh = facetLight(a.hour), fm = facetLight(a.minute);
                hL.style.opacity = String(fh.left);
                hR.style.opacity = String(fh.right);
                mL.style.opacity = String(fm.left);
                mR.style.opacity = String(fm.right);
                watch.style.setProperty('--pull', String(Math.round(pull * 1000) / 1000));
                watch.style.setProperty('--roll', `${crownRoll(shown)}em`);
                const t = timeText(snapMinutes(shown, 1), clock);
                if (time.textContent !== t.time)
                    time.textContent = t.time;
                if (mer.textContent !== t.meridiem)
                    mer.textContent = t.meridiem;
            };
            const aria = (m) => {
                dial.setAttribute('aria-valuenow', String(((m % DAY) + DAY) % DAY));
                dial.setAttribute('aria-valuetext', timePhrase(m, clock));
            };
            const settled = () => Math.abs(shown - target) < 0.004 && Math.abs(sv) < 0.05 && Math.abs(pull - pullTo) < 0.002 && Math.abs(pv) < 0.02 && !fling;
            const step$ = (t) => {
                frame = 0;
                const dt = last ? Math.min(48, t - last) : 16;
                last = t;
                if (fling) {
                    // the time runs on with the flick and slows on friction, then snaps to the step
                    const k = Math.exp(-dt / FLING_TAU);
                    const d = (flingV * (1 - k) * FLING_TAU) / 1000;
                    flingV *= k;
                    target += d;
                    if (Math.abs(flingV) < 1.5) {
                        fling = 0;
                        flingV = 0;
                        target = snapMinutes(target, step);
                        spring = SETTLE;
                    }
                    ticks(target);
                }
                [shown, sv] = fieldKit18.springStep(shown, sv, target, dt, spring);
                [pull, pv] = fieldKit18.springStep(pull, pv, pullTo, dt, CROWN);
                if (settled()) {
                    shown = target;
                    sv = 0;
                    pull = pullTo;
                    pv = 0;
                    last = 0;
                    draw();
                    return;
                }
                draw();
                frame = base.raf(step$, this);
            };
            const run = () => {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    if (fling) {
                        target = snapMinutes(target + flingMinutes(flingV), step);
                        fling = 0;
                        flingV = 0;
                    }
                    shown = target;
                    sv = 0;
                    pull = pullTo;
                    pv = 0;
                    draw();
                    return;
                }
                if (!frame) {
                    last = 0;
                    frame = base.raf(step$, this);
                }
            };
            this.onCleanup(() => frame && base.caf(frame));
            const ticks = (m) => {
                if (hoursCrossed(lastTick, m))
                    microKit16.tick(this, 4);
                lastTick = m;
            };
            const input = () => {
                const m = snapMinutes(target, 1);
                aria(m);
                this.emit('input', { value: timeValue(m), minutes: ((m % DAY) + DAY) % DAY });
            };
            /* the crown: out while the time is being set, home again after */
            let holding = 0; // pointers / keys holding the crown out
            let seatTimer = 0;
            const out = () => {
                clearTimeout(seatTimer);
                if (pullTo === 1)
                    return;
                pullTo = 1;
                // anticipation: it gives a little first (pressed in) before it comes out
                pv = this.reduced ? 0 : -5.5;
                root.toggleAttribute('data-setting', true);
                microKit16.tick(this, 3);
                run();
            };
            const home = () => {
                if (pullTo === 0)
                    return;
                pullTo = 0;
                pv = this.reduced ? 0 : -2;
                root.toggleAttribute('data-setting', false);
                run();
                const m = ((snapMinutes(target, step) % DAY) + DAY) % DAY;
                if (!this.reduced) {
                    root.toggleAttribute('data-seat', false);
                    void root.offsetWidth;
                    root.toggleAttribute('data-seat', true);
                }
                if (m !== ((committed % DAY) + DAY) % DAY) {
                    committed = m;
                    microKit16.tick(this, [6]);
                    status.textContent = `Set to ${timePhrase(m, clock)}`;
                    this.emit('change', { value: timeValue(m), minutes: m });
                }
            };
            const seatSoon = (ms) => {
                clearTimeout(seatTimer);
                seatTimer = window.setTimeout(() => !holding && home(), ms);
            };
            this.onCleanup(() => clearTimeout(seatTimer));
            this.listen(root, 'animationend', (e) => e.animationName === 'usa-wcr-glint' && root.toggleAttribute('data-seat', false));
            const moveTo = (m, follow) => {
                target = m;
                spring = follow ? FOLLOW : SETTLE;
                ticks(m);
                run();
                input();
            };
            /* 1. the crown: roll it up or down */
            let cy = 0, cFrom = 0, samples = [];
            const size = () => watch.getBoundingClientRect().width || 220;
            this.listen(crown, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                try {
                    crown.setPointerCapture?.(e.pointerId ?? 1);
                }
                catch {
                    /* synthetic */
                }
                e.preventDefault?.();
                holding++;
                fling = 0;
                flingV = 0;
                cy = e.clientY;
                cFrom = target;
                samples = [[e.timeStamp || performance.now(), target]];
                out();
            });
            this.listen(crown, 'pointermove', (e) => {
                if (!holding || pullTo !== 1)
                    return;
                const m = cFrom + crownMinutes(e.clientY - cy, size());
                samples.push([e.timeStamp || performance.now(), m]);
                if (samples.length > 6)
                    samples.shift();
                moveTo(m, true);
            });
            const crownUp = () => {
                if (!holding)
                    return;
                holding = Math.max(0, holding - 1);
                const [t0, m0] = samples[0] || [0, target], [t1, m1] = samples[samples.length - 1] || [0, target];
                const v = t1 > t0 ? ((m1 - m0) / (t1 - t0)) * 1000 : 0;
                const run$ = flingMinutes(v);
                if (run$ && !this.reduced) {
                    fling = 1;
                    flingV = (run$ * 1000) / FLING_TAU; // the capped run, as a speed
                    spring = FOLLOW;
                }
                else {
                    target = snapMinutes(target, step);
                    spring = SETTLE;
                }
                run();
                input();
                seatSoon(fling ? 460 : 140);
            };
            this.listen(crown, 'pointerup', crownUp);
            this.listen(crown, 'pointercancel', crownUp);
            /* 2. the hands: turn them round the dial with a finger (they keep where you took hold, so nothing jumps) */
            let grab = 0, grabFrom = 0, dragging = false;
            const at = (e) => {
                const r = face.getBoundingClientRect();
                return angleOf(r.left + r.width / 2, r.top + r.height / 2, e.clientX, e.clientY);
            };
            this.listen(dial, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                try {
                    dial.setPointerCapture?.(e.pointerId ?? 1);
                }
                catch {
                    /* synthetic */
                }
                holding++;
                dragging = true;
                fling = 0;
                grab = at(e);
                grabFrom = target;
                out();
            });
            this.listen(dial, 'pointermove', (e) => {
                if (!dragging)
                    return;
                const a = at(e);
                // a turn of the minute hand is an hour: add up the small steps so a turn past 12 carries on
                grabFrom += turnBy(grab, a) / 6;
                grab = a;
                moveTo(grabFrom, true);
            });
            const dialUp = () => {
                if (!dragging)
                    return;
                dragging = false;
                holding = Math.max(0, holding - 1);
                target = snapMinutes(target, step);
                spring = SETTLE;
                run();
                input();
                seatSoon(160);
            };
            this.listen(dial, 'pointerup', dialUp);
            this.listen(dial, 'pointercancel', dialUp);
            /* 3. the wheel and the keys: the crown comes out while you set, and seats a moment after */
            this.listen(watch, 'wheel', (e) => {
                if (disabled)
                    return;
                e.preventDefault();
                out();
                const d = (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) / 6;
                moveTo(target - fieldKit18.fclamp(d, -30, 30), true);
                clearTimeout(seatTimer);
                seatTimer = window.setTimeout(() => {
                    target = snapMinutes(target, step);
                    spring = SETTLE;
                    run();
                    input();
                    home();
                }, 420);
            }, { passive: false });
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const big = e.shiftKey ? 10 : step;
                const m = snapMinutes(target, step);
                const n = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? m + big :
                    e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? m - big :
                        e.key === 'PageUp' ? m + 60 : e.key === 'PageDown' ? m - 60 :
                            e.key === 'Home' ? m - (((m % DAY) + DAY) % DAY) :
                                e.key === 'End' ? m - (((m % DAY) + DAY) % DAY) + DAY - step : null;
                if (n === null) {
                    if (e.key === 'Enter' && pullTo === 1)
                        home();
                    return;
                }
                e.preventDefault();
                out();
                moveTo(n, false);
                seatSoon(700);
            });
            this.listen(dial, 'blur', () => !holding && pullTo === 1 && home());
            this._api = {
                get: () => snapMinutes(target, 1),
                set: (m, animate) => {
                    const n = Math.round(m);
                    // turn the shortest way round the day to the new time
                    const cur = ((Math.round(target) % DAY) + DAY) % DAY;
                    let d = ((((n - cur) % DAY) + DAY) % DAY);
                    if (d > DAY / 2)
                        d -= DAY;
                    target = Math.round(target) + d;
                    committed = target;
                    lastTick = target;
                    spring = SETTLE;
                    if (!animate)
                        shown = target;
                    aria(target);
                    run();
                },
            };
            aria(target);
            draw();
            fieldKit18.fieldGlow(this, crystal, () => !disabled);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'watch-crown-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineWatchCrown = defineWatchCrown;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/watch-crown.cjs.map