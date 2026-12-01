import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { DIAL_DIGITS, DIAL_STOP, dialHole, dialPulses, dialReturn, dialTravel, dialTurn, dialGroups } from './gadget-kit-26';
import css from './gadget-kit-26.css?raw';

/**
 * A rotary telephone dial. Put a finger in a hole and wind the wheel round to the finger stop; let go and it runs back
 * at its own steady pace, a lamp blinking once for every pulse it sends, and the digit joins the number shown
 * underneath. A tap on a hole dials it for you. Each hole is a `button` named by its digit (arrow keys move between
 * them, Enter or Space dials, the number keys dial straight away, Backspace takes the last digit back). Under reduced
 * motion the digit is added at once.
 *
 * Attributes: `value` (the number it starts with), `max` (digits kept; 12), `label` (the group's name; Rotary dial),
 * `clear-label` (Clear), `disabled`, `haptics`.
 * Size: `--usa-rotary-size`; colours `--usa-gadget-body`, `--usa-rotary-card`.
 * Events: `usa:dial` ({ digit, value }) once a digit has run back, `usa:erase` ({ value }), `usa:clear` ({ value }).
 * Properties: `value`, `dialing`. Methods: `dial(digit)`, `clear()`.
 */
export interface UsaRotaryDialElement extends UsaElement {
  readonly value: string;
  readonly dialing: boolean;
  dial(digit: number): void;
  clear(): void;
}

