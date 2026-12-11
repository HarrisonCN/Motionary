import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { drawMoment, momentInfo, momentName, MOMENT_DARK, MOMENT_LIGHT } from './moment-tiles-kit-18';
import css from './moment-tile-18.css?raw';

/**
 * One tile of the "36 interactions" walls: a small icon on a card with its name underneath, 72 in all. The light set is
 * thin dark lines on paper (Arc Pair, Radio, Wire Globe … Hex Trace), the dark set glows softly on black (Orbit Pair,
 * Switch, Like 129 … Square Trace). Some tiles move all the time (orbits, spirographs, a wire cube) and a press gives
 * them a kick; some flip between two looks (a switch, a heart that fills and counts, a bell that rings); some play a
 * one-shot (upload, delete, send). Every tile is a real button: Enter and Space work, toggles report `aria-pressed`.
 * Drawn on a canvas, paused off screen; under reduced motion the loops stand still and toggles snap.
 *
 * Attributes: `name` (one of `MOMENT_TILES`, default `arc-pair`), `theme` (`light` · `dark`; defaults to the tile's
 * wall), `pressed` (a toggle's state), `label` (the caption; `""` hides it), `size` (px, 120), `bare`, `haptics`.
 * Colours `--usa-moment-accent`, `--usa-moment-light-bg`, `--usa-moment-dark-bg`.
 * Events: `usa:change` ({ name, pressed, count }) when a toggle flips, `usa:press` ({ name }) on every press.
 * Properties: `pressed`, `count`.
 */
export interface UsaMomentTileElement extends UsaElement {
  pressed: boolean;
  readonly count: number;
}

/**
 * A wall of moment tiles with a soft light that drifts after the pointer (or wanders by itself). Empty, it fills itself
 * with the 36 tiles of its `set`; put your own `<mo-moment-tile>`s inside to choose.
 *
 * Attributes: `set` (`light` · `dark`; 36 tiles each), `columns` (6), `haptics` (passed to the tiles it makes).
 */
export interface UsaMomentGridElement extends UsaElement {}

