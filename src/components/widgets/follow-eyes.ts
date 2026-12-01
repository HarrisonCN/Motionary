import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings } from './micro-kit-16';
import { blinkGap, lidAt, lookAt } from './toy-kit-24';
import css from './toy-kit-24.css?raw';

/**
 * A pair (or a row) of round eyes that watch the pointer wherever it goes on the page, each pupil turning on its own so
 * they converge on things close by. Now and then they blink; when the pointer comes right up to them they open wide in
 * surprise. Drop them beside a form field, a mascot or an empty state. Decorative unless given a `label`, then it is an
 * image with that name. Under reduced motion the pupils look straight ahead and nothing blinks.
 *
 * Attributes: `count` (how many eyes, 1–6; 2), `label` (makes it `role="img"` with that name), `lazy` (only watch the
 * pointer while it is over the eyes), `feel`.
 * Size: `--usa-eye-size`; colours: `--usa-eye-white`, `--usa-eye-ring`, `--usa-eye-pupil`, `--usa-eye-lid`.
 * Events: `usa:blink` ({ auto }), auto false when `blink()` asked for it. Methods: `blink()`, `lookAt(x, y)` (client coordinates).
 */
export interface UsaFollowEyesElement extends UsaElement {
  blink(): void;
  lookAt(x: number, y: number): void;
}

export function defineFollowEyes(tag = 'usa-follow-eyes'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FollowEyes extends Base {
    static get observedAttributes(): string[] {
      return ['count', 'label', 'lazy', 'feel'];
    }
    private _api: { blink: () => void; look: (x: number, y: number) => void } | null = null;
    blink(): void {
      this._api?.blink();
    }
    lookAt(x: number, y: number): void {
      this._api?.look(x, y);
    }
    mount(): void {
      const n = Math.min(6, Math.max(1, Math.round(this.num('count', 2))));
      const label = this.str('label', '');

      const root = make('span', 'usa-toy usa-eyes');
      if (label) {
        root.setAttribute('role', 'img');
        root.setAttribute('aria-label', label);
      } else root.setAttribute('aria-hidden', 'true');
      const balls = Array.from({ length: n }, () => {
        const ball = make('span', 'usa-eyes-ball');
        const pupil = make('span', 'usa-eyes-pupil');
        const lid = make('span', 'usa-eyes-lid');
        ball.append(pupil, lid);
        return { ball, pupil, lid };
      });
      root.append(...balls.map((b) => b.ball));
      this.append(root);

      const init: Record<string, number> = { wide: 1 };
      balls.forEach((_, i) => {
        init[`x${i}`] = 0;
        init[`y${i}`] = 0;
      });
      const group = hostSprings(this, init, (v) => {
        balls.forEach((b, i) => {
          b.pupil.style.setProperty('--px', `${Math.round(v[`x${i}`] * 100) / 100}px`);
          b.pupil.style.setProperty('--py', `${Math.round(v[`y${i}`] * 100) / 100}px`);
          b.ball.style.setProperty('--wide', String(Math.round(v.wide * 1000) / 1000));
        });
      });

      let wide = false;
      const look = (x: number, y: number) => {
        if (this.reduced) return;
        const targets: Record<string, number> = {};
        let near = Infinity;
        balls.forEach((b, i) => {
          const r = b.ball.getBoundingClientRect();
          const size = r.width || 36;
          const dx = x - (r.left + r.width / 2);
          const dy = y - (r.top + r.height / 2);
          near = Math.min(near, Math.hypot(dx, dy) / size);
          const p = lookAt(dx, dy, size * 0.26);
          targets[`x${i}`] = p.x;
          targets[`y${i}`] = p.y;
        });
        group.set(targets, { spring: 'snappy' });
        const close = near < 1.1;
        if (close !== wide) {
          wide = close;
          group.set({ wide: close ? 1.12 : 1 }, { spring: close ? 'pop' : 'gentle' });
        }
      };

      let blinking: (() => void) | undefined;
      let timer = 0;
      const shut = (v: number) => balls.forEach((b) => b.lid.style.setProperty('--lid', String(Math.round(v * 100) / 100)));
      const blink = (auto: boolean) => {
        if (timer) clearTimeout(timer);
        timer = 0;
        if (!this.isConnected) return;
        this.emit('blink', { auto });
        if (this.reduced) return;
        blinking?.();
        let t0 = 0;
        blinking = onFrame((t) => {
          if (!t0) t0 = t;
          shut(lidAt(t - t0, 180));
          if (t - t0 >= 180) {
            shut(0);
            blinking?.();
            blinking = undefined;
            timer = window.setTimeout(() => blink(true), blinkGap(Math.random()));
          }
        }, this);
      };
      this._api = { blink: () => blink(false), look };

      const target: EventTarget = this.flag('lazy') ? root : document;
      this.listen(target, 'pointermove', (e: PointerEvent) => look(e.clientX, e.clientY));
      if (this.flag('lazy')) this.listen(root, 'pointerleave', () => !this.reduced && group.set(Object.fromEntries(balls.flatMap((_, i) => [[`x${i}`, 0], [`y${i}`, 0]])), { spring: 'gentle' }));
      if (!this.reduced) timer = window.setTimeout(() => blink(true), blinkGap(Math.random()));

      this.onCleanup(() => {
        if (timer) clearTimeout(timer);
        blinking?.();
        group.stop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
