'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var actionButton = require('../chunks/action-button-1udXblzI.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var breath = require('../chunks/breath-SXEE2Aa2.cjs');

function defineGlassActionButton(tag = 'usa-glass-action-button') {
    const ctor = base.defineElement(tag, (Base) => class GlassActionButton extends Base {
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
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const text = this.str('label', kit.keepText(this)) || 'Continue';
            const icon = kit.iconOf(this);
            this.onCleanup(kit.tuck(this));
            const colors = (this.getAttribute('colors') || '').split(',').map((c) => c.trim()).filter(Boolean);
            const sweep = this.flag('sweep')
                ? { from: kit.oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'], 'top'), colors: colors.length === 4 ? colors : null }
                : false;
            const finish = (ok) => {
                const done = this._done;
                this._done = null;
                done?.(ok);
            };
            const b = actionButton.glassActionButton({
                label: text,
                pendingLabel: this.getAttribute('pending-label') ?? undefined,
                successLabel: this.getAttribute('success-label') ?? undefined,
                errorLabel: this.getAttribute('error-label') ?? undefined,
                resetAfter: kit.numIn(this.getAttribute('reset-after'), 0, 600000, 0),
                icon,
                sweep,
                material: kit.oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                size: kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                tint: this.hasAttribute('tint') ? kit.numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
                disabled: this.flag('disabled'),
                className: kit.ownClass(this),
                onAction: () => {
                    microKit16.tick(this, 8);
                    this._failed = false;
                    this.emit('action');
                    if (this.action)
                        return this.action();
                    const d = kit.numIn(this.getAttribute('duration'), 0, 60000, 1400);
                    const fail = this.flag('fail');
                    return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
                },
                onActionError: (error) => {
                    if (!this.isConnected)
                        return;
                    this._failed = true;
                    microKit16.tick(this, [20, 40, 20]);
                    this.emit('error', { error });
                    finish(false);
                },
                onState: (s) => {
                    if (s !== 'success')
                        return;
                    microKit16.tick(this, [10, 30, 10]);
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
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassActionButton = defineGlassActionButton;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-action-button.cjs.map