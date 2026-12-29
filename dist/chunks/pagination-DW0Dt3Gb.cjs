'use strict';

var base = require('./base-Gf7P220y.cjs');
var viewport = require('./viewport-5zWD9mRI.cjs');
var shared = require('./shared-Cy83NvQG.cjs');

var css = "usa-pagination{--usa-pg-c:#2456E8;display:inline-flex;align-items:center;gap:4px;max-width:100%;font:600 14px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.usa-pg-list{position:relative;display:inline-flex;align-items:center;gap:2px;isolation:isolate}.usa-pg-ink{position:absolute;left:0;top:0;height:100%;width:0;border-radius:10px;background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/0) 60%),var(--usa-pg-c);box-shadow:0 1px 1px rgb(18 19 22/.14),0 4px 10px -4px color-mix(in srgb,var(--usa-pg-c) 60%,transparent);z-index:-1}.usa-pg-btn{display:grid;place-items:center;min-width:34px;height:34px;padding:0 6px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer;transition:color .22s,background .18s,transform .14s}.usa-pg-btn:hover:not(:disabled):not([aria-current]){background:color-mix(in srgb,currentColor 8%,transparent)}.usa-pg-btn:active:not(:disabled):not([aria-current]){transform:scale(.94)}.usa-pg-btn[aria-current=\"page\"]{color:#fff}.usa-pg-prev,.usa-pg-next{font-size:19px;font-weight:500;color:color-mix(in srgb,currentColor 75%,transparent)}.usa-pg-btn:disabled{opacity:.3;cursor:default}.usa-pg-btn:focus-visible{outline:2px solid var(--usa-pg-c);outline-offset:2px}.usa-pg-gap{min-width:20px;text-align:center;opacity:.45;letter-spacing:.05em}@media (max-width:420px){.usa-pg-btn{min-width:28px;height:30px;padding:0 3px}}@media (prefers-reduced-motion:reduce){.usa-pg-btn{transition:none}}";

/** The visible page list: numbers and `'…'` gaps (1-based). */
function pageWindow(page, total, siblings = 1) {
    const out = [];
    const lo = Math.max(2, page - siblings);
    const hi = Math.min(total - 1, page + siblings);
    out.push(1);
    if (lo > 2)
        out.push('…');
    for (let p = lo; p <= hi; p++)
        out.push(p);
    if (hi < total - 1)
        out.push('…');
    if (total > 1)
        out.push(total);
    return out;
}
/**
 * The ink's travel from `[x0, w0]` to `[x1, w1]`: each edge on a unit-mass spring, the one in front stiffer.
 * Returns `[left, width]` at `n + 1` even steps over `ms` (the last one exactly the target).
 */
