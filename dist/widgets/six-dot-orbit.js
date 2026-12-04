import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { c as css, m as mountLoader } from '../chunks/loaders-C-puqM0l.js';

function defineSixDotOrbit(tag = 'usa-six-dot-orbit') {
    const ctor = defineElement(tag, Base => class SixDotOrbit extends Base {
        static get observedAttributes() { return ['label', 'paused', 'duration']; }
        get paused() { return this.flag('paused'); }
        set paused(on) { this.setFlag('paused', !!on); }
        changed() { this._sync?.(); }
        mount() {
            this._sync = mountLoader(this, { kind: 'orbit', parts: 6, lap: 1200 });
            this.onCleanup(() => { this._sync = undefined; });
        }
    }, { id: 'moment-loaders', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSixDotOrbit };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/six-dot-orbit.js.map