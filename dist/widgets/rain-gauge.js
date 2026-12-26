import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress, x as fieldHold, M as rainWord, N as rainAfter } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineRainGauge(tag = 'usa-rain-gauge') {
    const ctor = defineElement(tag, (Base) => class RainGauge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'shower', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        rain(mm) {
            this._api?.add(mm ?? Math.max(0.1, this.num('shower', 0.5)));
        }
        empty() {
            this._api?.empty();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Rain gauge');
            const max = Math.max(5, this.num('max', 50));
            const shower = Math.max(0.1, this.num('shower', 0.5));
            let mm = fclamp(this.num('value', 0), 0, max);
            const root = el('div', 'usa-field usa-rain-gauge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tube = el('div', 'usa-rain-gauge-tube');
            tube.setAttribute('role', 'meter');
            tube.setAttribute('aria-label', label);
            tube.setAttribute('aria-valuemin', '0');
            tube.setAttribute('aria-valuemax', String(max));
            const scale = el('span', 'usa-rain-gauge-scale');
            for (let m = 0; m <= max; m += max <= 20 ? 2 : 10) {
                const mark = el('i', '', String(m));
                mark.style.setProperty('--f', String(m / max));
                scale.append(mark);
            }
            const water = el('span', 'usa-rain-gauge-water');
            const drops = el('span', 'usa-rain-gauge-drops');
            for (const p of [scale, water, drops])
                p.setAttribute('aria-hidden', 'true');
            tube.append(water, scale, drops);
            const read = el('span', 'usa-field-read');
            const row = el('div', 'usa-field-row');
            const showerBtn = el('button', 'usa-field-btn usa-rain-gauge-shower', 'Shower');
            const emptyBtn = el('button', 'usa-field-btn usa-rain-gauge-empty', 'Empty');
            for (const b of [showerBtn, emptyBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            showerBtn.setAttribute('aria-label', `Shower: add ${shower} mm, hold for more`);
            row.append(showerBtn, emptyBtn);
            const status = liveNote();
            root.append(tube, read, row, status);
            this.append(root);
            const level = fieldFollow(this, (x) => water.style.setProperty('--f', String(Math.round(fclamp(x, 0, 1.04) * 1000) / 1000)), mm / max);
            const draw = () => {
                const v = Math.round(mm * 10) / 10;
                tube.setAttribute('aria-valuenow', String(v));
                tube.setAttribute('aria-valuetext', `${v} mm, ${rainWord(mm)}`);
                read.textContent = `${v} mm · ${rainWord(mm)}`;
                emptyBtn.disabled = disabled || mm <= 0;
                root.toggleAttribute('data-full', mm >= max);
            };
            const splash = () => {
                if (this.reduced)
                    return;
                const d = el('i');
                d.style.setProperty('--x', `${20 + Math.round(Math.random() * 60)}%`);
                drops.append(d);
                setTimeout(() => d.remove(), 600);
            };
            const add = (n) => {
                if (disabled)
                    return;
                const was = mm;
                const r = rainAfter(mm, n, max);
                mm = r.mm;
                level.to(mm / max);
                splash();
                draw();
                if (mm !== was)
                    this.emit('change', { value: mm, word: rainWord(mm) });
                if (r.over > 0 && was < max) {
                    tick(this, [10, 40, 10]);
                    status.textContent = `Full: ${max} mm, the rest ran over`;
                    this.emit('full', { value: mm, over: r.over });
                }
            };
            const empty = () => {
                if (disabled || mm <= 0)
                    return;
                const was = mm;
                mm = 0;
                level.to(0);
                draw();
                tick(this, 8);
                status.textContent = `Emptied ${Math.round(was * 10) / 10} mm`;
                this.emit('empty', { was });
                this.emit('change', { value: 0, word: rainWord(0) });
            };
            const set = (n) => {
                mm = fclamp(n, 0, max);
                level.to(mm / max);
                draw();
            };
            this._api = { v: () => mm, add, set, empty };
            draw();
            fieldPress(this, '.usa-field-btn');
            // held: the first step at once, then faster; each repeat rains one step more than the last, up to four
            fieldHold(this, showerBtn, (n) => add(shower * Math.min(4, 1 + Math.floor(n / 3))), 380, 140);
            this.listen(showerBtn, 'pointerup', () => status.textContent = `${Math.round(mm * 10) / 10} mm, ${rainWord(mm)}`);
            this.listen(showerBtn, 'keyup', () => status.textContent = `${Math.round(mm * 10) / 10} mm, ${rainWord(mm)}`);
            this.listen(emptyBtn, 'click', empty);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineRainGauge };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/rain-gauge.js.map