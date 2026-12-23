import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { densityAt, transmission, stepAt, el, liveNote, fieldPress, fieldGlow, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A step wedge on a light box with a densitometer probe. Move the probe along the wedge (drag it, or the arrow keys a
 * step, Page Up / Down five steps, Home and End) and it reads the density of the step under it and the share of light
 * that step lets through (density is log10 of one over the transmission). The probe follows on `spring.alive` and
 * stands still; the light box gives off light and breathes in light on the page breath while it is on screen.
 *
 * Attributes: `value` (the step, 0), `steps` (21), `increment` (density between steps, 0.15), `label` (Step wedge),
 * `disabled`, `haptics`. Event: `usa:change` ({ step, density, transmission }). Properties: `value`, `density`,
 * `transmission`.
 */
export interface UsaStepWedgeElement extends UsaElement {
  value: number;
  readonly density: number;
  readonly transmission: number;
}

export function defineStepWedge(tag = 'usa-step-wedge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class StepWedge extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'steps', 'increment', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number) => void; inc: number } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.round(this.num('value', 0));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    get density(): number {
      return densityAt(this.value, this._api?.inc ?? this.num('increment', 0.15));
    }
    get transmission(): number {
      return transmission(this.density);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Step wedge');
      const n = Math.round(fclamp(this.num('steps', 21), 3, 41));
      const inc = fclamp(this.num('increment', 0.15), 0.05, 0.5);
      let v = Math.round(fclamp(this.num('value', 0), 0, n - 1));
      const root = el('div', 'usa-dark usa-step-wedge');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const box = el('div', 'usa-step-wedge-box');
      const strip = el('div', 'usa-step-wedge-strip');
      strip.setAttribute('aria-hidden', 'true');
      const top = densityAt(n - 1, inc);
      for (let i = 0; i < n; i++) {
        const s = el('i');
        // how dark the step looks: by the light it lets through, against the darkest step
        s.style.setProperty('--d', String(Math.round((densityAt(i, inc) / Math.max(0.01, top)) * 0.92 * 1000) / 1000));
        strip.append(s);
      }
      const probe = el('span', 'usa-step-wedge-probe');
      probe.tabIndex = disabled ? -1 : 0;
      if (disabled) probe.setAttribute('aria-disabled', 'true');
      box.append(strip, probe);
      const read = el('span', 'usa-dark-read usa-dark-mono');
      const status = liveNote();
      root.append(box, read, status);
      this.append(root);

      const move = fieldFollow(this, (x) => box.style.setProperty('--x', String(Math.round(x * 10000) / 10000)), (v + 0.5) / n);
      const text = () => `Step ${v}, density ${densityAt(v, inc).toFixed(2)}, ${transmission(densityAt(v, inc))}% light`;
      const draw = () => {
        ariaSlider(probe, label, v, 0, n - 1, text());
        read.textContent = `Step ${v} · D ${densityAt(v, inc).toFixed(2)} · ${transmission(densityAt(v, inc))} % light`;
      };
      const set = (k: number, why = true) => {
        if (disabled && why) return;
        const nv = Math.round(fclamp(k, 0, n - 1));
        if (nv === v) return;
        v = nv;
        move.to((v + 0.5) / n);
        draw();
        if (why) tick(this, 4);
        status.textContent = text();
        this.emit('change', { step: v, density: densityAt(v, inc), transmission: transmission(densityAt(v, inc)) });
      };
      this._api = { v: () => v, set: (k) => set(k, false), inc };
      draw();

      fieldPress(this, '.usa-step-wedge-probe', { keys: [] });
      fieldGlow(this, box, () => !disabled);
      // the probe sits over the wedge, so the drag is on the whole light box (12 px of frame each side)
      fieldDrag(this, box, (x, _y, phase, r) => {
        if (phase === 'end') return;
        set(stepAt((x - 12) / Math.max(1, r.width - 24), n));
      }, () => !disabled);
      this.listen(probe, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const k = sliderKey(v, e.key, 0, n - 1, 1, 5);
        if (k === null) return;
        e.preventDefault();
        set(k);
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
