'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineGrainline(tag = 'usa-grainline') {
    const ctor = base.defineElement(tag, (Base) => class Grainline extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? sewKit18.snapGrain(this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get grain() {
            return sewKit18.grainWord(this.value);
        }
        get stretch() {
            return sewKit18.stretchAt(this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Grainline');
            let v = sewKit18.snapGrain(this.num('value', 0));
            const root = fieldKit18.el('div', 'usa-sew usa-grainline');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const cloth = fieldKit18.el('div', 'usa-grainline-cloth');
            cloth.tabIndex = disabled ? -1 : 0;
            if (disabled)
                cloth.setAttribute('aria-disabled', 'true');
            const piece = fieldKit18.el('span', 'usa-grainline-piece');
            piece.setAttribute('aria-hidden', 'true');
            cloth.append(piece);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(cloth, read, status);
            this.append(root);
            const turn = fieldKit18.fieldFollow(this, (x) => piece.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), v);
            const text = () => `${v}°, ${sewKit18.grainWord(v).toLowerCase()}, stretches about ${sewKit18.stretchAt(v)}%`;
            const draw = () => {
                fieldKit18.ariaSlider(cloth, label, v, 0, 90, text());
                read.textContent = `${sewKit18.grainWord(v)} · ${v}° · stretch about ${sewKit18.stretchAt(v)} %`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = sewKit18.snapGrain(n);
                if (nv === v)
                    return;
                v = nv;
                turn.to(v);
                draw();
                if (why)
                    microKit16.tick(this, [0, 45, 90].includes(v) ? 8 : 2);
                status.textContent = text();
                this.emit('change', { angle: v, grain: sewKit18.grainWord(v), stretch: sewKit18.stretchAt(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldKit18.fieldPress(this, '.usa-grainline-cloth', { keys: [] });
            fieldKit18.fieldDrag(this, cloth, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the angle of the pointer from the centre, from straight up, clockwise, folded into 0–90°
                const a = Math.abs((Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI);
                set(a > 90 ? 180 - a : a, true);
            }, () => !disabled);
            this.listen(cloth, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = fieldKit18.sliderKey(v, e.key, 0, 90, 1, 15);
                if (n === null)
                    return;
                e.preventDefault();
                // the arrows step out of a snap rather than being pulled back into it
                const s = sewKit18.snapGrain(n);
                set(s === v && n !== v ? fieldKit18.fclamp(v + Math.sign(n - v) * 4, 0, 90) : n, true);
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

exports.defineGrainline = defineGrainline;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/grainline.cjs.map