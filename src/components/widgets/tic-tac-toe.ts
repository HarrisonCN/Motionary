import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { tttBest, tttTurn, tttWinner } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

type Mark = 'x' | 'o';

/**
 * Noughts and crosses on a chalk grid, for two people or against the computer, which plays perfectly (it never loses;
 * the best you can do is draw). Tap a square, or move round the board with the arrow keys and press Enter or Space.
 * A mark is drawn in with a short stroke; three in a row light up and a tally keeps the wins and draws. Every square is a
 * `button` named by its row, column and what is in it; whose turn it is and how a game ended are read out. Under
 * reduced motion marks appear without the stroke.
 *
 * Attributes: `computer` (`o` or `x` for the computer's side; none for two people), `think-ms` (how long the computer
 * waits before its move, 350), `label` (Noughts and crosses), `restart-label` (New game), `disabled`, `haptics`. Colours
 * `--usa-ttt-board`, `--usa-ttt-x`, `--usa-ttt-o`.
 * Events: `usa:move` ({ cell, row, column, player, by }) with `by` `person` or `computer`, `usa:end` ({ winner, line })
 * with `winner` `x`, `o` or `draw`.
 * Properties: `board` (nine cells of `x`, `o` or empty), `turn`, `winner` (empty while playing), `tally`
 * ({ x, o, draw }). Methods: `play(cell)`, `restart()`.
 */
export interface UsaTicTacToeElement extends UsaElement {
  readonly board: string[];
  readonly turn: Mark;
  readonly winner: '' | Mark | 'draw';
  readonly tally: { x: number; o: number; draw: number };
  play(cell: number): void;
  restart(): void;
}

export function defineTicTacToe(tag = 'usa-tic-tac-toe'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TicTacToe extends Base {
    static get observedAttributes(): string[] {
      return ['computer', 'think-ms', 'label', 'restart-label', 'disabled', 'haptics'];
    }
    private _api: { board: () => string[]; winner: () => '' | Mark | 'draw'; tally: () => { x: number; o: number; draw: number }; play: (i: number) => void; restart: () => void } | null = null;
    get board(): string[] {
      return this._api?.board() ?? Array(9).fill('');
    }
    get turn(): Mark {
      return tttTurn(this.board);
    }
    get winner(): '' | Mark | 'draw' {
      return this._api?.winner() ?? '';
    }
    get tally(): { x: number; o: number; draw: number } {
      return this._api?.tally() ?? { x: 0, o: 0, draw: 0 };
    }
    play(cell: number): void {
      this._api?.play(cell);
    }
    restart(): void {
      this._api?.restart();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const c = this.str('computer', '').toLowerCase();
      const computer: Mark | '' = c === 'x' || c === 'o' ? c : '';
      const think = Math.max(0, this.num('think-ms', 350));
      let board: string[] = Array(9).fill('');
      let over: '' | Mark | 'draw' = '';
      let line: number[] = [];
      const tally = { x: 0, o: 0, draw: 0 };
      let focus = 4;
      let timer = 0;

      const root = make('div', 'usa-machine usa-ttt');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const grid = make('div', 'usa-ttt-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', this.str('label', 'Noughts and crosses'));
      const cells = Array.from({ length: 9 }, (_, i) => {
        const b = make('button', 'usa-ttt-cell') as HTMLButtonElement;
        b.type = 'button';
        b.dataset.i = String(i);
        b.tabIndex = i === focus ? 0 : -1;
        if (disabled) b.disabled = true;
        grid.append(b);
        return b;
      });
      const status = make('output', 'usa-ttt-status');
      status.setAttribute('aria-live', 'polite');
      const foot = make('div', 'usa-ttt-foot');
      const score = make('span', 'usa-ttt-tally usa-machine-mono');
      const again = make('button', 'usa-machine-pill', this.str('restart-label', 'New game')) as HTMLButtonElement;
      again.type = 'button';
      if (disabled) again.disabled = true;
      foot.append(score, again);
      root.append(grid, status, foot);
      this.append(root);

      const big = (m: string) => m.toUpperCase();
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
        const t = tttTurn(board);
        status.textContent = over === 'draw' ? 'Draw' : over ? `${big(over)} wins` : computer && t === computer ? `${big(t)} is thinking` : `${big(t)} to move`;
        root.dataset.turn = over ? '' : t;
        score.textContent = `X ${tally.x} · O ${tally.o} · Draw ${tally.draw}`;
      };
      draw();
      const finish = () => {
        const w = tttWinner(board);
        if (!w) return false;
        over = w.winner;
        line = w.line;
        tally[w.winner] += 1;
        tick(this, w.winner === 'draw' ? [10, 30, 10] : [15, 40, 15, 40, 15]);
        this.emit('end', { winner: w.winner, line: w.line });
        return true;
      };
      const place = (i: number, by: 'person' | 'computer') => {
        const player = tttTurn(board);
        board = board.slice();
        board[i] = player;
        tick(this, 8);
        this.emit('move', { cell: i, row: Math.floor(i / 3) + 1, column: (i % 3) + 1, player, by });
        finish();
        draw();
      };
      const computerMove = () => {
        clearTimeout(timer);
        if (!computer || over || tttTurn(board) !== computer) return;
        timer = window.setTimeout(() => {
          if (over || tttTurn(board) !== computer) return;
          const i = tttBest(board, computer);
          if (i >= 0) place(i, 'computer');
        }, think);
      };
      const play = (i: number) => {
        if (disabled || over || !Number.isInteger(i) || i < 0 || i > 8 || board[i]) return;
        if (computer && tttTurn(board) === computer) return;
        place(i, 'person');
        computerMove();
      };
      const restart = () => {
        if (disabled) return;
        clearTimeout(timer);
        board = Array(9).fill('');
        over = '';
        line = [];
        draw();
        computerMove();
      };
      this._api = { board: () => board.slice(), winner: () => over, tally: () => ({ ...tally }), play, restart };
      computerMove();

      this.listen(grid, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (!b?.dataset.i) return;
        focus = Number(b.dataset.i);
        play(focus);
      });
      this.listen(grid, 'keydown', (e: KeyboardEvent) => {
        const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
        let to = -1;
        if (e.key in moves) {
          const d = moves[e.key];
          const n = focus + d;
          // stay inside the row for left and right
          if (Math.abs(d) === 1 && Math.floor(n / 3) !== Math.floor(focus / 3)) return e.preventDefault();
          if (n >= 0 && n < 9) to = n;
        } else if (e.key === 'Home') to = Math.floor(focus / 3) * 3;
        else if (e.key === 'End') to = Math.floor(focus / 3) * 3 + 2;
        if (to < 0) return;
        e.preventDefault();
        focus = to;
        draw();
        cells[focus].focus();
      });
      // keep the one tab stop on the square that has focus, however focus got there (a tap, a screen reader)
      this.listen(grid, 'focusin', (e: FocusEvent) => {
        const i = cells.indexOf(e.target as HTMLButtonElement);
        if (i < 0 || i === focus) return;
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
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
