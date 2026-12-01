import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { developLook, ejectAt } from './gadget-kit-26';
import css from './gadget-kit-26.css?raw';

/**
 * An instant camera. Press it and it flashes, then pushes a print out of its slot in small motor steps; the print starts
 * as a flat grey-green and the picture comes up slowly, dark and cool first, the colour last. Wave the print side to
 * side and it develops a little faster. The element's own children are the picture (an image, an emoji, anything); with
 * none it shows a sunset. The camera is a `button`; the caption is read out once the print is ready. Under reduced
 * motion there is no flash and the print is out and developed at once.
 *
 * Attributes: `develop` (seconds; 6), `caption` (written on the print's margin), `label` (the button's name; Take a
 * photo), `disabled`, `haptics`.
 * Size: `--usa-polaroid-width`; colours `--usa-polaroid-body`, `--usa-polaroid-paper`.
 * Events: `usa:snap`, `usa:developed` ({ caption }).
 * Properties: `developed` (0–1). Methods: `snap()`, `reset()`.
 */
export interface UsaPolaroidPrintElement extends UsaElement {
  readonly developed: number;
  snap(): void;
  reset(): void;
}

export function definePolaroidPrint(tag = 'usa-polaroid-print'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PolaroidPrint extends Base {
    static get observedAttributes(): string[] {
      return ['develop', 'caption', 'label', 'disabled', 'haptics'];
    }
    private _source: Node[] | null = null;
    private _api: { snap: () => void; reset: () => void; developed: () => number } | null = null;
    get developed(): number {
      return this._api?.developed() ?? 0;
    }
    snap(): void {
      this._api?.snap();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      if (!this._source) {
        this._source = [...this.childNodes].filter((n) => n.nodeType === 1 || (n.textContent || '').trim());
        [...this.childNodes].forEach((n) => this.removeChild(n));
      }
      const devMs = Math.max(500, this.num('develop', 6) * 1000);
      const disabled = this.flag('disabled');
      const caption = this.str('caption');

      const root = make('div', 'usa-gadget usa-polaroid');
      const camera = make('button', 'usa-polaroid-camera') as HTMLButtonElement;
      camera.type = 'button';
      camera.setAttribute('aria-label', this.str('label', 'Take a photo'));
      if (disabled) camera.disabled = true;
      camera.append(make('span', 'usa-polaroid-stripe'));
      const flash = make('span', 'usa-polaroid-flash');
      const slot = make('div', 'usa-polaroid-slot');
      const print = make('figure', 'usa-polaroid-print');
      const photo = make('div', 'usa-polaroid-photo');
      this._source.forEach((n) => photo.append(n.cloneNode(true)));
      const fog = make('span', 'usa-polaroid-fog');
      fog.setAttribute('aria-hidden', 'true');
      photo.append(fog);
      const cap = make('figcaption', 'usa-polaroid-caption', caption);
      print.append(photo, cap);
      print.hidden = true;
      slot.append(print);
      const live = make('span', 'usa-gadget-sr');
      live.setAttribute('aria-live', 'polite');
      [flash].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      root.append(flash, camera, slot, live);
      this.append(root);

      let out = 0;
      let dev = 0;
      const draw = () => {
        print.style.setProperty('--out', String(out));
        const l = developLook(dev);
        photo.style.setProperty('--fog', String(l.fog));
        photo.style.setProperty('--sat', String(l.sat));
        photo.style.setProperty('--bright', String(l.bright));
        photo.style.setProperty('--warm', String(l.warm));
      };
      draw();

      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      let flashTimer = 0;
      const ready = () => {
        dev = 1;
        draw();
        live.textContent = caption || cap.textContent || '';
        tick(this, [6, 20, 6]);
        this.emit('developed', { caption });
      };
      // a wave of the print side to side gives the chemistry a nudge
      let boost = 0;

      const snap = () => {
        if (disabled) return;
        stopLoop();
        out = 0;
        dev = 0;
        boost = 0;
        live.textContent = '';
        print.hidden = false;
        print.style.removeProperty('--wig');
        tick(this, 12);
        this.emit('snap', {});
        if (this.reduced) {
          out = 1;
          return ready();
        }
        root.toggleAttribute('data-flash', false);
        void root.offsetWidth;
        root.toggleAttribute('data-flash', true);
        clearTimeout(flashTimer);
        flashTimer = window.setTimeout(() => root.toggleAttribute('data-flash', false), 400);
        draw();
        let t0 = 0;
        let last = 0;
        loop = onFrame((t) => {
          if (!t0) t0 = last = t;
          const ms = t - t0;
          out = ejectAt(ms);
          // it starts developing as it comes out
          dev = Math.min(1, dev + (t - last) / devMs + boost);
          boost = 0;
          last = t;
          draw();
          if (out >= 1 && dev >= 1) {
            stopLoop();
            ready();
          }
        }, this);
      };
      const reset = () => {
        stopLoop();
        out = 0;
        dev = 0;
        print.hidden = true;
        live.textContent = '';
        draw();
      };

      this._api = { snap, reset, developed: () => Math.round(dev * 100) / 100 };
      this.listen(camera, 'click', snap);

      let wave: { x: number; dir: number; last: number } | null = null;
      this.listen(print, 'pointerdown', (e: PointerEvent) => {
        if (print.hidden || e.button !== 0) return;
        wave = { x: e.clientX, dir: 0, last: e.clientX };
        print.setPointerCapture?.(e.pointerId);
      });
      this.listen(print, 'pointermove', (e: PointerEvent) => {
        if (!wave) return;
        const dx = e.clientX - wave.last;
        if (Math.abs(dx) < 6) return;
        const dir = Math.sign(dx);
        if (wave.dir && dir !== wave.dir && dev < 1) boost += 0.06;
        wave.dir = dir;
        wave.last = e.clientX;
        if (!this.reduced) print.style.setProperty('--wig', `${Math.max(-6, Math.min(6, (e.clientX - wave.x) * 0.08))}deg`);
      });
      const drop = () => {
        wave = null;
        print.style.removeProperty('--wig');
      };
      this.listen(print, 'pointerup', drop);
      this.listen(print, 'pointercancel', drop);

      this.onCleanup(() => {
        stopLoop();
        clearTimeout(flashTimer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'gadget-kit-26', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
