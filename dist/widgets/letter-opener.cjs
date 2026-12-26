'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineLetterOpener(tag = 'usa-letter-opener') {
    const ctor = base.defineElement(tag, (Base) => class LetterOpener extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fieldKit18.fclamp(this.num('value', 0), 0, 100);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get open() {
            return this._api?.open() ?? false;
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Letter opener');
            let v = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, 100));
            let open = postKit18$1.isSlit(v / 100);
            const root = fieldKit18.el('div', 'usa-post usa-letter-opener');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const env = fieldKit18.el('div', 'usa-letter-opener-env');
            const letter = fieldKit18.el('span', 'usa-letter-opener-letter');
            const slit = fieldKit18.el('span', 'usa-letter-opener-slit');
            const blade = fieldKit18.el('span', 'usa-letter-opener-blade');
            blade.tabIndex = disabled ? -1 : 0;
            if (disabled)
                blade.setAttribute('aria-disabled', 'true');
            letter.setAttribute('aria-hidden', 'true');
            slit.setAttribute('aria-hidden', 'true');
            env.append(letter, slit, blade);
            const row = fieldKit18.el('div', 'usa-post-row');
            const resetBtn = fieldKit18.el('button', 'usa-post-btn usa-letter-opener-reset', 'New letter');
            resetBtn.type = 'button';
            resetBtn.disabled = disabled;
            row.append(resetBtn);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(env, row, read, status);
            this.append(root);
            const rise = fieldKit18.fieldFollow(this, (x) => letter.style.setProperty('--y', `${Math.round((80 - 66 * x) * 10) / 10}px`), open ? 1 : 0);
            const draw = () => {
                env.style.setProperty('--p', String(v / 100));
                fieldKit18.ariaSlider(blade, label, v, 0, 100, open ? 'Slit open' : `${v}% along`);
                read.textContent = open ? 'Opened' : v ? `${v}% slit` : 'Sealed envelope';
                resetBtn.disabled = disabled || (!v && !open);
                root.toggleAttribute('data-open', open);
            };
            const set = (n, why) => {
                if ((disabled || open) && why)
                    return;
                // the blade only cuts forwards: going back leaves the slit as it is
                const nv = why ? Math.max(v, Math.round(fieldKit18.fclamp(n, 0, 100))) : Math.round(fieldKit18.fclamp(n, 0, 100));
                if (nv === v)
                    return;
                v = nv;
                draw();
                if (why)
                    this.emit('input', { value: v });
                if (!open && postKit18$1.isSlit(v / 100)) {
                    open = true;
                    rise.to(1);
                    draw();
                    microKit16.tick(this, [8, 30, 12]);
                    status.textContent = 'Envelope open';
                    this.emit('open', {});
                }
            };
            const reset = () => {
                if (disabled)
                    return;
                v = 0;
                open = false;
                rise.set(0);
                draw();
                status.textContent = 'New letter';
                this.emit('reset', {});
            };
            this._api = { v: () => v, set, open: () => open, reset };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            fieldKit18.fieldDrag(this, env, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 8) / Math.max(1, r.width - 16)) * 100, true);
            }, () => !disabled && !open);
            this.listen(blade, 'keydown', (e) => {
                if (disabled || open)
                    return;
                const n = fieldKit18.sliderKey(v, e.key, 0, 100, 5, 25);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, true);
            });
            this.listen(resetBtn, 'click', () => {
                reset();
                blade.focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLetterOpener = defineLetterOpener;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/letter-opener.cjs.map