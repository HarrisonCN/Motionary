'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineKnittingCounter(tag = 'usa-knitting-counter') {
    const ctor = base.defineElement(tag, (Base) => class KnittingCounter extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'repeat', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(fieldKit18.fclamp(this.num('value', 0), 0, 9999));
        }
        get row() {
            return sewKit18.repeatOf(this.value, this._api?.r ?? this.num('repeat', 8)).row;
        }
        get repeats() {
            return sewKit18.repeatOf(this.value, this._api?.r ?? this.num('repeat', 8)).repeats;
        }
        add() {
            this._api?.add(1);
        }
        undo() {
            this._api?.add(-1);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Row counter');
            const rep = Math.round(fieldKit18.fclamp(this.num('repeat', 8), 2, 24));
            let n = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, 9999));
            const root = fieldKit18.el('div', 'usa-sew usa-knitting-counter');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = fieldKit18.el('div', 'usa-knitting-counter-body');
            body.setAttribute('role', 'status');
            const rows = fieldKit18.el('span', 'usa-knitting-counter-rows');
            const dots = fieldKit18.el('span', 'usa-knitting-counter-repeat');
            dots.setAttribute('aria-hidden', 'true');
            const pips = Array.from({ length: rep }, () => {
                const i = fieldKit18.el('i');
                dots.append(i);
                return i;
            });
            body.append(rows, dots);
            const row = fieldKit18.el('div', 'usa-sew-row');
            const addBtn = fieldKit18.el('button', 'usa-sew-btn usa-knitting-counter-add', 'Row');
            const undoBtn = fieldKit18.el('button', 'usa-sew-btn usa-knitting-counter-undo', 'Undo');
            for (const b of [addBtn, undoBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(addBtn, undoBtn);
            const read = fieldKit18.el('span', 'usa-sew-read');
            root.append(body, row, read);
            this.append(root);
            // the number dips a little and comes back as it changes, then stands still
            const bump = fieldKit18.fieldFollow(this, (x) => rows.style.setProperty('--y', `${Math.round(x * 10) / 10}px`), 0);
            const draw = () => {
                const r = sewKit18.repeatOf(n, rep);
                rows.textContent = String(n);
                pips.forEach((p, i) => p.toggleAttribute('data-on', i < r.row));
                body.setAttribute('aria-label', `${label}: row ${n}, row ${r.row} of ${rep} in the repeat, ${r.repeats} repeats done`);
                read.textContent = n ? `Row ${r.row} of ${rep} · ${r.repeats} ${r.repeats === 1 ? 'repeat' : 'repeats'} done` : `Repeat of ${rep} rows`;
                undoBtn.disabled = disabled || n === 0;
            };
            const add = (d) => {
                if (disabled || (d < 0 && n === 0))
                    return;
                const before = sewKit18.repeatOf(n, rep).repeats;
                n = Math.max(0, n + d);
                if (!this.reduced) {
                    bump.set(d > 0 ? 4 : -4);
                    bump.to(0);
                }
                draw();
                const r = sewKit18.repeatOf(n, rep);
                microKit16.tick(this, r.repeats > before ? [8, 30, 8] : 4);
                this.emit('change', { rows: n, row: r.row, repeats: r.repeats });
                if (r.repeats > before)
                    this.emit('repeat', { repeats: r.repeats });
            };
            this._api = { v: () => n, add, r: rep };
            draw();
            fieldKit18.fieldPress(this, '.usa-sew-btn');
            this.listen(addBtn, 'click', () => add(1));
            this.listen(undoBtn, 'click', () => {
                add(-1);
                if (undoBtn.disabled)
                    addBtn.focus();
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

exports.defineKnittingCounter = defineKnittingCounter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/knitting-counter.cjs.map