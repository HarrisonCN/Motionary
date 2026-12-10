'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');
var widgets_glassSweep = require('../chunks/glass-sweep-s-Rxy0oO.cjs');

function defineGlassActionButton(tag = 'usa-glass-action-button') {
    const ctor = base.defineElement(tag, (Base) => class GlassActionButton extends Base {
        constructor() {
            super(...arguments);
            this.action = null;
            this._state = 'idle';
            this._run = null;
            this._reset = null;
        }
        static get observedAttributes() {
            return ['label', 'pending-label', 'success-label', 'error-label', 'reset-after', 'icon', 'material', 'color', 'size', 'sweep', 'from', 'palette', 'duration', 'fail', 'disabled'];
        }
        get state() {
            return this._state;
        }
        run() {
            return this._run ? this._run() : Promise.resolve(false);
        }
        reset() {
            this._reset?.();
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const text = this.str('label', glass33.keepText(this)) || 'Continue';
            const size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const material = glass33.oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'tinted');
            const disabled = this.flag('disabled');
            const root = moments.make('span', 'usa-lg usa-lg-act');
            root.dataset.size = size;
            root.dataset.state = 'idle';
            root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
            const btn = moments.make('button', 'usa-lg-glass usa-lg-btn usa-lg-act-btn');
            btn.type = 'button';
            btn.dataset.size = size;
            btn.dataset.material = material;
            if (disabled)
                btn.disabled = true;
            const label = glass33.labelSlot(text);
            const status = moments.make('span', 'usa-lg-act-status');
            status.append(glass33.spinner(), glass33.checkMark(size === 'sm' ? 15 : 18));
            btn.append(label, status);
            const bridge = moments.make('span', 'usa-lg-act-bridge');
            bridge.setAttribute('aria-hidden', 'true');
            const drop = moments.make('span', 'usa-lg-glass usa-lg-act-drop');
            drop.dataset.material = material;
            drop.setAttribute('aria-hidden', 'true');
            const ic = glass33.glassIcon(this.str('icon', 'arrow'), size === 'sm' ? 14 : 16);
            if (ic)
                drop.append(ic);
            const live = moments.make('span', 'usa-sr');
            live.setAttribute('role', 'status');
            root.append(bridge, btn, drop, live);
            this.append(root);
            const glass = material === 'clear' ? glass33.glassify(btn, { strength: 14 }) : null;
            glass33.sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));
            const ms = () => (glass33.tempoOf(this) === 'quick' ? 250 : 400);
            /** Swap the label and let the glass take its new width on a spring. */
            const say = (t) => {
                const w0 = btn.offsetWidth;
                glass33.swapLabel(label, t, ms());
                live.textContent = t;
                const w1 = btn.offsetWidth;
                if (w0 && w1 && w0 !== w1 && !this.reduced)
                    btn.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: 460, easing: glass33.SPRING_OUT });
            };
            const setState = (s) => {
                this._state = s;
                root.dataset.state = s;
                if (s === 'pending')
                    btn.setAttribute('aria-busy', 'true');
                else
                    btn.removeAttribute('aria-busy');
            };
            let timer = 0;
            const reset = () => {
                clearTimeout(timer);
                if (this._state === 'pending')
                    return;
                setState('idle');
                say(text);
                this.emit('reset');
            };
            this._reset = reset;
            const work = () => {
                if (this.action)
                    return Promise.resolve().then(() => this.action());
                const d = glass33.numIn(this.getAttribute('duration'), 0, 60000, 1400);
                const fail = this.flag('fail');
                return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
            };
            const run = async () => {
                if (btn.disabled || this._state === 'pending')
                    return false;
                clearTimeout(timer);
                microKit16.tick(this, 8);
                setState('pending');
                say(this.str('pending-label', text));
                this.emit('action');
                const p = work();
                if (this.flag('sweep')) {
                    widgets_glassSweep.sweepPage({ ...widgets_glassSweep.sweepFrom(btn, glass33.oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'], 'center')), work: p, change: () => { }, palette: this.getAttribute('palette') || 'kit' });
                }
                try {
                    await p;
                    if (!this.isConnected)
                        return true;
                    setState('success');
                    say(this.str('success-label', text));
                    if (!this.reduced)
                        btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 520, easing: glass33.SPRING_OUT });
                    microKit16.tick(this, [10, 30, 10]);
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
                    if (!this.reduced)
                        root.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320 });
                    microKit16.tick(this, [20, 40, 20]);
                    this.emit('error', { error });
                    return false;
                }
            };
            this._run = run;
            this.listen(btn, 'pointerdown', (e) => glass33.pressLight(btn, e));
            this.listen(btn, 'click', () => {
                if (this._state === 'success')
                    return;
                void run();
            });
            this.onCleanup(() => {
                clearTimeout(timer);
                glass?.dispose();
                root.remove();
                this._run = null;
                this._reset = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassActionButton = defineGlassActionButton;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-action-button.cjs.map