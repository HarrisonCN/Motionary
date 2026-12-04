import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { lockMatch, wheelDrag, wheelStep } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A luggage lock with number wheels. Roll a wheel by dragging it up or down, with the mouse wheel, or with the arrow keys
 * (a digit key sets it); it clicks from number to number and settles on the nearest. When the wheels show `code` the
 * shackle springs up and `usa:unlock` fires; turn any wheel away, or press the shackle, and it locks again. Without
 * `code` it is simply a code entry. Each wheel is a `spinbutton`; Left and Right move between wheels. Under reduced
 * motion the wheels and the shackle move without travel.
 *
 * Attributes: `wheels` (3–8; 4), `value` (the starting digits), `code` (opens at these digits), `label` (Lock),
 * `disabled`, `haptics`. Size: `--usa-lock-cell`; colours `--usa-lock-body`, `--usa-lock-wheel`.
 * Events: `usa:change` ({ value }), `usa:unlock` ({ value }), `usa:lock` ({ value }).
 * Properties: `value` (read and write), `open`. Methods: `lock()`.
 */
export interface UsaCombinationLockElement extends UsaElement {
  value: string;
  readonly open: boolean;
  lock(): void;
}

export function defineCombinationLock(tag = 'usa-combination-lock'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class CombinationLock extends Base {
    static get observedAttributes(): string[] {
      return ['wheels', 'value', 'code', 'label', 'disabled', 'haptics'];
    }
    private _api: { set: (v: string) => void; get: () => string; open: () => boolean; lock: () => void } | null = null;
    get value(): string {
      return this._api?.get() ?? this.str('value', '');
    }
    set value(v: string) {
      this._api?.set(String(v ?? ''));
    }
    get open(): boolean {
      return this._api?.open() ?? false;
    }
    lock(): void {
      this._api?.lock();
    }
    mount(): void {
      const n = Math.min(8, Math.max(3, Math.round(this.num('wheels', 4))));
      const disabled = this.flag('disabled');
      const code = this.getAttribute('code');
      const label = this.str('label', 'Lock');
      const parse = (s: string) => Array.from({ length: n }, (_, i) => Number((s.replace(/\D/g, '')[i] ?? '0')));
      let digits = parse(this.str('value', ''));
      let open = false;

      const root = make('div', 'usa-bench usa-lock');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      if (disabled) root.toggleAttribute('data-disabled', true);
      const shackle = make('button', 'usa-lock-shackle') as HTMLButtonElement;
      shackle.type = 'button';
      shackle.setAttribute('aria-label', `${label}: locked`);
      shackle.disabled = true;
      const body = make('div', 'usa-lock-body');
      const wheels = digits.map((_, i) => {
        const w = make('div', 'usa-lock-wheel');
        w.setAttribute('role', 'spinbutton');
        w.setAttribute('aria-valuemin', '0');
        w.setAttribute('aria-valuemax', '9');
        w.setAttribute('aria-label', `Wheel ${i + 1}`);
        w.tabIndex = i === 0 && !disabled ? 0 : -1;
        if (disabled) w.setAttribute('aria-disabled', 'true');
        const strip = make('span', 'usa-lock-strip usa-bench-mono');
        strip.setAttribute('aria-hidden', 'true');
        // three runs of 0–9 so the cells above and below the window always have a number
        for (let k = 0; k < 30; k++) strip.append(make('i', '', String(k % 10)));
        w.append(strip);
        return body.appendChild(w);
      });
      const status = make('span', 'usa-bench-sr');
      status.setAttribute('aria-live', 'polite');
      root.append(shackle, body, status);
      this.append(root);

      const draw = (i: number, rest = 0) => {
        const w = wheels[i];
        w.setAttribute('aria-valuenow', String(digits[i]));
        w.style.setProperty('--d', String(digits[i]));
        w.style.setProperty('--rest', `${rest}px`);
        w.toggleAttribute('data-drag', rest !== 0);
      };
      digits.forEach((_, i) => draw(i));
      const setOpen = (next: boolean, quiet = false) => {
        if (next === open) return;
        open = next;
        root.toggleAttribute('data-open', open);
        shackle.disabled = !open || disabled;
        shackle.setAttribute('aria-label', `${label}: ${open ? 'open, press to lock' : 'locked'}`);
        if (quiet) return;
        status.textContent = open ? 'Unlocked' : 'Locked';
        tick(this, open ? [10, 40, 18] : 8);
        this.emit(open ? 'unlock' : 'lock', { value: digits.join('') });
      };
      const check = (quiet = false) => setOpen(lockMatch(digits, code), quiet);
      check(true);
      const turn = (i: number, steps: number) => {
        if (disabled || !steps) return;
        digits[i] = wheelStep(digits[i], steps);
        draw(i);
        tick(this, 4);
        this.emit('change', { value: digits.join('') });
        check();
      };
      const lock = () => {
        if (!open) return;
        // turning the first wheel one click is how a real lock is closed: the code no longer shows
        if (lockMatch(digits, code)) {
          digits[0] = wheelStep(digits[0], 1);
          draw(0);
          this.emit('change', { value: digits.join('') });
        }
        setOpen(false);
      };
      this._api = {
        set: (v) => {
          digits = parse(v);
          digits.forEach((_, i) => draw(i));
          check();
        },
        get: () => digits.join(''),
        open: () => open,
        lock,
      };

      const focusWheel = (i: number) => {
        const k = Math.max(0, Math.min(n - 1, i));
        wheels.forEach((w, j) => (w.tabIndex = j === k ? 0 : -1));
        wheels[k].focus();
      };
      this.listen(body, 'keydown', (e: KeyboardEvent) => {
        const i = wheels.indexOf(e.target as HTMLDivElement);
        if (i < 0 || disabled) return;
        if (e.key === 'ArrowUp') turn(i, 1);
        else if (e.key === 'ArrowDown') turn(i, -1);
        else if (e.key === 'PageUp') turn(i, 5);
        else if (e.key === 'PageDown') turn(i, -5);
        else if (/^[0-9]$/.test(e.key)) {
          turn(i, (Number(e.key) - digits[i] + 10) % 10);
          if (i < n - 1) focusWheel(i + 1);
        } else if (e.key === 'ArrowRight') focusWheel(i + 1);
        else if (e.key === 'ArrowLeft') focusWheel(i - 1);
        else if (e.key === 'Home') focusWheel(0);
        else if (e.key === 'End') focusWheel(n - 1);
        else return;
        e.preventDefault();
      });
      let drag: { i: number; y: number; cell: number; done: number } | null = null;
      this.listen(body, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        const w = (e.target as Element).closest?.('.usa-lock-wheel') as HTMLDivElement | null;
        const i = w ? wheels.indexOf(w) : -1;
        if (i < 0) return;
        drag = { i, y: e.clientY, cell: (w!.getBoundingClientRect().height || 84) / 3, done: 0 };
        w!.setPointerCapture?.(e.pointerId);
        focusWheel(i);
        e.preventDefault();
      });
      this.listen(body, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const { steps, rest } = wheelDrag(e.clientY - drag.y, drag.cell);
        if (steps !== drag.done) {
          turn(drag.i, steps - drag.done);
          drag.done = steps;
        }
        draw(drag.i, this.reduced ? 0 : -rest);
      });
      const letGo = () => {
        if (!drag) return;
        draw(drag.i);
        drag = null;
      };
      this.listen(body, 'pointerup', letGo);
      this.listen(body, 'pointercancel', letGo);
      this.listen(body, 'wheel', (e: WheelEvent) => {
        const w = (e.target as Element).closest?.('.usa-lock-wheel') as HTMLDivElement | null;
        const i = w ? wheels.indexOf(w) : -1;
        if (i < 0 || disabled || !e.deltaY) return;
        turn(i, e.deltaY < 0 ? 1 : -1);
        e.preventDefault();
      }, { passive: false });
      this.listen(shackle, 'click', lock);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
