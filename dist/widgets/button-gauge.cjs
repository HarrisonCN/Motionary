'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var darkKit18 = require('../chunks/dark-kit-18-leK6tV8E.cjs');

const nearest = (l) => {
    let best = 0;
    sewKit18.LIGNES.forEach((x, i) => {
        if (Math.abs(x - l) < Math.abs(sewKit18.LIGNES[best] - l))
            best = i;
    });
    return best;
};
function defineButtonGauge(tag = 'usa-button-gauge') {
    const ctor = base.defineElement(tag, (Base) => class ButtonGauge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'thickness', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return sewKit18.LIGNES[this._api?.i() ?? nearest(this.num('value', 24))];
        }
        set value(l) {
            if (this._api)
                this._api.set(nearest(l), false);
            else
                this.setAttribute('value', String(l));
        }
        get mm() {
            return sewKit18.ligneMm(this.value);
        }
        get hole() {
            return sewKit18.holeLength(this.value, this._api?.th ?? this.num('thickness', 3));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Button gauge');
            const th = fieldKit18.fclamp(this.num('thickness', 3), 0, 10);
            let i = nearest(this.num('value', 24));
            const root = fieldKit18.el('div', 'usa-sew usa-button-gauge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const card = fieldKit18.el('div', 'usa-button-gauge-card');
            card.setAttribute('role', 'radiogroup');
            card.setAttribute('aria-label', label);
            // drawn at 1.5 px a millimetre so the sizes compare truly
            const holes = sewKit18.LIGNES.map((l) => {
                const b = fieldKit18.el('button', 'usa-button-gauge-hole');
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.setAttribute('aria-label', `${l} lignes, ${sewKit18.ligneMm(l)} mm`);
                b.disabled = disabled;
                const dot = fieldKit18.el('b');
                dot.style.setProperty('--d', `${Math.round(sewKit18.ligneMm(l) * 1.5)}px`);
                b.append(dot, fieldKit18.el('span', '', `${l}L`));
                card.append(b);
                return b;
            });
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(card, read, status);
            this.append(root);
            const draw = () => {
                holes.forEach((b, k) => {
                    b.setAttribute('aria-checked', String(k === i));
                    b.tabIndex = k === i && !disabled ? 0 : -1;
                });
                const l = sewKit18.LIGNES[i];
                read.textContent = `${l} lignes · ${sewKit18.ligneMm(l)} mm · buttonhole ${sewKit18.holeLength(l, th)} mm`;
            };
            const set = (k, why) => {
                if (disabled && why)
                    return;
                const n = Math.max(0, Math.min(sewKit18.LIGNES.length - 1, Math.round(k)));
                if (n === i)
                    return;
                i = n;
                draw();
                if (why)
                    microKit16.tick(this, 5);
                const l = sewKit18.LIGNES[i];
                status.textContent = `${l} lignes, buttonhole ${sewKit18.holeLength(l, th)} mm`;
                this.emit('change', { lignes: l, mm: sewKit18.ligneMm(l), hole: sewKit18.holeLength(l, th) });
            };
            this._api = { i: () => i, set, th };
            draw();
            fieldKit18.fieldPress(this, '.usa-button-gauge-hole');
            holes.forEach((b, k) => {
                this.listen(b, 'click', () => set(k, true));
                this.listen(b, 'keydown', (e) => {
                    const n = darkKit18.radioKey(k, e.key, holes.length);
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
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineButtonGauge = defineButtonGauge;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/button-gauge.cjs.map