'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var shared = require('../chunks/shared-Cy83NvQG.cjs');

var css = "usa-stepper{--usa-st-c:#2456E8;--usa-st-size:30px;position:relative;display:flex;justify-content:space-between;gap:8px;padding:0;counter-reset:s;max-width:100%}usa-stepper[data-orientation=\"vertical\"]{flex-direction:column;gap:22px}.usa-st-rail{position:absolute;left:calc(var(--usa-st-size)/2);right:calc(var(--usa-st-size)/2);top:calc(var(--usa-st-size)/2 - 1.5px);height:3px;border-radius:3px;background:color-mix(in srgb,#15171b 10%,transparent);box-shadow:inset 0 1px 1px rgb(18 19 22/.08);pointer-events:none}usa-stepper[data-orientation=\"vertical\"] .usa-st-rail{left:calc(var(--usa-st-size)/2 - 1.5px);right:auto;top:calc(var(--usa-st-size)/2);bottom:calc(var(--usa-st-size)/2);width:3px;height:auto}.usa-st-fill{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--usa-st-c) 82%,#fff),var(--usa-st-c));transform-origin:0 0;transform:scaleX(calc(var(--usa-st-p,0%) / 100%))}usa-stepper[data-orientation=\"vertical\"] .usa-st-fill{background:linear-gradient(180deg,color-mix(in srgb,var(--usa-st-c) 82%,#fff),var(--usa-st-c));transform:scaleY(calc(var(--usa-st-p,0%) / 100%))}.usa-st-step{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;font:600 12px/1.25 system-ui,sans-serif;letter-spacing:-.003em;text-align:center;color:color-mix(in srgb,currentColor 52%,transparent);transition:color .3s}usa-stepper[data-orientation=\"vertical\"] .usa-st-step{flex-direction:row;text-align:left;gap:10px}.usa-st-step[data-current],.usa-st-step[data-done]{color:inherit}.usa-st-dot{position:relative;display:grid;place-items:center;flex:none;width:var(--usa-st-size);height:var(--usa-st-size);border-radius:50%;background:var(--usa-st-bg,linear-gradient(#fff,#f3f4f6));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,#15171b 16%,transparent),0 1px 1px rgb(18 19 22/.06);color:color-mix(in srgb,#15171b 50%,transparent);font-weight:650;font-variant-numeric:tabular-nums;transition:background .28s,box-shadow .28s,color .28s}.usa-st-step[data-current] .usa-st-dot{background:var(--usa-st-bg,#fff);box-shadow:inset 0 0 0 2px var(--usa-st-c),0 0 0 4px color-mix(in srgb,var(--usa-st-c) 12%,transparent),0 2px 6px -2px color-mix(in srgb,var(--usa-st-c) 45%,transparent);color:var(--usa-st-c)}.usa-st-step[data-done] .usa-st-dot{background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/0) 60%),var(--usa-st-c);box-shadow:0 1px 2px color-mix(in srgb,var(--usa-st-c) 40%,transparent);color:#fff}.usa-st-check{position:absolute;width:58%;height:58%;fill:none;stroke:#fff;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:20;stroke-dashoffset:20;opacity:0}.usa-st-step[data-done] .usa-st-check{stroke-dashoffset:0;opacity:1}.usa-st-num{transition:opacity .18s}.usa-st-step[data-done] .usa-st-num{opacity:0}.usa-st-step[data-clickable],usa-stepper[clickable] .usa-st-step{cursor:pointer}.usa-st-step:focus-visible{outline:none}.usa-st-step:focus-visible .usa-st-dot{outline:2px solid var(--usa-st-c);outline-offset:2px}@media (prefers-reduced-motion:reduce){.usa-st-dot,.usa-st-step,.usa-st-num{transition:none}}";

