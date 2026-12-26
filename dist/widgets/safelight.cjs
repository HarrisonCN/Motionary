'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineSafelight(tag = 'usa-safelight') {
    const ctor = base.defineElement(tag, (Base) => class Safelight extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['on', 'filter', 'paper', 'label', 'disabled', 'haptics'];
        }
        get on() {
            return this._api?.on() ?? this.flag('on');
        }
        set on(b) {
            if (this._api)
                this._api.setOn(!!b);
            else
                this.toggleAttribute('on', !!b);
        }
        get filter() {
            return darkKit18$1.SAFE_FILTERS[this._api?.f() ?? darkKit18$1.filterIndex(this.str('filter', 'amber'))].id;
        }
        set filter(id) {
            if (this._api)
                this._api.setF(darkKit18$1.filterIndex(id));
            else
                this.setAttribute('filter', id);
        }
        get safe() {
            return darkKit18$1.isSafe(this._api?.f() ?? darkKit18$1.filterIndex(this.str('filter', 'amber')), darkKit18$1.paperOf(this.str('paper', 'vc')));
        }
        toggle() {
            if (this._api)
                this._api.setOn(!this._api.on());
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Safelight');
            const paper = darkKit18$1.paperOf(this.str('paper', 'vc'));
            let on = this.flag('on');
            let f = darkKit18$1.filterIndex(this.str('filter', 'amber'));
            const root = fieldKit18.el('div', 'usa-dark usa-safelight');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const housing = fieldKit18.el('div', 'usa-safelight-housing');
            housing.setAttribute('aria-hidden', 'true');
            const lamp = fieldKit18.el('span', 'usa-safelight-lamp');
            housing.append(lamp);
            const row = fieldKit18.el('div', 'usa-dark-row');
            const sw = fieldKit18.el('button', 'usa-safelight-switch');
            sw.type = 'button';
            sw.setAttribute('role', 'switch');
            sw.disabled = disabled;
            const group = fieldKit18.el('div', 'usa-safelight-filters');
            group.setAttribute('role', 'radiogroup');
            group.setAttribute('aria-label', `${label} filter`);
            const radios = darkKit18$1.SAFE_FILTERS.map((x) => {
                const b = fieldKit18.el('button', 'usa-safelight-filter', x.name);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.disabled = disabled;
                group.append(b);
                return b;
            });
            row.append(sw, group);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(housing, row, read, status);
            this.append(root);
            const knob = fieldKit18.fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), on ? 1 : 0);
            let reglow = () => { };
            const draw = () => {
                const safe = darkKit18$1.isSafe(f, paper);
                sw.setAttribute('aria-checked', String(on));
                sw.setAttribute('aria-label', label);
                radios.forEach((b, i) => {
                    b.setAttribute('aria-checked', String(i === f));
                    b.tabIndex = i === f && !disabled ? 0 : -1;
                });
                root.toggleAttribute('data-on', on);
                root.dataset.filter = darkKit18$1.SAFE_FILTERS[f].id;
                root.toggleAttribute('data-unsafe', on && !safe);
                const what = `${darkKit18$1.SAFE_FILTERS[f].name}, ${safe ? 'safe' : 'not safe'} for ${darkKit18$1.PAPER_WORDS[paper]}`;
                read.textContent = on ? `On · ${what}` : `Off · ${darkKit18$1.SAFE_FILTERS[f].name} filter`;
                reglow();
            };
            const changed = () => {
                draw();
                const safe = darkKit18$1.isSafe(f, paper);
                status.textContent = on ? `${label} on, ${darkKit18$1.SAFE_FILTERS[f].name}${safe ? '' : `, not safe for ${darkKit18$1.PAPER_WORDS[paper]}`}` : `${label} off`;
                this.emit('change', { on, filter: darkKit18$1.SAFE_FILTERS[f].id, safe });
            };
            const setOn = (b) => {
                if (disabled || b === on)
                    return;
                on = b;
                knob.to(on ? 1 : 0);
                microKit16.tick(this, 8);
                changed();
            };
            const setF = (i) => {
                if (disabled || i === f || !darkKit18$1.SAFE_FILTERS[i])
                    return;
                f = i;
                changed();
            };
            this._api = { on: () => on, f: () => f, setOn, setF };
            draw();
            fieldKit18.fieldPress(this, '.usa-safelight-switch, .usa-safelight-filter');
            reglow = fieldKit18.fieldGlow(this, lamp, () => on && !disabled);
            this.listen(sw, 'click', () => setOn(!on));
            radios.forEach((b, i) => {
                this.listen(b, 'click', () => setF(i));
                this.listen(b, 'keydown', (e) => {
                    const n = darkKit18$1.radioKey(i, e.key, radios.length);
                    if (n === null || disabled)
                        return;
                    e.preventDefault();
                    setF(n);
                    radios[n].focus();
                });
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSafelight = defineSafelight;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/safelight.cjs.map