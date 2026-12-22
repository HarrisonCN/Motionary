import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseDay, addDays, postmarkText, isoDay, el, liveNote, fieldPress, fieldFollow } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A postmark canceller. Set the date on the daily wheel (arrow keys a day, Page Up / Down a week, or `value`), then press
 * Cancel and the ring with the town and the date inks onto the stamp; the count goes up. The ink comes up on
 * `spring.alive` and then stands still. Under reduced motion it is simply there.
 *
 * Attributes: `value` (`YYYY-MM-DD`, 2026-12-22), `town` (MOTIONARY), `label` (Postmark), `disabled`, `haptics`. Events:
 * `usa:change` ({ value }) when the date changes, `usa:stamp` ({ value, text, count }) for each cancel. Properties:
 * `value`, `count`; method `stamp()`.
 */
export interface UsaPostmarkElement extends UsaElement {
  value: string;
  readonly count: number;
  stamp(): void;
}

export function definePostmark(tag = 'usa-postmark'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Postmark extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'town', 'label', 'disabled', 'haptics'];
    }
    private _api: { t: () => number; n: () => number; set: (t: number, why: boolean) => void; stamp: () => void } | null = null;
    get value(): string {
      return isoDay(this._api?.t() ?? parseDay(this.str('value', '')));
    }
    set value(s: string) {
      if (this._api) this._api.set(parseDay(s, this._api.t()), false);
      else this.setAttribute('value', String(s));
    }
    get count(): number {
      return this._api?.n() ?? 0;
    }
    stamp(): void {
      this._api?.stamp();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Postmark');
      const town = this.str('town', 'MOTIONARY').toUpperCase().slice(0, 16);
      let t = parseDay(this.str('value', ''));
      let count = 0;
      const root = el('div', 'usa-post usa-postmark');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const card = el('div', 'usa-post-card usa-postmark-card');
      card.setAttribute('role', 'img');
      const stampBox = el('span', 'usa-postmark-stamp');
      const ring = el('span', 'usa-postmark-ring');
      const lines = el('span', 'usa-postmark-lines');
      lines.append(el('span', '', 'A. Reader'), el('br'), el('span', '', '1 Letter Lane'));
      card.append(stampBox, ring, lines);
      const dateRow = el('div', 'usa-postmark-date');
      const wheel = el('span', 'usa-postmark-wheel');
      wheel.tabIndex = disabled ? -1 : 0;
      wheel.setAttribute('role', 'spinbutton');
      wheel.setAttribute('aria-label', `${label} date`);
      if (disabled) wheel.setAttribute('aria-disabled', 'true');
      const cancel = el('button', 'usa-post-btn usa-postmark-cancel', 'Cancel') as HTMLButtonElement;
      cancel.type = 'button';
      cancel.disabled = disabled;
      cancel.setAttribute('aria-label', 'Cancel the stamp with this date');
      dateRow.append(wheel, cancel);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(card, dateRow, read, status);
      this.append(root);

      const ink = fieldFollow(this, (x) => ring.style.setProperty('--o', String(Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000)), 0);
      let inked = '';
      const draw = () => {
        const txt = postmarkText(t);
        wheel.textContent = txt;
        wheel.setAttribute('aria-valuetext', txt);
        wheel.setAttribute('aria-valuenow', String(Math.round(t / 86400000)));
        card.setAttribute('aria-label', inked ? `Envelope, cancelled ${inked}` : 'Envelope, not yet cancelled');
        read.textContent = count ? `${count} cancelled · last ${inked}` : 'Not cancelled yet';
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        if (n === t) return;
        t = n;
        draw();
        if (why) {
          tick(this, 4);
          this.emit('change', { value: isoDay(t) });
        }
      };
      const stamp = () => {
        if (disabled) return;
        count++;
        inked = postmarkText(t);
        ring.replaceChildren(el('span', '', town), el('br'), el('span', '', inked));
        ink.set(0);
        ink.to(1);
        draw();
        tick(this, [8, 30, 8]);
        status.textContent = `Cancelled ${inked}`;
        this.emit('stamp', { value: isoDay(t), text: `${town} ${inked}`, count });
      };
      this._api = { t: () => t, n: () => count, set, stamp };
      draw();

      fieldPress(this, '.usa-post-btn');
      this.listen(wheel, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 7 : e.key === 'PageDown' ? -7 : 0;
        if (!d) return;
        e.preventDefault();
        set(addDays(t, d), true);
      });
      this.listen(cancel, 'click', stamp);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
