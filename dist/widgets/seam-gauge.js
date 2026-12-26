import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, m as snapAllowance, n as inchText, A as ALLOWANCES } from '../chunks/sew-kit-18-CZPShGcT.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

const useOf = (mm) => ALLOWANCES.find((a) => a.mm === mm)?.use ?? null;
function defineSeamGauge(tag = 'usa-seam-gauge') {
    const ctor = defineElement(tag, (Base) => class SeamGauge extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? snapAllowance(this.num('value', 15));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get inches() {
            return inchText(this.value);
        }
        get use() {
            return useOf(this.value);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Seam gauge');
            const max = Math.round(fclamp(this.num('max', 50), 20, 150));
            let v = Math.round(fclamp(snapAllowance(this.num('value', 15)), 1, max));
            const root = el('div', 'usa-sew usa-seam-gauge');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const rule = el('div', 'usa-seam-gauge-rule');
            let marks = '';
            for (let mm = 0; mm <= max; mm++) {
                const x = (mm / max) * 300;
                const h = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 6;
                marks += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="0" y2="${h}"/>`;
                if (mm % 10 === 0)
                    marks += `<text x="${x.toFixed(1)}" y="28">${mm / 10}</text>`;
            }
            rule.append(svgOf(marks, '', '0 0 300 52'));
            const slide = el('span', 'usa-seam-gauge-slide');
            slide.tabIndex = disabled ? -1 : 0;
            if (disabled)
                slide.setAttribute('aria-disabled', 'true');
            rule.append(slide);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(rule, read, status);
            this.append(root);
            const move = fieldFollow(this, (x) => rule.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), v / max);
            const text = () => `${v} mm, ${inchText(v)} in${useOf(v) ? `, ${useOf(v)}` : ''}`;
            const draw = () => {
                ariaSlider(slide, label, v, 1, max, text());
                read.textContent = `${v} mm · ${inchText(v)} in${useOf(v) ? ` · ${useOf(v)}` : ''}`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = Math.round(fclamp(snapAllowance(n), 1, max));
                if (nv === v)
                    return;
                v = nv;
                move.to(v / max);
                draw();
                if (why)
                    tick(this, useOf(v) ? 8 : 3);
                status.textContent = text();
                this.emit('change', { mm: v, inches: inchText(v), use: useOf(v) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldPress(this, '.usa-seam-gauge-slide', { keys: [] });
            fieldDrag(this, rule, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 10) / Math.max(1, r.width - 20)) * max, true);
            }, () => !disabled);
            this.listen(slide, 'keydown', (e) => {
                if (disabled)
                    return;
                // the arrows step past a snap: from 15, ArrowUp goes to 17, not back to 15
                const n = sliderKey(v, e.key, 1, max, 1, 5);
                if (n === null)
                    return;
                e.preventDefault();
                const snapped = snapAllowance(n);
                set(snapped === v && n !== v ? n + Math.sign(n - v) : n, true);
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

export { defineSeamGauge };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/seam-gauge.js.map