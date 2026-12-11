import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { glowFor, lightAt, lightLoaderCaption, lightLoaderName, lightLoaderWires, lightTint, project, turn3, type LightLoaderName } from './light-loader-kit-18';
import css from './light-loader-18.css?raw';

/**
 * A wireframe solid turning slowly on a dark tile, lit by a warm light that drifts round it: the segments the light
 * passes glow and the rest stay faint, and the tile's rim catches the light as it goes by. 36 shapes (cube, torus, double
 * helix, Möbius strip…). One turn takes two page breaths (11 s) and the light goes round once a breath. Drawn on a small
 * canvas, paused while off screen; under reduced motion one lit frame is drawn and nothing moves.
 *
 * Attributes: `name` (one of `LIGHT_LOADERS`, default `cube`), `tint` (`amber` · `violet` · `ice` · `rose`), `label`
 * (caption; defaults to the shape's name, `""` hides it), `size` (tile px, 140), `speed` (1), `bare` (no tile).
 * Properties: `name`.
 */
export interface UsaLightLoaderElement extends UsaElement {
  name: string;
}

export function defineLightLoader(tag = 'usa-light-loader'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class LightLoader extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'tint', 'label', 'size', 'speed', 'bare'];
    }
    get name(): LightLoaderName {
      return lightLoaderName(this.getAttribute('name'));
    }
    set name(v: string) {
      this.setAttribute('name', String(v));
    }
    mount(): void {
      const name = this.name;
      const [base, hot] = lightTint(this.getAttribute('tint'));
      const size = Math.max(60, Math.min(480, this.num('size', 140)));
      const speed = Math.max(0.25, Math.min(4, this.num('speed', 1)));
      const root = make('div', 'usa-lld');
      root.dataset.name = name;
      root.style.setProperty('--lld-size', `${size}px`);
      root.style.setProperty('--lld-hot', hot);
      if (this.flag('bare')) root.toggleAttribute('data-bare', true);
      const cap = this.hasAttribute('label') ? this.str('label', '') : lightLoaderCaption(name);
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', cap || lightLoaderCaption(name));
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      root.append(canvas);
      if (cap) {
        const c = make('span', 'usa-lld-cap', cap);
        c.setAttribute('aria-hidden', 'true');
        root.append(c);
      }
      this.append(root);
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvas.getContext('2d');
      } catch {
        ctx = null;
      }
      const wires = lightLoaderWires(name);
      const px = Math.round(size * 0.74 * Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1));
      canvas.width = canvas.height = px;
      const draw = (ms: number) => {
        if (!ctx) return;
        const t = (ms / 5500) * speed;
        const ay = (t / 2) * Math.PI * 2;
        const ax = 0.42 + Math.sin(t * Math.PI) * 0.12;
        const light = lightAt(t % 1);
        root.style.setProperty('--lld-rim', `${Math.round(((Math.atan2(light[2], light[0]) * 180) / Math.PI + 450) % 360)}deg`);
        ctx.clearRect(0, 0, px, px);
        ctx.lineCap = 'round';
        const half = px / 2;
        const S = px * 0.36;
        for (const w of wires) {
          for (let i = 1; i < w.length; i++) {
            const a = turn3(w[i - 1], ax, ay);
            const b = turn3(w[i], ax, ay);
            const pa = project(a);
            const pb = project(b);
            const mid: [number, number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
            const g = glowFor(mid, light);
            const depth = (pa[2] + pb[2]) / 2;
            ctx.strokeStyle = g > 0.08 ? `rgba(${hot},${0.35 + g * 0.65})` : `rgba(${base},${0.12 + depth * 0.3})`;
            ctx.lineWidth = (px / 140) * (0.7 + depth * 0.6 + g * 1.2);
            ctx.shadowColor = g > 0.08 ? `rgba(${hot},${g})` : 'transparent';
            ctx.shadowBlur = g * px * 0.06;
            ctx.beginPath();
            ctx.moveTo(half + pa[0] * S, half - pa[1] * S);
            ctx.lineTo(half + pb[0] * S, half - pb[1] * S);
            ctx.stroke();
          }
        }
        // the light itself, a soft spark where it passes in front
        const lp = project(turn3(light, 0, 0));
        if (light[2] > -0.2) {
          const r = px * 0.09;
          const grd = ctx.createRadialGradient(half + lp[0] * S, half - lp[1] * S, 0, half + lp[0] * S, half - lp[1] * S, r);
          grd.addColorStop(0, `rgba(${hot},.55)`);
          grd.addColorStop(1, `rgba(${hot},0)`);
          ctx.shadowBlur = 0;
          ctx.fillStyle = grd;
          ctx.fillRect(0, 0, px, px);
        }
      };
      let stop: (() => void) | null = null;
      const run = (on: boolean) => {
        stop?.();
        stop = null;
        if (on && !this.reduced) stop = onFrame((tm: number) => draw(tm), root);
        else draw(1375);
      };
      draw(1375);
      this.inView((v) => run(v));
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'light-loader-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