function inkTravel(x0, w0, x1, w1, ms = 520, n = 26) {
    const right = x1 >= x0;
    const lead = { k: 460, c: 36 }, trail = { k: 190, c: 25 };
    let l = x0, r = x0 + w0, lv = 0, rv = 0;
    const out = [[x0, w0]];
    const dt = ms / 1000 / n;
    for (let i = 1; i <= n; i++) {
        for (let j = 0; j < 4; j++) {
            const h = dt / 4;
            const sl = right ? trail : lead, sr = right ? lead : trail;
            lv += (-sl.k * (l - x1) - sl.c * lv) * h;
            rv += (-sr.k * (r - x1 - w1) - sr.c * rv) * h;
            l += lv * h;
            r += rv * h;
        }
        out.push(i === n ? [x1, w1] : [Math.min(l, r), Math.abs(r - l)]);
    }
    return out;
}
function definePagination(tag = 'usa-pagination') {
    // contract-exempt: attr-unobserved(page) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
    return base.defineElement(tag, (Base) => {
        class UsaPagination extends Base {
            constructor() {
                super(...arguments);
                this._page = 1;
                this._ink = null;
                this._list = null;
            }
            static get observedAttributes() {
                return ['total', 'siblings', 'label'];
            }
            get total() {
                return Math.max(1, this.num('total', 1) | 0);
            }
            get page() {
                return this._page;
            }
            set page(p) {
                this.go(p);
            }
            mount() {
                shared.dropParts(this);
                this.setAttribute('role', 'navigation');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Pagination'));
                this._page = shared.clampN(this.num('page', 1) | 0, 1, this.total);
                const prev = this.btn('‹', 'Previous page', 'usa-pg-prev');
                const next = this.btn('›', 'Next page', 'usa-pg-next');
                this._list = document.createElement('span');
                this._list.className = 'usa-pg-list';
                this._list.setAttribute('data-usa-part', '');
                this._ink = document.createElement('span');
                this._ink.className = 'usa-pg-ink';
                this._ink.setAttribute('aria-hidden', 'true');
                this._list.appendChild(this._ink);
                this.append(prev, this._list, next);
                this.listen(prev, 'click', () => this.go(this._page - 1));
                this.listen(next, 'click', () => this.go(this._page + 1));
                this.listen(this._list, 'click', (e) => {
                    const b = e.target.closest?.('[data-page]');
                    if (b)
                        this.go(Number(b.dataset.page));
                });
                this.render(0);
                // 13.3.0: rotation / resize changes the button sizes (420 px breakpoint): keep the ink on the current page
                this.onCleanup(viewport.watchViewport(() => this.placeInk(false)));
            }
            btn(txt, label, cls) {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'usa-pg-btn ' + cls;
                b.textContent = txt;
                b.setAttribute('aria-label', label);
                b.setAttribute('data-usa-part', '');
                return b;
            }
            render(dir) {
                const list = this._list;
                const old = new Map(Array.from(list.querySelectorAll('[data-page]')).map((b) => [b.dataset.page, b]));
                list.querySelectorAll('.usa-pg-btn,.usa-pg-gap').forEach((n) => n.remove());
                for (const p of pageWindow(this._page, this.total, Math.max(0, this.num('siblings', 1) | 0))) {
                    if (p === '…') {
                        const g = document.createElement('span');
                        g.className = 'usa-pg-gap';
                        g.textContent = '…';
                        g.setAttribute('aria-hidden', 'true');
                        list.appendChild(g);
                        continue;
                    }
                    const b = this.btn(String(p), `Page ${p}`, 'usa-pg-num');
                    b.dataset.page = String(p);
                    if (p === this._page)
                        b.setAttribute('aria-current', 'page');
                    list.appendChild(b);
                    if (dir && !old.has(String(p)) && !this.reduced)
                        this.motion(b, [{ transform: `translateX(${dir * 12}px)`, opacity: 0 }, { transform: `translateX(${dir * -1.5}px)`, opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.25,.7,.35,1)' });
                }
                this.querySelector('.usa-pg-prev').disabled = this._page <= 1;
                this.querySelector('.usa-pg-next').disabled = this._page >= this.total;
                this.placeInk(dir !== 0);
            }
            placeInk(animate) {
                const cur = this._list?.querySelector('[aria-current="page"]');
                const ink = this._ink;
                if (!cur || !ink)
                    return;
                const from = ink.style.transform;
                const fromW = parseFloat(ink.style.width) || cur.offsetWidth;
                const to = `translateX(${cur.offsetLeft}px)`;
                ink.style.width = cur.offsetWidth + 'px';
                ink.style.transform = to;
                if (!animate || !from || from === to || this.reduced)
                    return;
                const x0 = parseFloat(/translateX\(([-\d.]+)px\)/.exec(from)?.[1] ?? '0');
                this.motion(ink, inkTravel(x0, fromW, cur.offsetLeft, cur.offsetWidth).map(([x, w]) => ({ transform: `translateX(${x.toFixed(2)}px)`, width: `${w.toFixed(2)}px` })), { duration: 520, easing: 'linear' });
            }
            go(p) {
                const v = shared.clampN(Math.round(p), 1, this.total);
                if (v === this._page)
                    return;
                const dir = v > this._page ? 1 : -1;
                this._page = v;
                this.setAttribute('page', String(v));
                this.render(dir);
                this.emit('change', { page: v });
            }
        }
        return UsaPagination;
    }, { id: 'pagination', text: css });
}

exports.definePagination = definePagination;
exports.pageWindow = pageWindow;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/chunks/pagination-DW0Dt3Gb.cjs.map