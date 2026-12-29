import { defineElement, raf, caf, type UsaElement } from '../base';
import { ownChildren, part, nextId, arrowIndex } from './shared';
import css from './tab-bar.css?raw';

/**
 * `<usa-tab-bar>` (6.2) — tabs with an animated indicator that stretches
 * from the old tab to the new one (leading edge first, then the trailing edge
 * catches up). Children: `<button>` tabs, and optional panels marked
 * `data-panel` (in the same order). Attributes: `indicator` (`pill` ·
 * `underline` · `glow` · `gooey`), `selected` (index), `label`. Arrow keys,
 * Home/End. API: `select(i)`, `selected`. Events: `usa:change` (`{ index, from }`).
 * Panels slide in from the side of travel. Reduced motion: no stretch / slide.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): each edge of the indicator rides its own spring, the edge in front
 * on a stiffer one, so the stretch (front edge first, back edge catching up) comes out of the physics rather than a
 * fixed keyframe, and a new pick mid-flight carries on from where both edges are. Lit from the top left, cobalt by
 * default, and the glow indicator is a soft halo instead of a neon ring. Tags, attributes, events and CSS variables are
 * unchanged.
 */
export interface UsaTabBarElement extends UsaElement {
  selected: number;
  select(i: number): void;
}

export const TAB_INDICATORS = ['pill', 'underline', 'glow', 'gooey'] as const;

/** The edge in front and the edge behind: the front one is stiffer, so it leads and the back one catches up. */
export const TAB_LEAD = { stiffness: 420, damping: 34 } as const;
export const TAB_TRAIL = { stiffness: 170, damping: 24 } as const;

/** One step of a unit-mass spring toward `to` (semi-implicit Euler in 4 ms slices). Returns `[x, v]`. */
export function tabSpring(x: number, v: number, to: number, dtMs: number, s: { stiffness: number; damping: number }): [number, number] {
  let left = Math.min(64, Math.max(0, dtMs)) / 1000;
  while (left > 1e-9) {
    const h = Math.min(0.004, left);
    v += (-s.stiffness * (x - to) - s.damping * v) * h;
    x += v * h;
    left -= h;
  }
  return [x, v];
}

