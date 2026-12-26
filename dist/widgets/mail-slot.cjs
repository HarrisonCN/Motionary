'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');

function defineMailSlot(tag = 'usa-mail-slot') {
    const ctor = base.defineElement(tag, (Base) => class MailSlot extends Base {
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
            const root = fieldKit18.el('div', 'usa-post usa-mail-slot');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const door = fieldKit18.el('div', 'usa-mail-slot-door');
            const frame = fieldKit18.el('button', 'usa-mail-slot-frame');
            frame.type = 'button';
            frame.disabled = disabled;
            const flap = fieldKit18.el('span', 'usa-mail-slot-flap', 'LETTERS');
            flap.setAttribute('aria-hidden', 'true');
            frame.append(flap);
            door.append(frame);
            const count = fieldKit18.el('span', 'usa-mail-slot-count');
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(door, count, read, status);
            this.append(root);
            const swing = fieldKit18.fieldFollow(this, (x) => flap.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), 0);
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
                microKit16.tick(this, [6, 20, 10]);
                status.textContent = `${n} through`;
                this.emit('post', { value: n });
            };
            const set = (k) => {
                n = Math.max(0, Math.round(k));
                draw();
            };
            this._api = { v: () => n, set, post };
            draw();
            fieldKit18.fieldPress(this, '.usa-mail-slot-frame');
            this.listen(frame, 'click', post);
            this.onCleanup(() => {
                clearTimeout(shut);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMailSlot = defineMailSlot;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/mail-slot.cjs.map