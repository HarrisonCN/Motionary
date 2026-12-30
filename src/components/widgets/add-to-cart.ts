import { defineElement, type UsaElement, queryAttr } from '../base';
import { getEffect, playEffect } from '../fx';
import { registerShopPack } from '../fx2/shop';
import css from './add-to-cart.css?raw';

/**
 * `<usa-add-to-cart>` (7.3) — a buy button: on click a ghost of the product
 * (`from` selector, default the closest `[data-product]` image) flies into
 * the cart (`cart` selector, default `[data-cart]`, or a `<usa-cart-drawer>`
 * whose `add()` is called with `item` JSON), then the button morphs into a
 * ✓ "Added" state for `hold` ms. `usa:add` (`{ item }`). A real `<button>`
 * inside; `aria-live` announces "Added to cart". Reduced motion: no flight
 * or morph — the cart just bumps.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, the button fills with "done" from where you
 * pressed. It gives a little on press and springs back; a green fill spreads out from the press point while
 * the label lifts away and a drawn check strokes in ahead of "Added"; when the hold ends the green drains
 * back and the label settles in again.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
export function atcSpring(n = 16, zeta = 0.6): number[] {
  const w = 10;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
const CHECK = '<svg class="usa-atc-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.6 8.4l2.9 2.9 5.9-6.3"/></svg>';
export interface UsaAddToCartElement extends UsaElement {
  add(): void;
}

export function defineAddToCart(tag = 'usa-add-to-cart'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaAddToCart extends Base {
        static get observedAttributes(): string[] {
          return ['label', 'added', 'item', 'cart', 'from', 'hold'];
        }
        private _t: ReturnType<typeof setTimeout> | 0 = 0;
        private _at: [number, number] | null = null;

        mount(): void {
          registerShopPack();
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          const label = this.textContent?.trim() || this.str('label', 'Add to cart');
          this.textContent = '';
          this.insertAdjacentHTML('afterbegin', '<button type="button" class="usa-atc-btn" data-usa-part><i class="usa-atc-fill" aria-hidden="true"></i><span class="usa-atc-label"></span><span class="usa-atc-done" aria-hidden="true">' + CHECK + '<span></span></span></button><span class="usa-atc-live" data-usa-part aria-live="polite"></span>');
          (this.querySelector('.usa-atc-label') as HTMLElement).textContent = label;
          (this.querySelector('.usa-atc-done span') as HTMLElement).textContent = this.str('added', 'Added');
          const btn = this.querySelector('.usa-atc-btn') as HTMLElement;
          this.listen(btn, 'pointerdown', (e: PointerEvent) => {
            const r = btn.getBoundingClientRect();
            this._at = [e.clientX - r.left, e.clientY - r.top];
          });
          this.listen(btn, 'click', () => this.add());
          this.onCleanup(() => this._t && clearTimeout(this._t));
        }

        add(): void {
          let item: unknown = {};
          try {
            item = JSON.parse(this.str('item', '{}'));
          } catch {
            item = { name: this.str('item', '') };
          }
          const cartSel = this.str('cart', '[data-cart]');
          const cart = queryAttr(cartSel) as (HTMLElement & { add?: (i: unknown) => void }) | null;
          const from = queryAttr(this.str('from')) || this.closest('[data-product]')?.querySelector('img') || this;
          if (getEffect('fly-to-cart')) void playEffect(from as HTMLElement, 'fly-to-cart', { to: cart?.matches('usa-cart-drawer,mo-cart-drawer') ? `${cartSel} .usa-cd2-toggle` : cartSel });
          cart?.add?.(item);
          this.setAttribute('data-added', '');
          (this.querySelector('.usa-atc-live') as HTMLElement).textContent = `${this.str('added', 'Added')} to cart`;
          const btn = this.querySelector('.usa-atc-btn') as HTMLElement;
          if (!this.reduced) {
            // the button gives and springs back; green spreads out from where it was pressed
            const k = atcSpring();
            this.motion(btn, k.map((v) => ({ transform: `scale(${(0.95 + 0.05 * v).toFixed(4)})` })), { duration: 420, easing: 'linear' });
            const r = btn.getBoundingClientRect();
            const [x, y] = this._at || [r.width / 2, r.height / 2];
            const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 2;
            this.motion(btn.querySelector('.usa-atc-fill')!, [{ clipPath: `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` }, { clipPath: `circle(${far.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` }], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' });
            this.motion(btn.querySelector('.usa-atc-label')!, k.map((v, i, a) => ({ transform: `translateY(${(-110 * v).toFixed(1)}%)`, opacity: Math.max(0, 1 - (i / (a.length - 1)) * 3) })), { duration: 360, easing: 'linear', fill: 'forwards' });
            this.motion(btn.querySelector('.usa-atc-done')!, k.map((v, i, a) => ({ transform: `translateY(${(70 * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 440, delay: 90, easing: 'linear', fill: 'backwards' });
          }
          this._at = null;
          if (this._t) clearTimeout(this._t);
          this._t = setTimeout(() => this.release(), this.num('hold', 1600));
          this.emit('add', { item });
        }

        /** The hold is over: the green drains back and the label settles in again. */
        private release(): void {
          this._t = 0;
          const btn = this.querySelector('.usa-atc-btn') as HTMLElement | null;
          const label = btn?.querySelector('.usa-atc-label') as HTMLElement | null;
          label?.getAnimations?.().forEach((a) => a.cancel());
          this.removeAttribute('data-added');
          if (!btn || !label || this.reduced) return;
          const k = atcSpring(16, 0.7);
          this.motion(btn.querySelector('.usa-atc-fill')!, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
          this.motion(btn.querySelector('.usa-atc-done')!, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
          this.motion(label, k.map((v, i, a) => ({ transform: `translateY(${(60 * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 420, delay: 110, easing: 'linear', fill: 'backwards' });
        }
      }
      return UsaAddToCart as unknown as CustomElementConstructor;
    },
    { id: 'add-to-cart', text: css }
  );
}
