import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { i as isSlit } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineLetterOpener(tag = 'usa-letter-opener') {
    const ctor = defineElement(tag, (Base) => class LetterOpener extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(this.num('value', 0), 0, 100);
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
            let v = Math.round(fclamp(this.num('value', 0), 0, 100));
            let open = isSlit(v / 100);
            const root = el('div', 'usa-post usa-letter-opener');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const env = el('div', 'usa-letter-opener-env');
            const letter = el('span', 'usa-letter-opener-letter');
            const slit = el('span', 'usa-letter-opener-slit');
            const blade = el('span', 'usa-letter-opener-blade');
            blade.tabIndex = disabled ? -1 : 0;
            if (disabled)
                blade.setAttribute('aria-disabled', 'true');
            letter.setAttribute('aria-hidden', 'true');
            slit.setAttribute('aria-hidden', 'true');
            env.append(letter, slit, blade);
            const row = el('div', 'usa-post-row');
            const resetBtn = el('button', 'usa-post-btn usa-letter-opener-reset', 'New letter');
            resetBtn.type = 'button';
            resetBtn.disabled = disabled;
            row.append(resetBtn);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(env, row, read, status);
            this.append(root);
            const rise = fieldFollow(this, (x) => letter.style.setProperty('--y', `${Math.round((80 - 66 * x) * 10) / 10}px`), open ? 1 : 0);
            const draw = () => {
                env.style.setProperty('--p', String(v / 100));
                ariaSlider(blade, label, v, 0, 100, open ? 'Slit open' : `${v}% along`);
                read.textContent = open ? 'Opened' : v ? `${v}% slit` : 'Sealed envelope';
                resetBtn.disabled = disabled || (!v && !open);
                root.toggleAttribute('data-open', open);
            };
            const set = (n, why) => {
                if ((disabled || open) && why)
                    return;
                // the blade only cuts forwards: going back leaves the slit as it is
                const nv = why ? Math.max(v, Math.round(fclamp(n, 0, 100))) : Math.round(fclamp(n, 0, 100));
                if (nv === v)
                    return;
                v = nv;
                draw();
                if (why)
                    this.emit('input', { value: v });
                if (!open && isSlit(v / 100)) {
                    open = true;
                    rise.to(1);
                    draw();
                    tick(this, [8, 30, 12]);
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
            fieldPress(this, '.usa-post-btn');
            fieldDrag(this, env, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 8) / Math.max(1, r.width - 16)) * 100, true);
            }, () => !disabled && !open);
            this.listen(blade, 'keydown', (e) => {
                if (disabled || open)
                    return;
                const n = sliderKey(v, e.key, 0, 100, 5, 25);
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
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineLetterOpener };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/letter-opener.js.map