import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { seeded } from './toy-kit-24';
import { grooveAlpha, rakeAngle, tinePoints } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * A tray of sand, like a desk zen garden, with a few stones in it. Drag across it and a rake follows, drawing parallel
 * grooves that turn with it; with `fade` the sand slowly smooths itself over, otherwise the grooves stay until you press
 * Smooth. The tray takes focus: the arrow keys rake from where the rake is (hold Shift for longer strokes). Under reduced
 * motion the grooves don't fade on their own.
 *
 * Attributes: `tines` (1–9; 4), `gap` (px between tines; 9), `stones` (0–5; 3), `seed` (where the stones lie; 2),
 * `fade` (seconds for a groove to smooth over; 0 never), `label` (the tray's name; Sand tray: drag or use the arrow keys
 * to rake), `smooth-label` (Smooth), `disabled`, `haptics`.
 * Size: `--usa-rake-height`; colours `--usa-rake-sand`, `--usa-rake-frame`.
 * Events: `usa:rake` ({ strokes }) at the end of each stroke, `usa:smooth` ({ strokes }) when the sand is smoothed.
 * Property: `strokes`. Method: `smooth()`.
 */
export interface UsaSandRakeElement extends UsaElement {
  readonly strokes: number;
  smooth(): void;
}

interface Seg {
  a: { x: number; y: number }[];
  b: { x: number; y: number }[];
  t: number;
}

