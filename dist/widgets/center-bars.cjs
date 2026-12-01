'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var loaders = require('../chunks/loaders-oqdY0xpZ.cjs');

function defineCenterBars(tag = 'usa-center-bars') {
    const ctor = base.defineElement(tag, Base => class CenterBars extends Base {
        static get observedAttributes() { return ['label', 'paused', 'duration']; }
        get paused() { return this.flag('paused'); }
        set paused(on) { this.setFlag('paused', !!on); }
        changed() { this._sync?.(); }
        mount() {
            this._sync = loaders.mountLoader(this, { kind: 'bars', parts: 5, lap: 1000 });
            this.onCleanup(() => { this._sync = undefined; });
        }
    }, { id: 'moment-loaders', text: loaders.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCenterBars = defineCenterBars;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.22.0/dist/widgets/center-bars.cjs.map