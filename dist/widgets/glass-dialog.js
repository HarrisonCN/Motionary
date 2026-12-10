import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make, u as uniqueId } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, o as oneOf, H as keepChildren, q as glassIcon, y as labelSlot, O as shortcutLabel, P as isMac, g as glassify, Q as matchesShortcut, R as durations, u as tempoOf, v as SPRING_OUT, T as SOFT_IN } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassDialog(tag = 'usa-glass-dialog') {
    const ctor = defineElement(tag, (Base) => class GlassDialog extends Base {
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
            const id = uniqueId('usa-lg-dlg');
            const variant = oneOf(this.getAttribute('variant'), ['default', 'alert', 'inline'], 'default');
            const label = this.str('label', 'Open');
            const kids = keepChildren(this);
            const root = make('div', 'usa-lg usa-lg-dialog-root');
            const trigger = make('button', variant === 'inline' ? 'usa-lg-glass usa-lg-inline-card' : 'usa-lg-glass usa-lg-btn');
            trigger.type = 'button';
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            trigger.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            const face = make('span', 'usa-lg-face');
            const ic = glassIcon(this.getAttribute('icon'), variant === 'inline' ? 22 : 18);
            if (ic && variant === 'inline')
                face.appendChild(make('span', 'usa-lg-inline-icon')).append(ic);
            else if (ic)
                face.append(ic);
            if (variant === 'inline') {
                const t = make('span', 'usa-lg-inline-text');
                t.append(make('span', 'usa-lg-inline-title', label));
                const d = this.getAttribute('description');
                if (d)
                    t.append(make('span', 'usa-lg-inline-desc', d));
                face.append(t);
            }
            else
                face.append(labelSlot(label));
            const sc = this.getAttribute('shortcut');
            if (sc) {
                const k = make('kbd', 'usa-lg-kbd', shortcutLabel(sc, isMac()));
                face.append(k);
                trigger.setAttribute('aria-keyshortcuts', sc.replace(/Mod/g, isMac() ? 'Meta' : 'Control'));
            }
            trigger.append(face);
            const dlg = make('dialog', 'usa-lg-glass usa-lg-panel usa-lg-dialog');
            dlg.dataset.variant = variant;
            dlg.style.setProperty('--lg-w', this.str('width', variant === 'alert' ? '22rem' : '28rem'));
            if (variant === 'alert')
                dlg.setAttribute('role', 'alertdialog');
            const head = make('div', 'usa-lg-dialog-head');
            const h = make('h2', 'usa-lg-dialog-title', this.str('heading', label));
            h.id = `${id}-h`;
            dlg.setAttribute('aria-labelledby', h.id);
            head.append(h);
            if (this.getAttribute('close') !== 'none' && variant !== 'alert') {
                const x = make('button', 'usa-lg-pop-x');
                x.type = 'button';
                x.dataset.close = '';
                x.setAttribute('aria-label', 'Close');
                x.append(glassIcon('x', 14));
                head.append(x);
            }
            dlg.append(head);
            const text = this.getAttribute('text');
            if (text) {
                const p = make('p', 'usa-lg-dialog-text', text);
                p.id = `${id}-d`;
                dlg.setAttribute('aria-describedby', p.id);
                dlg.append(p);
            }
            const body = make('div', 'usa-lg-dialog-body');
            body.append(...kids);
            dlg.append(body);
            root.append(trigger, dlg);
            this.append(root);
            const glasses = [glassify(trigger, { strength: 14 }), glassify(dlg, { strength: 24, dispersion: 0.1 })];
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
                tick(this, 8);
                const [d] = durations(tempoOf(this), [520, 150]);
                anim?.cancel();
                if (d && !this.reduced && typeof dlg.animate === 'function') {
                    anim = dlg.animate([{ transform: fromRect(), opacity: 0.4, borderRadius: '999px' }, { transform: 'none', opacity: 1 }], { duration: d, easing: SPRING_OUT });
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
                const [, d] = durations(tempoOf(this), [520, 150]);
                anim?.cancel();
                if (d && !this.reduced && typeof dlg.animate === 'function') {
                    anim = dlg.animate([{ transform: 'none', opacity: 1 }, { transform: fromRect(), opacity: 0 }], { duration: d, easing: SOFT_IN, fill: 'forwards' });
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
                    if (matchesShortcut(e, sc, isMac())) {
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
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassDialog };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-dialog.js.map