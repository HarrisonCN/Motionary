import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { frameOnce } from './fling-kit-19';
import { DITHER_SHAPES, bayerMatrix, ditherPick, gradientAt, parseColorList, parseRgb } from './inspired-kit-21';
import css from './inspired-kit-21.css?raw';

/**
 * A gradient drawn the way 1-bit and retro game art draws one: only the colours you list, blended by an ordered
 * (Bayer) dither pattern of chunky pixels instead of smooth steps, and drifting slowly while in view. Use it as the
 * background of a card or a hero: its children sit on top. It is drawn on a small canvas scaled up with crisp
 * pixels; without canvas it falls back to a smooth CSS gradient of the same colours. Decorative unless it has a
 * `label`. Under reduced motion, `paused` or `speed="0"` it stands still.
 *
 * Attributes: `colors` (2–8 comma-separated colours, dark to light), `shape` (linear, radial, conic; linear),
 * `angle` (degrees, CSS convention; 160), `pixel` (size of a dither pixel in CSS px; 1–24; 4), `matrix` (2, 4 or 8;
 * 4), `speed` (drift; 0–3; 0.35), `paused`, `label` (makes it an image with that name). Corner radius:
 * `--usa-dither-radius`. Methods: `redraw()`.
 */
export interface UsaDitherGradientElement extends UsaElement {
  redraw(): void;
}

export function defineDitherGradient(tag = 'usa-dither-gradient'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DitherGradient extends Base {
    static get observedAttributes(): string[] {
      return ['colors', 'shape', 'angle', 'pixel', 'matrix', 'speed', 'paused', 'label'];
    }
    private _redraw: (() => void) | null = null;
    redraw(): void {
      this._redraw?.();
    }
    mount(): void {
      const colors = parseColorList(this.getAttribute('colors'));
      const shape = (DITHER_SHAPES as readonly string[]).includes(this.str('shape', 'linear')) ? this.str('shape', 'linear') : 'linear';
      const angle = this.num('angle', 160);
      const pixel = Math.round(Math.min(24, Math.max(1, this.num('pixel', 4))));
      const size = this.num('matrix', 4) >= 8 ? 8 : this.num('matrix', 4) >= 4 ? 4 : 2;
      const speed = Math.min(3, Math.max(0, this.num('speed', 0.35)));
      const paused = this.flag('paused');
      const label = this.getAttribute('label');

      const canvas = make('canvas', 'usa-xk usa-dither');
      if (label) {
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', label);
      } else canvas.setAttribute('aria-hidden', 'true');
      this.prepend(canvas);
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
      if (!ctx) {
        // no canvas (old engines, some test DOMs): the same colours as a smooth gradient
        const stops = colors.join(', ');
        this.style.backgroundImage =
          shape === 'radial' ? `radial-gradient(circle, ${stops})` : shape === 'conic' ? `conic-gradient(from ${angle}deg, ${stops}, ${colors[0]})` : `linear-gradient(${angle}deg, ${stops})`;
        this.setAttribute('data-fallback', '');
        this._redraw = () => undefined;
        this.onCleanup(() => {
          canvas.remove();
          this.style.backgroundImage = '';
          this.removeAttribute('data-fallback');
          this._redraw = null;
        });
        return;
      }
      // the browser resolves any CSS colour (names, hsl(), oklch() …) through fillStyle; parseRgb reads the result
      const rgb = colors.map((c) => {
        ctx.fillStyle = '#000';
        ctx.fillStyle = c;
        const hex = String(ctx.fillStyle);
        return parseRgb(hex) ?? parseRgb(c) ?? [0, 0, 0];
      });
      const matrix = bayerMatrix(size);
      let image: ImageData | null = null;
      let w = 0;
      let h = 0;
      let phase = 0;
      const paint = () => {
        if (!image) return;
        const d = image.data;
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const t = gradientAt(shape, x + 0.5, y + 0.5, w, h, angle, phase);
            const c = rgb[ditherPick(t, rgb.length, matrix[(y % size) * size + (x % size)])];
            const i = (y * w + x) * 4;
            d[i] = c[0];
            d[i + 1] = c[1];
            d[i + 2] = c[2];
            d[i + 3] = 255;
          }
        ctx.putImageData(image, 0, 0);
      };
      const fit = () => {
        // at most 320 × 320 dither pixels: a big hero gets bigger pixels instead of a slower frame
        const cw = Math.max(1, Math.ceil((this.clientWidth || 320) / pixel));
        const ch = Math.max(1, Math.ceil((this.clientHeight || 180) / pixel));
        const k = Math.max(1, Math.max(cw, ch) / 320);
        const nw = Math.max(1, Math.round(cw / k));
        const nh = Math.max(1, Math.round(ch / k));
        if (nw === w && nh === h && image) return;
        w = canvas.width = nw;
        h = canvas.height = nh;
        image = ctx.createImageData(w, h);
        paint();
      };
      const resize = frameOnce(fit, this);
      this.onCleanup(resize.cancel);
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => resize.ask());
        ro.observe(this);
        this.onCleanup(() => ro.disconnect());
      }
      fit();

      let stop: (() => void) | undefined;
      const rest = () => {
        stop?.();
        stop = undefined;
      };
      const run = () => {
        if (stop || this.reduced || paused || !speed) return;
        let acc = 0;
        stop = onFrame((_t, dt) => {
          phase += (dt / 1000) * speed * 0.25;
          // a dither field reads as pixel art: about 20 updates a second is plenty and keeps it cheap
          acc += dt;
          if (acc < 50) return;
          acc = 0;
          paint();
        }, this);
      };
      this.inView((v) => (v ? run() : rest()));
      this._redraw = () => {
        w = h = 0;
        fit();
      };
      this.onCleanup(() => {
        rest();
        canvas.remove();
        this._redraw = null;
      });
    }
  }, { id: 'inspired-kit-21', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
