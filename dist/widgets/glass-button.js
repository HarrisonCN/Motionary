import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { g as glassButton } from '../chunks/button-CzOSZDDg.js';
import { J as keepText, B as injectLg, K as iconOf, D as tuck, E as oneOf, I as ownClass, N as numIn } from '../chunks/kit-CSMalWas.js';
import { g as glassBreath } from '../chunks/breath-wy0zaqtJ.js';

function defineGlassButton(tag = 'usa-glass-button') {
    const ctor = defineElement(tag, (Base) => class GlassButton extends Base {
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
                return this._b.setLabel(this.str('label', keepText(this)));
            super.changed(name);
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            const icon = iconOf(this);
            const text = this.str('label', keepText(this));
            this.onCleanup(tuck(this));
            const label = this.getAttribute('aria-label');
            const b = glassButton({
                label: text || null,
                material: oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md'),
                icon,
                iconPosition: oneOf(this.getAttribute('icon-position'), ['start', 'end'], 'end'),
                tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
                pull: this.getAttribute('pull') !== 'false',
                tempo: this.getAttribute('tempo') === 'quick' ? 'quick' : undefined,
                className: ownClass(this) + (icon && !text ? ' usa-lg-square' : ''),
                href: this.getAttribute('href') || undefined,
                type: oneOf(this.getAttribute('type'), ['button', 'submit', 'reset'], 'button'),
                disabled: this.flag('disabled'),
                attrs: label ? { 'aria-label': label } : !text ? { 'aria-label': this.getAttribute('icon') || 'Button' } : {},
                onPress: () => {
                    tick(this, 6);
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
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassButton };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-button.js.map