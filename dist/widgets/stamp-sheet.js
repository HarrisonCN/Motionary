import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { z as stampsLeft, A as nextStamp } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { f as fclamp, e as el, l as liveNote, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineStampSheet(tag = 'usa-stamp-sheet') {
    const ctor = defineElement(tag, (Base) => class StampSheet extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['rows', 'cols', 'face', 'label', 'disabled', 'haptics'];
        }
        get left() {
            return this._api?.left() ?? Math.round(fclamp(this.num('rows', 3), 1, 6)) * Math.round(fclamp(this.num('cols', 4), 1, 8));
        }
        tear() {
            return this._api?.tear() ?? false;
        }
        refill() {
            this._api?.refill();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Stamps');
            const rows = Math.round(fclamp(this.num('rows', 3), 1, 6));
            const cols = Math.round(fclamp(this.num('cols', 4), 1, 8));
            const face = this.str('face', '0.85').slice(0, 6);
            let left = Array.from({ length: rows * cols }, () => true);
            const root = el('div', 'usa-post usa-stamp-sheet');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const sheet = el('div', 'usa-stamp-sheet-sheet');
            sheet.style.setProperty('--cols', String(cols));
            sheet.setAttribute('role', 'img');
            const stamps = left.map(() => {
                const s = el('span', 'usa-stamp-sheet-stamp', face);
                sheet.append(s);
                return s;
            });
            const row = el('div', 'usa-post-row');
            const tearBtn = el('button', 'usa-post-btn usa-stamp-sheet-tear', 'Tear one off');
            const refillBtn = el('button', 'usa-post-btn usa-stamp-sheet-refill', 'New sheet');
            for (const b of [tearBtn, refillBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(tearBtn, refillBtn);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(sheet, row, read, status);
            this.append(root);
            const draw = () => {
                const n = stampsLeft(left);
                const next = nextStamp(left);
                stamps.forEach((s, i) => {
                    s.toggleAttribute('data-gone', !left[i]);
                    s.toggleAttribute('data-next', i === next);
                });
                sheet.setAttribute('aria-label', `${label}: ${n} of ${left.length} left`);
                read.textContent = `${n} left`;
                tearBtn.disabled = disabled || !n;
                refillBtn.disabled = disabled || n === left.length;
            };
            const tear = () => {
                const i = nextStamp(left);
                if (disabled || i < 0)
                    return false;
                left = left.map((x, j) => (j === i ? false : x));
                const n = stampsLeft(left);
                const had = document.activeElement === tearBtn;
                draw();
                if (had && !n)
                    refillBtn.focus();
                tick(this, 5);
                status.textContent = `${n} left`;
                this.emit('tear', { left: n });
                if (!n)
                    this.emit('empty', {});
                return true;
            };
            const refill = () => {
                if (disabled)
                    return;
                left = left.map(() => true);
                const had = document.activeElement === refillBtn;
                draw();
                if (had)
                    tearBtn.focus();
                status.textContent = `New sheet, ${left.length} stamps`;
                this.emit('refill', {});
            };
            this._api = { left: () => stampsLeft(left), tear, refill };
            draw();
            fieldPress(this, '.usa-post-btn');
            this.listen(tearBtn, 'click', () => tear());
            this.listen(refillBtn, 'click', refill);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineStampSheet };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/stamp-sheet.js.map