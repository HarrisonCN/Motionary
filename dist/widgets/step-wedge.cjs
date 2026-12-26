'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineStepWedge(tag = 'usa-step-wedge') {
    const ctor = base.defineElement(tag, (Base) => class StepWedge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'steps', 'increment', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        get density() {
            return darkKit18$1.densityAt(this.value, this._api?.inc ?? this.num('increment', 0.15));
        }
        get transmission() {
            return darkKit18$1.transmission(this.density);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Step wedge');
            const n = Math.round(fieldKit18.fclamp(this.num('steps', 21), 3, 41));
            const inc = fieldKit18.fclamp(this.num('increment', 0.15), 0.05, 0.5);
            let v = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, n - 1));
            const root = fieldKit18.el('div', 'usa-dark usa-step-wedge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = fieldKit18.el('div', 'usa-step-wedge-box');
            const strip = fieldKit18.el('div', 'usa-step-wedge-strip');
            strip.setAttribute('aria-hidden', 'true');
            const top = darkKit18$1.densityAt(n - 1, inc);
            for (let i = 0; i < n; i++) {
                const s = fieldKit18.el('i');
                // how dark the step looks: by the light it lets through, against the darkest step
                s.style.setProperty('--d', String(Math.round((darkKit18$1.densityAt(i, inc) / Math.max(0.01, top)) * 0.92 * 1000) / 1000));
                strip.append(s);
            }
            const probe = fieldKit18.el('span', 'usa-step-wedge-probe');
            probe.tabIndex = disabled ? -1 : 0;
            if (disabled)
                probe.setAttribute('aria-disabled', 'true');
            box.append(strip, probe);
            const read = fieldKit18.el('span', 'usa-dark-read usa-dark-mono');
            const status = fieldKit18.liveNote();
            root.append(box, read, status);
            this.append(root);
            const move = fieldKit18.fieldFollow(this, (x) => box.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), (v + 0.5) / n);
            const text = () => `Step ${v}, density ${darkKit18$1.densityAt(v, inc).toFixed(2)}, ${darkKit18$1.transmission(darkKit18$1.densityAt(v, inc))}% light`;
            const draw = () => {
                fieldKit18.ariaSlider(probe, label, v, 0, n - 1, text());
                read.textContent = `Step ${v} · D ${darkKit18$1.densityAt(v, inc).toFixed(2)} · ${darkKit18$1.transmission(darkKit18$1.densityAt(v, inc))} % light`;
            };
            const set = (k, why = true) => {
                if (disabled && why)
                    return;
                const nv = Math.round(fieldKit18.fclamp(k, 0, n - 1));
                if (nv === v)
                    return;
                v = nv;
                move.to((v + 0.5) / n);
                draw();
                if (why)
                    microKit16.tick(this, 4);
                status.textContent = text();
                this.emit('change', { step: v, density: darkKit18$1.densityAt(v, inc), transmission: darkKit18$1.transmission(darkKit18$1.densityAt(v, inc)) });
            };
            this._api = { v: () => v, set: (k) => set(k, false), inc };
            draw();
            fieldKit18.fieldPress(this, '.usa-step-wedge-probe', { keys: [] });
            fieldKit18.fieldGlow(this, box, () => !disabled);
            // the probe sits over the wedge, so the drag is on the whole light box (12 px of frame each side)
            fieldKit18.fieldDrag(this, box, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(darkKit18$1.stepAt((x - 12) / Math.max(1, r.width - 24), n));
            }, () => !disabled);
            this.listen(probe, 'keydown', (e) => {
                if (disabled)
                    return;
                const k = fieldKit18.sliderKey(v, e.key, 0, n - 1, 1, 5);
                if (k === null)
                    return;
                e.preventDefault();
                set(k);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineStepWedge = defineStepWedge;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/step-wedge.cjs.map