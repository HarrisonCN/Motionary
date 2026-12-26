import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { u as isoDay, v as parseDay, x as postmarkText, y as addDays } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function definePostmark(tag = 'usa-postmark') {
    const ctor = defineElement(tag, (Base) => class Postmark extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'town', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return isoDay(this._api?.t() ?? parseDay(this.str('value', '')));
        }
        set value(s) {
            if (this._api)
                this._api.set(parseDay(s, this._api.t()), false);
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
            let t = parseDay(this.str('value', ''));
            let count = 0;
            const root = el('div', 'usa-post usa-postmark');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const card = el('div', 'usa-post-card usa-postmark-card');
            card.setAttribute('role', 'img');
            const stampBox = el('span', 'usa-postmark-stamp');
            const ring = el('span', 'usa-postmark-ring');
            const lines = el('span', 'usa-postmark-lines');
            lines.append(el('span', '', 'A. Reader'), el('br'), el('span', '', '1 Letter Lane'));
            card.append(stampBox, ring, lines);
            const dateRow = el('div', 'usa-postmark-date');
            const wheel = el('span', 'usa-postmark-wheel');
            wheel.tabIndex = disabled ? -1 : 0;
            wheel.setAttribute('role', 'spinbutton');
            wheel.setAttribute('aria-label', `${label} date`);
            if (disabled)
                wheel.setAttribute('aria-disabled', 'true');
            const cancel = el('button', 'usa-post-btn usa-postmark-cancel', 'Cancel');
            cancel.type = 'button';
            cancel.disabled = disabled;
            cancel.setAttribute('aria-label', 'Cancel the stamp with this date');
            dateRow.append(wheel, cancel);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(card, dateRow, read, status);
            this.append(root);
            const ink = fieldFollow(this, (x) => ring.style.setProperty('--o', String(Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000)), 0);
            let inked = '';
            const draw = () => {
                const txt = postmarkText(t);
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
                    tick(this, 4);
                    this.emit('change', { value: isoDay(t) });
                }
            };
            const stamp = () => {
                if (disabled)
                    return;
                count++;
                inked = postmarkText(t);
                ring.replaceChildren(el('span', '', town), el('br'), el('span', '', inked));
                ink.set(0);
                ink.to(1);
                draw();
                tick(this, [8, 30, 8]);
                status.textContent = `Cancelled ${inked}`;
                this.emit('stamp', { value: isoDay(t), text: `${town} ${inked}`, count });
            };
            this._api = { t: () => t, n: () => count, set, stamp };
            draw();
            fieldPress(this, '.usa-post-btn');
            this.listen(wheel, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 7 : e.key === 'PageDown' ? -7 : 0;
                if (!d)
                    return;
                e.preventDefault();
                set(addDays(t, d), true);
            });
            this.listen(cancel, 'click', stamp);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePostmark };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/postmark.js.map