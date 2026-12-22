import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { nextStamp, stampsLeft, el, liveNote, fieldPress, fclamp } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A sheet of stamps on perforated paper. Tear one off and it goes from the bottom right corner, the way a sheet is used;
 * the next stamp to go is outlined. A new sheet puts them all back. Nothing on the sheet moves at rest.
 *
 * Attributes: `rows` (3, 1–6), `cols` (4, 1–8), `face` (the value printed on each stamp, `0.85`), `label` (Stamps),
 * `disabled`, `haptics`. Events: `usa:tear` ({ left }) for each stamp, `usa:empty` when the last one goes, `usa:refill`.
 * Properties: `left`; methods `tear()`, `refill()`.
 */
export interface UsaStampSheetElement extends UsaElement {
  readonly left: number;
  tear(): boolean;
  refill(): void;
}

export function defineStampSheet(tag = 'usa-stamp-sheet'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class StampSheet extends Base {
    static get observedAttributes(): string[] {
      return ['rows', 'cols', 'face', 'label', 'disabled', 'haptics'];
    }
    private _api: { left: () => number; tear: () => boolean; refill: () => void } | null = null;
    get left(): number {
      return this._api?.left() ?? Math.round(fclamp(this.num('rows', 3), 1, 6)) * Math.round(fclamp(this.num('cols', 4), 1, 8));
    }
    tear(): boolean {
      return this._api?.tear() ?? false;
    }
    refill(): void {
      this._api?.refill();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Stamps');
      const rows = Math.round(fclamp(this.num('rows', 3), 1, 6));
      const cols = Math.round(fclamp(this.num('cols', 4), 1, 8));
      const face = this.str('face', '0.85').slice(0, 6);
      let left = Array.from({ length: rows * cols }, () => true);
      const root = el('div', 'usa-post usa-stamp-sheet');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const sheet = el('div', 'usa-stamp-sheet-sheet');
      sheet.style.setProperty('--cols', String(cols));
      sheet.setAttribute('role', 'img');
      const stamps = left.map(() => {
        const s = el('span', 'usa-stamp-sheet-stamp', face);
        sheet.append(s);
        return s;
      });
      const row = el('div', 'usa-post-row');
      const tearBtn = el('button', 'usa-post-btn usa-stamp-sheet-tear', 'Tear one off') as HTMLButtonElement;
      const refillBtn = el('button', 'usa-post-btn usa-stamp-sheet-refill', 'New sheet') as HTMLButtonElement;
      for (const b of [tearBtn, refillBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(tearBtn, refillBtn);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(sheet, row, read, status);
      this.append(root);

      const draw = () => {
        const n = stampsLeft(left);
        const next = nextStamp(left);
        stamps.forEach((s, i) => {
          s.toggleAttribute('data-gone', !left[i]);
          s.toggleAttribute('data-next', i === next);
        });
        sheet.setAttribute('aria-label', `${label}: ${n} of ${left.length} left`);
        read.textContent = `${n} left`;
        tearBtn.disabled = disabled || !n;
        refillBtn.disabled = disabled || n === left.length;
      };
      const tear = (): boolean => {
        const i = nextStamp(left);
        if (disabled || i < 0) return false;
        left = left.map((x, j) => (j === i ? false : x));
        const n = stampsLeft(left);
        const had = document.activeElement === tearBtn;
        draw();
        if (had && !n) refillBtn.focus();
        tick(this, 5);
        status.textContent = `${n} left`;
        this.emit('tear', { left: n });
        if (!n) this.emit('empty', {});
        return true;
      };
      const refill = () => {
        if (disabled) return;
        left = left.map(() => true);
        const had = document.activeElement === refillBtn;
        draw();
        if (had) tearBtn.focus();
        status.textContent = `New sheet, ${left.length} stamps`;
        this.emit('refill', {});
      };
      this._api = { left: () => stampsLeft(left), tear, refill };
      draw();

      fieldPress(this, '.usa-post-btn');
      this.listen(tearBtn, 'click', () => tear());
      this.listen(refillBtn, 'click', refill);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
