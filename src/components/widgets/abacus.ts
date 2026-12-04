import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { abacusDigits, abacusValue, beadTouch, rodBeads } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A counting frame in the soroban style: on each rod one bead above the bar is worth five and four below it are worth
 * one each; a bead counts when it is pushed against the bar. Tap a bead and it moves with the beads it pushes, the
 * way a finger moves a run of them at once, and the number below follows. Each rod is a `slider` from 0 to 9 (Up and
 * Down count, a digit key sets it, Left and Right move between rods), and Clear sweeps every bead away. Under reduced
 * motion the beads jump without sliding.
 *
 * Attributes: `rods` (1–13; 5), `value`, `label` (Abacus), `clear-label` (Clear), `disabled`, `haptics`.
 * Size: `--usa-abacus-bead`; colours `--usa-abacus-frame`, `--usa-abacus-bead-color`.
 * Events: `usa:change` ({ value, digits }), `usa:clear`.
 * Properties: `value` (read and write). Methods: `clear()`.
 */
export interface UsaAbacusElement extends UsaElement {
  value: number;
  clear(): void;
}

export function defineAbacus(tag = 'usa-abacus'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Abacus extends Base {
    static get observedAttributes(): string[] {
      return ['rods', 'value', 'label', 'clear-label', 'disabled', 'haptics'];
    }
    private _api: { set: (v: number) => void; get: () => number; clear: () => void } | null = null;
    get value(): number {
      return this._api?.get() ?? this.num('value', 0);
    }
    set value(v: number) {
      this._api?.set(Number(v));
    }
    clear(): void {
      this._api?.clear();
    }
    mount(): void {
      const rods = Math.min(13, Math.max(1, Math.round(this.num('rods', 5))));
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Abacus');
      let digits = abacusDigits(this.num('value', 0), rods);

      const root = make('div', 'usa-bench usa-abacus');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      if (disabled) root.toggleAttribute('data-disabled', true);
      const frame = make('div', 'usa-abacus-frame');
      frame.style.setProperty('--rods', String(rods));
      const rodEls = digits.map((_, r) => {
        const rod = make('div', 'usa-abacus-rod');
        rod.setAttribute('role', 'slider');
        rod.setAttribute('aria-valuemin', '0');
        rod.setAttribute('aria-valuemax', '9');
        rod.setAttribute('aria-orientation', 'vertical');
        rod.setAttribute('aria-label', `${label} ${Math.pow(10, rods - 1 - r).toLocaleString('en-US')}s`);
        rod.tabIndex = r === rods - 1 && !disabled ? 0 : -1;
        if (disabled) rod.setAttribute('aria-disabled', 'true');
        rod.append(make('i', 'usa-abacus-wire'));
        const heaven = make('span', 'usa-abacus-bead usa-abacus-five');
        heaven.dataset.bead = 'heaven';
        rod.append(heaven);
        for (let k = 0; k < 4; k++) {
          const b = make('span', 'usa-abacus-bead');
          b.dataset.bead = String(k);
          b.style.setProperty('--k', String(k));
          rod.append(b);
        }
        return frame.appendChild(rod);
      });
      frame.append(make('i', 'usa-abacus-bar'));
      const foot = make('div', 'usa-abacus-foot');
      const read = make('output', 'usa-abacus-read usa-bench-mono');
      read.setAttribute('aria-live', 'polite');
      const clearBtn = make('button', 'usa-bench-pill', this.str('clear-label', 'Clear')) as HTMLButtonElement;
      clearBtn.type = 'button';
      if (disabled) clearBtn.disabled = true;
      foot.append(read, clearBtn);
      root.append(frame, foot);
      this.append(root);

      const draw = () => {
        digits.forEach((d, r) => {
          const { five, ones } = rodBeads(d);
          const rod = rodEls[r];
          rod.setAttribute('aria-valuenow', String(d));
          rod.toggleAttribute('data-five', five);
          rod.style.setProperty('--ones', String(ones));
          rod.querySelectorAll<HTMLElement>('.usa-abacus-bead').forEach((b) => {
            const k = b.dataset.bead;
            b.toggleAttribute('data-on', k === 'heaven' ? five : Number(k) < ones);
          });
        });
        read.textContent = abacusValue(digits).toLocaleString('en-US');
      };
      draw();
      const commit = (next: number[]) => {
        if (next.join('') === digits.join('')) return;
        digits = next;
        draw();
        tick(this, 6);
        this.emit('change', { value: abacusValue(digits), digits: digits.slice() });
      };
      const setRod = (r: number, d: number) => {
        const next = digits.slice();
        next[r] = Math.max(0, Math.min(9, d));
        commit(next);
      };
      const clear = () => {
        if (disabled) return;
        root.toggleAttribute('data-sweep', true);
        window.setTimeout(() => root.removeAttribute('data-sweep'), 360);
        const had = abacusValue(digits);
        commit(digits.map(() => 0));
        if (had) this.emit('clear');
      };
      this._api = { set: (v) => commit(abacusDigits(Number.isFinite(v) ? v : 0, rods)), get: () => abacusValue(digits), clear };

      this.listen(frame, 'click', (e: MouseEvent) => {
        if (disabled) return;
        const b = (e.target as Element).closest?.('.usa-abacus-bead') as HTMLElement | null;
        if (!b) return;
        const r = rodEls.indexOf(b.parentElement as HTMLDivElement);
        if (r < 0) return;
        const k = b.dataset.bead === 'heaven' ? 'heaven' : Number(b.dataset.bead);
        setRod(r, beadTouch(digits[r], k));
        rodEls.forEach((rod, j) => (rod.tabIndex = j === r ? 0 : -1));
      });
      this.listen(frame, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const r = rodEls.indexOf(e.target as HTMLDivElement);
        if (r < 0) return;
        const move = (j: number) => {
          const n = Math.max(0, Math.min(rods - 1, j));
          rodEls.forEach((rod, i) => (rod.tabIndex = i === n ? 0 : -1));
          rodEls[n].focus();
        };
        if (e.key === 'ArrowUp' || e.key === 'PageUp') setRod(r, digits[r] + (e.key === 'PageUp' ? 5 : 1));
        else if (e.key === 'ArrowDown' || e.key === 'PageDown') setRod(r, digits[r] - (e.key === 'PageDown' ? 5 : 1));
        else if (e.key === 'Home') setRod(r, 0);
        else if (e.key === 'End') setRod(r, 9);
        else if (/^[0-9]$/.test(e.key)) setRod(r, Number(e.key));
        else if (e.key === 'ArrowLeft') move(r - 1);
        else if (e.key === 'ArrowRight') move(r + 1);
        else if (e.key === 'Escape') clear();
        else return;
        e.preventDefault();
      });
      this.listen(clearBtn, 'click', clear);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
