import { defineElement, raf, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { beaufort, BEAUFORT_NAMES, cupRpm, spinToward, gustAt, fclamp, el, svgOf, liveNote, fieldPress } from './field-kit-18';
import css from './field-kit-18.css?raw';

/**
 * A cup anemometer. Set the wind with the slider (0–35 m/s) and the three cups spin up to it with real inertia: they
 * take about a second to get going and coast down when the wind drops. Gust sends a gust through that dies away over
 * three seconds. The reading gives the speed, the turns a minute and the Beaufort force by name. With no wind the cups
 * stand still; off screen the spin is parked; under reduced motion the cups do not turn and the numbers still change.
 *
 * Attributes: `value` (m/s, 0), `max` (35), `label` (Wind), `disabled`, `haptics`. Colours `--usa-anemometer-cup`.
 * Events: `usa:input` and `usa:change` ({ value, force, name }), `usa:gust` ({ peak }). Property: `value`.
 * Method: `gust(peak?)`.
 */
export interface UsaAnemometerElement extends UsaElement {
  value: number;
  gust(peak?: number): void;
}

export function defineAnemometer(tag = 'usa-anemometer'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Anemometer extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number) => void; gust: (p?: number) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, this.num('value', 0));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    gust(peak?: number): void {
      this._api?.gust(peak);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Wind');
      const max = Math.max(5, this.num('max', 35));
      let wind = fclamp(this.num('value', 0), 0, max);
      const root = el('div', 'usa-field usa-anemometer');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const head = svgOf('<line class="mast" x1="60" y1="62" x2="60" y2="118"/><g class="rotor"><g class="arms">' +
        [0, 120, 240].map((a) => `<g transform="rotate(${a} 60 60)"><line x1="60" y1="60" x2="60" y2="18"/><path class="cup" d="M60 18 m-11 0 a11 11 0 0 0 22 0 z"/></g>`).join('') +
        '</g><circle class="hub" cx="60" cy="60" r="6"/></g>', 'usa-anemometer-head', '0 0 120 120');
      const rotor = head.querySelector('.rotor') as SVGGElement;
      const read = el('span', 'usa-field-read');
      const row = el('div', 'usa-field-row');
      const range = el('input', 'usa-field-range') as HTMLInputElement;
      range.type = 'range';
      range.min = '0';
      range.max = String(max);
      range.step = '0.5';
      range.value = String(wind);
      range.disabled = disabled;
      range.setAttribute('aria-label', label);
      const gustBtn = el('button', 'usa-field-btn usa-anemometer-gust', 'Gust') as HTMLButtonElement;
      gustBtn.type = 'button';
      gustBtn.disabled = disabled;
      row.append(range, gustBtn);
      const status = liveNote();
      root.append(head, read, row, status);
      this.append(root);

      let rate = this.reduced ? 0 : cupRpm(wind), angle = 0, id = 0, last = 0, gustStart = -1, gustPeak = 0;
      const now = () => performance.now();
      const total = () => wind + (gustStart >= 0 ? gustAt(now() - gustStart, gustPeak) : 0);
      const draw = () => {
        const w = Math.round(total() * 10) / 10;
        const f = beaufort(w);
        range.setAttribute('aria-valuetext', `${wind} metres a second, force ${beaufort(wind)}, ${BEAUFORT_NAMES[beaufort(wind)]}`);
        read.textContent = `${w} m/s · ${cupRpm(w)} rpm · F${f} ${BEAUFORT_NAMES[f]}`;
        root.dataset.force = String(f);
      };
      const frame = (t: number) => {
        id = 0;
        const dt = last ? Math.min(64, t - last) : 16;
        last = t;
        if (gustStart >= 0 && now() - gustStart >= 3000) gustStart = -1;
        rate = spinToward(rate, this.reduced ? 0 : cupRpm(total()), dt);
        angle = (angle + (rate / 60000) * 360 * dt) % 360;
        rotor.setAttribute('transform', `rotate(${Math.round(angle * 10) / 10} 60 60)`);
        draw();
        if (rate > 0.5 || gustStart >= 0 || (!this.reduced && wind > 0)) id = raf(frame, this);
        else last = 0;
      };
      const run = () => {
        if (!id && typeof requestAnimationFrame !== 'undefined') {
          last = 0;
          id = raf(frame, this);
        }
      };
      const set = (n: number, why: 'input' | 'change' | null = null) => {
        const next = fclamp(Math.round(n * 2) / 2, 0, max);
        if (beaufort(next) !== beaufort(wind)) tick(this, 5);
        const changed = next !== wind;
        wind = next;
        range.value = String(wind);
        draw();
        run();
        // literal event names, so the contract audit and the docs can see them
        if (why === 'input' && changed) this.emit('input', { value: wind, force: beaufort(wind), name: BEAUFORT_NAMES[beaufort(wind)] });
        else if (why === 'change') this.emit('change', { value: wind, force: beaufort(wind), name: BEAUFORT_NAMES[beaufort(wind)] });
        if (why === 'change') status.textContent = `${wind} m/s, ${BEAUFORT_NAMES[beaufort(wind)]}`;
      };
      const gust = (peak?: number) => {
        if (disabled) return;
        gustPeak = fclamp(peak ?? Math.max(6, wind * 0.6), 0, max);
        gustStart = now();
        tick(this, [6, 30, 6]);
        status.textContent = `A gust of ${Math.round((wind + gustPeak) * 10) / 10} m/s`;
        this.emit('gust', { peak: gustPeak });
        draw();
        run();
        setTimeout(draw, 3050);
      };
      this._api = { v: () => wind, set: (n) => set(n), gust };
      draw();
      run();

      fieldPress(this, '.usa-anemometer-gust');
      this.listen(range, 'input', () => set(range.valueAsNumber, 'input'));
      this.listen(range, 'change', () => set(range.valueAsNumber, 'change'));
      this.listen(gustBtn, 'click', () => gust());
      this.onCleanup(() => {
        if (id) caf(id);
        id = 0;
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'field-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
