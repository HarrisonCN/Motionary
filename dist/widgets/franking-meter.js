import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { w as wheelsOf, c as centsOf, t as turnWheel, m as money } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineFrankingMeter(tag = 'usa-franking-meter') {
    const ctor = defineElement(tag, (Base) => class FrankingMeter extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'currency', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return (this._api?.c() ?? Math.round(Math.max(0, this.num('value', 1.35)) * 100)) / 100;
        }
        set value(n) {
            if (this._api)
                this._api.set(Math.round(n * 100));
            else
                this.setAttribute('value', String(n));
        }
        get count() {
            return this._api?.n() ?? 0;
        }
        print() {
            this._api?.print();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Franking meter');
            const cur = this.str('currency', '€');
            let wheels = wheelsOf(Math.round(Math.max(0, this.num('value', 1.35)) * 100));
            let count = 0;
            let focusAt = 0;
            const root = el('div', 'usa-post usa-franking-meter');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = el('div', 'usa-franking-meter-body');
            const display = el('span', 'usa-franking-meter-display');
            const wheelRow = el('div', 'usa-franking-meter-wheels');
            wheelRow.setAttribute('role', 'group');
            wheelRow.setAttribute('aria-label', `${label} postage`);
            const places = ['tens', 'units', 'tenths', 'hundredths'];
            const parts = wheels.map((_, i) => {
                const w = el('span', 'usa-franking-meter-wheel');
                w.setAttribute('role', 'spinbutton');
                w.setAttribute('aria-label', `${places[i]} wheel`);
                w.setAttribute('aria-valuemin', '0');
                w.setAttribute('aria-valuemax', '9');
                w.tabIndex = i === 0 && !disabled ? 0 : -1;
                if (disabled)
                    w.setAttribute('aria-disabled', 'true');
                if (i === 2)
                    wheelRow.append(el('span', 'usa-franking-meter-dot', '.'));
                wheelRow.append(w);
                return w;
            });
            const printBtn = el('button', 'usa-post-btn usa-franking-meter-print', 'Print');
            printBtn.type = 'button';
            printBtn.disabled = disabled;
            body.append(display, wheelRow, printBtn);
            const strip = el('div', 'usa-franking-meter-strip');
            strip.setAttribute('aria-hidden', 'true');
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(body, strip, read, status);
            this.append(root);
            const out = fieldFollow(this, (x) => {
                strip.style.setProperty('--o', String(Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000));
                strip.style.setProperty('--y', `${Math.round((1 - x) * -14 * 10) / 10}px`);
            }, 0);
            const draw = () => {
                const c = centsOf(wheels);
                parts.forEach((w, i) => {
                    w.textContent = String(wheels[i]);
                    w.setAttribute('aria-valuenow', String(wheels[i]));
                });
                display.textContent = `POSTAGE ${money(c / 100, cur)}`;
                read.textContent = count ? `${count} printed` : 'Set the postage, then print';
                printBtn.disabled = disabled || c === 0;
            };
            const set = (cents) => {
                wheels = wheelsOf(cents);
                draw();
            };
            const print = () => {
                const c = centsOf(wheels);
                if (disabled || !c)
                    return;
                count++;
                strip.replaceChildren(el('span', '', 'MOTIONARY POST'), el('span', '', money(c / 100, cur)));
                out.set(0);
                out.to(1);
                draw();
                tick(this, [8, 24, 8]);
                status.textContent = `Printed ${money(c / 100, cur)}`;
                this.emit('print', { value: c / 100, cents: c, count });
            };
            this._api = { c: () => centsOf(wheels), n: () => count, set, print };
            draw();
            fieldPress(this, '.usa-post-btn');
            fieldGlow(this, display, () => !disabled);
            this.listen(wheelRow, 'keydown', (e) => {
                if (disabled)
                    return;
                const i = parts.indexOf(e.target);
                if (i < 0)
                    return;
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    wheels = turnWheel(wheels, i, e.key === 'ArrowUp' ? 1 : -1);
                    draw();
                    tick(this, 3);
                    const c = centsOf(wheels);
                    this.emit('change', { value: c / 100, cents: c });
                }
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    const n = Math.max(0, Math.min(parts.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
                    if (n === i)
                        return;
                    e.preventDefault();
                    parts[focusAt].tabIndex = -1;
                    focusAt = n;
                    parts[n].tabIndex = 0;
                    parts[n].focus();
                }
            });
            this.listen(printBtn, 'click', print);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFrankingMeter };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/franking-meter.js.map