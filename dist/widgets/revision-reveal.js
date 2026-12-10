import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as matterTextClass } from '../chunks/matter-text-DKwIi0eM.js';
import { c as css } from '../chunks/matter-H-lVMFlT.js';

function defineRevisionReveal(tag = 'usa-revision-reveal') {
    const ctor = defineElement(tag, Base => {
        class RevisionReveal extends matterTextClass(Base, 'revision') {
            static get observedAttributes() { return ['label', 'disabled', 'text', 'draft', 'value']; }
            notify(type, detail) {
                if (type === 'action')
                    this.emit('action', detail);
                else
                    this.emit('change', detail);
            }
        }
        return RevisionReveal;
    }, { id: 'matter', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineRevisionReveal };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/revision-reveal.js.map