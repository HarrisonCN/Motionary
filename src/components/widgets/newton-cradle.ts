import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { cradleClicks, cradleLift, cradleSwing } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * A Newton's cradle: a row of steel balls on strings. Press it and the left ball swings in, the click passes through
 * the middle balls and the ball at the other end swings out, back and forth, each swing a little lower until it is
 * still. Drag either end ball out and let go to choose how hard it swings. The cradle is a `button` (Enter or Space
 * swings it). Under reduced motion it doesn't move, but still reports the swing.
 *
 * Attributes: `count` (balls, 3–7; 5), `amp` (how far a press lifts the end ball, degrees; 32), `label` (the button's
 * name; Swing the cradle), `disabled`, `haptics`.
 * Size: `--usa-cradle-ball`, `--usa-cradle-len`; colour `--usa-cradle-color`, `--usa-desk-metal`.
 * Events: `usa:swing` ({ amp }) when an end ball is let go, `usa:settle` ({ clicks }) once it is still.
 * Property: `swinging`. Method: `swing(amp?)`.
 */
export interface UsaNewtonCradleElement extends UsaElement {
  readonly swinging: boolean;
  swing(amp?: number): void;
}

export function defineNewtonCradle(tag = 'usa-newton-cradle'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class NewtonCradle extends Base {
    static get observedAttributes(): string[] {
      return ['count', 'amp', 'label', 'disabled', 'haptics'];
    }
    private _api: { swing: (amp?: number) => void; swinging: () => boolean } | null = null;
    get swinging(): boolean {
      return this._api?.swinging() ?? false;
    }
    swing(amp?: number): void {
      this._api?.swing(amp);
    }
    mount(): void {
      const n = Math.min(7, Math.max(3, Math.round(this.num('count', 5))));
      const amp = Math.min(60, Math.max(8, this.num('amp', 32)));
      const disabled = this.flag('disabled');

      const root = make('button', 'usa-desk usa-cradle') as HTMLButtonElement;
      root.type = 'button';
      root.setAttribute('aria-label', this.str('label', 'Swing the cradle'));
      root.style.setProperty('--n', String(n));
      if (disabled) root.disabled = true;
      const arms = Array.from({ length: n }, (_, i) => {
        const arm = make('span', 'usa-cradle-arm');
        arm.setAttribute('aria-hidden', 'true');
        arm.style.setProperty('--i', String(i));
        if (i === 0 || i === n - 1) arm.dataset.end = i ? 'right' : 'left';
        arm.append(make('span', 'usa-cradle-ball'));
        root.append(arm);
        return arm;
      });
      this.append(root);

      // angles in degrees, positive to the right; CSS turns the other way round
      const pose = (left: number, right: number) => {
        arms[0].style.setProperty('--a', `${-left}deg`);
        arms[n - 1].style.setProperty('--a', `${-right}deg`);
      };

      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      let moving = false;

      const release = (a: number) => {
        if (disabled) return;
        const A = Math.round(Math.max(-60, Math.min(60, a)) * 10) / 10;
        if (!A) return;
        stopLoop();
        this.emit('swing', { amp: A });
        if (this.reduced) {
          pose(0, 0);
          this.emit('settle', { clicks: 0 });
          return;
        }
        moving = true;
        let t0 = 0;
        let heard = 0;
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          const s = cradleSwing(t - t0, A);
          pose(s.left, s.right);
          const c = cradleClicks(t - t0);
          if (c > heard && !s.done) {
            heard = c;
            tick(this, 4);
          }
          if (s.done) {
            stopLoop();
            pose(0, 0);
            moving = false;
            this.emit('settle', { clicks: heard });
          }
        }, this);
      };

      this._api = {
        swing: (a?: number) => release(typeof a === 'number' && Number.isFinite(a) ? a : amp),
        swinging: () => moving,
      };

      // drag an end ball out, then let go
      let drag: { side: 'left' | 'right'; x0: number; a: number } | null = null;
      let dragged = false;
      // the string's length to the middle of the ball (jsdom has no layout: 110 px)
      const len = () => {
        const ball = arms[0].firstElementChild as HTMLElement | null;
        return arms[0].offsetHeight ? arms[0].offsetHeight - (ball?.offsetHeight || 0) / 2 : 110;
      };
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        const arm = (e.target as Element).closest?.('[data-end]') as HTMLElement | null;
        if (!arm) return;
        stopLoop();
        moving = false;
        pose(0, 0);
        drag = { side: arm.dataset.end as 'left' | 'right', x0: e.clientX, a: 0 };
        dragged = false;
        root.setPointerCapture?.(e.pointerId);
      });
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x0;
        if (Math.abs(dx) > 4) dragged = true;
        const a = cradleLift(dx, len());
        // an end ball only lifts outwards
        drag.a = drag.side === 'left' ? Math.min(0, a) : Math.max(0, a);
        if (!this.reduced) pose(drag.side === 'left' ? drag.a : 0, drag.side === 'right' ? drag.a : 0);
      });
      const end = () => {
        if (!drag) return;
        const a = drag.a;
        drag = null;
        if (dragged && Math.abs(a) >= 3) release(-a);
        else if (dragged) pose(0, 0);
      };
      this.listen(root, 'pointerup', end);
      this.listen(root, 'pointercancel', () => {
        drag = null;
        dragged = false;
        if (!moving) pose(0, 0);
      });
      // a press, Enter or Space; the click that ends a drag has already let the ball go
      this.listen(root, 'click', () => {
        if (dragged) {
          dragged = false;
          return;
        }
        release(amp);
      });

      this.onCleanup(() => {
        stopLoop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
