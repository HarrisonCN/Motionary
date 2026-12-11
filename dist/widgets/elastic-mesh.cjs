'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var matter = require('../chunks/matter-CYz01f7J.cjs');

function defineElasticMesh(tag = 'usa-elastic-mesh') {
    const ctor = base.defineElement(tag, Base => {
        class ElasticMesh extends matter.matterClass(Base, 'mesh') {
            static get observedAttributes() { return ['label', 'disabled', 'animated', 'paused', 'color', 'accent', 'strength']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return ElasticMesh;
    }, { id: 'matter', text: matter.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineElasticMesh = defineElasticMesh;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/elastic-mesh.cjs.map