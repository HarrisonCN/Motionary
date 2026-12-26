import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { repeatOf, el, liveNote, fieldPress, fieldFollow, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * A knitting row counter that knows the pattern repeat. Press Row (click, Space or Enter) at the end of each row and it
 * counts the rows, and also the row you are on within the repeat (`repeat` rows long) and the repeats finished; the dots
 * show where you are in the repeat. Undo takes a row back. The count lands on `spring.alive` and stands still.
 *
 * Attributes: `value` (rows, 0), `repeat` (rows in the pattern repeat, 8), `label` (Row counter), `disabled`,
 * `haptics`. Events: `usa:change` ({ rows, row, repeats }), `usa:repeat` ({ repeats }) when a repeat is finished.
 * Properties: `value`, `row`, `repeats`; methods `add()`, `undo()`.
 */
export interface UsaKnittingCounterElement extends UsaElement {
  readonly value: number;
  readonly row: number;
  readonly repeats: number;
  add(): void;
  undo(): void;
}

export function defineKnittingCounter(tag = 'usa-knitting-counter'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class KnittingCounter extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'repeat', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; add: (d: number) => void; r: number } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.round(fclamp(this.num('value', 0), 0, 9999));
    }
    get row(): number {
      return repeatOf(this.value, this._api?.r ?? this.num('repeat', 8)).row;
    }
    get repeats(): number {
      return repeatOf(this.value, this._api?.r ?? this.num('repeat', 8)).repeats;
    }
    add(): void {
      this._api?.add(1);
    }
    undo(): void {
      this._api?.add(-1);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Row counter');
      const rep = Math.round(fclamp(this.num('repeat', 8), 2, 24));
      let n = Math.round(fclamp(this.num('value', 0), 0, 9999));
      const root = el('div', 'usa-sew usa-knitting-counter');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const body = el('div', 'usa-knitting-counter-body');
      body.setAttribute('role', 'status');
      const rows = el('span', 'usa-knitting-counter-rows');
      const dots = el('span', 'usa-knitting-counter-repeat');
      dots.setAttribute('aria-hidden', 'true');
      const pips = Array.from({ length: rep }, () => {
        const i = el('i');
        dots.append(i);
        return i;
      });
      body.append(rows, dots);
      const row = el('div', 'usa-sew-row');
      const addBtn = el('button', 'usa-sew-btn usa-knitting-counter-add', 'Row') as HTMLButtonElement;
      const undoBtn = el('button', 'usa-sew-btn usa-knitting-counter-undo', 'Undo') as HTMLButtonElement;
      for (const b of [addBtn, undoBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(addBtn, undoBtn);
      const read = el('span', 'usa-sew-read');
      root.append(body, row, read);
      this.append(root);

      // the number dips a little and comes back as it changes, then stands still
      const bump = fieldFollow(this, (x) => rows.style.setProperty('--y', `${Math.round(x * 10) / 10}px`), 0);
      const draw = () => {
        const r = repeatOf(n, rep);
        rows.textContent = String(n);
        pips.forEach((p, i) => p.toggleAttribute('data-on', i < r.row));
        body.setAttribute('aria-label', `${label}: row ${n}, row ${r.row} of ${rep} in the repeat, ${r.repeats} repeats done`);
        read.textContent = n ? `Row ${r.row} of ${rep} · ${r.repeats} ${r.repeats === 1 ? 'repeat' : 'repeats'} done` : `Repeat of ${rep} rows`;
        undoBtn.disabled = disabled || n === 0;
      };
      const add = (d: number) => {
        if (disabled || (d < 0 && n === 0)) return;
        const before = repeatOf(n, rep).repeats;
        n = Math.max(0, n + d);
        if (!this.reduced) {
          bump.set(d > 0 ? 4 : -4);
          bump.to(0);
        }
        draw();
        const r = repeatOf(n, rep);
        tick(this, r.repeats > before ? [8, 30, 8] : 4);
        this.emit('change', { rows: n, row: r.row, repeats: r.repeats });
        if (r.repeats > before) this.emit('repeat', { repeats: r.repeats });
      };
      this._api = { v: () => n, add, r: rep };
      draw();

      fieldPress(this, '.usa-sew-btn');
      this.listen(addBtn, 'click', () => add(1));
      this.listen(undoBtn, 'click', () => {
        add(-1);
        if (undoBtn.disabled) addBtn.focus();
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
