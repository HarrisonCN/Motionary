import { defineElement, onFrame, srText, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { coinRotation, coinSide, parseSide, type CoinSide } from './moments-kit-22';
import css from './moments-kit-22.css?raw';

/**
 * A coin you toss: press it and it flies up spinning, comes down, squashes a little as it lands and settles on heads
 * or tails at random, while its shadow shrinks and grows under it. The side it landed on is announced. A button;
 * `toss('heads' | 'tails')` decides the side, for a demo or a test. Under reduced motion it turns to the new side
 * at once.
 *
 * Attributes: `value` (the side showing: heads, tails; heads), `heads` (text on the heads side; H), `tails` (T),
 * `heads-label` (how the side is announced; Heads), `tails-label` (Tails), `label` (accessible name; Toss a coin),
 * `disabled`, `haptics`. Size: `--usa-coin-size` (84px). Events: `usa:flip` ({ value }) when it lands.
 * Methods: `toss(side?)`.
 */
export interface UsaFlipCoinElement extends UsaElement {
  readonly value: CoinSide;
  toss(side?: CoinSide): void;
}

export function defineFlipCoin(tag = 'usa-flip-coin'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FlipCoin extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'heads', 'tails', 'heads-label', 'tails-label', 'label', 'disabled', 'haptics'];
    }
    private _value: CoinSide = 'heads';
    private _seen?: string | null;
    private _toss: ((side?: CoinSide) => void) | null = null;
    get value(): CoinSide {
      return this._value;
    }
    toss(side?: CoinSide): void {
      this._toss?.(side === undefined ? undefined : parseSide(side));
    }
    mount(): void {
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        this._value = parseSide(attr);
      }
      const words: Record<CoinSide, string> = { heads: this.str('heads-label', 'Heads'), tails: this.str('tails-label', 'Tails') };
      const wrap = make('div', 'usa-umk usa-coin-wrap');
      const btn = make('button', 'usa-coin') as HTMLButtonElement;
      btn.type = 'button';
      btn.disabled = this.flag('disabled');
      btn.setAttribute('aria-label', this.str('label', 'Toss a coin'));
      const shadow = make('span', 'usa-coin-shadow');
      const body = make('span', 'usa-coin-body');
      body.append(make('span', 'usa-coin-face usa-coin-heads', this.str('heads', 'H')), make('span', 'usa-coin-face usa-coin-tails', this.str('tails', 'T')));
      shadow.setAttribute('aria-hidden', 'true');
      body.setAttribute('aria-hidden', 'true');
      btn.append(shadow, body);
      const result = make('span', 'usa-coin-result');
      result.setAttribute('aria-hidden', 'true');
      const status = srText('');
      status.setAttribute('role', 'status');
      wrap.append(btn, result, status);
      this.append(wrap);

      let rot = this._value === 'tails' ? 180 : 0;
      const pose = (y: number, r: number, sq = 1) => {
        body.style.setProperty('--y', `${Math.round(y * 10) / 10}px`);
        body.style.setProperty('--r', `${Math.round(r * 10) / 10}deg`);
        body.style.setProperty('--sq', String(Math.round(sq * 1000) / 1000));
        // the shadow is smallest at the top of the throw
        shadow.style.setProperty('--sh', String(Math.round((1 + y / 260) * 1000) / 1000));
      };
      const show = () => (result.textContent = words[this._value]);
      let stop: (() => void) | undefined;
      const land = () => {
        this._value = coinSide(rot);
        show();
        status.textContent = words[this._value];
        this.emit('flip', { value: this._value });
      };
      const toss = (forced?: CoinSide) => {
        if (stop) return;
        const side: CoinSide = forced ?? (Math.random() < 0.5 ? 'heads' : 'tails');
        const from = rot;
        const to = coinRotation(rot, side, 4 + Math.floor(Math.random() * 2));
        if (this.reduced) {
          rot = to;
          pose(0, rot);
          land();
          return;
        }
        status.textContent = '';
        const size = body.offsetHeight || 84;
        const height = size * 1.25;
        const dur = 820;
        let t0 = 0;
        stop = onFrame((t) => {
          if (!t0) t0 = t;
          const p = Math.min(1, (t - t0) / dur);
          if (p < 1) {
            // up and down on a parabola, spinning fast at first and slowing into the catch
            const y = -height * 4 * p * (1 - p);
            const e = 1 - Math.pow(1 - p, 2.2);
            pose(y, from + (to - from) * e);
            return;
          }
          // the landing: a short squash that springs back
          const q = Math.min(1, (t - t0 - dur) / 220);
          const sq = 1 - Math.sin(q * Math.PI) * 0.12 * (1 - q);
          rot = to;
          pose(0, rot, sq);
          if (q >= 1) {
            stop?.();
            stop = undefined;
            pose(0, rot);
            land();
          }
        }, this);
      };
      this._toss = toss;
      pose(0, rot);
      show();
      this.listen(btn, 'click', () => {
        tick(this, 10);
        toss();
      });
      this.onCleanup(() => {
        stop?.();
        stop = undefined;
        wrap.remove();
        this._toss = null;
      });
    }
  }, { id: 'moments-kit-22', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
