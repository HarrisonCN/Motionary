import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import css from './peel-button-18.css?raw';

/**
 * A button still in its protective film (18.0, after 观默 @guanmo_ai, 2026-12-08). The film has a lifted corner; drag
 * it, or just press the button, and the film curls back off the face from that corner and falls away, leaving a fresh
 * button that then works as a normal one (press it and it says Saved). `reset()` puts a new film on.
 * Under reduced motion the film fades out instead of curling.
 *
 * Attributes: `label` (Save), `done-label` (Saved), `peeled` (start without the film), `haptics`.
 * Events: `usa:peel` ({}) when the film comes off, `usa:press` ({ label }) on each press after that.
 * Methods: `reset()`.
 */
export interface UsaPeelButtonElement extends UsaElement {
  reset(): void;
}

export function definePeelButton(tag = 'usa-peel-button'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PeelButton extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'done-label', 'peeled', 'haptics'];
    }
    private _reset: (() => void) | null = null;
    reset(): void {
      this._reset?.();
    }
    mount(): void {
      const label = this.str('label', 'Save');
      const doneLabel = this.str('done-label', 'Saved');
      const root = make('span', 'usa-pb');
      const b = make('button', 'usa-pb-btn') as HTMLButtonElement;
      b.type = 'button';
      const face = make('span', 'usa-pb-face');
      const text = make('span', 'usa-pb-text', label);
      face.append(make('span', 'usa-pb-ic'), text);
      const film = make('span', 'usa-pb-film');
      film.setAttribute('aria-hidden', 'true');
      film.append(make('span', 'usa-pb-shine'), make('span', 'usa-pb-corner'));
      b.append(face, film);
      root.append(b);
      this.append(root);
      let peeled = this.flag('peeled');
      let p = peeled ? 1 : 0;
      let stop: (() => void) | null = null;
      let saved: ReturnType<typeof setTimeout> | undefined;
      const set = (v: number) => {
        p = Math.max(0, Math.min(1, v));
        root.style.setProperty('--pp', p.toFixed(3));
      };
      const sync = () => {
        root.toggleAttribute('data-peeled', peeled);
        b.setAttribute('aria-label', peeled ? label : `${label} (in its wrapping, press to unwrap)`);
      };
      set(p);
      sync();
      const finish = () => {
        stop?.();
        stop = null;
        if (this.reduced) {
          set(1);
        } else {
          const from = p;
          let t0 = -1;
          stop = onFrame((t: number) => {
            if (t0 < 0) t0 = t;
            const k = Math.min(1, (t - t0) / 520);
            set(from + (1 - from) * (1 - Math.pow(1 - k, 3)));
            if (k >= 1) {
              stop?.();
              stop = null;
            }
          }, root);
        }
        peeled = true;
        sync();
        tick(this, [6, 30, 10]);
        this.emit('peel', {});
      };
      const back = () => {
        stop?.();
        stop = null;
        let t0 = -1;
        const from = p;
        if (this.reduced) return set(0);
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          const k = Math.min(1, (t - t0) / 260);
          set(from * (1 - k));
          if (k >= 1) {
            stop?.();
            stop = null;
          }
        }, root);
      };
      // drag the lifted corner
      let skip = false;
      let drag: { x: number; y: number; w: number; moved: boolean } | null = null;
      this.listen(film, 'pointerdown', (e: PointerEvent) => {
        if (peeled) return;
        const r = b.getBoundingClientRect();
        drag = { x: e.clientX, y: e.clientY, w: Math.max(40, r.width), moved: false };
        film.setPointerCapture?.(e.pointerId);
      });
      this.listen(film, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const d = (drag.x - e.clientX + (e.clientY - drag.y) * 0.6) / drag.w;
        if (Math.abs(d) > 0.03) drag.moved = true;
        set(Math.max(0, d) * 0.9);
      });
      const release = () => {
        if (!drag) return;
        const moved = drag.moved;
        drag = null;
        if (!moved) return;
        skip = true;
        if (p > 0.32) finish();
        else back();
      };
      this.listen(film, 'pointerup', release);
      this.listen(film, 'pointercancel', release);
      this.listen(b, 'click', (e: MouseEvent) => {
        if (skip) {
          skip = false;
          return void e.preventDefault();
        }
        if (!peeled) return finish();
        text.textContent = doneLabel;
        root.setAttribute('data-saved', '');
        tick(this, 8);
        this.emit('press', { label });
        clearTimeout(saved);
        saved = setTimeout(() => {
          text.textContent = label;
          root.removeAttribute('data-saved');
        }, 1600);
      });
      this._reset = () => {
        stop?.();
        stop = null;
        clearTimeout(saved);
        peeled = false;
        text.textContent = label;
        root.removeAttribute('data-saved');
        set(0);
        sync();
      };
      this.onCleanup(() => {
        stop?.();
        clearTimeout(saved);
        this._reset = null;
        root.remove();
      });
    }
  }, { id: 'peel-button-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
