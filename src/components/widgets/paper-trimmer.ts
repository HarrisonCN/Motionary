import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { TRIM_MIN, afterCut, el, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A paper trimmer for cutting test strips from a sheet. Set the guide on the ruler (drag it, or the arrow keys a
 * millimetre, Page Up / Down a centimetre) to the width of strip you want, then Cut: the arm comes down on
 * `spring.alive` and goes back up, a strip of that width comes off and the sheet gets shorter. It will not cut a strip
 * narrower than 10 mm or wider than what is left. New sheet puts a whole one down.
 *
 * Attributes: `length` (mm of sheet, 254), `value` (mm of strip, 40), `label` (Paper trimmer), `disabled`, `haptics`.
 * Events: `usa:change` ({ value }) as the guide moves, `usa:cut` ({ width, left, count }), `usa:reset`. Properties:
 * `value`, `left` (mm of sheet), `count` (strips cut); methods `cut()`, `reset()`.
 */
export interface UsaPaperTrimmerElement extends UsaElement {
  value: number;
  readonly left: number;
  readonly count: number;
  cut(): boolean;
  reset(): void;
}

export function definePaperTrimmer(tag = 'usa-paper-trimmer'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PaperTrimmer extends Base {
    static get observedAttributes(): string[] {
      return ['length', 'value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void; left: () => number; n: () => number; cut: () => boolean; reset: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.round(this.num('value', 40));
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get left(): number {
      return this._api?.left() ?? Math.round(this.num('length', 254));
    }
    get count(): number {
      return this._api?.n() ?? 0;
    }
    cut(): boolean {
      return this._api?.cut() ?? false;
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Paper trimmer');
      const len = Math.round(fclamp(this.num('length', 254), 40, 600));
      let left = len, count = 0, back = 0;
      let v = Math.round(fclamp(this.num('value', 40), TRIM_MIN, len - 1));
      const root = el('div', 'usa-dark usa-paper-trimmer');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const bed = el('div', 'usa-paper-trimmer-bed');
      const ruler = el('span', 'usa-paper-trimmer-ruler');
      const sheet = el('span', 'usa-paper-trimmer-sheet');
      const arm = el('span', 'usa-paper-trimmer-arm');
      for (const p of [ruler, sheet, arm]) p.setAttribute('aria-hidden', 'true');
      const guide = el('span', 'usa-paper-trimmer-guide');
      guide.tabIndex = disabled ? -1 : 0;
      if (disabled) guide.setAttribute('aria-disabled', 'true');
      bed.append(ruler, sheet, guide, arm);
      const row = el('div', 'usa-dark-row');
      const cutBtn = el('button', 'usa-dark-btn usa-paper-trimmer-cut', 'Cut') as HTMLButtonElement;
      const resetBtn = el('button', 'usa-dark-btn usa-paper-trimmer-reset', 'New sheet') as HTMLButtonElement;
      for (const b of [cutBtn, resetBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(cutBtn, resetBtn);
      const strips = el('span', 'usa-paper-trimmer-strips');
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(bed, row, strips, read, status);
      this.append(root);

      const armTo = fieldFollow(this, (x) => arm.style.setProperty('--arm', `${Math.round(x * 10) / 10}deg`), -14);
      const sheetTo = fieldFollow(this, (x) => sheet.style.setProperty('--len', String(Math.round(x * 10000) / 10000)), 1);
      const draw = () => {
        bed.style.setProperty('--g', String(Math.round((v / len) * 10000) / 10000));
        ariaSlider(guide, `${label}: strip width`, v, TRIM_MIN, len - 1, `${v} mm`);
        const ok = afterCut(left, v) !== null;
        cutBtn.toggleAttribute('aria-disabled', !ok && !disabled);
        if (!ok && !disabled) cutBtn.setAttribute('aria-disabled', 'true');
        cutBtn.setAttribute('aria-label', ok ? `Cut a ${v} mm strip` : `Cut: a ${v} mm strip does not fit`);
        resetBtn.disabled = disabled || left === len;
        strips.textContent = count ? `${count} × strip` : '';
        read.textContent = ok ? `Sheet ${left} mm · strip ${v} mm` : `Sheet ${left} mm · ${v} mm is too wide`;
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        const nv = Math.round(fclamp(n, TRIM_MIN, len - 1));
        if (nv === v) return;
        v = nv;
        draw();
        if (why) this.emit('change', { value: v });
      };
      const cut = (): boolean => {
        const rest = afterCut(left, v);
        if (disabled || rest === null) return false;
        left = rest;
        count++;
        sheetTo.to(left / len);
        if (!this.reduced) {
          armTo.to(0);
          clearTimeout(back);
          back = window.setTimeout(() => armTo.to(-14), 200);
        }
        draw();
        tick(this, [6, 20, 12]);
        status.textContent = `Cut a ${v} mm strip, ${left} mm left`;
        this.emit('cut', { width: v, left, count });
        return true;
      };
      const reset = () => {
        if (disabled || left === len) return;
        left = len;
        count = 0;
        sheetTo.set(1);
        draw();
        status.textContent = `${label}: new sheet`;
        this.emit('reset', {});
      };
      this._api = { v: () => v, set, left: () => left, n: () => count, cut, reset };
      draw();

      fieldPress(this, '.usa-dark-btn');
      fieldDrag(this, bed, (x, _y, phase, r) => {
        if (phase === 'end') return;
        set(((x - 12) / Math.max(1, r.width - 24)) * len, true);
      }, () => !disabled);
      this.listen(guide, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = sliderKey(v, e.key, TRIM_MIN, len - 1, 1, 10);
        if (n === null) return;
        e.preventDefault();
        set(n, true);
      });
      this.listen(cutBtn, 'click', cut);
      this.listen(resetBtn, 'click', () => {
        reset();
        cutBtn.focus();
      });
      this.onCleanup(() => {
        clearTimeout(back);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
