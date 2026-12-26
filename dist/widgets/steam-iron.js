import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, y as dotsFor, F as FABRIC_MAX, z as fabricOf, B as canSteam } from '../chunks/sew-kit-18-CZPShGcT.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

const MAX = 230;
function defineSteamIron(tag = 'usa-steam-iron') {
    const ctor = defineElement(tag, (Base) => class SteamIron extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'fabric', 'steam', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
        }
        set value(n) {
            if (this._api)
                this._api.set(n, this._api.s(), false);
            else
                this.setAttribute('value', String(n));
        }
        get steam() {
            return this._api?.s() ?? false;
        }
        set steam(b) {
            if (this._api)
                this._api.set(this._api.v(), !!b, false);
            else
                this.toggleAttribute('steam', !!b);
        }
        get dots() {
            return dotsFor(this.value);
        }
        get safe() {
            return this.value <= (this._api?.max ?? FABRIC_MAX[fabricOf(this.str('fabric', 'cotton'))]);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Steam iron');
            const fabric = fabricOf(this.str('fabric', 'cotton'));
            const max = FABRIC_MAX[fabric];
            let t = Math.round(fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
            let steam = this.flag('steam') && canSteam(t);
            const root = el('div', 'usa-sew usa-steam-iron');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = el('div', 'usa-steam-iron-body');
            body.setAttribute('aria-hidden', 'true');
            const shell = el('span', 'usa-steam-iron-shell');
            const plate = el('span', 'usa-steam-iron-plate');
            body.append(shell, plate);
            const dots = el('span', 'usa-steam-iron-dots');
            dots.setAttribute('aria-hidden', 'true');
            const row = el('div', 'usa-sew-row');
            const dial = el('div', 'usa-sew-spin usa-steam-iron-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            const sw = el('button', 'usa-steam-iron-switch');
            sw.type = 'button';
            sw.setAttribute('role', 'switch');
            sw.disabled = disabled;
            row.append(dial, sw, el('span', 'usa-sew-label', 'Steam'));
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(body, dots, row, read, status);
            this.append(root);
            const heat = fieldFollow(this, (x) => root.style.setProperty('--h', String(Math.round(x * 1000) / 1000)), t / MAX);
            const knob = fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), steam ? 1 : 0);
            let reglow = () => { };
            const words = () => (t === 0 ? 'off' : `${t} °C, ${dotsFor(t)} ${dotsFor(t) === 1 ? 'dot' : 'dots'}`);
            const draw = () => {
                ariaSlider(dial, `${label}: temperature`, t, 0, MAX, words());
                dial.textContent = t ? `${t} °C` : 'Off';
                dots.textContent = '•'.repeat(dotsFor(t));
                sw.setAttribute('aria-checked', String(steam));
                sw.setAttribute('aria-label', `${label}: steam`);
                sw.toggleAttribute('aria-disabled', !canSteam(t) && !disabled);
                if (!canSteam(t) && !disabled)
                    sw.setAttribute('aria-disabled', 'true');
                root.toggleAttribute('data-hot', t > 0);
                root.toggleAttribute('data-unsafe', t > max);
                read.textContent = t === 0 ? `Off · ${fabric} takes up to ${max} °C` : t > max ? `${t} °C · too hot for ${fabric}` : `${t} °C · fine for ${fabric}${steam ? ' · steam' : ''}`;
                reglow();
            };
            const set = (nt, st, why) => {
                if (disabled && why)
                    return;
                const t2 = Math.round(fclamp(nt, 0, MAX) / 10) * 10;
                // steam goes off on its own below two dots
                const s2 = st && canSteam(t2);
                if (t2 === t && s2 === steam)
                    return;
                const tooHot = t2 > max && t <= max;
                t = t2;
                if (s2 !== steam)
                    knob.to(s2 ? 1 : 0);
                steam = s2;
                heat.to(t / MAX);
                draw();
                if (why)
                    tick(this, tooHot ? [10, 30, 10] : 4);
                status.textContent = `${label}: ${words()}${steam ? ', steam on' : ''}${t > max ? `, too hot for ${fabric}` : ''}`;
                this.emit('change', { temp: t, dots: dotsFor(t), steam, safe: t <= max });
            };
            this._api = { v: () => t, s: () => steam, set, max };
            draw();
            fieldPress(this, '.usa-steam-iron-switch');
            reglow = fieldGlow(this, plate, () => t > 0 && !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(t, e.key, 0, MAX, 10, 50);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, steam, true);
            });
            this.listen(sw, 'click', () => {
                if (!canSteam(t))
                    return;
                set(t, !steam, true);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSteamIron };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/steam-iron.js.map