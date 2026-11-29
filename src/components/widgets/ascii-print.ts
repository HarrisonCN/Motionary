import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { ASCII_SCENES, asciiFrame, asciiRows, parseRamp, pixelLuma, printHead, sceneLuma } from './inspired-kit-21';
import css from './inspired-kit-21.css?raw';

/**
 * An image or a small built-in scene drawn in characters, as an ASCII shader does, that prints itself in: a print
 * head runs down the grid laying the characters down line by line, the freshest lines still flickering before they
 * settle. With `src` it reads the image's pixels (same origin or served with CORS); without it, or when the pixels
 * cannot be read, it shows a lit sphere (`scene="orb"`) or rippling waves (`scene="waves"`) that move slowly while
 * in view. The characters are real text, so they can be selected and copied; screen readers get `label`. Under
 * reduced motion it appears printed at once and the scene stands still.
 *
 * Attributes: `src`, `scene` (orb, waves; orb), `cols` (16–160; 64), `rows` (4–200; from the image or square),
 * `ramp` (characters from empty to dense;  .:-=+*#%@), `invert` (dense characters for dark pixels, on a light
 * ground), `duration` (ms of the print; 300–8000; 1800), `trigger` (view, load, manual; view), `paused` (the
 * scene stands still), `label` (ASCII art). Colours: `--usa-ascii-ground`, `--usa-ascii-ink`.
 * Events: `usa:complete` ({ cols, rows }) when a print ends. Methods: `print()` prints it again, `text()` returns
 * the characters.
 */
export interface UsaAsciiPrintElement extends UsaElement {
  print(): void;
  text(): string;
}

