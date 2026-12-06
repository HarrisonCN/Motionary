import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { pegDecode, pegEncode, pegLine } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

/**
 * A peg board for making little pictures. Pick a colour from the tray, then tap holes or draw across them; a quick
 * stroke still fills every hole it crosses. Starting a stroke on a peg of the same colour pulls pegs out instead. From
 * the keyboard, the arrow keys move round the holes, Space or Enter puts in a peg (or takes out a matching one), Delete
 * takes one out and the digit keys pick a colour. Each hole is a `button` named by its row, column and peg; the
 * colours are a radio group. Pegs pop in with a small bounce, which reduced motion leaves out.
 *
 * Attributes: `cols` (12), `rows` (8), `colors` (up to 9 colours, `#e4572e #f3a712 #29bf12 #2f6fde #9b5de5 #1f2125`),
 * `value` (a picture, one line a row of `.` and colour numbers, rows split by `/` or new lines), `label` (Peg board),
 * `clear-label` (Clear), `disabled`, `haptics`. Colours `--usa-peg-board`, `--usa-peg-hole`.
 * Events: `usa:change` ({ value, filled }) after each stroke or key.
 * Properties: `value` (settable picture text), `filled`, `color` (the colour number picked, 1 up). Methods:
 * `pick(color)`, `clear()`.
 */
export interface UsaPegBoardElement extends UsaElement {
  value: string;
  readonly filled: number;
  readonly color: number;
  pick(color: number): void;
  clear(): void;
}

const COLORS = '#e4572e #f3a712 #29bf12 #2f6fde #9b5de5 #1f2125';
const NAMES: Record<string, string> = { '#e4572e': 'red', '#f3a712': 'yellow', '#29bf12': 'green', '#2f6fde': 'blue', '#9b5de5': 'purple', '#1f2125': 'black' };

