'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePaperTrimmer(tag = 'usa-paper-trimmer') {
    const ctor = base.defineElement(tag, (Base) => class PaperTrimmer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['length', 'value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(this.num('value', 40));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get left() {
            return this._api?.left() ?? Math.round(this.num('length', 254));
        }
        get count() {
            return this._api?.n() ?? 0;
        }
        cut() {
            return this._api?.cut() ?? false;
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Paper trimmer');
            const len = Math.round(fieldKit18.fclamp(this.num('length', 254), 40, 600));
            let left = len, count = 0, back = 0;
            let v = Math.round(fieldKit18.fclamp(this.num('value', 40), darkKit18$1.TRIM_MIN, len - 1));
            const root = fieldKit18.el('div', 'usa-dark usa-paper-trimmer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const bed = fieldKit18.el('div', 'usa-paper-trimmer-bed');
            const ruler = fieldKit18.el('span', 'usa-paper-trimmer-ruler');
            const sheet = fieldKit18.el('span', 'usa-paper-trimmer-sheet');
            const arm = fieldKit18.el('span', 'usa-paper-trimmer-arm');
            for (const p of [ruler, sheet, arm])
                p.setAttribute('aria-hidden', 'true');
            const guide = fieldKit18.el('span', 'usa-paper-trimmer-guide');
            guide.tabIndex = disabled ? -1 : 0;
            if (disabled)
                guide.setAttribute('aria-disabled', 'true');
            bed.append(ruler, sheet, guide, arm);
            const row = fieldKit18.el('div', 'usa-dark-row');
            const cutBtn = fieldKit18.el('button', 'usa-dark-btn usa-paper-trimmer-cut', 'Cut');
            const resetBtn = fieldKit18.el('button', 'usa-dark-btn usa-paper-trimmer-reset', 'New sheet');
            for (const b of [cutBtn, resetBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(cutBtn, resetBtn);
            const strips = fieldKit18.el('span', 'usa-paper-trimmer-strips');
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(bed, row, strips, read, status);
            this.append(root);
            const armTo = fieldKit18.fieldFollow(this, (x) => arm.style.setProperty('--arm', `${Math.round(x * 10) / 10}deg`), -14);
            const sheetTo = fieldKit18.fieldFollow(this, (x) => sheet.style.setProperty('--len', String(Math.round(x * 10000) / 10000)), 1);
            const draw = () => {
                bed.style.setProperty('--g', String(Math.round((v / len) * 10000) / 10000));
                fieldKit18.ariaSlider(guide, `${label}: strip width`, v, darkKit18$1.TRIM_MIN, len - 1, `${v} mm`);
                const ok = darkKit18$1.afterCut(left, v) !== null;
                cutBtn.toggleAttribute('aria-disabled', !ok && !disabled);
                if (!ok && !disabled)
                    cutBtn.setAttribute('aria-disabled', 'true');
                cutBtn.setAttribute('aria-label', ok ? `Cut a ${v} mm strip` : `Cut: a ${v} mm strip does not fit`);
                resetBtn.disabled = disabled || left === len;
                strips.textContent = count ? `${count} × strip` : '';
                read.textContent = ok ? `Sheet ${left} mm · strip ${v} mm` : `Sheet ${left} mm · ${v} mm is too wide`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = Math.round(fieldKit18.fclamp(n, darkKit18$1.TRIM_MIN, len - 1));
                if (nv === v)
                    return;
                v = nv;
                draw();
                if (why)
                    this.emit('change', { value: v });
            };
            const cut = () => {
                const rest = darkKit18$1.afterCut(left, v);
                if (disabled || rest === null)
                    return false;
                left = rest;
                count++;
                sheetTo.to(left / len);
                if (!this.reduced) {
                    armTo.to(0);
                    clearTimeout(back);
                    back = window.setTimeout(() => armTo.to(-14), 200);
                }
                draw();
                microKit16.tick(this, [6, 20, 12]);
                status.textContent = `Cut a ${v} mm strip, ${left} mm left`;
                this.emit('cut', { width: v, left, count });
                return true;
            };
            const reset = () => {
                if (disabled || left === len)
                    return;
                left = len;
                count = 0;
                sheetTo.set(1);
                draw();
                status.textContent = `${label}: new sheet`;
                this.emit('reset', {});
            };
            this._api = { v: () => v, set, left: () => left, n: () => count, cut, reset };
            draw();
            fieldKit18.fieldPress(this, '.usa-dark-btn');
            fieldKit18.fieldDrag(this, bed, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 12) / Math.max(1, r.width - 24)) * len, true);
            }, () => !disabled);
            this.listen(guide, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = fieldKit18.sliderKey(v, e.key, darkKit18$1.TRIM_MIN, len - 1, 1, 10);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, true);
            });
            this.listen(cutBtn, 'click', cut);
            this.listen(resetBtn, 'click', () => {
                reset();
                cutBtn.focus();
            });
            this.onCleanup(() => {
                clearTimeout(back);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePaperTrimmer = definePaperTrimmer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/paper-trimmer.cjs.map