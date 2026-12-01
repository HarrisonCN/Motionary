'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var matterTools = require('../chunks/matter-tools-CxNa5N3-.cjs');
var matter = require('../chunks/matter-CYz01f7J.cjs');

function defineSpringLab(tag = 'usa-spring-lab') {
    const ctor = base.defineElement(tag, Base => {
        class SpringLab extends matterTools.matterToolClass(Base, 'spring') {
            static get observedAttributes() { return ['label', 'disabled', 'stiffness', 'damping', 'mass']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return SpringLab;
    }, { id: 'matter', text: matter.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSpringLab = defineSpringLab;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/widgets/spring-lab.cjs.map