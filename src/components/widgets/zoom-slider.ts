import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { fraction, hostSprings, tick, valueAt } from './micro-kit-16';
import { tickLift, zoomText } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

/**
 * A zoom control drawn as a row of ticks: the ticks near the handle stand up taller, like icons in a dock, and lean in
 * further while you drag; a bubble over the handle reads out the value. Drag or tap anywhere on the row, and the
 * handle springs to the nearest step when you let go. Minus and plus buttons step it from either end. A real `slider`:
 * arrow keys step, Page keys move a tenth, Home and End go to the ends. Under reduced motion the ticks hold still.
 *
 * Attributes: `min` (25), `max` (200), `step` (5), `value` (100), `unit` (%), `ticks` (25), `label` (accessible
 * name; Zoom), `disabled`, `feel`, `haptics`. Colour: `--usa-zoom-color`.
 * Events: `usa:input` ({ value }) while dragging, `usa:change` ({ value }) when it settles. Property: `value`.
 */
export interface UsaZoomSliderElement extends UsaElement {
  value: number;
}

export function defineZoomSlider(tag = 'usa-zoom-slider'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ZoomSlider extends Base {
    static get observedAttributes(): string[] {
      return ['min', 'max', 'step', 'value', 'unit', 'ticks', 'label', 'disabled', 'feel', 'haptics'];
    }
    private _value = 100;
    private _seen?: string | null;
    private _set: ((v: number, user: boolean) => void) | null = null;
    get value(): number {
      return this._value;
    }
    set value(v: number) {
      const n = Number(v);
      if (!Number.isFinite(n)) return;
      if (this._set) this._set(n, false);
      else this._value = n;
    }
    /** `value` moves the handle in place; the other attributes re-render. */
    changed(name: string): void {
      if (this._set && name === 'value') {
        const v = this.getAttribute('value');
        if (v === this._seen) return;
        this._seen = v;
        return this._set(this.num('value', this._value), false);
      }
      super.changed(name);
    }
    mount(): void {
      const min = this.num('min', 25);
      const max0 = this.num('max', 200);
      const max = max0 > min ? max0 : min + 1;
      const step = Math.max(0, this.num('step', 5));
      const unit = this.str('unit', '%');
      const count = Math.min(80, Math.max(5, Math.floor(this.num('ticks', 25))));
      const disabled = this.flag('disabled');
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        this._value = this.num('value', 100);
      }
      this._value = valueAt(fraction(this._value, min, max), min, max, step);

      const root = make('div', 'usa-umk usa-zoom');
      const less = make('button', 'usa-zoom-step') as HTMLButtonElement;
      const more = make('button', 'usa-zoom-step') as HTMLButtonElement;
      less.type = more.type = 'button';
      less.textContent = '−';
      more.textContent = '+';
      less.tabIndex = more.tabIndex = -1;
      less.setAttribute('aria-hidden', 'true');
      more.setAttribute('aria-hidden', 'true');
      less.disabled = more.disabled = disabled;
      const track = make('div', 'usa-zoom-track');
      track.setAttribute('role', 'slider');
      track.setAttribute('aria-label', this.str('label', 'Zoom'));
      track.setAttribute('aria-valuemin', String(min));
      track.setAttribute('aria-valuemax', String(max));
      if (disabled) track.setAttribute('aria-disabled', 'true');
      else track.tabIndex = 0;
      const ticks = Array.from({ length: count }, (_, i) => {
        const t = make('span', 'usa-zoom-tick');
        t.style.left = `${Math.round((i / (count - 1)) * 10000) / 100}%`;
        if (i % 5 === 0) t.dataset.major = '';
        track.append(t);
        return t;
      });
      const thumb = make('span', 'usa-zoom-thumb');
      const bubble = make('span', 'usa-zoom-bubble');
      bubble.setAttribute('aria-hidden', 'true');
      thumb.append(bubble);
      track.append(thumb);
      root.append(less, track, more);
      this.append(root);

      const group = hostSprings(this, { f: 0, act: 0 }, (v) => {
        const f = Math.min(1, Math.max(0, v.f));
        thumb.style.left = `${Math.round(f * 10000) / 100}%`;
        const k = this.reduced ? 0 : 0.35 + 0.65 * v.act;
        ticks.forEach((t, i) => t.style.setProperty('--lift', String(Math.round(tickLift(i, count, f, 2 + v.act * 2) * k * 100) / 100)));
        root.style.setProperty('--act', String(Math.round(v.act * 100) / 100));
      });
      group.jump({ f: fraction(this._value, min, max), act: 0 });

      const paint = () => {
        track.setAttribute('aria-valuenow', String(this._value));
        track.setAttribute('aria-valuetext', zoomText(this._value, unit));
        bubble.textContent = zoomText(this._value, unit);
        less.toggleAttribute('data-end', this._value <= min);
        more.toggleAttribute('data-end', this._value >= max);
      };
      const set = (v: number, user: boolean) => {
        const next = valueAt(fraction(v, min, max), min, max, step);
        const was = this._value;
        this._value = next;
        paint();
        const f = fraction(next, min, max);
        if (this.reduced) group.jump({ f });
        else group.set({ f }, { spring: 'snappy' });
        if (next !== was) {
          if (user) tick(this, 5);
          this.emit('change', { value: next });
        }
      };
      this._set = set;
      paint();

      const pos = (e: PointerEvent) => {
        const r = track.getBoundingClientRect();
        return r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0;
      };
      let drag: { id: number; last: number } | null = null;
      this.listen(track, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { id: e.pointerId, last: this._value };
        try {
          track.setPointerCapture?.(e.pointerId);
        } catch {
          /* synthetic event */
        }
        group.set({ act: 1 }, { spring: 'snappy' });
        const f = pos(e);
        if (this.reduced) group.jump({ f });
        else group.set({ f }, { spring: 'drag' });
        e.preventDefault();
      });
      this.listen(track, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const f = pos(e);
        // the handle follows the pointer freely; the value shown is the step it would settle on
        if (this.reduced) group.jump({ f });
        else group.set({ f }, { spring: 'drag' });
        const v = valueAt(f, min, max, step);
        if (v !== drag.last) {
          drag.last = v;
          bubble.textContent = zoomText(v, unit);
          track.setAttribute('aria-valuenow', String(v));
          track.setAttribute('aria-valuetext', zoomText(v, unit));
          tick(this, 3);
          this.emit('input', { value: v });
        }
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        group.set({ act: 0 }, { spring: 'smooth' });
        set(min + Math.min(1, Math.max(0, group.target('f'))) * (max - min), true);
      };
      this.listen(track, 'pointerup', end);
      this.listen(track, 'pointercancel', end);
      const by = (k: number) => set(this._value + k * (step > 0 ? step : (max - min) / 100), true);
      this.listen(less, 'click', () => by(-1));
      this.listen(more, 'click', () => by(1));
      this.listen(track, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const s = step > 0 ? step : (max - min) / 100;
        const page = Math.max(s, (max - min) / 10);
        const to: Record<string, number> = {
          ArrowLeft: this._value - s,
          ArrowDown: this._value - s,
          ArrowRight: this._value + s,
          ArrowUp: this._value + s,
          PageDown: this._value - page,
          PageUp: this._value + page,
          Home: min,
          End: max,
        };
        if (!(e.key in to)) return;
        e.preventDefault();
        set(to[e.key], true);
      });
      this.listen(track, 'focus', () => group.set({ act: 0.6 }, { spring: 'smooth' }));
      this.listen(track, 'blur', () => group.set({ act: 0 }, { spring: 'smooth' }));
      this.onCleanup(() => {
        group.stop();
        root.remove();
        this._set = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
