import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, t as tuck, x as keepText, o as oneOf, y as labelSlot, z as spinner, A as checkMark, q as glassIcon, g as glassify, B as sheen, C as pressLight, v as SPRING_OUT, D as numIn, E as swapLabel, u as tempoOf } from '../chunks/glass-33-DDpMW5gB.js';
import { a as sweepPage, s as sweepFrom } from '../chunks/glass-sweep-DO8wmR68.js';

function defineGlassActionButton(tag = 'usa-glass-action-button') {
    const ctor = defineElement(tag, (Base) => class GlassActionButton extends Base {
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
            this.onCleanup(tuck(this));
            const text = this.str('label', keepText(this)) || 'Continue';
            const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const material = oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'tinted');
            const disabled = this.flag('disabled');
            const root = make('span', 'usa-lg usa-lg-act');
            root.dataset.size = size;
            root.dataset.state = 'idle';
            root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
            const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-act-btn');
            btn.type = 'button';
            btn.dataset.size = size;
            btn.dataset.material = material;
            if (disabled)
                btn.disabled = true;
            const label = labelSlot(text);
            const status = make('span', 'usa-lg-act-status');
            status.append(spinner(), checkMark(size === 'sm' ? 15 : 18));
            btn.append(label, status);
            const bridge = make('span', 'usa-lg-act-bridge');
            bridge.setAttribute('aria-hidden', 'true');
            const drop = make('span', 'usa-lg-glass usa-lg-act-drop');
            drop.dataset.material = material;
            drop.setAttribute('aria-hidden', 'true');
            const ic = glassIcon(this.str('icon', 'arrow'), size === 'sm' ? 14 : 16);
            if (ic)
                drop.append(ic);
            const live = make('span', 'usa-sr');
            live.setAttribute('role', 'status');
            root.append(bridge, btn, drop, live);
            this.append(root);
            const glass = material === 'clear' ? glassify(btn, { strength: 14 }) : null;
            sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));
            const ms = () => (tempoOf(this) === 'quick' ? 250 : 400);
            /** Swap the label and let the glass take its new width on a spring. */
            const say = (t) => {
                const w0 = btn.offsetWidth;
                swapLabel(label, t, ms());
                live.textContent = t;
                const w1 = btn.offsetWidth;
                if (w0 && w1 && w0 !== w1 && !this.reduced)
                    btn.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: 460, easing: SPRING_OUT });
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
                const d = numIn(this.getAttribute('duration'), 0, 60000, 1400);
                const fail = this.flag('fail');
                return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
            };
            const run = async () => {
                if (btn.disabled || this._state === 'pending')
                    return false;
                clearTimeout(timer);
                tick(this, 8);
                setState('pending');
                say(this.str('pending-label', text));
                this.emit('action');
                const p = work();
                if (this.flag('sweep')) {
                    sweepPage({ ...sweepFrom(btn, oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'], 'center')), work: p, change: () => { }, palette: this.getAttribute('palette') || 'kit' });
                }
                try {
                    await p;
                    if (!this.isConnected)
                        return true;
                    setState('success');
                    say(this.str('success-label', text));
                    if (!this.reduced)
                        btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 520, easing: SPRING_OUT });
                    tick(this, [10, 30, 10]);
                    this.emit('success');
                    const after = numIn(this.getAttribute('reset-after'), 0, 600000, 0);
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
                    tick(this, [20, 40, 20]);
                    this.emit('error', { error });
                    return false;
                }
            };
            this._run = run;
            this.listen(btn, 'pointerdown', (e) => pressLight(btn, e));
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
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassActionButton };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-action-button.js.map