'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineBobbinWinder(tag = 'usa-bobbin-winder') {
    const ctor = base.defineElement(tag, (Base) => class BobbinWinder extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'weight', 'rate', 'label', 'disabled', 'haptics'];
        }
        get capacity() {
            return sewKit18.bobbinHolds(this.num('weight', 50));
        }
        get value() {
            return this._api?.v() ?? fieldKit18.fclamp(this.num('value', 0), 0, this.capacity);
        }
        get full() {
            return this.value >= this.capacity;
        }
        wind(ms = 100) {
            return this._api?.wind(ms) ?? 0;
        }
        empty() {
            this._api?.empty();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Bobbin winder');
            const weight = Math.round(fieldKit18.fclamp(this.num('weight', 50), 12, 120));
            const cap = sewKit18.bobbinHolds(weight);
            const rate = fieldKit18.fclamp(this.num('rate', 8), 0.5, 50);
            let m = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, cap) * 10) / 10;
            const root = fieldKit18.el('div', 'usa-sew usa-bobbin-winder');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const bobbin = fieldKit18.el('div', 'usa-bobbin-winder-bobbin');
            bobbin.setAttribute('role', 'meter');
            const thread = fieldKit18.el('span', 'usa-bobbin-winder-thread');
            bobbin.append(thread);
            const row = fieldKit18.el('div', 'usa-sew-row');
            const windBtn = fieldKit18.el('button', 'usa-sew-btn usa-bobbin-winder-wind', 'Wind');
            const emptyBtn = fieldKit18.el('button', 'usa-sew-btn usa-bobbin-winder-empty', 'Empty');
            for (const b of [windBtn, emptyBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            windBtn.setAttribute('aria-label', 'Wind: hold to wind thread');
            row.append(windBtn, emptyBtn);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(bobbin, row, read, status);
            this.append(root);
            const fill = fieldKit18.fieldFollow(this, (x) => thread.style.setProperty('--f', String(Math.round(x * 1000) / 1000)), m / cap);
            const full = () => m >= cap;
            const draw = () => {
                bobbin.setAttribute('aria-label', label);
                bobbin.setAttribute('aria-valuemin', '0');
                bobbin.setAttribute('aria-valuemax', String(cap));
                bobbin.setAttribute('aria-valuenow', String(m));
                bobbin.setAttribute('aria-valuetext', `${m} of ${cap} m${full() ? ', full' : ''}`);
                // full: aria-disabled, not disabled, so a held Space does not land on the next button
                windBtn.toggleAttribute('aria-disabled', full() && !disabled);
                if (full() && !disabled)
                    windBtn.setAttribute('aria-disabled', 'true');
                emptyBtn.disabled = disabled || m === 0;
                read.textContent = full() ? `Full · ${cap} m of ${weight} wt` : `${m} m of about ${cap} m (${weight} wt)`;
                root.toggleAttribute('data-full', full());
            };
            const wind = (ms) => {
                if (disabled || full())
                    return m;
                m = sewKit18.windAfter(m, ms, rate, cap);
                fill.to(m / cap);
                draw();
                this.emit('input', { metres: m });
                if (full()) {
                    microKit16.tick(this, [8, 30, 8]);
                    status.textContent = `${label}: full, ${cap} m`;
                    this.emit('full', { metres: m });
                }
                return m;
            };
            const empty = () => {
                if (disabled || m === 0)
                    return;
                m = 0;
                fill.to(0);
                draw();
                status.textContent = `${label}: empty`;
                this.emit('empty', {});
            };
            this._api = { v: () => m, wind, empty };
            draw();
            fieldKit18.fieldPress(this, '.usa-sew-btn');
            fieldKit18.fieldHold(this, windBtn, () => wind(100), 100, 100);
            this.listen(emptyBtn, 'click', () => {
                empty();
                windBtn.focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineBobbinWinder = defineBobbinWinder;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/bobbin-winder.cjs.map