export function defineSandRake(tag = 'usa-sand-rake'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SandRake extends Base {
    static get observedAttributes(): string[] {
      return ['tines', 'gap', 'stones', 'seed', 'fade', 'label', 'smooth-label', 'disabled', 'haptics'];
    }
    private _api: { smooth: () => void; strokes: () => number } | null = null;
    get strokes(): number {
      return this._api?.strokes() ?? 0;
    }
    smooth(): void {
      this._api?.smooth();
    }
    mount(): void {
      const tines = Math.min(9, Math.max(1, Math.round(this.num('tines', 4))));
      const gap = Math.min(24, Math.max(3, this.num('gap', 9)));
      const stones = Math.min(5, Math.max(0, Math.round(this.num('stones', 3))));
      const fade = Math.max(0, this.num('fade', 0)) * 1000;
      const rnd = seeded(this.num('seed', 2));
      const disabled = this.flag('disabled');

      const root = make('div', 'usa-desk usa-rake');
      const tray = make('div', 'usa-rake-tray');
      tray.tabIndex = disabled ? -1 : 0;
      tray.setAttribute('role', 'img');
      tray.setAttribute('aria-roledescription', 'sand tray');
      tray.setAttribute('aria-label', this.str('label', 'Sand tray: drag or use the arrow keys to rake'));
      if (disabled) tray.setAttribute('aria-disabled', 'true');
      const canvas = make('canvas', 'usa-rake-canvas');
      canvas.setAttribute('aria-hidden', 'true');
      tray.append(canvas);
      // stones lie where the seed puts them, as shares of the tray
      const spots = Array.from({ length: stones }, (_, i) => ({ x: 0.15 + ((i + rnd() * 0.7) / Math.max(1, stones)) * 0.7, y: 0.25 + rnd() * 0.5, s: 26 + Math.round(rnd() * 18) }));
      const stoneEls = spots.map((p) => {
        const s = make('span', 'usa-rake-stone');
        s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--s', `${p.s}px`);
        s.style.left = `${Math.round(p.x * 1000) / 10}%`;
        s.style.top = `${Math.round(p.y * 1000) / 10}%`;
        tray.append(s);
        return s;
      });
      const tool = make('span', 'usa-rake-tool');
      tool.setAttribute('aria-hidden', 'true');
      tool.style.setProperty('--w', `${(tines - 1) * gap}px`);
      tray.append(tool);
      const bar = make('div', 'usa-rake-bar');
      const count = make('span', 'usa-rake-count');
      const smoothBtn = make('button', 'usa-desk-pill usa-rake-smooth', this.str('smooth-label', 'Smooth')) as HTMLButtonElement;
      smoothBtn.type = 'button';
      if (disabled) smoothBtn.disabled = true;
      bar.append(count, smoothBtn);
      const live = make('span', 'usa-desk-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(tray, bar, live);
      this.append(root);

      const ctx = (() => {
        try {
          return canvas.getContext('2d');
        } catch {
          return null;
        }
      })();
      let w = 0;
      let h = 0;
      let dpr = 1;
      const segs: Seg[] = [];
      let strokes = 0;
      const shown = () => (count.textContent = `${strokes}`);
      shown();

      const line = (s: Seg, alpha: number) => {
        if (!ctx) return;
        for (const [off, col] of [[1, `rgba(90, 64, 30, ${0.32 * alpha})`], [-1, `rgba(255, 252, 240, ${0.7 * alpha})`]] as const) {
          ctx.strokeStyle = col;
          ctx.beginPath();
          s.a.forEach((p, i) => {
            ctx.moveTo(p.x + off * 0.6, p.y + off);
            ctx.lineTo(s.b[i].x + off * 0.6, s.b[i].y + off);
          });
          ctx.stroke();
        }
      };
      const paint = (now = performance.now()) => {
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.5, gap * 0.32);
        for (const s of segs) line(s, this.reduced ? 1 : grooveAlpha(now - s.t, fade));
      };
      const size = () => {
        w = tray.clientWidth || 320;
        h = tray.clientHeight || 220;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        paint();
      };
      size();

      // a slow loop that lets the grooves fade, only while there are some and they fade
      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const fading = () => {
        if (!fade || this.reduced || loop) return;
        loop = onFrame(() => {
          const now = performance.now();
          while (segs.length && now - segs[0].t > fade) segs.shift();
          paint(now);
          if (!segs.length) stopLoop();
        }, this);
      };

      let at = { x: w / 2, y: h / 2 };
      let angle = 0;
      const place = () => {
        tool.style.setProperty('--tx', `${Math.round(at.x)}px`);
        tool.style.setProperty('--ty', `${Math.round(at.y)}px`);
        tool.style.setProperty('--ta', `${Math.round(((angle * 180) / Math.PI + 90) * 10) / 10}deg`);
      };
      place();
      const rakeTo = (x: number, y: number) => {
        const nx = Math.max(0, Math.min(w, x));
        const ny = Math.max(0, Math.min(h, y));
        const dx = nx - at.x;
        const dy = ny - at.y;
        if (Math.hypot(dx, dy) < 1) return;
        const was = angle;
        angle = rakeAngle(dx, dy, angle);
        // a sharp turn starts the grooves afresh from the new heading
        const a = tinePoints(at.x, at.y, Math.abs(angle - was) > 1.2 ? angle : was, tines, gap);
        const b = tinePoints(nx, ny, angle, tines, gap);
        const seg = { a, b, t: performance.now() };
        segs.push(seg);
        if (segs.length > 1500) segs.splice(0, segs.length - 1500);
        line(seg, 1);
        at = { x: nx, y: ny };
        place();
        fading();
      };
      const endStroke = () => {
        strokes++;
        shown();
        tick(this, 4);
        this.emit('rake', { strokes });
      };

      let down = false;
      let moved = false;
      const local = (e: PointerEvent) => {
        const r = tray.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      this.listen(tray, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        down = true;
        moved = false;
        at = local(e);
        place();
        tray.toggleAttribute('data-raking', true);
        tray.setPointerCapture?.(e.pointerId);
      });
      this.listen(tray, 'pointermove', (e: PointerEvent) => {
        const p = local(e);
        if (!down) {
          at = p;
          return place();
        }
        moved = true;
        rakeTo(p.x, p.y);
      });
      const up = () => {
        if (!down) return;
        down = false;
        tray.removeAttribute('data-raking');
        if (moved) endStroke();
      };
      this.listen(tray, 'pointerup', up);
      this.listen(tray, 'pointercancel', up);
      const STEPS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      this.listen(tray, 'keydown', (e: KeyboardEvent) => {
        const step = STEPS[e.key];
        if (!step || disabled) return;
        e.preventDefault();
        const d = e.shiftKey ? 48 : 16;
        rakeTo(at.x + step[0] * d, at.y + step[1] * d);
        if (!e.repeat) endStroke();
      });

      const smooth = () => {
        segs.length = 0;
        stopLoop();
        paint();
        live.textContent = smoothBtn.textContent || '';
        tick(this, 8);
        this.emit('smooth', { strokes });
        strokes = 0;
        shown();
      };
      this.listen(smoothBtn, 'click', smooth);
      this._api = { smooth, strokes: () => strokes };

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          if ((tray.clientWidth || 320) !== w || (tray.clientHeight || 220) !== h) size();
        });
        ro.observe(tray);
        this.onCleanup(() => ro.disconnect());
      }

      this.onCleanup(() => {
        stopLoop();
        stoneEls.length = 0;
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
