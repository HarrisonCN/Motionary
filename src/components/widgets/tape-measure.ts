import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { tapeLength, tapeMarks, tapeRetract } from './gadget-kit-26';
import css from './gadget-kit-26.css?raw';

/**
 * A pocket tape measure. Pull the hook (or anywhere on the blade) and the steel tape slides out of its case, the
 * reading in the case's window following it; let go and it winds back in, slow for a moment and then fast, and the case
 * jolts as the hook hits it, unless the lock is on. The hook is a `slider` (arrow keys pull it out or push it in by a
 * step, Shift by ten, Home and End); moving it by keyboard puts the lock on so the blade stays where you put it, and
 * Escape or the lock lets it go. Under reduced motion the blade goes back in at once.
 *
 * Attributes: `max` (units; 40), `step` (0.5), `scale` (px a unit; 6), `unit` (cm), `value` (pulled out at the start,
 * locked), `label` (the slider's name; Tape length), `lock-label` (Lock), `disabled`, `haptics`.
 * Size: `--usa-measure-case`; colours `--usa-measure-body`, `--usa-measure-blade`.
 * Events: `usa:input` ({ length }) as it moves, `usa:change` ({ length }) when it is let go or set, `usa:lock`
 * ({ locked, length }), `usa:retract` ({ from }) once it is back in.
 * Properties: `length` (read and write), `locked`. Methods: `lock(on?)`, `retract()`.
 */
export interface UsaTapeMeasureElement extends UsaElement {
  length: number;
  readonly locked: boolean;
  lock(on?: boolean): void;
  retract(): void;
}

