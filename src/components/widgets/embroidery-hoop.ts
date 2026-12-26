import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { HEART, hoopProgress, el, liveNote, fieldPress } from './sew-kit-18';
import { gridMove } from './post-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * Cross-stitch in an embroidery hoop. The cloth is an 8 × 8 grid with the pattern marked in faint dots (a heart by
 * default); stitch a cross on a square by clicking it, or move with the arrow keys and press Space or Enter (it is one
 * tab stop). The read out counts the pattern stitched and the stitches off the pattern; once every pattern square has
 * its cross and nothing is off it, the piece is done. Unpick with the same press.
 *
 * Attributes: `pattern` (64 characters of 0 and 1, row by row; a heart), `label` (Embroidery hoop), `disabled`,
 * `haptics`. Events: `usa:change` ({ done, total, mistakes }), `usa:complete`. Properties: `done`, `total`,
 * `mistakes`, `complete`; method `stitch(i)` (toggles square i).
 */
export interface UsaEmbroideryHoopElement extends UsaElement {
  readonly done: number;
  readonly total: number;
  readonly mistakes: number;
  readonly complete: boolean;
  stitch(i: number): boolean;
}

const parsePattern = (s: string): number[] => (/^[01]{64}$/.test(s.replace(/\s+/g, '')) ? s.replace(/\s+/g, '').split('').map(Number) : [...HEART]);

export function defineEmbroideryHoop(tag = 'usa-embroidery-hoop'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class EmbroideryHoop extends Base {
    static get observedAttributes(): string[] {
      return ['pattern', 'label', 'disabled', 'haptics'];
    }
    private _api: { p: () => { done: number; total: number; mistakes: number }; stitch: (i: number) => boolean } | null = null;
    get done(): number {
      return this._api?.p().done ?? 0;
    }
    get total(): number {
      return this._api?.p().total ?? parsePattern(this.str('pattern', '')).filter(Boolean).length;
    }
    get mistakes(): number {
      return this._api?.p().mistakes ?? 0;
    }
    get complete(): boolean {
      const p = this._api?.p();
      return !!p && p.done === p.total && p.mistakes === 0;
    }
    stitch(i: number): boolean {
      return this._api?.stitch(i) ?? false;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Embroidery hoop');
      const pattern = parsePattern(this.str('pattern', ''));
      const sewn = pattern.map(() => false);
      let at = Math.max(0, pattern.indexOf(1));
      let was = false;
      const root = el('div', 'usa-sew usa-embroidery-hoop');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const ring = el('div', 'usa-embroidery-hoop-ring');
      const grid = el('div', 'usa-embroidery-hoop-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', label);
      const cells = pattern.map((p, i) => {
        const b = el('button', 'usa-embroidery-hoop-cell') as HTMLButtonElement;
        b.type = 'button';
        b.disabled = disabled;
        b.toggleAttribute('data-pat', !!p);
        b.setAttribute('aria-label', `Row ${Math.floor(i / 8) + 1}, square ${(i % 8) + 1}${p ? ', in the pattern' : ''}`);
        grid.append(b);
        return b;
      });
      ring.append(grid);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(ring, read, status);
      this.append(root);

      const prog = () => hoopProgress(sewn, pattern);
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
      const stitch = (i: number): boolean => {
        if (disabled || !cells[i]) return false;
        sewn[i] = !sewn[i];
        at = i;
        draw();
        const p = prog();
        const done = p.done === p.total && !p.mistakes;
        tick(this, done && !was ? [10, 30, 14] : 4);
        this.emit('change', { done: p.done, total: p.total, mistakes: p.mistakes });
        if (done && !was) {
          status.textContent = `${label}: done`;
          this.emit('complete', {});
        } else if (!pattern[i] && sewn[i]) status.textContent = 'That square is off the pattern';
        was = done;
        return true;
      };
      this._api = { p: prog, stitch };
      draw();

      fieldPress(this, '.usa-embroidery-hoop-cell');
      cells.forEach((b, i) => {
        this.listen(b, 'click', () => stitch(i));
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          const n = gridMove(i, e.key, 8, 64);
          if (n === i || disabled) return;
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
  }, { id: 'sew-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
