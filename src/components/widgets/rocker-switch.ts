import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import css from './moments-kit-22.css?raw';

/**
 * A rocker switch like the power switch on a power strip: a paddle that tips about its middle, the pressed half
 * sinking in and the other rising, with a small light that comes on with it. A press anywhere on it flips it; a
 * press on the half that is already down gives it a little nudge. A real switch (`role="switch"` on a native
 * button). Under reduced motion it tips at once.
 *
 * Attributes: `checked`, `on-label` (I), `off-label` (O), `label` (accessible name, shown under it unless
 * `hide-label`), `hide-label`, `disabled`, `feel`, `haptics`. Light colour: `--usa-rocker-on`; size:
 * `--usa-rocker-width`, `--usa-rocker-height`. Events: `usa:change` ({ checked }).
 */
export interface UsaRockerSwitchElement extends UsaElement {
  checked: boolean;
}

export function defineRockerSwitch(tag = 'usa-rocker-switch'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RockerSwitch extends Base {
    static get observedAttributes(): string[] {
      return ['checked', 'on-label', 'off-label', 'label', 'hide-label', 'disabled', 'feel', 'haptics'];
    }
    private _checked = false;
    private _seen?: string | null;
    private _set: ((on: boolean, user: boolean) => void) | null = null;
    get checked(): boolean {
      return this._checked;
    }
    set checked(v: boolean) {
      if (this._set) this._set(!!v, false);
      else this._checked = !!v;
    }
    mount(): void {
      const attr = this.getAttribute('checked');
      if (attr !== this._seen) {
        this._seen = attr;
        this._checked = this.flag('checked');
      }
      const label = this.str('label', 'Power');
      const btn = make('button', 'usa-umk usa-rocker') as HTMLButtonElement;
      btn.type = 'button';
      btn.setAttribute('role', 'switch');
      btn.disabled = this.flag('disabled');
      const led = make('span', 'usa-rocker-led');
      const plate = make('span', 'usa-rocker-plate');
      const paddle = make('span', 'usa-rocker-paddle');
      paddle.append(make('span', '', this.str('on-label', 'I')), make('span', '', this.str('off-label', 'O')));
      plate.append(paddle);
      led.setAttribute('aria-hidden', 'true');
      plate.setAttribute('aria-hidden', 'true');
      btn.append(led, plate);
      if (this.flag('hide-label')) btn.setAttribute('aria-label', label);
      else btn.append(make('span', 'usa-rocker-text', label));
      this.append(btn);

      // t: -1 the "off" half pressed in … 1 the "on" half pressed in
      const group = hostSprings(this, { t: this._checked ? 1 : -1 }, (v) => {
        paddle.style.setProperty('--t', String(Math.round(Math.max(-1.3, Math.min(1.3, v.t)) * 1000) / 1000));
      });
      const paint = () => btn.setAttribute('aria-checked', String(this._checked));
      const set = (on: boolean, user: boolean) => {
        if (on === this._checked) return;
        this._checked = on;
        paint();
        if (this.reduced) group.jump({ t: on ? 1 : -1 });
        else group.set({ t: on ? 1 : -1 }, { spring: 'snappy' });
        if (user) tick(this, 12);
        this.emit('change', { checked: on });
      };
      this._set = set;
      paint();
      group.jump({ t: this._checked ? 1 : -1 });
      this.listen(btn, 'click', (e: MouseEvent) => {
        // a press on the half that is already down only nudges it (keyboard and assistive clicks always flip)
        const r = plate.getBoundingClientRect();
        if (e.detail > 0 && r.height && e.clientY) {
          const top = e.clientY < r.top + r.height / 2;
          if (top === this._checked) {
            if (!this.reduced) group.impulse({ t: this._checked ? 6 : -6 });
            return;
          }
        }
        set(!this._checked, true);
      });
      this.onCleanup(() => {
        group.stop();
        btn.remove();
        this._set = null;
      });
    }
  }, { id: 'moments-kit-22', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
