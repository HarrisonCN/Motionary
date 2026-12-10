'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var flingKit19 = require('../chunks/fling-kit-19-Dn1Z-N7u.cjs');
var inspiredKit21$1 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-lcIO1POW.cjs');

function defineStretchDots(tag = 'usa-stretch-dots') {
    const ctor = base.defineElement(tag, (Base) => class StretchDots extends Base {
        constructor() {
            super(...arguments);
            this._index = 0;
            this._count = 0;
            this._go = null;
        }
        static get observedAttributes() {
            return ['for', 'stretch', 'label', 'dot-label', 'haptics'];
        }
        get index() {
            return this._index;
        }
        get count() {
            return this._count;
        }
        go(index) {
            this._go?.(Math.floor(Number(index)) || 0);
        }
        mount() {
            const stretch = Math.min(8, Math.max(1, this.num('stretch', 3)));
            const label = this.str('label', 'Slides');
            const template = this.str('dot-label', 'Slide {n} of {total}');
            const forSel = this.getAttribute('for');
            const external = forSel ? base.queryAttr(forSel) : null;
            const root = moments.make('div', 'usa-xk usa-sdots');
            let track;
            // the slides stay the same nodes: they are moved into the track and back out on teardown
            const own = [];
            if (external)
                track = external;
            else {
                track = moments.make('div', 'usa-sdots-track');
                track.tabIndex = 0;
                track.setAttribute('role', 'region');
                track.setAttribute('aria-roledescription', 'carousel');
                track.setAttribute('aria-label', label);
                own.push(...[...this.childNodes]);
                track.append(...own);
                root.append(track);
            }
            const slides = () => [...track.children];
            const n = (this._count = slides().length);
            const dots = moments.make('div', 'usa-sdots-dots');
            dots.setAttribute('role', 'group');
            dots.setAttribute('aria-label', label);
            const buttons = Array.from({ length: n }, (_, i) => {
                const b = moments.make('button', 'usa-sdots-dot');
                b.type = 'button';
                b.dataset.index = String(i);
                b.setAttribute('aria-label', inspiredKit21$1.fillLabel(template, i + 1, n));
                if (track.id)
                    b.setAttribute('aria-controls', track.id);
                dots.append(b);
                return b;
            });
            root.append(dots);
            this.append(root);
            this._index = Math.min(this._index, Math.max(0, n - 1));
            const update = () => {
                const list = slides();
                if (!list.length)
                    return;
                const view = track.getBoundingClientRect();
                const mid = view.left + view.width / 2;
                const centers = list.map((s) => {
                    const r = s.getBoundingClientRect();
                    return r.left + r.width / 2;
                });
                const size = list[0].getBoundingClientRect().width || view.width || 1;
                centers.forEach((c, i) => {
                    const b = buttons[i];
                    if (!b)
                        return;
                    const f = view.width ? inspiredKit21$1.slideFocus(c, mid, size) : i === this._index ? 1 : 0;
                    b.style.setProperty('--grow', String(inspiredKit21$1.dotGrow(f, stretch)));
                    b.style.setProperty('--f', String(f));
                });
                const k = view.width ? inspiredKit21$1.nearestIndex(centers, mid) : this._index;
                if (k >= 0 && k !== this._index) {
                    this._index = k;
                    paint();
                    microKit16.tick(this, 4);
                    this.emit('change', { index: k });
                }
            };
            const paint = () => buttons.forEach((b, i) => (i === this._index ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
            const schedule = flingKit19.frameOnce(update, this);
            this.onCleanup(schedule.cancel);
            this.listen(track, 'scroll', () => schedule.ask(), { passive: true });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => schedule.ask());
                ro.observe(track);
                this.onCleanup(() => ro.disconnect());
            }
            const go = (i) => {
                const list = slides();
                const k = Math.min(list.length - 1, Math.max(0, i));
                const s = list[k];
                if (!s)
                    return;
                const view = track.getBoundingClientRect();
                const r = s.getBoundingClientRect();
                const delta = r.left + r.width / 2 - (view.left + view.width / 2);
                // rects are physical px, so the same delta is right in right-to-left scrollers too
                if (typeof track.scrollTo === 'function')
                    track.scrollTo({ left: track.scrollLeft + delta, behavior: this.reduced ? 'auto' : 'smooth' });
                else
                    track.scrollLeft += delta;
                if (!view.width && k !== this._index) {
                    // nothing to measure (hidden or not laid out): move the dots at once
                    this._index = k;
                    paint();
                    update();
                    this.emit('change', { index: k });
                }
            };
            this._go = go;
            this.listen(dots, 'click', (e) => {
                const b = e.target.closest?.('.usa-sdots-dot');
                if (b)
                    go(Number(b.dataset.index));
            });
            paint();
            update();
            // start on the remembered slide (a re-render keeps it); the first layout may not be ready yet
            if (this._index > 0) {
                const s = slides()[this._index];
                if (s) {
                    const view = track.getBoundingClientRect();
                    const r = s.getBoundingClientRect();
                    track.scrollLeft += r.left + r.width / 2 - (view.left + view.width / 2);
                }
            }
            this.onCleanup(() => {
                if (own.length)
                    this.append(...own);
                root.remove();
                this._go = null;
            });
        }
    }, { id: 'inspired-kit-21', text: inspiredKit21.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineStretchDots = defineStretchDots;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/stretch-dots.cjs.map