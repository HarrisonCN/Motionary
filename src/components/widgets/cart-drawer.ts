import { raf as sraf, caf as scaf } from '../base';
import { defineElement, type UsaElement } from '../base';
import css from './cart-drawer.css?raw';

export interface CartItem {
  id?: string;
  name: string;
  price: number;
  qty?: number;
  img?: string;
}

/**
 * `<usa-cart-drawer>` (7.3) — a cart button with a count badge plus a drawer
 * that slides in from the side. `add(item)` slides the line in (or bumps its
 * quantity), the badge bumps and the total rolls; lines remove with a collapse.
 * `open` / `close()` / `toggle()`; Esc and the backdrop close it; focus moves
 * into the panel and back. `currency` (default "$"), `label`. Events
 * `usa:change` (`{ items, total }`), `usa:open`, `usa:close`. The panel is a
 * labelled `dialog`; the badge count is announced. Reduced motion: no slide,
 * bump or roll.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a bag that fills. Adding an item, the bag button takes
 * it with a small dip and bounce and the badge pops on a spring; the drawer slides in on a firm spring over a
 * blurred backdrop, its rows rising in one after another; a new row opens its space and slides in, a changed row
 * glows softly while its count pops, and a removed row slides away as its space closes; drawn bag and close icons.
 */
export interface UsaCartDrawerElement extends UsaElement {
  items: CartItem[];
  readonly total: number;
  readonly count: number;
  open: boolean;
  add(item: CartItem): void;
  removeItem(id: string): void;
  toggle(force?: boolean): void;
}

/** Cart total (7.3). */
export const cartTotal = (items: CartItem[]): number => Math.round(items.reduce((a, i) => a + (Number(i.price) || 0) * (i.qty || 1), 0) * 100) / 100;

