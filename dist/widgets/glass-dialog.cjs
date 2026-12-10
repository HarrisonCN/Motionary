'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassDialog(tag = 'usa-glass-dialog') {
    const ctor = base.defineElement(tag, (Base) => class GlassDialog extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['label', 'description', 'icon', 'heading', 'text', 'variant', 'shortcut', 'close', 'width', 'size', 'material', 'tempo'];
        }
        show() {
            this._api?.show();
        }
        hide(value) {
            this._api?.hide(value);
        }
        mount() {
            const id = moments.uniqueId('usa-lg-dlg');
            const variant = glass33.oneOf(this.getAttribute('variant'), ['default', 'alert', 'inline'], 'default');
            const label = this.str('label', 'Open');
            const kids = glass33.keepChildren(this);
            const root = moments.make('div', 'usa-lg usa-lg-dialog-root');
            const trigger = moments.make('button', variant === 'inline' ? 'usa-lg-glass usa-lg-inline-card' : 'usa-lg-glass usa-lg-btn');
            trigger.type = 'button';
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            trigger.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            const face = moments.make('span', 'usa-lg-face');
            const ic = glass33.glassIcon(this.getAttribute('icon'), variant === 'inline' ? 22 : 18);
            if (ic && variant === 'inline')
                face.appendChild(moments.make('span', 'usa-lg-inline-icon')).append(ic);
            else if (ic)
                face.append(ic);
            if (variant === 'inline') {
                const t = moments.make('span', 'usa-lg-inline-text');
                t.append(moments.make('span', 'usa-lg-inline-title', label));
                const d = this.getAttribute('description');
                if (d)
                    t.append(moments.make('span', 'usa-lg-inline-desc', d));
                face.append(t);
            }
            else
                face.append(glass33.labelSlot(label));
            const sc = this.getAttribute('shortcut');
            if (sc) {
                const k = moments.make('kbd', 'usa-lg-kbd', glass33.shortcutLabel(sc, glass33.isMac()));
                face.append(k);
                trigger.setAttribute('aria-keyshortcuts', sc.replace(/Mod/g, glass33.isMac() ? 'Meta' : 'Control'));
            }
            trigger.append(face);
            const dlg = moments.make('dialog', 'usa-lg-glass usa-lg-panel usa-lg-dialog');
            dlg.dataset.variant = variant;
            dlg.style.setProperty('--lg-w', this.str('width', variant === 'alert' ? '22rem' : '28rem'));
            if (variant === 'alert')
                dlg.setAttribute('role', 'alertdialog');
            const head = moments.make('div', 'usa-lg-dialog-head');
            const h = moments.make('h2', 'usa-lg-dialog-title', this.str('heading', label));
            h.id = `${id}-h`;
            dlg.setAttribute('aria-labelledby', h.id);
            head.append(h);
            if (this.getAttribute('close') !== 'none' && variant !== 'alert') {
                const x = moments.make('button', 'usa-lg-pop-x');
                x.type = 'button';
                x.dataset.close = '';
                x.setAttribute('aria-label', 'Close');
                x.append(glass33.glassIcon('x', 14));
                head.append(x);
            }
            dlg.append(head);
            const text = this.getAttribute('text');
            if (text) {
                const p = moments.make('p', 'usa-lg-dialog-text', text);
                p.id = `${id}-d`;
                dlg.setAttribute('aria-describedby', p.id);
                dlg.append(p);
            }
            const body = moments.make('div', 'usa-lg-dialog-body');
            body.append(...kids);
            dlg.append(body);
            root.append(trigger, dlg);
            this.append(root);
            const glasses = [glass33.glassify(trigger, { strength: 14 }), glass33.glassify(dlg, { strength: 24, dispersion: 0.1 })];
            let open = false;
            let anim = null;
            const fromRect = () => {
                const a = trigger.getBoundingClientRect();
                const d = dlg.getBoundingClientRect();
                if (!d.width || !a.width)
                    return 'scale(.9)';
                const sx = a.width / d.width;
                const sy = a.height / d.height;
                const dx = a.left + a.width / 2 - (d.left + d.width / 2);
                const dy = a.top + a.height / 2 - (d.top + d.height / 2);
                return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
            };
            const show = () => {
                if (open)
                    return;
                open = true;
                trigger.setAttribute('aria-expanded', 'true');
                if (typeof dlg.showModal === 'function') {
                    try {
                        dlg.showModal();
                    }
                    catch {
                        dlg.setAttribute('open', '');
                    }
                }
                else
                    dlg.setAttribute('open', '');
                root.dataset.open = '';
                glasses[1].refresh();
                microKit16.tick(this, 8);
                const [d] = glass33.durations(glass33.tempoOf(this), [520, 150]);
                anim?.cancel();
                if (d && !this.reduced && typeof dlg.animate === 'function') {
                    anim = dlg.animate([{ transform: fromRect(), opacity: 0.4, borderRadius: '999px' }, { transform: 'none', opacity: 1 }], { duration: d, easing: glass33.SPRING_OUT });
                }
                const first = variant === 'alert' ? body.querySelector('[data-close]') : body.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
                (first || dlg).focus({ preventScroll: true });
                this.emit('open');
            };
            const finish = (value) => {
                anim = null;
                if (typeof dlg.close === 'function' && dlg.open)
                    dlg.close();
                dlg.removeAttribute('open');
                delete root.dataset.open;
                trigger.setAttribute('aria-expanded', 'false');
                trigger.focus({ preventScroll: true });
                this.emit('close', { value });
            };
            const hide = (value = '') => {
                if (!open)
                    return;
                open = false;
                const [, d] = glass33.durations(glass33.tempoOf(this), [520, 150]);
                anim?.cancel();
                if (d && !this.reduced && typeof dlg.animate === 'function') {
                    anim = dlg.animate([{ transform: 'none', opacity: 1 }, { transform: fromRect(), opacity: 0 }], { duration: d, easing: glass33.SOFT_IN, fill: 'forwards' });
                    const mine = anim;
                    mine.onfinish = () => {
                        mine.cancel();
                        finish(value);
                    };
                }
                else
                    finish(value);
            };
            this._api = { show, hide };
            dlg.tabIndex = -1;
            this.listen(trigger, 'click', show);
            this.listen(dlg, 'cancel', (e) => {
                e.preventDefault();
                hide('');
            });
            this.listen(dlg, 'click', (e) => {
                const c = e.target.closest('[data-close]');
                if (c && dlg.contains(c)) {
                    hide(c.getAttribute('value') || (c.classList.contains('usa-lg-pop-x') ? '' : (c.textContent || '').trim()));
                    return;
                }
                // a press on the backdrop (outside the box) closes, except for an alert
                if (e.target === dlg && variant !== 'alert') {
                    const r = dlg.getBoundingClientRect();
                    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
                        hide('');
                }
            });
            if (sc) {
                this.listen(document, 'keydown', (e) => {
                    if (glass33.matchesShortcut(e, sc, glass33.isMac())) {
                        e.preventDefault();
                        if (open)
                            hide('');
                        else
                            show();
                    }
                });
            }
            this.onCleanup(() => {
                anim?.cancel();
                if (dlg.open && typeof dlg.close === 'function')
                    dlg.close();
                glasses.forEach((g) => g.dispose());
                this.append(...kids);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassDialog = defineGlassDialog;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dialog.cjs.map