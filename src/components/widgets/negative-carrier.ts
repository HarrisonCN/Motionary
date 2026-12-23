import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { turnQuarter, orientText, el, svgOf, liveNote, fieldPress, fieldFollow } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A negative carrier: the frame that holds the negative in the enlarger. Turn it a quarter left or right and flip it
 * over (emulsion up or down) to get the picture the right way round on the easel. The negative turns the shortest way
 * on `spring.alive` and flips through edge-on on the same spring, then stands still. The keys R and L turn it and F
 * flips it while the carrier has focus. Under reduced motion it is simply turned.
 *
 * Attributes: `rotate` (0, 90, 180 or 270), `flip`, `label` (Negative carrier), `disabled`, `haptics`. Event:
 * `usa:change` ({ rotate, flip }). Properties: `rotate`, `flip`; methods `turn(dir)` (+1 right, −1 left), `flipOver()`.
 */
export interface UsaNegativeCarrierElement extends UsaElement {
  readonly rotate: number;
  readonly flip: boolean;
  turn(dir: number): void;
  flipOver(): void;
}

const DRAWING = '<rect class="shape" x="14" y="44" width="80" height="14" rx="2"/><circle class="shape" cx="30" cy="24" r="10"/><text class="mark" x="84" y="30">R</text>';

export function defineNegativeCarrier(tag = 'usa-negative-carrier'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class NegativeCarrier extends Base {
    static get observedAttributes(): string[] {
      return ['rotate', 'flip', 'label', 'disabled', 'haptics'];
    }
    private _api: { r: () => number; f: () => boolean; turn: (d: number) => void; flip: () => void } | null = null;
    get rotate(): number {
      return this._api?.r() ?? turnQuarter(this.num('rotate', 0), 0);
    }
    get flip(): boolean {
      return this._api?.f() ?? this.flag('flip');
    }
    turn(dir: number): void {
      this._api?.turn(dir);
    }
    flipOver(): void {
      this._api?.flip();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Negative carrier');
      let rot = turnQuarter(this.num('rotate', 0), 0);
      let flip = this.flag('flip');
      const root = el('div', 'usa-dark usa-negative-carrier');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const frame = el('div', 'usa-negative-carrier-frame');
      frame.setAttribute('role', 'img');
      frame.tabIndex = disabled ? -1 : 0;
      const neg = el('span', 'usa-negative-carrier-neg');
      neg.append(svgOf(DRAWING, '', '0 0 108 74'));
      frame.append(neg);
      const row = el('div', 'usa-dark-row');
      const left = el('button', 'usa-dark-btn usa-negative-carrier-left', 'Turn left') as HTMLButtonElement;
      const right = el('button', 'usa-dark-btn usa-negative-carrier-right', 'Turn right') as HTMLButtonElement;
      const flipBtn = el('button', 'usa-dark-btn usa-negative-carrier-flip', 'Flip') as HTMLButtonElement;
      for (const b of [left, right, flipBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      flipBtn.setAttribute('aria-pressed', String(flip));
      row.append(left, right, flipBtn);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(frame, row, read, status);
      this.append(root);

      const turnTo = fieldFollow(this, (x) => neg.style.setProperty('--r', `${Math.round(x * 10) / 10}deg`), rot, 360);
      const flipTo = fieldFollow(this, (x) => neg.style.setProperty('--fx', String(Math.round(x * 1000) / 1000)), flip ? -1 : 1);
      const draw = () => {
        const t = orientText(rot, flip);
        frame.setAttribute('aria-label', `${label}: ${t}`);
        flipBtn.setAttribute('aria-pressed', String(flip));
        read.textContent = t;
      };
      const changed = () => {
        draw();
        tick(this, 6);
        status.textContent = orientText(rot, flip);
        this.emit('change', { rotate: rot, flip });
      };
      const turn = (d: number) => {
        if (disabled || !d) return;
        rot = turnQuarter(rot, d);
        turnTo.to(rot);
        changed();
      };
      const flipOver = () => {
        if (disabled) return;
        flip = !flip;
        flipTo.to(flip ? -1 : 1);
        changed();
      };
      this._api = { r: () => rot, f: () => flip, turn, flip: flipOver };
      draw();

      fieldPress(this, '.usa-dark-btn');
      this.listen(left, 'click', () => turn(-1));
      this.listen(right, 'click', () => turn(1));
      this.listen(flipBtn, 'click', flipOver);
      this.listen(frame, 'keydown', (e: KeyboardEvent) => {
        if (disabled || e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (k === 'r') turn(1);
        else if (k === 'l') turn(-1);
        else if (k === 'f') flipOver();
        else return;
        e.preventDefault();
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
