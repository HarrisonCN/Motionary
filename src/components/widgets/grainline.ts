import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { snapGrain, grainWord, stretchAt, el, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * Laying a pattern piece on the grain. Turn the piece on the cloth from 0° to 90° (drag round it, or the arrow keys a
 * degree, Page Up / Down 15°); it snaps to the straight grain (0°), the true bias (45°) and the cross grain (90°) within
 * 3°, and the read out gives about how much a woven cloth stretches cut that way: least along the threads, most on the
 * bias. The piece turns on `spring.alive` and stands still.
 *
 * Attributes: `value` (degrees, 0), `label` (Grainline), `disabled`, `haptics`. Event: `usa:change` ({ angle, grain,
 * stretch }). Properties: `value`, `grain`, `stretch` (%).
 */
export interface UsaGrainlineElement extends UsaElement {
  value: number;
  readonly grain: string;
  readonly stretch: number;
}

export function defineGrainline(tag = 'usa-grainline'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Grainline extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? snapGrain(this.num('value', 0));
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get grain(): string {
      return grainWord(this.value);
    }
    get stretch(): number {
      return stretchAt(this.value);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Grainline');
      let v = snapGrain(this.num('value', 0));
      const root = el('div', 'usa-sew usa-grainline');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const cloth = el('div', 'usa-grainline-cloth');
      cloth.tabIndex = disabled ? -1 : 0;
      if (disabled) cloth.setAttribute('aria-disabled', 'true');
      const piece = el('span', 'usa-grainline-piece');
      piece.setAttribute('aria-hidden', 'true');
      cloth.append(piece);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(cloth, read, status);
      this.append(root);

      const turn = fieldFollow(this, (x) => piece.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), v);
      const text = () => `${v}°, ${grainWord(v).toLowerCase()}, stretches about ${stretchAt(v)}%`;
      const draw = () => {
        ariaSlider(cloth, label, v, 0, 90, text());
        read.textContent = `${grainWord(v)} · ${v}° · stretch about ${stretchAt(v)} %`;
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        const nv = snapGrain(n);
        if (nv === v) return;
        v = nv;
        turn.to(v);
        draw();
        if (why) tick(this, [0, 45, 90].includes(v) ? 8 : 2);
        status.textContent = text();
        this.emit('change', { angle: v, grain: grainWord(v), stretch: stretchAt(v) });
      };
      this._api = { v: () => v, set };
      draw();

      fieldPress(this, '.usa-grainline-cloth', { keys: [] });
      fieldDrag(this, cloth, (x, y, phase, r) => {
        if (phase === 'end') return;
        // the angle of the pointer from the centre, from straight up, clockwise, folded into 0–90°
        const a = Math.abs((Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI);
        set(a > 90 ? 180 - a : a, true);
      }, () => !disabled);
      this.listen(cloth, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = sliderKey(v, e.key, 0, 90, 1, 15);
        if (n === null) return;
        e.preventDefault();
        // the arrows step out of a snap rather than being pulled back into it
        const s = snapGrain(n);
        set(s === v && n !== v ? fclamp(v + Math.sign(n - v) * 4, 0, 90) : n, true);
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
