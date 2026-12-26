import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { S as SAFE_FILTERS, y as filterIndex, z as isSafe, A as paperOf, r as radioKey, P as PAPER_WORDS } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineSafelight(tag = 'usa-safelight') {
    const ctor = defineElement(tag, (Base) => class Safelight extends Base {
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
            return SAFE_FILTERS[this._api?.f() ?? filterIndex(this.str('filter', 'amber'))].id;
        }
        set filter(id) {
            if (this._api)
                this._api.setF(filterIndex(id));
            else
                this.setAttribute('filter', id);
        }
        get safe() {
            return isSafe(this._api?.f() ?? filterIndex(this.str('filter', 'amber')), paperOf(this.str('paper', 'vc')));
        }
        toggle() {
            if (this._api)
                this._api.setOn(!this._api.on());
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Safelight');
            const paper = paperOf(this.str('paper', 'vc'));
            let on = this.flag('on');
            let f = filterIndex(this.str('filter', 'amber'));
            const root = el('div', 'usa-dark usa-safelight');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const housing = el('div', 'usa-safelight-housing');
            housing.setAttribute('aria-hidden', 'true');
            const lamp = el('span', 'usa-safelight-lamp');
            housing.append(lamp);
            const row = el('div', 'usa-dark-row');
            const sw = el('button', 'usa-safelight-switch');
            sw.type = 'button';
            sw.setAttribute('role', 'switch');
            sw.disabled = disabled;
            const group = el('div', 'usa-safelight-filters');
            group.setAttribute('role', 'radiogroup');
            group.setAttribute('aria-label', `${label} filter`);
            const radios = SAFE_FILTERS.map((x) => {
                const b = el('button', 'usa-safelight-filter', x.name);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.disabled = disabled;
                group.append(b);
                return b;
            });
            row.append(sw, group);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(housing, row, read, status);
            this.append(root);
            const knob = fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), on ? 1 : 0);
            let reglow = () => { };
            const draw = () => {
                const safe = isSafe(f, paper);
                sw.setAttribute('aria-checked', String(on));
                sw.setAttribute('aria-label', label);
                radios.forEach((b, i) => {
                    b.setAttribute('aria-checked', String(i === f));
                    b.tabIndex = i === f && !disabled ? 0 : -1;
                });
                root.toggleAttribute('data-on', on);
                root.dataset.filter = SAFE_FILTERS[f].id;
                root.toggleAttribute('data-unsafe', on && !safe);
                const what = `${SAFE_FILTERS[f].name}, ${safe ? 'safe' : 'not safe'} for ${PAPER_WORDS[paper]}`;
                read.textContent = on ? `On · ${what}` : `Off · ${SAFE_FILTERS[f].name} filter`;
                reglow();
            };
            const changed = () => {
                draw();
                const safe = isSafe(f, paper);
                status.textContent = on ? `${label} on, ${SAFE_FILTERS[f].name}${safe ? '' : `, not safe for ${PAPER_WORDS[paper]}`}` : `${label} off`;
                this.emit('change', { on, filter: SAFE_FILTERS[f].id, safe });
            };
            const setOn = (b) => {
                if (disabled || b === on)
                    return;
                on = b;
                knob.to(on ? 1 : 0);
                tick(this, 8);
                changed();
            };
            const setF = (i) => {
                if (disabled || i === f || !SAFE_FILTERS[i])
                    return;
                f = i;
                changed();
            };
            this._api = { on: () => on, f: () => f, setOn, setF };
            draw();
            fieldPress(this, '.usa-safelight-switch, .usa-safelight-filter');
            reglow = fieldGlow(this, lamp, () => on && !disabled);
            this.listen(sw, 'click', () => setOn(!on));
            radios.forEach((b, i) => {
                this.listen(b, 'click', () => setF(i));
                this.listen(b, 'keydown', (e) => {
                    const n = radioKey(i, e.key, radios.length);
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSafelight };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/safelight.js.map