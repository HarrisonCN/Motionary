import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { frameLabel, counterAngle, el, liveNote, fieldPress, fieldFollow, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * The film advance lever and frame counter on a camera top. Press the lever (click, Space or Enter) and it swings out
 * on `spring.alive` and falls back, and the counter wheel turns to the next frame: S before the first, then 1 to
 * `frames`, then E once the roll is used, when the lever stops. Rewind takes the roll back to S. Under reduced motion
 * the lever does not swing; the counter is the same.
 *
 * Attributes: `value` (frames shot, 0), `frames` (36), `label` (Film advance), `disabled`, `haptics`. Events:
 * `usa:advance` ({ frame }), `usa:end` when the roll is used, `usa:rewind` ({ was }). Properties: `value`, `frames`;
 * methods `advance()`, `rewind()`.
 */
export interface UsaFilmAdvanceElement extends UsaElement {
  readonly value: number;
  readonly frames: number;
  advance(): boolean;
  rewind(): void;
}

export function defineFilmAdvance(tag = 'usa-film-advance'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FilmAdvance extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'frames', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; adv: () => boolean; rew: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.round(fclamp(this.num('value', 0), 0, 99));
    }
    get frames(): number {
      return Math.round(fclamp(this.num('frames', 36), 1, 72));
    }
    advance(): boolean {
      return this._api?.adv() ?? false;
    }
    rewind(): void {
      this._api?.rew();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Film advance');
      const max = this.frames;
      let n = Math.round(fclamp(this.num('value', 0), 0, max + 1));
      let back = 0;
      const root = el('div', 'usa-dark usa-film-advance');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const body = el('div', 'usa-film-advance-body');
      const win = el('span', 'usa-film-advance-window');
      const counter = el('span', 'usa-film-advance-counter');
      win.append(counter);
      win.setAttribute('aria-hidden', 'true');
      const lever = el('button', 'usa-film-advance-lever') as HTMLButtonElement;
      lever.type = 'button';
      lever.disabled = disabled;
      body.append(win, lever);
      const row = el('div', 'usa-dark-row');
      const rew = el('button', 'usa-dark-btn usa-film-advance-rewind', 'Rewind') as HTMLButtonElement;
      rew.type = 'button';
      rew.disabled = disabled;
      row.append(rew);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(body, row, read, status);
      this.append(root);

      const swing = fieldFollow(this, (x) => lever.style.setProperty('--l', `${Math.round(x * 10) / 10}deg`), 0);
      const wheel = fieldFollow(this, (x) => counter.style.setProperty('--a', `${Math.round(-x * 10) / 10}deg`), 0);
      const end = () => n > max;
      const draw = () => {
        counter.textContent = frameLabel(n, max);
        lever.setAttribute('aria-label', end() ? `${label}: end of roll` : `${label}: wind on to frame ${n + 1}`);
        lever.toggleAttribute('aria-disabled', end() && !disabled);
        if (end() && !disabled) lever.setAttribute('aria-disabled', 'true');
        rew.disabled = disabled || n === 0;
        read.textContent = end() ? 'End of roll · rewind' : n === 0 ? `Loaded · ${max} frames` : `Frame ${n} of ${max}`;
        root.toggleAttribute('data-end', end());
      };
      const advance = (): boolean => {
        if (disabled || end()) return false;
        n++;
        if (!this.reduced) {
          swing.to(-128);
          clearTimeout(back);
          back = window.setTimeout(() => swing.to(0), 220);
        }
        // the wheel turns a little and comes back: it only shows the next number, it does not keep spinning
        wheel.set(counterAngle(1));
        wheel.to(0);
        draw();
        tick(this, 10);
        if (end()) {
          status.textContent = `${label}: end of roll`;
          this.emit('end', {});
        } else {
          status.textContent = `Frame ${n}`;
          this.emit('advance', { frame: n });
        }
        return true;
      };
      const rewind = () => {
        if (disabled || n === 0) return;
        const was = Math.min(n, max);
        n = 0;
        draw();
        tick(this, [6, 20, 6]);
        status.textContent = `${label}: rewound`;
        this.emit('rewind', { was });
      };
      this._api = { v: () => n, adv: advance, rew: rewind };
      draw();

      fieldPress(this, '.usa-film-advance-lever, .usa-dark-btn');
      this.listen(lever, 'click', advance);
      this.listen(rew, 'click', () => {
        rewind();
        lever.focus();
      });
      this.onCleanup(() => {
        clearTimeout(back);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