export function defineTapeMeasure(tag = 'usa-tape-measure'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TapeMeasure extends Base {
    static get observedAttributes(): string[] {
      return ['max', 'step', 'scale', 'unit', 'value', 'label', 'lock-label', 'disabled', 'haptics'];
    }
    private _api: { set: (v: number) => void; length: () => number; locked: () => boolean; lock: (on?: boolean) => void; retract: () => void } | null = null;
    get length(): number {
      return this._api?.length() ?? 0;
    }
    set length(v: number) {
      this._api?.set(Number(v));
    }
    get locked(): boolean {
      return this._api?.locked() ?? false;
    }
    lock(on?: boolean): void {
      this._api?.lock(on);
    }
    retract(): void {
      this._api?.retract();
    }
    mount(): void {
      const max = Math.max(1, this.num('max', 40));
      const step = Math.max(0, this.num('step', 0.5));
      const scale = Math.max(1, this.num('scale', 6));
      const unit = this.str('unit', 'cm');
      const disabled = this.flag('disabled');
      const places = (String(step).split('.')[1] || '').length;

      const root = make('div', 'usa-gadget usa-measure');
      root.style.setProperty('--scale', `${scale}px`);
      root.style.setProperty('--max', String(max));
      const box = make('div', 'usa-measure-case');
      const read = make('span', 'usa-measure-read');
      read.setAttribute('aria-hidden', 'true');
      const lockBtn = make('button', 'usa-measure-lock', this.str('lock-label', 'Lock')) as HTMLButtonElement;
      lockBtn.type = 'button';
      lockBtn.setAttribute('aria-pressed', 'false');
      box.append(read, lockBtn);
      const track = make('div', 'usa-measure-track');
      const blade = make('div', 'usa-measure-blade');
      blade.setAttribute('aria-hidden', 'true');
      const ticks = make('span', 'usa-measure-ticks');
      tapeMarks(max).forEach((m) => {
        const n = make('span', 'usa-measure-num', String(m));
        n.style.left = `${m * scale}px`;
        ticks.append(n);
      });
      blade.append(ticks);
      const hook = make('span', 'usa-measure-hook');
      hook.setAttribute('role', 'slider');
      hook.tabIndex = disabled ? -1 : 0;
      hook.setAttribute('aria-label', this.str('label', 'Tape length'));
      hook.setAttribute('aria-valuemin', '0');
      hook.setAttribute('aria-valuemax', String(max));
      if (disabled) {
        hook.setAttribute('aria-disabled', 'true');
        lockBtn.disabled = true;
        root.toggleAttribute('data-disabled', true);
      }
      track.append(blade, hook);
      root.append(box, track);
      this.append(root);

      const fmt = (v: number) => v.toFixed(places);
      let len = tapeLength(this.num('value', 0) * scale, scale, max, step);
      let locked = len > 0;
      const draw = (v: number) => {
        root.style.setProperty('--len', String(Math.round(v * 100) / 100));
        read.textContent = `${fmt(tapeLength(v * scale, scale, max, step))} ${unit}`;
      };
      const aria = () => {
        hook.setAttribute('aria-valuenow', String(len));
        hook.setAttribute('aria-valuetext', `${fmt(len)} ${unit}`);
        lockBtn.setAttribute('aria-pressed', String(locked));
      };
      draw(len);
      aria();

      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const retract = () => {
        if (disabled || len <= 0) return;
        stopLoop();
        const from = len;
        locked = false;
        len = 0;
        aria();
        const done = () => {
          box.style.removeProperty('--kick');
          draw(0);
          tick(this, [4, 30, 14]);
          this.emit('retract', { from });
        };
        if (this.reduced) return done();
        let t0 = 0;
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          const r = tapeRetract(t - t0, from);
          draw(r.len);
          box.style.setProperty('--kick', `${r.kick}deg`);
          if (r.done) {
            stopLoop();
            done();
          }
        }, this);
      };
      const set = (v: number, emit = true) => {
        stopLoop();
        box.style.removeProperty('--kick');
        const next = tapeLength(v * scale, scale, max, step);
        const moved = next !== len;
        len = next;
        if (!len) locked = false;
        draw(len);
        aria();
        if (moved && emit) this.emit('change', { length: len });
      };
      const lock = (on = !locked) => {
        if (disabled) return;
        if (!on && len > 0) {
          this.emit('lock', { locked: false, length: len });
          return retract();
        }
        // locked with the blade in, it stays out wherever the next pull leaves it
        locked = !!on;
        aria();
        tick(this, 6);
        this.emit('lock', { locked, length: len });
      };

      this._api = {
        set: (v: number) => {
          if (disabled || !Number.isFinite(v)) return;
          set(v);
          if (len > 0) locked = true;
          aria();
        },
        length: () => len,
        locked: () => locked,
        lock,
        retract,
      };
      this.listen(lockBtn, 'click', () => lock());

      // pull the hook or the blade; letting go winds it back in unless it is locked
      let drag: { x: number; from: number } | null = null;
      this.listen(track, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        stopLoop();
        box.style.removeProperty('--kick');
        drag = { x: e.clientX, from: len };
        track.setPointerCapture?.(e.pointerId);
        if (e.target === hook) hook.focus({ preventScroll: true });
      });
      this.listen(track, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const raw = Math.min(max, Math.max(0, drag.from + (e.clientX - drag.x) / scale));
        draw(raw);
        const next = tapeLength(raw * scale, scale, max, step);
        if (next !== len) {
          len = next;
          aria();
          this.emit('input', { length: len });
        }
      });
      const letGo = () => {
        if (!drag) return;
        const d = drag;
        drag = null;
        draw(len);
        if (len !== d.from) this.emit('change', { length: len });
        if (!locked && len > 0) retract();
      };
      this.listen(track, 'pointerup', letGo);
      this.listen(track, 'pointercancel', letGo);
      this.listen(hook, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const s = step || 1;
        const big = e.shiftKey ? 10 : 1;
        const to: Record<string, number> = {
          ArrowRight: len + s * big,
          ArrowUp: len + s * big,
          ArrowLeft: len - s * big,
          ArrowDown: len - s * big,
          PageUp: len + 10,
          PageDown: len - 10,
          Home: 0,
          End: max,
        };
        if (e.key === 'Escape') {
          if (len > 0) lock(false);
          return;
        }
        if (!(e.key in to)) return;
        e.preventDefault();
        set(to[e.key]);
        // a blade moved by keyboard stays out, as if a thumb held the lock
        if (len > 0 && !locked) {
          locked = true;
          aria();
          this.emit('lock', { locked, length: len });
        }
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
