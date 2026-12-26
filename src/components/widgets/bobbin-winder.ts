import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { bobbinHolds, windAfter, el, liveNote, fieldPress, fieldFollow, fieldHold, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * A bobbin winder. Hold Wind (pointer, Space or Enter) and thread winds onto the bobbin at `rate` metres a second; the
 * thread on it grows on `spring.alive` and stands still when you let go. It stops by itself when the bobbin is full,
 * the way a winder's stop does: how much a bobbin holds depends on the thread (`weight`: the higher the number, the finer
 * the thread and the more of it fits). Empty takes the thread off.
 *
 * Attributes: `value` (metres on it, 0), `weight` (thread weight, 50), `rate` (metres a second, 8), `label` (Bobbin
 * winder), `disabled`, `haptics`. Events: `usa:input` ({ metres }) while it winds, `usa:full` ({ metres }),
 * `usa:empty`. Properties: `value` (metres), `capacity`, `full`; methods `wind(ms)`, `empty()`.
 */
export interface UsaBobbinWinderElement extends UsaElement {
  readonly value: number;
  readonly capacity: number;
  readonly full: boolean;
  wind(ms?: number): number;
  empty(): void;
}

export function defineBobbinWinder(tag = 'usa-bobbin-winder'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BobbinWinder extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'weight', 'rate', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; wind: (ms: number) => number; empty: () => void } | null = null;
    get capacity(): number {
      return bobbinHolds(this.num('weight', 50));
    }
    get value(): number {
      return this._api?.v() ?? fclamp(this.num('value', 0), 0, this.capacity);
    }
    get full(): boolean {
      return this.value >= this.capacity;
    }
    wind(ms = 100): number {
      return this._api?.wind(ms) ?? 0;
    }
    empty(): void {
      this._api?.empty();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Bobbin winder');
      const weight = Math.round(fclamp(this.num('weight', 50), 12, 120));
      const cap = bobbinHolds(weight);
      const rate = fclamp(this.num('rate', 8), 0.5, 50);
      let m = Math.round(fclamp(this.num('value', 0), 0, cap) * 10) / 10;
      const root = el('div', 'usa-sew usa-bobbin-winder');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const bobbin = el('div', 'usa-bobbin-winder-bobbin');
      bobbin.setAttribute('role', 'meter');
      const thread = el('span', 'usa-bobbin-winder-thread');
      bobbin.append(thread);
      const row = el('div', 'usa-sew-row');
      const windBtn = el('button', 'usa-sew-btn usa-bobbin-winder-wind', 'Wind') as HTMLButtonElement;
      const emptyBtn = el('button', 'usa-sew-btn usa-bobbin-winder-empty', 'Empty') as HTMLButtonElement;
      for (const b of [windBtn, emptyBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      windBtn.setAttribute('aria-label', 'Wind: hold to wind thread');
      row.append(windBtn, emptyBtn);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(bobbin, row, read, status);
      this.append(root);

      const fill = fieldFollow(this, (x) => thread.style.setProperty('--f', String(Math.round(x * 1000) / 1000)), m / cap);
      const full = () => m >= cap;
      const draw = () => {
        bobbin.setAttribute('aria-label', label);
        bobbin.setAttribute('aria-valuemin', '0');
        bobbin.setAttribute('aria-valuemax', String(cap));
        bobbin.setAttribute('aria-valuenow', String(m));
        bobbin.setAttribute('aria-valuetext', `${m} of ${cap} m${full() ? ', full' : ''}`);
        // full: aria-disabled, not disabled, so a held Space does not land on the next button
        windBtn.toggleAttribute('aria-disabled', full() && !disabled);
        if (full() && !disabled) windBtn.setAttribute('aria-disabled', 'true');
        emptyBtn.disabled = disabled || m === 0;
        read.textContent = full() ? `Full · ${cap} m of ${weight} wt` : `${m} m of about ${cap} m (${weight} wt)`;
        root.toggleAttribute('data-full', full());
      };
      const wind = (ms: number): number => {
        if (disabled || full()) return m;
        m = windAfter(m, ms, rate, cap);
        fill.to(m / cap);
        draw();
        this.emit('input', { metres: m });
        if (full()) {
          tick(this, [8, 30, 8]);
          status.textContent = `${label}: full, ${cap} m`;
          this.emit('full', { metres: m });
        }
        return m;
      };
      const empty = () => {
        if (disabled || m === 0) return;
        m = 0;
        fill.to(0);
        draw();
        status.textContent = `${label}: empty`;
        this.emit('empty', {});
      };
      this._api = { v: () => m, wind, empty };
      draw();

      fieldPress(this, '.usa-sew-btn');
      fieldHold(this, windBtn, () => wind(100), 100, 100);
      this.listen(emptyBtn, 'click', () => {
        empty();
        windBtn.focus();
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
