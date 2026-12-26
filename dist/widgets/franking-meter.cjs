'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineFrankingMeter(tag = 'usa-franking-meter') {
    const ctor = base.defineElement(tag, (Base) => class FrankingMeter extends Base {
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
            let wheels = postKit18$1.wheelsOf(Math.round(Math.max(0, this.num('value', 1.35)) * 100));
            let count = 0;
            let focusAt = 0;
            const root = fieldKit18.el('div', 'usa-post usa-franking-meter');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = fieldKit18.el('div', 'usa-franking-meter-body');
            const display = fieldKit18.el('span', 'usa-franking-meter-display');
            const wheelRow = fieldKit18.el('div', 'usa-franking-meter-wheels');
            wheelRow.setAttribute('role', 'group');
            wheelRow.setAttribute('aria-label', `${label} postage`);
            const places = ['tens', 'units', 'tenths', 'hundredths'];
            const parts = wheels.map((_, i) => {
                const w = fieldKit18.el('span', 'usa-franking-meter-wheel');
                w.setAttribute('role', 'spinbutton');
                w.setAttribute('aria-label', `${places[i]} wheel`);
                w.setAttribute('aria-valuemin', '0');
                w.setAttribute('aria-valuemax', '9');
                w.tabIndex = i === 0 && !disabled ? 0 : -1;
                if (disabled)
                    w.setAttribute('aria-disabled', 'true');
                if (i === 2)
                    wheelRow.append(fieldKit18.el('span', 'usa-franking-meter-dot', '.'));
                wheelRow.append(w);
                return w;
            });
            const printBtn = fieldKit18.el('button', 'usa-post-btn usa-franking-meter-print', 'Print');
            printBtn.type = 'button';
            printBtn.disabled = disabled;
            body.append(display, wheelRow, printBtn);
            const strip = fieldKit18.el('div', 'usa-franking-meter-strip');
            strip.setAttribute('aria-hidden', 'true');
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(body, strip, read, status);
            this.append(root);
            const out = fieldKit18.fieldFollow(this, (x) => {
                strip.style.setProperty('--o', String(Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000));
                strip.style.setProperty('--y', `${Math.round((1 - x) * -14 * 10) / 10}px`);
            }, 0);
            const draw = () => {
                const c = postKit18$1.centsOf(wheels);
                parts.forEach((w, i) => {
                    w.textContent = String(wheels[i]);
                    w.setAttribute('aria-valuenow', String(wheels[i]));
                });
                display.textContent = `POSTAGE ${postKit18$1.money(c / 100, cur)}`;
                read.textContent = count ? `${count} printed` : 'Set the postage, then print';
                printBtn.disabled = disabled || c === 0;
            };
            const set = (cents) => {
                wheels = postKit18$1.wheelsOf(cents);
                draw();
            };
            const print = () => {
                const c = postKit18$1.centsOf(wheels);
                if (disabled || !c)
                    return;
                count++;
                strip.replaceChildren(fieldKit18.el('span', '', 'MOTIONARY POST'), fieldKit18.el('span', '', postKit18$1.money(c / 100, cur)));
                out.set(0);
                out.to(1);
                draw();
                microKit16.tick(this, [8, 24, 8]);
                status.textContent = `Printed ${postKit18$1.money(c / 100, cur)}`;
                this.emit('print', { value: c / 100, cents: c, count });
            };
            this._api = { c: () => postKit18$1.centsOf(wheels), n: () => count, set, print };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            fieldKit18.fieldGlow(this, display, () => !disabled);
            this.listen(wheelRow, 'keydown', (e) => {
                if (disabled)
                    return;
                const i = parts.indexOf(e.target);
                if (i < 0)
                    return;
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    wheels = postKit18$1.turnWheel(wheels, i, e.key === 'ArrowUp' ? 1 : -1);
                    draw();
                    microKit16.tick(this, 3);
                    const c = postKit18$1.centsOf(wheels);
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
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFrankingMeter = defineFrankingMeter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/franking-meter.cjs.map