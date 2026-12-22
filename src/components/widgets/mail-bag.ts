import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { bagFill, kgText, el, liveNote, fieldPress, fieldFollow, fieldHold } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A mail bag on the sorting floor. Add letter drops one in (hold it to keep adding), the contents rise on
 * `spring.alive` and stand still, and the weight shows underneath; when the bag reaches its limit it says Full and takes
 * no more. Empty tips it out.
 *
 * Attributes: `value` (letters in it, 0), `weight` (grams per letter, 50), `max` (kilograms the bag takes, 5), `label`
 * (Mail bag), `disabled`, `haptics`. Events: `usa:change` ({ value, kg }), `usa:full`, `usa:empty` ({ was }).
 * Properties: `value`, `full`; methods `add(n)`, `empty()`.
 */
export interface UsaMailBagElement extends UsaElement {
  value: number;
  readonly full: boolean;
  add(n?: number): number;
  empty(): void;
}

export function defineMailBag(tag = 'usa-mail-bag'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MailBag extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'weight', 'max', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number) => void; add: (n: number) => number; empty: () => void; full: () => boolean } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 0)));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    get full(): boolean {
      return this._api?.full() ?? false;
    }
    add(n = 1): number {
      return this._api?.add(n) ?? 0;
    }
    empty(): void {
      this._api?.empty();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Mail bag');
      const g = Math.max(1, this.num('weight', 50));
      const maxKg = Math.max(0.1, this.num('max', 5));
      const cap = Math.max(1, Math.floor((maxKg * 1000) / g));
      let n = Math.max(0, Math.min(cap, Math.round(this.num('value', 0))));
      const root = el('div', 'usa-post usa-mail-bag');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const bag = el('div', 'usa-mail-bag-bag');
      bag.setAttribute('role', 'meter');
      bag.setAttribute('aria-label', label);
      bag.setAttribute('aria-valuemin', '0');
      bag.setAttribute('aria-valuemax', String(cap));
      const fill = el('span', 'usa-mail-bag-fill');
      fill.setAttribute('aria-hidden', 'true');
      bag.append(fill);
      const row = el('div', 'usa-post-row');
      const addBtn = el('button', 'usa-post-btn usa-mail-bag-add', 'Add letter') as HTMLButtonElement;
      const emptyBtn = el('button', 'usa-post-btn usa-mail-bag-empty', 'Empty') as HTMLButtonElement;
      for (const b of [addBtn, emptyBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      addBtn.setAttribute('aria-label', 'Add a letter, hold for more');
      row.append(addBtn, emptyBtn);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(bag, row, read, status);
      this.append(root);

      const level = fieldFollow(this, (x) => fill.style.setProperty('--f', String(Math.round(Math.max(0, Math.min(1.03, x)) * 1000) / 1000)), bagFill(n, g, maxKg));
      const draw = () => {
        bag.setAttribute('aria-valuenow', String(n));
        bag.setAttribute('aria-valuetext', `${n} letters, ${kgText(n, g)}${n >= cap ? ', full' : ''}`);
        read.textContent = `${n} letters · ${kgText(n, g)}${n >= cap ? ' · Full' : ''}`;
        // full, not disabled: a held Space would otherwise land on Empty when it comes up
        addBtn.toggleAttribute('aria-disabled', !disabled && n >= cap);
        if (!disabled && n >= cap) addBtn.setAttribute('aria-disabled', 'true');
        emptyBtn.disabled = disabled || !n;
        root.toggleAttribute('data-full', n >= cap);
      };
      const add = (k: number): number => {
        if (disabled || n >= cap) return 0;
        const was = n;
        n = Math.min(cap, n + Math.max(1, Math.round(k)));
        level.to(bagFill(n, g, maxKg));
        draw();
        tick(this, 3);
        this.emit('change', { value: n, kg: Math.round((n * g) / 100) / 10 });
        if (n >= cap) {
          tick(this, [10, 40, 10]);
          status.textContent = `${label} full`;
          this.emit('full', {});
        }
        return n - was;
      };
      const empty = () => {
        if (disabled || !n) return;
        const was = n;
        n = 0;
        level.to(0);
        draw();
        if (document.activeElement === emptyBtn) addBtn.focus();
        status.textContent = `Emptied ${was} letters`;
        this.emit('empty', { was });
        this.emit('change', { value: 0, kg: 0 });
      };
      const set = (k: number) => {
        n = Math.max(0, Math.min(cap, Math.round(k)));
        level.to(bagFill(n, g, maxKg));
        draw();
      };
      this._api = { v: () => n, set, add, empty, full: () => n >= cap };
      draw();

      fieldPress(this, '.usa-post-btn');
      fieldHold(this, addBtn, () => add(1), 380, 140);
      this.listen(addBtn, 'pointerup', () => (status.textContent = `${n} letters`));
      this.listen(emptyBtn, 'click', empty);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
