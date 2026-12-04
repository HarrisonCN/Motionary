import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { c as css, m as mountLoader } from '../chunks/loaders-C-puqM0l.js';

function defineSweepLines(tag = 'usa-sweep-lines') {
    const ctor = defineElement(tag, Base => class SweepLines extends Base {
        static get observedAttributes() { return ['label', 'paused', 'duration']; }
        get paused() { return this.flag('paused'); }
        set paused(on) { this.setFlag('paused', !!on); }
        changed() { this._sync?.(); }
        mount() {
            this._sync = mountLoader(this, { kind: 'sweep', parts: 4, lap: 1600 });
            this.onCleanup(() => { this._sync = undefined; });
        }
    }, { id: 'moment-loaders', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSweepLines };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/sweep-lines.js.map