export function defineTabBar(tag = 'usa-tab-bar'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaTabBar extends Base {
        static get observedAttributes(): string[] {
          return ['indicator', 'label', 'selected'];
        }
        private _tabs: HTMLElement[] = [];
        private _panels: HTMLElement[] = [];
        private _ink: HTMLElement | null = null;
        private _i = 0;

        get selected(): number {
          return this._i;
        }
        set selected(v: number) {
          this.select(v);
        }

        mount(): void {
          const ind = this.str('indicator', 'pill');
          this.dataset.indicator = (TAB_INDICATORS as readonly string[]).includes(ind) ? ind : 'pill';
          let list = this.querySelector<HTMLElement>(':scope > .usa-tab-bar-list');
          if (!list) {
            list = part('div', 'usa-tab-bar-list');
            this.prepend(list);
          }
          list.setAttribute('role', 'tablist');
          list.setAttribute('aria-label', this.str('label', 'Tabs'));
          const kids = ownChildren(this);
          this._panels = kids.filter((k) => k.hasAttribute('data-panel'));
          for (const k of kids) if (!k.hasAttribute('data-panel') && k.matches('button,[data-tab]')) list.append(k);
          this._tabs = Array.from(list.children).filter((c): c is HTMLElement => c instanceof HTMLElement && !c.classList.contains('usa-tab-bar-ink'));
          this._ink = list.querySelector('.usa-tab-bar-ink') || part('span', 'usa-tab-bar-ink', { 'aria-hidden': 'true' });
          list.prepend(this._ink);
          this._tabs.forEach((t, i) => {
            t.setAttribute('role', 'tab');
            if (t.localName === 'button' && !t.hasAttribute('type')) t.setAttribute('type', 'button');
            t.id ||= nextId('usa-tab');
            const p = this._panels[i];
            if (p) {
              p.id ||= nextId('usa-tabpanel');
              p.classList.add('usa-tab-bar-panel');
              p.setAttribute('role', 'tabpanel');
              p.setAttribute('aria-labelledby', t.id);
              p.tabIndex = 0;
              t.setAttribute('aria-controls', p.id);
            }
            this.listen(t, 'click', () => this.select(i));
          });
          this.listen(list, 'keydown', (e: KeyboardEvent) => {
            const n = arrowIndex(e, this._i, this._tabs.length);
            if (n < 0) return;
            e.preventDefault();
            this.select(n);
            this._tabs[n].focus();
          });
          this._i = Math.min(Math.max(0, Math.round(this.num('selected', 0))), Math.max(0, this._tabs.length - 1));
          this.onCleanup(() => {
            if (this._frame) caf(this._frame);
            this._frame = 0;
          });
          this.sync(-1);
          if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver(() => this.place());
            ro.observe(list);
            this.onCleanup(() => ro.disconnect());
          }
        }

        private rect(i: number): [number, number] {
          const t = this._tabs[i];
          return t ? [t.offsetLeft, t.offsetWidth] : [0, 0];
        }
        // the indicator's two edges (px from the list's left) and their speeds
        private _l = 0;
        private _r = 0;
        private _lv = 0;
        private _rv = 0;
        private _dir = 0;
        private _frame = 0;
        private paint(): void {
          if (!this._ink) return;
          const l = Math.min(this._l, this._r), r = Math.max(this._l, this._r);
          this._ink.style.transform = `translateX(${Math.round(l * 100) / 100}px)`;
          this._ink.style.width = `${Math.round((r - l) * 100) / 100}px`;
        }
        private place(): void {
          if (!this._ink) return;
          const [x, w] = this.rect(this._i);
          if (this._frame) return; // a move in flight reads the new target each frame
          this._l = x;
          this._r = x + w;
          this._lv = this._rv = 0;
          this.paint();
        }
        private travel(): void {
          if (this._frame) return;
          let last = 0;
          const step = (now: number) => {
            this._frame = 0;
            const dt = Math.min(64, last ? now - last : 16);
            last = now;
            const [x, w] = this.rect(this._i);
            // going right, the right edge leads; going left, the left edge leads
            const right = this._dir >= 0;
            [this._l, this._lv] = tabSpring(this._l, this._lv, x, dt, right ? TAB_TRAIL : TAB_LEAD);
            [this._r, this._rv] = tabSpring(this._r, this._rv, x + w, dt, right ? TAB_LEAD : TAB_TRAIL);
            const rest = Math.abs(this._l - x) < 0.2 && Math.abs(this._r - x - w) < 0.2 && Math.abs(this._lv) < 4 && Math.abs(this._rv) < 4;
            if (rest) {
              this._l = x;
              this._r = x + w;
              this._lv = this._rv = 0;
              this.paint();
              return;
            }
            this.paint();
            this._frame = raf(step, this);
          };
          this._frame = raf(step, this);
        }

        private sync(from: number): void {
          this._tabs.forEach((t, k) => {
            t.setAttribute('aria-selected', String(k === this._i));
            t.tabIndex = k === this._i ? 0 : -1;
          });
          this._panels.forEach((p, k) => (p.hidden = k !== this._i));
          if (from < 0 || from === this._i || !this._ink || this.reduced) {
            if (this._frame) caf(this._frame);
            this._frame = 0;
            this.place();
            return;
          }
          // stretchy travel: each edge on its own spring, the one in front stiffer
          const [x0] = this.rect(from);
          const [x1] = this.rect(this._i);
          const right = x1 > x0;
          this._dir = right ? 1 : -1;
          this.travel();
          const p = this._panels[this._i];
          if (p) this.motion(p, [{ opacity: 0, transform: `translateX(${right ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
        }

        select(i: number): void {
          const n = Math.min(Math.max(0, Math.round(i)), this._tabs.length - 1);
          if (n === this._i || n < 0) return;
          const from = this._i;
          this._i = n;
          this.sync(from);
          this.emit('change', { index: n, from });
        }
      }
      return UsaTabBar as unknown as CustomElementConstructor;
    },
    { id: 'tab-bar', text: css }
  );
}
