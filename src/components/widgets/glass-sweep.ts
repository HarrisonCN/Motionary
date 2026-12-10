import { defineElement, prefersReducedMotion, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { clamp, numIn, oneOf, sweepColors, sweepEase, sweepPolygon, type SweepFrom } from './glass-kit-33';
import { glassIcon, glassify, keepText, labelSlot, pressLight, refractionOk, sheen, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

export interface SweepOptions {
  /** What the page waits on; when it rejects the page is released and nothing turns. */
  work: Promise<unknown>;
  /** Changes the page; runs inside the view transition. */
  change: () => unknown;
  from?: SweepFrom;
  /** Four colours, back to front (deep, vivid, light, pale). */
  colors?: string[] | null;
  /** A named palette when `colors` is not given: kit · green · ocean · sunset · candy · mono. */
  palette?: string;
  /** Where the lean and a `center` ring start (viewport px). */
  at?: { x: number; y: number };
  /** An element that stays above the wave (the pressed control). */
  keep?: Element | null;
  /** Wave length in ms (default 1100). */
  duration?: number;
}

let active = false;

/** `{ at, keep, from }` for a pressed control: the lean and the ring start under it. */
export function sweepFrom(control: Element, from: SweepFrom = 'top'): { at: { x: number; y: number }; keep: Element; from: SweepFrom } {
  const r = control.getBoundingClientRect();
  return { at: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, keep: control, from };
}

/** A full-screen pinch map toward (cx, cy): the page is drawn in around that point. */
function pinchUrl(w: number, h: number, cx: number, cy: number): string {
  const k = 0.25;
  const W = Math.max(2, Math.round(w * k));
  const H = Math.max(2, Math.round(h * k));
  try {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(W, H);
    const R = Math.hypot(w, h) * 0.6;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = i / k - cx;
        const y = j / k - cy;
        const d = Math.hypot(x, y) || 1;
        const f = Math.sin(clamp(d / R, 0, 1) * Math.PI) * 0.9; // strongest in a ring, nothing at the centre or far away
        const o = (j * W + i) * 4;
        img.data[o] = 128 + (x / d) * f * 127;
        img.data[o + 1] = 128 + (y / d) * f * 127;
        img.data[o + 2] = 128;
        img.data[o + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  } catch {
    return '';
  }
}

/** The lean: the page is drawn in toward `at` with a soft ring while the work runs. Returns a release function. */
function lean(at: { x: number; y: number }): () => Promise<void> {
  const w = window.innerWidth || 1024;
  const h = window.innerHeight || 768;
  const layer = make('div', 'usa-lg-lean');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.setProperty('--x', `${at.x}px`);
  layer.style.setProperty('--y', `${at.y}px`);
  let filterEl: SVGElement | null = null;
  if (refractionOk()) {
    const url = pinchUrl(w, h, at.x, at.y);
    if (url) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.position = 'absolute';
      svg.innerHTML = `<filter id="usa-lg-lean-f" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" from="0" to="-46" dur="0.9s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/></feDisplacementMap></filter>`;
      document.body.append(svg);
      filterEl = svg;
      layer.style.backdropFilter = 'url(#usa-lg-lean-f)';
    }
  }
  const ring = make('span', 'usa-lg-lean-ring');
  layer.append(ring);
  document.body.append(layer);
  return () =>
    new Promise<void>((done) => {
      const a = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      const end = () => {
        layer.remove();
        filterEl?.remove();
        done();
      };
      a.onfinish = end;
      setTimeout(end, 400);
    });
}

/**
 * Turn the page behind a wave of colour. While `work` runs the page leans in toward `at`; when it settles `change()`
 * runs inside a view transition and the new page is uncovered behind a travelling wave front that throws light and
 * particles ahead of it, in four colours from deep to pale. Returns `false` (and does not call `change`) when nothing can
 * play: reduced motion, no view transitions, a hidden page, or another sweep on screen — then change the page yourself
 * (`work.then(change)`). A press, a key or a scroll ends the turn at once.
 */
export function sweepPage(o: SweepOptions): boolean {
  if (typeof document === 'undefined' || active || prefersReducedMotion() || document.hidden || typeof (document as any).startViewTransition !== 'function') return false;
  active = true;
  const w = window.innerWidth || 1024;
  const h = window.innerHeight || 768;
  const at = o.at || { x: w / 2, y: h / 2 };
  const from = o.from || 'top';
  const colors = o.colors && o.colors.length >= 4 ? (o.colors.slice(0, 4) as [string, string, string, string]) : sweepColors(o.palette, null);
  const release = lean(at);
  const keep = o.keep as HTMLElement | null | undefined;
  if (keep instanceof HTMLElement) keep.inert = true;
  const finish = () => {
    active = false;
    if (keep instanceof HTMLElement) keep.inert = false;
  };
  o.work.then(
    async () => {
      await release();
      play();
    },
    async () => {
      await release();
      finish();
    },
  );
  const play = () => {
    const style = document.createElement('style');
    style.textContent =
      '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-new(root){z-index:1}::view-transition-old(root){z-index:0}' +
      '::view-transition-group(usa-lg-sweep),::view-transition-old(usa-lg-sweep),::view-transition-new(usa-lg-sweep){animation:none}::view-transition-group(usa-lg-sweep){z-index:3}';
    document.head.append(style);
    const canvas = make('canvas', 'usa-lg-sweep-sky') as HTMLCanvasElement;
    canvas.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    const dur = o.duration || 1100;
    let vt: any;
    try {
      vt = (document as any).startViewTransition(() => {
        document.body.append(canvas);
        return Promise.resolve(o.change()).catch(() => undefined);
      });
    } catch {
      style.remove();
      finish();
      return;
    }
    const cleanup = () => {
      style.remove();
      canvas.remove();
      off();
      finish();
    };
    let anim: Animation | null = null;
    const stop = () => {
      try {
        anim?.finish();
      } catch {
        /* done */
      }
    };
    const off = () => ['pointerdown', 'keydown', 'wheel'].forEach((t) => window.removeEventListener(t, stop, true));
    ['pointerdown', 'keydown', 'wheel'].forEach((t) => window.addEventListener(t, stop, true));
    vt.ready
      .then(() => {
        const steps = 18;
        const frames: Keyframe[] = [];
        for (let i = 0; i <= steps; i++) frames.push({ clipPath: sweepPolygon(from, sweepEase(i / steps), w, h, at.x, at.y, 20), offset: i / steps });
        anim = document.documentElement.animate(frames, { duration: dur, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)' } as any);
        // the light along the front, drawn on a canvas that stays above both pages
        const t0 = performance.now();
        const parts: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = [];
        const draw = (now: number) => {
          if (!ctx) return;
          const t = clamp((now - t0) / dur, 0, 1);
          const p = sweepEase(t);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const line = frontLine(from, p, w, h, at);
          const fade = Math.sin(Math.PI * Math.min(1, t * 1.05));
          // deep trails, pale rides ahead
          const bands: [string, number, number][] = [
            [colors[0], -70, 90],
            [colors[1], -30, 60],
            [colors[2], 6, 34],
            [colors[3], 30, 18],
          ];
          for (const [c, off, width] of bands) {
            ctx.save();
            ctx.globalAlpha = 0.75 * fade;
            ctx.strokeStyle = c;
            ctx.lineWidth = width;
            ctx.lineCap = 'round';
            (ctx as any).filter = `blur(${Math.round(width / 3)}px)`;
            ctx.beginPath();
            line.forEach(([x, y, nx, ny], i) => (i ? ctx.lineTo(x + nx * off, y + ny * off) : ctx.moveTo(x + nx * off, y + ny * off)));
            ctx.stroke();
            ctx.restore();
          }
          // particles thrown ahead of the front
          if (t < 0.9)
            for (let k = 0; k < 3; k++) {
              const [x, y, nx, ny] = line[Math.floor(Math.random() * line.length)];
              parts.push({ x, y, vx: nx * (80 + Math.random() * 160) + (Math.random() - 0.5) * 40, vy: ny * (80 + Math.random() * 160) + (Math.random() - 0.5) * 40, life: 1, c: colors[2 + (k % 2)] });
            }
          ctx.globalAlpha = 1;
          for (let i = parts.length - 1; i >= 0; i--) {
            const q = parts[i];
            q.x += q.vx / 60;
            q.y += q.vy / 60;
            q.life -= 0.03;
            if (q.life <= 0) {
              parts.splice(i, 1);
              continue;
            }
            ctx.globalAlpha = q.life * fade;
            ctx.fillStyle = q.c;
            ctx.beginPath();
            ctx.arc(q.x, q.y, 1.5 + q.life * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (t < 1 && anim && anim.playState !== 'finished') requestAnimationFrame(draw);
        };
        requestAnimationFrame(draw);
      })
      .catch(() => undefined);
    vt.finished.then(cleanup, cleanup);
  };
  return true;
}

/** Points of the wave front with their forward normal (the direction the wave travels). */
function frontLine(from: SweepFrom, p: number, w: number, h: number, at: { x: number; y: number }): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const n = 28;
  if (from === 'center') {
    const reach = Math.hypot(Math.max(at.x, w - at.x), Math.max(at.y, h - at.y)) * 1.15;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = reach * p * (1 + 0.05 * Math.sin(a * 5 + p * 9) * (1 - p));
      out.push([at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
    return out;
  }
  const vertical = from === 'top' || from === 'bottom';
  const span = vertical ? h : w;
  const across = vertical ? w : h;
  const amp = span * 0.06 * Math.sin(Math.PI * p);
  const front = -span * 0.08 + p * span * 1.16;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const d = front + amp * Math.sin(u * Math.PI * 2 + p * 6);
    const a = u * across;
    if (from === 'top') out.push([a, d, 0, 1]);
    else if (from === 'bottom') out.push([a, h - d, 0, -1]);
    else if (from === 'left') out.push([d, a, 1, 0]);
    else out.push([w - d, a, -1, 0]);
  }
  return out;
}

/**
 * A glass button that turns the page behind a wave (`sweepPage()`): press it and the page leans in for `duration` ms,
 * then `usa:change` fires inside the view transition (change the page there) and the wave uncovers the result. Without
 * view transitions or under reduced motion `usa:change` still fires, with no wave.
 *
 * Attributes: `label` (else the text), `from` (top | bottom | left | right | center | button — a ring from the control),
 * `palette` (kit | green | ocean | sunset | candy | mono), `colors` (four colours, back to front), `duration` (lean time
 * in ms; 600), `icon`, `size` (sm | md | lg | xl), `material` (clear | tinted), `color`, `disabled`.
 * Events: `usa:sweep` ({ waved }) when it starts, `usa:change` ({ waved }) when the page should change. Property
 * `work` (a function returning the Promise to wait on, instead of `duration`). Method `sweep()`.
 */
export interface UsaGlassSweepElement extends UsaElement {
  work: (() => Promise<unknown>) | null;
  sweep(): boolean;
}

export function defineGlassSweep(tag = 'usa-glass-sweep'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSweep extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'from', 'palette', 'colors', 'duration', 'icon', 'size', 'material', 'color', 'disabled'];
    }
    work: (() => Promise<unknown>) | null = null;
    private _go: (() => boolean) | null = null;
    sweep(): boolean {
      return this._go ? this._go() : false;
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this)) || 'Play';
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md');
      const material = oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear');
      const btn = make('button', 'usa-lg usa-lg-glass usa-lg-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.dataset.size = size;
      btn.dataset.material = material;
      const color = this.getAttribute('color');
      if (color) btn.style.setProperty('--lg-color', color);
      if (this.flag('disabled')) btn.disabled = true;
      const face = make('span', 'usa-lg-face');
      const ic = glassIcon(this.getAttribute('icon'), 18);
      if (ic) face.append(ic);
      face.append(labelSlot(text));
      btn.append(face);
      this.append(btn);
      const glass = material === 'clear' ? glassify(btn, { strength: 14 }) : null;
      sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));
      const go = (): boolean => {
        if (btn.disabled) return false;
        tick(this, 8);
        const raw = (this.getAttribute('from') || 'top').toLowerCase();
        const from: SweepFrom = raw === 'button' ? 'center' : (oneOf(raw, ['top', 'bottom', 'left', 'right', 'center'] as const, 'top') as SweepFrom);
        const d = numIn(this.getAttribute('duration'), 0, 30000, 600);
        const work = this.work ? Promise.resolve().then(() => this.work!()) : new Promise((ok) => setTimeout(ok, d));
        const list = (this.getAttribute('colors') || '').split(/[\s,]+/).filter(Boolean);
        const waved = sweepPage({ ...sweepFrom(btn, from), work, change: () => this.emit('change', { waved: true }), colors: list.length >= 4 ? list : null, palette: this.getAttribute('palette') || 'kit' });
        this.emit('sweep', { waved });
        if (!waved) work.then(() => this.emit('change', { waved: false }), () => undefined);
        return waved;
      };
      this._go = go;
      this.listen(btn, 'pointerdown', (e: PointerEvent) => pressLight(btn, e));
      this.listen(btn, 'click', () => go());
      this.onCleanup(() => {
        glass?.dispose();
        btn.remove();
        this._go = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
