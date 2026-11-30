'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var flingKit19 = require('../chunks/fling-kit-19-Dn1Z-N7u.cjs');
var inspiredKit21$1 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-lcIO1POW.cjs');

const scrollable = (el) => {
    if (typeof getComputedStyle !== 'function')
        return false;
    const o = getComputedStyle(el).overflowY;
    return (o === 'auto' || o === 'scroll' || o === 'overlay') && el.scrollHeight > el.clientHeight + 1;
};
function scrollerOf(start) {
    for (let el = start; el && el !== document.body && el !== document.documentElement; el = el.parentElement)
        if (scrollable(el)) {
            const box = el;
            return { el: box, top: () => box.scrollTop, height: () => box.scrollHeight, view: () => box.clientHeight, viewTop: () => box.getBoundingClientRect().top };
        }
    const doc = document.scrollingElement || document.documentElement;
    return { el: null, top: () => window.scrollY || doc.scrollTop || 0, height: () => doc.scrollHeight, view: () => window.innerHeight || doc.clientHeight, viewTop: () => 0 };
}
function defineContentsIsland(tag = 'usa-contents-island') {
    const ctor = base.defineElement(tag, (Base) => class ContentsIsland extends Base {
        constructor() {
            super(...arguments);
            this._open = false;
            this._section = -1;
            this._progress = 0;
            this._api = null;
        }
        static get observedAttributes() {
            return ['for', 'selector', 'label', 'expanded', 'fixed', 'placement', 'offset', 'feel', 'haptics'];
        }
        get expanded() {
            return this._open;
        }
        set expanded(v) {
            if (this._api)
                this._api.toggle(!!v, false);
            else
                this._open = !!v;
        }
        get section() {
            return this._section;
        }
        get progress() {
            return this._progress;
        }
        toggle(force) {
            this._api?.toggle(force === undefined ? !this._open : !!force, false);
        }
        refresh() {
            this._api?.refresh();
        }
        mount() {
            const attr = this.getAttribute('expanded');
            if (attr !== this._seen) {
                this._seen = attr;
                this._open = this.flag('expanded');
            }
            const label = this.str('label', 'Contents');
            const selector = this.str('selector', 'h2').trim() || 'h2';
            const offset = Math.max(0, this.num('offset', 80));
            const forSel = this.getAttribute('for');
            const content = (forSel && base.queryAttr(forSel)) || this.parentElement || document.body;
            const root = moments.make('div', 'usa-xk usa-island');
            const box = moments.make('div', 'usa-island-box');
            const pill = moments.make('button', 'usa-island-pill');
            pill.type = 'button';
            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('class', 'usa-island-ring');
            svg.setAttribute('viewBox', '0 0 26 26');
            svg.setAttribute('aria-hidden', 'true');
            const C = 2 * Math.PI * 10;
            for (const cls of ['track', 'bar']) {
                const c = document.createElementNS(ns, 'circle');
                c.setAttribute('class', cls);
                c.setAttribute('cx', '13');
                c.setAttribute('cy', '13');
                c.setAttribute('r', '10');
                if (cls === 'bar')
                    c.setAttribute('stroke-dasharray', String(Math.round(C * 100) / 100));
                svg.append(c);
            }
            const bar = svg.lastChild;
            const sr = moments.make('span', 'usa-sr', `${label}: `);
            const title = moments.make('span', 'usa-island-title');
            const pct = moments.make('span', 'usa-island-pct', '0%');
            pill.append(svg, sr, title, pct);
            const nav = moments.make('nav', 'usa-island-nav');
            nav.id = microKit16.uid('usa-island-nav');
            nav.setAttribute('aria-label', label);
            const list = moments.make('ol');
            nav.append(list);
            pill.setAttribute('aria-controls', nav.id);
            box.append(pill, nav);
            root.append(box);
            this.append(root);
            // registered as soon as the island is in place, so a mount that stops half way never leaves a second one behind
            this.onCleanup(() => root.remove());
            let heads = [];
            let links = [];
            let scroller = scrollerOf(content);
            const read = () => {
                let found = [];
                try {
                    found = [...content.querySelectorAll(selector)];
                }
                catch {
                    console.warn(`[motionary] <${this.localName}>: selector="${selector}" is not a valid CSS selector; no sections are listed. Use one like "h2" or "h2, h3".`);
                }
                heads = found.filter((h) => !this.contains(h));
                list.replaceChildren();
                links = heads.map((h, i) => {
                    const li = moments.make('li');
                    const b = moments.make('button', 'usa-island-link');
                    b.type = 'button';
                    b.dataset.index = String(i);
                    b.append(moments.make('span', '', String(i + 1).padStart(2, '0')), document.createTextNode((h.textContent || '').trim().replace(/\s+/g, ' ') || `Section ${i + 1}`));
                    li.append(b);
                    list.append(li);
                    return b;
                });
            };
            read();
            // the box grows and shrinks on one spring for its width and height
            let natural = true;
            const group = microKit16.hostSprings(this, { w: 0, h: 0 }, (v) => {
                if (natural)
                    return;
                box.style.width = `${Math.round(v.w * 10) / 10}px`;
                box.style.height = `${Math.round(v.h * 10) / 10}px`;
            }, {
                onRest: () => {
                    natural = true;
                    box.style.width = box.style.height = '';
                    if (!this._open)
                        nav.hidden = true;
                    root.removeAttribute('data-moving');
                },
            });
            const naturalSize = () => {
                const [w, h] = [box.style.width, box.style.height];
                box.style.width = box.style.height = '';
                const r = box.getBoundingClientRect();
                box.style.width = w;
                box.style.height = h;
                return r;
            };
            const morph = (change, keepNav = false) => {
                const from = box.getBoundingClientRect();
                change();
                const to = naturalSize();
                if (this.reduced || !from.width || !to.width || (Math.abs(from.width - to.width) < 0.5 && Math.abs(from.height - to.height) < 0.5)) {
                    natural = true;
                    group.jump({ w: to.width, h: to.height });
                    box.style.width = box.style.height = '';
                    if (!this._open)
                        nav.hidden = true;
                    return;
                }
                if (keepNav)
                    nav.hidden = false;
                natural = false;
                root.setAttribute('data-moving', '');
                group.jump({ w: from.width, h: from.height });
                group.set({ w: to.width, h: to.height }, { spring: this._open ? 'pop' : 'settle' });
            };
            const titleOf = (i) => (i >= 0 && links[i] ? links[i].lastChild?.textContent || '' : label);
            const update = () => {
                const s = scroller;
                const rect = content.getBoundingClientRect();
                const p = s.el === content ? inspiredKit21$1.readProgress(s.top(), s.height(), s.view()) : inspiredKit21$1.readProgress(s.viewTop() - rect.top, rect.height, s.view());
                const viewTop = s.viewTop();
                const i = inspiredKit21$1.sectionInView(heads.map((h) => h.getBoundingClientRect().top - viewTop), 0, offset, p);
                this._progress = p;
                bar.style.strokeDashoffset = String(Math.round(C * (1 - p) * 100) / 100);
                pct.textContent = inspiredKit21$1.percentText(p);
                if (i !== this._section) {
                    const first = this._section === -1;
                    this._section = i;
                    links.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'location') : b.removeAttribute('aria-current')));
                    const apply = () => (title.textContent = titleOf(i));
                    if (first || this._open)
                        apply();
                    else
                        morph(apply);
                    if (!first)
                        this.emit('section', { index: i, title: titleOf(i) });
                }
            };
            const schedule = flingKit19.frameOnce(update, this);
            this.onCleanup(schedule.cancel);
            // scroll events do not bubble, but they pass the document on the way down: one listener sees the page and any box
            this.listen(document, 'scroll', () => schedule.ask(), { passive: true, capture: true });
            this.listen(window, 'resize', () => {
                if (!scroller.el)
                    scroller = scrollerOf(content);
                schedule.ask();
            }, { passive: true });
            const paint = () => {
                pill.setAttribute('aria-expanded', String(this._open));
                root.toggleAttribute('data-open', this._open);
            };
            const toggle = (to, user) => {
                if (to === this._open)
                    return;
                this._open = to;
                // the open look (and its minimum width) applies inside the change, after the start size is measured
                morph(() => {
                    paint();
                    nav.hidden = !to;
                }, !to);
                if (user)
                    microKit16.tick(this, 8);
                this.emit('toggle', { expanded: to });
            };
            this._api = {
                toggle,
                refresh: () => {
                    read();
                    scroller = scrollerOf(content);
                    this._section = -1;
                    update();
                },
            };
            nav.hidden = !this._open;
            paint();
            update();
            title.textContent = titleOf(this._section);
            this.listen(pill, 'click', () => toggle(!this._open, true));
            this.listen(list, 'click', (e) => {
                const b = e.target.closest?.('.usa-island-link');
                const h = b && heads[Number(b.dataset.index)];
                if (!h)
                    return;
                const behavior = this.reduced ? 'auto' : 'smooth';
                const s = scroller;
                const delta = h.getBoundingClientRect().top - s.viewTop() - Math.min(offset, 24) - (this.flag('fixed') || !s.el ? 64 : 56);
                const to = s.top() + delta;
                if (s.el) {
                    if (typeof s.el.scrollTo === 'function')
                        s.el.scrollTo({ top: to, behavior });
                    else
                        s.el.scrollTop = to;
                }
                else if (typeof window.scrollTo === 'function')
                    window.scrollTo({ top: to, behavior });
                if (!h.hasAttribute('tabindex'))
                    h.setAttribute('tabindex', '-1');
                h.focus({ preventScroll: true });
                toggle(false, true);
            });
            this.listen(root, 'keydown', (e) => {
                if (e.key !== 'Escape' || !this._open)
                    return;
                e.preventDefault();
                toggle(false, true);
                pill.focus();
            });
            this.listen(document, 'pointerdown', (e) => {
                if (this._open && !root.contains(e.target))
                    toggle(false, false);
            });
            this.onCleanup(() => {
                group.stop();
                root.remove();
                this._api = null;
                this._section = -1;
            });
        }
    }, { id: 'inspired-kit-21', text: inspiredKit21.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineContentsIsland = defineContentsIsland;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.22.0/dist/widgets/contents-island.cjs.map