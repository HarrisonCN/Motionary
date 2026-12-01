import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { seeded } from './toy-kit-24';
import { dieRoll, dieTarget, dieValue, DIE_FACES } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * Dice on a felt tray. Press the tray and the dice tumble: each turns over and over in 3D, hops a couple of times,
 * lower each time, and lands showing its number; the total is written underneath and announced. The tray is a
 * `button` (Enter or Space rolls). Under reduced motion the dice turn straight to their numbers.
 *
 * Attributes: `count` (dice, 1–4; 2), `value` (the numbers they start on, comma separated), `seed` (the same number
 * rolls the same numbers), `label` (the button's name; Roll the dice), `total-label` (the result line; `{total}` and
 * `{values}` are filled in; Total {total}), `disabled`, `haptics`.
 * Size: `--usa-die-size`; colours `--usa-die-color`, `--usa-die-pip`, `--usa-die-one`, `--usa-dice-felt`.
 * Events: `usa:roll` ({ values, total }) when they land.
 * Properties: `values`, `rolling`. Method: `roll(values?)`.
 */
export interface UsaDiceRollElement extends UsaElement {
  readonly values: number[];
  readonly rolling: boolean;
  roll(values?: number[]): void;
}

// where the pips sit on the 3 × 3 grid of each face
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export function defineDiceRoll(tag = 'usa-dice-roll'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DiceRoll extends Base {
    static get observedAttributes(): string[] {
      return ['count', 'value', 'seed', 'label', 'total-label', 'disabled', 'haptics'];
    }
    private _api: { roll: (v?: number[]) => void; values: () => number[]; rolling: () => boolean } | null = null;
    get values(): number[] {
      return this._api?.values() ?? [];
    }
    get rolling(): boolean {
      return this._api?.rolling() ?? false;
    }
    roll(values?: number[]): void {
      this._api?.roll(values);
    }
    mount(): void {
      const n = Math.min(4, Math.max(1, Math.round(this.num('count', 2))));
      const seedAttr = this.getAttribute('seed');
      const rnd = seedAttr !== null && seedAttr.trim() !== '' ? seeded(this.num('seed', 1)) : Math.random;
      const disabled = this.flag('disabled');
      const start = this.str('value').split(',').map((s) => Math.round(Number(s)));
      const totalText = (vals: number[]) => this.str('total-label', 'Total {total}').replace('{total}', String(vals.reduce((a, b) => a + b, 0))).replace('{values}', vals.join(' + '));

      const root = make('div', 'usa-desk usa-dice');
      const tray = make('button', 'usa-dice-tray') as HTMLButtonElement;
      tray.type = 'button';
      tray.setAttribute('aria-label', this.str('label', 'Roll the dice'));
      if (disabled) tray.disabled = true;
      const dice = Array.from({ length: n }, () => {
        const die = make('span', 'usa-die');
        die.setAttribute('aria-hidden', 'true');
        for (let f = 1; f <= 6; f++) {
          const face = make('span', 'usa-die-face');
          face.dataset.f = String(f);
          for (let c = 0; c < 9; c++) face.append(PIPS[f].includes(c) ? make('span', 'usa-die-pip') : make('span'));
          die.append(face);
        }
        tray.append(die);
        return die;
      });
      const total = make('span', 'usa-dice-total');
      total.setAttribute('aria-live', 'polite');
      root.append(tray, total);
      this.append(root);

      let vals = dice.map((_, i) => (start[i] >= 1 && start[i] <= 6 ? start[i] : i === 0 ? 5 : 3));
      let turns = vals.map((v) => ({ ...DIE_FACES[v] }));
      const pose = (die: HTMLElement, x: number, y: number, lift: number) => {
        die.style.setProperty('--rx', `${x}deg`);
        die.style.setProperty('--ry', `${y}deg`);
        die.style.setProperty('--lift', `${lift}px`);
      };
      dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));

      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const land = () => {
        const sum = vals.reduce((a, b) => a + b, 0);
        total.textContent = totalText(vals);
        tick(this, [6, 24, 6]);
        this.emit('roll', { values: [...vals], total: sum });
      };

      const roll = (wanted?: number[]) => {
        if (disabled) return;
        stopLoop();
        const from = turns;
        vals = dice.map((_, i) => {
          const w = wanted?.[i];
          return typeof w === 'number' && w >= 1 && w <= 6 ? Math.round(w) : dieValue(rnd());
        });
        const to = vals.map((v, i) => dieTarget(v, from[i], 2 + (i % 2)));
        total.textContent = '';
        if (this.reduced) {
          turns = vals.map((v) => ({ ...DIE_FACES[v] }));
          dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));
          return land();
        }
        let t0 = 0;
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          let done = true;
          dice.forEach((d, i) => {
            // each die lands a little after the one before it
            const s = dieRoll(t - t0, from[i], to[i], 820 + i * 140);
            pose(d, s.x, s.y, s.lift);
            done &&= s.done;
          });
          if (done) {
            stopLoop();
            // keep the angles small so the next roll starts from a plain turn
            turns = vals.map((v) => ({ ...DIE_FACES[v] }));
            dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));
            land();
          }
        }, this);
      };

      this._api = {
        roll: (v?: number[]) => roll(Array.isArray(v) ? v : undefined),
        values: () => [...vals],
        rolling: () => !!loop,
      };
      this.listen(tray, 'click', () => roll());

      this.onCleanup(() => {
        stopLoop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
