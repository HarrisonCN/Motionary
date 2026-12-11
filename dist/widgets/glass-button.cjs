'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var button = require('../chunks/button-kG77zm7m.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var breath = require('../chunks/breath-DqD1yOQB.cjs');

function defineGlassButton(tag = 'usa-glass-button') {
    const ctor = base.defineElement(tag, (Base) => class GlassButton extends Base {
        constructor() {
            super(...arguments);
            this.action = null;
            this._b = null;
        }
        static get observedAttributes() {
            return ['label', 'material', 'size', 'icon', 'icon-position', 'tint', 'color', 'ink', 'pull', 'tempo', 'type', 'disabled', 'href'];
        }
        get busy() {
            return !!this._b?.pending;
        }
        press() {
            this._b?.el.click();
        }
        setLabel(text) {
            this._b?.setLabel(String(text));
        }
        changed(name) {
            if (name === 'label' && this._b)
                return this._b.setLabel(this.str('label', kit.keepText(this)));
            super.changed(name);
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const icon = kit.iconOf(this);
            const text = this.str('label', kit.keepText(this));
            this.onCleanup(kit.tuck(this));
            const label = this.getAttribute('aria-label');
            const b = button.glassButton({
                label: text || null,
                material: kit.oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                size: kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md'),
                icon,
                iconPosition: kit.oneOf(this.getAttribute('icon-position'), ['start', 'end'], 'end'),
                tint: this.hasAttribute('tint') ? kit.numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
                pull: this.getAttribute('pull') !== 'false',
                tempo: this.getAttribute('tempo') === 'quick' ? 'quick' : undefined,
                className: kit.ownClass(this) + (icon && !text ? ' usa-lg-square' : ''),
                href: this.getAttribute('href') || undefined,
                type: kit.oneOf(this.getAttribute('type'), ['button', 'submit', 'reset'], 'button'),
                disabled: this.flag('disabled'),
                attrs: label ? { 'aria-label': label } : !text ? { 'aria-label': this.getAttribute('icon') || 'Button' } : {},
                onPress: () => {
                    microKit16.tick(this, 6);
                    this.emit('press', { label: text });
                    return this.action?.();
                },
            });
            const color = this.getAttribute('color');
            if (color)
                b.el.style.backgroundColor = color;
            const ink = this.getAttribute('ink');
            if (ink)
                b.el.style.color = ink;
            this._b = b;
            this.append(b.el);
            this.onCleanup(() => {
                b.destroy();
                b.el.remove();
                this._b = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassButton = defineGlassButton;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-button.cjs.map