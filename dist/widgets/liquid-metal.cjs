'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var matter = require('../chunks/matter-CYz01f7J.cjs');

function defineLiquidMetal(tag = 'usa-liquid-metal') {
    const ctor = base.defineElement(tag, Base => {
        class LiquidMetal extends matter.matterClass(Base, 'metal') {
            static get observedAttributes() { return ['label', 'disabled', 'animated', 'paused', 'color', 'accent', 'seed', 'strength']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return LiquidMetal;
    }, { id: 'matter', text: matter.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLiquidMetal = defineLiquidMetal;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.25.0/dist/widgets/liquid-metal.cjs.map