import { defineElement } from '../base.js';
import { watchViewport } from '../viewport.js';
import { clampN, dropParts } from './shared.js';
import css from './pagination.css.js';
/** The visible page list: numbers and `'…'` gaps (1-based). */
export function pageWindow(page, total, siblings = 1) {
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
export function inkTravel(x0, w0, x1, w1, ms = 520, n = 26) {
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
export function definePagination(tag = 'usa-pagination') {
    // contract-exempt: attr-unobserved(page) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
    return defineElement(tag, (Base) => {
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
                dropParts(this);
                this.setAttribute('role', 'navigation');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Pagination'));
                this._page = clampN(this.num('page', 1) | 0, 1, this.total);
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
                this.onCleanup(watchViewport(() => this.placeInk(false)));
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
                const v = clampN(Math.round(p), 1, this.total);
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
