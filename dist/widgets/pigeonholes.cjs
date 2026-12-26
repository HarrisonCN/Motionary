'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePigeonholes(tag = 'usa-pigeonholes') {
    const ctor = base.defineElement(tag, (Base) => class Pigeonholes extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['letters', 'label', 'disabled', 'haptics'];
        }
        get left() {
            return this._api?.left() ?? postKit18$1.parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
        }
        get counts() {
            return this._api?.counts() ?? postKit18$1.SORT_CODES.map(() => 0);
        }
        drop(hole) {
            return this._api?.drop(hole) ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Sorting frame');
            const queue = postKit18$1.parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
            const counts = postKit18$1.SORT_CODES.map(() => 0);
            let at = 0;
            const root = fieldKit18.el('div', 'usa-post usa-pigeonholes');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tray = fieldKit18.el('div', 'usa-pigeonholes-tray');
            const letter = fieldKit18.el('span', 'usa-pigeonholes-letter');
            const trayNote = fieldKit18.el('span', 'usa-post-read');
            tray.append(letter, trayNote);
            const grid = fieldKit18.el('div', 'usa-pigeonholes-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', label);
            const holes = postKit18$1.SORT_CODES.map((c, i) => {
                const b = fieldKit18.el('button', 'usa-pigeonholes-hole', c);
                b.type = 'button';
                b.disabled = disabled;
                b.tabIndex = i === 0 && !disabled ? 0 : -1;
                const stack = fieldKit18.el('i');
                stack.setAttribute('aria-hidden', 'true');
                b.append(stack);
                grid.append(b);
                return { b, stack, grow: fieldKit18.fieldFollow(this, (x) => stack.style.setProperty('--n', String(Math.round(x * 100) / 100)), 0) };
            });
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(tray, grid, read, status);
            this.append(root);
            const draw = () => {
                const code = queue[0];
                letter.textContent = code ?? '✓';
                letter.setAttribute('aria-label', code ? `Next letter: ${code}` : 'Tray empty');
                trayNote.textContent = code ? `${queue.length} to sort` : 'All sorted';
                holes.forEach((h, i) => {
                    h.b.setAttribute('aria-label', `Hole ${postKit18$1.SORT_CODES[i]}, ${counts[i]} letter${counts[i] === 1 ? '' : 's'}`);
                    h.b.disabled = disabled || !code;
                });
                read.textContent = `${counts.reduce((a, b) => a + b, 0)} sorted`;
            };
            const drop = (i) => {
                const code = queue[0];
                if (disabled || !code || i < 0 || i >= holes.length)
                    return false;
                const correct = postKit18$1.holeOf(code) === i;
                if (correct) {
                    queue.shift();
                    counts[i]++;
                    holes[i].grow.to(counts[i]);
                    microKit16.tick(this, 6);
                    status.textContent = `${code} into ${postKit18$1.SORT_CODES[i]}`;
                }
                else {
                    microKit16.tick(this, [6, 40, 6]);
                    status.textContent = `${code} does not go in ${postKit18$1.SORT_CODES[i]}`;
                }
                draw();
                this.emit('sort', { code, hole: postKit18$1.SORT_CODES[i], correct });
                if (correct && !queue.length) {
                    status.textContent = 'All sorted';
                    this.emit('done', { sorted: counts.reduce((a, b) => a + b, 0) });
                }
                return correct;
            };
            this._api = { left: () => queue.slice(), counts: () => counts.slice(), drop };
            draw();
            fieldKit18.fieldPress(this, '.usa-pigeonholes-hole');
            holes.forEach((h, i) => this.listen(h.b, 'click', () => {
                at = i;
                drop(i);
            }));
            this.listen(grid, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = postKit18$1.gridMove(at, e.key);
                if (n === at)
                    return;
                e.preventDefault();
                holes[at].b.tabIndex = -1;
                at = n;
                holes[at].b.tabIndex = 0;
                holes[at].b.focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePigeonholes = definePigeonholes;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/pigeonholes.cjs.map