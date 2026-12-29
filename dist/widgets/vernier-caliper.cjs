'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18 = require('../chunks/field-kit-18-DiLXT6pW.cjs');
var draftingKit18 = require('../chunks/drafting-kit-18-DO2XB6n3.cjs');

var css = ":is(usa-vernier-caliper,mo-vernier-caliper){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}.usa-vcal{--vc-accent:var(--usa-caliper-accent,var(--mo-kit-accent,#2456E8));--vc-ink:var(--usa-caliper-ink,#17191d);--vc-steel:var(--usa-caliper-steel,#d4d7dc);--vc-mute:color-mix(in srgb,currentColor 52%,transparent);position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:12px;font:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.usa-vcal *,.usa-vcal *::before,.usa-vcal *::after{box-sizing:border-box}.usa-vcal .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-vcal[data-disabled]{opacity:.55}.usa-vcal-tool{--_w:min(var(--size,440px),calc(100vw - 32px));position:relative;width:var(--_w);height:calc(var(--_w) * .32);font-size:calc(var(--_w) / 400);outline:none;touch-action:pan-y}.usa-vcal-tool:focus-visible{outline:2px solid var(--vc-accent);outline-offset:6px;border-radius:8px}.usa-vcal-base,.usa-vcal-front{position:absolute;left:0;top:0;width:400em;height:128em;overflow:visible;pointer-events:none}.usa-vcal-base{filter:drop-shadow(.4em .8em .7em rgb(18 19 22 / .24)) drop-shadow(3em 10em 9em rgb(18 19 22 / .12))}.usa-vcal-slider{position:absolute;left:0;top:0;width:400em;height:128em;pointer-events:none;will-change:translate}.usa-vcal-front{filter:drop-shadow(.4em .7em .6em rgb(18 19 22 / .26)) drop-shadow(2.6em 8em 8em rgb(18 19 22 / .12));transition:filter .22s}.usa-vcal[data-held] .usa-vcal-front{filter:drop-shadow(.7em 1.4em 1.1em rgb(18 19 22 / .24)) drop-shadow(3.4em 11em 10em rgb(18 19 22 / .14))}.usa-vcal-sheen{position:absolute;left:38em;top:31em;width:352em;height:5.4em;border-radius:2em;pointer-events:none;background:linear-gradient(90deg,rgb(255 255 255 / 0),rgb(255 255 255 / .7) 18%,rgb(255 255 255 / .35) 50%,rgb(255 255 255 / .75) 82%,rgb(255 255 255 / 0))}.usa-vcal-grip{position:absolute;left:36em;top:18em;width:120em;height:104em;pointer-events:auto;cursor:grab;touch-action:none}.usa-vcal[data-held] .usa-vcal-grip{cursor:grabbing}.usa-vcal-wheel{position:absolute;left:84em;top:68em;width:28em;height:28em;border-radius:50%;pointer-events:auto;cursor:ns-resize;touch-action:none}.usa-vcal-lock{position:absolute;left:120em;top:14em;width:24em;height:24em;margin:0;padding:0;border:0;border-radius:50%;background:none;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-vcal-lock:focus-visible{outline:2px solid var(--vc-accent);outline-offset:-4px}.usa-vcal[data-disabled] :is(.usa-vcal-grip,.usa-vcal-wheel,.usa-vcal-lock){cursor:not-allowed}.usa-vcal-jaw{stroke:rgb(18 19 22 / .18);stroke-width:.4}.usa-vcal-edge,.usa-vcal-face{fill:none;stroke:rgb(255 255 255 / .85);stroke-width:.5}.usa-vcal-beam{stroke:rgb(18 19 22 / .16);stroke-width:.4}.usa-vcal-bevel{fill:none;stroke:rgb(255 255 255 / .9);stroke-width:.5}.usa-vcal-ticks{fill:none;stroke:var(--vc-ink);stroke-width:.42;stroke-linecap:butt}.usa-vcal-shine{fill:none;stroke:rgb(255 255 255 / .6);stroke-width:.4}.usa-vcal-figs text,.usa-vcal-vfigs text{font:600 5.4px/1 Inter,'SF Pro Text',system-ui,sans-serif;text-anchor:middle;fill:var(--vc-ink);font-variant-numeric:tabular-nums}.usa-vcal-vfigs text{font-size:4.1px;font-weight:500;fill:color-mix(in srgb,var(--vc-ink) 78%,transparent)}.usa-vcal-maker{font:600 3.6px/1 Inter,'SF Pro Text',system-ui,sans-serif;letter-spacing:.9px;text-anchor:end;fill:color-mix(in srgb,var(--vc-ink) 46%,transparent)}.usa-vcal-body,.usa-vcal-ijaw{stroke:rgb(18 19 22 / .2);stroke-width:.4}.usa-vcal-plate{stroke:none}.usa-vcal-chamfer{fill:none;stroke:rgb(18 19 22 / .28);stroke-width:.5}.usa-vcal-vl{fill:none;stroke:var(--vc-accent);stroke-width:.9;stroke-linecap:round;opacity:0}.usa-vcal-screwrim{fill:none;stroke:rgb(18 19 22 / .3);stroke-width:.4}.usa-vcal-slot{stroke:rgb(18 19 22 / .55);stroke-width:.9;stroke-linecap:round}.usa-vcal[data-locked] .usa-vcal-slot{stroke:var(--vc-ink)}.usa-vcal-wshadow{fill:rgb(18 19 22 / .22)}.usa-vcal-knurls rect{fill:rgb(18 19 22 / .34)}.usa-vcal-hub{fill:#e8eaed;stroke:rgb(18 19 22 / .25);stroke-width:.4}.usa-vcal[data-rolling] .usa-vcal-hub{fill:#fff}.usa-vcal [data-mo-rest=\"glow\"]{animation:usa-vcal-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-vcal [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-vcal [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-vcal-rest{0%,100%{opacity:calc(1 - .06 * var(--mo-rest-depth,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{opacity:1;animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-vcal-read{display:grid;justify-items:center;gap:2px}.usa-vcal-label{font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--vc-mute)}.usa-vcal-line{display:flex;align-items:baseline;gap:5px}.usa-vcal-num{font-size:28px;font-weight:600;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;transition:color .28s}.usa-vcal-unit{font-size:12px;font-weight:600;letter-spacing:.08em;color:var(--vc-mute)}.usa-vcal[data-moving] .usa-vcal-num{color:var(--vc-accent)}.usa-vcal[data-locked] .usa-vcal-label::after{content:\" · locked\"}@media (prefers-reduced-motion:reduce){.usa-vcal-front,.usa-vcal-num{transition:none}}";

