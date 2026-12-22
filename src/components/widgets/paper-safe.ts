import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { sheetsOf, sheetWord, el, liveNote, fieldPress, fieldFollow } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A paper safe: the light-tight box photographic paper is kept in. Open the drawer (a disclosure button) and it slides
 * out on `spring.alive`; Take a sheet only works while it is open, and the count goes down until the box is empty.
 * Close it again before the light goes on. The drawer stands still once it is out or in; under reduced motion it is
 * simply open or shut.
 *
 * Attributes: `value` (sheets, 25), `open`, `label` (Paper safe), `disabled`, `haptics`. Events: `usa:open`,
 * `usa:close`, `usa:take` ({ left }), `usa:empty`. Properties: `value`, `open`; methods `toggle()`, `take()`.
 */
export interface UsaPaperSafeElement extends UsaElement {
  readonly value: number;
  readonly open: boolean;
  toggle(): void;
  take(): boolean;
}

export function definePaperSafe(tag = 'usa-paper-safe'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PaperSafe extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'open', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; o: () => boolean; toggle: () => void; take: () => boolean } | null = null;
    get value(): number {
      return this._api?.v() ?? sheetsOf(this.num('value', 25));
    }
    get open(): boolean {
      return this._api?.o() ?? this.flag('open');
    }
    toggle(): void {
      this._api?.toggle();
    }
    take(): boolean {
      return this._api?.take() ?? false;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Paper safe');
      let n = sheetsOf(this.num('value', 25));
      let open = this.flag('open');
      const root = el('div', 'usa-dark usa-paper-safe');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const box = el('div', 'usa-paper-safe-box');
      const drawer = el('button', 'usa-paper-safe-drawer') as HTMLButtonElement;
      drawer.type = 'button';
      drawer.disabled = disabled;
      box.append(drawer);
      const count = el('span', 'usa-paper-safe-count');
      count.setAttribute('aria-hidden', 'true');
      const row = el('div', 'usa-dark-row');
      const takeBtn = el('button', 'usa-dark-btn usa-paper-safe-take', 'Take a sheet') as HTMLButtonElement;
      takeBtn.type = 'button';
      takeBtn.disabled = disabled;
      row.append(takeBtn);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(box, count, row, read, status);
      this.append(root);

      const slide = fieldFollow(this, (x) => box.style.setProperty('--o', String(Math.round(x * 1000) / 1000)), open ? 1 : 0);
      const draw = () => {
        drawer.setAttribute('aria-expanded', String(open));
        drawer.setAttribute('aria-label', `${label}: ${open ? 'close the drawer' : 'open the drawer'}, ${sheetWord(n)}`);
        drawer.textContent = open ? 'Close' : 'Open';
        box.style.setProperty('--n', String(Math.min(4, Math.ceil(n / 10))));
        count.textContent = String(n);
        const can = open && n > 0;
        takeBtn.toggleAttribute('aria-disabled', !can && !disabled);
        if (!can && !disabled) takeBtn.setAttribute('aria-disabled', 'true');
        read.textContent = n === 0 ? 'Empty' : open ? `Open · ${sheetWord(n)}` : `Closed · ${sheetWord(n)}`;
        root.toggleAttribute('data-open', open);
      };
      const toggle = () => {
        if (disabled) return;
        open = !open;
        slide.to(open ? 1 : 0);
        draw();
        tick(this, 6);
        status.textContent = `${label} ${open ? 'open' : 'closed'}`;
        if (open) this.emit('open', {});
        else this.emit('close', {});
      };
      const take = (): boolean => {
        if (disabled || !open || n <= 0) return false;
        n--;
        draw();
        tick(this, 6);
        status.textContent = n ? `${sheetWord(n)} left` : `${label}: empty`;
        this.emit('take', { left: n });
        if (!n) this.emit('empty', {});
        return true;
      };
      this._api = { v: () => n, o: () => open, toggle, take };
      draw();

      fieldPress(this, '.usa-paper-safe-drawer, .usa-dark-btn');
      this.listen(drawer, 'click', toggle);
      this.listen(takeBtn, 'click', take);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
