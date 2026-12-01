import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { dominoDelay, dominoRest } from './moments-kit-22';
import css from './moments-kit-22.css?raw';

/**
 * A button with a row of dominoes on it: press it and the first one tips over, knocking down the next, and so on
 * along the row, a little faster each time, until the last one lies flat; each leans on its neighbour at the angle
 * it would really rest at. Press it again and they stand back up, last one first. A toggle button
 * (`aria-pressed`), so it can stand for an action that is done or undone. Under reduced motion the row falls or
 * stands at once.
 *
 * Attributes: `pressed`, `count` (4–16; 8), `label` (the button's text; Push), `done-label` (its text once the row
 * has fallen; the label), `disabled`, `feel`, `haptics`. Sizes and colour: `--usa-domino-height` (36px),
 * `--usa-domino-width`, `--usa-domino-gap` (14px), `--usa-domino-color`.
 * Events: `usa:change` ({ pressed }) on a press, `usa:complete` ({ pressed }) when the row has settled.
 */
export interface UsaDominoRowElement extends UsaElement {
  pressed: boolean;
}

export function defineDominoRow(tag = 'usa-domino-row'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DominoRow extends Base {
    static get observedAttributes(): string[] {
      return ['pressed', 'count', 'label', 'done-label', 'disabled', 'feel', 'haptics'];
    }
    private _pressed = false;
    private _seen?: string | null;
    private _set: ((on: boolean, user: boolean) => void) | null = null;
    get pressed(): boolean {
      return this._pressed;
    }
    set pressed(v: boolean) {
      if (this._set) this._set(!!v, false);
      else this._pressed = !!v;
    }
    mount(): void {
      const attr = this.getAttribute('pressed');
      if (attr !== this._seen) {
        this._seen = attr;
        this._pressed = this.flag('pressed');
      }
      const count = Math.round(Math.min(16, Math.max(4, this.num('count', 8))));
      const label = this.str('label', 'Push');
      const done = this.str('done-label', '') || label;
      const btn = make('button', 'usa-umk usa-domino') as HTMLButtonElement;
      btn.type = 'button';
      btn.disabled = this.flag('disabled');
      const row = make('span', 'usa-domino-row');
      row.setAttribute('aria-hidden', 'true');
      const tiles = Array.from({ length: count }, () => make('i', 'usa-domino-tile'));
      row.append(...tiles);
      const text = make('span', 'usa-domino-label');
      btn.append(row, text);
      this.append(btn);

      const style = typeof getComputedStyle === 'function' ? getComputedStyle(this) : null;
      const px = (name: string, d: number) => {
        const v = parseFloat(style?.getPropertyValue(name) || '');
        return Number.isFinite(v) && v > 0 ? v : d;
      };
      const rest = dominoRest(count, px('--usa-domino-gap', 14), px('--usa-domino-height', 36));
      const init: Record<string, number> = {};
      tiles.forEach((_t, i) => (init[`a${i}`] = this._pressed ? rest[i] : 0));
      let running = false;
      const group = hostSprings(this, init, (v) => {
        tiles.forEach((t, i) => t.style.setProperty('--a', `${Math.round((v[`a${i}`] || 0) * 10) / 10}deg`));
      }, {
        onRest: () => {
          if (!running) return;
          running = false;
          this.emit('complete', { pressed: this._pressed });
        },
      });
      let stopRun: (() => void) | undefined;
      const paint = () => {
        btn.setAttribute('aria-pressed', String(this._pressed));
        text.textContent = this._pressed ? done : label;
      };
      const play = (on: boolean) => {
        stopRun?.();
        stopRun = undefined;
        if (this.reduced) {
          group.jump(Object.fromEntries(tiles.map((_t, i) => [`a${i}`, on ? rest[i] : 0])));
          this.emit('complete', { pressed: on });
          return;
        }
        running = true;
        // falling: the first tile first; standing up: the last first, quicker
        const order = on ? tiles.map((_t, i) => i) : tiles.map((_t, i) => count - 1 - i);
        let t0 = 0;
        let k = 0;
        stopRun = onFrame((t) => {
          if (!t0) t0 = t;
          while (k < order.length && t - t0 >= dominoDelay(k, on ? 90 : 45)) {
            const i = order[k];
            group.set({ [`a${i}`]: on ? rest[i] : 0 }, { spring: on ? 'heavy' : 'snappy' });
            if (on && k === order.length - 1) tick(this, 14);
            k++;
          }
          if (k >= order.length) {
            stopRun?.();
            stopRun = undefined;
          }
        }, this);
      };
      const set = (on: boolean, user: boolean) => {
        if (on === this._pressed) return;
        this._pressed = on;
        paint();
        play(on);
        if (user) tick(this, 8);
        this.emit('change', { pressed: on });
      };
      this._set = set;
      paint();
      group.jump(init);
      this.listen(btn, 'click', () => set(!this._pressed, true));
      this.onCleanup(() => {
        stopRun?.();
        group.stop();
        btn.remove();
        this._set = null;
      });
    }
  }, { id: 'moments-kit-22', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
