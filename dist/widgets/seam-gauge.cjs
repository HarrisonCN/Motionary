'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const useOf = (mm) => sewKit18.ALLOWANCES.find((a) => a.mm === mm)?.use ?? null;
function defineSeamGauge(tag = 'usa-seam-gauge') {
    const ctor = base.defineElement(tag, (Base) => class SeamGauge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? sewKit18.snapAllowance(this.num('value', 15));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get inches() {
            return sewKit18.inchText(this.value);
        }
        get use() {
            return useOf(this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Seam gauge');
            const max = Math.round(fieldKit18.fclamp(this.num('max', 50), 20, 150));
            let v = Math.round(fieldKit18.fclamp(sewKit18.snapAllowance(this.num('value', 15)), 1, max));
            const root = fieldKit18.el('div', 'usa-sew usa-seam-gauge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const rule = fieldKit18.el('div', 'usa-seam-gauge-rule');
            let marks = '';
            for (let mm = 0; mm <= max; mm++) {
                const x = (mm / max) * 300;
                const h = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 6;
                marks += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="0" y2="${h}"/>`;
                if (mm % 10 === 0)
                    marks += `<text x="${x.toFixed(1)}" y="28">${mm / 10}</text>`;
            }
            rule.append(fieldKit18.svgOf(marks, '', '0 0 300 52'));
            const slide = fieldKit18.el('span', 'usa-seam-gauge-slide');
            slide.tabIndex = disabled ? -1 : 0;
            if (disabled)
                slide.setAttribute('aria-disabled', 'true');
            rule.append(slide);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(rule, read, status);
            this.append(root);
            const move = fieldKit18.fieldFollow(this, (x) => rule.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), v / max);
            const text = () => `${v} mm, ${sewKit18.inchText(v)} in${useOf(v) ? `, ${useOf(v)}` : ''}`;
            const draw = () => {
                fieldKit18.ariaSlider(slide, label, v, 1, max, text());
                read.textContent = `${v} mm · ${sewKit18.inchText(v)} in${useOf(v) ? ` · ${useOf(v)}` : ''}`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = Math.round(fieldKit18.fclamp(sewKit18.snapAllowance(n), 1, max));
                if (nv === v)
                    return;
                v = nv;
                move.to(v / max);
                draw();
                if (why)
                    microKit16.tick(this, useOf(v) ? 8 : 3);
                status.textContent = text();
                this.emit('change', { mm: v, inches: sewKit18.inchText(v), use: useOf(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldKit18.fieldPress(this, '.usa-seam-gauge-slide', { keys: [] });
            fieldKit18.fieldDrag(this, rule, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 10) / Math.max(1, r.width - 20)) * max, true);
            }, () => !disabled);
            this.listen(slide, 'keydown', (e) => {
                if (disabled)
                    return;
                // the arrows step past a snap: from 15, ArrowUp goes to 17, not back to 15
                const n = fieldKit18.sliderKey(v, e.key, 1, max, 1, 5);
                if (n === null)
                    return;
                e.preventDefault();
                const snapped = sewKit18.snapAllowance(n);
                set(snapped === v && n !== v ? n + Math.sign(n - v) : n, true);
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

exports.defineSeamGauge = defineSeamGauge;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/seam-gauge.cjs.map