'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassButton(tag = 'usa-glass-button') {
    const ctor = base.defineElement(tag, (Base) => class GlassButton extends Base {
        constructor() {
            super(...arguments);
            this.action = null;
            this._busy = false;
            this._press = null;
            this._swap = null;
        }
        static get observedAttributes() {
            return ['label', 'material', 'size', 'icon', 'icon-position', 'tint', 'color', 'pull', 'tempo', 'type', 'disabled'];
        }
        get busy() {
            return this._busy;
        }
        press() {
            this._press?.();
        }
        setLabel(text) {
            this._swap?.(String(text));
        }
        changed(name) {
            if (name === 'label' && this._swap)
                return this._swap(this.str('label', glass33.keepText(this)));
            super.changed(name);
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const text = this.str('label', glass33.keepText(this));
            const size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md');
            const material = glass33.oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear');
            const disabled = this.flag('disabled');
            const btn = moments.make('button', 'usa-lg usa-lg-glass usa-lg-btn');
            btn.type = glass33.oneOf(this.getAttribute('type'), ['button', 'submit', 'reset'], 'button');
            btn.dataset.size = size;
            btn.dataset.material = material;
            btn.style.setProperty('--lg-tint', String(glass33.numIn(this.getAttribute('tint'), 0, 1, 0.6)));
            const color = this.getAttribute('color');
            if (color)
                btn.style.setProperty('--lg-color', color);
            if (disabled)
                btn.disabled = true;
            const face = moments.make('span', 'usa-lg-face');
            const ic = glass33.glassIcon(this.getAttribute('icon'), size === 'sm' ? 16 : size === 'xl' ? 24 : 18);
            const label = glass33.labelSlot(text);
            if (!text) {
                label.hidden = true;
                btn.dataset.iconOnly = '';
                if (!btn.hasAttribute('aria-label'))
                    btn.setAttribute('aria-label', this.getAttribute('aria-label') || this.getAttribute('icon') || 'Button');
            }
            const end = this.getAttribute('icon-position') === 'end' || (this.getAttribute('icon-position') !== 'start' && this.getAttribute('icon') === 'arrow');
            if (ic && end)
                face.append(label, ic);
            else if (ic)
                face.append(ic, label);
            else
                face.append(label);
            const busy = glass33.spinner();
            btn.append(face, busy);
            this.append(btn);
            const glass = material === 'clear' ? glass33.glassify(btn, { strength: size === 'xl' ? 22 : 14, dispersion: 0.1 }) : null;
            glass33.sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));
            const quick = () => glass33.tempoOf(this) === 'quick';
            this._swap = (t) => {
                glass33.swapLabel(label, t, quick() ? 250 : 400);
                label.hidden = !t;
            };
            // the lean toward the pointer and the squash, on one spring group
            const s = microKit16.hostSprings(btn, { x: 0, y: 0, k: 1 }, (v) => {
                btn.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.k.toFixed(4)})`;
            });
            const canPull = this.getAttribute('pull') !== 'false' && !this.reduced;
            let held = null;
            this.listen(btn, 'pointerdown', (e) => {
                if (btn.disabled || this._busy || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                const r = btn.getBoundingClientRect();
                // wide buttons lean from their centre, small ones from where the press landed
                held = r.width > 72 ? { id: e.pointerId, ox: r.left + r.width / 2, oy: r.top + r.height / 2 } : { id: e.pointerId, ox: e.clientX, oy: e.clientY };
                glass33.pressLight(btn, e);
                s.set({ k: 0.955 }, { spring: 'press' });
                try {
                    btn.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic */
                }
            });
            this.listen(btn, 'pointermove', (e) => {
                if (!held || e.pointerId !== held.id || !canPull)
                    return;
                const r = btn.getBoundingClientRect();
                s.set({ x: glass33.pull(e.clientX - held.ox, r.width, 10), y: glass33.pull(e.clientY - held.oy, r.height, 6) }, { spring: 'drag' });
            });
            const up = (e) => {
                if (!held || e.pointerId !== held.id)
                    return;
                held = null;
                s.set({ x: 0, y: 0, k: 1 }, { spring: 'release' });
            };
            this.listen(btn, 'pointerup', up);
            this.listen(btn, 'pointercancel', up);
            this.listen(btn, 'keydown', (e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    glass33.pressLight(btn, null);
                    s.set({ k: 0.955 }, { spring: 'press' });
                    setTimeout(() => s.set({ k: 1 }, { spring: 'release' }), 120);
                }
            });
            const fire = () => {
                if (btn.disabled || this._busy)
                    return;
                microKit16.tick(this, 6);
                this.emit('press', { label: label.getAttribute('data-text') || '' });
                const r = this.action?.();
                if (r && typeof r.then === 'function') {
                    this._busy = true;
                    btn.setAttribute('aria-busy', 'true');
                    btn.dataset.busy = '';
                    const done = () => {
                        this._busy = false;
                        btn.removeAttribute('aria-busy');
                        delete btn.dataset.busy;
                    };
                    r.then(done, done);
                }
            };
            this._press = fire;
            this.listen(btn, 'click', fire);
            this.onCleanup(() => {
                s.stop();
                glass?.dispose();
                btn.remove();
                this._press = null;
                this._swap = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassButton = defineGlassButton;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-button.cjs.map