import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { n as sheetsOf, q as sheetWord } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function definePaperSafe(tag = 'usa-paper-safe') {
    const ctor = defineElement(tag, (Base) => class PaperSafe extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'open', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? sheetsOf(this.num('value', 25));
        }
        get open() {
            return this._api?.o() ?? this.flag('open');
        }
        toggle() {
            this._api?.toggle();
        }
        take() {
            return this._api?.take() ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Paper safe');
            let n = sheetsOf(this.num('value', 25));
            let open = this.flag('open');
            const root = el('div', 'usa-dark usa-paper-safe');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = el('div', 'usa-paper-safe-box');
            const drawer = el('button', 'usa-paper-safe-drawer');
            drawer.type = 'button';
            drawer.disabled = disabled;
            box.append(drawer);
            const count = el('span', 'usa-paper-safe-count');
            count.setAttribute('aria-hidden', 'true');
            const row = el('div', 'usa-dark-row');
            const takeBtn = el('button', 'usa-dark-btn usa-paper-safe-take', 'Take a sheet');
            takeBtn.type = 'button';
            takeBtn.disabled = disabled;
            row.append(takeBtn);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(box, count, row, read, status);
            this.append(root);
            const slide = fieldFollow(this, (x) => box.style.setProperty('--o', String(Math.round(x * 1000) / 1000)), open ? 1 : 0);
            const draw = () => {
                drawer.setAttribute('aria-expanded', String(open));
                drawer.setAttribute('aria-label', `${label}: ${open ? 'close the drawer' : 'open the drawer'}, ${sheetWord(n)}`);
                drawer.textContent = open ? 'Close' : 'Open';
                box.style.setProperty('--n', String(Math.min(4, Math.ceil(n / 10))));
                count.textContent = String(n);
                const can = open && n > 0;
                takeBtn.toggleAttribute('aria-disabled', !can && !disabled);
                if (!can && !disabled)
                    takeBtn.setAttribute('aria-disabled', 'true');
                read.textContent = n === 0 ? 'Empty' : open ? `Open · ${sheetWord(n)}` : `Closed · ${sheetWord(n)}`;
                root.toggleAttribute('data-open', open);
            };
            const toggle = () => {
                if (disabled)
                    return;
                open = !open;
                slide.to(open ? 1 : 0);
                draw();
                tick(this, 6);
                status.textContent = `${label} ${open ? 'open' : 'closed'}`;
                if (open)
                    this.emit('open', {});
                else
                    this.emit('close', {});
            };
            const take = () => {
                if (disabled || !open || n <= 0)
                    return false;
                n--;
                draw();
                tick(this, 6);
                status.textContent = n ? `${sheetWord(n)} left` : `${label}: empty`;
                this.emit('take', { left: n });
                if (!n)
                    this.emit('empty', {});
                return true;
            };
            this._api = { v: () => n, o: () => open, toggle, take };
            draw();
            fieldPress(this, '.usa-paper-safe-drawer, .usa-dark-btn');
            this.listen(drawer, 'click', toggle);
            this.listen(takeBtn, 'click', take);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePaperSafe };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/paper-safe.js.map