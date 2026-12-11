import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { loopDelay } from './line-loops-18';
import css from './jelly-switch-18.css?raw';

/**
 * A jelly switch (18.0, after 观默 @guanmo_ai, 2026-12-08): the knob is a soft, glossy blob. When it travels it
 * stretches along the track, lands with a squash and settles in a few wobbles; the track fills with colour behind it.
 * At rest the knob breathes on the page's 5.5 s clock. A real switch: Enter and Space flip it, it reports `aria-checked`.
 * Under reduced motion it jumps with no stretch or wobble.
 *
 * Attributes: `checked`, `disabled`, `label` (accessible name, also shown beside it), `haptics`.
 * Events: `usa:change` ({ checked }) when the user flips it.
 * Properties: `checked`.
 */
export interface UsaJellySwitchElement extends UsaElement {
  checked: boolean;
}

export function defineJellySwitch(tag = 'usa-jelly-switch'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class JellySwitch extends Base {
    static get observedAttributes(): string[] {
      return ['checked', 'disabled', 'label', 'haptics'];
    }
    get checked(): boolean {
      return this.flag('checked');
    }
    set checked(v: boolean) {
      this.toggleAttribute('checked', !!v);
    }
    private _btn: HTMLButtonElement | null = null;
    changed(name: string): void {
      if (name === 'checked' && this._btn) return this.paint(true);
      super.changed(name);
    }
    private paint(move: boolean): void {
      const b = this._btn;
      if (!b) return;
      const on = this.checked;
      b.setAttribute('aria-checked', String(on));
      b.toggleAttribute('data-on', on);
      if (move && !this.reduced) {
        b.removeAttribute('data-wobble');
        void b.offsetWidth;
        b.setAttribute('data-wobble', on ? 'right' : 'left');
      }
    }
    mount(): void {
      const root = make('span', 'usa-js');
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      const b = make('button', 'usa-js-btn') as HTMLButtonElement;
      b.type = 'button';
      b.setAttribute('role', 'switch');
      b.disabled = this.flag('disabled');
      const label = this.str('label', '');
      b.setAttribute('aria-label', label || 'Toggle');
      const track = make('span', 'usa-js-track');
      track.append(make('span', 'usa-js-fill'), make('span', 'usa-js-knob'));
      b.append(track);
      root.append(b);
      if (label) {
        const l = make('span', 'usa-js-label', label);
        l.setAttribute('aria-hidden', 'true');
        root.append(l);
      }
      this.append(root);
      this._btn = b;
      this.paint(false);
      this.listen(b, 'click', () => {
        this.checked = !this.checked;
        tick(this, 10);
        this.emit('change', { checked: this.checked });
      });
      this.listen(b, 'animationend', () => b.removeAttribute('data-wobble'));
      this.onCleanup(() => {
        this._btn = null;
        root.remove();
      });
    }
  }, { id: 'jelly-switch-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
