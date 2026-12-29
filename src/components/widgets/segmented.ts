import { defineElement, raf, caf, type UsaElement } from '../base';
import { ownChildren, arrowIndex, clampN } from './shared';
import { pressFeel } from '../physics/press-feel';
import css from './segmented.css?raw';

/**
 * `<usa-segmented>` (6.7) — a segmented control (iOS style): a thumb slides
 * under the chosen segment with a spring and stretches while it travels;
 * the chosen label scales up slightly. Children are the segments (buttons
 * or any element). It is a radio group (`role="radiogroup"`, arrow keys,
 * Home / End, roving tabindex). `value` is the selected index; `usa:change`
 * (`{ value, label }`). `variant="ios | pill | outline"`. Reduced motion:
 * the thumb jumps.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): the thumb's position and width ride springs, so a second pick catches
 * it mid-flight; it stretches in proportion to its speed and settles back as it slows, rather than playing a fixed
 * keyframe stretch. You can drag the thumb along the track and it stays under your finger, then lands on the nearest
 * segment. Lit from the top left: a recessed track and a raised thumb with a contact and an ambient shadow. The default
 * accent is the Motionary cobalt; tags, attributes, events and CSS variables are unchanged.
 */
export interface UsaSegmentedElement extends UsaElement {
  value: number;
  readonly segments: HTMLElement[];
}

export const SEGMENTED_VARIANTS = ['ios', 'pill', 'outline'] as const;

/** The thumb's spring (position and width; about 3 % overshoot). */
export const SEGMENTED_SPRING = { stiffness: 320, damping: 30 } as const;

/** How much the thumb stretches (extra width, px) at speed `v` px/s: grows with speed, at most a third of its width. */
export const segStretch = (v: number, w: number): number => Math.min(w / 3, Math.abs(v) * 0.045);

/** The segment whose middle is nearest `x` (the thumb's middle). */
export function nearestSegment(x: number, mids: number[]): number {
  let best = 0;
  mids.forEach((m, i) => {
    if (Math.abs(m - x) < Math.abs(mids[best] - x)) best = i;
  });
  return best;
}

