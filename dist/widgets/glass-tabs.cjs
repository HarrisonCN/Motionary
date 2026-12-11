'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glassKit33 = require('../chunks/glass-kit-33-C9mm2MTn.cjs');
var tabs = require('../chunks/tabs-DNt4jVp0.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var breath = require('../chunks/breath-SXEE2Aa2.cjs');

function defineGlassTabs(tag = 'usa-glass-tabs') {
    const ctor = base.defineElement(tag, (Base) => class GlassTabs extends Base {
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
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            this.onCleanup(kit.tuck(this));
            let opts = glassKit33.parseOptions(this.getAttribute('options'));
            if (!opts.length)
                opts = kit.keptElements(this, 'option').map((o) => ({ value: o.value || o.textContent.trim(), label: o.textContent.trim(), disabled: o.disabled, icon: o.getAttribute('data-icon') || undefined }));
            if (!opts.length)
                opts = glassKit33.parseOptions('day:Day|week:Week|month:Month');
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
            const t = tabs.glassTabs({
                options: opts.map((o) => {
                    const icon = kit.glassIcon(o.icon);
                    const label = o.label && o.label.trim() ? o.label : null;
                    return { value: o.value, label, icon, disabled: o.disabled, ariaLabel: icon && !label ? o.value : undefined };
                }),
                value: this._value,
                ariaLabel: this.str('label', 'Options'),
                orientation: this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal',
                name: this.getAttribute('name') || undefined,
                size: kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                highlightClassName: this.getAttribute('highlight') || undefined,
                className: kit.ownClass(this),
                disabled: this.flag('disabled'),
                onValueChange: (v) => {
                    this._value = v;
                    microKit16.tick(this, 6);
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
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassTabs = defineGlassTabs;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-tabs.cjs.map