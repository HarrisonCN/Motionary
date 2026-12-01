import { caf, defineElement, onFrame, raf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { pluckBend, stringFreq, stringPath, stringSwing, swingPath } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A string stretched between two pins that you can pull and let go: held, it runs straight from each pin to the point
 * you hold it at (and resists more the further you pull); let go, it swings back and forth through its line, dying
 * away like a plucked string. Enter or Space plucks it from the keyboard, and `pluck(strength)` from script. A focusable
 * `button` named by `label`; the swing itself is decorative. Under reduced motion it springs straight back.
 *
 * Attributes: `label` (accessible name; Pluck the string), `tension` (0.2–3, 1: higher swings faster), `max` (how far
 * it can be pulled, px; 60), `disabled`, `haptics`. Colour: `--usa-estring-color`; pins: `--usa-estring-pin`.
 * Events: `usa:pluck` ({ strength }) when it is let go or plucked, 0–1. Method: `pluck(strength?)`.
 */
export interface UsaElasticStringElement extends UsaElement {
  pluck(strength?: number): void;
}

export function defineElasticString(tag = 'usa-elastic-string'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ElasticString extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'tension', 'max', 'disabled', 'haptics'];
    }
    private _pluck: ((s: number) => void) | null = null;
    pluck(strength = 0.7): void {
      this._pluck?.(strength);
    }
    mount(): void {
      const max = Math.min(160, Math.max(10, this.num('max', 60)));
      const freq = stringFreq(this.num('tension', 1));
      const disabled = this.flag('disabled');
      const root = make('div', 'usa-umk usa-estr');
      root.setAttribute('role', 'button');
      root.setAttribute('aria-label', this.str('label', 'Pluck the string'));
      if (disabled) root.setAttribute('aria-disabled', 'true');
      else root.tabIndex = 0;
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'usa-estr-svg');
      const line = document.createElementNS(SVG, 'path');
      line.setAttribute('class', 'usa-estr-line');
      const pins = [0, 1].map(() => {
        const c = document.createElementNS(SVG, 'circle');
        c.setAttribute('class', 'usa-estr-pin');
        c.setAttribute('r', '4');
        return c;
      });
      svg.append(line, ...pins);
      root.append(svg);
      this.append(root);

      let w = 200;
      let h = 120;
      const mid = () => h / 2;
      const layout = () => {
        w = Math.max(40, root.clientWidth || 200);
        h = Math.max(40, root.clientHeight || 120);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        pins[0].setAttribute('cx', '0');
        pins[1].setAttribute('cx', String(w));
        for (const p of pins) p.setAttribute('cy', String(mid()));
      };
      const flat = () => line.setAttribute('d', swingPath(w, mid(), 0));
      let stop: (() => void) | undefined;
      const still = () => {
        stop?.();
        stop = undefined;
      };
      // let go from `amp` px: swing, dying away; the arch starts where the pull was
      const release = (amp: number) => {
        still();
        const strength = Math.min(1, Math.abs(amp) / max);
        if (this.reduced || !amp) {
          flat();
        } else {
          let t0 = 0;
          stop = onFrame((t) => {
            if (!t0) t0 = t;
            const a = stringSwing(amp, t - t0, freq);
            line.setAttribute('d', swingPath(w, mid(), a));
            if (t - t0 > 2200 || (t - t0 > 300 && Math.abs(a) < 0.2 && Math.abs(stringSwing(amp, t - t0 + 40, freq)) < 0.2)) {
              still();
              flat();
            }
          }, this);
        }
        if (strength > 0.05) tick(this, Math.round(6 + strength * 10));
        this.emit('pluck', { strength: Math.round(strength * 100) / 100 });
      };
      this._pluck = (s: number) => {
        if (disabled) return;
        const k = Math.min(1, Math.max(0, Number.isFinite(s) ? s : 0.7));
        release(-k * max);
      };

      let drag: { id: number; top: number; left: number; bend: number; at: number } | null = null;
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        still();
        layout();
        const r = root.getBoundingClientRect();
        drag = { id: e.pointerId, top: r.top, left: r.left, bend: 0, at: 0.5 };
        try {
          root.setPointerCapture?.(e.pointerId);
        } catch {
          /* not capturable (synthetic event) */
        }
        e.preventDefault();
      });
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.at = (e.clientX - drag.left) / w;
        drag.bend = pluckBend(e.clientY - drag.top - mid(), max);
        line.setAttribute('d', stringPath(w, mid(), drag.bend, drag.at));
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { bend } = drag;
        drag = null;
        release(bend);
      };
      this.listen(root, 'pointerup', end);
      this.listen(root, 'pointercancel', end);
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!e.repeat) this._pluck?.(0.7);
      });
      layout();
      flat();
      if (typeof ResizeObserver !== 'undefined') {
        // measured on the next frame, so a resize never re-enters the observer's own loop
        let pending = 0;
        const ro = new ResizeObserver(() => {
          if (pending) return;
          pending = raf(() => {
            pending = 0;
            layout();
            if (!stop && !drag) flat();
          });
        });
        ro.observe(root);
        this.onCleanup(() => {
          ro.disconnect();
          if (pending) caf(pending);
        });
      }
      this.onCleanup(() => {
        still();
        root.remove();
        this._pluck = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
