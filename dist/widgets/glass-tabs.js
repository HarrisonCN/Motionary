import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { d as parseOptions } from '../chunks/glass-kit-33-COicQgps.js';
import { g as glassTabs } from '../chunks/tabs-Br8te935.js';
import { B as injectLg, D as tuck, F as keptElements, I as ownClass, E as oneOf, R as glassIcon } from '../chunks/kit-CSMalWas.js';
import { g as glassBreath } from '../chunks/breath-D9aLfhqC.js';

function defineGlassTabs(tag = 'usa-glass-tabs') {
    const ctor = defineElement(tag, (Base) => class GlassTabs extends Base {
        constructor() {
            super(...arguments);
            this._value = '';
            this._t = null;
        }
        static get observedAttributes() {
            return ['options', 'icons', 'value', 'size', 'orientation', 'label', 'name', 'highlight', 'disabled'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            this._value = String(v);
            this._t?.select(this._value);
        }
        changed(name) {
            if (name === 'value' && this._t) {
                const v = this.getAttribute('value');
                if (v === this._seen)
                    return;
                this._seen = v;
                this._value = v || '';
                return this._t.select(this._value);
            }
            super.changed(name);
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            this.onCleanup(tuck(this));
            let opts = parseOptions(this.getAttribute('options'));
            if (!opts.length)
                opts = keptElements(this, 'option').map((o) => ({ value: o.value || o.textContent.trim(), label: o.textContent.trim(), disabled: o.disabled, icon: o.getAttribute('data-icon') || undefined }));
            if (!opts.length)
                opts = parseOptions('day:Day|week:Week|month:Month');
            const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
            opts.forEach((o, i) => (o.icon = o.icon || icons[i] || undefined));
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                if (attr != null)
                    this._value = attr;
            }
            if (!opts.some((o) => o.value === this._value))
                this._value = (opts.find((o) => !o.disabled) || opts[0]).value;
            const t = glassTabs({
                options: opts.map((o) => {
                    const icon = glassIcon(o.icon);
                    const label = o.label && o.label.trim() ? o.label : null;
                    return { value: o.value, label, icon, disabled: o.disabled, ariaLabel: icon && !label ? o.value : undefined };
                }),
                value: this._value,
                ariaLabel: this.str('label', 'Options'),
                orientation: this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal',
                name: this.getAttribute('name') || undefined,
                size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                highlightClassName: this.getAttribute('highlight') || undefined,
                className: ownClass(this),
                disabled: this.flag('disabled'),
                onValueChange: (v) => {
                    this._value = v;
                    tick(this, 6);
                    this.emit('change', { value: v, index: opts.findIndex((o) => o.value === v) });
                },
            });
            this._t = t;
            this.append(t.el);
            this.onCleanup(() => {
                t.destroy();
                t.el.remove();
                this._t = null;
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassTabs };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/glass-tabs.js.map