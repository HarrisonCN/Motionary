import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, s as snapGrain, j as grainWord, k as stretchAt } from '../chunks/sew-kit-18-CZPShGcT.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, o as ariaSlider, f as fclamp } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineGrainline(tag = 'usa-grainline') {
    const ctor = defineElement(tag, (Base) => class Grainline extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? snapGrain(this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get grain() {
            return grainWord(this.value);
        }
        get stretch() {
            return stretchAt(this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Grainline');
            let v = snapGrain(this.num('value', 0));
            const root = el('div', 'usa-sew usa-grainline');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const cloth = el('div', 'usa-grainline-cloth');
            cloth.tabIndex = disabled ? -1 : 0;
            if (disabled)
                cloth.setAttribute('aria-disabled', 'true');
            const piece = el('span', 'usa-grainline-piece');
            piece.setAttribute('aria-hidden', 'true');
            cloth.append(piece);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(cloth, read, status);
            this.append(root);
            const turn = fieldFollow(this, (x) => piece.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), v);
            const text = () => `${v}°, ${grainWord(v).toLowerCase()}, stretches about ${stretchAt(v)}%`;
            const draw = () => {
                ariaSlider(cloth, label, v, 0, 90, text());
                read.textContent = `${grainWord(v)} · ${v}° · stretch about ${stretchAt(v)} %`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = snapGrain(n);
                if (nv === v)
                    return;
                v = nv;
                turn.to(v);
                draw();
                if (why)
                    tick(this, [0, 45, 90].includes(v) ? 8 : 2);
                status.textContent = text();
                this.emit('change', { angle: v, grain: grainWord(v), stretch: stretchAt(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldPress(this, '.usa-grainline-cloth', { keys: [] });
            fieldDrag(this, cloth, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the angle of the pointer from the centre, from straight up, clockwise, folded into 0–90°
                const a = Math.abs((Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI);
                set(a > 90 ? 180 - a : a, true);
            }, () => !disabled);
            this.listen(cloth, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(v, e.key, 0, 90, 1, 15);
                if (n === null)
                    return;
                e.preventDefault();
                // the arrows step out of a snap rather than being pulled back into it
                const s = snapGrain(n);
                set(s === v && n !== v ? fclamp(v + Math.sign(n - v) * 4, 0, 90) : n, true);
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

export { defineGrainline };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/grainline.js.map