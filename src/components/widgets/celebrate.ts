import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import {
  burstPlan, clampSteps, clampValue, dotLook, launchPiece, levelFor, parseColors, parseLevels, pieceAlpha, pieceDone,
  rainPiece, stepPiece, type Piece,
} from './celebrate-kit-33';
import css from './celebrate-33.css?raw';

/**
 * A celebrate button with an intensity row. The row is a line of grey dots; every step you fill turns its dot into a
 * piece of confetti (a strip, a square, a dot) that pops in with a little spring, and the word at the right names the
 * level (Subtle … Maximum). The newest piece breathes slowly on the shared 5.5 s rhythm of the 18 design direction.
 * Celebrate throws confetti up from the button: a few pieces at the low end, a big burst further up, and the last steps
 * also rain confetti over the whole screen. The pieces flip, flutter and settle like paper and are drawn on one canvas
 * laid over the page (pointer events pass through). The row is a real `slider`: drag or tap it, arrow keys step, Page
 * keys move a quarter, Home and End go to the ends. Under reduced motion nothing flies: a short sprinkle shows round
 * the card and fades where it is.
 *
 * Attributes: `value` (3), `steps` (20, 5–30), `label` (Intensity), `button-label` (Celebrate), `levels` (words from
 * low to high, `|`-separated; Subtle|Cheerful|Party|Wild|Maximum), `colors` (confetti colours, space-separated),
 * `disabled`, `haptics`. Colours `--usa-celebrate-ink`, `--usa-celebrate-paper`, `--usa-celebrate-tray`,
 * `--usa-celebrate-button`.
 * Events: `usa:input` ({ value, level }) while the row moves, `usa:change` ({ value, level }) when it settles,
 * `usa:celebrate` ({ value, level, pieces }) on every throw.
 * Properties: `value`, `level` (the word). Method: `celebrate()` (throws for the current value; returns the pieces).
 */
export interface UsaCelebrateElement extends UsaElement {
  value: number;
  readonly level: string;
  celebrate(): number;
}

/* one canvas for every <mo-celebrate> on the page: created on the first throw, removed when the last piece lands */
const sky: { canvas: HTMLCanvasElement | null; ctx: CanvasRenderingContext2D | null; pieces: Piece[]; stop: (() => void) | null; w: number; h: number; dpr: number } = {
  canvas: null,
  ctx: null,
  pieces: [],
  stop: null,
  w: 0,
  h: 0,
  dpr: 1,
};
const MAX_PIECES = 2400;

function openSky(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!sky.canvas) {
    const c = document.createElement('canvas');
    c.className = 'usa-cel-sky';
    c.setAttribute('aria-hidden', 'true');
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = c.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return null;
    document.body.append(c);
    sky.canvas = c;
    sky.ctx = ctx;
  }
  const w = window.innerWidth || 800;
  const h = window.innerHeight || 600;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (w !== sky.w || h !== sky.h || dpr !== sky.dpr) {
    sky.w = w;
    sky.h = h;
    sky.dpr = dpr;
    sky.canvas.width = Math.round(w * dpr);
    sky.canvas.height = Math.round(h * dpr);
  }
  return sky.ctx;
}

function closeSky(): void {
  sky.stop?.();
  sky.stop = null;
  sky.pieces = [];
  sky.canvas?.remove();
  sky.canvas = null;
  sky.ctx = null;
  sky.w = sky.h = 0;
}

function drawPiece(ctx: CanvasRenderingContext2D, p: Piece): void {
  ctx.save();
  ctx.globalAlpha = pieceAlpha(p);
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  const s = p.size;
  if (p.shape === 'dot') {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.shape === 'curl') {
    // a curly ribbon: one and a half waves, turning over as it falls
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip)));
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = (u - 0.5) * s;
      const y = Math.sin(u * Math.PI * 3) * s * 0.18;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  } else {
    ctx.scale(1, Math.cos(p.flip));
    ctx.fillStyle = p.color;
    if (p.shape === 'strip') ctx.fillRect(-s / 2, -s * 0.2, s, s * 0.4);
    else ctx.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
  }
  ctx.restore();
}

