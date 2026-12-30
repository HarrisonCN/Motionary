'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var registry = require('../chunks/registry-BEkUBqxa.cjs');
require('../chunks/builtins-C_G8eqNw.cjs');
var components_fxShop = require('../components/fx-shop.cjs');

var css = "usa-add-to-cart{display:inline-block}.usa-atc-btn{position:relative;display:inline-grid;place-items:center;min-width:var(--usa-atc-w,150px);padding:12px 20px;border:0;border-radius:999px;background:linear-gradient(rgb(255 255 255/.14),rgb(255 255 255/0) 55%),var(--usa-atc-bg,#2456E8);color:#fff;font:650 14px/1 system-ui,sans-serif;letter-spacing:.005em;cursor:pointer;overflow:hidden;isolation:isolate;box-shadow:inset 0 1px 0 rgb(255 255 255/.22),0 1px 2px rgb(18 19 22/.16),0 8px 18px -10px color-mix(in srgb,var(--usa-atc-bg,#2456E8) 80%,transparent);transition:box-shadow .3s,transform .16s cubic-bezier(.3,1.5,.5,1)}.usa-atc-btn:active{transform:scale(.96)}.usa-atc-fill{position:absolute;inset:0;z-index:-1;background:linear-gradient(rgb(255 255 255/.14),rgb(255 255 255/0) 55%),var(--usa-atc-ok,#2FA36B);opacity:0;pointer-events:none}usa-add-to-cart[data-added] .usa-atc-fill{opacity:1}usa-add-to-cart[data-added] .usa-atc-btn{box-shadow:inset 0 1px 0 rgb(255 255 255/.22),0 1px 2px rgb(18 19 22/.16),0 8px 18px -10px color-mix(in srgb,var(--usa-atc-ok,#2FA36B) 80%,transparent)}.usa-atc-btn>span{grid-area:1/1;display:inline-flex;align-items:center;gap:6px}.usa-atc-done{transform:translateY(120%);opacity:0}usa-add-to-cart[data-added] .usa-atc-label{transform:translateY(-120%);opacity:0}usa-add-to-cart[data-added] .usa-atc-done{transform:none;opacity:1}.usa-atc-check{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14;stroke-dashoffset:14}usa-add-to-cart[data-added] .usa-atc-check{stroke-dashoffset:0;transition:stroke-dashoffset .34s cubic-bezier(.4,0,.2,1) .14s}.usa-atc-btn:focus-visible{outline:2px solid var(--usa-atc-bg,#2456E8);outline-offset:3px}.usa-atc-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}@media (prefers-reduced-motion:reduce){.usa-atc-btn{transition:none}usa-add-to-cart[data-added] .usa-atc-check{transition:none}}";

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
function atcSpring(n = 16, zeta = 0.6) {
    const w = 10;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
const CHECK = '<svg class="usa-atc-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.6 8.4l2.9 2.9 5.9-6.3"/></svg>';
function defineAddToCart(tag = 'usa-add-to-cart') {
    return base.defineElement(tag, (Base) => {
        class UsaAddToCart extends Base {
            constructor() {
                super(...arguments);
                this._t = 0;
                this._at = null;
            }
            static get observedAttributes() {
                return ['label', 'added', 'item', 'cart', 'from', 'hold'];
            }
            mount() {
                components_fxShop.registerShopPack();
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const label = this.textContent?.trim() || this.str('label', 'Add to cart');
                this.textContent = '';
                this.insertAdjacentHTML('afterbegin', '<button type="button" class="usa-atc-btn" data-usa-part><i class="usa-atc-fill" aria-hidden="true"></i><span class="usa-atc-label"></span><span class="usa-atc-done" aria-hidden="true">' + CHECK + '<span></span></span></button><span class="usa-atc-live" data-usa-part aria-live="polite"></span>');
                this.querySelector('.usa-atc-label').textContent = label;
                this.querySelector('.usa-atc-done span').textContent = this.str('added', 'Added');
                const btn = this.querySelector('.usa-atc-btn');
                this.listen(btn, 'pointerdown', (e) => {
                    const r = btn.getBoundingClientRect();
                    this._at = [e.clientX - r.left, e.clientY - r.top];
                });
                this.listen(btn, 'click', () => this.add());
                this.onCleanup(() => this._t && clearTimeout(this._t));
            }
            add() {
                let item = {};
                try {
                    item = JSON.parse(this.str('item', '{}'));
                }
                catch {
                    item = { name: this.str('item', '') };
                }
                const cartSel = this.str('cart', '[data-cart]');
                const cart = base.queryAttr(cartSel);
                const from = base.queryAttr(this.str('from')) || this.closest('[data-product]')?.querySelector('img') || this;
                if (registry.getEffect('fly-to-cart'))
                    void registry.playEffect(from, 'fly-to-cart', { to: cart?.matches('usa-cart-drawer,mo-cart-drawer') ? `${cartSel} .usa-cd2-toggle` : cartSel });
                cart?.add?.(item);
                this.setAttribute('data-added', '');
                this.querySelector('.usa-atc-live').textContent = `${this.str('added', 'Added')} to cart`;
                const btn = this.querySelector('.usa-atc-btn');
                if (!this.reduced) {
                    // the button gives and springs back; green spreads out from where it was pressed
                    const k = atcSpring();
                    this.motion(btn, k.map((v) => ({ transform: `scale(${(0.95 + 0.05 * v).toFixed(4)})` })), { duration: 420, easing: 'linear' });
                    const r = btn.getBoundingClientRect();
                    const [x, y] = this._at || [r.width / 2, r.height / 2];
                    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 2;
                    this.motion(btn.querySelector('.usa-atc-fill'), [{ clipPath: `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` }, { clipPath: `circle(${far.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` }], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' });
                    this.motion(btn.querySelector('.usa-atc-label'), k.map((v, i, a) => ({ transform: `translateY(${(-110 * v).toFixed(1)}%)`, opacity: Math.max(0, 1 - (i / (a.length - 1)) * 3) })), { duration: 360, easing: 'linear', fill: 'forwards' });
                    this.motion(btn.querySelector('.usa-atc-done'), k.map((v, i, a) => ({ transform: `translateY(${(70 * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 440, delay: 90, easing: 'linear', fill: 'backwards' });
                }
                this._at = null;
                if (this._t)
                    clearTimeout(this._t);
                this._t = setTimeout(() => this.release(), this.num('hold', 1600));
                this.emit('add', { item });
            }
            /** The hold is over: the green drains back and the label settles in again. */
            release() {
                this._t = 0;
                const btn = this.querySelector('.usa-atc-btn');
                const label = btn?.querySelector('.usa-atc-label');
                label?.getAnimations?.().forEach((a) => a.cancel());
                this.removeAttribute('data-added');
                if (!btn || !label || this.reduced)
                    return;
                const k = atcSpring(16, 0.7);
                this.motion(btn.querySelector('.usa-atc-fill'), [{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
                this.motion(btn.querySelector('.usa-atc-done'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
                this.motion(label, k.map((v, i, a) => ({ transform: `translateY(${(60 * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 420, delay: 110, easing: 'linear', fill: 'backwards' });
            }
        }
        return UsaAddToCart;
    }, { id: 'add-to-cart', text: css });
}

exports.defineAddToCart = defineAddToCart;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/add-to-cart.cjs.map