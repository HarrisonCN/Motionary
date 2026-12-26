import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, l as liveNote, k as fieldGlow, y as heatAfter, z as emberAfter, a as fieldPress, A as fireWord, C as addLog } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineCampfire(tag = 'usa-campfire') {
    const ctor = defineElement(tag, (Base) => class Campfire extends Base {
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
            return this._api?.heat() ?? fclamp(this.num('heat', 0.5), 0, 1);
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
            let heat = fclamp(this.num('heat', 0.5), 0, 1);
            let lit = this.flag('lit') && heat > 0;
            let ember = 0;
            let last = performance.now();
            const root = el('div', 'usa-field usa-campfire');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const pit = el('div', 'usa-campfire-pit');
            pit.setAttribute('aria-hidden', 'true');
            const flames = el('span', 'usa-campfire-flames');
            for (let i = 0; i < 3; i++)
                flames.append(el('i', 'usa-campfire-flame'));
            const embers = el('span', 'usa-campfire-embers');
            const logs = el('span', 'usa-campfire-logs');
            for (let i = 0; i < 3; i++)
                logs.append(el('i', 'usa-campfire-log'));
            pit.append(embers, logs, flames);
            const read = el('span', 'usa-field-read');
            const row = el('div', 'usa-field-row');
            const fire = el('button', 'usa-field-btn usa-campfire-toggle');
            const log = el('button', 'usa-field-btn usa-campfire-add', 'Add a log');
            for (const b of [fire, log]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(fire, log);
            const status = liveNote();
            root.append(pit, read, row, status);
            this.append(root);
            const draw = () => {
                root.toggleAttribute('data-lit', lit);
                root.style.setProperty('--heat', String(Math.round(heat * 1000) / 1000));
                root.style.setProperty('--ember', String(Math.round((lit ? Math.max(0.4, heat) : ember) * 1000) / 1000));
                logs.dataset.n = String(Math.max(1, Math.ceil(heat * 3)));
                fire.textContent = lit ? 'Put out' : 'Light';
                fire.setAttribute('aria-pressed', String(lit));
                fire.setAttribute('aria-label', `${label}, ${fireWord(heat, lit, ember).toLowerCase()}. ${lit ? 'Put out' : 'Light'}`);
                log.disabled = disabled || heat >= 1;
                read.textContent = `${fireWord(heat, lit, ember)}${lit ? ` · about ${Math.ceil(heat * burn)} min left` : ''}`;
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
                tick(this, on ? 8 : [8, 30, 8]);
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
                heat = addLog(heat);
                tick(this, 6);
                draw();
                status.textContent = `Log added, ${fireWord(heat, lit, ember).toLowerCase()}`;
                this.emit('log', { heat });
            };
            this._api = { lit: () => lit, heat: () => heat, set: (on) => set(on), log: feed };
            glow = fieldGlow(this, embers, () => lit || ember > 0.05);
            draw();
            const burner = window.setInterval(() => {
                const t = performance.now();
                const dt = t - last;
                last = t;
                if (lit) {
                    heat = heatAfter(heat, dt, burn);
                    if (heat <= 0) {
                        heat = 0;
                        set(false, 'burnt down');
                        ember = 0.6;
                    }
                    draw();
                }
                else if (ember > 0) {
                    ember = emberAfter(ember, dt);
                    draw();
                }
            }, 1000);
            fieldPress(this, '.usa-field-btn');
            this.listen(fire, 'click', () => set(!lit));
            this.listen(log, 'click', feed);
            this.onCleanup(() => {
                clearInterval(burner);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineCampfire };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/campfire.js.map