'use strict';

var base = require('./base-Gf7P220y.cjs');

var css = "usa-cart-drawer{position:relative;display:inline-block;font:500 13px/1.3 system-ui,sans-serif}.usa-cd2-toggle{position:relative;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:var(--usa-cd2-btn,color-mix(in srgb,currentColor 7%,transparent));color:inherit;cursor:pointer;transition:background .2s,transform .14s}.usa-cd2-toggle:hover{background:var(--usa-cd2-btn,color-mix(in srgb,currentColor 11%,transparent))}.usa-cd2-toggle:active{transform:scale(.94)}.usa-cd2-bag{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.usa-cd2-badge{position:absolute;top:1px;right:1px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:linear-gradient(rgb(255 255 255/.18),rgb(255 255 255/0) 60%),#E5484D;box-shadow:0 0 0 2px var(--usa-cd2-ring,#fff),0 2px 4px -1px rgb(229 72 77/.5);color:#fff;font:700 10.5px/18px system-ui,sans-serif;font-variant-numeric:tabular-nums;text-align:center}.usa-cd2-badge:empty{display:none}.usa-cd2-backdrop{position:fixed;inset:0;background:rgb(18 19 22/.32);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:2147482000}.usa-cd2-panel{position:fixed;top:0;right:0;bottom:0;width:min(var(--usa-cd2-w,340px),92vw);display:flex;flex-direction:column;background:var(--usa-cd2-bg,#fff);color:#15171b;box-shadow:0 0 0 .5px rgb(18 19 22/.08),-20px 0 48px -16px rgb(18 19 22/.36);z-index:2147482001;outline:none}.usa-cd2-panel header,.usa-cd2-panel footer{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid rgb(18 19 22/.07)}.usa-cd2-panel header strong{font-size:15px;font-weight:650;letter-spacing:-.01em}.usa-cd2-panel footer{border:0;border-top:1px solid rgb(18 19 22/.07);margin-top:auto;font-size:14px}.usa-cd2-panel footer span{color:rgb(18 19 22/.6)}.usa-cd2-close,.usa-cd2-rm{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:50%;background:none;font-size:18px;line-height:1;cursor:pointer;color:rgb(18 19 22/.55);transition:background .16s,color .16s}.usa-cd2-close:hover,.usa-cd2-rm:hover{background:rgb(18 19 22/.06);color:#15171b}.usa-cd2-close svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}.usa-cd2-list{margin:0;padding:8px 10px;list-style:none;overflow-x:hidden;overflow-y:auto}.usa-cd2-item{display:grid;grid-template-columns:40px 1fr auto auto auto;align-items:center;gap:10px;padding:8px;border-radius:12px;overflow:hidden}.usa-cd2-item img,.usa-cd2-item i{width:40px;height:40px;border-radius:9px;object-fit:cover;background:linear-gradient(160deg,#DCE6FB,#9DB6F2);box-shadow:inset 0 0 0 .5px rgb(18 19 22/.08)}.usa-cd2-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.usa-cd2-qty{display:inline-block;color:rgb(18 19 22/.55);font-variant-numeric:tabular-nums}.usa-cd2-price,.usa-cd2-total{font-variant-numeric:tabular-nums;font-weight:650}.usa-cd2-total{font-size:17px;letter-spacing:-.01em}.usa-cd2-empty{margin:28px;text-align:center;color:rgb(18 19 22/.5)}.usa-cd2-toggle:focus-visible,.usa-cd2-close:focus-visible,.usa-cd2-rm:focus-visible{outline:2px solid #2456E8;outline-offset:2px}.usa-cd2-panel[hidden],.usa-cd2-backdrop[hidden]{display:none}@media (prefers-reduced-motion:reduce){.usa-cd2-toggle,.usa-cd2-close,.usa-cd2-rm{transition:none}}";