export function defineAsciiPrint(tag = 'usa-ascii-print'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class AsciiPrint extends Base {
    static get observedAttributes(): string[] {
      return ['src', 'scene', 'cols', 'rows', 'ramp', 'invert', 'duration', 'trigger', 'paused', 'label'];
    }
    private _api: { print: () => void; text: () => string } | null = null;
    print(): void {
      this._api?.print();
    }
    text(): string {
      return this._api?.text() ?? '';
    }
    mount(): void {
      const cols = Math.round(Math.min(160, Math.max(16, this.num('cols', 64))));
      const fixedRows = this.getAttribute('rows') !== null ? Math.round(Math.min(200, Math.max(4, this.num('rows', 32)))) : 0;
      const ramp = parseRamp(this.getAttribute('ramp'));
      const invert = this.flag('invert');
      const duration = Math.min(8000, Math.max(300, this.num('duration', 1800)));
      const trigger = ['view', 'load', 'manual'].includes(this.str('trigger', 'view')) ? this.str('trigger', 'view') : 'view';
      const paused = this.flag('paused');
      const sceneName = (ASCII_SCENES as readonly string[]).includes(this.str('scene', 'orb')) ? this.str('scene', 'orb') : 'orb';
      const src = this.str('src').trim();

      const root = make('div', 'usa-xk usa-ascii');
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', this.str('label', 'ASCII art'));
      root.toggleAttribute('data-invert', invert);
      root.style.setProperty('--usa-ascii-cols', String(cols));
      const pre = make('pre', 'usa-ascii-pre');
      pre.setAttribute('aria-hidden', 'true');
      const head = make('div', 'usa-ascii-head');
      head.setAttribute('aria-hidden', 'true');
      root.append(pre, head);
      this.append(root);

      let rows = fixedRows || asciiRows(cols, 1);
      // brightness per cell from the image, or null while the built-in scene is shown
      let pixels: Float32Array | null = null;
      // under reduced motion there is no print: the art is there from the start
      let progress = trigger === 'manual' || this.reduced ? 1 : 0;
      let printing = false;
      let printStart = 0;
      let sceneTime = 0.9;
      let seed = 0;
      let visible = true;
      let last = '';
      let stop: (() => void) | undefined;

      const sample = (u: number, v: number): number => {
        if (pixels) {
          const x = Math.min(cols - 1, Math.floor(u * cols));
          const y = Math.min(rows - 1, Math.floor(v * rows));
          return pixels[y * cols + x] ?? 0;
        }
        // a cell is 0.6 as wide as it is tall: fit the scene's unit square into the grid so the orb stays round
        const w = cols * 0.6;
        const side = Math.min(w, rows);
        return sceneLuma(sceneName, 0.5 + ((u - 0.5) * w) / side, 0.5 + ((v - 0.5) * rows) / side, sceneTime);
      };
      const draw = () => {
        const frame = asciiFrame(sample, cols, rows, ramp, progress, seed, invert);
        if (frame !== last) pre.textContent = last = frame;
        const lh = pre.offsetHeight || 0;
        head.style.setProperty('--usa-ascii-head', `${Math.round(printHead(progress, rows) * lh)}px`);
        root.toggleAttribute('data-printing', printing);
      };
      const moving = () => !pixels && !paused && !this.reduced;
      const rest = () => {
        stop?.();
        stop = undefined;
      };
      const run = () => {
        if (stop || !visible || this.reduced || (!printing && !moving())) return;
        let acc = 0;
        stop = onFrame((t, dt) => {
          if (printing) {
            if (!printStart) printStart = t;
            progress = Math.min(1, (t - printStart) / duration);
            seed = (seed + 1) % 9973;
            if (progress >= 1) {
              printing = false;
              printStart = 0;
              done();
            }
          }
          if (moving()) sceneTime += dt / 1000;
          // characters change at about 24 frames a second, as a terminal would
          acc += dt;
          if (acc >= 41) {
            acc = 0;
            draw();
          }
          if (!printing && !moving()) rest();
        }, this);
      };
      const done = () => {
        progress = 1;
        draw();
        this.emit('complete', { cols, rows });
      };
      const print = () => {
        if (this.reduced) {
          printing = false;
          done();
          return;
        }
        printing = true;
        printStart = 0;
        progress = 0;
        draw();
        rest();
        run();
      };
      let printed = trigger === 'manual';
      // with an image, the print waits for it (or for its failure) so it does not start on the stand-in scene
      let ready = !src || typeof Image === 'undefined';
      let seen = false;
      const begin = () => {
        if (printed || !ready) return;
        printed = true;
        print();
      };
      const settle = () => {
        ready = true;
        if (trigger === 'load' || (trigger === 'view' && seen && visible)) begin();
        draw();
        run();
      };
      this.inView((v) => {
        visible = v;
        if (!v) return rest();
        seen = true;
        if (trigger === 'view') begin();
        run();
      });

      const readImage = (img: HTMLImageElement) => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) return false;
        rows = fixedRows || asciiRows(cols, h / w);
        const canvas = document.createElement('canvas');
        canvas.width = cols;
        canvas.height = rows;
        const ctx = canvas.getContext('2d', { willReadFrequently: true } as CanvasRenderingContext2DSettings) as CanvasRenderingContext2D | null;
        if (!ctx) return false;
        try {
          ctx.drawImage(img, 0, 0, cols, rows);
          const data = ctx.getImageData(0, 0, cols, rows).data;
          const out = new Float32Array(cols * rows);
          for (let i = 0; i < out.length; i++) out[i] = pixelLuma(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]);
          pixels = out;
          return true;
        } catch {
          return false;
        }
      };
      if (src && typeof Image !== 'undefined') {
        const img = new Image();
        img.decoding = 'async';
        if (!/^(data|blob):/.test(src)) img.crossOrigin = 'anonymous';
        const onLoad = () => {
          if (!readImage(img)) {
            pixels = null;
            rows = fixedRows || asciiRows(cols, 1);
            root.setAttribute('data-fallback', '');
            console.warn(`[motionary] <${this.localName}>: could not read the pixels of src "${src}" (another origin without CORS, or no canvas); showing scene="${sceneName}" instead.`);
          }
          settle();
        };
        const onError = () => {
          root.setAttribute('data-fallback', '');
          console.warn(`[motionary] <${this.localName}>: src "${src}" did not load; showing scene="${sceneName}" instead.`);
          settle();
        };
        this.listen(img, 'load', onLoad, { once: true });
        this.listen(img, 'error', onError, { once: true });
        img.src = src;
      }
      if (trigger === 'load') begin();
      this._api = { print, text: () => asciiFrame(sample, cols, rows, ramp, 1, 0, invert) };
      draw();
      run();
      this.onCleanup(() => {
        rest();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'inspired-kit-21', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
