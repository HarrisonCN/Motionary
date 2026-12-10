'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassSlider(tag = 'usa-glass-slider') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = base.defineElement(tag, (Base) => class GlassSlider extends Base {
        constructor() {
            super(...arguments);
            this._v = NaN;
            this._setV = null;
        }
        static get observedAttributes() {
            return ['label', 'min', 'max', 'step', 'size', 'color', 'start-icon', 'end-icon', 'show-value', 'name', 'disabled'];
        }
        get value() {
            return Number.isFinite(this._v) ? this._v : this.num('value', 40);
        }
        set value(v) {
            if (this._setV)
                this._setV(Number(v), false);
            else
                this._v = Number(v);
        }
        mount() {
            const min = this.num('min', 0);
            const max = Math.max(min + 1e-9, this.num('max', 100));
            const step = glass33.numIn(this.getAttribute('step'), 0, Infinity, 1);
            const label = this.str('label', '');
            const size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md');
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-lg usa-lg-slider');
            root.dataset.size = size;
            root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
            if (disabled)
                root.dataset.disabled = '';
            const head = moments.make('div', 'usa-lg-slider-head');
            const name = moments.make('span', 'usa-lg-slider-name', label);
            const out = moments.make('output', 'usa-lg-slider-value');
            if (label || this.flag('show-value')) {
                if (label)
                    head.append(name);
                if (this.flag('show-value'))
                    head.append(out);
                root.append(head);
            }
            const row = moments.make('div', 'usa-lg-slider-row');
            const iconBtn = (n, dir) => {
                const ic = glass33.glassIcon(n, 18);
                if (!ic)
                    return null;
                const b = moments.make('button', 'usa-lg-slider-end');
                b.type = 'button';
                b.tabIndex = -1;
                b.setAttribute('aria-hidden', 'true');
                b.append(ic);
                this.listen(b, 'click', () => !disabled && set(this.value + dir * Math.max(step, (max - min) / 10), true, true));
                return b;
            };
            const startB = this.getAttribute('start-icon') ? iconBtn(this.getAttribute('start-icon'), -1) : null;
            const endB = this.getAttribute('end-icon') ? iconBtn(this.getAttribute('end-icon'), 1) : null;
            const track = moments.make('div', 'usa-lg-slider-track');
            const fill = moments.make('span', 'usa-lg-slider-fill');
            const thumb = moments.make('span', 'usa-lg-glass usa-lg-slider-thumb');
            thumb.setAttribute('role', 'slider');
            thumb.setAttribute('aria-valuemin', String(min));
            thumb.setAttribute('aria-valuemax', String(max));
            if (label)
                thumb.setAttribute('aria-label', label);
            if (disabled)
                thumb.setAttribute('aria-disabled', 'true');
            else
                thumb.tabIndex = 0;
            track.append(fill, thumb);
            if (startB)
                row.append(startB);
            row.append(track);
            if (endB)
                row.append(endB);
            root.append(row);
            let input = null;
            const field = this.getAttribute('name');
            if (field) {
                input = moments.make('input');
                input.type = 'hidden';
                input.name = field;
                root.append(input);
            }
            this.append(root);
            const glass = glass33.glassify(thumb, { strength: 14, dispersion: 0.1 });
            const sp = microKit16.hostSprings(thumb, { f: microKit16.fraction(this.value, min, max), lens: 0, over: 0 }, (v) => {
                root.style.setProperty('--f', glass33.clamp(v.f, 0, 1).toFixed(4));
                root.style.setProperty('--lens', v.lens.toFixed(3));
                root.style.setProperty('--over', v.over.toFixed(2));
            });
            const show = (v) => {
                thumb.setAttribute('aria-valuenow', String(v));
                out.textContent = String(v);
                if (input)
                    input.value = String(v);
            };
            const set = (raw, emit = true, settle = false) => {
                const v = glass33.clamp(microKit16.valueAt(microKit16.fraction(raw, min, max), min, max, step), min, max);
                const changed = v !== this._v;
                this._v = v;
                show(v);
                sp.set({ f: microKit16.fraction(v, min, max) }, { spring: 'snappy' });
                if (changed && emit) {
                    microKit16.tick(this, 4);
                    this.emit('input', { value: v });
                    if (settle)
                        this.emit('change', { value: v });
                }
            };
            this._setV = (v, emit = false) => set(v, emit);
            this._v = glass33.clamp(microKit16.valueAt(microKit16.fraction(this.value, min, max), min, max, step), min, max);
            show(this._v);
            sp.jump({ f: microKit16.fraction(this._v, min, max) });
            let drag = null;
            const at = (x) => {
                const r = track.getBoundingClientRect();
                return r.width ? (x - r.left) / r.width : 0;
            };
            const move = (e) => {
                const r = track.getBoundingClientRect();
                const f = at(e.clientX);
                const over = f < 0 ? -glass33.rubber(-f * r.width, r.width * 0.4) : f > 1 ? glass33.rubber((f - 1) * r.width, r.width * 0.4) : 0;
                sp.set({ over }, { spring: 'drag' });
                const v = glass33.clamp(microKit16.valueAt(f, min, max, step), min, max);
                if (v !== this._v) {
                    this._v = v;
                    show(v);
                    microKit16.tick(this, 3);
                    this.emit('input', { value: v });
                }
                sp.jump({ f: glass33.clamp(f, 0, 1) });
            };
            this.listen(track, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: e.pointerId };
                try {
                    track.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic */
                }
                root.dataset.held = '';
                sp.set({ lens: 1 }, { spring: 'pop' });
                thumb.focus({ preventScroll: true });
                move(e);
                e.preventDefault();
            });
            this.listen(track, 'pointermove', (e) => drag && e.pointerId === drag.id && move(e));
            const up = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                drag = null;
                delete root.dataset.held;
                sp.set({ lens: 0, over: 0, f: microKit16.fraction(this._v, min, max) }, { spring: 'release' });
                this.emit('change', { value: this._v });
            };
            this.listen(track, 'pointerup', up);
            this.listen(track, 'pointercancel', up);
            this.listen(thumb, 'keydown', (e) => {
                if (disabled)
                    return;
                const big = Math.max(step, (max - min) / 10);
                const k = e.key;
                const nv = k === 'ArrowRight' || k === 'ArrowUp' ? this._v + step
                    : k === 'ArrowLeft' || k === 'ArrowDown' ? this._v - step
                        : k === 'PageUp' ? this._v + big
                            : k === 'PageDown' ? this._v - big
                                : k === 'Home' ? min
                                    : k === 'End' ? max
                                        : null;
                if (nv === null)
                    return;
                e.preventDefault();
                set(nv, true, true);
            });
            this.onCleanup(() => {
                sp.stop();
                glass.dispose();
                root.remove();
                this._setV = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSlider = defineGlassSlider;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-slider.cjs.map