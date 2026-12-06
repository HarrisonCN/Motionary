import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { c as css, b as bounded, i as instrumentPanel } from '../chunks/instrument-panel-BbPdZaLX.js';

function defineIrisDiaphragm(tag = 'usa-iris-diaphragm') {
    const ctor = defineElement(tag, Base => class IrisDiaphragm extends Base {
        static get observedAttributes() { return ['value', 'label']; }
        get value() { return Math.round(bounded(this.num('value', 45))); }
        set value(n) { this.setAttribute('value', String(Math.round(bounded(n)))); }
        changed() { this.sync?.(); }
        mount() {
            this.sync = instrumentPanel(this, 'iris', value => this.emit('input', { value }), value => this.emit('change', { value }));
        }
        unmount() { this.sync = undefined; }
    }, { id: 'instrument-panel', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineIrisDiaphragm };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/iris-diaphragm.js.map