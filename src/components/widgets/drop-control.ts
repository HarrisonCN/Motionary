import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { machineTone } from './machine-audio-32';
import { loopDelay } from './line-loops-18';
import css from './drop-control-18.css?raw';

/**
 * One Drop (18.0, after 观默 @guanmo_ai, 2026-12-09): a round glass with water in it. Press it and one drop falls from
 * the top, lands with a splash and a ring, and the water rises one step; the surface keeps a slow wave on the page's
 * 5.5 s breath. Full, the next press drains it back to empty. A real button with its count in its name.
 * Under reduced motion the level changes with no drop or splash.
 *
 * Attributes: `value` (0), `max` (8), `label` (Water), `unit` (glasses), `sound`, `haptics`.
 * Events: `usa:change` ({ value, max }) after each press.
 * Properties: `value`.
 */
export interface UsaDropControlElement extends UsaElement {
  value: number;
}

export function defineDropControl(tag = 'usa-drop-control'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DropControl extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'unit', 'sound', 'haptics'];
    }
    get value(): number {
      return Math.max(0, Math.min(this.max, Math.round(this.num('value', 0))));
    }
    set value(v: number) {
      this.setAttribute('value', String(v));
    }
    private get max(): number {
      return Math.max(1, Math.round(this.num('max', 8)));
    }
    private _paint: (() => void) | null = null;
    changed(name: string): void {
      if (name === 'value' && this._paint) return this._paint();
      super.changed(name);
    }
    mount(): void {
      const root = make('div', 'usa-dc');
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      const b = make('button', 'usa-dc-btn') as HTMLButtonElement;
      b.type = 'button';
      const glass = make('span', 'usa-dc-glass');
      glass.setAttribute('aria-hidden', 'true');
      const water = make('span', 'usa-dc-water');
      water.append(make('span', 'usa-dc-wave'), make('span', 'usa-dc-wave usa-dc-wave2'));
      glass.append(water, make('span', 'usa-dc-drop'), make('span', 'usa-dc-ring'), make('span', 'usa-dc-splash'), make('span', 'usa-dc-gloss'));
      const label = this.str('label', 'Water');
      const unit = this.str('unit', 'glasses');
      const text = make('span', 'usa-dc-text');
      const count = make('b', '');
      text.append(make('span', '', label), count);
      text.setAttribute('aria-hidden', 'true');
      b.append(glass, text);
      root.append(b);
      this.append(root);
      const paint = () => {
        const v = this.value;
        const max = this.max;
        root.style.setProperty('--lvl', (v / max).toFixed(3));
        count.textContent = `${v} / ${max}`;
        b.setAttribute('aria-label', `${label}: ${v} of ${max} ${unit}. Add one drop`);
      };
      this._paint = paint;
      paint();
      this.listen(b, 'click', () => {
        const full = this.value >= this.max;
        if (!this.reduced) {
          root.removeAttribute('data-drop');
          root.removeAttribute('data-drain');
          void root.offsetWidth;
          root.setAttribute(full ? 'data-drain' : 'data-drop', '');
        }
        this.value = full ? 0 : this.value + 1;
        tick(this, full ? [10, 40, 10] : 8);
        if (this.flag('sound')) machineTone(full ? 330 : 880 + this.value * 40, full ? 0.4 : 0.18, 'sine', 0.08);
        this.emit('change', { value: this.value, max: this.max });
      });
      this.listen(root, 'animationend', (e: AnimationEvent) => {
        if (e.animationName === 'usa-dc-ring') root.removeAttribute('data-drop');
        if (e.animationName === 'usa-dc-drain') root.removeAttribute('data-drain');
      });
      this.onCleanup(() => {
        this._paint = null;
        root.remove();
      });
    }
  }, { id: 'drop-control-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
