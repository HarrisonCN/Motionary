'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var shared = require('../chunks/shared-Cy83NvQG.cjs');

var css = "usa-dock{display:inline-flex;align-items:flex-end;gap:var(--usa-dock-gap,8px);padding:8px 10px;border-radius:22px;background:var(--usa-dock-bg,rgb(255 255 255/.5));-webkit-backdrop-filter:blur(18px) saturate(1.7);backdrop-filter:blur(18px) saturate(1.7);box-sizing:border-box;height:calc(var(--usa-dock-size) + 16px);box-shadow:inset 0 0 0 .5px rgb(255 255 255/.7),inset 0 1px 0 rgb(255 255 255/.6),0 0 0 .5px rgb(18 19 22/.08),0 12px 32px -12px rgb(18 19 22/.38);--usa-dock-size:44px}usa-dock[data-orientation=\"vertical\"]{flex-direction:column;align-items:flex-start;height:auto;width:calc(var(--usa-dock-size) + 20px)}.usa-dock-item{--usa-dock-s:1;position:relative;display:grid;place-items:center;flex:none;width:calc(var(--usa-dock-size) * var(--usa-dock-v,var(--usa-dock-s)));height:calc(var(--usa-dock-size) * var(--usa-dock-v,var(--usa-dock-s)));border:0;padding:0;border-radius:calc(var(--usa-dock-size) * .27 * var(--usa-dock-v,var(--usa-dock-s)));background:var(--usa-dock-item,linear-gradient(180deg,#4F80F7,#2456E8));color:#fff;font-size:calc(var(--usa-dock-size) * .48 * var(--usa-dock-v,var(--usa-dock-s)));text-decoration:none;cursor:pointer;transform-origin:50% 100%;box-shadow:inset 0 1px 0 rgb(255 255 255/.35),inset 0 0 0 .5px rgb(255 255 255/.18),0 1px 1px rgb(18 19 22/.14),0 6px 14px -6px rgb(18 19 22/.4)}usa-dock[data-orientation=\"vertical\"] .usa-dock-item{transform-origin:0 50%}.usa-dock-item:focus-visible{outline:2px solid #2456E8;outline-offset:3px}.usa-dock-item[data-label]::after{content:attr(data-label);position:absolute;bottom:calc(100% + 10px);left:50%;transform:translateX(-50%) translateY(5px) scale(.94);padding:4px 9px;border-radius:7px;background:rgb(28 30 35/.86);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 0 0 .5px rgb(255 255 255/.12),0 6px 16px -6px rgb(0 0 0/.45);color:#fff;font:500 12px/1.3 system-ui,sans-serif;letter-spacing:.005em;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .16s,transform .3s cubic-bezier(.2,1.25,.4,1)}.usa-dock-item[data-near]::after,.usa-dock-item:focus-visible::after{opacity:1;transform:translateX(-50%)}usa-dock[data-orientation=\"vertical\"] .usa-dock-item[data-label]::after{bottom:auto;left:calc(100% + 10px);top:50%;transform:translateY(-50%) translateX(-5px) scale(.94)}usa-dock[data-orientation=\"vertical\"] .usa-dock-item[data-near]::after,usa-dock[data-orientation=\"vertical\"] .usa-dock-item:focus-visible::after{transform:translateY(-50%)}.usa-dock-item[aria-current]::before{content:\"\";position:absolute;left:50%;bottom:-6px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:currentColor;background:color-mix(in srgb,#121316 70%,transparent)}@media (prefers-reduced-motion:reduce){.usa-dock-item::after{transition:none}}";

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
const DOCK_SPRING = { stiffness: 520, damping: 38 };
/** One step of the shown size toward its target (sub-stepped, `dtMs` capped at 64). */
function dockSpring(x, v, to, dtMs, s = DOCK_SPRING) {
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
function dockHop(n = 30) {
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        let lift = 0;
        let sq = 0;
        if (t < 0.46)
            lift = Math.sin((t / 0.46) * Math.PI);
        else if (t < 0.56)
            sq = Math.sin(((t - 0.46) / 0.1) * Math.PI);
        else if (t < 0.86)
            lift = 0.38 * Math.sin(((t - 0.56) / 0.3) * Math.PI);
        else
            sq = 0.4 * Math.sin(((t - 0.86) / 0.14) * Math.PI);
        out.push([i === n ? 0 : lift, i === n ? 0 : sq]);
    }
    return out;
}
function defineDock(tag = 'usa-dock') {
    return base.defineElement(tag, (Base) => {
        class UsaDock extends Base {
            constructor() {
                super(...arguments);
                this._items = [];
                this._raf = 0;
                this._loop = 0;
                this._last = 0;
                this._sv = new WeakMap();
            }
            static get observedAttributes() {
                return ['orientation', 'magnify', 'range', 'label', 'bounce'];
            }
            get items() {
                return this._items;
            }
            mount() {
                this.dataset.orientation = this.str('orientation', 'horizontal') === 'vertical' ? 'vertical' : 'horizontal';
                this.setAttribute('role', this.getAttribute('role') || 'toolbar');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Dock'));
                this._items = shared.ownChildren(this);
                this._items.forEach((it) => {
                    it.classList.add('usa-dock-item');
                    if (it.dataset.label && !it.getAttribute('aria-label') && !it.textContent?.trim())
                        it.setAttribute('aria-label', it.dataset.label);
                    this.listen(it, 'click', () => this.bounce(it));
                    this.listen(it, 'focus', () => this.magnifyAt(this.center(it)));
                    this.listen(it, 'blur', () => this.magnifyAt(null));
                });
                this.listen(this, 'pointermove', (e) => {
                    const v = this.dataset.orientation === 'vertical' ? e.clientY : e.clientX;
                    if (!this._raf)
                        this._raf = typeof requestAnimationFrame === 'function' ? base.raf(() => ((this._raf = 0), this.magnifyAt(v))) : (this.magnifyAt(v), 0);
                });
                this.listen(this, 'pointerleave', () => this.magnifyAt(null));
                this.onCleanup(() => {
                    if (this._raf && typeof cancelAnimationFrame === 'function')
                        base.caf(this._raf);
                    if (this._loop)
                        base.caf(this._loop);
                });
            }
            center(it) {
                const r = it.getBoundingClientRect();
                return this.dataset.orientation === 'vertical' ? r.top + r.height / 2 : r.left + r.width / 2;
            }
            /** Scale every item by its distance to `pos` (client px), or reset with `null`. */
            magnifyAt(pos) {
                const max = this.num('magnify', 1.9);
                const range = Math.max(20, this.num('range', 140));
                for (const it of this._items) {
                    let s = 1;
                    if (pos !== null && !this.reduced) {
                        const d = Math.abs(this.center(it) - pos);
                        if (d < range)
                            s = 1 + (max - 1) * (0.5 + 0.5 * Math.cos((d / range) * Math.PI));
                    }
                    it.style.setProperty('--usa-dock-s', s.toFixed(3));
                    it.toggleAttribute('data-near', s > 1.5 || (pos !== null && this.reduced && Math.abs(this.center(it) - pos) < 24));
                    if (this.reduced)
                        it.style.setProperty('--usa-dock-v', s.toFixed(3));
                }
                if (!this.reduced)
                    this.follow();
            }
            /** Let each item's shown size (`--usa-dock-v`) catch up with its target on the spring. */
            follow() {
                if (this._loop)
                    return;
                this._last = 0;
                const step = (now) => {
                    this._loop = 0;
                    const dt = this._last ? now - this._last : 16;
                    this._last = now;
                    let moving = false;
                    for (const it of this._items) {
                        const to = Number(it.style.getPropertyValue('--usa-dock-s')) || 1;
                        const [x0, v0] = this._sv.get(it) || [1, 0];
                        let [x, v] = dockSpring(x0, v0, to, dt);
                        if (Math.abs(x - to) < 0.002 && Math.abs(v) < 0.02)
                            (x = to), (v = 0);
                        else
                            moving = true;
                        this._sv.set(it, [x, v]);
                        it.style.setProperty('--usa-dock-v', x.toFixed(4));
                    }
                    if (moving)
                        this._loop = base.raf(step);
                };
                this._loop = base.raf(step);
            }
            bounce(it) {
                if (this.reduced || !this.flag('bounce'))
                    return;
                const v = this.dataset.orientation === 'vertical';
                const h = v ? 18 : 22;
                // hop, land with a small squash from the base, a lower second hop, settle
                this.motion(it, dockHop().map(([lift, sq]) => ({ translate: v ? `${(lift * h).toFixed(2)}px 0` : `0 ${(-lift * h).toFixed(2)}px`, scale: v ? `${(1 - 0.1 * sq).toFixed(4)} ${(1 + 0.06 * sq).toFixed(4)}` : `${(1 + 0.06 * sq).toFixed(4)} ${(1 - 0.1 * sq).toFixed(4)}` })), { duration: 820, easing: 'linear' });
            }
        }
        return UsaDock;
    }, { id: 'dock', text: css });
}

exports.defineDock = defineDock;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/dock.cjs.map