import { defineElement, raf, caf } from '../base.js';
import { defineMoName } from './mo-name.js';
import { tick } from './micro-kit-16.js';
import { el, svgOf, liveNote, fieldGlow, springStep, fclamp } from './field-kit-18.js';
import { DAY, parseTime, timeValue, timeText, timePhrase, handAngles, snapMinutes, hoursCrossed, facetLight, crownMinutes, crownRoll, flingMinutes, angleOf, turnBy, FLING_TAU, } from './watch-crown-kit-18.js';
import css from './watch-crown-18.css.js';
/* the dial, in a 200-unit box: chapter ring, minute track, applied indices, the name, the day-and-night window */
const TRACK = Array.from({ length: 60 }, (_, i) => {
    if (i % 5 === 0)
        return '';
    const a = (i * 6 * Math.PI) / 180;
    const p = (r) => `${(100 + r * Math.sin(a)).toFixed(2)} ${(100 - r * Math.cos(a)).toFixed(2)}`;
    return `M${p(87.2)}L${p(90.6)}`;
}).join('');
const INDICES = Array.from({ length: 12 }, (_, i) => {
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
export function defineWatchCrown(tag = 'usa-watch-crown') {
    const ctor = defineElement(tag, (Base) => class WatchCrown extends Base {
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
            const root = el('div', 'usa-wcr');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const watch = el('div', 'usa-wcr-watch');
            const lugs = el('div', 'usa-wcr-lugs');
            const stem = el('div', 'usa-wcr-stem');
            const crown = el('div', 'usa-wcr-crown');
            crown.append(el('i', 'usa-wcr-knurl'), el('i', 'usa-wcr-cap-end'));
            const kase = el('div', 'usa-wcr-case');
            const dial = el('div', 'usa-wcr-dial');
            const n = ++seq;
            const face = svgOf(DIAL.replace(/usa-wcr-(sky|soft|win)\b/g, `$&-${n}`), 'usa-wcr-svg', '0 0 200 200');
            const crystal = el('div', 'usa-wcr-crystal');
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
            const read = el('div', 'usa-wcr-read');
            const cap = el('span', 'usa-wcr-label', label);
            const time = el('span', 'usa-wcr-time');
            const mer = el('span', 'usa-wcr-mer');
            const line = el('span', 'usa-wcr-line');
            line.append(time, mer);
            read.append(cap, line);
            const status = liveNote();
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
                [shown, sv] = springStep(shown, sv, target, dt, spring);
                [pull, pv] = springStep(pull, pv, pullTo, dt, CROWN);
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
                frame = raf(step$, this);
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
                    frame = raf(step$, this);
                }
            };
            this.onCleanup(() => frame && caf(frame));
            const ticks = (m) => {
                if (hoursCrossed(lastTick, m))
                    tick(this, 4);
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
                tick(this, 3);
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
                    tick(this, [6]);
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
                moveTo(target - fclamp(d, -30, 30), true);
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
            fieldGlow(this, crystal, () => !disabled);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'watch-crown-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}
