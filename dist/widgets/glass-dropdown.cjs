'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var widgets_glassMenu = require('../chunks/glass-menu-Dyokys8w.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');

function defineGlassDropdown(tag = 'usa-glass-dropdown') {
    const ctor = base.defineElement(tag, (Base) => class GlassDropdown extends Base {
        constructor() {
            super(...arguments);
            this._m = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'chevron', 'over', 'from', 'align', 'offset', 'tempo'];
        }
        close() {
            this._m?.close();
        }
        mount() {
            kit.injectLg();
            this.onCleanup(kit.tuck(this));
            const label = this.str('label', 'Options');
            const icon = kit.glassIcon(this.getAttribute('icon'));
            const chevron = this.hasAttribute('chevron') ? kit.glassIcon('chevron-down') : null;
            chevron?.setAttribute('class', 'mo:opacity-60');
            const overAttr = this.getAttribute('over');
            const offset = this.getAttribute('offset');
            const tempo = this.getAttribute('tempo');
            const m = widgets_glassMenu.glassMenu({
                kind: 'dropdown',
                label: [...(icon ? [icon] : []), label, ...(chevron ? [chevron] : [])],
                triggerClass: kit.ownClass(this),
                nodes: widgets_glassMenu.fillMenu(kit.keptElements(this)),
                over: overAttr === null ? undefined : kit.oneOf(overAttr, ['center', 'edge'], 'center'),
                from: kit.oneOf(this.getAttribute('from'), ['top', 'bottom'], 'top'),
                align: kit.oneOf(this.getAttribute('align'), ['start', 'center', 'end'], 'center'),
                sideOffset: offset === null || offset === '' || isNaN(Number(offset)) ? undefined : Number(offset),
                tempo: tempo ? kit.oneOf(tempo, ['default', 'quick'], 'default') : undefined,
                onSelect: (value, text) => {
                    microKit16.tick(this, 6);
                    this.emit('select', { value, label: text });
                },
                onCheckedChange: (value, checked) => this.emit('select', { value, label: value, checked }),
                onRadioChange: (group, value) => this.emit('select', { value, label: value, group }),
            });
            this.append(m.trigger);
            m.trigger.after(m.content);
            const mo = new MutationObserver(() => (m.trigger.getAttribute('aria-expanded') === 'true' ? this.emit('open') : this.emit('close')));
            mo.observe(m.trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
            this._m = m;
            this.onCleanup(() => {
                mo.disconnect();
                m.destroy();
                m.trigger.remove();
                this._m = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassDropdown = defineGlassDropdown;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dropdown.cjs.map