export function defineRotaryDial(tag = 'usa-rotary-dial'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RotaryDial extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'clear-label', 'disabled', 'haptics'];
    }
    private _api: { dial: (d: number) => void; clear: () => void; value: () => string; dialing: () => boolean } | null = null;
    get value(): string {
      return this._api?.value() ?? '';
    }
    get dialing(): boolean {
      return this._api?.dialing() ?? false;
    }
    dial(digit: number): void {
      this._api?.dial(digit);
    }
    clear(): void {
      this._api?.clear();
    }
    mount(): void {
      const max = Math.min(32, Math.max(1, Math.round(this.num('max', 12))));
      const disabled = this.flag('disabled');
      let value = this.str('value').replace(/\D/g, '').slice(0, max);

      const root = make('div', 'usa-gadget usa-rotary');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Rotary dial'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const face = make('div', 'usa-rotary-face');
      const wheel = make('div', 'usa-rotary-wheel');
      const holes = DIAL_DIGITS.map((d, i) => {
        const a = `${dialHole(d)}deg`;
        const num = make('span', 'usa-rotary-num', String(d));
        num.style.setProperty('--a', a);
        num.setAttribute('aria-hidden', 'true');
        face.append(num);
        const hole = make('button', 'usa-rotary-hole') as HTMLButtonElement;
        hole.type = 'button';
        hole.dataset.digit = String(d);
        hole.style.setProperty('--a', a);
        hole.setAttribute('aria-label', String(d));
        hole.tabIndex = i === 0 ? 0 : -1;
        if (disabled) hole.disabled = true;
        wheel.append(hole);
        return hole;
      });
      const stop = make('span', 'usa-rotary-stop');
      stop.style.setProperty('--stop', `${DIAL_STOP}deg`);
      const lamp = make('span', 'usa-rotary-lamp');
      [stop, lamp].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      face.append(wheel, stop, lamp);
      const read = make('div', 'usa-rotary-read');
      const number = make('output', 'usa-rotary-number');
      number.setAttribute('aria-live', 'polite');
      const clearBtn = make('button', 'usa-gadget-pill', this.str('clear-label', 'Clear')) as HTMLButtonElement;
      clearBtn.type = 'button';
      if (disabled) clearBtn.disabled = true;
      read.append(number, clearBtn);
      root.append(face, read);
      this.append(root);

      const show = () => {
        number.textContent = dialGroups(value) || '—';
      };
      show();
      let turn = 0;
      const setTurn = (deg: number) => {
        turn = deg;
        wheel.style.setProperty('--turn', `${Math.round(deg * 10) / 10}deg`);
      };

      // one digit at a time: it winds to the stop, then runs back sending its pulses; taps meanwhile wait their turn
      const queue: number[] = [];
      let busy: number | null = null;
      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const add = (d: number) => {
        if (value.length >= max) return;
        value += String(d);
        show();
        tick(this, 6);
        this.emit('dial', { digit: d, value });
      };
      const next = () => {
        busy = null;
        const d = queue.shift();
        if (d !== undefined) wind(d, 0);
      };
      // runs back from `from`°, blinking the lamp on every pulse, then adds the digit
      const runBack = (d: number, from: number) => {
        busy = d;
        stopLoop();
        if (this.reduced) {
          setTurn(0);
          add(d);
          return next();
        }
        let t0 = 0;
        let sent = 0;
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          const r = dialReturn(t - t0, from);
          setTurn(r.turn);
          const p = dialPulses(d, r.turn);
          if (p > sent) {
            sent = p;
            root.toggleAttribute('data-pulse', true);
            tick(this, 4);
          } else if (t - t0 > 10) root.toggleAttribute('data-pulse', false);
          if (r.done) {
            stopLoop();
            root.toggleAttribute('data-pulse', false);
            add(d);
            next();
          }
        }, this);
      };
      // winds from `from`° to the stop for `d` on its own (a tap or a key), then runs back
      const wind = (d: number, from: number) => {
        busy = d;
        const to = dialTravel(d);
        if (this.reduced) return runBack(d, to);
        stopLoop();
        let t0 = 0;
        const dur = Math.max(160, (to - from) * 2.4);
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          const e = Math.min(1, (t - t0) / dur);
          setTurn(from + (to - from) * (1 - Math.pow(1 - e, 2)));
          if (e >= 1) runBack(d, to);
        }, this);
      };
      const dial = (d: number) => {
        if (disabled || !DIAL_DIGITS.includes(d) || value.length + queue.length + (busy !== null && busy >= 0 ? 1 : 0) >= max) return;
        if (busy === null && !drag) wind(d, 0);
        else queue.push(d);
      };
      const clear = () => {
        if (disabled) return;
        queue.length = 0;
        value = '';
        show();
        this.emit('clear', { value });
      };
      const erase = () => {
        if (disabled || !value) return;
        value = value.slice(0, -1);
        show();
        this.emit('erase', { value });
      };

      this._api = { dial: (d: number) => dial(Math.round(Number(d))), clear, value: () => value, dialing: () => busy !== null || !!drag };

      // a finger in a hole: the wheel follows the pointer round the centre, up to the stop
      let drag: { digit: number; angle: number; moved: number } | null = null;
      let skipClick = false;
      const angleOf = (e: PointerEvent) => {
        const r = face.getBoundingClientRect();
        return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
      };
      this.listen(face, 'pointerdown', (e: PointerEvent) => {
        const hole = (e.target as Element).closest?.('.usa-rotary-hole') as HTMLElement | null;
        if (disabled || e.button !== 0 || !hole || busy !== null) return;
        drag = { digit: Number(hole.dataset.digit), angle: angleOf(e), moved: 0 };
        // no pointer capture yet: a tap's click has to land on the hole itself (Firefox sends a captured
        // pointer's click to the capturing element), so the wheel only takes the pointer once it really turns
      });
      this.listen(face, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const a = angleOf(e);
        const next = dialTurn(turn, drag.angle, a, drag.digit);
        drag.moved += Math.abs(next - turn);
        drag.angle = a;
        if (drag.moved >= 4 && !face.hasPointerCapture?.(e.pointerId)) face.setPointerCapture?.(e.pointerId);
        setTurn(next);
      });
      const letGo = () => {
        if (!drag) return;
        const d = drag;
        drag = null;
        if (d.moved < 4) {
          // hardly moved: let the click dial it
          setTurn(0);
          return;
        }
        skipClick = true;
        if (turn >= dialTravel(d.digit) - 6) runBack(d.digit, turn);
        else if (this.reduced) setTurn(0);
        else {
          // not wound far enough: it just runs back, sending nothing
          const from = turn;
          busy = -1;
          let t0 = 0;
          stopLoop();
          loop = onFrame((t) => {
            if (!t0) t0 = t;
            const r = dialReturn(t - t0, from, 0.6);
            setTurn(r.turn);
            if (r.done) {
              stopLoop();
              next();
            }
          }, this);
        }
      };
      this.listen(face, 'pointerup', letGo);
      this.listen(face, 'pointercancel', () => {
        drag = null;
        if (busy === null) setTurn(0);
      });
      this.listen(wheel, 'click', (e: MouseEvent) => {
        const hole = (e.target as Element).closest?.('.usa-rotary-hole') as HTMLElement | null;
        if (!hole) return;
        if (skipClick) {
          skipClick = false;
          return;
        }
        dial(Number(hole.dataset.digit));
      });
      this.listen(clearBtn, 'click', clear);
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (disabled || e.altKey || e.ctrlKey || e.metaKey) return;
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          return dial(Number(e.key));
        }
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          return erase();
        }
        if (e.key === 'Escape') return clear();
        const at = holes.indexOf(document.activeElement as HTMLButtonElement);
        if (at < 0) return;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        const to = e.key === 'Home' ? 0 : e.key === 'End' ? holes.length - 1 : step ? (at + step + holes.length) % holes.length : -1;
        if (to < 0) return;
        e.preventDefault();
        holes.forEach((h, i) => (h.tabIndex = i === to ? 0 : -1));
        holes[to].focus();
      });

      this.onCleanup(() => {
        stopLoop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'gadget-kit-26', text: css });
  defineMoName(tag, ctor);
  return ctor;
}

