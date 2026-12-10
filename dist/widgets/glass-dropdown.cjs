'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');
var widgets_glassMenu = require('../chunks/glass-menu-DwUpygxN.cjs');

function defineGlassDropdown(tag = 'usa-glass-dropdown') {
    const ctor = base.defineElement(tag, (Base) => class GlassDropdown extends Base {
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
            this.onCleanup(glass33.tuck(this));
            const id = moments.uniqueId('usa-lg-dd');
            const label = this.str('label', 'Options');
            const root = moments.make('div', 'usa-lg usa-lg-menu-root');
            const btn = moments.make('button', 'usa-lg-glass usa-lg-btn usa-lg-menu-btn');
            btn.type = 'button';
            btn.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            btn.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            btn.setAttribute('aria-haspopup', 'menu');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', id);
            const face = moments.make('span', 'usa-lg-face');
            const ic = glass33.glassIcon(this.getAttribute('icon'), 18);
            if (ic)
                face.append(ic);
            face.append(glass33.labelSlot(label));
            const chev = glass33.glassIcon('chevron', 14);
            if (chev)
                face.appendChild(moments.make('span', 'usa-lg-select-chev')).append(chev);
            btn.append(face);
            const panel = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
            panel.id = id;
            panel.setAttribute('role', 'menu');
            panel.setAttribute('aria-label', label);
            const subs = widgets_glassMenu.fillMenu(panel, glass33.keptElements(this), id);
            root.append(btn, panel);
            this.append(root);
            const glass = glass33.glassify(btn, { strength: 14 });
            const over = glass33.oneOf(this.getAttribute('over'), ['center', 'edge'], 'center');
            const from = glass33.oneOf(this.getAttribute('from'), ['bottom', 'top'], 'bottom');
            const ctl = widgets_glassMenu.menuController(this, root, panel, subs, {
                mode: over,
                side: from === 'top' ? 'top' : 'bottom',
                align: 'center',
                gap: glass33.numIn(this.getAttribute('offset'), 0, 64, 12),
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
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassDropdown = defineGlassDropdown;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dropdown.cjs.map