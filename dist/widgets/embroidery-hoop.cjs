'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var postKit18 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const parsePattern = (s) => (/^[01]{64}$/.test(s.replace(/\s+/g, '')) ? s.replace(/\s+/g, '').split('').map(Number) : [...sewKit18.HEART]);
function defineEmbroideryHoop(tag = 'usa-embroidery-hoop') {
    const ctor = base.defineElement(tag, (Base) => class EmbroideryHoop extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['pattern', 'label', 'disabled', 'haptics'];
        }
        get done() {
            return this._api?.p().done ?? 0;
        }
        get total() {
            return this._api?.p().total ?? parsePattern(this.str('pattern', '')).filter(Boolean).length;
        }
        get mistakes() {
            return this._api?.p().mistakes ?? 0;
        }
        get complete() {
            const p = this._api?.p();
            return !!p && p.done === p.total && p.mistakes === 0;
        }
        stitch(i) {
            return this._api?.stitch(i) ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Embroidery hoop');
            const pattern = parsePattern(this.str('pattern', ''));
            const sewn = pattern.map(() => false);
            let at = Math.max(0, pattern.indexOf(1));
            let was = false;
            const root = fieldKit18.el('div', 'usa-sew usa-embroidery-hoop');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const ring = fieldKit18.el('div', 'usa-embroidery-hoop-ring');
            const grid = fieldKit18.el('div', 'usa-embroidery-hoop-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', label);
            const cells = pattern.map((p, i) => {
                const b = fieldKit18.el('button', 'usa-embroidery-hoop-cell');
                b.type = 'button';
                b.disabled = disabled;
                b.toggleAttribute('data-pat', !!p);
                b.setAttribute('aria-label', `Row ${Math.floor(i / 8) + 1}, square ${(i % 8) + 1}${p ? ', in the pattern' : ''}`);
                grid.append(b);
                return b;
            });
            ring.append(grid);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(ring, read, status);
            this.append(root);
            const prog = () => sewKit18.hoopProgress(sewn, pattern);
            const draw = () => {
                cells.forEach((b, i) => {
                    b.setAttribute('aria-pressed', String(sewn[i]));
                    b.tabIndex = i === at && !disabled ? 0 : -1;
                });
                const p = prog();
                const done = p.done === p.total && !p.mistakes;
                read.textContent = done ? `Done · ${p.total} crosses` : `${p.done} of ${p.total} stitched${p.mistakes ? ` · ${p.mistakes} off the pattern` : ''}`;
                root.toggleAttribute('data-complete', done);
            };
            const stitch = (i) => {
                if (disabled || !cells[i])
                    return false;
                sewn[i] = !sewn[i];
                at = i;
                draw();
                const p = prog();
                const done = p.done === p.total && !p.mistakes;
                microKit16.tick(this, done && !was ? [10, 30, 14] : 4);
                this.emit('change', { done: p.done, total: p.total, mistakes: p.mistakes });
                if (done && !was) {
                    status.textContent = `${label}: done`;
                    this.emit('complete', {});
                }
                else if (!pattern[i] && sewn[i])
                    status.textContent = 'That square is off the pattern';
                was = done;
                return true;
            };
            this._api = { p: prog, stitch };
            draw();
            fieldKit18.fieldPress(this, '.usa-embroidery-hoop-cell');
            cells.forEach((b, i) => {
                this.listen(b, 'click', () => stitch(i));
                this.listen(b, 'keydown', (e) => {
                    const n = postKit18.gridMove(i, e.key, 8, 64);
                    if (n === i || disabled)
                        return;
                    e.preventDefault();
                    at = n;
                    draw();
                    cells[n].focus();
                });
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

exports.defineEmbroideryHoop = defineEmbroideryHoop;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/embroidery-hoop.cjs.map