function frame(_t: number, dtMs: number): void {
  const ctx = sky.ctx;
  if (!ctx || !sky.pieces.length) return closeSky();
  const dt = Math.min(50, Math.max(0, dtMs || 16)) / 1000;
  ctx.setTransform(sky.dpr, 0, 0, sky.dpr, 0, 0);
  ctx.clearRect(0, 0, sky.w, sky.h);
  const keep: Piece[] = [];
  for (const p of sky.pieces) {
    stepPiece(p, dt);
    if (pieceDone(p, sky.h)) continue;
    drawPiece(ctx, p);
    keep.push(p);
  }
  sky.pieces = keep;
  if (!keep.length) closeSky();
}

/** Put pieces in the sky and make sure the loop runs. */
function throwPieces(list: Piece[]): void {
  if (!list.length) return;
  sky.pieces.push(...list);
  if (sky.pieces.length > MAX_PIECES) sky.pieces.splice(0, sky.pieces.length - MAX_PIECES);
  if (!sky.stop) sky.stop = onFrame(frame);
}

export function defineCelebrate(tag = 'usa-celebrate'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Celebrate extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'steps', 'label', 'button-label', 'levels', 'colors', 'disabled', 'haptics'];
    }
    private _value = 3;
    private _seen?: string | null;
    private _set: ((v: number, user: boolean, settle: boolean) => void) | null = null;
    private _throw: (() => number) | null = null;
    private _level = '';
    get value(): number {
      return this._value;
    }
    set value(v: number) {
      const n = Number(v);
      if (!Number.isFinite(n)) return;
      if (this._set) this._set(n, false, true);
      else this._value = n;
    }
    get level(): string {
      return this._level;
    }
    celebrate(): number {
      return this._throw?.() ?? 0;
    }
    /** `value` moves the row in place; the other attributes re-render. */
    changed(name: string): void {
      if (this._set && name === 'value') {
        const v = this.getAttribute('value');
        if (v === this._seen) return;
        this._seen = v;
        return this._set(this.num('value', this._value), false, true);
      }
      super.changed(name);
    }
    mount(): void {
      const steps = clampSteps(this.num('steps', 20));
      const levels = parseLevels(this.getAttribute('levels'));
      const colors = parseColors(this.getAttribute('colors'));
      const disabled = this.flag('disabled');
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        this._value = this.num('value', 3);
      }
      this._value = clampValue(this._value, steps);
      this._level = levelFor(this._value, steps, levels);

      const root = make('div', 'usa-cel');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('button-label', 'Celebrate'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const panel = make('div', 'usa-cel-panel');
      const head = make('div', 'usa-cel-head');
      const name = make('span', 'usa-cel-label', this.str('label', 'Intensity'));
      const word = make('span', 'usa-cel-level');
      word.setAttribute('aria-hidden', 'true');
      head.append(name, word);
      const row = make('div', 'usa-cel-row');
      row.setAttribute('role', 'slider');
      row.setAttribute('aria-label', this.str('label', 'Intensity'));
      row.setAttribute('aria-valuemin', '1');
      row.setAttribute('aria-valuemax', String(steps));
      if (disabled) row.setAttribute('aria-disabled', 'true');
      else row.tabIndex = 0;
      const dots = Array.from({ length: steps }, (_, i) => {
        const d = make('span', 'usa-cel-dot');
        const look = dotLook(i, colors);
        d.dataset.shape = look.shape;
        d.style.setProperty('--c', look.color);
        d.style.setProperty('--tilt', `${look.tilt}deg`);
        row.append(d);
        return d;
      });
      panel.append(head, row);
      const go = make('button', 'usa-cel-go', this.str('button-label', 'Celebrate')) as HTMLButtonElement;
      go.type = 'button';
      if (disabled) go.disabled = true;
      root.append(panel, go);
      this.append(root);
      if (this.reduced) root.toggleAttribute('data-still', true);

      let shown = 0; // dots filled on screen (lags the value while a drag skips ahead)
      const paint = (v: number, pop: boolean) => {
        dots.forEach((d, i) => {
          const on = i < v;
          if (on && i >= shown && pop && !this.reduced) {
            // restart the pop: off, a reflow, on
            d.removeAttribute('data-pop');
            void d.offsetWidth;
            d.toggleAttribute('data-pop', true);
          }
          d.toggleAttribute('data-on', on);
          d.toggleAttribute('data-head', i === v - 1);
        });
        shown = v;
        const lv = levelFor(v, steps, levels);
        word.textContent = lv;
        row.setAttribute('aria-valuenow', String(v));
        row.setAttribute('aria-valuetext', `${v} of ${steps}, ${lv}`);
      };
      paint(this._value, false);

      const set = (v: number, user: boolean, settle: boolean) => {
        const next = clampValue(v, steps);
        const was = this._value;
        this._value = next;
        this._level = levelFor(next, steps, levels);
        if (next !== shown) paint(next, true);
        if (next !== was && user) {
          tick(this, 4);
          this.emit('input', { value: next, level: this._level });
        }
        if (settle && (next !== was || user)) this.emit('change', { value: next, level: this._level });
      };
      this._set = set;

      const at = (e: PointerEvent) => {
        const r = row.getBoundingClientRect();
        const f = r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0;
        return 1 + Math.round(f * (steps - 1));
      };
      let drag: { id: number; from: number } | null = null;
      this.listen(row, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { id: e.pointerId, from: this._value };
        try {
          row.setPointerCapture?.(e.pointerId);
        } catch {
          /* synthetic event */
        }
        root.toggleAttribute('data-drag', true);
        set(at(e), true, false);
        e.preventDefault();
      });
      this.listen(row, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        set(at(e), true, false);
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const from = drag.from;
        drag = null;
        root.removeAttribute('data-drag');
        if (this._value !== from) this.emit('change', { value: this._value, level: this._level });
      };
      this.listen(row, 'pointerup', end);
      this.listen(row, 'pointercancel', end);
      this.listen(row, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const page = Math.max(1, Math.round(steps / 4));
        const to: Record<string, number> = {
          ArrowLeft: this._value - 1,
          ArrowDown: this._value - 1,
          ArrowRight: this._value + 1,
          ArrowUp: this._value + 1,
          PageDown: this._value - page,
          PageUp: this._value + page,
          Home: 1,
          End: steps,
        };
        if (!(e.key in to)) return;
        e.preventDefault();
        const was = this._value;
        set(to[e.key], true, false);
        if (this._value !== was) this.emit('change', { value: this._value, level: this._level });
      });

      const fire = (): number => {
        if (disabled) return 0;
        const plan = burstPlan(this._value, steps);
        const box = go.getBoundingClientRect();
        const ox = box.left + box.width / 2;
        const oy = box.top + 4;
        const rand = Math.random;
        const list: Piece[] = [];
        if (this.reduced) {
          // nothing flies: a sprinkle round the card that fades where it is
          const card = root.getBoundingClientRect();
          const n = Math.min(60, 8 + Math.round(plan.burst / 10));
          for (let i = 0; i < n; i++) {
            const p = launchPiece(rand, card.left + rand() * card.width, card.top - 8 - rand() * 60, 0, 0, colors);
            Object.assign(p, { still: true, vx: 0, vy: 0, life: 1.4 });
            list.push(p);
          }
        } else {
          for (let i = 0; i < plan.burst; i++) list.push(launchPiece(rand, ox, oy, plan.speed, plan.spread, colors));
          const w = typeof window !== 'undefined' ? window.innerWidth || 800 : 800;
          for (let i = 0; i < plan.rain; i++) list.push(rainPiece(rand, w, colors));
          // the card takes the kick of a big throw
          if (plan.burst > 120) {
            root.removeAttribute('data-kick');
            void root.offsetWidth;
            root.toggleAttribute('data-kick', true);
          }
        }
        const ctx = openSky();
        if (ctx) throwPieces(list);
        tick(this, plan.rain ? [12, 40, 18] : 10);
        this.emit('celebrate', { value: this._value, level: this._level, pieces: ctx ? list.length : 0 });
        return ctx ? list.length : 0;
      };
      this._throw = fire;
      this.listen(go, 'click', () => fire());
      this.listen(root, 'animationend', (e: AnimationEvent) => {
        const t = e.target as HTMLElement;
        if (e.animationName === 'usa-cel-pop') t.removeAttribute('data-pop');
        if (e.animationName === 'usa-cel-kick') root.removeAttribute('data-kick');
      });
      this.onCleanup(() => {
        root.remove();
        this._set = null;
        this._throw = null;
      });
    }
  }, { id: 'celebrate-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
