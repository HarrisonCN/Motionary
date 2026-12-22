import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { isSlit, el, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A letter opener. Run the blade along the top of the envelope (drag it, or the arrow keys 5 % a step, Page Up / Down
 * 25 %, End all the way); once the slit reaches the far end the letter rises out on `spring.alive` and stands still. New
 * letter puts a fresh envelope down. Under reduced motion the letter is simply out.
 *
 * Attributes: `value` (how far the blade is, 0–100), `label` (Letter opener), `disabled`, `haptics`. Events:
 * `usa:input` ({ value }) as the blade moves, `usa:open` when the envelope is slit, `usa:reset`. Properties: `value`,
 * `open`; method `reset()`.
 */
export interface UsaLetterOpenerElement extends UsaElement {
  value: number;
  readonly open: boolean;
  reset(): void;
}

export function defineLetterOpener(tag = 'usa-letter-opener'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class LetterOpener extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void; open: () => boolean; reset: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? fclamp(this.num('value', 0), 0, 100);
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get open(): boolean {
      return this._api?.open() ?? false;
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Letter opener');
      let v = Math.round(fclamp(this.num('value', 0), 0, 100));
      let open = isSlit(v / 100);
      const root = el('div', 'usa-post usa-letter-opener');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const env = el('div', 'usa-letter-opener-env');
      const letter = el('span', 'usa-letter-opener-letter');
      const slit = el('span', 'usa-letter-opener-slit');
      const blade = el('span', 'usa-letter-opener-blade');
      blade.tabIndex = disabled ? -1 : 0;
      if (disabled) blade.setAttribute('aria-disabled', 'true');
      letter.setAttribute('aria-hidden', 'true');
      slit.setAttribute('aria-hidden', 'true');
      env.append(letter, slit, blade);
      const row = el('div', 'usa-post-row');
      const resetBtn = el('button', 'usa-post-btn usa-letter-opener-reset', 'New letter') as HTMLButtonElement;
      resetBtn.type = 'button';
      resetBtn.disabled = disabled;
      row.append(resetBtn);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(env, row, read, status);
      this.append(root);

      const rise = fieldFollow(this, (x) => letter.style.setProperty('--y', `${Math.round((80 - 66 * x) * 10) / 10}px`), open ? 1 : 0);
      const draw = () => {
        env.style.setProperty('--p', String(v / 100));
        ariaSlider(blade, label, v, 0, 100, open ? 'Slit open' : `${v}% along`);
        read.textContent = open ? 'Opened' : v ? `${v}% slit` : 'Sealed envelope';
        resetBtn.disabled = disabled || (!v && !open);
        root.toggleAttribute('data-open', open);
      };
      const set = (n: number, why: boolean) => {
        if ((disabled || open) && why) return;
        // the blade only cuts forwards: going back leaves the slit as it is
        const nv = why ? Math.max(v, Math.round(fclamp(n, 0, 100))) : Math.round(fclamp(n, 0, 100));
        if (nv === v) return;
        v = nv;
        draw();
        if (why) this.emit('input', { value: v });
        if (!open && isSlit(v / 100)) {
          open = true;
          rise.to(1);
          draw();
          tick(this, [8, 30, 12]);
          status.textContent = 'Envelope open';
          this.emit('open', {});
        }
      };
      const reset = () => {
        if (disabled) return;
        v = 0;
        open = false;
        rise.set(0);
        draw();
        status.textContent = 'New letter';
        this.emit('reset', {});
      };
      this._api = { v: () => v, set, open: () => open, reset };
      draw();

      fieldPress(this, '.usa-post-btn');
      fieldDrag(this, env, (x, _y, phase, r) => {
        if (phase === 'end') return;
        set(((x - 8) / Math.max(1, r.width - 16)) * 100, true);
      }, () => !disabled && !open);
      this.listen(blade, 'keydown', (e: KeyboardEvent) => {
        if (disabled || open) return;
        const n = sliderKey(v, e.key, 0, 100, 5, 25);
        if (n === null) return;
        e.preventDefault();
        set(n, true);
      });
      this.listen(resetBtn, 'click', () => {
        reset();
        blade.focus();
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
