import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { g as glassMenu, f as fillMenu } from '../chunks/glass-menu-VJkegEIO.js';
import { B as injectLg, D as tuck, R as glassIcon, E as oneOf, F as keptElements, I as ownClass } from '../chunks/kit-CSMalWas.js';

function defineGlassDropdown(tag = 'usa-glass-dropdown') {
    const ctor = defineElement(tag, (Base) => class GlassDropdown extends Base {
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
            injectLg();
            this.onCleanup(tuck(this));
            const label = this.str('label', 'Options');
            const icon = glassIcon(this.getAttribute('icon'));
            const chevron = this.hasAttribute('chevron') ? glassIcon('chevron-down') : null;
            chevron?.setAttribute('class', 'mo:opacity-60');
            const overAttr = this.getAttribute('over');
            const offset = this.getAttribute('offset');
            const tempo = this.getAttribute('tempo');
            const m = glassMenu({
                kind: 'dropdown',
                label: [...(icon ? [icon] : []), label, ...(chevron ? [chevron] : [])],
                triggerClass: ownClass(this),
                nodes: fillMenu(keptElements(this)),
                over: overAttr === null ? undefined : oneOf(overAttr, ['center', 'edge'], 'center'),
                from: oneOf(this.getAttribute('from'), ['top', 'bottom'], 'top'),
                align: oneOf(this.getAttribute('align'), ['start', 'center', 'end'], 'center'),
                sideOffset: offset === null || offset === '' || isNaN(Number(offset)) ? undefined : Number(offset),
                tempo: tempo ? oneOf(tempo, ['default', 'quick'], 'default') : undefined,
                onSelect: (value, text) => {
                    tick(this, 6);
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
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassDropdown };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dropdown.js.map