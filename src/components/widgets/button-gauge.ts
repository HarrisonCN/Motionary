import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { LIGNES, ligneMm, holeLength, radioKey, el, liveNote, fieldPress, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * A button gauge card: holes for the usual button sizes in lignes, the trade measure (one ligne is 0.635 mm). Pick the
 * hole your button fits (click, or the arrow keys: it is a radio group) and it gives the button's diameter in
 * millimetres and the buttonhole to sew for it, which is the diameter plus the button's thickness (`thickness`). The
 * holes are drawn at their true size against one another.
 *
 * Attributes: `value` (lignes, 24), `thickness` (mm, 3), `label` (Button gauge), `disabled`, `haptics`. Event:
 * `usa:change` ({ lignes, mm, hole }). Properties: `value` (lignes), `mm`, `hole`.
 */
export interface UsaButtonGaugeElement extends UsaElement {
  value: number;
  readonly mm: number;
  readonly hole: number;
}

const nearest = (l: number): number => {
  let best = 0;
  LIGNES.forEach((x, i) => {
    if (Math.abs(x - l) < Math.abs(LIGNES[best] - l)) best = i;
  });
  return best;
};

export function defineButtonGauge(tag = 'usa-button-gauge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ButtonGauge extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'thickness', 'label', 'disabled', 'haptics'];
    }
    private _api: { i: () => number; set: (i: number, why: boolean) => void; th: number } | null = null;
    get value(): number {
      return LIGNES[this._api?.i() ?? nearest(this.num('value', 24))];
    }
    set value(l: number) {
      if (this._api) this._api.set(nearest(l), false);
      else this.setAttribute('value', String(l));
    }
    get mm(): number {
      return ligneMm(this.value);
    }
    get hole(): number {
      return holeLength(this.value, this._api?.th ?? this.num('thickness', 3));
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Button gauge');
      const th = fclamp(this.num('thickness', 3), 0, 10);
      let i = nearest(this.num('value', 24));
      const root = el('div', 'usa-sew usa-button-gauge');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const card = el('div', 'usa-button-gauge-card');
      card.setAttribute('role', 'radiogroup');
      card.setAttribute('aria-label', label);
      // drawn at 1.5 px a millimetre so the sizes compare truly
      const holes = LIGNES.map((l) => {
        const b = el('button', 'usa-button-gauge-hole') as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', `${l} lignes, ${ligneMm(l)} mm`);
        b.disabled = disabled;
        const dot = el('b');
        dot.style.setProperty('--d', `${Math.round(ligneMm(l) * 1.5)}px`);
        b.append(dot, el('span', '', `${l}L`));
        card.append(b);
        return b;
      });
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(card, read, status);
      this.append(root);

      const draw = () => {
        holes.forEach((b, k) => {
          b.setAttribute('aria-checked', String(k === i));
          b.tabIndex = k === i && !disabled ? 0 : -1;
        });
        const l = LIGNES[i];
        read.textContent = `${l} lignes · ${ligneMm(l)} mm · buttonhole ${holeLength(l, th)} mm`;
      };
      const set = (k: number, why: boolean) => {
        if (disabled && why) return;
        const n = Math.max(0, Math.min(LIGNES.length - 1, Math.round(k)));
        if (n === i) return;
        i = n;
        draw();
        if (why) tick(this, 5);
        const l = LIGNES[i];
        status.textContent = `${l} lignes, buttonhole ${holeLength(l, th)} mm`;
        this.emit('change', { lignes: l, mm: ligneMm(l), hole: holeLength(l, th) });
      };
      this._api = { i: () => i, set, th };
      draw();

      fieldPress(this, '.usa-button-gauge-hole');
      holes.forEach((b, k) => {
        this.listen(b, 'click', () => set(k, true));
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          const n = radioKey(k, e.key, holes.length);
          if (n === null || disabled) return;
          e.preventDefault();
          set(n, true);
          holes[n].focus();
        });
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
