import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { fluteShift, fluteShade, fitCanvas, ctx2d, sclamp } from './scenes-kit-18';
import css from './scenes-18.css?raw';

/**
 * Reeded glass (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19): a picture seen through a pane of
 * vertical flutes. Each flute is a small half-cylinder lens that pulls its strip of the picture toward its middle and
 * catches a highlight on one edge, so the image breaks into soft bent slices. The lenses lean after the pointer on a
 * damped follow and settle back; at rest they breathe very slightly. Under reduced motion the pane holds still.
 *
 * Attributes: `src` (an image URL; without it a built-in dusk scene is drawn), `alt`, `flutes` (8–60, 22), `bend`
 * (0–1, 0.6), `caption`. Colour `--usa-fluted-tint`.
 */
export type UsaFlutedGlassElement = UsaElement;

/** The built-in picture: a dusk sky, a low sun and a figure's silhouette, drawn at any size. Original art. */
function paintScene(c: CanvasRenderingContext2D, w: number, h: number): void {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1d2433');
  sky.addColorStop(0.55, '#6b4a52');
  sky.addColorStop(0.8, '#d98a5c');
  sky.addColorStop(1, '#2a1d1a');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const sun = c.createRadialGradient(w * 0.62, h * 0.62, 0, w * 0.62, h * 0.62, h * 0.32);
  sun.addColorStop(0, 'rgba(255,214,160,.95)');
  sun.addColorStop(0.25, 'rgba(255,170,110,.55)');
  sun.addColorStop(1, 'rgba(255,170,110,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#17110f';
  c.beginPath();
  c.ellipse(w * 0.38, h * 0.36, h * 0.12, h * 0.15, 0, 0, Math.PI * 2); // head
  c.fill();
  c.beginPath();
  c.moveTo(w * 0.38 - h * 0.08, h * 0.48);
  c.quadraticCurveTo(w * 0.38 - h * 0.34, h * 0.6, w * 0.38 - h * 0.4, h);
  c.lineTo(w * 0.38 + h * 0.4, h);
  c.quadraticCurveTo(w * 0.38 + h * 0.34, h * 0.6, w * 0.38 + h * 0.08, h * 0.48);
  c.closePath();
  c.fill();
  c.fillStyle = '#2d201b';
  c.fillRect(0, h * 0.86, w, h * 0.14);
}

export function defineFlutedGlass(tag = 'usa-fluted-glass'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FlutedGlass extends Base {
    static get observedAttributes(): string[] {
      return ['src', 'alt', 'flutes', 'bend', 'caption'];
    }
    mount(): void {
      const flutes = Math.round(sclamp(this.num('flutes', 22), 8, 60));
      const bend = sclamp(this.num('bend', 0.6), 0, 1);
      const src = this.str('src', '');
      const root = make('figure', 'usa-scene usa-fg');
      const canvas = document.createElement('canvas');
      canvas.className = 'usa-fg-pane';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', this.str('alt', src ? 'A picture seen through reeded glass' : 'A figure against a low sun, seen through reeded glass'));
      root.append(canvas);
      const cap = this.str('caption', '');
      if (cap) root.append(make('figcaption', 'usa-fg-cap', cap));
      this.append(root);

      const ctx = ctx2d(canvas);
      const source = document.createElement('canvas');
      const sctx = ctx2d(source);
      let img: HTMLImageElement | null = null;
      let W = 0, H = 0, dpr = 0;
      let lean = 0, leanV = 0, target = 0;
      const paintSource = () => {
        if (!sctx) return;
        source.width = Math.max(1, Math.round(W * dpr));
        source.height = Math.max(1, Math.round(H * dpr));
        const sw = source.width, sh = source.height;
        if (img && img.complete && img.naturalWidth) {
          const k = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
          const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
          sctx.drawImage(img, (sw - iw) / 2, (sh - ih) / 2, iw, ih);
        } else paintScene(sctx, sw, sh);
      };
      const draw = (breath = 0) => {
        if (!ctx || !dpr) return;
        const pw = canvas.width, ph = canvas.height;
        const fw = pw / flutes;
        const SL = 6; // slices per flute
        ctx.clearRect(0, 0, pw, ph);
        const ln = sclamp(lean + breath, -1, 1);
        for (let f = 0; f < flutes; f++) {
          const x0 = f * fw;
          for (let s = 0; s < SL; s++) {
            const u = (s + 0.5) / SL;
            const sx = x0 + s * (fw / SL);
            const shift = fluteShift(u, fw, bend, ln);
            const from = sclamp(sx + shift, 0, pw - fw / SL);
            ctx.drawImage(source, from, 0, fw / SL, ph, sx, 0, fw / SL + 0.6, ph);
            const sh = fluteShade(u, ln);
            if (sh) {
              ctx.fillStyle = sh > 0 ? `rgba(255,248,240,${sh * 0.45})` : `rgba(10,8,8,${-sh * 0.55})`;
              ctx.fillRect(sx, 0, fw / SL + 0.6, ph);
            }
          }
        }
      };
      const fit = () => {
        const b = root.getBoundingClientRect();
        const w = b.width, h = canvas.getBoundingClientRect().height || b.height;
        if (w === W && h === H) return;
        W = w;
        H = h;
        dpr = fitCanvas(canvas, W, H);
        if (dpr) paintSource();
        draw();
      };
      if (src) {
        img = new Image();
        img.decoding = 'async';
        img.crossOrigin = 'anonymous';
        this.listen(img, 'load', () => {
          paintSource();
          draw();
        });
        img.src = src;
      }
      let stop: (() => void) | null = null;
      const run = (on: boolean) => {
        stop?.();
        stop = null;
        if (!on || this.reduced) return draw();
        let last = -1;
        stop = onFrame((t: number) => {
          const dt = last < 0 ? 16 : Math.min(48, t - last);
          last = t;
          // damped follow toward the pointer (critically damped-ish spring)
          const k = 60, c = 14;
          leanV += (-k * (lean - target) - c * leanV) * (dt / 1000);
          lean += leanV * (dt / 1000);
          draw(Math.sin((t / 5500) * Math.PI * 2) * 0.06);
        }, root);
      };
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        const b = root.getBoundingClientRect();
        target = b.width ? sclamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1) : 0;
      });
      this.listen(root, 'pointerleave', () => (target = 0));
      this.inView((v) => run(v));
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(fit);
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }
      fit();
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'scenes-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