export function defineMomentTile(tag = 'usa-moment-tile'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MomentTile extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'theme', 'pressed', 'label', 'size', 'bare', 'haptics'];
    }
    private _on = false;
    private _n = 0;
    private _seen?: string | null;
    private _flip: ((v: boolean, user: boolean) => void) | null = null;
    get pressed(): boolean {
      return this._on;
    }
    set pressed(v: boolean) {
      if (this._flip) this._flip(!!v, false);
      else this._on = !!v;
    }
    get count(): number {
      return this._n;
    }
    changed(name: string): void {
      if (name === 'pressed' && this._flip) {
        const v = this.getAttribute('pressed');
        if (v === this._seen) return;
        this._seen = v;
        return this._flip(v !== null && v !== 'false', false);
      }
      super.changed(name);
    }
    mount(): void {
      const name = momentName(this.getAttribute('name'));
      const info = momentInfo(name);
      const theme = this.getAttribute('theme') === 'dark' || (this.getAttribute('theme') !== 'light' && info.set === 'dark') ? 'dark' : 'light';
      if (this.getAttribute('pressed') !== this._seen) {
        this._seen = this.getAttribute('pressed');
        this._on = this._seen !== null && this._seen !== 'false';
      }
      if (!this._n) this._n = info.n;
      const root = make('button', 'usa-mt') as HTMLButtonElement;
      root.type = 'button';
      root.dataset.theme = theme;
      root.dataset.name = name;
      root.style.setProperty('--mt-size', `${Math.max(48, Math.min(400, this.num('size', 120)))}px`);
      if (this.flag('bare')) root.toggleAttribute('data-bare', true);
      const cap = this.hasAttribute('label') ? this.str('label', '') : info.label;
      root.setAttribute('aria-label', cap || info.label);
      if (info.kind === 'toggle') root.setAttribute('aria-pressed', String(this._on));
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      root.append(canvas);
      if (cap) {
        const c = make('span', 'usa-mt-cap', cap);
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
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
      const color = (v: string, f: string) => (cs?.getPropertyValue(v).trim() || f);
      const ink = color('--mt-ink', theme === 'dark' ? '#f3f0ea' : '#18171a');
      const accent = color('--mt-accent', '#ff6a3d');
      const dim = color('--mt-dim', theme === 'dark' ? 'rgba(243,240,234,.25)' : 'rgba(24,23,26,.28)');
      let onK = this._on ? 1 : 0;
      let hitAt = -1e9;
      let clock = 0;
      const draw = (t: number) => {
        if (!ctx) return;
        const box = canvas.getBoundingClientRect?.();
        const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
        const px = Math.max(24, Math.round((box?.width || 60) * dpr));
        if (canvas.width !== px) canvas.width = canvas.height = px;
        ctx.setTransform(px / 24, 0, 0, px / 24, 0, 0);
        ctx.clearRect(0, 0, 24, 24);
        const hit = Math.max(0, 1 - (t - hitAt) / 700);
        drawMoment(ctx, name, { t: t / 1000, on: onK, hit, n: this._n, ink, accent, dim });
      };
      const flip = (v: boolean, user: boolean) => {
        if (v === this._on) return;
        this._on = v;
        if (info.kind === 'toggle') root.setAttribute('aria-pressed', String(v));
        if (user) this.emit('change', { name, pressed: v, count: this._n });
        if (this.reduced) draw((onK = v ? 1 : 0, clock));
      };
      this._flip = flip;
      const press = () => {
        hitAt = clock;
        if (info.kind === 'toggle') {
          if (info.states > 2) this._n = (this._n + 1) % 1000;
          flip(info.states > 2 ? !this._on : !this._on, true);
        }
        tick(this, info.kind === 'press' ? 12 : 8);
        this.emit('press', { name });
        if (this.reduced) draw(clock);
      };
      this.listen(root, 'click', press);
      let stop: (() => void) | null = null;
      clock = typeof performance !== 'undefined' ? performance.now() : 0;
      draw(this.reduced ? 1200 : clock);
      if (!this.reduced)
        this.inView((v) => {
          stop?.();
          stop = v
            ? onFrame((t: number, dt: number) => {
                clock = t;
                const goal = this._on ? 1 : 0;
                onK += (goal - onK) * Math.min(1, (dt || 16) / 90);
                if (Math.abs(goal - onK) < 0.002) onK = goal;
                draw(t);
              }, root)
            : null;
        });
      this.onCleanup(() => {
        stop?.();
        this._flip = null;
        root.remove();
      });
    }
  }, { id: 'moment-tile-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}

export function defineMomentGrid(tag = 'usa-moment-grid'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MomentGrid extends Base {
    static get observedAttributes(): string[] {
      return ['set', 'columns', 'haptics'];
    }
    mount(): void {
      const set = this.getAttribute('set') === 'dark' ? 'dark' : 'light';
      const root = make('div', 'usa-mg');
      root.dataset.theme = set;
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', set === 'dark' ? 'Interactions, dark' : 'Interactions, light');
      const cols = Math.max(1, Math.min(12, Math.round(this.num('columns', 6))));
      root.style.setProperty('--mg-cols', String(cols));
      const own = Array.from(this.children).filter((el) => el !== root);
      if (own.length) root.append(...own);
      else {
        const tileTag = this.localName.startsWith('mo-') ? 'mo-moment-tile' : 'usa-moment-tile';
        for (const n of set === 'dark' ? MOMENT_DARK : MOMENT_LIGHT) {
          const t = document.createElement(tileTag);
          t.setAttribute('name', n);
          t.setAttribute('theme', set);
          if (this.flag('haptics')) t.setAttribute('haptics', '');
          root.append(t);
        }
      }
      this.append(root);
      const moveTo = (x: number, y: number) => {
        root.style.setProperty('--mx', `${x}%`);
        root.style.setProperty('--my', `${y}%`);
      };
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        const r = root.getBoundingClientRect();
        if (r.width) moveTo(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      });
      let wander: ReturnType<typeof setInterval> | undefined;
      if (!this.reduced) {
        let k = 0;
        wander = setInterval(() => {
          if (root.matches(':hover')) return;
          k++;
          moveTo(50 + Math.cos(k * 0.9) * 32, 50 + Math.sin(k * 1.3) * 30);
        }, 2750);
      }
      this.onCleanup(() => {
        clearInterval(wander);
        const kids = Array.from(root.children);
        if (own.length) this.append(...kids);
        root.remove();
      });
    }
  }, { id: 'moment-tile-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}

