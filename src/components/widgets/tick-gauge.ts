import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { machineTone } from './machine-audio-32';
import css from './tick-gauge-18.css?raw';

/**
 * A stats gauge (18.0, after 观默 @guanmo_ai, 2026-12-08): 48 ticks on a 240° arc light up one by one while the number
 * counts up to its value (432 by default), then a row of capsule bars (a week, by default) rises under it. With `sound`
 * each lit tick clicks softly and the last one rings. It plays when it scrolls into view and again when `value` changes.
 * Under reduced motion it shows the end state at once.
 *
 * Attributes: `value` (432), `max` (600), `label` (Today), `unit` (kcal), `bars` (`|`-separated numbers),
 * `days` (`|`-separated short labels for the bars), `sound`, `duration` (seconds, 1.6).
 * Events: `usa:settle` ({ value }) when the count lands.
 */
export type UsaTickGaugeElement = UsaElement;

const TICKS = 48;

export function defineTickGauge(tag = 'usa-tick-gauge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TickGauge extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'unit', 'bars', 'days', 'sound', 'duration'];
    }
    mount(): void {
      const value = Math.max(0, this.num('value', 432));
      const max = Math.max(1, this.num('max', 600));
      const ratio = Math.min(1, value / max);
      const lit = Math.round(ratio * TICKS);
      const bars = this.str('bars', '3.2|4.6|3.9|5.8|5.1|6.7|4.32').split('|').map(Number).filter((n) => Number.isFinite(n) && n >= 0).slice(0, 12);
      const days = this.str('days', 'M|T|W|T|F|S|S').split('|');
      const bMax = Math.max(1e-6, ...bars);
      const root = make('div', 'usa-tg');
      root.setAttribute('role', 'img');
      const label = this.str('label', 'Today');
      const unit = this.str('unit', 'kcal');
      root.setAttribute('aria-label', `${label}: ${value} ${unit}`);
      const dial = make('div', 'usa-tg-dial');
      dial.setAttribute('aria-hidden', 'true');
      const ticks: HTMLElement[] = [];
      for (let i = 0; i < TICKS; i++) {
        const t = make('i', '');
        t.style.setProperty('--a', `${-120 + (240 * i) / (TICKS - 1)}deg`);
        dial.append(t);
        ticks.push(t);
      }
      const mid = make('div', 'usa-tg-mid');
      const num = make('b', 'usa-tg-num', '0');
      mid.append(make('span', 'usa-tg-label', label), num, make('span', 'usa-tg-unit', unit));
      dial.append(mid);
      const row = make('div', 'usa-tg-bars');
      row.setAttribute('aria-hidden', 'true');
      bars.forEach((v, i) => {
        const c = make('span', 'usa-tg-bar');
        c.style.setProperty('--h', (v / bMax).toFixed(3));
        c.style.setProperty('--i', String(i));
        const fill = make('b', '');
        c.append(fill, make('small', '', days[i % days.length] || ''));
        if (i === bars.length - 1) c.toggleAttribute('data-now', true);
        row.append(c);
      });
      root.append(dial, row);
      this.append(root);
      const sound = this.flag('sound');
      const dur = Math.max(0.3, this.num('duration', 1.6)) * 1000;
      let shown = 0;
      const paint = (k: number) => {
        const n = Math.round(lit * k);
        for (let i = 0; i < TICKS; i++) ticks[i].toggleAttribute('data-on', i < n);
        if (n > 0 && n < TICKS) ticks[n - 1].toggleAttribute('data-head', true);
        if (sound && n > shown) machineTone(1400 + n * 14, 0.03, 'square', 0.025);
        shown = n;
        num.textContent = String(Math.round(value * k));
      };
      let stop: (() => void) | null = null;
      const play = () => {
        stop?.();
        stop = null;
        root.removeAttribute('data-done');
        shown = 0;
        if (this.reduced) {
          paint(1);
          root.toggleAttribute('data-done', true);
          return void this.emit('settle', { value });
        }
        let t0 = -1;
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          const k = Math.min(1, (t - t0) / dur);
          ticks.forEach((x) => x.removeAttribute('data-head'));
          paint(1 - Math.pow(1 - k, 3));
          if (k >= 1) {
            stop?.();
            stop = null;
            root.toggleAttribute('data-done', true);
            if (sound) machineTone(1760, 0.5, 'sine', 0.08);
            this.emit('settle', { value });
          }
        }, root);
      };
      let played = false;
      this.inView((on) => {
        if (on && !played) {
          played = true;
          play();
        }
      });
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'tick-gauge-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
