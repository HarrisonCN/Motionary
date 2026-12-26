import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { k as kgText, b as bagFill } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress, x as fieldHold } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineMailBag(tag = 'usa-mail-bag') {
    const ctor = defineElement(tag, (Base) => class MailBag extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'weight', 'max', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 0)));
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        get full() {
            return this._api?.full() ?? false;
        }
        add(n = 1) {
            return this._api?.add(n) ?? 0;
        }
        empty() {
            this._api?.empty();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Mail bag');
            const g = Math.max(1, this.num('weight', 50));
            const maxKg = Math.max(0.1, this.num('max', 5));
            const cap = Math.max(1, Math.floor((maxKg * 1000) / g));
            let n = Math.max(0, Math.min(cap, Math.round(this.num('value', 0))));
            const root = el('div', 'usa-post usa-mail-bag');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const bag = el('div', 'usa-mail-bag-bag');
            bag.setAttribute('role', 'meter');
            bag.setAttribute('aria-label', label);
            bag.setAttribute('aria-valuemin', '0');
            bag.setAttribute('aria-valuemax', String(cap));
            const fill = el('span', 'usa-mail-bag-fill');
            fill.setAttribute('aria-hidden', 'true');
            bag.append(fill);
            const row = el('div', 'usa-post-row');
            const addBtn = el('button', 'usa-post-btn usa-mail-bag-add', 'Add letter');
            const emptyBtn = el('button', 'usa-post-btn usa-mail-bag-empty', 'Empty');
            for (const b of [addBtn, emptyBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            addBtn.setAttribute('aria-label', 'Add a letter, hold for more');
            row.append(addBtn, emptyBtn);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(bag, row, read, status);
            this.append(root);
            const level = fieldFollow(this, (x) => fill.style.setProperty('--f', String(Math.round(Math.max(0, Math.min(1.03, x)) * 1000) / 1000)), bagFill(n, g, maxKg));
            const draw = () => {
                bag.setAttribute('aria-valuenow', String(n));
                bag.setAttribute('aria-valuetext', `${n} letters, ${kgText(n, g)}${n >= cap ? ', full' : ''}`);
                read.textContent = `${n} letters · ${kgText(n, g)}${n >= cap ? ' · Full' : ''}`;
                // full, not disabled: a held Space would otherwise land on Empty when it comes up
                addBtn.toggleAttribute('aria-disabled', !disabled && n >= cap);
                if (!disabled && n >= cap)
                    addBtn.setAttribute('aria-disabled', 'true');
                emptyBtn.disabled = disabled || !n;
                root.toggleAttribute('data-full', n >= cap);
            };
            const add = (k) => {
                if (disabled || n >= cap)
                    return 0;
                const was = n;
                n = Math.min(cap, n + Math.max(1, Math.round(k)));
                level.to(bagFill(n, g, maxKg));
                draw();
                tick(this, 3);
                this.emit('change', { value: n, kg: Math.round((n * g) / 100) / 10 });
                if (n >= cap) {
                    tick(this, [10, 40, 10]);
                    status.textContent = `${label} full`;
                    this.emit('full', {});
                }
                return n - was;
            };
            const empty = () => {
                if (disabled || !n)
                    return;
                const was = n;
                n = 0;
                level.to(0);
                draw();
                if (document.activeElement === emptyBtn)
                    addBtn.focus();
                status.textContent = `Emptied ${was} letters`;
                this.emit('empty', { was });
                this.emit('change', { value: 0, kg: 0 });
            };
            const set = (k) => {
                n = Math.max(0, Math.min(cap, Math.round(k)));
                level.to(bagFill(n, g, maxKg));
                draw();
            };
            this._api = { v: () => n, set, add, empty, full: () => n >= cap };
            draw();
            fieldPress(this, '.usa-post-btn');
            fieldHold(this, addBtn, () => add(1), 380, 140);
            this.listen(addBtn, 'pointerup', () => (status.textContent = `${n} letters`));
            this.listen(emptyBtn, 'click', empty);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineMailBag };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/mail-bag.js.map