export function defineSegmented(tag = 'usa-segmented'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaSegmented extends Base {
        static get observedAttributes(): string[] {
          return ['variant', 'label', 'value'];
        }
        private _segs: HTMLElement[] = [];
        private _v = 0;
        private _thumb: HTMLElement | null = null;

        get segments(): HTMLElement[] {
          return this._segs;
        }
        get value(): number {
          return this._v;
        }
        set value(v: number) {
          this.select(v, false);
        }

        mount(): void {
          const v = this.str('variant', 'ios');
          this.dataset.variant = (SEGMENTED_VARIANTS as readonly string[]).includes(v) ? v : 'ios';
          this.setAttribute('role', 'radiogroup');
          if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.str('label', 'Options'));
          this._segs = ownChildren(this);
          if (!this.querySelector(':scope > .usa-seg-thumb')) {
            const t = document.createElement('span');
            t.className = 'usa-seg-thumb';
            t.setAttribute('aria-hidden', 'true');
            t.setAttribute('data-usa-part', '');
            this.prepend(t);
          }
          this._thumb = this.querySelector('.usa-seg-thumb');
          const pre = this._segs.findIndex((s) => s.hasAttribute('selected') || s.getAttribute('aria-checked') === 'true');
          this._v = clampN(pre >= 0 ? pre : this.num('value', 0) | 0, 0, Math.max(0, this._segs.length - 1));
          this._segs.forEach((s, i) => {
            s.classList.add('usa-seg-item');
            s.setAttribute('role', 'radio');
            this.listen(s, 'click', () => !this._skip && this.select(i, true));
            this.listen(s, 'keydown', (e: KeyboardEvent) => {
              const j = arrowIndex(e, i, this._segs.length);
              if (j < 0) return;
              e.preventDefault();
              this.select(j, true);
              this._segs[j].focus();
            });
          });
          // 18.1 press feel: the pressed segment sinks and settles on spring.alive (not on a 17 page)
          pressFeel(this, (e) => (e.target as Element | null)?.closest?.('.usa-seg-item') ?? null);
          this.sync(false);
          this.onCleanup(() => {
            if (this._frame) caf(this._frame);
            this._frame = 0;
          });
          // 18.11: drag the thumb from the chosen segment; it follows the finger and lands on the nearest segment
          let down = -1, startX = 0, startTx = 0, dragging = false;
          this.listen(this, 'pointerdown', (e: PointerEvent) => {
            const item = (e.target as Element | null)?.closest?.('.usa-seg-item');
            const i = item ? this._segs.indexOf(item as HTMLElement) : -1;
            if (i !== this._v || (e.button ?? 0) !== 0) return;
            down = i;
            dragging = false;
            startX = e.clientX;
            startTx = this._x;
          });
          this.listen(this, 'pointermove', (e: PointerEvent) => {
            if (down < 0) return;
            if (!dragging && Math.abs(e.clientX - startX) < 5) return;
            if (!dragging) {
              dragging = true;
              try {
                this.setPointerCapture?.(e.pointerId ?? 1);
              } catch {
                /* synthetic */
              }
            }
            const last = this._segs[this._segs.length - 1];
            const max = last ? last.offsetLeft + last.offsetWidth - this._w : this._x;
            const min = this._segs[0]?.offsetLeft ?? 0;
            this._held = true;
            this._x = Math.min(max, Math.max(min, startTx + e.clientX - startX));
            this._xv = 0;
            this.run();
          });
          const up = () => {
            if (down < 0) return;
            down = -1;
            if (!dragging) return;
            this._held = false;
            this._skip = true;
            const mids = this._segs.map((s) => s.offsetLeft + s.offsetWidth / 2);
            const j = nearestSegment(this._x + this._w / 2, mids);
            if (j !== this._v) this.select(j, true);
            else this.run();
            setTimeout(() => (this._skip = false), 0);
          };
          this.listen(this, 'pointerup', up);
          this.listen(this, 'pointercancel', up);
          if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver(() => this.place(false));
            ro.observe(this);
            this.onCleanup(() => ro.disconnect());
          }
        }

        private sync(animate: boolean): void {
          this._segs.forEach((s, i) => {
            s.setAttribute('aria-checked', String(i === this._v));
            s.tabIndex = i === this._v ? 0 : -1;
            s.toggleAttribute('data-selected', i === this._v);
          });
          this.place(animate);
        }

        private _x = 0;
        private _xv = 0;
        private _w = 0;
        private _wv = 0;
        private _held = false;
        private _skip = false;
        private _frame = 0;
        private _placed = false;

        /** Draw the thumb at `_x` / `_w`, stretched by its speed (to the side it is going) and a touch flatter. */
        private paint(): void {
          const t = this._thumb;
          if (!t) return;
          const extra = segStretch(this._xv, this._w);
          const x = this._xv < 0 ? this._x - extra * 0.6 : this._x - extra * 0.4;
          t.style.left = `${Math.round(x * 100) / 100}px`;
          t.style.width = `${Math.round((this._w + extra) * 100) / 100}px`;
          t.style.setProperty('--usa-seg-squash', String(Math.round((1 - Math.min(0.08, extra / Math.max(1, this._w) * 0.24)) * 1000) / 1000));
        }

        private run(): void {
          if (this.reduced || typeof requestAnimationFrame === 'undefined') {
            const s = this._segs[this._v];
            if (s && !this._held) {
              this._x = s.offsetLeft;
              this._w = s.offsetWidth;
            }
            this._xv = this._wv = 0;
            this.paint();
            return;
          }
          if (this._frame) return;
          let last = 0;
          const step = (now: number) => {
            this._frame = 0;
            const dt = Math.min(64, last ? now - last : 16);
            last = now;
            const s = this._segs[this._v];
            if (!s) return;
            // read each frame: a new pick, a resize or a drag changes where the thumb is going
            const tx = s.offsetLeft, tw = s.offsetWidth;
            let left = dt / 1000;
            while (left > 1e-9) {
              const h = Math.min(0.004, left);
              if (!this._held) {
                this._xv += (-SEGMENTED_SPRING.stiffness * (this._x - tx) - SEGMENTED_SPRING.damping * this._xv) * h;
                this._x += this._xv * h;
              }
              this._wv += (-SEGMENTED_SPRING.stiffness * (this._w - tw) - SEGMENTED_SPRING.damping * this._wv) * h;
              this._w += this._wv * h;
              left -= h;
            }
            const rest = !this._held && Math.abs(this._x - tx) < 0.2 && Math.abs(this._xv) < 4 && Math.abs(this._w - tw) < 0.2 && Math.abs(this._wv) < 4;
            if (rest) {
              this._x = tx;
              this._w = tw;
              this._xv = this._wv = 0;
              this.paint();
              return;
            }
            this.paint();
            this._frame = raf(step, this);
          };
          this._frame = raf(step, this);
        }

        private place(animate: boolean): void {
          const s = this._segs[this._v];
          const t = this._thumb;
          if (!s || !t) return;
          if (!animate || !this._placed || !this._w) {
            if (!this._held) {
              this._x = s.offsetLeft;
              this._w = s.offsetWidth;
              this._xv = this._wv = 0;
            }
            this._placed = !!s.offsetWidth;
            this.paint();
            return;
          }
          this.run();
        }

        changed(name: string): void {
          // 13.1.0: `value` is observed — setting it selects that segment (a re-mount kept the previous selection)
          if (name === 'value') this.select(this.num('value', 0), false);
          else super.changed(name);
        }

        select(i: number, user: boolean): void {
          const v = clampN(i | 0, 0, Math.max(0, this._segs.length - 1));
          if (v === this._v) return;
          this._v = v;
          this.sync(true);
          if (user) this.emit('change', { value: v, label: this._segs[v]?.textContent?.trim() || '' });
        }
      }
      return UsaSegmented as unknown as CustomElementConstructor;
    },
    { id: 'segmented', text: css }
  );
}
