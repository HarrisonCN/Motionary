import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make, u as uniqueId } from '../chunks/moments-D6R8lJM9.js';
import { k as css, H as keepChildren, o as oneOf, q as glassIcon, U as letters, g as glassify, c as createPop, u as tempoOf } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassPopover(tag = 'usa-glass-popover') {
    const ctor = defineElement(tag, (Base) => class GlassPopover extends Base {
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
            const id = uniqueId('usa-lg-pop');
            const label = this.str('label', 'Open');
            const kids = keepChildren(this);
            const root = make('div', 'usa-lg usa-lg-popover');
            const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-pop-btn');
            btn.type = 'button';
            btn.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            btn.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            btn.setAttribute('aria-haspopup', 'dialog');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', id);
            const face = make('span', 'usa-lg-face');
            const ic = glassIcon(this.getAttribute('icon'), 18);
            if (ic)
                face.append(ic);
            const word = make('span', 'usa-lg-label');
            word.append(letters(label));
            face.append(word);
            btn.append(face);
            const panel = make('div', 'usa-lg-glass usa-lg-panel usa-lg-pop-pane');
            panel.id = id;
            panel.setAttribute('role', 'dialog');
            panel.style.setProperty('--lg-w', this.str('width', '18rem'));
            const heading = this.str('heading', label);
            const h = make('div', 'usa-lg-pop-head');
            const ht = make('span', 'usa-lg-pop-title', heading);
            ht.id = `${id}-h`;
            panel.setAttribute('aria-labelledby', ht.id);
            h.append(ht);
            const closeKind = oneOf(this.getAttribute('close'), ['quiet', 'solid', 'none'], 'quiet');
            if (closeKind !== 'none') {
                const x = make('button', 'usa-lg-pop-x');
                x.type = 'button';
                x.dataset.close = '';
                x.dataset.kind = closeKind;
                x.setAttribute('aria-label', 'Close');
                x.append(glassIcon('x', 14));
                h.append(x);
            }
            const body = make('div', 'usa-lg-pop-body');
            body.append(...kids);
            panel.append(h, body);
            root.append(btn, panel);
            this.append(root);
            const glass = glassify(btn, { strength: 14 });
            const pglass = glassify(panel, { strength: 20, dispersion: 0.1 });
            let value = '';
            const pop = createPop({
                trigger: btn,
                panel,
                mode: 'center',
                side: this.getAttribute('from') === 'top' ? 'top' : 'bottom',
                tempo: () => tempoOf(this),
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
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassPopover };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-popover.js.map