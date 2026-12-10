import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { fraction, hostSprings, stretch, tick, valueAt } from './micro-kit-16';
import { clamp, numIn, oneOf, rubber } from './glass-kit-33';
import { glassify, glassIcon } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass slider. The track fills in one colour; the thumb is a small glass pill that, while you hold it, opens into a
 * lens that magnifies the fill under it, and drags past an end stretch it a little. Icons at either end (`start-icon`,
 * `end-icon`, e.g. moon and sun) can be pressed to step down or up.
 *
 * Attributes: `label`, `value` (40), `min` (0), `max` (100), `step` (1), `size` (sm 8 · md 12 · lg 18 · xl 26 px track),
 * `color` (#2456e8), `start-icon`, `end-icon`, `show-value`, `name` (a hidden input for forms), `disabled`, `haptics`.
 * Events: `usa:input` ({ value }) while moving, `usa:change` ({ value }) when let go. Property `value`.
 */
export interface UsaGlassSliderElement extends UsaElement {
  value: number;
}

export function defineGlassSlider(tag = 'usa-glass-slider'): CustomElementConstructor | undefined {
  // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
  const ctor = defineElement(tag, (Base) => class GlassSlider extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'min', 'max', 'step', 'size', 'color', 'start-icon', 'end-icon', 'show-value', 'name', 'disabled'];
    }
    private _v = NaN;
    private _setV: ((v: number, emit?: boolean) => void) | null = null;
    get value(): number {
      return Number.isFinite(this._v) ? this._v : this.num('value', 40);
    }
    set value(v: number) {
      if (this._setV) this._setV(Number(v), false);
      else this._v = Number(v);
    }
    mount(): void {
      const min = this.num('min', 0);
      const max = Math.max(min + 1e-9, this.num('max', 100));
      const step = numIn(this.getAttribute('step'), 0, Infinity, 1);
      const label = this.str('label', '');
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md');
      const disabled = this.flag('disabled');
      const root = make('div', 'usa-lg usa-lg-slider');
      root.dataset.size = size;
      root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
      if (disabled) root.dataset.disabled = '';
      const head = make('div', 'usa-lg-slider-head');
      const name = make('span', 'usa-lg-slider-name', label);
      const out = make('output', 'usa-lg-slider-value');
      if (label || this.flag('show-value')) {
        if (label) head.append(name);
        if (this.flag('show-value')) head.append(out);
        root.append(head);
      }
      const row = make('div', 'usa-lg-slider-row');
      const iconBtn = (n: string, dir: number) => {
        const ic = glassIcon(n, 18);
        if (!ic) return null;
        const b = make('button', 'usa-lg-slider-end') as HTMLButtonElement;
        b.type = 'button';
        b.tabIndex = -1;
        b.setAttribute('aria-hidden', 'true');
        b.append(ic);
        this.listen(b, 'click', () => !disabled && set(this.value + dir * Math.max(step, (max - min) / 10), true, true));
        return b;
      };
      const startB = this.getAttribute('start-icon') ? iconBtn(this.getAttribute('start-icon')!, -1) : null;
      const endB = this.getAttribute('end-icon') ? iconBtn(this.getAttribute('end-icon')!, 1) : null;
      const track = make('div', 'usa-lg-slider-track');
      const fill = make('span', 'usa-lg-slider-fill');
      const thumb = make('span', 'usa-lg-glass usa-lg-slider-thumb');
      thumb.setAttribute('role', 'slider');
      thumb.setAttribute('aria-valuemin', String(min));
      thumb.setAttribute('aria-valuemax', String(max));
      if (label) thumb.setAttribute('aria-label', label);
      if (disabled) thumb.setAttribute('aria-disabled', 'true');
      else thumb.tabIndex = 0;
      track.append(fill, thumb);
      if (startB) row.append(startB);
      row.append(track);
      if (endB) row.append(endB);
      root.append(row);
      let input: HTMLInputElement | null = null;
      const field = this.getAttribute('name');
      if (field) {
        input = make('input') as HTMLInputElement;
        input.type = 'hidden';
        input.name = field;
        root.append(input);
      }
      this.append(root);
      const glass = glassify(thumb, { strength: 14, dispersion: 0.1 });

      let group: { velocity(n: string): number } | null = null;
      const sp = hostSprings(thumb, { f: fraction(this.value, min, max), lens: 0, over: 0 }, (v) => {
        root.style.setProperty('--f', clamp(v.f, 0, 1).toFixed(4));
        // the lens stretches along its run, as a drop does
        root.style.setProperty('--st', stretch((group ? group.velocity('f') : 0) * (root.offsetWidth || 280), 0.28, 2600).toFixed(3));
        root.style.setProperty('--lens', v.lens.toFixed(3));
        root.style.setProperty('--over', v.over.toFixed(2));
      });
      group = sp;
      const show = (v: number) => {
        thumb.setAttribute('aria-valuenow', String(v));
        out.textContent = String(v);
        if (input) input.value = String(v);
      };
      const set = (raw: number, emit = true, settle = false) => {
        const v = clamp(valueAt(fraction(raw, min, max), min, max, step), min, max);
        const changed = v !== this._v;
        this._v = v;
        show(v);
        sp.set({ f: fraction(v, min, max) }, { spring: 'snappy' });
        if (changed && emit) {
          tick(this, 4);
          this.emit('input', { value: v });
          if (settle) this.emit('change', { value: v });
        }
      };
      this._setV = (v, emit = false) => set(v, emit);
      this._v = clamp(valueAt(fraction(this.value, min, max), min, max, step), min, max);
      show(this._v);
      sp.jump({ f: fraction(this._v, min, max) });

      let drag: { id: number } | null = null;
      const at = (x: number) => {
        const r = track.getBoundingClientRect();
        return r.width ? (x - r.left) / r.width : 0;
      };
      const move = (e: PointerEvent) => {
        const r = track.getBoundingClientRect();
        const f = at(e.clientX);
        const over = f < 0 ? -rubber(-f * r.width, r.width * 0.4) : f > 1 ? rubber((f - 1) * r.width, r.width * 0.4) : 0;
        sp.set({ over }, { spring: 'drag' });
        const v = clamp(valueAt(f, min, max, step), min, max);
        if (v !== this._v) {
          this._v = v;
          show(v);
          tick(this, 3);
          this.emit('input', { value: v });
        }
        sp.jump({ f: clamp(f, 0, 1) });
      };
      this.listen(track, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { id: e.pointerId };
        try {
          track.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic */
        }
        root.dataset.held = '';
        sp.set({ lens: 1 }, { spring: 'pop' });
        thumb.focus({ preventScroll: true });
        move(e);
        e.preventDefault();
      });
      this.listen(track, 'pointermove', (e: PointerEvent) => drag && e.pointerId === drag.id && move(e));
      const up = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        delete root.dataset.held;
        sp.set({ lens: 0, over: 0, f: fraction(this._v, min, max) }, { spring: 'release' });
        this.emit('change', { value: this._v });
      };
      this.listen(track, 'pointerup', up);
      this.listen(track, 'pointercancel', up);
      this.listen(thumb, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const big = Math.max(step, (max - min) / 10);
        const k = e.key;
        const nv =
          k === 'ArrowRight' || k === 'ArrowUp' ? this._v + step
          : k === 'ArrowLeft' || k === 'ArrowDown' ? this._v - step
          : k === 'PageUp' ? this._v + big
          : k === 'PageDown' ? this._v - big
          : k === 'Home' ? min
          : k === 'End' ? max
          : null;
        if (nv === null) return;
        e.preventDefault();
        set(nv, true, true);
      });
      this.onCleanup(() => {
        sp.stop();
        glass.dispose();
        root.remove();
        this._setV = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
