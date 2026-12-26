'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePaperSafe(tag = 'usa-paper-safe') {
    const ctor = base.defineElement(tag, (Base) => class PaperSafe extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'open', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? darkKit18$1.sheetsOf(this.num('value', 25));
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
            let n = darkKit18$1.sheetsOf(this.num('value', 25));
            let open = this.flag('open');
            const root = fieldKit18.el('div', 'usa-dark usa-paper-safe');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = fieldKit18.el('div', 'usa-paper-safe-box');
            const drawer = fieldKit18.el('button', 'usa-paper-safe-drawer');
            drawer.type = 'button';
            drawer.disabled = disabled;
            box.append(drawer);
            const count = fieldKit18.el('span', 'usa-paper-safe-count');
            count.setAttribute('aria-hidden', 'true');
            const row = fieldKit18.el('div', 'usa-dark-row');
            const takeBtn = fieldKit18.el('button', 'usa-dark-btn usa-paper-safe-take', 'Take a sheet');
            takeBtn.type = 'button';
            takeBtn.disabled = disabled;
            row.append(takeBtn);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(box, count, row, read, status);
            this.append(root);
            const slide = fieldKit18.fieldFollow(this, (x) => box.style.setProperty('--o', String(Math.round(x * 1000) / 1000)), open ? 1 : 0);
            const draw = () => {
                drawer.setAttribute('aria-expanded', String(open));
                drawer.setAttribute('aria-label', `${label}: ${open ? 'close the drawer' : 'open the drawer'}, ${darkKit18$1.sheetWord(n)}`);
                drawer.textContent = open ? 'Close' : 'Open';
                box.style.setProperty('--n', String(Math.min(4, Math.ceil(n / 10))));
                count.textContent = String(n);
                const can = open && n > 0;
                takeBtn.toggleAttribute('aria-disabled', !can && !disabled);
                if (!can && !disabled)
                    takeBtn.setAttribute('aria-disabled', 'true');
                read.textContent = n === 0 ? 'Empty' : open ? `Open · ${darkKit18$1.sheetWord(n)}` : `Closed · ${darkKit18$1.sheetWord(n)}`;
                root.toggleAttribute('data-open', open);
            };
            const toggle = () => {
                if (disabled)
                    return;
                open = !open;
                slide.to(open ? 1 : 0);
                draw();
                microKit16.tick(this, 6);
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
                microKit16.tick(this, 6);
                status.textContent = n ? `${darkKit18$1.sheetWord(n)} left` : `${label}: empty`;
                this.emit('take', { left: n });
                if (!n)
                    this.emit('empty', {});
                return true;
            };
            this._api = { v: () => n, o: () => open, toggle, take };
            draw();
            fieldKit18.fieldPress(this, '.usa-paper-safe-drawer, .usa-dark-btn');
            this.listen(drawer, 'click', toggle);
            this.listen(takeBtn, 'click', take);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePaperSafe = definePaperSafe;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/paper-safe.cjs.map