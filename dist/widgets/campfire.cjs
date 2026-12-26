'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineCampfire(tag = 'usa-campfire') {
    const ctor = base.defineElement(tag, (Base) => class Campfire extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['lit', 'heat', 'burn', 'label', 'disabled', 'haptics'];
        }
        get lit() {
            return this._api?.lit() ?? this.flag('lit');
        }
        get heat() {
            return this._api?.heat() ?? fieldKit18$1.fclamp(this.num('heat', 0.5), 0, 1);
        }
        light() {
            this._api?.set(true);
        }
        putOut() {
            this._api?.set(false);
        }
        addLog() {
            this._api?.log();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Campfire');
            const burn = Math.max(0.1, this.num('burn', 10));
            let heat = fieldKit18$1.fclamp(this.num('heat', 0.5), 0, 1);
            let lit = this.flag('lit') && heat > 0;
            let ember = 0;
            let last = performance.now();
            const root = fieldKit18$1.el('div', 'usa-field usa-campfire');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const pit = fieldKit18$1.el('div', 'usa-campfire-pit');
            pit.setAttribute('aria-hidden', 'true');
            const flames = fieldKit18$1.el('span', 'usa-campfire-flames');
            for (let i = 0; i < 3; i++)
                flames.append(fieldKit18$1.el('i', 'usa-campfire-flame'));
            const embers = fieldKit18$1.el('span', 'usa-campfire-embers');
            const logs = fieldKit18$1.el('span', 'usa-campfire-logs');
            for (let i = 0; i < 3; i++)
                logs.append(fieldKit18$1.el('i', 'usa-campfire-log'));
            pit.append(embers, logs, flames);
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const row = fieldKit18$1.el('div', 'usa-field-row');
            const fire = fieldKit18$1.el('button', 'usa-field-btn usa-campfire-toggle');
            const log = fieldKit18$1.el('button', 'usa-field-btn usa-campfire-add', 'Add a log');
            for (const b of [fire, log]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(fire, log);
            const status = fieldKit18$1.liveNote();
            root.append(pit, read, row, status);
            this.append(root);
            const draw = () => {
                root.toggleAttribute('data-lit', lit);
                root.style.setProperty('--heat', String(Math.round(heat * 1000) / 1000));
                root.style.setProperty('--ember', String(Math.round((lit ? Math.max(0.4, heat) : ember) * 1000) / 1000));
                logs.dataset.n = String(Math.max(1, Math.ceil(heat * 3)));
                fire.textContent = lit ? 'Put out' : 'Light';
                fire.setAttribute('aria-pressed', String(lit));
                fire.setAttribute('aria-label', `${label}, ${fieldKit18$1.fireWord(heat, lit, ember).toLowerCase()}. ${lit ? 'Put out' : 'Light'}`);
                log.disabled = disabled || heat >= 1;
                read.textContent = `${fieldKit18$1.fireWord(heat, lit, ember)}${lit ? ` · about ${Math.ceil(heat * burn)} min left` : ''}`;
                glow();
            };
            let glow = () => { };
            const set = (on, reason = 'put out') => {
                if (disabled || on === lit)
                    return;
                if (on && heat <= 0)
                    heat = 0.34;
                lit = on;
                last = performance.now();
                if (!on)
                    ember = Math.max(0.2, heat);
                microKit16.tick(this, on ? 8 : [8, 30, 8]);
                draw();
                status.textContent = on ? `${label} lit` : reason === 'burnt down' ? `${label} burnt down` : `${label} put out`;
                if (on)
                    this.emit('light', {});
                else
                    this.emit('out', { reason });
            };
            const feed = () => {
                if (disabled || heat >= 1)
                    return;
                heat = fieldKit18$1.addLog(heat);
                microKit16.tick(this, 6);
                draw();
                status.textContent = `Log added, ${fieldKit18$1.fireWord(heat, lit, ember).toLowerCase()}`;
                this.emit('log', { heat });
            };
            this._api = { lit: () => lit, heat: () => heat, set: (on) => set(on), log: feed };
            glow = fieldKit18$1.fieldGlow(this, embers, () => lit || ember > 0.05);
            draw();
            const burner = window.setInterval(() => {
                const t = performance.now();
                const dt = t - last;
                last = t;
                if (lit) {
                    heat = fieldKit18$1.heatAfter(heat, dt, burn);
                    if (heat <= 0) {
                        heat = 0;
                        set(false, 'burnt down');
                        ember = 0.6;
                    }
                    draw();
                }
                else if (ember > 0) {
                    ember = fieldKit18$1.emberAfter(ember, dt);
                    draw();
                }
            }, 1000);
            fieldKit18$1.fieldPress(this, '.usa-field-btn');
            this.listen(fire, 'click', () => set(!lit));
            this.listen(log, 'click', feed);
            this.onCleanup(() => {
                clearInterval(burner);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCampfire = defineCampfire;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/campfire.cjs.map