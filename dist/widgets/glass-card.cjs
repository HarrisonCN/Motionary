'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var card = require('../chunks/card-Cw7e7qof.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var breath = require('../chunks/breath-DoYKyw8t.cjs');

function defineGlassCard(tag = 'usa-glass-card') {
    const ctor = base.defineElement(tag, (Base) => class GlassCard extends Base {
        static get observedAttributes() {
            return ['material', 'tint', 'blur', 'live', 'color', 'radius', 'padding'];
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const kids = kit.keepChildren(this).filter((n) => n.parentNode === this);
            const c = card.glassCard({
                material: kit.oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
                tint: this.hasAttribute('tint') ? kit.numIn(this.getAttribute('tint'), 0, 1, 0.85) : undefined,
                blur: kit.numIn(this.getAttribute('blur'), 0, 60, 3),
                live: this.flag('live'),
                className: kit.ownClass(this),
            });
            const color = this.getAttribute('color');
            if (color)
                c.el.style.backgroundColor = color;
            if (this.hasAttribute('radius'))
                c.el.style.borderRadius = `${kit.numIn(this.getAttribute('radius'), 0, 200, 28)}px`;
            if (this.hasAttribute('padding'))
                c.el.style.padding = `${kit.numIn(this.getAttribute('padding'), 0, 200, 20)}px`;
            c.el.append(...kids);
            this.append(c.el);
            this.onCleanup(() => {
                c.destroy();
                this.append(...kids);
                c.el.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassCard = defineGlassCard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/glass-card.cjs.map