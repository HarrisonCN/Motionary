import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { B as densityAt, C as transmission, D as stepAt } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow, m as fieldDrag, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineStepWedge(tag = 'usa-step-wedge') {
    const ctor = defineElement(tag, (Base) => class StepWedge extends Base {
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
            return densityAt(this.value, this._api?.inc ?? this.num('increment', 0.15));
        }
        get transmission() {
            return transmission(this.density);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Step wedge');
            const n = Math.round(fclamp(this.num('steps', 21), 3, 41));
            const inc = fclamp(this.num('increment', 0.15), 0.05, 0.5);
            let v = Math.round(fclamp(this.num('value', 0), 0, n - 1));
            const root = el('div', 'usa-dark usa-step-wedge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = el('div', 'usa-step-wedge-box');
            const strip = el('div', 'usa-step-wedge-strip');
            strip.setAttribute('aria-hidden', 'true');
            const top = densityAt(n - 1, inc);
            for (let i = 0; i < n; i++) {
                const s = el('i');
                // how dark the step looks: by the light it lets through, against the darkest step
                s.style.setProperty('--d', String(Math.round((densityAt(i, inc) / Math.max(0.01, top)) * 0.92 * 1000) / 1000));
                strip.append(s);
            }
            const probe = el('span', 'usa-step-wedge-probe');
            probe.tabIndex = disabled ? -1 : 0;
            if (disabled)
                probe.setAttribute('aria-disabled', 'true');
            box.append(strip, probe);
            const read = el('span', 'usa-dark-read usa-dark-mono');
            const status = liveNote();
            root.append(box, read, status);
            this.append(root);
            const move = fieldFollow(this, (x) => box.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), (v + 0.5) / n);
            const text = () => `Step ${v}, density ${densityAt(v, inc).toFixed(2)}, ${transmission(densityAt(v, inc))}% light`;
            const draw = () => {
                ariaSlider(probe, label, v, 0, n - 1, text());
                read.textContent = `Step ${v} · D ${densityAt(v, inc).toFixed(2)} · ${transmission(densityAt(v, inc))} % light`;
            };
            const set = (k, why = true) => {
                if (disabled && why)
                    return;
                const nv = Math.round(fclamp(k, 0, n - 1));
                if (nv === v)
                    return;
                v = nv;
                move.to((v + 0.5) / n);
                draw();
                if (why)
                    tick(this, 4);
                status.textContent = text();
                this.emit('change', { step: v, density: densityAt(v, inc), transmission: transmission(densityAt(v, inc)) });
            };
            this._api = { v: () => v, set: (k) => set(k, false), inc };
            draw();
            fieldPress(this, '.usa-step-wedge-probe', { keys: [] });
            fieldGlow(this, box, () => !disabled);
            // the probe sits over the wedge, so the drag is on the whole light box (12 px of frame each side)
            fieldDrag(this, box, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(stepAt((x - 12) / Math.max(1, r.width - 24), n));
            }, () => !disabled);
            this.listen(probe, 'keydown', (e) => {
                if (disabled)
                    return;
                const k = sliderKey(v, e.key, 0, n - 1, 1, 5);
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineStepWedge };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/step-wedge.js.map