/** Cart total (7.3). */
const cartTotal = (items) => Math.round(items.reduce((a, i) => a + (Number(i.price) || 0) * (i.qty || 1), 0) * 100) / 100;
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
function cartSpring(n = 20, zeta = 0.8, w = 10) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
const BAG = '<svg class="usa-cd2-bag" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.2a1.6 1.6 0 0 1-1.6 1.5H8.1a1.6 1.6 0 0 1-1.6-1.5z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/></svg>';
const CLOSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
function defineCartDrawer(tag = 'usa-cart-drawer') {
    return base.defineElement(tag, (Base) => {
        class UsaCartDrawer extends Base {
            constructor() {
                super(...arguments);
                this._items = [];
                this._open = false;
                this._ret = null;
            }
            static get observedAttributes() {
                return ['label', 'items', 'currency'];
            }
            get items() {
                return this._items.map((i) => ({ ...i }));
            }
            set items(v) {
                this._items = (v || []).map((i) => ({ ...i, id: i.id || i.name, qty: i.qty || 1 }));
                if (this.isConnected)
                    this.render(null);
            }
            get total() {
                return cartTotal(this._items);
            }
            get count() {
                return this._items.reduce((a, i) => a + (i.qty || 1), 0);
            }
            get open() {
                return this._open;
            }
            set open(v) {
                this.toggle(!!v);
            }
            mount() {
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                const label = this.str('label', 'Cart');
                this.insertAdjacentHTML('afterbegin', `<button type="button" class="usa-cd2-toggle" data-usa-part aria-haspopup="dialog" aria-expanded="false">${BAG}<b class="usa-cd2-badge" aria-live="polite"></b></button><div class="usa-cd2-backdrop" data-usa-part hidden></div><div class="usa-cd2-panel" data-usa-part role="dialog" aria-modal="true" hidden tabindex="-1"><header><strong></strong><button type="button" class="usa-cd2-close" aria-label="Close">${CLOSE}</button></header><ul class="usa-cd2-list"></ul><p class="usa-cd2-empty">Your cart is empty</p><footer><span>Total</span><b class="usa-cd2-total"></b></footer></div>`);
                this.querySelector('.usa-cd2-panel strong').textContent = label;
                this.querySelector('.usa-cd2-panel').setAttribute('aria-label', label);
                this.listen(this.querySelector('.usa-cd2-toggle'), 'click', () => this.toggle());
                this.listen(this.querySelector('.usa-cd2-close'), 'click', () => this.toggle(false));
                this.listen(this.querySelector('.usa-cd2-backdrop'), 'click', () => this.toggle(false));
                this.listen(this, 'keydown', (e) => e.key === 'Escape' && this._open && this.toggle(false));
                this.listen(this.querySelector('.usa-cd2-list'), 'click', (e) => {
                    const b = e.target.closest('[data-rm]');
                    if (b)
                        this.removeItem(b.dataset.rm);
                });
                if (!this._items.length) {
                    try {
                        const init = JSON.parse(this.str('items', '[]'));
                        if (Array.isArray(init))
                            this._items = init.map((i) => ({ ...i, id: i.id || i.name, qty: i.qty || 1 }));
                    }
                    catch {
                        /* ignore bad JSON */
                    }
                }
                this.render(null);
            }
            toggle(force) {
                const on = force ?? !this._open;
                if (on === this._open)
                    return;
                this._open = on;
                const panel = this.querySelector('.usa-cd2-panel');
                const bd = this.querySelector('.usa-cd2-backdrop');
                this.querySelector('.usa-cd2-toggle').setAttribute('aria-expanded', String(on));
                this.toggleAttribute('data-open', on);
                if (on) {
                    this._ret = document.activeElement || null;
                    panel.hidden = bd.hidden = false;
                    bd.getAnimations?.().forEach((a) => a.cancel());
                    if (!this.reduced) {
                        // the drawer slides in on a firm spring over a blurred backdrop; its rows rise in one after another
                        this.motion(panel, cartSpring(22, 0.9, 11).map((v) => ({ transform: `translateX(${(105 * (1 - v)).toFixed(2)}%)` })), { duration: 520, easing: 'linear' });
                        this.motion(bd, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
                        const rows = Array.from(panel.querySelectorAll('.usa-cd2-item, .usa-cd2-empty:not([hidden]), footer'));
                        rows.forEach((r, i) => this.motion(r, cartSpring(16, 0.8, 11).map((v) => ({ transform: `translateX(${(28 * (1 - v)).toFixed(2)}px)`, opacity: Math.min(1, v * 1.5) })), { duration: 440, delay: 90 + i * 40, easing: 'linear', fill: 'backwards' }));
                    }
                    panel.focus();
                    this.emit('open', {});
                }
                else {
                    const done = () => {
                        if (!this._open)
                            panel.hidden = bd.hidden = true;
                    };
                    const a = this.reduced ? null : this.motion(panel, [{ transform: 'none' }, { transform: 'translateX(105%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,.9,.6)' });
                    if (!this.reduced)
                        this.motion(bd, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
                    if (a)
                        a.finished.then(done, done);
                    else
                        done();
                    this._ret?.focus?.();
                    this.emit('close', {});
                }
            }
            add(item) {
                const id = item.id || item.name;
                const hit = this._items.find((i) => i.id === id);
                if (hit)
                    hit.qty = (hit.qty || 1) + (item.qty || 1);
                else
                    this._items.push({ ...item, id, qty: item.qty || 1 });
                this.render(id);
            }
            removeItem(id) {
                const li = Array.from(this.querySelectorAll('.usa-cd2-item')).find((n) => n.dataset.id === id) || null;
                this._items = this._items.filter((i) => i.id !== id);
                // a removed row slides away while its space closes
                const a = li && !this.reduced ? this.motion(li, [{ opacity: 1, transform: 'none', maxHeight: `${li.offsetHeight}px` }, { opacity: 0, transform: 'translateX(-24px)', maxHeight: `${li.offsetHeight}px`, offset: 0.45 }, { opacity: 0, transform: 'translateX(-24px)', maxHeight: '0px', paddingTop: '0', paddingBottom: '0' }], { duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }) : null;
                if (a)
                    a.finished.then(() => this.render(null), () => this.render(null));
                else
                    this.render(null);
            }
            render(changed) {
                const cur = this.str('currency', '$');
                const list = this.querySelector('.usa-cd2-list');
                const old = new Map(Array.from(list.children).map((li) => [li.dataset.id, li]));
                for (const it of this._items) {
                    let li = old.get(it.id);
                    old.delete(it.id);
                    const isNew = !li;
                    if (!li) {
                        li = document.createElement('li');
                        li.className = 'usa-cd2-item';
                        li.dataset.id = it.id;
                        li.innerHTML = `${it.img ? '<img alt="">' : '<i aria-hidden="true"></i>'}<span class="usa-cd2-name"></span><span class="usa-cd2-qty"></span><span class="usa-cd2-price"></span><button type="button" class="usa-cd2-rm">×</button>`;
                        if (it.img)
                            li.querySelector('img').setAttribute('src', it.img);
                    }
                    li.querySelector('.usa-cd2-name').textContent = it.name;
                    li.querySelector('.usa-cd2-qty').textContent = `×${it.qty || 1}`;
                    li.querySelector('.usa-cd2-price').textContent = `${cur}${((it.price || 0) * (it.qty || 1)).toFixed(2)}`;
                    const rm = li.querySelector('.usa-cd2-rm');
                    rm.dataset.rm = it.id;
                    rm.setAttribute('aria-label', `Remove ${it.name}`);
                    list.appendChild(li);
                    if (changed === it.id && !this.reduced) {
                        const k = cartSpring(18, 0.72, 11);
                        if (isNew) {
                            // a new row opens its space and slides in
                            const h = li.offsetHeight || 52;
                            this.motion(li, k.map((v, j, a) => ({ maxHeight: `${(h * Math.min(1, (j / (a.length - 1)) * 2.2)).toFixed(1)}px`, transform: `translateX(${(36 * (1 - v)).toFixed(2)}px)`, opacity: Math.min(1, v * 1.4) })), { duration: 520, easing: 'linear' });
                        }
                        else {
                            // a changed row glows softly while its count pops
                            this.motion(li, [{ backgroundColor: 'rgb(36 86 232/.12)' }, { backgroundColor: 'rgb(36 86 232/0)' }], { duration: 900, easing: 'ease-out' });
                            this.motion(li.querySelector('.usa-cd2-qty'), k.map((v) => ({ transform: `scale(${(0.6 + 0.4 * v).toFixed(4)})` })), { duration: 420, easing: 'linear' });
                        }
                    }
                }
                old.forEach((li) => li.remove());
                const n = this.count;
                const badge = this.querySelector('.usa-cd2-badge');
                badge.textContent = n ? String(n) : '';
                this.querySelector('.usa-cd2-toggle').setAttribute('aria-label', `${this.str('label', 'Cart')}, ${n} item${n === 1 ? '' : 's'}`);
                if (changed && !this.reduced) {
                    // the bag takes the item with a small dip and bounce; the badge pops on a spring
                    const k = cartSpring(18, 0.42, 12);
                    this.motion(this.querySelector('.usa-cd2-bag'), k.map((v, j, a) => ({ transform: `translateY(${(j / (a.length - 1) < 0.15 ? 2.5 * (j / (a.length - 1)) / 0.15 : 2.5 * (1 - v)).toFixed(2)}px) scale(${(0.92 + 0.08 * v).toFixed(4)})` })), { duration: 520, delay: 120, easing: 'linear' });
                    this.motion(badge, k.map((v) => ({ transform: `scale(${(0.4 + 0.6 * v).toFixed(4)})` })), { duration: 480, delay: 160, easing: 'linear', fill: 'backwards' });
                }
                this.querySelector('.usa-cd2-empty').hidden = !!this._items.length;
                const tot = this.querySelector('.usa-cd2-total');
                const to = this.total;
                const from = Number(tot.dataset.v || 0);
                tot.dataset.v = String(to);
                if (this.reduced || from === to || typeof requestAnimationFrame !== 'function')
                    tot.textContent = `${cur}${to.toFixed(2)}`;
                else {
                    const t0 = performance.now();
                    const f = (now) => {
                        const k = Math.min(1, (now - t0) / 500);
                        tot.textContent = `${cur}${(from + (to - from) * (1 - Math.pow(1 - k, 3))).toFixed(2)}`;
                        if (k < 1)
                            base.raf(f);
                    };
                    base.raf(f);
                }
                this.emit('change', { items: this.items, total: to });
            }
        }
        return UsaCartDrawer;
    }, { id: 'cart-drawer', text: css });
}

exports.cartTotal = cartTotal;
exports.defineCartDrawer = defineCartDrawer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/cart-drawer-BkqEybgo.cjs.map