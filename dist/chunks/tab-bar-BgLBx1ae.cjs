'use strict';

var base = require('./base-Gf7P220y.cjs');
var shared = require('./shared-Cy83NvQG.cjs');

var css = "usa-tab-bar{display:block;--usa-tab-accent:#2456E8;--usa-tab-ease:cubic-bezier(.22,1,.36,1)}.usa-tab-bar-list{position:relative;display:flex;gap:4px;padding:4px;border-radius:12px;background:color-mix(in srgb,#15171b 6%,transparent);box-shadow:inset 0 1px 2px rgb(18 19 22/.08),inset 0 0 0 .5px rgb(18 19 22/.05);isolation:isolate;overflow-x:auto;scrollbar-width:none}.usa-tab-bar-list::-webkit-scrollbar{display:none}.usa-tab-bar-list>[role=\"tab\"]{position:relative;z-index:1;flex:1 0 auto;border:0;background:none;color:inherit;font:inherit;font-weight:600;letter-spacing:-.005em;padding:8px 14px;border-radius:9px;cursor:pointer;opacity:.62;transition:opacity .22s,color .22s;white-space:nowrap}.usa-tab-bar-list>[role=\"tab\"]:hover:not([aria-selected=\"true\"]){opacity:.85}.usa-tab-bar-list>[role=\"tab\"][aria-selected=\"true\"]{opacity:1}.usa-tab-bar-list>[role=\"tab\"]:focus-visible{outline:2px solid var(--usa-tab-accent);outline-offset:1px}.usa-tab-bar-ink{position:absolute;z-index:0;left:0;top:4px;bottom:4px;width:0;border-radius:9px;background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/0) 60%),var(--usa-tab-accent);box-shadow:0 1px 1px rgb(18 19 22/.14),0 4px 10px -4px color-mix(in srgb,var(--usa-tab-accent) 60%,transparent);pointer-events:none}usa-tab-bar[data-indicator=\"pill\"] [aria-selected=\"true\"]{color:#fff}usa-tab-bar[data-indicator=\"underline\"] .usa-tab-bar-list{background:none;box-shadow:inset 0 -1px 0 color-mix(in srgb,#15171b 14%,transparent);border-radius:0}usa-tab-bar[data-indicator=\"underline\"] .usa-tab-bar-ink{top:auto;bottom:0;height:2.5px;border-radius:2px;background:var(--usa-tab-accent);box-shadow:none}usa-tab-bar[data-indicator=\"underline\"] [aria-selected=\"true\"]{color:var(--usa-tab-accent)}usa-tab-bar[data-indicator=\"glow\"] .usa-tab-bar-ink{background:color-mix(in srgb,var(--usa-tab-accent) 8%,#fff);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--usa-tab-accent) 70%,transparent),0 3px 12px -3px color-mix(in srgb,var(--usa-tab-accent) 45%,transparent)}usa-tab-bar[data-indicator=\"glow\"] [aria-selected=\"true\"]{color:var(--usa-tab-accent)}usa-tab-bar[data-indicator=\"gooey\"] .usa-tab-bar-ink{border-radius:999px}usa-tab-bar[data-indicator=\"gooey\"] .usa-tab-bar-list{border-radius:999px}usa-tab-bar[data-indicator=\"gooey\"] .usa-tab-bar-list>[role=\"tab\"]{border-radius:999px}usa-tab-bar[data-indicator=\"gooey\"] [aria-selected=\"true\"]{color:#fff}.usa-tab-bar-panel{padding:14px 2px}.usa-tab-bar-panel[hidden]{display:none}@media (prefers-reduced-motion:reduce){.usa-tab-bar-list>[role=\"tab\"]{transition:none}}";

