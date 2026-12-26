'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const MAX = 230;
function defineSteamIron(tag = 'usa-steam-iron') {
    const ctor = base.defineElement(tag, (Base) => class SteamIron extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'fabric', 'steam', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(fieldKit18.fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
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
            return sewKit18.dotsFor(this.value);
        }
        get safe() {
            return this.value <= (this._api?.max ?? sewKit18.FABRIC_MAX[sewKit18.fabricOf(this.str('fabric', 'cotton'))]);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Steam iron');
            const fabric = sewKit18.fabricOf(this.str('fabric', 'cotton'));
            const max = sewKit18.FABRIC_MAX[fabric];
            let t = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
            let steam = this.flag('steam') && sewKit18.canSteam(t);
            const root = fieldKit18.el('div', 'usa-sew usa-steam-iron');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = fieldKit18.el('div', 'usa-steam-iron-body');
            body.setAttribute('aria-hidden', 'true');
            const shell = fieldKit18.el('span', 'usa-steam-iron-shell');
            const plate = fieldKit18.el('span', 'usa-steam-iron-plate');
            body.append(shell, plate);
            const dots = fieldKit18.el('span', 'usa-steam-iron-dots');
            dots.setAttribute('aria-hidden', 'true');
            const row = fieldKit18.el('div', 'usa-sew-row');
            const dial = fieldKit18.el('div', 'usa-sew-spin usa-steam-iron-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            const sw = fieldKit18.el('button', 'usa-steam-iron-switch');
            sw.type = 'button';
            sw.setAttribute('role', 'switch');
            sw.disabled = disabled;
            row.append(dial, sw, fieldKit18.el('span', 'usa-sew-label', 'Steam'));
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(body, dots, row, read, status);
            this.append(root);
            const heat = fieldKit18.fieldFollow(this, (x) => root.style.setProperty('--h', String(Math.round(x * 1000) / 1000)), t / MAX);
            const knob = fieldKit18.fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), steam ? 1 : 0);
            let reglow = () => { };
            const words = () => (t === 0 ? 'off' : `${t} °C, ${sewKit18.dotsFor(t)} ${sewKit18.dotsFor(t) === 1 ? 'dot' : 'dots'}`);
            const draw = () => {
                fieldKit18.ariaSlider(dial, `${label}: temperature`, t, 0, MAX, words());
                dial.textContent = t ? `${t} °C` : 'Off';
                dots.textContent = '•'.repeat(sewKit18.dotsFor(t));
                sw.setAttribute('aria-checked', String(steam));
                sw.setAttribute('aria-label', `${label}: steam`);
                sw.toggleAttribute('aria-disabled', !sewKit18.canSteam(t) && !disabled);
                if (!sewKit18.canSteam(t) && !disabled)
                    sw.setAttribute('aria-disabled', 'true');
                root.toggleAttribute('data-hot', t > 0);
                root.toggleAttribute('data-unsafe', t > max);
                read.textContent = t === 0 ? `Off · ${fabric} takes up to ${max} °C` : t > max ? `${t} °C · too hot for ${fabric}` : `${t} °C · fine for ${fabric}${steam ? ' · steam' : ''}`;
                reglow();
            };
            const set = (nt, st, why) => {
                if (disabled && why)
                    return;
                const t2 = Math.round(fieldKit18.fclamp(nt, 0, MAX) / 10) * 10;
                // steam goes off on its own below two dots
                const s2 = st && sewKit18.canSteam(t2);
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
                    microKit16.tick(this, tooHot ? [10, 30, 10] : 4);
                status.textContent = `${label}: ${words()}${steam ? ', steam on' : ''}${t > max ? `, too hot for ${fabric}` : ''}`;
                this.emit('change', { temp: t, dots: sewKit18.dotsFor(t), steam, safe: t <= max });
            };
            this._api = { v: () => t, s: () => steam, set, max };
            draw();
            fieldKit18.fieldPress(this, '.usa-steam-iron-switch');
            reglow = fieldKit18.fieldGlow(this, plate, () => t > 0 && !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = fieldKit18.sliderKey(t, e.key, 0, MAX, 10, 50);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, steam, true);
            });
            this.listen(sw, 'click', () => {
                if (!sewKit18.canSteam(t))
                    return;
                set(t, !steam, true);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSteamIron = defineSteamIron;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/steam-iron.cjs.map