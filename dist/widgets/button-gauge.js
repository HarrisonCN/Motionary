import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, L as LIGNES, l as ligneMm, h as holeLength } from '../chunks/sew-kit-18-CZPShGcT.js';
import { f as fclamp, e as el, l as liveNote, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';
import { r as radioKey } from '../chunks/dark-kit-18-sAJqepk0.js';

const nearest = (l) => {
    let best = 0;
    LIGNES.forEach((x, i) => {
        if (Math.abs(x - l) < Math.abs(LIGNES[best] - l))
            best = i;
    });
    return best;
};
function defineButtonGauge(tag = 'usa-button-gauge') {
    const ctor = defineElement(tag, (Base) => class ButtonGauge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'thickness', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return LIGNES[this._api?.i() ?? nearest(this.num('value', 24))];
        }
        set value(l) {
            if (this._api)
                this._api.set(nearest(l), false);
            else
                this.setAttribute('value', String(l));
        }
        get mm() {
            return ligneMm(this.value);
        }
        get hole() {
            return holeLength(this.value, this._api?.th ?? this.num('thickness', 3));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Button gauge');
            const th = fclamp(this.num('thickness', 3), 0, 10);
            let i = nearest(this.num('value', 24));
            const root = el('div', 'usa-sew usa-button-gauge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const card = el('div', 'usa-button-gauge-card');
            card.setAttribute('role', 'radiogroup');
            card.setAttribute('aria-label', label);
            // drawn at 1.5 px a millimetre so the sizes compare truly
            const holes = LIGNES.map((l) => {
                const b = el('button', 'usa-button-gauge-hole');
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.setAttribute('aria-label', `${l} lignes, ${ligneMm(l)} mm`);
                b.disabled = disabled;
                const dot = el('b');
                dot.style.setProperty('--d', `${Math.round(ligneMm(l) * 1.5)}px`);
                b.append(dot, el('span', '', `${l}L`));
                card.append(b);
                return b;
            });
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(card, read, status);
            this.append(root);
            const draw = () => {
                holes.forEach((b, k) => {
                    b.setAttribute('aria-checked', String(k === i));
                    b.tabIndex = k === i && !disabled ? 0 : -1;
                });
                const l = LIGNES[i];
                read.textContent = `${l} lignes · ${ligneMm(l)} mm · buttonhole ${holeLength(l, th)} mm`;
            };
            const set = (k, why) => {
                if (disabled && why)
                    return;
                const n = Math.max(0, Math.min(LIGNES.length - 1, Math.round(k)));
                if (n === i)
                    return;
                i = n;
                draw();
                if (why)
                    tick(this, 5);
                const l = LIGNES[i];
                status.textContent = `${l} lignes, buttonhole ${holeLength(l, th)} mm`;
                this.emit('change', { lignes: l, mm: ligneMm(l), hole: holeLength(l, th) });
            };
            this._api = { i: () => i, set, th };
            draw();
            fieldPress(this, '.usa-button-gauge-hole');
            holes.forEach((b, k) => {
                this.listen(b, 'click', () => set(k, true));
                this.listen(b, 'keydown', (e) => {
                    const n = radioKey(k, e.key, holes.length);
                    if (n === null || disabled)
                        return;
                    e.preventDefault();
                    set(n, true);
                    holes[n].focus();
                });
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineButtonGauge };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/button-gauge.js.map