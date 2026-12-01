'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var matterText = require('../chunks/matter-text-C8qUbsen.cjs');
var matter = require('../chunks/matter-CYz01f7J.cjs');

function defineRevisionReveal(tag = 'usa-revision-reveal') {
    const ctor = base.defineElement(tag, Base => {
        class RevisionReveal extends matterText.matterTextClass(Base, 'revision') {
            static get observedAttributes() { return ['label', 'disabled', 'text', 'draft', 'value']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return RevisionReveal;
    }, { id: 'matter', text: matter.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineRevisionReveal = defineRevisionReveal;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.22.0/dist/widgets/revision-reveal.cjs.map