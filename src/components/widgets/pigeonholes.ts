import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { SORT_CODES, holeOf, parseLetters, gridMove, el, liveNote, fieldPress, fieldFollow } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A sorting frame of nine pigeonholes, A to J. The next letter waits in the tray with its code; pick the hole whose
 * letter starts the code (arrow keys move between holes, Enter or Space drops; or click). The right hole takes it and the
 * stack in that hole grows; the wrong one hands it back. The stack grows on `spring.alive` and then stands still.
 *
 * Attributes: `letters` (codes, `"A12, F3, C7, J1, B4"`), `label` (Sorting frame), `disabled`, `haptics`. Events:
 * `usa:sort` ({ code, hole, correct }) for each drop, `usa:done` ({ sorted }) when the tray is empty. Properties:
 * `left` (codes still to sort), `counts` (letters per hole); method `drop(hole)`.
 */
export interface UsaPigeonholesElement extends UsaElement {
  readonly left: string[];
  readonly counts: number[];
  drop(hole: number): boolean;
}

export function definePigeonholes(tag = 'usa-pigeonholes'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Pigeonholes extends Base {
    static get observedAttributes(): string[] {
      return ['letters', 'label', 'disabled', 'haptics'];
    }
    private _api: { left: () => string[]; counts: () => number[]; drop: (i: number) => boolean } | null = null;
    get left(): string[] {
      return this._api?.left() ?? parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
    }
    get counts(): number[] {
      return this._api?.counts() ?? SORT_CODES.map(() => 0);
    }
    drop(hole: number): boolean {
      return this._api?.drop(hole) ?? false;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Sorting frame');
      const queue = parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
      const counts = SORT_CODES.map(() => 0);
      let at = 0;
      const root = el('div', 'usa-post usa-pigeonholes');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const tray = el('div', 'usa-pigeonholes-tray');
      const letter = el('span', 'usa-pigeonholes-letter');
      const trayNote = el('span', 'usa-post-read');
      tray.append(letter, trayNote);
      const grid = el('div', 'usa-pigeonholes-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', label);
      const holes = SORT_CODES.map((c, i) => {
        const b = el('button', 'usa-pigeonholes-hole', c) as HTMLButtonElement;
        b.type = 'button';
        b.disabled = disabled;
        b.tabIndex = i === 0 && !disabled ? 0 : -1;
        const stack = el('i');
        stack.setAttribute('aria-hidden', 'true');
        b.append(stack);
        grid.append(b);
        return { b, stack, grow: fieldFollow(this, (x) => stack.style.setProperty('--n', String(Math.round(x * 100) / 100)), 0) };
      });
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(tray, grid, read, status);
      this.append(root);

      const draw = () => {
        const code = queue[0];
        letter.textContent = code ?? '✓';
        letter.setAttribute('aria-label', code ? `Next letter: ${code}` : 'Tray empty');
        trayNote.textContent = code ? `${queue.length} to sort` : 'All sorted';
        holes.forEach((h, i) => {
          h.b.setAttribute('aria-label', `Hole ${SORT_CODES[i]}, ${counts[i]} letter${counts[i] === 1 ? '' : 's'}`);
          h.b.disabled = disabled || !code;
        });
        read.textContent = `${counts.reduce((a, b) => a + b, 0)} sorted`;
      };
      const drop = (i: number): boolean => {
        const code = queue[0];
        if (disabled || !code || i < 0 || i >= holes.length) return false;
        const correct = holeOf(code) === i;
        if (correct) {
          queue.shift();
          counts[i]++;
          holes[i].grow.to(counts[i]);
          tick(this, 6);
          status.textContent = `${code} into ${SORT_CODES[i]}`;
        } else {
          tick(this, [6, 40, 6]);
          status.textContent = `${code} does not go in ${SORT_CODES[i]}`;
        }
        draw();
        this.emit('sort', { code, hole: SORT_CODES[i], correct });
        if (correct && !queue.length) {
          status.textContent = 'All sorted';
          this.emit('done', { sorted: counts.reduce((a, b) => a + b, 0) });
        }
        return correct;
      };
      this._api = { left: () => queue.slice(), counts: () => counts.slice(), drop };
      draw();

      fieldPress(this, '.usa-pigeonholes-hole');
      holes.forEach((h, i) => this.listen(h.b, 'click', () => {
        at = i;
        drop(i);
      }));
      this.listen(grid, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = gridMove(at, e.key);
        if (n === at) return;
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
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
