import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { rainAfter, rainWord, fclamp, el, liveNote, fieldPress, fieldFollow, fieldHold } from './field-kit-18';
import css from './field-kit-18.css?raw';

/**
 * A rain gauge: a graduated glass tube that collects the day's rain. Hold Shower and it rains into the tube, a little
 * at first and faster the longer you hold (Space or Enter hold it too); the water rises on `spring.alive` with a small
 * slop and stands still once it is in. At the top it runs over and says so; Empty pours it out. The reading is a meter
 * with the amount and the words a forecaster would use.
 *
 * Attributes: `value` (mm, 0), `max` (mm the tube holds, 50), `shower` (mm a step, 0.5), `label` (Rain gauge),
 * `disabled`, `haptics`. Colours `--usa-rain-gauge-water`, `--usa-rain-gauge-glass`.
 * Events: `usa:change` ({ value, word }), `usa:full` ({ value, over }), `usa:empty` ({ was }). Property: `value`.
 * Methods: `rain(mm)`, `empty()`.
 */
export interface UsaRainGaugeElement extends UsaElement {
  value: number;
  rain(mm?: number): void;
  empty(): void;
}

export function defineRainGauge(tag = 'usa-rain-gauge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RainGauge extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'shower', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; add: (mm: number) => void; set: (mm: number) => void; empty: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, this.num('value', 0));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    rain(mm?: number): void {
      this._api?.add(mm ?? Math.max(0.1, this.num('shower', 0.5)));
    }
    empty(): void {
      this._api?.empty();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Rain gauge');
      const max = Math.max(5, this.num('max', 50));
      const shower = Math.max(0.1, this.num('shower', 0.5));
      let mm = fclamp(this.num('value', 0), 0, max);
      const root = el('div', 'usa-field usa-rain-gauge');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const tube = el('div', 'usa-rain-gauge-tube');
      tube.setAttribute('role', 'meter');
      tube.setAttribute('aria-label', label);
      tube.setAttribute('aria-valuemin', '0');
      tube.setAttribute('aria-valuemax', String(max));
      const scale = el('span', 'usa-rain-gauge-scale');
      for (let m = 0; m <= max; m += max <= 20 ? 2 : 10) {
        const mark = el('i', '', String(m));
        mark.style.setProperty('--f', String(m / max));
        scale.append(mark);
      }
      const water = el('span', 'usa-rain-gauge-water');
      const drops = el('span', 'usa-rain-gauge-drops');
      for (const p of [scale, water, drops]) p.setAttribute('aria-hidden', 'true');
      tube.append(water, scale, drops);
      const read = el('span', 'usa-field-read');
      const row = el('div', 'usa-field-row');
      const showerBtn = el('button', 'usa-field-btn usa-rain-gauge-shower', 'Shower') as HTMLButtonElement;
      const emptyBtn = el('button', 'usa-field-btn usa-rain-gauge-empty', 'Empty') as HTMLButtonElement;
      for (const b of [showerBtn, emptyBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      showerBtn.setAttribute('aria-label', `Shower: add ${shower} mm, hold for more`);
      row.append(showerBtn, emptyBtn);
      const status = liveNote();
      root.append(tube, read, row, status);
      this.append(root);

      const level = fieldFollow(this, (x) => water.style.setProperty('--f', String(Math.round(fclamp(x, 0, 1.04) * 1000) / 1000)), mm / max);
      const draw = () => {
        const v = Math.round(mm * 10) / 10;
        tube.setAttribute('aria-valuenow', String(v));
        tube.setAttribute('aria-valuetext', `${v} mm, ${rainWord(mm)}`);
        read.textContent = `${v} mm · ${rainWord(mm)}`;
        emptyBtn.disabled = disabled || mm <= 0;
        root.toggleAttribute('data-full', mm >= max);
      };
      const splash = () => {
        if (this.reduced) return;
        const d = el('i');
        d.style.setProperty('--x', `${20 + Math.round(Math.random() * 60)}%`);
        drops.append(d);
        setTimeout(() => d.remove(), 600);
      };
      const add = (n: number) => {
        if (disabled) return;
        const was = mm;
        const r = rainAfter(mm, n, max);
        mm = r.mm;
        level.to(mm / max);
        splash();
        draw();
        if (mm !== was) this.emit('change', { value: mm, word: rainWord(mm) });
        if (r.over > 0 && was < max) {
          tick(this, [10, 40, 10]);
          status.textContent = `Full: ${max} mm, the rest ran over`;
          this.emit('full', { value: mm, over: r.over });
        }
      };
      const empty = () => {
        if (disabled || mm <= 0) return;
        const was = mm;
        mm = 0;
        level.to(0);
        draw();
        tick(this, 8);
        status.textContent = `Emptied ${Math.round(was * 10) / 10} mm`;
        this.emit('empty', { was });
        this.emit('change', { value: 0, word: rainWord(0) });
      };
      const set = (n: number) => {
        mm = fclamp(n, 0, max);
        level.to(mm / max);
        draw();
      };
      this._api = { v: () => mm, add, set, empty };
      draw();

      fieldPress(this, '.usa-field-btn');
      // held: the first step at once, then faster; each repeat rains one step more than the last, up to four
      fieldHold(this, showerBtn, (n) => add(shower * Math.min(4, 1 + Math.floor(n / 3))), 380, 140);
      this.listen(showerBtn, 'pointerup', () => status.textContent = `${Math.round(mm * 10) / 10} mm, ${rainWord(mm)}`);
      this.listen(showerBtn, 'keyup', () => status.textContent = `${Math.round(mm * 10) / 10} mm, ${rainWord(mm)}`);
      this.listen(emptyBtn, 'click', empty);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'field-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
