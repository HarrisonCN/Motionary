import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, U as sunShadow, o as ariaSlider, T as clockText, r as angleAt } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

const MIN = 360, MAX = 1080;
function defineSundial(tag = 'usa-sundial') {
    const ctor = defineElement(tag, (Base) => class Sundial extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'lat', 'now', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(this.num('value', 720), MIN, MAX);
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Sundial');
            const lat = fclamp(this.num('lat', 50), -66, 66);
            const clock = () => {
                const d = new Date();
                return d.getHours() * 60 + d.getMinutes();
            };
            let v = fclamp(Math.round((this.flag('now') ? clock() : this.num('value', 720)) / 15) * 15, MIN, MAX);
            const root = el('div', 'usa-field usa-sundial');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const plate = el('div', 'usa-sundial-plate');
            plate.tabIndex = disabled ? -1 : 0;
            if (disabled)
                plate.setAttribute('aria-disabled', 'true');
            let lines = '';
            for (let h = 6; h <= 18; h++) {
                const s = sunShadow(h === 6 ? 6.02 : h === 18 ? 17.98 : h, lat);
                const a = s ? s.angle : h < 12 ? -90 : 90;
                lines += `<g transform="rotate(${a} 80 92)"><line x1="80" y1="92" x2="80" y2="${h % 3 === 0 ? 20 : 26}"/><text x="80" y="14" transform="rotate(${-a} 80 14)">${h > 12 ? h - 12 : h}</text></g>`;
            }
            const face = svgOf(`<path class="plate" d="M6 92 A74 74 0 0 1 154 92 Z"/><g class="hours">${lines}</g><path class="gnomon" d="M77 92 L80 40 L83 92 Z"/>`, 'usa-sundial-face', '0 0 160 100');
            const shadow = el('span', 'usa-sundial-shadow');
            shadow.setAttribute('aria-hidden', 'true');
            plate.append(face, shadow);
            const read = el('span', 'usa-field-read');
            const status = liveNote();
            root.append(plate, read, status);
            this.append(root);
            const at = (m) => sunShadow(m / 60, lat) ?? { angle: m < 720 ? -90 : 90, length: 1 };
            const af = fieldFollow(this, (x) => shadow.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), at(v).angle);
            const lf = fieldFollow(this, (x) => shadow.style.setProperty('--l', String(Math.round(fclamp(x, 0.05, 1.1) * 1000) / 1000)), at(v).length);
            const draw = () => {
                ariaSlider(plate, label, v, MIN, MAX, `${clockText(v)} solar time`);
                read.textContent = `${clockText(v)} · solar time`;
            };
            const set = (n, why = null) => {
                const next = fclamp(Math.round(n / 15) * 15, MIN, MAX);
                const changed = next !== v;
                if (changed && next % 60 === 0)
                    tick(this, 5);
                v = next;
                af.to(at(v).angle);
                lf.to(at(v).length);
                draw();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, time: clockText(v) });
                else if (why === 'change')
                    this.emit('change', { value: v, time: clockText(v) });
                if (why === 'change')
                    status.textContent = `${clockText(v)} solar time`;
            };
            this._api = { v: () => v, set: (n) => set(n) };
            draw();
            fieldPress(this, '.usa-sundial-plate', { sink: 0.985, keys: [] });
            // the shadow's tip, read back to a time on the hour lines of this latitude
            fieldDrag(this, plate, (x, y, phase, r) => {
                if (phase === 'end')
                    return set(v, 'change');
                let a = angleAt(r.width / 2, r.height * 0.92, x, y);
                if (a > 180)
                    a -= 360;
                a = fclamp(a, -89.5, 89.5);
                const s = Math.sin(Math.abs(lat) * (Math.PI / 180)) || 1e-6;
                const H = Math.atan(Math.tan(a * (Math.PI / 180) * (lat < 0 ? -1 : 1)) / s) * (180 / Math.PI);
                set(720 + H * 4, 'input');
            }, () => !disabled);
            this.listen(plate, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(v, e.key, MIN, MAX, 15, 60);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, 'change');
            });
            if (this.flag('now')) {
                const t = window.setInterval(() => set(clock()), 60000);
                this.onCleanup(() => clearInterval(t));
            }
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSundial };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/sundial.js.map