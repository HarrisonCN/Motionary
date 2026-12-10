import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, t as tuck, x as keepText, o as oneOf, A as checkMark, g as glassify } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassCheckbox(tag = 'usa-glass-checkbox') {
    const ctor = defineElement(tag, (Base) => class GlassCheckbox extends Base {
        constructor() {
            super(...arguments);
            this._on = null;
            this._flip = null;
        }
        static get observedAttributes() {
            return ['label', 'description', 'shape', 'size', 'color', 'name', 'value', 'disabled', 'indeterminate'];
        }
        get checked() {
            return this._on ?? this.hasAttribute('checked');
        }
        set checked(v) {
            if (this._flip)
                this._flip(!!v, false);
            else
                this._on = !!v;
        }
        mount() {
            this.onCleanup(tuck(this));
            const label = this.str('label', keepText(this));
            const desc = this.str('description', '');
            const disabled = this.flag('disabled');
            const root = make('label', 'usa-lg usa-lg-check-row');
            root.dataset.shape = oneOf(this.getAttribute('shape'), ['rounded', 'circle'], 'rounded');
            root.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
            if (disabled)
                root.dataset.disabled = '';
            const box = make('button', 'usa-lg-glass usa-lg-check-box');
            box.type = 'button';
            box.setAttribute('role', 'checkbox');
            if (label)
                box.setAttribute('aria-label', label);
            box.disabled = disabled;
            box.append(make('span', 'usa-lg-check-fill'), checkMark(16), make('span', 'usa-lg-check-bar'));
            const text = make('span', 'usa-lg-switch-text');
            if (label)
                text.append(make('span', 'usa-lg-switch-label', label));
            if (desc)
                text.append(make('span', 'usa-lg-switch-desc', desc));
            root.append(box, text);
            let input = null;
            if (this.getAttribute('name')) {
                input = make('input');
                input.type = 'checkbox';
                input.hidden = true;
                input.name = this.getAttribute('name');
                input.value = this.str('value', 'on');
                root.append(input);
            }
            this.append(root);
            const glass = glassify(box, { strength: 8, dispersion: 0.1 });
            let on = this.checked;
            let mixed = this.flag('indeterminate') && !on;
            const sp = hostSprings(box, { k: 1 }, (v) => root.style.setProperty('--k', v.k.toFixed(4)));
            const paint = () => {
                box.setAttribute('aria-checked', mixed ? 'mixed' : String(on));
                root.toggleAttribute('data-on', on);
                root.toggleAttribute('data-mixed', mixed);
                if (input)
                    input.checked = on;
            };
            paint();
            const flip = (v, emit) => {
                if (v === on && !mixed)
                    return;
                on = v;
                mixed = false;
                this._on = v;
                paint();
                if (on && !this.reduced) {
                    sp.jump({ k: 1 });
                    sp.set({ k: 1.18 }, { spring: 'pop' });
                    window.setTimeout(() => sp.set({ k: 1 }, { spring: 'settle' }), 140);
                }
                if (emit) {
                    tick(this, 6);
                    this.emit('change', { checked: on });
                }
            };
            this._flip = flip;
            this.listen(box, 'pointerdown', () => !disabled && sp.set({ k: 0.92 }, { spring: 'press' }));
            this.listen(box, 'pointerup', () => sp.set({ k: 1 }, { spring: 'release' }));
            this.listen(box, 'pointerleave', () => sp.set({ k: 1 }, { spring: 'release' }));
            this.listen(root, 'click', (e) => {
                e.preventDefault();
                if (!disabled)
                    flip(!on, true);
            });
            this.onCleanup(() => {
                sp.stop();
                glass.dispose();
                root.remove();
                this._flip = null;
            });
        }
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassCheckbox };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-checkbox.js.map