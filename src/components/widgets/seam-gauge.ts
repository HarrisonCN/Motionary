import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { ALLOWANCES, snapAllowance, inchText, el, svgOf, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * A seam gauge: a short metal rule with a sliding marker. Slide the marker (drag it, or the arrow keys a millimetre,
 * Page Up / Down five) to the seam allowance you want; it snaps to the usual allowances within a millimetre of them
 * (6 mm for quilting, 10 for facings, 15 for dressmaking, 25 for hems) and gives the size in inches to the nearest
 * eighth too. The marker follows on `spring.alive` and stands still.
 *
 * Attributes: `value` (mm, 15), `max` (mm, 50), `label` (Seam gauge), `disabled`, `haptics`. Event: `usa:change`
 * ({ mm, inches, use }), `use` being what the allowance is usually for, or null. Properties: `value`, `inches`, `use`.
 */
export interface UsaSeamGaugeElement extends UsaElement {
  value: number;
  readonly inches: string;
  readonly use: string | null;
}

const useOf = (mm: number): string | null => ALLOWANCES.find((a) => a.mm === mm)?.use ?? null;

export function defineSeamGauge(tag = 'usa-seam-gauge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SeamGauge extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? snapAllowance(this.num('value', 15));
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get inches(): string {
      return inchText(this.value);
    }
    get use(): string | null {
      return useOf(this.value);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Seam gauge');
      const max = Math.round(fclamp(this.num('max', 50), 20, 150));
      let v = Math.round(fclamp(snapAllowance(this.num('value', 15)), 1, max));
      const root = el('div', 'usa-sew usa-seam-gauge');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const rule = el('div', 'usa-seam-gauge-rule');
      let marks = '';
      for (let mm = 0; mm <= max; mm++) {
        const x = (mm / max) * 300;
        const h = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 6;
        marks += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="0" y2="${h}"/>`;
        if (mm % 10 === 0) marks += `<text x="${x.toFixed(1)}" y="28">${mm / 10}</text>`;
      }
      rule.append(svgOf(marks, '', '0 0 300 52'));
      const slide = el('span', 'usa-seam-gauge-slide');
      slide.tabIndex = disabled ? -1 : 0;
      if (disabled) slide.setAttribute('aria-disabled', 'true');
      rule.append(slide);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(rule, read, status);
      this.append(root);

      const move = fieldFollow(this, (x) => rule.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), v / max);
      const text = () => `${v} mm, ${inchText(v)} in${useOf(v) ? `, ${useOf(v)}` : ''}`;
      const draw = () => {
        ariaSlider(slide, label, v, 1, max, text());
        read.textContent = `${v} mm · ${inchText(v)} in${useOf(v) ? ` · ${useOf(v)}` : ''}`;
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        const nv = Math.round(fclamp(snapAllowance(n), 1, max));
        if (nv === v) return;
        v = nv;
        move.to(v / max);
        draw();
        if (why) tick(this, useOf(v) ? 8 : 3);
        status.textContent = text();
        this.emit('change', { mm: v, inches: inchText(v), use: useOf(v) });
      };
      this._api = { v: () => v, set };
      draw();

      fieldPress(this, '.usa-seam-gauge-slide', { keys: [] });
      fieldDrag(this, rule, (x, _y, phase, r) => {
        if (phase === 'end') return;
        set(((x - 10) / Math.max(1, r.width - 20)) * max, true);
      }, () => !disabled);
      this.listen(slide, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        // the arrows step past a snap: from 15, ArrowUp goes to 17, not back to 15
        const n = sliderKey(v, e.key, 1, max, 1, 5);
        if (n === null) return;
        e.preventDefault();
        const snapped = snapAllowance(n);
        set(snapped === v && n !== v ? n + Math.sign(n - v) : n, true);
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'sew-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
