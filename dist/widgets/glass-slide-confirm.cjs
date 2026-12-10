'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassSlideConfirm(tag = 'usa-glass-slide-confirm') {
    const ctor = base.defineElement(tag, (Base) => class GlassSlideConfirm extends Base {
        constructor() {
            super(...arguments);
            this.action = null;
            this._confirm = null;
            this._reset = null;
        }
        static get observedAttributes() {
            return ['label', 'pending-label', 'success-label', 'error-label', 'threshold', 'reset-after', 'hint', 'shimmer', 'icon', 'size', 'fill', 'color', 'mirror', 'duration', 'fail', 'disabled'];
        }
        confirm() {
            return this._confirm ? this._confirm() : Promise.resolve(false);
        }
        reset() {
            this._reset?.();
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const text = this.str('label', glass33.keepText(this)) || 'Slide to confirm';
            const size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md');
            const mirror = this.flag('mirror');
            const disabled = this.flag('disabled');
            const threshold = glass33.numIn(this.getAttribute('threshold'), 0.5, 1, 0.9);
            const root = moments.make('div', 'usa-lg usa-lg-slide');
            root.dataset.size = size;
            root.dataset.state = 'idle';
            if (mirror)
                root.dataset.mirror = '';
            if (this.getAttribute('fill') === 'false')
                root.dataset.nofill = '';
            if (this.getAttribute('shimmer') !== 'false')
                root.dataset.shimmer = '';
            root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
            root.setAttribute('role', 'slider');
            root.setAttribute('aria-label', text);
            root.setAttribute('aria-valuemin', '0');
            root.setAttribute('aria-valuemax', '100');
            root.setAttribute('aria-valuenow', '0');
            if (disabled)
                root.setAttribute('aria-disabled', 'true');
            else
                root.tabIndex = 0;
            const fill = moments.make('span', 'usa-lg-slide-fill');
            const label = glass33.labelSlot(text, 'usa-lg-label usa-lg-slide-label');
            const thumb = moments.make('span', 'usa-lg-glass usa-lg-slide-thumb');
            const ic = glass33.glassIcon(this.str('icon', mirror ? 'arrow-left' : 'arrow'), size === 'xl' ? 30 : size === 'sm' ? 16 : 20);
            const icWrap = moments.make('span', 'usa-lg-slide-icon');
            if (ic)
                icWrap.append(ic);
            thumb.append(icWrap, glass33.spinner(), glass33.checkMark(size === 'xl' ? 30 : 20));
            const live = moments.make('span', 'usa-sr');
            live.setAttribute('role', 'status');
            root.append(fill, label, thumb, live);
            this.append(root);
            const glass = glass33.glassify(thumb, { strength: 16, dispersion: 0.12 });
            let state = 'idle';
            const room = () => Math.max(1, root.clientWidth - thumb.offsetWidth - 2 * thumbInset());
            const thumbInset = () => parseFloat(getComputedStyle(thumb).getPropertyValue('--inset')) || 4;
            const s = microKit16.hostSprings(thumb, { x: 0 }, (v) => {
                const r = room();
                const x = glass33.clamp(v.x, -24, r + 24);
                thumb.style.transform = `translateX(${(mirror ? -x : x).toFixed(2)}px)`;
                const f = glass33.clamp(v.x / r, 0, 1);
                root.style.setProperty('--p', f.toFixed(4));
                root.setAttribute('aria-valuenow', String(Math.round(f * 100)));
            });
            const say = (t) => {
                glass33.swapLabel(label, t, 380);
                live.textContent = t;
            };
            const setState = (st) => {
                state = st;
                root.dataset.state = st;
                if (st === 'pending')
                    root.setAttribute('aria-busy', 'true');
                else
                    root.removeAttribute('aria-busy');
            };
            let timer = 0;
            const reset = () => {
                clearTimeout(timer);
                if (state === 'pending')
                    return;
                setState('idle');
                say(text);
                s.set({ x: 0 }, { spring: 'release' });
                this.emit('reset');
            };
            this._reset = reset;
            const work = () => {
                if (this.action)
                    return Promise.resolve().then(() => this.action());
                const d = glass33.numIn(this.getAttribute('duration'), 0, 60000, 900);
                const fail = this.flag('fail');
                return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
            };
            const confirm = async () => {
                if (disabled || state === 'pending' || state === 'success')
                    return false;
                clearTimeout(timer);
                s.set({ x: room() }, { spring: 'snappy' });
                setState('pending');
                say(this.str('pending-label', text));
                microKit16.tick(this, [10, 30, 10]);
                this.emit('confirm');
                try {
                    await work();
                    if (!this.isConnected)
                        return true;
                    setState('success');
                    say(this.str('success-label', 'Done'));
                    this.emit('success');
                    const after = glass33.numIn(this.getAttribute('reset-after'), 0, 600000, 0);
                    if (after)
                        timer = window.setTimeout(reset, after);
                    return true;
                }
                catch (error) {
                    if (!this.isConnected)
                        return false;
                    setState('error');
                    say(this.str('error-label', 'Try again'));
                    this.emit('error', { error });
                    timer = window.setTimeout(() => {
                        setState('idle');
                        say(text);
                        s.set({ x: 0 }, { spring: 'release' });
                    }, 1800);
                    return false;
                }
            };
            this._confirm = confirm;
            const progress = () => glass33.clamp(s.get('x') / room(), 0, 1);
            // drag
            let drag = null;
            this.listen(thumb, 'pointerdown', (e) => {
                if (disabled || state !== 'idle' || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: e.pointerId, x0: e.clientX, s0: s.get('x') };
                setState('drag');
                try {
                    thumb.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic */
                }
                e.preventDefault();
            });
            this.listen(thumb, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const r = room();
                let x = drag.s0 + (e.clientX - drag.x0) * (mirror ? -1 : 1);
                if (x < 0)
                    x = glass33.rubber(x, r * 0.3);
                if (x > r)
                    x = r + glass33.rubber(x - r, r * 0.3);
                s.jump({ x });
                this.emit('input', { progress: glass33.clamp(x / r, 0, 1) });
            });
            const up = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                drag = null;
                if (progress() >= threshold)
                    void confirm();
                else {
                    setState('idle');
                    s.set({ x: 0 }, { spring: { duration: 520, bounce: 0.35 } });
                }
            };
            this.listen(thumb, 'pointerup', up);
            this.listen(thumb, 'pointercancel', up);
            // keyboard
            let glide = null;
            this.listen(root, 'keydown', (e) => {
                if (disabled || (state !== 'idle' && state !== 'drag'))
                    return;
                const r = room();
                const at = s.get('x');
                const go = (x) => {
                    e.preventDefault();
                    const nx = glass33.clamp(x, 0, r);
                    s.set({ x: nx }, { spring: 'snappy' });
                    if (nx / r >= threshold)
                        void confirm();
                };
                const fwd = mirror ? 'ArrowLeft' : 'ArrowRight';
                const back = mirror ? 'ArrowRight' : 'ArrowLeft';
                if (e.key === fwd || e.key === 'ArrowUp')
                    go(at + r / 10);
                else if (e.key === back || e.key === 'ArrowDown')
                    go(at - r / 10);
                else if (e.key === 'PageUp')
                    go(at + r / 4);
                else if (e.key === 'PageDown')
                    go(at - r / 4);
                else if (e.key === 'Home')
                    go(0);
                else if (e.key === 'End')
                    go(r);
                else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    e.preventDefault();
                    const t0 = performance.now();
                    const from = at;
                    const step = () => {
                        const x = from + ((performance.now() - t0) / 900) * r;
                        s.jump({ x: Math.min(r, x) });
                        if (x >= r) {
                            glide = null;
                            void confirm();
                        }
                        else
                            glide = base.raf(step, root);
                    };
                    glide = base.raf(step, root);
                }
            });
            this.listen(root, 'keyup', (e) => {
                if ((e.key === ' ' || e.key === 'Enter') && glide !== null) {
                    base.caf(glide);
                    glide = null;
                    if (state === 'idle' || state === 'drag')
                        s.set({ x: 0 }, { spring: 'release' });
                }
            });
            // the hint: one nudge per breath while idle and in view
            if (this.getAttribute('hint') !== 'false' && !this.reduced) {
                const nudge = window.setInterval(() => {
                    if (state !== 'idle' || drag || document.hidden)
                        return;
                    s.impulse({ x: 160 }, { duration: 700, bounce: 0.4 });
                }, 5500);
                this.onCleanup(() => clearInterval(nudge));
            }
            this.onCleanup(() => {
                clearTimeout(timer);
                if (glide !== null)
                    base.caf(glide);
                s.stop();
                glass.dispose();
                root.remove();
                this._confirm = null;
                this._reset = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSlideConfirm = defineGlassSlideConfirm;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-slide-confirm.cjs.map