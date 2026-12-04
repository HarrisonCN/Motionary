import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { bitText, bitsOf, valueOfBits } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A bank of DIP switches on a red block, the kind set with a pen tip on a circuit board. Each rocker is a `switch`
 * (switch 1 is the lowest bit); flick one with a tap or Space, or run a finger along the bank to set several at once,
 * and the value below is shown in binary, hexadecimal and decimal. Left and Right move between switches, Home and End
 * jump to the ends. Under reduced motion the rockers flip without travel.
 *
 * Attributes: `bits` (1–16; 8), `value`, `label` (DIP switch), `on-label` (ON), `disabled`, `haptics`.
 * Size: `--usa-dip-size`; colours `--usa-dip-body`, `--usa-dip-rocker`.
 * Events: `usa:change` ({ value, bits }) where `bits` is an array of booleans, switch 1 first.
 * Properties: `value` (read and write), `bits`. Methods: `flip(index)`.
 */
export interface UsaDipSwitchElement extends UsaElement {
  value: number;
  readonly bits: boolean[];
  flip(index: number): void;
}

export function defineDipSwitch(tag = 'usa-dip-switch'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DipSwitch extends Base {
    static get observedAttributes(): string[] {
      return ['bits', 'value', 'label', 'on-label', 'disabled', 'haptics'];
    }
    private _api: { get: () => boolean[]; set: (b: boolean[]) => void } | null = null;
    get value(): number {
      return this._api ? valueOfBits(this._api.get()) : this.num('value', 0);
    }
    set value(v: number) {
      if (!this._api) return;
      this._api.set(bitsOf(Number(v) || 0, this._api.get().length));
    }
    get bits(): boolean[] {
      return this._api?.get().slice() ?? [];
    }
    flip(index: number): void {
      if (!this._api) return;
      const b = this._api.get().slice();
      const i = Math.round(Number(index));
      if (i < 0 || i >= b.length) return;
      b[i] = !b[i];
      this._api.set(b);
    }
    mount(): void {
      const n = Math.min(16, Math.max(1, Math.round(this.num('bits', 8))));
      const disabled = this.flag('disabled');
      const label = this.str('label', 'DIP switch');
      let bits = bitsOf(this.num('value', 0), n);

      const root = make('div', 'usa-bench usa-dip');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      if (disabled) root.toggleAttribute('data-disabled', true);
      const block = make('div', 'usa-dip-block');
      const on = make('span', 'usa-dip-on', this.str('on-label', 'ON'));
      on.setAttribute('aria-hidden', 'true');
      block.append(on);
      const row = make('div', 'usa-dip-row');
      const sws = bits.map((_, i) => {
        const s = make('button', 'usa-dip-sw') as HTMLButtonElement;
        s.type = 'button';
        s.setAttribute('role', 'switch');
        s.setAttribute('aria-label', `${i + 1} (${Math.pow(2, i)})`);
        s.tabIndex = i === 0 && !disabled ? 0 : -1;
        if (disabled) s.disabled = true;
        s.append(make('i', 'usa-dip-rocker'), make('span', 'usa-dip-num', String(i + 1)));
        return row.appendChild(s);
      });
      block.append(row);
      const read = make('div', 'usa-dip-read usa-bench-mono');
      read.setAttribute('aria-live', 'polite');
      const bin = make('span', 'usa-dip-bin');
      const hex = make('span', 'usa-dip-hex');
      const dec = make('span', 'usa-dip-dec');
      read.append(bin, hex, dec);
      root.append(block, read);
      this.append(root);

      const draw = () => {
        bits.forEach((b, i) => {
          sws[i].setAttribute('aria-checked', String(b));
          sws[i].toggleAttribute('data-on', b);
        });
        const t = bitText(valueOfBits(bits), n);
        bin.textContent = t.bin;
        hex.textContent = t.hex;
        dec.textContent = t.dec;
      };
      draw();
      const set = (next: boolean[]) => {
        if (disabled || next.every((b, i) => b === bits[i])) return;
        bits = next.slice(0, n);
        draw();
        tick(this, 5);
        this.emit('change', { value: valueOfBits(bits), bits: bits.slice() });
      };
      this._api = { get: () => bits, set };
      const setOne = (i: number, v: boolean) => {
        const b = bits.slice();
        b[i] = v;
        set(b);
      };

      // a stroke along the bank sets every switch it crosses to the state the first one went to
      let stroke: { to: boolean; seen: Set<number> } | null = null;
      const swAt = (e: PointerEvent): number => {
        const hit = (document.elementFromPoint?.(e.clientX, e.clientY) ?? e.target) as Element | null;
        const s = hit?.closest?.('.usa-dip-sw') as HTMLButtonElement | null;
        return s ? sws.indexOf(s) : -1;
      };
      this.listen(row, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        const s = (e.target as Element).closest?.('.usa-dip-sw') as HTMLButtonElement | null;
        const i = s ? sws.indexOf(s) : -1;
        if (i < 0) return;
        stroke = { to: !bits[i], seen: new Set([i]) };
        row.setPointerCapture?.(e.pointerId);
        setOne(i, stroke.to);
        e.preventDefault();
      });
      this.listen(row, 'pointermove', (e: PointerEvent) => {
        if (!stroke) return;
        const i = swAt(e);
        if (i < 0 || stroke.seen.has(i)) return;
        stroke.seen.add(i);
        setOne(i, stroke.to);
      });
      const end = () => (stroke = null);
      this.listen(row, 'pointerup', end);
      this.listen(row, 'pointercancel', end);
      // keyboard and assistive clicks (no pointer) flip the one switch
      this.listen(row, 'click', (e: MouseEvent) => {
        const s = (e.target as Element).closest?.('.usa-dip-sw') as HTMLButtonElement | null;
        if (!s || e.detail !== 0) return;
        const i = sws.indexOf(s);
        setOne(i, !bits[i]);
      });
      this.listen(row, 'keydown', (e: KeyboardEvent) => {
        const i = sws.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        const go = (j: number) => {
          const k = Math.max(0, Math.min(n - 1, j));
          sws.forEach((s, x) => (s.tabIndex = x === k ? 0 : -1));
          sws[k].focus();
        };
        if (e.key === 'ArrowRight') go(i + 1);
        else if (e.key === 'ArrowLeft') go(i - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(n - 1);
        else if (e.key === 'ArrowUp') setOne(i, true);
        else if (e.key === 'ArrowDown') setOne(i, false);
        else return;
        e.preventDefault();
      });

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
