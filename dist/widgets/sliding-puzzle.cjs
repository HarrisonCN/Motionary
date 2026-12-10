'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

function defineSlidingPuzzle(tag = 'usa-sliding-puzzle') {
    const ctor = base.defineElement(tag, (Base) => class SlidingPuzzle extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['size', 'label', 'shuffle-label', 'moves', 'seed', 'solved', 'disabled', 'haptics'];
        }
        get board() {
            return this._api?.board().slice() ?? [];
        }
        get moves() {
            return this._api?.moves() ?? 0;
        }
        get solved() {
            const b = this._api?.board();
            return !!b && benchKit31$1.isSolved(b);
        }
        shuffle() {
            this._api?.shuffle();
        }
        move(tile) {
            this._api?.move(Math.round(Number(tile)));
        }
        mount() {
            const n = Math.min(6, Math.max(2, Math.round(this.num('size', 4))));
            const disabled = this.flag('disabled');
            const steps = Math.max(1, Math.round(this.num('moves', 120)));
            const rnd = benchKit31$1.seeded(this.num('seed', 1));
            let board = this.flag('solved') ? benchKit31$1.solvedBoard(n) : benchKit31$1.shuffleBoard(n, steps, rnd);
            let moves = 0;
            const root = moments.make('div', 'usa-bench usa-puzzle');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const grid = moments.make('div', 'usa-puzzle-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', this.str('label', 'Puzzle'));
            grid.style.setProperty('--n', String(n));
            const tiles = new Map();
            for (let v = 1; v < n * n; v++) {
                const t = moments.make('button', 'usa-puzzle-tile usa-bench-mono', String(v));
                t.type = 'button';
                t.dataset.tile = String(v);
                if (disabled)
                    t.disabled = true;
                tiles.set(v, grid.appendChild(t));
            }
            const bar = moments.make('div', 'usa-puzzle-bar');
            const count = moments.make('span', 'usa-puzzle-count usa-bench-mono');
            count.setAttribute('aria-live', 'polite');
            const btn = moments.make('button', 'usa-bench-pill', this.str('shuffle-label', 'Shuffle'));
            btn.type = 'button';
            if (disabled)
                btn.disabled = true;
            bar.append(count, btn);
            root.append(grid, bar);
            this.append(root);
            let focusTile = 0;
            let swiped = false;
            const draw = () => {
                board.forEach((v, i) => {
                    if (!v)
                        return;
                    const t = tiles.get(v);
                    t.style.setProperty('--r', String(Math.floor(i / n)));
                    t.style.setProperty('--c', String(i % n));
                    t.toggleAttribute('data-home', v === i + 1);
                    t.setAttribute('aria-label', `${v}, row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}${benchKit31$1.canSlide(board, i) ? ', can move' : ''}`);
                });
                const done = benchKit31$1.isSolved(board);
                root.toggleAttribute('data-solved', done);
                count.textContent = done && moves ? `Solved in ${moves} moves` : `${moves} moves · ${benchKit31$1.tilesHome(board)}/${n * n - 1} home`;
                // one tile is in the tab order: the focused one, or else one that can move
                const can = board.map((v, i) => (v && benchKit31$1.canSlide(board, i) ? v : 0)).filter(Boolean);
                if (!tiles.has(focusTile))
                    focusTile = can[0] ?? 1;
                tiles.forEach((t, v) => (t.tabIndex = !disabled && v === focusTile ? 0 : -1));
            };
            draw();
            const moveAt = (i) => {
                if (disabled || !benchKit31$1.canSlide(board, i)) {
                    if (!disabled && i >= 0 && board[i]) {
                        const t = tiles.get(board[i]);
                        t.toggleAttribute('data-nope', false);
                        void t.offsetWidth;
                        t.toggleAttribute('data-nope', true);
                    }
                    return false;
                }
                const tile = board[i];
                board = benchKit31$1.slide(board, i);
                moves++;
                draw();
                microKit16.tick(this, 4);
                this.emit('move', { tile, moves, home: benchKit31$1.tilesHome(board) });
                if (benchKit31$1.isSolved(board)) {
                    microKit16.tick(this, [12, 40, 12, 40, 24]);
                    this.emit('solve', { moves });
                }
                return true;
            };
            const shuffle = () => {
                if (disabled)
                    return;
                board = benchKit31$1.shuffleBoard(n, steps, rnd);
                moves = 0;
                root.toggleAttribute('data-shuffling', true);
                window.setTimeout(() => root.removeAttribute('data-shuffling'), 300);
                draw();
                this.emit('shuffle');
            };
            this._api = { board: () => board, moves: () => moves, shuffle, move: (t) => void moveAt(board.indexOf(t)) };
            this.listen(btn, 'click', shuffle);
            this.listen(grid, 'click', (e) => {
                const t = e.target.closest?.('.usa-puzzle-tile');
                if (!t)
                    return;
                if (swiped)
                    return void (swiped = false);
                const v = Number(t.dataset.tile);
                focusTile = v;
                moveAt(board.indexOf(v));
                tiles.get(v)?.focus();
            });
            // a swipe toward the gap moves the tile too
            let swipe = null;
            this.listen(grid, 'pointerdown', (e) => {
                const t = e.target.closest?.('.usa-puzzle-tile');
                if (t && !disabled)
                    swipe = { v: Number(t.dataset.tile), x: e.clientX, y: e.clientY };
            });
            this.listen(grid, 'pointerup', (e) => {
                if (!swipe)
                    return;
                const s = swipe;
                swipe = null;
                const dx = e.clientX - s.x;
                const dy = e.clientY - s.y;
                if (Math.hypot(dx, dy) < 18)
                    return;
                const key = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp';
                const i = benchKit31$1.arrowTile(board, key);
                if (i >= 0 && board[i] === s.v) {
                    swiped = moveAt(i);
                    window.setTimeout(() => (swiped = false), 0);
                }
            });
            this.listen(grid, 'pointercancel', () => (swipe = null));
            this.listen(grid, 'keydown', (e) => {
                if (disabled)
                    return;
                if (!e.key.startsWith('Arrow'))
                    return;
                const i = benchKit31$1.arrowTile(board, e.key);
                e.preventDefault();
                if (i < 0)
                    return;
                const v = board[i];
                focusTile = v;
                moveAt(i);
                tiles.get(v)?.focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSlidingPuzzle = defineSlidingPuzzle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/sliding-puzzle.cjs.map