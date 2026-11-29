'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var loaders = require('../chunks/loaders-oqdY0xpZ.cjs');

function defineQuarterRing(tag = 'usa-quarter-ring') {
    const ctor = base.defineElement(tag, Base => class QuarterRing extends Base {
        static get observedAttributes() { return ['label', 'paused', 'duration']; }
        get paused() { return this.flag('paused'); }
        set paused(on) { this.setFlag('paused', !!on); }
        changed() { this._sync?.(); }
        mount() {
            this._sync = loaders.mountLoader(this, { kind: 'quarter', parts: 1, lap: 900 });
            this.onCleanup(() => { this._sync = undefined; });
        }
    }, { id: 'moment-loaders', text: loaders.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineQuarterRing = defineQuarterRing;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.20.0/dist/widgets/quarter-ring.cjs.map