const TAB_INDICATORS = ['pill', 'underline', 'glow', 'gooey'];
/** The edge in front and the edge behind: the front one is stiffer, so it leads and the back one catches up. */
const TAB_LEAD = { stiffness: 420, damping: 34 };
const TAB_TRAIL = { stiffness: 170, damping: 24 };
/** One step of a unit-mass spring toward `to` (semi-implicit Euler in 4 ms slices). Returns `[x, v]`. */
function tabSpring(x, v, to, dtMs, s) {
    let left = Math.min(64, Math.max(0, dtMs)) / 1000;
    while (left > 1e-9) {
        const h = Math.min(0.004, left);
        v += (-s.stiffness * (x - to) - s.damping * v) * h;
        x += v * h;
        left -= h;
    }
    return [x, v];
}
function defineTabBar(tag = 'usa-tab-bar') {
    return base.defineElement(tag, (Base) => {
        class UsaTabBar extends Base {
            constructor() {
                super(...arguments);
                this._tabs = [];
                this._panels = [];
                this._ink = null;
                this._i = 0;
                // the indicator's two edges (px from the list's left) and their speeds
                this._l = 0;
                this._r = 0;
                this._lv = 0;
                this._rv = 0;
                this._dir = 0;
                this._frame = 0;
            }
            static get observedAttributes() {
                return ['indicator', 'label', 'selected'];
            }
            get selected() {
                return this._i;
            }
            set selected(v) {
                this.select(v);
            }
            mount() {
                const ind = this.str('indicator', 'pill');
                this.dataset.indicator = TAB_INDICATORS.includes(ind) ? ind : 'pill';
                let list = this.querySelector(':scope > .usa-tab-bar-list');
                if (!list) {
                    list = shared.part('div', 'usa-tab-bar-list');
                    this.prepend(list);
                }
                list.setAttribute('role', 'tablist');
                list.setAttribute('aria-label', this.str('label', 'Tabs'));
                const kids = shared.ownChildren(this);
                this._panels = kids.filter((k) => k.hasAttribute('data-panel'));
                for (const k of kids)
                    if (!k.hasAttribute('data-panel') && k.matches('button,[data-tab]'))
                        list.append(k);
                this._tabs = Array.from(list.children).filter((c) => c instanceof HTMLElement && !c.classList.contains('usa-tab-bar-ink'));
                this._ink = list.querySelector('.usa-tab-bar-ink') || shared.part('span', 'usa-tab-bar-ink', { 'aria-hidden': 'true' });
                list.prepend(this._ink);
                this._tabs.forEach((t, i) => {
                    t.setAttribute('role', 'tab');
                    if (t.localName === 'button' && !t.hasAttribute('type'))
                        t.setAttribute('type', 'button');
                    t.id || (t.id = shared.nextId('usa-tab'));
                    const p = this._panels[i];
                    if (p) {
                        p.id || (p.id = shared.nextId('usa-tabpanel'));
                        p.classList.add('usa-tab-bar-panel');
                        p.setAttribute('role', 'tabpanel');
                        p.setAttribute('aria-labelledby', t.id);
                        p.tabIndex = 0;
                        t.setAttribute('aria-controls', p.id);
                    }
                    this.listen(t, 'click', () => this.select(i));
                });
                this.listen(list, 'keydown', (e) => {
                    const n = shared.arrowIndex(e, this._i, this._tabs.length);
                    if (n < 0)
                        return;
                    e.preventDefault();
                    this.select(n);
                    this._tabs[n].focus();
                });
                this._i = Math.min(Math.max(0, Math.round(this.num('selected', 0))), Math.max(0, this._tabs.length - 1));
                this.onCleanup(() => {
                    if (this._frame)
                        base.caf(this._frame);
                    this._frame = 0;
                });
                this.sync(-1);
                if (typeof ResizeObserver === 'function') {
                    const ro = new ResizeObserver(() => this.place());
                    ro.observe(list);
                    this.onCleanup(() => ro.disconnect());
                }
            }
            rect(i) {
                const t = this._tabs[i];
                return t ? [t.offsetLeft, t.offsetWidth] : [0, 0];
            }
            paint() {
                if (!this._ink)
                    return;
                const l = Math.min(this._l, this._r), r = Math.max(this._l, this._r);
                this._ink.style.transform = `translateX(${Math.round(l * 100) / 100}px)`;
                this._ink.style.width = `${Math.round((r - l) * 100) / 100}px`;
            }
            place() {
                if (!this._ink)
                    return;
                const [x, w] = this.rect(this._i);
                if (this._frame)
                    return; // a move in flight reads the new target each frame
                this._l = x;
                this._r = x + w;
                this._lv = this._rv = 0;
                this.paint();
            }
            travel() {
                if (this._frame)
                    return;
                let last = 0;
                const step = (now) => {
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
                    this._frame = base.raf(step, this);
                };
                this._frame = base.raf(step, this);
            }
            sync(from) {
                this._tabs.forEach((t, k) => {
                    t.setAttribute('aria-selected', String(k === this._i));
                    t.tabIndex = k === this._i ? 0 : -1;
                });
                this._panels.forEach((p, k) => (p.hidden = k !== this._i));
                if (from < 0 || from === this._i || !this._ink || this.reduced) {
                    if (this._frame)
                        base.caf(this._frame);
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
                if (p)
                    this.motion(p, [{ opacity: 0, transform: `translateX(${right ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
            }
            select(i) {
                const n = Math.min(Math.max(0, Math.round(i)), this._tabs.length - 1);
                if (n === this._i || n < 0)
                    return;
                const from = this._i;
                this._i = n;
                this.sync(from);
                this.emit('change', { index: n, from });
            }
        }
        return UsaTabBar;
    }, { id: 'tab-bar', text: css });
}

exports.TAB_INDICATORS = TAB_INDICATORS;
exports.defineTabBar = defineTabBar;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/chunks/tab-bar-BgLBx1ae.cjs.map