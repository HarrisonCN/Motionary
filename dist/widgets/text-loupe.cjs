'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var matterText = require('../chunks/matter-text-C8qUbsen.cjs');
var matter = require('../chunks/matter-CYz01f7J.cjs');

function defineTextLoupe(tag = 'usa-text-loupe') {
    const ctor = base.defineElement(tag, Base => {
        class TextLoupe extends matterText.matterTextClass(Base, 'loupe') {
            static get observedAttributes() { return ['label', 'disabled', 'text']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return TextLoupe;
    }, { id: 'matter', text: matter.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTextLoupe = defineTextLoupe;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/text-loupe.cjs.map