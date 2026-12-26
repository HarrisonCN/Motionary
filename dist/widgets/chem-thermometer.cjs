'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const LO = 14, HI = 30;
function defineChemThermometer(tag = 'usa-chem-thermometer') {
    const ctor = base.defineElement(tag, (Base) => class ChemThermometer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'time', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fieldKit18.fclamp(this.num('value', 20), LO, HI);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get seconds() {
            return darkKit18$1.devTimeAt(this.num('time', 540), this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Developer thermometer');
            const at20 = Math.max(10, this.num('time', 540));
            const half = (n) => Math.round(fieldKit18.fclamp(n, LO, HI) * 2) / 2;
            let v = half(this.num('value', 20));
            const root = fieldKit18.el('div', 'usa-dark usa-chem-thermometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const glass = fieldKit18.el('div', 'usa-chem-thermometer-glass');
            glass.tabIndex = disabled ? -1 : 0;
            if (disabled)
                glass.setAttribute('aria-disabled', 'true');
            glass.setAttribute('aria-orientation', 'vertical');
            let ticks = '';
            for (let t = LO; t <= HI; t += 2) {
                const y = 120 - ((t - LO) / (HI - LO)) * 120;
                ticks += `<line x1="0" x2="${t % 4 === 2 ? 10 : 6}" y1="${y}" y2="${y}"/>`;
            }
            glass.append(fieldKit18.svgOf(ticks, '', '0 0 16 120'));
            const column = fieldKit18.el('span', 'usa-chem-thermometer-column');
            glass.append(column);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(glass, read, status);
            this.append(root);
            const rise = fieldKit18.fieldFollow(this, (x) => column.style.setProperty('--h', String(Math.round(x * 10000) / 10000)), (v - LO) / (HI - LO));
            const text = () => `${v.toFixed(1)} °C, develop ${darkKit18$1.mmss(darkKit18$1.devTimeAt(at20, v))}${darkKit18$1.tempWord(v) === 'in range' ? '' : `, ${darkKit18$1.tempWord(v)}`}`;
            const draw = () => {
                fieldKit18.ariaSlider(glass, label, v, LO, HI, text());
                read.textContent = darkKit18$1.tempWord(v) === 'in range' ? `${v.toFixed(1)} °C · develop ${darkKit18$1.mmss(darkKit18$1.devTimeAt(at20, v))}` : `${v.toFixed(1)} °C · ${darkKit18$1.tempWord(v)} (keep ${darkKit18$1.WARM.lo}–${darkKit18$1.WARM.hi} °C)`;
                root.toggleAttribute('data-out', darkKit18$1.tempWord(v) !== 'in range');
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = half(n);
                if (nv === v)
                    return;
                v = nv;
                rise.to((v - LO) / (HI - LO));
                draw();
                if (why)
                    microKit16.tick(this, 4);
                status.textContent = text();
                this.emit('change', { temp: v, seconds: darkKit18$1.devTimeAt(at20, v), range: darkKit18$1.tempWord(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldKit18.fieldPress(this, '.usa-chem-thermometer-glass', { keys: [] });
            fieldKit18.fieldDrag(this, glass, (_x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the scale runs 12 px from the top to 24 px from the bottom of the glass
                set(LO + fieldKit18.fclamp(1 - (y - 12) / Math.max(1, r.height - 36), 0, 1) * (HI - LO), true);
            }, () => !disabled);
            this.listen(glass, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = fieldKit18.sliderKey(v, e.key, LO, HI, 0.5, 2);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, true);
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

exports.defineChemThermometer = defineChemThermometer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/chem-thermometer.cjs.map