import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { WARM, devTimeAt, tempWord, mmss, el, svgOf, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A darkroom thermometer that works out the developing time. Set the temperature of the developer (drag up and down
 * the tube, or the arrow keys half a degree, Page Up / Down two degrees) and the column rises or falls on
 * `spring.alive` and stands still; the read out gives the time for that temperature from the time at 20 °C (`time`),
 * about 8 % shorter a degree warmer, the usual rule of thumb. Outside 18 to 24 °C it warns you.
 *
 * Attributes: `value` (°C, 20), `time` (seconds at 20 °C, 540), `label` (Developer thermometer), `disabled`, `haptics`.
 * Event: `usa:change` ({ temp, seconds, range }), `range` being `in range`, `too cold` or `too warm`. Properties:
 * `value`, `seconds`.
 */
export interface UsaChemThermometerElement extends UsaElement {
  value: number;
  readonly seconds: number;
}

const LO = 14, HI = 30;

export function defineChemThermometer(tag = 'usa-chem-thermometer'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ChemThermometer extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'time', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? fclamp(this.num('value', 20), LO, HI);
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get seconds(): number {
      return devTimeAt(this.num('time', 540), this.value);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Developer thermometer');
      const at20 = Math.max(10, this.num('time', 540));
      const half = (n: number) => Math.round(fclamp(n, LO, HI) * 2) / 2;
      let v = half(this.num('value', 20));
      const root = el('div', 'usa-dark usa-chem-thermometer');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const glass = el('div', 'usa-chem-thermometer-glass');
      glass.tabIndex = disabled ? -1 : 0;
      if (disabled) glass.setAttribute('aria-disabled', 'true');
      glass.setAttribute('aria-orientation', 'vertical');
      let ticks = '';
      for (let t = LO; t <= HI; t += 2) {
        const y = 120 - ((t - LO) / (HI - LO)) * 120;
        ticks += `<line x1="0" x2="${t % 4 === 2 ? 10 : 6}" y1="${y}" y2="${y}"/>`;
      }
      glass.append(svgOf(ticks, '', '0 0 16 120'));
      const column = el('span', 'usa-chem-thermometer-column');
      glass.append(column);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(glass, read, status);
      this.append(root);

      const rise = fieldFollow(this, (x) => column.style.setProperty('--h', String(Math.round(x * 10000) / 10000)), (v - LO) / (HI - LO));
      const text = () => `${v.toFixed(1)} °C, develop ${mmss(devTimeAt(at20, v))}${tempWord(v) === 'in range' ? '' : `, ${tempWord(v)}`}`;
      const draw = () => {
        ariaSlider(glass, label, v, LO, HI, text());
        read.textContent = tempWord(v) === 'in range' ? `${v.toFixed(1)} °C · develop ${mmss(devTimeAt(at20, v))}` : `${v.toFixed(1)} °C · ${tempWord(v)} (keep ${WARM.lo}–${WARM.hi} °C)`;
        root.toggleAttribute('data-out', tempWord(v) !== 'in range');
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        const nv = half(n);
        if (nv === v) return;
        v = nv;
        rise.to((v - LO) / (HI - LO));
        draw();
        if (why) tick(this, 4);
        status.textContent = text();
        this.emit('change', { temp: v, seconds: devTimeAt(at20, v), range: tempWord(v) });
      };
      this._api = { v: () => v, set };
      draw();

      fieldPress(this, '.usa-chem-thermometer-glass', { keys: [] });
      fieldDrag(this, glass, (_x, y, phase, r) => {
        if (phase === 'end') return;
        // the scale runs 12 px from the top to 24 px from the bottom of the glass
        set(LO + fclamp(1 - (y - 12) / Math.max(1, r.height - 36), 0, 1) * (HI - LO), true);
      }, () => !disabled);
      this.listen(glass, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = sliderKey(v, e.key, LO, HI, 0.5, 2);
        if (n === null) return;
        e.preventDefault();
        set(n, true);
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
