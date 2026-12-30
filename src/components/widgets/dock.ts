import { raf as sraf, caf as scaf } from '../base';
import { defineElement, type UsaElement } from '../base';
import { ownChildren } from './shared';
import css from './dock.css?raw';

/**
 * `<usa-dock>` (6.6) — a macOS-style dock: items magnify with a smooth
 * cosine falloff as the pointer moves along it, neighbours make room, and a
 * click bounces the item (`bounce`). Children are the items (`<a>` /
 * `<button>`, each with an accessible name); `data-label` shows a tooltip
 * label above the hovered item. Attributes: `magnify` (max scale, 1.9),
 * `range` (px of influence, 140), `orientation="horizontal | vertical"`.
 * Keyboard focus magnifies the focused item. Reduced motion: no
 * magnification or bounce (labels still show).
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a dock with weight. The size each item should have
 * (`--usa-dock-s`, set at once) is followed by the size it shows (`--usa-dock-v`) on a stiff spring, so the wave
 * of magnification trails the pointer a hair and settles instead of snapping by transition; a click hops the
 * item, squashes it a touch as it lands and hops once more, lower; glass tiles with a lit top edge; the label is
 * a small frosted plate that rises in.
 */
/** Spring for the shown size: stiff, a little under critical damping (6.6, 18.11). */
export const DOCK_SPRING = { stiffness: 520, damping: 38 } as const;
/** One step of the shown size toward its target (sub-stepped, `dtMs` capped at 64). */
export function dockSpring(x: number, v: number, to: number, dtMs: number, s: { stiffness: number; damping: number } = DOCK_SPRING): [number, number] {
  let left = Math.min(64, Math.max(0, dtMs)) / 1000;
  while (left > 1e-9) {
    const h = Math.min(0.004, left);
    v += (-s.stiffness * (x - to) - s.damping * v) * h;
    x += v * h;
    left -= h;
  }
  return [x, v];
}
/** The hop: rise, land with a small squash, a lower second hop, settle (`[lift 0–1, squash]` per step). */
export function dockHop(n = 30): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let lift = 0;
    let sq = 0;
    if (t < 0.46) lift = Math.sin((t / 0.46) * Math.PI);
    else if (t < 0.56) sq = Math.sin(((t - 0.46) / 0.1) * Math.PI);
    else if (t < 0.86) lift = 0.38 * Math.sin(((t - 0.56) / 0.3) * Math.PI);
    else sq = 0.4 * Math.sin(((t - 0.86) / 0.14) * Math.PI);
    out.push([i === n ? 0 : lift, i === n ? 0 : sq]);
  }
  return out;
}
export interface UsaDockElement extends UsaElement {
  readonly items: HTMLElement[];
}

export function defineDock(tag = 'usa-dock'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaDock extends Base {
        static get observedAttributes(): string[] {
          return ['orientation', 'magnify', 'range', 'label', 'bounce'];
        }
        private _items: HTMLElement[] = [];
        private _raf = 0;
        private _loop = 0;
        private _last = 0;
        private _sv = new WeakMap<HTMLElement, [number, number]>();

        get items(): HTMLElement[] {
          return this._items;
        }

        mount(): void {
          this.dataset.orientation = this.str('orientation', 'horizontal') === 'vertical' ? 'vertical' : 'horizontal';
          this.setAttribute('role', this.getAttribute('role') || 'toolbar');
          if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.str('label', 'Dock'));
          this._items = ownChildren(this);
          this._items.forEach((it) => {
            it.classList.add('usa-dock-item');
            if (it.dataset.label && !it.getAttribute('aria-label') && !it.textContent?.trim()) it.setAttribute('aria-label', it.dataset.label);
            this.listen(it, 'click', () => this.bounce(it));
            this.listen(it, 'focus', () => this.magnifyAt(this.center(it)));
            this.listen(it, 'blur', () => this.magnifyAt(null));
          });
          this.listen(this, 'pointermove', (e: PointerEvent) => {
            const v = this.dataset.orientation === 'vertical' ? e.clientY : e.clientX;
            if (!this._raf) this._raf = typeof requestAnimationFrame === 'function' ? sraf(() => ((this._raf = 0), this.magnifyAt(v))) : (this.magnifyAt(v), 0);
          });
          this.listen(this, 'pointerleave', () => this.magnifyAt(null));
          this.onCleanup(() => {
            if (this._raf && typeof cancelAnimationFrame === 'function') scaf(this._raf);
            if (this._loop) scaf(this._loop);
          });
        }

        private center(it: HTMLElement): number {
          const r = it.getBoundingClientRect();
          return this.dataset.orientation === 'vertical' ? r.top + r.height / 2 : r.left + r.width / 2;
        }

        /** Scale every item by its distance to `pos` (client px), or reset with `null`. */
        magnifyAt(pos: number | null): void {
          const max = this.num('magnify', 1.9);
          const range = Math.max(20, this.num('range', 140));
          for (const it of this._items) {
            let s = 1;
            if (pos !== null && !this.reduced) {
              const d = Math.abs(this.center(it) - pos);
              if (d < range) s = 1 + (max - 1) * (0.5 + 0.5 * Math.cos((d / range) * Math.PI));
            }
            it.style.setProperty('--usa-dock-s', s.toFixed(3));
            it.toggleAttribute('data-near', s > 1.5 || (pos !== null && this.reduced && Math.abs(this.center(it) - pos) < 24));
            if (this.reduced) it.style.setProperty('--usa-dock-v', s.toFixed(3));
          }
          if (!this.reduced) this.follow();
        }

        /** Let each item's shown size (`--usa-dock-v`) catch up with its target on the spring. */
        private follow(): void {
          if (this._loop) return;
          this._last = 0;
          const step = (now: number): void => {
            this._loop = 0;
            const dt = this._last ? now - this._last : 16;
            this._last = now;
            let moving = false;
            for (const it of this._items) {
              const to = Number(it.style.getPropertyValue('--usa-dock-s')) || 1;
              const [x0, v0] = this._sv.get(it) || [1, 0];
              let [x, v] = dockSpring(x0, v0, to, dt);
              if (Math.abs(x - to) < 0.002 && Math.abs(v) < 0.02) (x = to), (v = 0);
              else moving = true;
              this._sv.set(it, [x, v]);
              it.style.setProperty('--usa-dock-v', x.toFixed(4));
            }
            if (moving) this._loop = sraf(step);
          };
          this._loop = sraf(step);
        }

        bounce(it: HTMLElement): void {
          if (this.reduced || !this.flag('bounce')) return;
          const v = this.dataset.orientation === 'vertical';
          const h = v ? 18 : 22;
          // hop, land with a small squash from the base, a lower second hop, settle
          this.motion(
            it,
            dockHop().map(([lift, sq]) => ({ translate: v ? `${(lift * h).toFixed(2)}px 0` : `0 ${(-lift * h).toFixed(2)}px`, scale: v ? `${(1 - 0.1 * sq).toFixed(4)} ${(1 + 0.06 * sq).toFixed(4)}` : `${(1 + 0.06 * sq).toFixed(4)} ${(1 - 0.1 * sq).toFixed(4)}` })),
            { duration: 820, easing: 'linear' }
          );
        }
      }
      return UsaDock as unknown as CustomElementConstructor;
    },
    { id: 'dock', text: css }
  );
}
