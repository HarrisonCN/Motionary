'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineCompass(tag = 'usa-compass') {
    const ctor = base.defineElement(tag, (Base) => class Compass extends Base {
        constructor() {
            super(...arguments);
            this._set = null;
            this._v = 0;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._set ? this._v : fieldKit18$1.normDeg(this.num('value', 0));
        }
        set value(n) {
            if (this._set)
                this._set(n, null);
            else
                this.setAttribute('value', String(fieldKit18$1.normDeg(n)));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Bearing');
            this._v = fieldKit18$1.normDeg(this.num('value', 0));
            const root = fieldKit18$1.el('div', 'usa-field usa-compass');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = fieldKit18$1.el('div', 'usa-compass-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let ticks = '';
            for (let i = 0; i < 72; i++)
                ticks += `<line x1="60" y1="${i % 18 === 0 ? 9 : i % 2 ? 12 : 10}" x2="60" y2="15" transform="rotate(${i * 5} 60 60)"/>`;
            const face = fieldKit18$1.svgOf(`<circle class="ring" cx="60" cy="60" r="56"/><g class="ticks">${ticks}</g>` +
                `<g class="letters"><text x="60" y="28">N</text><text x="95" y="64">E</text><text x="60" y="99">S</text><text x="25" y="64">W</text></g>`, 'usa-compass-face', '0 0 120 120');
            const needle = fieldKit18$1.el('span', 'usa-compass-needle');
            const tip = fieldKit18$1.el('span', 'usa-compass-tip');
            const tail = fieldKit18$1.el('span', 'usa-compass-tail');
            needle.append(tip, tail);
            needle.setAttribute('aria-hidden', 'true');
            const cap = fieldKit18$1.el('span', 'usa-compass-cap');
            cap.setAttribute('aria-hidden', 'true');
            dial.append(face, needle, cap);
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const status = fieldKit18$1.liveNote();
            root.append(dial, read, status);
            this.append(root);
            const follow = fieldKit18$1.fieldFollow(this, (x) => needle.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), this._v, 360);
            const draw = () => {
                fieldKit18$1.ariaSlider(dial, label, this._v, 0, 359, `${fieldKit18$1.headingText(this._v)}, ${fieldKit18$1.POINT_WORDS[fieldKit18$1.pointOf(this._v)]}`);
                read.textContent = fieldKit18$1.headingText(this._v);
            };
            let lastPoint = this._v % 45 === 0 ? fieldKit18$1.pointOf(this._v) : -1;
            this._set = (n, why) => {
                const v = fieldKit18$1.normDeg(n);
                const changed = v !== this._v;
                this._v = v;
                follow.to(v);
                draw();
                const onPoint = v % 45 === 0 ? fieldKit18$1.pointOf(v) : -1;
                if (onPoint >= 0 && onPoint !== lastPoint)
                    microKit16.tick(this, 6);
                lastPoint = onPoint;
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, point: fieldKit18$1.POINT_WORDS[fieldKit18$1.pointOf(v)] });
                else if (why === 'change')
                    this.emit('change', { value: v, point: fieldKit18$1.POINT_WORDS[fieldKit18$1.pointOf(v)] });
                if (why === 'change')
                    status.textContent = `${label}: ${fieldKit18$1.headingText(v)}`;
            };
            draw();
            // the 18 press: the whole dial sinks a little while held (it is a slider: no Space / Enter)
            fieldKit18$1.fieldPress(this, '.usa-compass-dial', { sink: 0.985, keys: [] });
            fieldKit18$1.fieldGlow(this, tip, () => !disabled);
            // dragging: 1°, snapping onto the eight points within 3°
            const snap = (a) => {
                const p = Math.round(a / 45) * 45;
                return Math.abs(a - p) <= 3 ? p : Math.round(a);
            };
            fieldKit18$1.fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return this._set?.(this._v, 'change');
                this._set?.(snap(fieldKit18$1.angleAt(r.width / 2, r.height / 2, x, y)), 'input');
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
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCompass = defineCompass;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/compass.cjs.map