/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
export function cartSpring(n = 20, zeta = 0.8, w = 10): number[] {
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
const BAG = '<svg class="usa-cd2-bag" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.2a1.6 1.6 0 0 1-1.6 1.5H8.1a1.6 1.6 0 0 1-1.6-1.5z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/></svg>';
const CLOSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

export function defineCartDrawer(tag = 'usa-cart-drawer'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaCartDrawer extends Base {
        static get observedAttributes(): string[] {
          return ['label', 'items', 'currency'];
        }
        private _items: CartItem[] = [];
        private _open = false;
        private _ret: HTMLElement | null = null;

        get items(): CartItem[] {
          return this._items.map((i) => ({ ...i }));
        }
        set items(v: CartItem[]) {
          this._items = (v || []).map((i) => ({ ...i, id: i.id || i.name, qty: i.qty || 1 }));
          if (this.isConnected) this.render(null);
        }
        get total(): number {
          return cartTotal(this._items);
        }
        get count(): number {
          return this._items.reduce((a, i) => a + (i.qty || 1), 0);
        }
        get open(): boolean {
          return this._open;
        }
        set open(v: boolean) {
          this.toggle(!!v);
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          const label = this.str('label', 'Cart');
          this.insertAdjacentHTML('afterbegin', `<button type="button" class="usa-cd2-toggle" data-usa-part aria-haspopup="dialog" aria-expanded="false">${BAG}<b class="usa-cd2-badge" aria-live="polite"></b></button><div class="usa-cd2-backdrop" data-usa-part hidden></div><div class="usa-cd2-panel" data-usa-part role="dialog" aria-modal="true" hidden tabindex="-1"><header><strong></strong><button type="button" class="usa-cd2-close" aria-label="Close">${CLOSE}</button></header><ul class="usa-cd2-list"></ul><p class="usa-cd2-empty">Your cart is empty</p><footer><span>Total</span><b class="usa-cd2-total"></b></footer></div>`);
          (this.querySelector('.usa-cd2-panel strong') as HTMLElement).textContent = label;
          this.querySelector('.usa-cd2-panel')!.setAttribute('aria-label', label);
          this.listen(this.querySelector('.usa-cd2-toggle')!, 'click', () => this.toggle());
          this.listen(this.querySelector('.usa-cd2-close')!, 'click', () => this.toggle(false));
          this.listen(this.querySelector('.usa-cd2-backdrop')!, 'click', () => this.toggle(false));
          this.listen(this, 'keydown', (e: KeyboardEvent) => e.key === 'Escape' && this._open && this.toggle(false));
          this.listen(this.querySelector('.usa-cd2-list')!, 'click', (e: Event) => {
            const b = (e.target as HTMLElement).closest('[data-rm]') as HTMLElement | null;
            if (b) this.removeItem(b.dataset.rm!);
          });
          if (!this._items.length) {
            try {
              const init = JSON.parse(this.str('items', '[]'));
              if (Array.isArray(init)) this._items = init.map((i: CartItem) => ({ ...i, id: i.id || i.name, qty: i.qty || 1 }));
            } catch {
              /* ignore bad JSON */
            }
          }
          this.render(null);
        }

        toggle(force?: boolean): void {
          const on = force ?? !this._open;
          if (on === this._open) return;
          this._open = on;
          const panel = this.querySelector('.usa-cd2-panel') as HTMLElement;
          const bd = this.querySelector('.usa-cd2-backdrop') as HTMLElement;
          this.querySelector('.usa-cd2-toggle')!.setAttribute('aria-expanded', String(on));
          this.toggleAttribute('data-open', on);
          if (on) {
            this._ret = (document.activeElement as HTMLElement) || null;
            panel.hidden = bd.hidden = false;
            bd.getAnimations?.().forEach((a) => a.cancel());
            if (!this.reduced) {
              // the drawer slides in on a firm spring over a blurred backdrop; its rows rise in one after another
              this.motion(panel, cartSpring(22, 0.9, 11).map((v) => ({ transform: `translateX(${(105 * (1 - v)).toFixed(2)}%)` })), { duration: 520, easing: 'linear' });
              this.motion(bd, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
              const rows = Array.from(panel.querySelectorAll<HTMLElement>('.usa-cd2-item, .usa-cd2-empty:not([hidden]), footer'));
              rows.forEach((r, i) => this.motion(r, cartSpring(16, 0.8, 11).map((v) => ({ transform: `translateX(${(28 * (1 - v)).toFixed(2)}px)`, opacity: Math.min(1, v * 1.5) })), { duration: 440, delay: 90 + i * 40, easing: 'linear', fill: 'backwards' }));
            }
            panel.focus();
            this.emit('open', {});
          } else {
            const done = () => {
              if (!this._open) panel.hidden = bd.hidden = true;
            };
            const a = this.reduced ? null : this.motion(panel, [{ transform: 'none' }, { transform: 'translateX(105%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,.9,.6)' });
            if (!this.reduced) this.motion(bd, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
            if (a) a.finished.then(done, done);
            else done();
            this._ret?.focus?.();
            this.emit('close', {});
          }
        }

        add(item: CartItem): void {
          const id = item.id || item.name;
          const hit = this._items.find((i) => i.id === id);
          if (hit) hit.qty = (hit.qty || 1) + (item.qty || 1);
          else this._items.push({ ...item, id, qty: item.qty || 1 });
          this.render(id);
        }

        removeItem(id: string): void {
          const li = Array.from(this.querySelectorAll<HTMLElement>('.usa-cd2-item')).find((n) => n.dataset.id === id) || null;
          this._items = this._items.filter((i) => i.id !== id);
          // a removed row slides away while its space closes
          const a = li && !this.reduced ? this.motion(li, [{ opacity: 1, transform: 'none', maxHeight: `${li.offsetHeight}px` }, { opacity: 0, transform: 'translateX(-24px)', maxHeight: `${li.offsetHeight}px`, offset: 0.45 }, { opacity: 0, transform: 'translateX(-24px)', maxHeight: '0px', paddingTop: '0', paddingBottom: '0' }], { duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }) : null;
          if (a) a.finished.then(() => this.render(null), () => this.render(null));
          else this.render(null);
        }

        private render(changed: string | null): void {
          const cur = this.str('currency', '$');
          const list = this.querySelector('.usa-cd2-list') as HTMLElement;
          const old = new Map(Array.from(list.children).map((li) => [(li as HTMLElement).dataset.id, li as HTMLElement]));
          for (const it of this._items) {
            let li = old.get(it.id!);
            old.delete(it.id!);
            const isNew = !li;
            if (!li) {
              li = document.createElement('li');
              li.className = 'usa-cd2-item';
              li.dataset.id = it.id!;
              li.innerHTML = `${it.img ? '<img alt="">' : '<i aria-hidden="true"></i>'}<span class="usa-cd2-name"></span><span class="usa-cd2-qty"></span><span class="usa-cd2-price"></span><button type="button" class="usa-cd2-rm">×</button>`;
              if (it.img) li.querySelector('img')!.setAttribute('src', it.img);
            }
            (li.querySelector('.usa-cd2-name') as HTMLElement).textContent = it.name;
            (li.querySelector('.usa-cd2-qty') as HTMLElement).textContent = `×${it.qty || 1}`;
            (li.querySelector('.usa-cd2-price') as HTMLElement).textContent = `${cur}${((it.price || 0) * (it.qty || 1)).toFixed(2)}`;
            const rm = li.querySelector('.usa-cd2-rm') as HTMLElement;
            rm.dataset.rm = it.id!;
            rm.setAttribute('aria-label', `Remove ${it.name}`);
            list.appendChild(li);
            if (changed === it.id && !this.reduced) {
              const k = cartSpring(18, 0.72, 11);
              if (isNew) {
                // a new row opens its space and slides in
                const h = li.offsetHeight || 52;
                this.motion(li, k.map((v, j, a) => ({ maxHeight: `${(h * Math.min(1, (j / (a.length - 1)) * 2.2)).toFixed(1)}px`, transform: `translateX(${(36 * (1 - v)).toFixed(2)}px)`, opacity: Math.min(1, v * 1.4) })), { duration: 520, easing: 'linear' });
              } else {
                // a changed row glows softly while its count pops
                this.motion(li, [{ backgroundColor: 'rgb(36 86 232/.12)' }, { backgroundColor: 'rgb(36 86 232/0)' }], { duration: 900, easing: 'ease-out' });
                this.motion(li.querySelector('.usa-cd2-qty')!, k.map((v) => ({ transform: `scale(${(0.6 + 0.4 * v).toFixed(4)})` })), { duration: 420, easing: 'linear' });
              }
            }
          }
          old.forEach((li) => li.remove());
          const n = this.count;
          const badge = this.querySelector('.usa-cd2-badge') as HTMLElement;
          badge.textContent = n ? String(n) : '';
          this.querySelector('.usa-cd2-toggle')!.setAttribute('aria-label', `${this.str('label', 'Cart')}, ${n} item${n === 1 ? '' : 's'}`);
          if (changed && !this.reduced) {
            // the bag takes the item with a small dip and bounce; the badge pops on a spring
            const k = cartSpring(18, 0.42, 12);
            this.motion(this.querySelector('.usa-cd2-bag')!, k.map((v, j, a) => ({ transform: `translateY(${(j / (a.length - 1) < 0.15 ? 2.5 * (j / (a.length - 1)) / 0.15 : 2.5 * (1 - v)).toFixed(2)}px) scale(${(0.92 + 0.08 * v).toFixed(4)})` })), { duration: 520, delay: 120, easing: 'linear' });
            this.motion(badge, k.map((v) => ({ transform: `scale(${(0.4 + 0.6 * v).toFixed(4)})` })), { duration: 480, delay: 160, easing: 'linear', fill: 'backwards' });
          }
          (this.querySelector('.usa-cd2-empty') as HTMLElement).hidden = !!this._items.length;
          const tot = this.querySelector('.usa-cd2-total') as HTMLElement;
          const to = this.total;
          const from = Number(tot.dataset.v || 0);
          tot.dataset.v = String(to);
          if (this.reduced || from === to || typeof requestAnimationFrame !== 'function') tot.textContent = `${cur}${to.toFixed(2)}`;
          else {
            const t0 = performance.now();
            const f = (now: number) => {
              const k = Math.min(1, (now - t0) / 500);
              tot.textContent = `${cur}${(from + (to - from) * (1 - Math.pow(1 - k, 3))).toFixed(2)}`;
              if (k < 1) sraf(f);
            };
            sraf(f);
          }
          this.emit('change', { items: this.items, total: to });
        }
      }
      return UsaCartDrawer as unknown as CustomElementConstructor;
    },
    { id: 'cart-drawer', text: css }
  );
}
