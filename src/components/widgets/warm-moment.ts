import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { loopDelay } from './line-loops-18';
import css from './warm-moment-18.css?raw';

/**
 * Warm light (18.0, after 观默 @guanmo_ai, 2026-12-09): eight small cells, each a thing that gives off warm light — a
 * desk lamp, a candle, a sunrise, a kettle, a window at night, fireflies, a bulb, a fire. Each glows and breathes on the
 * page's 5.5 s clock; press one and its light goes out with a soft fade (press again to light it). A real toggle button.
 * Under reduced motion the glow holds still.
 *
 * Attributes: `name` (one of `WARM_MOMENTS`, lamp), `off`, `label`, `size` (px, 150), `haptics`.
 * Events: `usa:change` ({ name, on }) when it is pressed.
 * Properties: `on`.
 */
export interface UsaWarmMomentElement extends UsaElement {
  on: boolean;
}

const ART: Record<string, [string, string, string]> = {
  // [label, drawing (line art), glow centre "x y r" in a 64 box]
  lamp: ['Desk lamp', '<path d="M22 52h20M32 52V36l10-12"/><path d="M36 18l14 10-8 6-12-10z"/><circle class="lit" cx="40" cy="36" r="3"/>', '42 40 24'],
  candle: ['Candle', '<rect x="26" y="32" width="12" height="20" rx="2"/><path d="M32 32v-4"/><path class="lit flame" d="M32 27c-4-4-2-9 0-12 2 3 4 8 0 12z"/>', '32 22 20'],
  sunrise: ['Sunrise', '<path d="M8 46h48M14 52h36"/><path class="lit sun" d="M20 46a12 12 0 0 1 24 0"/><path d="M32 26v-4M20 30l-3-3M44 30l3-3"/>', '32 44 26'],
  kettle: ['Kettle', '<path d="M18 50h28l-2-18H20z"/><path d="M46 36c6 0 6 10 0 10M20 32c2-6 22-6 24 0"/><path class="lit steam" d="M28 20c-2-3 2-5 0-8M36 20c-2-3 2-5 0-8"/>', '32 40 22'],
  window: ['Window', '<rect x="16" y="14" width="32" height="38" rx="2"/><path d="M32 14v38M16 33h32"/><rect class="lit pane" x="18" y="16" width="12" height="15"/><rect class="lit pane" x="34" y="35" width="12" height="15"/>', '32 33 26'],
  firefly: ['Fireflies', '<path d="M10 54c10-6 16-2 22-10s14-8 22-4"/><circle class="lit fly" cx="20" cy="26" r="2.4"/><circle class="lit fly f2" cx="40" cy="18" r="2"/><circle class="lit fly f3" cx="46" cy="34" r="2.2"/>', '34 28 26'],
  bulb: ['Bulb', '<path d="M26 44c0-6-6-9-6-17a12 12 0 0 1 24 0c0 8-6 11-6 17z"/><path d="M27 48h10M28 52h8"/><path class="lit fil" d="M29 36l3-6 3 6"/>', '32 28 22'],
  fire: ['Fire', '<path d="M16 52h32M20 48l24-6M20 42l24 6"/><path class="lit flame" d="M32 42c-9-4-8-14-2-20 0 6 4 6 4 2 6 5 7 14-2 18z"/>', '32 36 24'],
};

export const WARM_MOMENTS: readonly string[] = /*#__PURE__*/ Object.freeze(Object.keys(ART));

export function warmName(v: unknown): string {
  const s = String(v ?? '').trim().toLowerCase();
  return s in ART ? s : s === 'fireflies' ? 'firefly' : s === 'fireplace' ? 'fire' : 'lamp';
}

export function defineWarmMoment(tag = 'usa-warm-moment'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class WarmMoment extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'off', 'label', 'size', 'haptics'];
    }
    get on(): boolean {
      return !this.flag('off');
    }
    set on(v: boolean) {
      this.toggleAttribute('off', !v);
    }
    private _b: HTMLButtonElement | null = null;
    changed(name: string): void {
      if (name === 'off' && this._b) {
        this._b.setAttribute('aria-pressed', String(this.on));
        return void this._b.toggleAttribute('data-off', !this.on);
      }
      super.changed(name);
    }
    mount(): void {
      const name = warmName(this.getAttribute('name'));
      const [title, art, glow] = ART[name];
      const [gx, gy, gr] = glow.split(' ');
      const label = this.str('label', title);
      const b = make('button', 'usa-wm') as HTMLButtonElement;
      b.type = 'button';
      b.dataset.name = name;
      b.style.setProperty('--wm-size', `${Math.max(80, Math.min(360, this.num('size', 150)))}px`);
      b.style.setProperty('--gx', `${(Number(gx) / 64) * 100}%`);
      b.style.setProperty('--gy', `${(Number(gy) / 64) * 100}%`);
      b.style.setProperty('--gr', `${(Number(gr) / 64) * 100}%`);
      b.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      if (this.reduced) b.toggleAttribute('data-still', true);
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', String(this.on));
      b.toggleAttribute('data-off', !this.on);
      b.innerHTML = `<span class="usa-wm-glow" aria-hidden="true"></span><svg viewBox="0 0 64 64" aria-hidden="true">${art}</svg>`;
      const cap = make('span', 'usa-wm-cap', label);
      cap.setAttribute('aria-hidden', 'true');
      b.append(cap);
      this.append(b);
      this._b = b;
      this.listen(b, 'click', () => {
        this.on = !this.on;
        tick(this, 8);
        this.emit('change', { name, on: this.on });
      });
      this.onCleanup(() => {
        this._b = null;
        b.remove();
      });
    }
  }, { id: 'warm-moment-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