export function definePegBoard(tag = 'usa-peg-board'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PegBoard extends Base {
    static get observedAttributes(): string[] {
      return ['cols', 'rows', 'colors', 'value', 'label', 'clear-label', 'disabled', 'haptics'];
    }
    private _api: { value: () => string; set: (t: string) => void; filled: () => number; color: () => number; pick: (c: number) => void; clear: () => void } | null = null;
    get value(): string {
      return this._api?.value() ?? this.str('value', '');
    }
    set value(t: string) {
      if (this._api) this._api.set(String(t ?? ''));
      else this.setAttribute('value', String(t ?? ''));
    }
    get filled(): number {
      return this._api?.filled() ?? 0;
    }
    get color(): number {
      return this._api?.color() ?? 1;
    }
    pick(color: number): void {
      this._api?.pick(color);
    }
    clear(): void {
      this._api?.clear();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const cols = Math.min(24, Math.max(2, Math.round(this.num('cols', 12))));
      const rows = Math.min(16, Math.max(2, Math.round(this.num('rows', 8))));
      const colors = this.str('colors', COLORS).split(/[\s,|]+/).filter(Boolean).slice(0, 9);
      if (!colors.length) colors.push('#2f6fde');
      const named = (c: number) => NAMES[colors[c - 1]?.toLowerCase()] ?? `colour ${c}`;
      let grid = pegDecode(this.str('value', ''), cols, rows, colors.length);
      let color = 1;
      let focus = 0;

      const root = make('div', 'usa-machine usa-peg');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const tray = make('div', 'usa-peg-tray');
      tray.setAttribute('role', 'radiogroup');
      tray.setAttribute('aria-label', 'Peg colour');
      const swatches = colors.map((col, i) => {
        const b = make('button', 'usa-peg-swatch') as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.style.setProperty('--peg', col);
        b.dataset.c = String(i + 1);
        b.setAttribute('aria-label', `${i + 1}, ${named(i + 1)}`);
        if (disabled) b.disabled = true;
        tray.append(b);
        return b;
      });
      const board = make('div', 'usa-peg-board');
      board.setAttribute('role', 'group');
      board.setAttribute('aria-label', this.str('label', 'Peg board'));
      board.style.setProperty('--cols', String(cols));
      board.style.setProperty('--rows', String(rows));
      const holes = grid.map((_, i) => {
        const b = make('button', 'usa-peg-hole') as HTMLButtonElement;
        b.type = 'button';
        b.dataset.i = String(i);
        if (disabled) b.disabled = true;
        board.append(b);
        return b;
      });
      const foot = make('div', 'usa-peg-foot');
      const count = make('span', 'usa-peg-count usa-machine-mono');
      const clearBtn = make('button', 'usa-machine-pill', this.str('clear-label', 'Clear')) as HTMLButtonElement;
      clearBtn.type = 'button';
      if (disabled) clearBtn.disabled = true;
      foot.append(count, clearBtn);
      root.append(tray, board, foot);
      this.append(root);

      const filled = () => grid.filter((v) => v > 0).length;
      const paintHole = (i: number, pop: boolean) => {
        const b = holes[i];
        const v = grid[i];
        if (v > 0) b.style.setProperty('--peg', colors[v - 1]);
        else b.style.removeProperty('--peg');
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
        this.emit('change', { value: pegEncode(grid, cols), filled: filled() });
      };
      const setHole = (i: number, v: number) => {
        if (grid[i] === v) return false;
        grid[i] = v;
        paintHole(i, true);
        return true;
      };
      const pick = (c: number) => {
        if (disabled || !(c >= 1 && c <= colors.length)) return;
        color = Math.round(c);
        draw();
      };
      const clear = () => {
        if (disabled || !filled()) return;
        grid = grid.map(() => 0);
        draw();
        tick(this, [10, 30, 10]);
        changed();
      };
      const set = (t: string) => {
        grid = pegDecode(t, cols, rows, colors.length);
        draw();
      };
      this._api = { value: () => pegEncode(grid, cols), set, filled, color: () => color, pick, clear };

      // a stroke: paint (or erase, when it starts on a peg of the picked colour) every hole the pointer crosses
      let stroke: { mode: number; last: number; changed: boolean } | null = null;
      const holeAt = (x: number, y: number) => {
        const r = board.getBoundingClientRect();
        const c = Math.floor(((x - r.left) / r.width) * cols);
        const w = Math.floor(((y - r.top) / r.height) * rows);
        return c >= 0 && c < cols && w >= 0 && w < rows ? w * cols + c : -1;
      };
      this.listen(board, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button > 0) return;
        const b = (e.target as HTMLElement).closest('button');
        const i = b?.dataset.i ? Number(b.dataset.i) : holeAt(e.clientX, e.clientY);
        if (i < 0) return;
        e.preventDefault();
        board.setPointerCapture?.(e.pointerId);
        focus = i;
        const mode = grid[i] === color ? 0 : color;
        stroke = { mode, last: i, changed: setHole(i, mode) };
        if (stroke.changed) tick(this, 4);
        draw();
      });
      this.listen(board, 'pointermove', (e: PointerEvent) => {
        if (!stroke) return;
        const i = holeAt(e.clientX, e.clientY);
        if (i < 0 || i === stroke.last) return;
        for (const h of pegLine(stroke.last, i, cols)) if (setHole(h, stroke.mode)) stroke.changed = true;
        stroke.last = i;
      });
      const end = () => {
        if (!stroke) return;
        const did = stroke.changed;
        stroke = null;
        if (did) changed();
      };
      this.listen(board, 'pointerup', end);
      this.listen(board, 'pointercancel', end);
      // Enter or Space on a hole (a click with no pointer behind it)
      this.listen(board, 'click', (e: MouseEvent) => {
        if (e.detail !== 0 || disabled) return;
        const b = (e.target as HTMLElement).closest('button');
        if (!b?.dataset.i) return;
        const i = Number(b.dataset.i);
        focus = i;
        if (setHole(i, grid[i] === color ? 0 : color)) {
          tick(this, 4);
          changed();
        }
        draw();
      });
      // keep the one tab stop on the hole that has focus, however focus got there (a tap, a screen reader)
      this.listen(board, 'focusin', (e: FocusEvent) => {
        const i = holes.indexOf(e.target as HTMLButtonElement);
        if (i < 0 || i === focus) return;
        focus = i;
        draw();
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (disabled || e.ctrlKey || e.metaKey || e.altKey) return;
        const n = Number(e.key);
        if (Number.isInteger(n) && n >= 1 && n <= colors.length && e.key.length === 1) {
          e.preventDefault();
          pick(n);
          return;
        }
        const onSwatch = (e.target as HTMLElement).closest('.usa-peg-swatch');
        if (onSwatch && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          const d = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
          pick(((color - 1 + d + colors.length) % colors.length) + 1);
          swatches[color - 1].focus();
          return;
        }
        if (!(e.target as HTMLElement).closest('.usa-peg-hole')) return;
        const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
        if (e.key in moves) {
          const d = moves[e.key];
          const to = focus + d;
          e.preventDefault();
          if (to < 0 || to >= grid.length || (Math.abs(d) === 1 && Math.floor(to / cols) !== Math.floor(focus / cols))) return;
          focus = to;
          draw();
          holes[focus].focus();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          if (setHole(focus, 0)) {
            tick(this, 4);
            changed();
          }
        }
      });
      this.listen(tray, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.c) pick(Number(b.dataset.c));
      });
      this.listen(clearBtn, 'click', clear);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
