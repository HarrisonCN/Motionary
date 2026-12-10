'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassPopover(tag = 'usa-glass-popover') {
    const ctor = base.defineElement(tag, (Base) => class GlassPopover extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'heading', 'from', 'close', 'width', 'size', 'material', 'tempo'];
        }
        show() {
            this._api?.show();
        }
        hide() {
            this._api?.hide();
        }
        mount() {
            const id = moments.uniqueId('usa-lg-pop');
            const label = this.str('label', 'Open');
            const kids = glass33.keepChildren(this);
            const root = moments.make('div', 'usa-lg usa-lg-popover');
            const btn = moments.make('button', 'usa-lg-glass usa-lg-btn usa-lg-pop-btn');
            btn.type = 'button';
            btn.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            btn.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            btn.setAttribute('aria-haspopup', 'dialog');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', id);
            const face = moments.make('span', 'usa-lg-face');
            const ic = glass33.glassIcon(this.getAttribute('icon'), 18);
            if (ic)
                face.append(ic);
            const word = moments.make('span', 'usa-lg-label');
            word.append(glass33.letters(label));
            face.append(word);
            btn.append(face);
            const panel = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-pop-pane');
            panel.id = id;
            panel.setAttribute('role', 'dialog');
            panel.style.setProperty('--lg-w', this.str('width', '18rem'));
            const heading = this.str('heading', label);
            const h = moments.make('div', 'usa-lg-pop-head');
            const ht = moments.make('span', 'usa-lg-pop-title', heading);
            ht.id = `${id}-h`;
            panel.setAttribute('aria-labelledby', ht.id);
            h.append(ht);
            const closeKind = glass33.oneOf(this.getAttribute('close'), ['quiet', 'solid', 'none'], 'quiet');
            if (closeKind !== 'none') {
                const x = moments.make('button', 'usa-lg-pop-x');
                x.type = 'button';
                x.dataset.close = '';
                x.dataset.kind = closeKind;
                x.setAttribute('aria-label', 'Close');
                x.append(glass33.glassIcon('x', 14));
                h.append(x);
            }
            const body = moments.make('div', 'usa-lg-pop-body');
            body.append(...kids);
            panel.append(h, body);
            root.append(btn, panel);
            this.append(root);
            const glass = glass33.glassify(btn, { strength: 14 });
            const pglass = glass33.glassify(panel, { strength: 20, dispersion: 0.1 });
            let value = '';
            const pop = glass33.createPop({
                trigger: btn,
                panel,
                mode: 'center',
                side: this.getAttribute('from') === 'top' ? 'top' : 'bottom',
                tempo: () => glass33.tempoOf(this),
                onOpen: () => {
                    root.dataset.open = '';
                    pglass.refresh();
                    value = '';
                    const first = body.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
                    (first || panel).focus({ preventScroll: true });
                    this.emit('open');
                },
                onClose: (reason) => {
                    delete root.dataset.open;
                    this.emit('close', { reason, value });
                },
            });
            panel.tabIndex = -1;
            this._api = { show: () => pop.open(), hide: () => pop.close('api', false) };
            this.listen(btn, 'click', () => pop.toggle());
            this.listen(panel, 'click', (e) => {
                const c = e.target.closest('[data-close]');
                if (!c || !panel.contains(c))
                    return;
                value = c.getAttribute('value') || (c.classList.contains('usa-lg-pop-x') ? '' : (c.textContent || '').trim());
                pop.close('close', true);
            });
            this.onCleanup(() => {
                pop.dispose();
                glass.dispose();
                pglass.dispose();
                this.append(...kids);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassPopover = defineGlassPopover;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-popover.cjs.map