/** Positions of a damped spring from 0 to 1 at `n` even steps (ζ ≈ .78, so it passes 1 by about 2% and settles). */
function stepperSpring(n = 14, zeta = 0.78) {
    const out = [];
    const w = 9.5; // rad over the whole run
    const wd = w * Math.sqrt(1 - zeta * zeta);
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
/** When (0..1 of the run) the spring first reaches `p` of the way. */
function stepperArrival(p = 0.92, n = 60) {
    const k = stepperSpring(n);
    const i = k.findIndex((v) => v >= p);
    return i < 0 ? 1 : i / n;
}
/** One run of the ink along the rail, ms. */
const RUN = 640;
const C = 'var(--usa-st-c)';
const mix = (p) => `color-mix(in srgb,var(--usa-st-c) ${p}%,transparent)`;
function defineStepper(tag = 'usa-stepper') {
    // contract-exempt: attr-unobserved(value) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
    return base.defineElement(tag, (Base) => {
        class UsaStepper extends Base {
            constructor() {
                super(...arguments);
                this._steps = [];
                this._v = 0;
                this._fill = null;
            }
            static get observedAttributes() {
                return ['orientation', 'label', 'clickable'];
            }
            get steps() {
                return this._steps;
            }
            get value() {
                return this._v;
            }
            set value(v) {
                this.go(v);
            }
            mount() {
                this.dataset.orientation = this.str('orientation', 'horizontal') === 'vertical' ? 'vertical' : 'horizontal';
                this.setAttribute('role', 'list');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Progress'));
                this._steps = shared.ownChildren(this);
                if (!this.querySelector(':scope > .usa-st-rail')) {
                    const rail = document.createElement('span');
                    rail.className = 'usa-st-rail';
                    rail.setAttribute('data-usa-part', '');
                    rail.setAttribute('aria-hidden', 'true');
                    rail.innerHTML = '<span class="usa-st-fill"></span>';
                    this.prepend(rail);
                }
                this._fill = this.querySelector('.usa-st-fill');
                this._steps.forEach((s, i) => {
                    s.classList.add('usa-st-step');
                    s.setAttribute('role', 'listitem');
                    s.style.setProperty('--usa-st-i', String(i));
                    if (!s.querySelector(':scope > .usa-st-dot')) {
                        const d = document.createElement('span');
                        d.className = 'usa-st-dot';
                        d.setAttribute('aria-hidden', 'true');
                        d.setAttribute('data-usa-part', '');
                        d.innerHTML = `<span class="usa-st-num">${i + 1}</span><svg class="usa-st-check" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.8"/></svg>`;
                        s.prepend(d);
                    }
                    if (s.hasAttribute('data-clickable') || this.flag('clickable')) {
                        this.listen(s, 'click', () => this.go(i));
                        // 13.1.0: clickable steps are keyboard reachable — in the tab order, Enter / Space go to the step
                        if (!s.hasAttribute('tabindex')) {
                            s.tabIndex = 0;
                            this.onCleanup(() => s.removeAttribute('tabindex'));
                        }
                        this.listen(s, 'keydown', (e) => {
                            if (e.key !== 'Enter' && e.key !== ' ')
                                return;
                            e.preventDefault();
                            this.go(i);
                        });
                    }
                });
                this._v = shared.clampN(this.num('value', 0) | 0, 0, Math.max(0, this._steps.length - 1));
                this.sync(-1);
            }
            sync(prev) {
                const n = this._steps.length;
                this._steps.forEach((s, i) => {
                    s.toggleAttribute('data-done', i < this._v);
                    s.toggleAttribute('data-current', i === this._v);
                    if (i === this._v)
                        s.setAttribute('aria-current', 'step');
                    else
                        s.removeAttribute('aria-current');
                });
                const pct = n > 1 ? (this._v / (n - 1)) * 100 : 0;
                this.style.setProperty('--usa-st-p', pct.toFixed(2) + '%');
                if (prev < 0 || this.reduced)
                    return;
                // the ink runs from the old fill to the new one on a sampled spring
                const from = n > 1 ? prev / (n - 1) : 0;
                const to = n > 1 ? this._v / (n - 1) : 0;
                const vertical = this.dataset.orientation === 'vertical';
                if (this._fill && from !== to) {
                    const axis = vertical ? 'scaleY' : 'scaleX';
                    this.motion(this._fill, stepperSpring().map((k) => ({ transform: `${axis}(${(from + (to - from) * k).toFixed(4)})` })), { duration: RUN, easing: 'linear' });
                }
                // the step lights when the ink reaches it (going back, at once)
                const arrive = this._v > prev ? Math.round(RUN * stepperArrival()) : 0;
                const cur = this._steps[this._v]?.querySelector('.usa-st-dot');
                if (cur)
                    this.motion(cur, [
                        { transform: 'scale(1)', boxShadow: `inset 0 0 0 0 ${C}, 0 0 0 0 ${mix(34)}, 0 2px 6px -2px ${mix(0)}` },
                        { transform: 'scale(1.09)', boxShadow: `inset 0 0 0 2px ${C}, 0 0 0 7px ${mix(10)}, 0 2px 6px -2px ${mix(45)}`, offset: 0.3 },
                        { transform: 'scale(.98)', offset: 0.62 },
                        { transform: 'scale(1)', boxShadow: `inset 0 0 0 2px ${C}, 0 0 0 4px ${mix(12)}, 0 2px 6px -2px ${mix(45)}` },
                    ], { duration: 560, delay: arrive, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
                if (this._v > prev) {
                    const done = this._steps[prev]?.querySelector('.usa-st-check');
                    if (done)
                        this.motion(done, [{ strokeDashoffset: 20, transform: 'scale(.6)' }, { strokeDashoffset: 0, transform: 'scale(1.06)', offset: 0.7 }, { strokeDashoffset: 0, transform: 'scale(1)' }], { duration: 420, delay: 40, easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'backwards' });
                }
            }
            go(i) {
                const v = shared.clampN(Math.round(i), 0, Math.max(0, this._steps.length - 1));
                if (v === this._v)
                    return;
                const prev = this._v;
                this._v = v;
                this.setAttribute('value', String(v));
                this.sync(prev);
                this.emit('change', { value: v });
            }
            next() {
                this.go(this._v + 1);
            }
            prev() {
                this.go(this._v - 1);
            }
        }
        return UsaStepper;
    }, { id: 'stepper', text: css });
}

exports.defineStepper = defineStepper;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/stepper.cjs.map