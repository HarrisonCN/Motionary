import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { E as isSolved, s as seeded, J as solvedBoard, G as shuffleBoard, d as arrowTile, j as canSlide, N as tilesHome, H as slide } from '../chunks/bench-kit-31-As3XzIYM.js';
import { c as css } from '../chunks/bench-kit-31-BHdXacFx.js';

function defineSlidingPuzzle(tag = 'usa-sliding-puzzle') {
    const ctor = defineElement(tag, (Base) => class SlidingPuzzle extends Base {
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
            return !!b && isSolved(b);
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
            const rnd = seeded(this.num('seed', 1));
            let board = this.flag('solved') ? solvedBoard(n) : shuffleBoard(n, steps, rnd);
            let moves = 0;
            const root = make('div', 'usa-bench usa-puzzle');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const grid = make('div', 'usa-puzzle-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', this.str('label', 'Puzzle'));
            grid.style.setProperty('--n', String(n));
            const tiles = new Map();
            for (let v = 1; v < n * n; v++) {
                const t = make('button', 'usa-puzzle-tile usa-bench-mono', String(v));
                t.type = 'button';
                t.dataset.tile = String(v);
                if (disabled)
                    t.disabled = true;
                tiles.set(v, grid.appendChild(t));
            }
            const bar = make('div', 'usa-puzzle-bar');
            const count = make('span', 'usa-puzzle-count usa-bench-mono');
            count.setAttribute('aria-live', 'polite');
            const btn = make('button', 'usa-bench-pill', this.str('shuffle-label', 'Shuffle'));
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
                    t.setAttribute('aria-label', `${v}, row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}${canSlide(board, i) ? ', can move' : ''}`);
                });
                const done = isSolved(board);
                root.toggleAttribute('data-solved', done);
                count.textContent = done && moves ? `Solved in ${moves} moves` : `${moves} moves · ${tilesHome(board)}/${n * n - 1} home`;
                // one tile is in the tab order: the focused one, or else one that can move
                const can = board.map((v, i) => (v && canSlide(board, i) ? v : 0)).filter(Boolean);
                if (!tiles.has(focusTile))
                    focusTile = can[0] ?? 1;
                tiles.forEach((t, v) => (t.tabIndex = !disabled && v === focusTile ? 0 : -1));
            };
            draw();
            const moveAt = (i) => {
                if (disabled || !canSlide(board, i)) {
                    if (!disabled && i >= 0 && board[i]) {
                        const t = tiles.get(board[i]);
                        t.toggleAttribute('data-nope', false);
                        void t.offsetWidth;
                        t.toggleAttribute('data-nope', true);
                    }
                    return false;
                }
                const tile = board[i];
                board = slide(board, i);
                moves++;
                draw();
                tick(this, 4);
                this.emit('move', { tile, moves, home: tilesHome(board) });
                if (isSolved(board)) {
                    tick(this, [12, 40, 12, 40, 24]);
                    this.emit('solve', { moves });
                }
                return true;
            };
            const shuffle = () => {
                if (disabled)
                    return;
                board = shuffleBoard(n, steps, rnd);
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
                const i = arrowTile(board, key);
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
                const i = arrowTile(board, e.key);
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
    }, { id: 'bench-kit-31', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSlidingPuzzle };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/sliding-puzzle.js.map