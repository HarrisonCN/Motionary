'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs))
        el.setAttribute(k, String(v));
    return el;
};
function defineGearTrain(tag = 'usa-gear-train') {
    const ctor = base.defineElement(tag, (Base) => class GearTrain extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['teeth', 'rpm', 'label', 'disabled', 'haptics'];
        }
        get angle() {
            return this._api?.angle() ?? 0;
        }
        get ratios() {
            return this._api?.ratios.slice() ?? [];
        }
        turn(degrees) {
            this._api?.turn(Number(degrees) || 0);
        }
        mount() {
            const disabled = this.flag('disabled');
            const teeth = benchKit31$1.parseTeeth(this.getAttribute('teeth'));
            const ratios = benchKit31$1.gearRatios(teeth);
            const rpm = this.num('rpm', 0);
            const mod = 4;
            const radii = teeth.map((t) => benchKit31$1.gearRadius(t, mod));
            // centres in a row, each gear touching the last at the pitch circle; a little zig-zag keeps the row compact
            const cx = [];
            const cy = [];
            radii.forEach((r, i) => {
                if (!i) {
                    cx.push(r + 10);
                    cy.push(0);
                    return;
                }
                const d = radii[i - 1] + r;
                const dy = (i % 2 ? 1 : -1) * Math.min(d * 0.35, 14);
                cx.push(cx[i - 1] + Math.sqrt(d * d - dy * dy));
                cy.push(cy[i - 1] + dy);
            });
            const top = Math.min(...cy.map((y, i) => y - radii[i])) - 10;
            const bottom = Math.max(...cy.map((y, i) => y + radii[i])) + 10;
            const width = cx[cx.length - 1] + radii[radii.length - 1] + 10;
            const root = moments.make('div', 'usa-bench usa-gears');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const pic = svg('svg', { viewBox: `0 ${top.toFixed(1)} ${width.toFixed(1)} ${(bottom - top).toFixed(1)}`, class: 'usa-gears-svg' });
            pic.setAttribute('aria-hidden', 'true');
            const groups = teeth.map((t, i) => {
                const g = svg('g', { class: i ? 'usa-gear' : 'usa-gear usa-gear-driver' });
                g.append(svg('path', { d: benchKit31$1.gearPath(t, radii[i]), 'fill-rule': 'evenodd' }));
                g.append(svg('line', { x1: 0, y1: 0, x2: radii[i] * 0.62, y2: 0, class: 'usa-gear-mark' }));
                if (!i)
                    g.append(svg('circle', { cx: radii[0] * 0.62, cy: 0, r: 5, class: 'usa-gear-crank' }));
                const wrap = svg('g', { transform: `translate(${cx[i].toFixed(2)} ${cy[i].toFixed(2)})` });
                wrap.append(g);
                pic.append(wrap);
                return g;
            });
            const knob = moments.make('span', 'usa-gears-knob');
            knob.setAttribute('role', 'slider');
            knob.setAttribute('aria-label', this.str('label', 'Gears'));
            knob.setAttribute('aria-valuemin', '0');
            knob.setAttribute('aria-valuemax', '359');
            knob.tabIndex = disabled ? -1 : 0;
            if (disabled)
                knob.setAttribute('aria-disabled', 'true');
            knob.style.setProperty('--x', `${((cx[0] / width) * 100).toFixed(2)}%`);
            knob.style.setProperty('--y', `${(((cy[0] - top) / (bottom - top)) * 100).toFixed(2)}%`);
            knob.style.setProperty('--d', `${(((radii[0] * 2) / width) * 100).toFixed(2)}%`);
            const stage = moments.make('div', 'usa-gears-stage');
            stage.append(pic, knob);
            const read = moments.make('div', 'usa-gears-read usa-bench-mono');
            read.setAttribute('aria-hidden', 'true');
            const cells = teeth.map((t, i) => {
                const c = moments.make('span', '', `${t}T · ${ratios[i] > 0 ? '↻' : '↺'} ×${Math.abs(ratios[i])}`);
                return read.appendChild(c);
            });
            cells[cells.length - 1].toggleAttribute('data-out', true);
            root.append(stage, read);
            this.append(root);
            let angle = 0; // driver, degrees, unbounded
            let spin = 0; // degrees per ms after a flick
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const draw = () => {
                groups.forEach((g, i) => g.setAttribute('transform', `rotate(${(angle * ratios[i] + benchKit31$1.gearPhase(teeth[i], i)).toFixed(2)})`));
                const turns = Math.round((angle / 360) * 100) / 100;
                const a = ((Math.round(angle) % 360) + 360) % 360;
                knob.setAttribute('aria-valuenow', String(a));
                const out = Math.round(turns * ratios[ratios.length - 1] * 100) / 100;
                knob.setAttribute('aria-valuetext', `${a}°, ${turns} turns; last gear ${Math.abs(out)} turns ${out < 0 ? 'the other way' : 'the same way'}`);
            };
            draw();
            let lastTooth = 0;
            const moveTo = (next, final) => {
                angle = next;
                draw();
                const turns = Math.round((angle / 360) * 100) / 100;
                const tooth = Math.floor(angle / (360 / teeth[0]));
                if (tooth !== lastTooth) {
                    lastTooth = tooth;
                    microKit16.tick(this, 2);
                }
                this.emit(final ? 'change' : 'turn', { angle: Math.round(angle * 100) / 100, turns });
            };
            const coast = () => {
                if (this.reduced || Math.abs(spin) < 0.02) {
                    spin = 0;
                    return moveTo(angle, true);
                }
                stopLoop();
                let last = performance.now();
                loop = base.onFrame(() => {
                    const t = performance.now();
                    const dt = Math.min(48, t - last);
                    last = t;
                    spin *= Math.pow(0.9975, dt);
                    if (Math.abs(spin) < 0.01) {
                        stopLoop();
                        spin = 0;
                        moveTo(angle, true);
                        motor();
                        return;
                    }
                    moveTo(angle + spin * dt, false);
                }, this);
            };
            const motor = () => {
                if (!rpm || this.reduced || disabled)
                    return;
                stopLoop();
                let last = performance.now();
                loop = base.onFrame(() => {
                    const t = performance.now();
                    const dt = Math.min(48, t - last);
                    last = t;
                    moveTo(angle + ((rpm * 360) / 60000) * dt, false);
                }, this);
            };
            this._api = {
                angle: () => angle,
                ratios,
                turn: (d) => {
                    if (disabled)
                        return;
                    stopLoop();
                    moveTo(angle + d, true);
                    motor();
                },
            };
            const centre = () => {
                const r = knob.getBoundingClientRect();
                return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            };
            let drag = null;
            const pointerAngle = (e) => {
                const c = centre();
                return (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI;
            };
            this.listen(knob, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                stopLoop();
                drag = { a: pointerAngle(e), t: performance.now(), v: 0 };
                knob.setPointerCapture?.(e.pointerId);
                root.toggleAttribute('data-grab', true);
                e.preventDefault();
            });
            this.listen(knob, 'pointermove', (e) => {
                if (!drag)
                    return;
                const a = pointerAngle(e);
                const d = ((((a - drag.a) % 360) + 540) % 360) - 180;
                const t = performance.now();
                drag.v = d / Math.max(8, t - drag.t);
                drag.a = a;
                drag.t = t;
                moveTo(angle + d, false);
            });
            const letGo = () => {
                if (!drag)
                    return;
                spin = performance.now() - drag.t < 80 ? Math.max(-2, Math.min(2, drag.v)) : 0;
                drag = null;
                root.removeAttribute('data-grab');
                if (spin)
                    coast();
                else
                    moveTo(angle, true);
                if (!spin)
                    motor();
            };
            this.listen(knob, 'pointerup', letGo);
            this.listen(knob, 'pointercancel', letGo);
            this.listen(knob, 'keydown', (e) => {
                if (disabled)
                    return;
                const by = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 90, PageDown: -90 };
                if (e.key === 'Home')
                    this._api?.turn(-angle);
                else if (e.key in by)
                    this._api?.turn(by[e.key]);
                else
                    return;
                e.preventDefault();
            });
            motor();
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGearTrain = defineGearTrain;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/gear-train.cjs.map