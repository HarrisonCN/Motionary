import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { arrowTile, canSlide, isSolved, seeded, shuffleBoard, slide, solvedBoard, tilesHome } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A sliding tile puzzle: numbered tiles in a frame with one gap. Tap a tile next to the gap, or swipe it, and it slides
 * across; the arrow keys push a tile into the gap from the opposite side. Put them back in order to solve it. Shuffle
 * only ever makes random legal moves from the solved board, so every board can be solved; the first board comes from
 * `seed`, so a page shows the same puzzle on every load (and on the server). A tile in its home place is
 * marked, and the moves are counted. The tiles are `button`s in a `group`, each named by its number, row and column; under reduced motion they jump.
 *
 * Attributes: `size` (2–6; 4), `label` (Puzzle), `shuffle-label` (Shuffle), `moves` (shuffle length; 120), `seed` (1),
 * `solved` (start solved instead of shuffled), `disabled`, `haptics`. Size: `--usa-puzzle-tile`; colours `--usa-puzzle-frame`,
 * `--usa-puzzle-tile-color`.
 * Events: `usa:move` ({ tile, moves, home }), `usa:solve` ({ moves }), `usa:shuffle`.
 * Properties: `board` (row by row, 0 for the gap), `moves`, `solved`. Methods: `shuffle()`, `move(tile)`.
 */
export interface UsaSlidingPuzzleElement extends UsaElement {
  readonly board: number[];
  readonly moves: number;
  readonly solved: boolean;
  shuffle(): void;
  move(tile: number): void;
}

export function defineSlidingPuzzle(tag = 'usa-sliding-puzzle'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SlidingPuzzle extends Base {
    static get observedAttributes(): string[] {
      return ['size', 'label', 'shuffle-label', 'moves', 'seed', 'solved', 'disabled', 'haptics'];
    }
    private _api: { board: () => number[]; moves: () => number; shuffle: () => void; move: (t: number) => void } | null = null;
    get board(): number[] {
      return this._api?.board().slice() ?? [];
    }
    get moves(): number {
      return this._api?.moves() ?? 0;
    }
    get solved(): boolean {
      const b = this._api?.board();
      return !!b && isSolved(b);
    }
    shuffle(): void {
      this._api?.shuffle();
    }
    move(tile: number): void {
      this._api?.move(Math.round(Number(tile)));
    }
    mount(): void {
      const n = Math.min(6, Math.max(2, Math.round(this.num('size', 4))));
      const disabled = this.flag('disabled');
      const steps = Math.max(1, Math.round(this.num('moves', 120)));
      const rnd = seeded(this.num('seed', 1));
      let board = this.flag('solved') ? solvedBoard(n) : shuffleBoard(n, steps, rnd);
      let moves = 0;

      const root = make('div', 'usa-bench usa-puzzle');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const grid = make('div', 'usa-puzzle-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', this.str('label', 'Puzzle'));
      grid.style.setProperty('--n', String(n));
      const tiles = new Map<number, HTMLButtonElement>();
      for (let v = 1; v < n * n; v++) {
        const t = make('button', 'usa-puzzle-tile usa-bench-mono', String(v)) as HTMLButtonElement;
        t.type = 'button';
        t.dataset.tile = String(v);
        if (disabled) t.disabled = true;
        tiles.set(v, grid.appendChild(t));
      }
      const bar = make('div', 'usa-puzzle-bar');
      const count = make('span', 'usa-puzzle-count usa-bench-mono');
      count.setAttribute('aria-live', 'polite');
      const btn = make('button', 'usa-bench-pill', this.str('shuffle-label', 'Shuffle')) as HTMLButtonElement;
      btn.type = 'button';
      if (disabled) btn.disabled = true;
      bar.append(count, btn);
      root.append(grid, bar);
      this.append(root);

      let focusTile = 0;
      let swiped = false;
      const draw = () => {
        board.forEach((v, i) => {
          if (!v) return;
          const t = tiles.get(v)!;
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
        if (!tiles.has(focusTile)) focusTile = can[0] ?? 1;
        tiles.forEach((t, v) => (t.tabIndex = !disabled && v === focusTile ? 0 : -1));
      };
      draw();
      const moveAt = (i: number) => {
        if (disabled || !canSlide(board, i)) {
          if (!disabled && i >= 0 && board[i]) {
            const t = tiles.get(board[i])!;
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
        if (disabled) return;
        board = shuffleBoard(n, steps, rnd);
        moves = 0;
        root.toggleAttribute('data-shuffling', true);
        window.setTimeout(() => root.removeAttribute('data-shuffling'), 300);
        draw();
        this.emit('shuffle');
      };
      this._api = { board: () => board, moves: () => moves, shuffle, move: (t) => void moveAt(board.indexOf(t)) };

      this.listen(btn, 'click', shuffle);
      this.listen(grid, 'click', (e: MouseEvent) => {
        const t = (e.target as Element).closest?.('.usa-puzzle-tile') as HTMLButtonElement | null;
        if (!t) return;
        if (swiped) return void (swiped = false);
        const v = Number(t.dataset.tile);
        focusTile = v;
        moveAt(board.indexOf(v));
        tiles.get(v)?.focus();
      });
      // a swipe toward the gap moves the tile too
      let swipe: { v: number; x: number; y: number } | null = null;
      this.listen(grid, 'pointerdown', (e: PointerEvent) => {
        const t = (e.target as Element).closest?.('.usa-puzzle-tile') as HTMLButtonElement | null;
        if (t && !disabled) swipe = { v: Number(t.dataset.tile), x: e.clientX, y: e.clientY };
      });
      this.listen(grid, 'pointerup', (e: PointerEvent) => {
        if (!swipe) return;
        const s = swipe;
        swipe = null;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.hypot(dx, dy) < 18) return;
        const key = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp';
        const i = arrowTile(board, key);
        if (i >= 0 && board[i] === s.v) {
          swiped = moveAt(i);
          window.setTimeout(() => (swiped = false), 0);
        }
      });
      this.listen(grid, 'pointercancel', () => (swipe = null));
      this.listen(grid, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        if (!e.key.startsWith('Arrow')) return;
        const i = arrowTile(board, e.key);
        e.preventDefault();
        if (i < 0) return;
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
