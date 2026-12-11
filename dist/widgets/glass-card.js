import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { g as glassCard } from '../chunks/card-BFg-4kHM.js';
import { B as injectLg, U as keepChildren, I as ownClass, N as numIn, E as oneOf } from '../chunks/kit-CSMalWas.js';
import { g as glassBreath } from '../chunks/breath-wy0zaqtJ.js';

function defineGlassCard(tag = 'usa-glass-card') {
    const ctor = defineElement(tag, (Base) => class GlassCard extends Base {
        static get observedAttributes() {
            return ['material', 'tint', 'blur', 'live', 'color', 'radius', 'padding'];
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            const kids = keepChildren(this).filter((n) => n.parentNode === this);
            const c = glassCard({
                material: oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.85) : undefined,
                blur: numIn(this.getAttribute('blur'), 0, 60, 3),
                live: this.flag('live'),
                className: ownClass(this),
            });
            const color = this.getAttribute('color');
            if (color)
                c.el.style.backgroundColor = color;
            if (this.hasAttribute('radius'))
                c.el.style.borderRadius = `${numIn(this.getAttribute('radius'), 0, 200, 28)}px`;
            if (this.hasAttribute('padding'))
                c.el.style.padding = `${numIn(this.getAttribute('padding'), 0, 200, 20)}px`;
            c.el.append(...kids);
            this.append(c.el);
            this.onCleanup(() => {
                c.destroy();
                this.append(...kids);
                c.el.remove();
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassCard };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-card.js.map