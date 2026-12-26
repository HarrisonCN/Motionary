'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineParcelTwine(tag = 'usa-parcel-twine') {
    const ctor = base.defineElement(tag, (Base) => class ParcelTwine extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['wraps', 'tied', 'label', 'disabled', 'haptics'];
        }
        get wraps() {
            return this._api?.w() ?? 0;
        }
        get tied() {
            return this._api?.t() ?? this.flag('tied');
        }
        wrap() {
            return this._api?.wrap() ?? false;
        }
        tie() {
            return this._api?.tie() ?? false;
        }
        untie() {
            this._api?.untie();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Parcel');
            let tied = this.flag('tied');
            let wraps = tied ? postKit18$1.TWINE_WRAPS : Math.max(0, Math.min(postKit18$1.TWINE_WRAPS, Math.round(this.num('wraps', 0))));
            const root = fieldKit18.el('div', 'usa-post usa-parcel-twine');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = fieldKit18.el('div', 'usa-parcel-twine-box');
            box.setAttribute('role', 'img');
            const strings = Array.from({ length: postKit18$1.TWINE_WRAPS }, () => {
                const s = fieldKit18.el('i');
                box.append(s);
                return s;
            });
            const knot = fieldKit18.el('span', 'usa-parcel-twine-knot');
            box.append(knot);
            const row = fieldKit18.el('div', 'usa-post-row');
            const wrapBtn = fieldKit18.el('button', 'usa-post-btn usa-parcel-twine-wrap', 'Wrap');
            const tieBtn = fieldKit18.el('button', 'usa-post-btn usa-parcel-twine-tie', 'Tie');
            const untieBtn = fieldKit18.el('button', 'usa-post-btn usa-parcel-twine-untie', 'Untie');
            for (const b of [wrapBtn, tieBtn, untieBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(wrapBtn, tieBtn, untieBtn);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(box, row, read, status);
            this.append(root);
            const pull = fieldKit18.fieldFollow(this, (x) => knot.style.setProperty('--s', String(Math.round(Math.max(0, x) * 1000) / 1000)), tied ? 1 : 0);
            const draw = () => {
                strings.forEach((s, i) => s.toggleAttribute('data-on', i < wraps));
                box.setAttribute('aria-label', `${label}: ${postKit18$1.twineWord(wraps, tied)}`);
                read.textContent = postKit18$1.twineWord(wraps, tied);
                wrapBtn.disabled = disabled || tied || wraps >= postKit18$1.TWINE_WRAPS;
                tieBtn.disabled = disabled || tied || !postKit18$1.canTie(wraps);
                untieBtn.disabled = disabled || (!tied && !wraps);
                root.toggleAttribute('data-tied', tied);
            };
            const keepFocus = (from, to) => {
                if (document.activeElement === from && from.disabled)
                    to.focus();
            };
            const wrap = () => {
                if (disabled || tied || wraps >= postKit18$1.TWINE_WRAPS)
                    return false;
                wraps++;
                draw();
                keepFocus(wrapBtn, tieBtn);
                microKit16.tick(this, 4);
                status.textContent = postKit18$1.twineWord(wraps, tied);
                this.emit('wrap', { wraps });
                return true;
            };
            const tie = () => {
                if (disabled || tied || !postKit18$1.canTie(wraps))
                    return false;
                tied = true;
                pull.to(1);
                draw();
                keepFocus(tieBtn, untieBtn);
                microKit16.tick(this, [10, 30, 16]);
                status.textContent = `${label} tied`;
                this.emit('tie', {});
                return true;
            };
            const untie = () => {
                if (disabled || (!tied && !wraps))
                    return;
                tied = false;
                wraps = 0;
                pull.set(0);
                draw();
                keepFocus(untieBtn, wrapBtn);
                status.textContent = `${label} untied`;
                this.emit('untie', {});
            };
            this._api = { w: () => wraps, t: () => tied, wrap, tie, untie };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            this.listen(wrapBtn, 'click', () => wrap());
            this.listen(tieBtn, 'click', () => tie());
            this.listen(untieBtn, 'click', untie);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineParcelTwine = defineParcelTwine;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/parcel-twine.cjs.map