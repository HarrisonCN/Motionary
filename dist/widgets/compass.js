import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { D as normDeg, e as el, s as svgOf, l as liveNote, j as fieldFollow, E as pointOf, P as POINT_WORDS, F as headingText, a as fieldPress, k as fieldGlow, m as fieldDrag, o as ariaSlider, r as angleAt } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineCompass(tag = 'usa-compass') {
    const ctor = defineElement(tag, (Base) => class Compass extends Base {
        constructor() {
            super(...arguments);
            this._set = null;
            this._v = 0;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._set ? this._v : normDeg(this.num('value', 0));
        }
        set value(n) {
            if (this._set)
                this._set(n, null);
            else
                this.setAttribute('value', String(normDeg(n)));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Bearing');
            this._v = normDeg(this.num('value', 0));
            const root = el('div', 'usa-field usa-compass');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = el('div', 'usa-compass-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let ticks = '';
            for (let i = 0; i < 72; i++)
                ticks += `<line x1="60" y1="${i % 18 === 0 ? 9 : i % 2 ? 12 : 10}" x2="60" y2="15" transform="rotate(${i * 5} 60 60)"/>`;
            const face = svgOf(`<circle class="ring" cx="60" cy="60" r="56"/><g class="ticks">${ticks}</g>` +
                `<g class="letters"><text x="60" y="28">N</text><text x="95" y="64">E</text><text x="60" y="99">S</text><text x="25" y="64">W</text></g>`, 'usa-compass-face', '0 0 120 120');
            const needle = el('span', 'usa-compass-needle');
            const tip = el('span', 'usa-compass-tip');
            const tail = el('span', 'usa-compass-tail');
            needle.append(tip, tail);
            needle.setAttribute('aria-hidden', 'true');
            const cap = el('span', 'usa-compass-cap');
            cap.setAttribute('aria-hidden', 'true');
            dial.append(face, needle, cap);
            const read = el('span', 'usa-field-read');
            const status = liveNote();
            root.append(dial, read, status);
            this.append(root);
            const follow = fieldFollow(this, (x) => needle.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), this._v, 360);
            const draw = () => {
                ariaSlider(dial, label, this._v, 0, 359, `${headingText(this._v)}, ${POINT_WORDS[pointOf(this._v)]}`);
                read.textContent = headingText(this._v);
            };
            let lastPoint = this._v % 45 === 0 ? pointOf(this._v) : -1;
            this._set = (n, why) => {
                const v = normDeg(n);
                const changed = v !== this._v;
                this._v = v;
                follow.to(v);
                draw();
                const onPoint = v % 45 === 0 ? pointOf(v) : -1;
                if (onPoint >= 0 && onPoint !== lastPoint)
                    tick(this, 6);
                lastPoint = onPoint;
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, point: POINT_WORDS[pointOf(v)] });
                else if (why === 'change')
                    this.emit('change', { value: v, point: POINT_WORDS[pointOf(v)] });
                if (why === 'change')
                    status.textContent = `${label}: ${headingText(v)}`;
            };
            draw();
            // the 18 press: the whole dial sinks a little while held (it is a slider: no Space / Enter)
            fieldPress(this, '.usa-compass-dial', { sink: 0.985, keys: [] });
            fieldGlow(this, tip, () => !disabled);
            // dragging: 1°, snapping onto the eight points within 3°
            const snap = (a) => {
                const p = Math.round(a / 45) * 45;
                return Math.abs(a - p) <= 3 ? p : Math.round(a);
            };
            fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return this._set?.(this._v, 'change');
                this._set?.(snap(angleAt(r.width / 2, r.height / 2, x, y)), 'input');
            }, () => !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const v = this._v;
                let n = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
                    n = v + (e.shiftKey ? 10 : 1);
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
                    n = v - (e.shiftKey ? 10 : 1);
                else if (e.key === 'PageUp')
                    n = (Math.floor(v / 45) + 1) * 45;
                else if (e.key === 'PageDown')
                    n = (Math.ceil(v / 45) - 1) * 45;
                else if (e.key === 'Home')
                    n = 0;
                if (n === null)
                    return;
                e.preventDefault();
                this._set?.(n, 'change');
            });
            this.onCleanup(() => {
                root.remove();
                this._set = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineCompass };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/compass.js.map