import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { c as css, m as mountLoader } from '../chunks/loaders-C-puqM0l.js';

function defineBreathOrb(tag = 'usa-breath-orb') {
    const ctor = defineElement(tag, Base => class BreathOrb extends Base {
        static get observedAttributes() { return ['label', 'paused', 'duration']; }
        get paused() { return this.flag('paused'); }
        set paused(on) { this.setFlag('paused', !!on); }
        changed() { this._sync?.(); }
        mount() {
            this._sync = mountLoader(this, { kind: 'breath', parts: 2, lap: 4000 });
            this.onCleanup(() => { this._sync = undefined; });
        }
    }, { id: 'moment-loaders', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineBreathOrb };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.23.0/dist/widgets/breath-orb.js.map