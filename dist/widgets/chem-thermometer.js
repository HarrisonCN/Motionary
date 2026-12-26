import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { d as devTimeAt, W as WARM, t as tempWord, m as mmss } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

const LO = 14, HI = 30;
function defineChemThermometer(tag = 'usa-chem-thermometer') {
    const ctor = defineElement(tag, (Base) => class ChemThermometer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'time', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(this.num('value', 20), LO, HI);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get seconds() {
            return devTimeAt(this.num('time', 540), this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Developer thermometer');
            const at20 = Math.max(10, this.num('time', 540));
            const half = (n) => Math.round(fclamp(n, LO, HI) * 2) / 2;
            let v = half(this.num('value', 20));
            const root = el('div', 'usa-dark usa-chem-thermometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const glass = el('div', 'usa-chem-thermometer-glass');
            glass.tabIndex = disabled ? -1 : 0;
            if (disabled)
                glass.setAttribute('aria-disabled', 'true');
            glass.setAttribute('aria-orientation', 'vertical');
            let ticks = '';
            for (let t = LO; t <= HI; t += 2) {
                const y = 120 - ((t - LO) / (HI - LO)) * 120;
                ticks += `<line x1="0" x2="${t % 4 === 2 ? 10 : 6}" y1="${y}" y2="${y}"/>`;
            }
            glass.append(svgOf(ticks, '', '0 0 16 120'));
            const column = el('span', 'usa-chem-thermometer-column');
            glass.append(column);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(glass, read, status);
            this.append(root);
            const rise = fieldFollow(this, (x) => column.style.setProperty('--h', String(Math.round(x * 10000) / 10000)), (v - LO) / (HI - LO));
            const text = () => `${v.toFixed(1)} °C, develop ${mmss(devTimeAt(at20, v))}${tempWord(v) === 'in range' ? '' : `, ${tempWord(v)}`}`;
            const draw = () => {
                ariaSlider(glass, label, v, LO, HI, text());
                read.textContent = tempWord(v) === 'in range' ? `${v.toFixed(1)} °C · develop ${mmss(devTimeAt(at20, v))}` : `${v.toFixed(1)} °C · ${tempWord(v)} (keep ${WARM.lo}–${WARM.hi} °C)`;
                root.toggleAttribute('data-out', tempWord(v) !== 'in range');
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
                    tick(this, 4);
                status.textContent = text();
                this.emit('change', { temp: v, seconds: devTimeAt(at20, v), range: tempWord(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldPress(this, '.usa-chem-thermometer-glass', { keys: [] });
            fieldDrag(this, glass, (_x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the scale runs 12 px from the top to 24 px from the bottom of the glass
                set(LO + fclamp(1 - (y - 12) / Math.max(1, r.height - 36), 0, 1) * (HI - LO), true);
            }, () => !disabled);
            this.listen(glass, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(v, e.key, LO, HI, 0.5, 2);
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineChemThermometer };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/chem-thermometer.js.map