const MAX = 100;
const K = 2.4; // drawing units a millimetre
// the jaws meet at x = 40; both scales start 14 units in from the jaw faces (on the beam and on the slider alike), so the vernier sits on its plate
const S0 = 54;
const PITCH = draftingKit18.VERNIER.pitch * K;
/* the beam: main scale ticks rising from its lower edge, centimetre figures, the maker's line */
const MAIN = /*#__PURE__*/ Array.from({ length: MAX + 1 }, (_, i) => {
    const x = (S0 + i * K).toFixed(2), h = i % 10 === 0 ? 7 : i % 5 === 0 ? 5 : 3.2;
    return `M${x} 56V${(56 - h).toFixed(1)}`;
}).join('');
const FIGS = /*#__PURE__*/ Array.from({ length: 11 }, (_, i) => `<text x="${S0 + i * 10 * K}" y="45.6">${i}</text>`).join('');
/* the vernier: 20 divisions over 39 mm, falling from the slider's upper edge, figured in tenths of a millimetre */
const VTICK = /*#__PURE__*/ Array.from({ length: draftingKit18.VERNIER.divisions + 1 }, (_, i) => {
    const x = (S0 + i * PITCH).toFixed(2), h = i % 4 === 0 ? 5.2 : i % 2 === 0 ? 4 : 3;
    return `M${x} 57V${(57 + h).toFixed(1)}`;
}).join('');
const VLIT = /*#__PURE__*/ Array.from({ length: draftingKit18.VERNIER.divisions + 1 }, (_, i) => {
    const x = (S0 + i * PITCH).toFixed(2), h = i % 4 === 0 ? 5.2 : i % 2 === 0 ? 4 : 3;
    return `<path class="usa-vcal-vl" d="M${x} 56.6V${(57.4 + h).toFixed(1)}"/>`;
}).join('');
const VFIGS = /*#__PURE__*/ [0, 2, 4, 6, 8, 10].map((t, j) => `<text x="${(S0 + j * 4 * PITCH).toFixed(2)}" y="68.4">${t}</text>`).join('');
const WHEEL = /*#__PURE__*/ Array.from({ length: 18 }, (_, i) => `<rect x="-0.55" y="-7.2" width="1.1" height="2.6" rx=".5" transform="rotate(${i * 20})"/>`).join('');
const BASE = `
<defs>
  <linearGradient id="usa-vcal-g-beam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbfbfc"/><stop offset=".16" stop-color="#e6e8eb"/><stop offset=".62" stop-color="#cfd3d8"/><stop offset="1" stop-color="#b3b8bf"/>
  </linearGradient>
  <linearGradient id="usa-vcal-g-jaw" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b9bec5"/><stop offset=".45" stop-color="#eef0f2"/><stop offset="1" stop-color="#c3c8ce"/>
  </linearGradient>
</defs>
<path class="usa-vcal-jaw" d="M40 30V8.6L36.4 10.4 31 30ZM22 24H40V118L36.6 118 22 72Z" fill="url(#usa-vcal-g-jaw)"/>
<path class="usa-vcal-edge" d="M40 8.6V118"/>
<rect class="usa-vcal-beam" x="36" y="30" width="356" height="26" rx="1.6" fill="url(#usa-vcal-g-beam)"/>
<path class="usa-vcal-bevel" d="M37.6 30.7H390.4"/>
<path class="usa-vcal-shine" d="${MAIN}" transform="translate(0 .55)"/>
<path class="usa-vcal-ticks" d="${MAIN}"/>
<g class="usa-vcal-figs">${FIGS}</g>
<text class="usa-vcal-maker" x="386" y="39.6">MOTIONARY · 0–100 MM · 0.05</text>`;
const SLIDER = `
<defs>
  <linearGradient id="usa-vcal-g-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f6f7f8"/><stop offset=".5" stop-color="#d9dce0"/><stop offset="1" stop-color="#b6bbc2"/>
  </linearGradient>
  <linearGradient id="usa-vcal-g-plate" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eceef1"/><stop offset="1" stop-color="#c7cbd1"/>
  </linearGradient>
  <radialGradient id="usa-vcal-g-knurl" cx=".36" cy=".3" r=".8">
    <stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#c4c9cf"/><stop offset="1" stop-color="#8e949c"/>
  </radialGradient>
</defs>
<path class="usa-vcal-ijaw" d="M40 30V8.6L43.6 10.4 49 26Z" fill="url(#usa-vcal-g-body)"/>
<path class="usa-vcal-body" d="M40 23.4H149.2Q152 23.4 152 26.2V30H52V56H152V70.2Q152 73 149.2 73H54L51 112 40 118Z" fill="url(#usa-vcal-g-body)"/>
<path class="usa-vcal-plate" d="M52 56.4H151.6V72.4H52Z" fill="url(#usa-vcal-g-plate)"/>
<path class="usa-vcal-chamfer" d="M52 56.6H151.6"/>
<path class="usa-vcal-face" d="M40.2 30V118"/>
<path class="usa-vcal-shine" d="${VTICK}" transform="translate(.5 0)"/>
<path class="usa-vcal-ticks" d="${VTICK}"/>
<g class="usa-vcal-lit">${VLIT}</g>
<g class="usa-vcal-vfigs">${VFIGS}</g>
<g class="usa-vcal-screw" transform="translate(132 26.6)"><circle r="4.6" fill="url(#usa-vcal-g-knurl)"/><circle class="usa-vcal-screwrim" r="4.6"/><path class="usa-vcal-slot" d="M-3 0H3"/></g>
<g class="usa-vcal-wheelg" transform="translate(98 80.4)">
  <circle class="usa-vcal-wshadow" r="7.6" cy="1.2"/>
  <circle r="7.2" fill="url(#usa-vcal-g-knurl)"/>
  <g class="usa-vcal-knurls">${WHEEL}</g>
  <circle class="usa-vcal-hub" r="2.2"/>
</g>`;
/* springs: the jaw follows a hand closely and settles on spring.alive; the screw and the press are quick */
const FOLLOW = { stiffness: 300, damping: 30, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 };
const RUN_TAU = 140;
let seq = 0;
function defineVernierCaliper(tag = 'usa-vernier-caliper') {
    const ctor = base.defineElement(tag, (Base) => class VernierCaliper extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'locked', 'disabled', 'haptics'];
        }
        get value() {
            return this._api ? this._api.get() : draftingKit18.snapCaliper(this.num('value', 25), MAX);
        }
        set value(mm) {
            if (this._api)
                this._api.set(mm);
            else
                this.setAttribute('value', String(draftingKit18.snapCaliper(mm, MAX)));
        }
        get locked() {
            return this.flag('locked');
        }
        set locked(on) {
            this.toggleAttribute('locked', !!on);
        }
        changed(name) {
            if (name === 'value' && this._api) {
                const v = draftingKit18.snapCaliper(this.num('value', 25), MAX);
                if (v !== this._api.get())
                    this._api.set(v);
                return;
            }
            if (name === 'locked' && this._api) {
                this._api.lock(this.flag('locked'));
                return;
            }
            super.changed(name);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Width');
            const n = ++seq;
            const ids = (s) => s.replace(/usa-vcal-g-([a-z]+)/g, `usa-vcal-g-$1-${n}`); // each tool's own gradient ids
            const root = fieldKit18.el('div', 'usa-vcal');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tool = fieldKit18.el('div', 'usa-vcal-tool');
            const base$1 = fieldKit18.svgOf(ids(BASE), 'usa-vcal-base', '0 0 400 128');
            const sheen = fieldKit18.el('div', 'usa-vcal-sheen');
            const slider = fieldKit18.el('div', 'usa-vcal-slider');
            const front = fieldKit18.svgOf(ids(SLIDER), 'usa-vcal-front', '0 0 400 128');
            const grip = fieldKit18.el('div', 'usa-vcal-grip'); // the slider body, for a finger
            const wheel = fieldKit18.el('div', 'usa-vcal-wheel'); // the thumbwheel, for a thumb
            const screw = fieldKit18.el('button', 'usa-vcal-lock');
            screw.type = 'button';
            slider.append(front, grip, wheel, screw);
            tool.append(base$1, sheen, slider);
            tool.tabIndex = disabled ? -1 : 0;
            tool.setAttribute('role', 'slider');
            tool.setAttribute('aria-label', label);
            tool.setAttribute('aria-valuemin', '0');
            tool.setAttribute('aria-valuemax', String(MAX));
            if (disabled)
                tool.setAttribute('aria-disabled', 'true');
            const read = fieldKit18.el('div', 'usa-vcal-read');
            const cap = fieldKit18.el('span', 'usa-vcal-label', label);
            const line = fieldKit18.el('span', 'usa-vcal-line');
            const num = fieldKit18.el('span', 'usa-vcal-num');
            const unit = fieldKit18.el('span', 'usa-vcal-unit', 'mm');
            line.append(num, unit);
            read.append(cap, line);
            const status = fieldKit18.liveNote();
            root.append(tool, read, status);
            this.append(root);
            const lit = [...front.querySelectorAll('.usa-vcal-vl')];
            const knurls = front.querySelector('.usa-vcal-knurls');
            const slot = front.querySelector('.usa-vcal-screw');
            let target = draftingKit18.snapCaliper(this.num('value', 25), MAX);
            let shown = target, sv = 0;
            let committed = target;
            let spring = SETTLE;
            let run = 0, runV = 0; // mm a second still to run after a push
            let locked = this.flag('locked');
            let screwA = locked ? 90 : 0, screwV = 0;
            let frame = 0, last = 0;
            let moving = false; // a hand, the wheel or a key is moving the jaw
            const draw = () => {
                slider.style.translate = `${Math.round(shown * K * 1000) / 1000}em 0`;
                knurls.setAttribute('transform', `rotate(${-draftingKit18.wheelTurn(shown)})`);
                slot.setAttribute('transform', `translate(132 26.6) rotate(${Math.round(screwA * 10) / 10})`);
                for (let i = 0; i < lit.length; i++) {
                    const w = Math.max(0, 1 - draftingKit18.vernierMiss(shown, i) / draftingKit18.VERNIER.resolution);
                    lit[i].style.opacity = String(Math.round(w * w * 1000) / 1000);
                }
                const t = (Math.round(shown * 100) / 100).toFixed(2);
                if (num.textContent !== t)
                    num.textContent = t;
            };
            const aria = (mm) => {
                tool.setAttribute('aria-valuenow', String(mm));
                tool.setAttribute('aria-valuetext', draftingKit18.caliperText(mm) + (locked ? ', locked' : ''));
            };
            const settled = () => !run && Math.abs(shown - target) < 0.0015 && Math.abs(sv) < 0.02 && Math.abs(screwA - (locked ? 90 : 0)) < 0.05 && Math.abs(screwV) < 0.05;
            const commit = () => {
                const v = draftingKit18.snapCaliper(target, MAX);
                if (v === committed)
                    return;
                committed = v;
                status.textContent = draftingKit18.caliperText(v);
                this.emit('change', { value: v });
            };
            const step$ = (t) => {
                frame = 0;
                const dt = last ? Math.min(48, t - last) : 16;
                last = t;
                if (run) {
                    const k = Math.exp(-dt / RUN_TAU);
                    target += (runV * (1 - k) * RUN_TAU) / 1000;
                    runV *= k;
                    if (target <= 0 || target >= MAX || Math.abs(runV) < 4) {
                        run = 0;
                        runV = 0;
                        target = draftingKit18.snapCaliper(target, MAX);
                        spring = SETTLE;
                    }
                }
                [shown, sv] = fieldKit18.springStep(shown, sv, target, dt, spring);
                // the jaws cannot pass through each other: closing, they meet with a small knock
                if (shown < 0) {
                    shown = 0;
                    if (sv < -8)
                        microKit16.tick(this, 5);
                    sv = Math.abs(sv) > 8 ? -sv * 0.22 : 0;
                }
                if (shown > MAX) {
                    shown = MAX;
                    sv = Math.abs(sv) > 8 ? -sv * 0.22 : 0;
                }
                [screwA, screwV] = fieldKit18.springStep(screwA, screwV, locked ? 90 : 0, dt, { stiffness: 420, damping: 26, mass: 1 });
                if (settled()) {
                    shown = target;
                    sv = 0;
                    screwA = locked ? 90 : 0;
                    screwV = 0;
                    last = 0;
                    draw();
                    if (!moving) {
                        root.toggleAttribute('data-moving', false);
                        commit();
                    }
                    return;
                }
                draw();
                frame = base.raf(step$, this);
            };
            const go = () => {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    if (run)
                        target = draftingKit18.snapCaliper(target + draftingKit18.caliperRun(runV, RUN_TAU), MAX);
                    run = 0;
                    runV = 0;
                    shown = target;
                    sv = 0;
                    screwA = locked ? 90 : 0;
                    screwV = 0;
                    draw();
                    if (!moving) {
                        root.toggleAttribute('data-moving', false);
                        commit();
                    }
                    return;
                }
                if (!frame) {
                    last = 0;
                    frame = base.raf(step$, this);
                }
            };
            this.onCleanup(() => frame && base.caf(frame));
            const input = () => {
                const v = draftingKit18.snapCaliper(target, MAX);
                aria(v);
                this.emit('input', { value: v });
            };
            const moveTo = (mm, follow) => {
                target = fieldKit18.fclamp(mm, 0, MAX);
                spring = follow ? FOLLOW : SETTLE;
                root.toggleAttribute('data-moving', true);
                go();
                input();
            };
            // locked: the jaw gives a hair against the screw and comes back
            const nudge = (dir) => {
                sv += dir * 6;
                microKit16.tick(this, 3);
                go();
            };
            /* 1. the slider: drag it along the beam */
            const unit$ = () => (tool.getBoundingClientRect().width || 440) / 400; // px a drawing unit
            let dragging = false, px0 = 0, from = 0, samples = [];
            const hold = (part, e) => {
                try {
                    part.setPointerCapture?.(e.pointerId ?? 1);
                }
                catch {
                    /* synthetic */
                }
                e.preventDefault?.();
            };
            this.listen(grip, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                hold(grip, e);
                tool.focus?.({ preventScroll: true });
                if (locked)
                    return nudge(1);
                dragging = true;
                moving = true;
                run = 0;
                runV = 0;
                px0 = e.clientX;
                from = target;
                samples = [[e.timeStamp || performance.now(), target]];
                root.toggleAttribute('data-held', true);
            });
            this.listen(grip, 'pointermove', (e) => {
                if (!dragging)
                    return;
                const mm = fieldKit18.fclamp(from + (e.clientX - px0) / unit$() / K, 0, MAX);
                samples.push([e.timeStamp || performance.now(), mm]);
                if (samples.length > 6)
                    samples.shift();
                moveTo(mm, true);
            });
            const gripUp = () => {
                if (!dragging)
                    return;
                dragging = false;
                moving = false;
                root.toggleAttribute('data-held', false);
                const [t0, m0] = samples[0] || [0, target], [t1, m1] = samples[samples.length - 1] || [0, target];
                const v = t1 > t0 ? ((m1 - m0) / (t1 - t0)) * 1000 : 0;
                if (draftingKit18.caliperRun(v, RUN_TAU) && !this.reduced) {
                    run = 1;
                    runV = (draftingKit18.caliperRun(v, RUN_TAU) * 1000) / RUN_TAU;
                    spring = FOLLOW;
                }
                else {
                    target = draftingKit18.snapCaliper(target, MAX);
                    spring = SETTLE;
                }
                go();
                input();
            };
            this.listen(grip, 'pointerup', gripUp);
            this.listen(grip, 'pointercancel', gripUp);
            /* 2. the thumbwheel: roll it up to open, down to close, 0.05 mm a notch */
            let rolling = false, py0 = 0, wFrom = 0;
            this.listen(wheel, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                hold(wheel, e);
                tool.focus?.({ preventScroll: true });
                if (locked)
                    return nudge(-1);
                rolling = true;
                moving = true;
                py0 = e.clientY;
                wFrom = target;
                root.toggleAttribute('data-rolling', true);
            });
            this.listen(wheel, 'pointermove', (e) => {
                if (!rolling)
                    return;
                const notches = Math.round((py0 - e.clientY) / 3);
                const mm = draftingKit18.snapCaliper(wFrom + notches * draftingKit18.VERNIER.resolution, MAX);
                if (mm !== draftingKit18.snapCaliper(target, MAX))
                    microKit16.tick(this, 2);
                moveTo(mm, true);
            });
            const wheelUp = () => {
                if (!rolling)
                    return;
                rolling = false;
                moving = false;
                root.toggleAttribute('data-rolling', false);
                target = draftingKit18.snapCaliper(target, MAX);
                spring = SETTLE;
                go();
            };
            this.listen(wheel, 'pointerup', wheelUp);
            this.listen(wheel, 'pointercancel', wheelUp);
            /* 3. the lock screw */
            const lock = (on, emit) => {
                if (on === locked)
                    return;
                locked = on;
                root.toggleAttribute('data-locked', on);
                screw.setAttribute('aria-pressed', String(on));
                screw.setAttribute('aria-label', on ? 'Unlock the jaw' : 'Lock the jaw');
                aria(draftingKit18.snapCaliper(target, MAX));
                screwV = on ? 260 : -260;
                microKit16.tick(this, on ? [4, 30, 4] : 4);
                go();
                if (emit) {
                    if (this.flag('locked') !== on)
                        this.toggleAttribute('locked', on);
                    status.textContent = on ? 'Locked' : 'Unlocked';
                    this.emit('lock', { locked: on });
                }
            };
            screw.disabled = disabled;
            screw.setAttribute('aria-pressed', String(locked));
            screw.setAttribute('aria-label', locked ? 'Unlock the jaw' : 'Lock the jaw');
            root.toggleAttribute('data-locked', locked);
            this.listen(screw, 'click', () => !disabled && lock(!locked, true));
            /* 4. the wheel and the keys */
            let wheelTimer = 0;
            this.listen(tool, 'wheel', (e) => {
                if (disabled)
                    return;
                e.preventDefault();
                if (locked)
                    return;
                const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
                moving = true;
                moveTo(draftingKit18.snapCaliper(target - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 40)) * draftingKit18.VERNIER.resolution, MAX), false);
                clearTimeout(wheelTimer);
                wheelTimer = window.setTimeout(() => {
                    moving = false;
                    go();
                }, 260);
            }, { passive: false });
            this.onCleanup(() => clearTimeout(wheelTimer));
            this.listen(tool, 'keydown', (e) => {
                if (disabled)
                    return;
                const r = draftingKit18.VERNIER.resolution;
                const m = draftingKit18.snapCaliper(target, MAX);
                const k = e.key;
                const next = k === 'ArrowRight' || k === 'ArrowUp' ? m + (e.shiftKey ? 1 : r) :
                    k === 'ArrowLeft' || k === 'ArrowDown' ? m - (e.shiftKey ? 1 : r) :
                        k === 'PageUp' ? m + 10 : k === 'PageDown' ? m - 10 : k === 'Home' ? 0 : k === 'End' ? MAX : null;
                if (next === null) {
                    if (k === 'l' || k === 'L')
                        lock(!locked, true);
                    return;
                }
                e.preventDefault();
                if (locked)
                    return nudge(Math.sign(next - m) || 1);
                moving = false;
                moveTo(draftingKit18.snapCaliper(next, MAX), false);
            });
            this._api = {
                get: () => draftingKit18.snapCaliper(target, MAX),
                set: (mm) => {
                    target = draftingKit18.snapCaliper(mm, MAX);
                    committed = target;
                    spring = SETTLE;
                    aria(target);
                    go();
                },
                lock: (on) => lock(on, false),
            };
            aria(target);
            draw();
            fieldKit18.fieldGlow(this, sheen, () => !disabled);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'vernier-caliper-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineVernierCaliper = defineVernierCaliper;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/vernier-caliper.cjs.map