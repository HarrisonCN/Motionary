'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePostmark(tag = 'usa-postmark') {
    const ctor = base.defineElement(tag, (Base) => class Postmark extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'town', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return postKit18$1.isoDay(this._api?.t() ?? postKit18$1.parseDay(this.str('value', '')));
        }
        set value(s) {
            if (this._api)
                this._api.set(postKit18$1.parseDay(s, this._api.t()), false);
            else
                this.setAttribute('value', String(s));
        }
        get count() {
            return this._api?.n() ?? 0;
        }
        stamp() {
            this._api?.stamp();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Postmark');
            const town = this.str('town', 'MOTIONARY').toUpperCase().slice(0, 16);
            let t = postKit18$1.parseDay(this.str('value', ''));
            let count = 0;
            const root = fieldKit18.el('div', 'usa-post usa-postmark');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const card = fieldKit18.el('div', 'usa-post-card usa-postmark-card');
            card.setAttribute('role', 'img');
            const stampBox = fieldKit18.el('span', 'usa-postmark-stamp');
            const ring = fieldKit18.el('span', 'usa-postmark-ring');
            const lines = fieldKit18.el('span', 'usa-postmark-lines');
            lines.append(fieldKit18.el('span', '', 'A. Reader'), fieldKit18.el('br'), fieldKit18.el('span', '', '1 Letter Lane'));
            card.append(stampBox, ring, lines);
            const dateRow = fieldKit18.el('div', 'usa-postmark-date');
            const wheel = fieldKit18.el('span', 'usa-postmark-wheel');
            wheel.tabIndex = disabled ? -1 : 0;
            wheel.setAttribute('role', 'spinbutton');
            wheel.setAttribute('aria-label', `${label} date`);
            if (disabled)
                wheel.setAttribute('aria-disabled', 'true');
            const cancel = fieldKit18.el('button', 'usa-post-btn usa-postmark-cancel', 'Cancel');
            cancel.type = 'button';
            cancel.disabled = disabled;
            cancel.setAttribute('aria-label', 'Cancel the stamp with this date');
            dateRow.append(wheel, cancel);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(card, dateRow, read, status);
            this.append(root);
            const ink = fieldKit18.fieldFollow(this, (x) => ring.style.setProperty('--o', String(Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000)), 0);
            let inked = '';
            const draw = () => {
                const txt = postKit18$1.postmarkText(t);
                wheel.textContent = txt;
                wheel.setAttribute('aria-valuetext', txt);
                wheel.setAttribute('aria-valuenow', String(Math.round(t / 86400000)));
                card.setAttribute('aria-label', inked ? `Envelope, cancelled ${inked}` : 'Envelope, not yet cancelled');
                read.textContent = count ? `${count} cancelled · last ${inked}` : 'Not cancelled yet';
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                if (n === t)
                    return;
                t = n;
                draw();
                if (why) {
                    microKit16.tick(this, 4);
                    this.emit('change', { value: postKit18$1.isoDay(t) });
                }
            };
            const stamp = () => {
                if (disabled)
                    return;
                count++;
                inked = postKit18$1.postmarkText(t);
                ring.replaceChildren(fieldKit18.el('span', '', town), fieldKit18.el('br'), fieldKit18.el('span', '', inked));
                ink.set(0);
                ink.to(1);
                draw();
                microKit16.tick(this, [8, 30, 8]);
                status.textContent = `Cancelled ${inked}`;
                this.emit('stamp', { value: postKit18$1.isoDay(t), text: `${town} ${inked}`, count });
            };
            this._api = { t: () => t, n: () => count, set, stamp };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            this.listen(wheel, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 7 : e.key === 'PageDown' ? -7 : 0;
                if (!d)
                    return;
                e.preventDefault();
                set(postKit18$1.addDays(t, d), true);
            });
            this.listen(cancel, 'click', stamp);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePostmark = definePostmark;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/postmark.cjs.map