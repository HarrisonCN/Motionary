import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { el, liveNote, fieldPress, fieldFollow } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * A letterbox in a front door. Post a letter (the flap button, Space or Enter, or `post()`): the flap swings in on
 * `spring.alive`, overshoots a little, falls back shut and stands still, and the count of letters behind the door goes
 * up. Under reduced motion the flap does not swing; the count still changes.
 *
 * Attributes: `value` (letters already through, 0), `label` (Letterbox), `disabled`, `haptics`. Events: `usa:post`
 * ({ value }). Properties: `value`; method `post()`.
 */
export interface UsaMailSlotElement extends UsaElement {
  value: number;
  post(): void;
}

export function defineMailSlot(tag = 'usa-mail-slot'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MailSlot extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number) => void; post: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 0)));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    post(): void {
      this._api?.post();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Letterbox');
      let n = Math.max(0, Math.round(this.num('value', 0)));
      let shut = 0;
      const root = el('div', 'usa-post usa-mail-slot');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const door = el('div', 'usa-mail-slot-door');
      const frame = el('button', 'usa-mail-slot-frame') as HTMLButtonElement;
      frame.type = 'button';
      frame.disabled = disabled;
      const flap = el('span', 'usa-mail-slot-flap', 'LETTERS');
      flap.setAttribute('aria-hidden', 'true');
      frame.append(flap);
      door.append(frame);
      const count = el('span', 'usa-mail-slot-count');
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(door, count, read, status);
      this.append(root);

      const swing = fieldFollow(this, (x) => flap.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), 0);
      const draw = () => {
        frame.setAttribute('aria-label', `${label}: post a letter, ${n} through`);
        count.textContent = String(n);
        read.textContent = n === 1 ? 'letter through' : 'letters through';
      };
      const post = () => {
        if (disabled) return;
        n++;
        draw();
        clearTimeout(shut);
        if (!this.reduced) {
          // the flap swings in as the letter goes through, then falls back shut
          swing.to(-62);
          shut = window.setTimeout(() => swing.to(0), 260);
        }
        tick(this, [6, 20, 10]);
        status.textContent = `${n} through`;
        this.emit('post', { value: n });
      };
      const set = (k: number) => {
        n = Math.max(0, Math.round(k));
        draw();
      };
      this._api = { v: () => n, set, post };
      draw();

      fieldPress(this, '.usa-mail-slot-frame');
      this.listen(frame, 'click', post);
      this.onCleanup(() => {
        clearTimeout(shut);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
