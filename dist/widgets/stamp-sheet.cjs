'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineStampSheet(tag = 'usa-stamp-sheet') {
    const ctor = base.defineElement(tag, (Base) => class StampSheet extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['rows', 'cols', 'face', 'label', 'disabled', 'haptics'];
        }
        get left() {
            return this._api?.left() ?? Math.round(fieldKit18.fclamp(this.num('rows', 3), 1, 6)) * Math.round(fieldKit18.fclamp(this.num('cols', 4), 1, 8));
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
            const rows = Math.round(fieldKit18.fclamp(this.num('rows', 3), 1, 6));
            const cols = Math.round(fieldKit18.fclamp(this.num('cols', 4), 1, 8));
            const face = this.str('face', '0.85').slice(0, 6);
            let left = Array.from({ length: rows * cols }, () => true);
            const root = fieldKit18.el('div', 'usa-post usa-stamp-sheet');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const sheet = fieldKit18.el('div', 'usa-stamp-sheet-sheet');
            sheet.style.setProperty('--cols', String(cols));
            sheet.setAttribute('role', 'img');
            const stamps = left.map(() => {
                const s = fieldKit18.el('span', 'usa-stamp-sheet-stamp', face);
                sheet.append(s);
                return s;
            });
            const row = fieldKit18.el('div', 'usa-post-row');
            const tearBtn = fieldKit18.el('button', 'usa-post-btn usa-stamp-sheet-tear', 'Tear one off');
            const refillBtn = fieldKit18.el('button', 'usa-post-btn usa-stamp-sheet-refill', 'New sheet');
            for (const b of [tearBtn, refillBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(tearBtn, refillBtn);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(sheet, row, read, status);
            this.append(root);
            const draw = () => {
                const n = postKit18$1.stampsLeft(left);
                const next = postKit18$1.nextStamp(left);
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
                const i = postKit18$1.nextStamp(left);
                if (disabled || i < 0)
                    return false;
                left = left.map((x, j) => (j === i ? false : x));
                const n = postKit18$1.stampsLeft(left);
                const had = document.activeElement === tearBtn;
                draw();
                if (had && !n)
                    refillBtn.focus();
                microKit16.tick(this, 5);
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
            this._api = { left: () => postKit18$1.stampsLeft(left), tear, refill };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            this.listen(tearBtn, 'click', () => tear());
            this.listen(refillBtn, 'click', refill);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineStampSheet = defineStampSheet;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/stamp-sheet.cjs.map