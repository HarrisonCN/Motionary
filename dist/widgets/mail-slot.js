import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';

function defineMailSlot(tag = 'usa-mail-slot') {
    const ctor = defineElement(tag, (Base) => class MailSlot extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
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
        post() {
            this._api?.post();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Letterbox');
            let n = Math.max(0, Math.round(this.num('value', 0)));
            let shut = 0;
            const root = el('div', 'usa-post usa-mail-slot');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const door = el('div', 'usa-mail-slot-door');
            const frame = el('button', 'usa-mail-slot-frame');
            frame.type = 'button';
            frame.disabled = disabled;
            const flap = el('span', 'usa-mail-slot-flap', 'LETTERS');
            flap.setAttribute('aria-hidden', 'true');
            frame.append(flap);
            door.append(frame);
            const count = el('span', 'usa-mail-slot-count');
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(door, count, read, status);
            this.append(root);
            const swing = fieldFollow(this, (x) => flap.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), 0);
            const draw = () => {
                frame.setAttribute('aria-label', `${label}: post a letter, ${n} through`);
                count.textContent = String(n);
                read.textContent = n === 1 ? 'letter through' : 'letters through';
            };
            const post = () => {
                if (disabled)
                    return;
                n++;
                draw();
                clearTimeout(shut);
                if (!this.reduced) {
                    // the flap swings in as the letter goes through, then falls back shut
                    swing.to(-62);
                    shut = window.setTimeout(() => swing.to(0), 260);
                }
                tick(this, [6, 20, 10]);
                status.textContent = `${n} through`;
                this.emit('post', { value: n });
            };
            const set = (k) => {
                n = Math.max(0, Math.round(k));
                draw();
            };
            this._api = { v: () => n, set, post };
            draw();
            fieldPress(this, '.usa-mail-slot-frame');
            this.listen(frame, 'click', post);
            this.onCleanup(() => {
                clearTimeout(shut);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineMailSlot };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/mail-slot.js.map