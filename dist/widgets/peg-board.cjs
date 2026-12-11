'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

const COLORS = '#e4572e #f3a712 #29bf12 #2f6fde #9b5de5 #1f2125';
const NAMES = { '#e4572e': 'red', '#f3a712': 'yellow', '#29bf12': 'green', '#2f6fde': 'blue', '#9b5de5': 'purple', '#1f2125': 'black' };
function definePegBoard(tag = 'usa-peg-board') {
    const ctor = base.defineElement(tag, (Base) => class PegBoard extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['cols', 'rows', 'colors', 'value', 'label', 'clear-label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.value() ?? this.str('value', '');
        }
        set value(t) {
            if (this._api)
                this._api.set(String(t ?? ''));
            else
                this.setAttribute('value', String(t ?? ''));
        }
        get filled() {
            return this._api?.filled() ?? 0;
        }
        get color() {
            return this._api?.color() ?? 1;
        }
        pick(color) {
            this._api?.pick(color);
        }
        clear() {
            this._api?.clear();
        }
        mount() {
            const disabled = this.flag('disabled');
            const cols = Math.min(24, Math.max(2, Math.round(this.num('cols', 12))));
            const rows = Math.min(16, Math.max(2, Math.round(this.num('rows', 8))));
            const colors = this.str('colors', COLORS).split(/[\s,|]+/).filter(Boolean).slice(0, 9);
            if (!colors.length)
                colors.push('#2f6fde');
            const named = (c) => NAMES[colors[c - 1]?.toLowerCase()] ?? `colour ${c}`;
            let grid = machineKit32$1.pegDecode(this.str('value', ''), cols, rows, colors.length);
            let color = 1;
            let focus = 0;
            const root = moments.make('div', 'usa-machine usa-peg');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tray = moments.make('div', 'usa-peg-tray');
            tray.setAttribute('role', 'radiogroup');
            tray.setAttribute('aria-label', 'Peg colour');
            const swatches = colors.map((col, i) => {
                const b = moments.make('button', 'usa-peg-swatch');
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.style.setProperty('--peg', col);
                b.dataset.c = String(i + 1);
                b.setAttribute('aria-label', `${i + 1}, ${named(i + 1)}`);
                if (disabled)
                    b.disabled = true;
                tray.append(b);
                return b;
            });
            const board = moments.make('div', 'usa-peg-board');
            board.setAttribute('role', 'group');
            board.setAttribute('aria-label', this.str('label', 'Peg board'));
            board.style.setProperty('--cols', String(cols));
            board.style.setProperty('--rows', String(rows));
            const holes = grid.map((_, i) => {
                const b = moments.make('button', 'usa-peg-hole');
                b.type = 'button';
                b.dataset.i = String(i);
                if (disabled)
                    b.disabled = true;
                board.append(b);
                return b;
            });
            const foot = moments.make('div', 'usa-peg-foot');
            const count = moments.make('span', 'usa-peg-count usa-machine-mono');
            const clearBtn = moments.make('button', 'usa-machine-pill', this.str('clear-label', 'Clear'));
            clearBtn.type = 'button';
            if (disabled)
                clearBtn.disabled = true;
            foot.append(count, clearBtn);
            root.append(tray, board, foot);
            this.append(root);
            const filled = () => grid.filter((v) => v > 0).length;
            const paintHole = (i, pop) => {
                const b = holes[i];
                const v = grid[i];
                if (v > 0)
                    b.style.setProperty('--peg', colors[v - 1]);
                else
                    b.style.removeProperty('--peg');
                b.toggleAttribute('data-peg', v > 0);
                if (pop && v > 0 && !this.reduced) {
                    b.removeAttribute('data-pop');
                    void b.offsetWidth;
                    b.toggleAttribute('data-pop', true);
                }
                b.setAttribute('aria-label', `Row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}, ${v > 0 ? named(v) : 'empty'}`);
            };
            const draw = () => {
                holes.forEach((b, i) => {
                    paintHole(i, false);
                    b.tabIndex = i === focus ? 0 : -1;
                });
                swatches.forEach((s, i) => {
                    s.setAttribute('aria-checked', String(i + 1 === color));
                    s.tabIndex = i + 1 === color ? 0 : -1;
                });
                count.textContent = `${filled()} pegs`;
            };
            draw();
            const changed = () => {
                count.textContent = `${filled()} pegs`;
                this.emit('change', { value: machineKit32$1.pegEncode(grid, cols), filled: filled() });
            };
            const setHole = (i, v) => {
                if (grid[i] === v)
                    return false;
                grid[i] = v;
                paintHole(i, true);
                return true;
            };
            const pick = (c) => {
                if (disabled || !(c >= 1 && c <= colors.length))
                    return;
                color = Math.round(c);
                draw();
            };
            const clear = () => {
                if (disabled || !filled())
                    return;
                grid = grid.map(() => 0);
                draw();
                microKit16.tick(this, [10, 30, 10]);
                changed();
            };
            const set = (t) => {
                grid = machineKit32$1.pegDecode(t, cols, rows, colors.length);
                draw();
            };
            this._api = { value: () => machineKit32$1.pegEncode(grid, cols), set, filled, color: () => color, pick, clear };
            // a stroke: paint (or erase, when it starts on a peg of the picked colour) every hole the pointer crosses
            let stroke = null;
            const holeAt = (x, y) => {
                const r = board.getBoundingClientRect();
                const c = Math.floor(((x - r.left) / r.width) * cols);
                const w = Math.floor(((y - r.top) / r.height) * rows);
                return c >= 0 && c < cols && w >= 0 && w < rows ? w * cols + c : -1;
            };
            this.listen(board, 'pointerdown', (e) => {
                if (disabled || e.button > 0)
                    return;
                const b = e.target.closest('button');
                const i = b?.dataset.i ? Number(b.dataset.i) : holeAt(e.clientX, e.clientY);
                if (i < 0)
                    return;
                e.preventDefault();
                board.setPointerCapture?.(e.pointerId);
                focus = i;
                const mode = grid[i] === color ? 0 : color;
                stroke = { mode, last: i, changed: setHole(i, mode) };
                if (stroke.changed)
                    microKit16.tick(this, 4);
                draw();
            });
            this.listen(board, 'pointermove', (e) => {
                if (!stroke)
                    return;
                const i = holeAt(e.clientX, e.clientY);
                if (i < 0 || i === stroke.last)
                    return;
                for (const h of machineKit32$1.pegLine(stroke.last, i, cols))
                    if (setHole(h, stroke.mode))
                        stroke.changed = true;
                stroke.last = i;
            });
            const end = () => {
                if (!stroke)
                    return;
                const did = stroke.changed;
                stroke = null;
                if (did)
                    changed();
            };
            this.listen(board, 'pointerup', end);
            this.listen(board, 'pointercancel', end);
            // Enter or Space on a hole (a click with no pointer behind it)
            this.listen(board, 'click', (e) => {
                if (e.detail !== 0 || disabled)
                    return;
                const b = e.target.closest('button');
                if (!b?.dataset.i)
                    return;
                const i = Number(b.dataset.i);
                focus = i;
                if (setHole(i, grid[i] === color ? 0 : color)) {
                    microKit16.tick(this, 4);
                    changed();
                }
                draw();
            });
            // keep the one tab stop on the hole that has focus, however focus got there (a tap, a screen reader)
            this.listen(board, 'focusin', (e) => {
                const i = holes.indexOf(e.target);
                if (i < 0 || i === focus)
                    return;
                focus = i;
                draw();
            });
            this.listen(root, 'keydown', (e) => {
                if (disabled || e.ctrlKey || e.metaKey || e.altKey)
                    return;
                const n = Number(e.key);
                if (Number.isInteger(n) && n >= 1 && n <= colors.length && e.key.length === 1) {
                    e.preventDefault();
                    pick(n);
                    return;
                }
                const onSwatch = e.target.closest('.usa-peg-swatch');
                if (onSwatch && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                    e.preventDefault();
                    const d = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
                    pick(((color - 1 + d + colors.length) % colors.length) + 1);
                    swatches[color - 1].focus();
                    return;
                }
                if (!e.target.closest('.usa-peg-hole'))
                    return;
                const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
                if (e.key in moves) {
                    const d = moves[e.key];
                    const to = focus + d;
                    e.preventDefault();
                    if (to < 0 || to >= grid.length || (Math.abs(d) === 1 && Math.floor(to / cols) !== Math.floor(focus / cols)))
                        return;
                    focus = to;
                    draw();
                    holes[focus].focus();
                }
                else if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                    if (setHole(focus, 0)) {
                        microKit16.tick(this, 4);
                        changed();
                    }
                }
            });
            this.listen(tray, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.c)
                    pick(Number(b.dataset.c));
            });
            this.listen(clearBtn, 'click', clear);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePegBoard = definePegBoard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/peg-board.cjs.map