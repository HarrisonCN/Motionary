import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { g as glassActionButton } from '../chunks/action-button-BNd_7hhT.js';
import { B as injectLg, J as keepText, K as iconOf, D as tuck, E as oneOf, I as ownClass, N as numIn } from '../chunks/kit-CSMalWas.js';
import { g as glassBreath } from '../chunks/breath-D9aLfhqC.js';

function defineGlassActionButton(tag = 'usa-glass-action-button') {
    const ctor = defineElement(tag, (Base) => class GlassActionButton extends Base {
        constructor() {
            super(...arguments);
            this.action = null;
            this._b = null;
            this._failed = false;
            this._done = null;
        }
        static get observedAttributes() {
            return ['label', 'pending-label', 'success-label', 'error-label', 'reset-after', 'icon', 'material', 'size', 'tint', 'sweep', 'from', 'colors', 'duration', 'fail', 'disabled'];
        }
        get state() {
            const s = this._b?.state ?? 'idle';
            return s === 'idle' && this._failed ? 'error' : s;
        }
        run() {
            if (!this._b || this._b.state !== 'idle' || this._b.el.disabled)
                return Promise.resolve(false);
            return new Promise((ok) => {
                this._done = ok;
                this._b.press();
            });
        }
        reset() {
            if (!this._b)
                return;
            this._failed = false;
            this._b.reset();
            this.emit('reset');
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            const text = this.str('label', keepText(this)) || 'Continue';
            const icon = iconOf(this);
            this.onCleanup(tuck(this));
            const colors = (this.getAttribute('colors') || '').split(',').map((c) => c.trim()).filter(Boolean);
            const sweep = this.flag('sweep')
                ? { from: oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'], 'top'), colors: colors.length === 4 ? colors : null }
                : false;
            const finish = (ok) => {
                const done = this._done;
                this._done = null;
                done?.(ok);
            };
            const b = glassActionButton({
                label: text,
                pendingLabel: this.getAttribute('pending-label') ?? undefined,
                successLabel: this.getAttribute('success-label') ?? undefined,
                errorLabel: this.getAttribute('error-label') ?? undefined,
                resetAfter: numIn(this.getAttribute('reset-after'), 0, 600000, 0),
                icon,
                sweep,
                material: oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
                disabled: this.flag('disabled'),
                className: ownClass(this),
                onAction: () => {
                    tick(this, 8);
                    this._failed = false;
                    this.emit('action');
                    if (this.action)
                        return this.action();
                    const d = numIn(this.getAttribute('duration'), 0, 60000, 1400);
                    const fail = this.flag('fail');
                    return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
                },
                onActionError: (error) => {
                    if (!this.isConnected)
                        return;
                    this._failed = true;
                    tick(this, [20, 40, 20]);
                    this.emit('error', { error });
                    finish(false);
                },
                onState: (s) => {
                    if (s !== 'success')
                        return;
                    tick(this, [10, 30, 10]);
                    this.emit('success');
                    finish(true);
                },
            });
            this._b = b;
            this.append(b.el);
            this.onCleanup(() => {
                finish(false);
                b.destroy();
                b.el.remove();
                this._b = null;
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassActionButton };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/glass-action-button.js.map