import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { T as TWINE_WRAPS, a as twineWord, d as canTie } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineParcelTwine(tag = 'usa-parcel-twine') {
    const ctor = defineElement(tag, (Base) => class ParcelTwine extends Base {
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
            let wraps = tied ? TWINE_WRAPS : Math.max(0, Math.min(TWINE_WRAPS, Math.round(this.num('wraps', 0))));
            const root = el('div', 'usa-post usa-parcel-twine');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const box = el('div', 'usa-parcel-twine-box');
            box.setAttribute('role', 'img');
            const strings = Array.from({ length: TWINE_WRAPS }, () => {
                const s = el('i');
                box.append(s);
                return s;
            });
            const knot = el('span', 'usa-parcel-twine-knot');
            box.append(knot);
            const row = el('div', 'usa-post-row');
            const wrapBtn = el('button', 'usa-post-btn usa-parcel-twine-wrap', 'Wrap');
            const tieBtn = el('button', 'usa-post-btn usa-parcel-twine-tie', 'Tie');
            const untieBtn = el('button', 'usa-post-btn usa-parcel-twine-untie', 'Untie');
            for (const b of [wrapBtn, tieBtn, untieBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(wrapBtn, tieBtn, untieBtn);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(box, row, read, status);
            this.append(root);
            const pull = fieldFollow(this, (x) => knot.style.setProperty('--s', String(Math.round(Math.max(0, x) * 1000) / 1000)), tied ? 1 : 0);
            const draw = () => {
                strings.forEach((s, i) => s.toggleAttribute('data-on', i < wraps));
                box.setAttribute('aria-label', `${label}: ${twineWord(wraps, tied)}`);
                read.textContent = twineWord(wraps, tied);
                wrapBtn.disabled = disabled || tied || wraps >= TWINE_WRAPS;
                tieBtn.disabled = disabled || tied || !canTie(wraps);
                untieBtn.disabled = disabled || (!tied && !wraps);
                root.toggleAttribute('data-tied', tied);
            };
            const keepFocus = (from, to) => {
                if (document.activeElement === from && from.disabled)
                    to.focus();
            };
            const wrap = () => {
                if (disabled || tied || wraps >= TWINE_WRAPS)
                    return false;
                wraps++;
                draw();
                keepFocus(wrapBtn, tieBtn);
                tick(this, 4);
                status.textContent = twineWord(wraps, tied);
                this.emit('wrap', { wraps });
                return true;
            };
            const tie = () => {
                if (disabled || tied || !canTie(wraps))
                    return false;
                tied = true;
                pull.to(1);
                draw();
                keepFocus(tieBtn, untieBtn);
                tick(this, [10, 30, 16]);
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
            fieldPress(this, '.usa-post-btn');
            this.listen(wrapBtn, 'click', () => wrap());
            this.listen(tieBtn, 'click', () => tie());
            this.listen(untieBtn, 'click', untie);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineParcelTwine };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/parcel-twine.js.map