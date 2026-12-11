'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

function defineTicTacToe(tag = 'usa-tic-tac-toe') {
    const ctor = base.defineElement(tag, (Base) => class TicTacToe extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['computer', 'think-ms', 'label', 'restart-label', 'disabled', 'haptics'];
        }
        get board() {
            return this._api?.board() ?? Array(9).fill('');
        }
        get turn() {
            return machineKit32$1.tttTurn(this.board);
        }
        get winner() {
            return this._api?.winner() ?? '';
        }
        get tally() {
            return this._api?.tally() ?? { x: 0, o: 0, draw: 0 };
        }
        play(cell) {
            this._api?.play(cell);
        }
        restart() {
            this._api?.restart();
        }
        mount() {
            const disabled = this.flag('disabled');
            const c = this.str('computer', '').toLowerCase();
            const computer = c === 'x' || c === 'o' ? c : '';
            const think = Math.max(0, this.num('think-ms', 350));
            let board = Array(9).fill('');
            let over = '';
            let line = [];
            const tally = { x: 0, o: 0, draw: 0 };
            let focus = 4;
            let timer = 0;
            const root = moments.make('div', 'usa-machine usa-ttt');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const grid = moments.make('div', 'usa-ttt-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', this.str('label', 'Noughts and crosses'));
            const cells = Array.from({ length: 9 }, (_, i) => {
                const b = moments.make('button', 'usa-ttt-cell');
                b.type = 'button';
                b.dataset.i = String(i);
                b.tabIndex = i === focus ? 0 : -1;
                if (disabled)
                    b.disabled = true;
                grid.append(b);
                return b;
            });
            const status = moments.make('output', 'usa-ttt-status');
            status.setAttribute('aria-live', 'polite');
            const foot = moments.make('div', 'usa-ttt-foot');
            const score = moments.make('span', 'usa-ttt-tally usa-machine-mono');
            const again = moments.make('button', 'usa-machine-pill', this.str('restart-label', 'New game'));
            again.type = 'button';
            if (disabled)
                again.disabled = true;
            foot.append(score, again);
            root.append(grid, status, foot);
            this.append(root);
            const big = (m) => m.toUpperCase();
            const draw = () => {
                cells.forEach((b, i) => {
                    const v = board[i];
                    if (b.dataset.mark !== v) {
                        b.dataset.mark = v;
                        b.textContent = v ? big(v) : '';
                    }
                    b.setAttribute('aria-label', `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}, ${v ? big(v) : 'empty'}`);
                    b.toggleAttribute('data-win', line.includes(i));
                    b.setAttribute('aria-disabled', String(!!v || !!over));
                    b.tabIndex = i === focus ? 0 : -1;
                });
                const t = machineKit32$1.tttTurn(board);
                status.textContent = over === 'draw' ? 'Draw' : over ? `${big(over)} wins` : computer && t === computer ? `${big(t)} is thinking` : `${big(t)} to move`;
                root.dataset.turn = over ? '' : t;
                score.textContent = `X ${tally.x} · O ${tally.o} · Draw ${tally.draw}`;
            };
            draw();
            const finish = () => {
                const w = machineKit32$1.tttWinner(board);
                if (!w)
                    return false;
                over = w.winner;
                line = w.line;
                tally[w.winner] += 1;
                microKit16.tick(this, w.winner === 'draw' ? [10, 30, 10] : [15, 40, 15, 40, 15]);
                this.emit('end', { winner: w.winner, line: w.line });
                return true;
            };
            const place = (i, by) => {
                const player = machineKit32$1.tttTurn(board);
                board = board.slice();
                board[i] = player;
                microKit16.tick(this, 8);
                this.emit('move', { cell: i, row: Math.floor(i / 3) + 1, column: (i % 3) + 1, player, by });
                finish();
                draw();
            };
            const computerMove = () => {
                clearTimeout(timer);
                if (!computer || over || machineKit32$1.tttTurn(board) !== computer)
                    return;
                timer = window.setTimeout(() => {
                    if (over || machineKit32$1.tttTurn(board) !== computer)
                        return;
                    const i = machineKit32$1.tttBest(board, computer);
                    if (i >= 0)
                        place(i, 'computer');
                }, think);
            };
            const play = (i) => {
                if (disabled || over || !Number.isInteger(i) || i < 0 || i > 8 || board[i])
                    return;
                if (computer && machineKit32$1.tttTurn(board) === computer)
                    return;
                place(i, 'person');
                computerMove();
            };
            const restart = () => {
                if (disabled)
                    return;
                clearTimeout(timer);
                board = Array(9).fill('');
                over = '';
                line = [];
                draw();
                computerMove();
            };
            this._api = { board: () => board.slice(), winner: () => over, tally: () => ({ ...tally }), play, restart };
            computerMove();
            this.listen(grid, 'click', (e) => {
                const b = e.target.closest('button');
                if (!b?.dataset.i)
                    return;
                focus = Number(b.dataset.i);
                play(focus);
            });
            this.listen(grid, 'keydown', (e) => {
                const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
                let to = -1;
                if (e.key in moves) {
                    const d = moves[e.key];
                    const n = focus + d;
                    // stay inside the row for left and right
                    if (Math.abs(d) === 1 && Math.floor(n / 3) !== Math.floor(focus / 3))
                        return e.preventDefault();
                    if (n >= 0 && n < 9)
                        to = n;
                }
                else if (e.key === 'Home')
                    to = Math.floor(focus / 3) * 3;
                else if (e.key === 'End')
                    to = Math.floor(focus / 3) * 3 + 2;
                if (to < 0)
                    return;
                e.preventDefault();
                focus = to;
                draw();
                cells[focus].focus();
            });
            // keep the one tab stop on the square that has focus, however focus got there (a tap, a screen reader)
            this.listen(grid, 'focusin', (e) => {
                const i = cells.indexOf(e.target);
                if (i < 0 || i === focus)
                    return;
                focus = i;
                draw();
            });
            this.listen(again, 'click', restart);
            this.onCleanup(() => {
                clearTimeout(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTicTacToe = defineTicTacToe;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/tic-tac-toe.cjs.map