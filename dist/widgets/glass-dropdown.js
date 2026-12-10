import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make, u as uniqueId } from '../chunks/moments-D6R8lJM9.js';
import { k as css, t as tuck, o as oneOf, q as glassIcon, y as labelSlot, n as keptElements, g as glassify, D as numIn } from '../chunks/glass-33-DDpMW5gB.js';
import { f as fillMenu, m as menuController } from '../chunks/glass-menu-Bz9oJTqi.js';

function defineGlassDropdown(tag = 'usa-glass-dropdown') {
    const ctor = defineElement(tag, (Base) => class GlassDropdown extends Base {
        constructor() {
            super(...arguments);
            this._ctl = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'over', 'from', 'offset', 'size', 'material', 'tempo'];
        }
        close() {
            this._ctl?.close();
        }
        mount() {
            this.onCleanup(tuck(this));
            const id = uniqueId('usa-lg-dd');
            const label = this.str('label', 'Options');
            const root = make('div', 'usa-lg usa-lg-menu-root');
            const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-menu-btn');
            btn.type = 'button';
            btn.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            btn.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            btn.setAttribute('aria-haspopup', 'menu');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', id);
            const face = make('span', 'usa-lg-face');
            const ic = glassIcon(this.getAttribute('icon'), 18);
            if (ic)
                face.append(ic);
            face.append(labelSlot(label));
            const chev = glassIcon('chevron', 14);
            if (chev)
                face.appendChild(make('span', 'usa-lg-select-chev')).append(chev);
            btn.append(face);
            const panel = make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
            panel.id = id;
            panel.setAttribute('role', 'menu');
            panel.setAttribute('aria-label', label);
            const subs = fillMenu(panel, keptElements(this), id);
            root.append(btn, panel);
            this.append(root);
            const glass = glassify(btn, { strength: 14 });
            const over = oneOf(this.getAttribute('over'), ['center', 'edge'], 'center');
            const from = oneOf(this.getAttribute('from'), ['bottom', 'top'], 'bottom');
            const ctl = menuController(this, root, panel, subs, {
                mode: over,
                side: from === 'top' ? 'top' : 'bottom',
                align: 'center',
                gap: numIn(this.getAttribute('offset'), 0, 64, 12),
            });
            this._ctl = ctl;
            this.listen(btn, 'click', () => ctl.openFrom(btn));
            this.listen(btn, 'keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (!ctl.isOpen())
                        ctl.openFrom(btn);
                }
            });
            this.onCleanup(() => {
                ctl.dispose();
                glass.dispose();
                root.remove();
                this._ctl = null;
            });
        }
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassDropdown };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dropdown.js.map