'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassTabs(tag = 'usa-glass-tabs') {
    const ctor = base.defineElement(tag, (Base) => class GlassTabs extends Base {
        constructor() {
            super(...arguments);
            this._value = '';
            this._select = null;
        }
        static get observedAttributes() {
            return ['options', 'icons', 'value', 'size', 'orientation', 'label', 'name', 'disabled'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            if (this._select)
                this._select(String(v), false);
            else
                this._value = String(v);
        }
        changed(name) {
            if (name === 'value' && this._select) {
                const v = this.getAttribute('value');
                if (v === this._seen)
                    return;
                this._seen = v;
                return this._select(v || '', false);
            }
            super.changed(name);
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            let opts = glass33.parseOptions(this.getAttribute('options'));
            if (!opts.length)
                opts = glass33.keptElements(this, 'option').map((o) => ({ value: o.value || o.textContent.trim(), label: o.textContent.trim(), disabled: o.disabled, icon: o.getAttribute('data-icon') || undefined }));
            if (!opts.length)
                opts = glass33.parseOptions('day:Day|week:Week|month:Month|year:Year');
            const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
            opts.forEach((o, i) => (o.icon = o.icon || icons[i] || undefined));
            const size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const vertical = this.getAttribute('orientation') === 'vertical';
            const disabled = this.flag('disabled');
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                if (attr != null)
                    this._value = attr;
            }
            if (!opts.some((o) => o.value === this._value))
                this._value = (opts.find((o) => !o.disabled) || opts[0]).value;
            const root = moments.make('div', 'usa-lg usa-lg-glass usa-lg-tabs');
            root.setAttribute('role', 'radiogroup');
            root.setAttribute('aria-label', this.str('label', 'Options'));
            root.dataset.size = size;
            if (vertical) {
                root.dataset.vertical = '';
                root.setAttribute('aria-orientation', 'vertical');
            }
            if (disabled)
                root.setAttribute('aria-disabled', 'true');
            const lens = moments.make('span', 'usa-lg-glass usa-lg-tabs-lens');
            lens.setAttribute('aria-hidden', 'true');
            root.append(lens);
            const id = moments.uniqueId('usa-lg-tab');
            const segs = opts.map((o, i) => {
                const b = moments.make('button', 'usa-lg-tabs-seg');
                b.type = 'button';
                b.id = `${id}-${i}`;
                b.setAttribute('role', 'radio');
                b.dataset.value = o.value;
                if (o.disabled || disabled)
                    b.disabled = true;
                const ic = glass33.glassIcon(o.icon, size === 'sm' ? 15 : 17);
                if (ic)
                    b.append(ic);
                const t = moments.make('span', 'usa-lg-tabs-text', o.label);
                b.append(t);
                if (ic && /^\s*$/.test(o.label))
                    b.setAttribute('aria-label', o.value);
                root.append(b);
                return b;
            });
            const hidden = moments.make('input');
            hidden.type = 'hidden';
            const nm = this.getAttribute('name');
            if (nm) {
                hidden.name = nm;
                root.append(hidden);
            }
            this.append(root);
            const glass = glass33.glassify(lens, { strength: 16, bezel: 14, dispersion: 0.14 });
            // the lens: position, size and how "liquid" it is (0 = settled pill, 1 = clear travelling lens)
            const s = microKit16.hostSprings(lens, { p: 0, l: 0, q: 0 }, (v) => {
                const k = 1 + v.q * 0.14;
                lens.style.setProperty('--lens-q', v.q.toFixed(3));
                if (vertical)
                    lens.style.transform = `translateY(${v.p.toFixed(2)}px) scale(${k.toFixed(3)})`;
                else
                    lens.style.transform = `translateX(${v.p.toFixed(2)}px) scale(${k.toFixed(3)})`;
                lens.style[vertical ? 'height' : 'width'] = `${Math.max(8, v.l).toFixed(2)}px`;
            }, { onRest: () => root.removeAttribute('data-travel') });
            const box = (b) => (vertical ? { p: b.offsetTop, l: b.offsetHeight } : { p: b.offsetLeft, l: b.offsetWidth });
            const indexOf = (v) => Math.max(0, opts.findIndex((o) => o.value === v));
            const paint = () => {
                segs.forEach((b, i) => {
                    const on = opts[i].value === this._value;
                    b.setAttribute('aria-checked', String(on));
                    b.tabIndex = on ? 0 : -1;
                });
                hidden.value = this._value;
            };
            const moveTo = (i, jump) => {
                const b = segs[i];
                if (!b)
                    return;
                const g = box(b);
                if (jump || this.reduced) {
                    s.jump({ p: g.p, l: g.l, q: 0 });
                    return;
                }
                root.setAttribute('data-travel', '');
                s.set({ p: g.p, l: g.l }, { spring: { duration: 520, bounce: 0.2 } });
                // swell into a clear lens while travelling, then settle
                s.set({ q: 1 }, { spring: 'snappy' });
                setTimeout(() => s.set({ q: 0 }, { spring: { duration: 560, bounce: 0.1 } }), 180);
            };
            const select = (v, user) => {
                const i = indexOf(v);
                const o = opts[i];
                if (!o || o.disabled)
                    return;
                const was = this._value;
                this._value = o.value;
                paint();
                moveTo(i, false);
                if (user && was !== o.value) {
                    microKit16.tick(this, 5);
                    this.emit('change', { value: o.value, index: i });
                }
            };
            this._select = select;
            paint();
            base.raf(() => moveTo(indexOf(this._value), true), this);
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    if (!root.hasAttribute('data-drag'))
                        moveTo(indexOf(this._value), true);
                });
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            segs.forEach((b, i) => this.listen(b, 'click', () => {
                if (!root.hasAttribute('data-dragged'))
                    select(opts[i].value, true);
                root.removeAttribute('data-dragged');
            }));
            // press and hold: the lens opens under the press and follows it
            let drag = null;
            const along = (e) => {
                const r = root.getBoundingClientRect();
                return vertical ? e.clientY - r.top : e.clientX - r.left;
            };
            const nearest = (pos) => {
                let best = 0;
                let d = Infinity;
                segs.forEach((b, i) => {
                    if (b.disabled)
                        return;
                    const g = box(b);
                    const c = Math.abs(g.p + g.l / 2 - pos);
                    if (c < d) {
                        d = c;
                        best = i;
                    }
                });
                return best;
            };
            const follow = (pos) => {
                const g = box(segs[indexOf(this._value)]);
                const total = vertical ? root.offsetHeight : root.offsetWidth;
                s.set({ p: glass33.clamp(pos - g.l / 2, 2, total - g.l - 2), l: g.l, q: 1 }, { spring: 'drag' });
            };
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                const pos = along(e);
                drag = {
                    id: e.pointerId,
                    start: pos,
                    moved: false,
                    timer: window.setTimeout(() => {
                        if (!drag)
                            return;
                        drag.moved = true;
                        root.setAttribute('data-drag', '');
                        root.setAttribute('data-travel', '');
                        follow(pos);
                    }, 260),
                };
            });
            this.listen(root, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const pos = along(e);
                if (!drag.moved && Math.abs(pos - drag.start) > 6) {
                    drag.moved = true;
                    root.setAttribute('data-drag', '');
                    root.setAttribute('data-travel', '');
                    try {
                        root.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* synthetic */
                    }
                }
                if (drag.moved)
                    follow(pos);
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                clearTimeout(drag.timer);
                const moved = drag.moved;
                drag = null;
                root.removeAttribute('data-drag');
                if (!moved)
                    return;
                root.setAttribute('data-dragged', '');
                setTimeout(() => root.removeAttribute('data-dragged'), 0);
                const i = nearest(along(e));
                const was = this._value;
                select(opts[i].value, true);
                if (was === opts[i].value)
                    moveTo(i, false);
            };
            this.listen(root, 'pointerup', end);
            this.listen(root, 'pointercancel', end);
            this.listen(root, 'keydown', (e) => {
                if (disabled)
                    return;
                const dis = segs.map((b) => b.disabled);
                const i = indexOf(this._value);
                const step = (d) => {
                    let j = i;
                    for (let k = 0; k < segs.length; k++) {
                        j = (j + d + segs.length) % segs.length;
                        if (!dis[j])
                            return j;
                    }
                    return i;
                };
                const keys = vertical
                    ? { ArrowDown: step(1), ArrowUp: step(-1), ArrowRight: step(1), ArrowLeft: step(-1) }
                    : { ArrowRight: step(1), ArrowLeft: step(-1), ArrowDown: step(1), ArrowUp: step(-1) };
                keys.Home = dis.indexOf(false);
                keys.End = dis.lastIndexOf(false);
                if (!(e.key in keys))
                    return;
                e.preventDefault();
                const j = keys[e.key];
                select(opts[j].value, true);
                segs[j].focus();
            });
            this.onCleanup(() => {
                s.stop();
                glass.dispose();
                root.remove();
                this._select = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassTabs = defineGlassTabs;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-tabs.cjs.map