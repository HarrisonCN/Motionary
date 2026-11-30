import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { petalPose } from './moments-kit-22';
import css from './moments-kit-22.css?raw';

/**
 * A toggle shaped like a flower bud: turned on, its petals unfold one after another round the centre, take on their
 * colour and settle with a little bounce; turned off, they fold back into a green bud. A real switch (`role="switch"`
 * on a native button). Under reduced motion the flower opens and closes at once.
 *
 * Attributes: `checked`, `petals` (5–8; 6), `label` (accessible name, shown beside it unless `hide-label`),
 * `hide-label`, `disabled`, `feel`, `haptics`. Petal colour: `--usa-bloom-color`; size: `--usa-bloom-size`.
 * Events: `usa:change` ({ checked }).
 */
export interface UsaBloomToggleElement extends UsaElement {
  checked: boolean;
}

export function defineBloomToggle(tag = 'usa-bloom-toggle'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BloomToggle extends Base {
    static get observedAttributes(): string[] {
      return ['checked', 'petals', 'label', 'hide-label', 'disabled', 'feel', 'haptics'];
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
      const n = Math.round(Math.min(8, Math.max(5, this.num('petals', 6))));
      const label = this.str('label', 'Toggle');
      const btn = make('button', 'usa-umk usa-bloom-wrap') as HTMLButtonElement;
      btn.type = 'button';
      btn.setAttribute('role', 'switch');
      btn.disabled = this.flag('disabled');
      const flower = make('span', 'usa-bloom');
      flower.setAttribute('aria-hidden', 'true');
      const petals = Array.from({ length: n }, () => make('span', 'usa-bloom-petal'));
      const bud = make('span', 'usa-bloom-bud');
      flower.append(...petals, bud);
      btn.append(flower);
      if (this.flag('hide-label')) btn.setAttribute('aria-label', label);
      else btn.append(make('span', 'usa-bloom-text', label));
      this.append(btn);

      const draw = (open: number) => {
        petals.forEach((p, i) => {
          const pose = petalPose(i, n, open);
          p.style.setProperty('--a', `${pose.angle}deg`);
          p.style.setProperty('--o', String(Math.min(1, pose.open)));
          p.style.setProperty('--s', String(pose.scale));
        });
        flower.style.setProperty('--bud', String(Math.round((1 + Math.max(0, open) * 0.15) * 100) / 100));
      };
      const group = hostSprings(this, { open: this._checked ? 1 : 0 }, (v) => draw(v.open));
      const paint = () => btn.setAttribute('aria-checked', String(this._checked));
      const set = (on: boolean, user: boolean) => {
        if (on === this._checked) return;
        this._checked = on;
        paint();
        if (this.reduced) group.jump({ open: on ? 1 : 0 });
        else group.set({ open: on ? 1 : 0 }, { spring: on ? 'pop' : 'settle' });
        if (user) tick(this, on ? [6, 30, 8] : 8);
        this.emit('change', { checked: on });
      };
      this._set = set;
      paint();
      group.jump({ open: this._checked ? 1 : 0 });
      this.listen(btn, 'click', () => set(!this._checked, true));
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
