import { f as defineElement, b as caf, r as raf } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, c as cupRpm, a as fieldPress, b as beaufort, B as BEAUFORT_NAMES, d as spinToward, g as gustAt } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineAnemometer(tag = 'usa-anemometer') {
    const ctor = defineElement(tag, (Base) => class Anemometer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        gust(peak) {
            this._api?.gust(peak);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Wind');
            const max = Math.max(5, this.num('max', 35));
            let wind = fclamp(this.num('value', 0), 0, max);
            const root = el('div', 'usa-field usa-anemometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const head = svgOf('<line class="mast" x1="60" y1="62" x2="60" y2="118"/><g class="rotor"><g class="arms">' +
                [0, 120, 240].map((a) => `<g transform="rotate(${a} 60 60)"><line x1="60" y1="60" x2="60" y2="18"/><path class="cup" d="M60 18 m-11 0 a11 11 0 0 0 22 0 z"/></g>`).join('') +
                '</g><circle class="hub" cx="60" cy="60" r="6"/></g>', 'usa-anemometer-head', '0 0 120 120');
            const rotor = head.querySelector('.rotor');
            const read = el('span', 'usa-field-read');
            const row = el('div', 'usa-field-row');
            const range = el('input', 'usa-field-range');
            range.type = 'range';
            range.min = '0';
            range.max = String(max);
            range.step = '0.5';
            range.value = String(wind);
            range.disabled = disabled;
            range.setAttribute('aria-label', label);
            const gustBtn = el('button', 'usa-field-btn usa-anemometer-gust', 'Gust');
            gustBtn.type = 'button';
            gustBtn.disabled = disabled;
            row.append(range, gustBtn);
            const status = liveNote();
            root.append(head, read, row, status);
            this.append(root);
            let rate = this.reduced ? 0 : cupRpm(wind), angle = 0, id = 0, last = 0, gustStart = -1, gustPeak = 0;
            const now = () => performance.now();
            const total = () => wind + (gustStart >= 0 ? gustAt(now() - gustStart, gustPeak) : 0);
            const draw = () => {
                const w = Math.round(total() * 10) / 10;
                const f = beaufort(w);
                range.setAttribute('aria-valuetext', `${wind} metres a second, force ${beaufort(wind)}, ${BEAUFORT_NAMES[beaufort(wind)]}`);
                read.textContent = `${w} m/s · ${cupRpm(w)} rpm · F${f} ${BEAUFORT_NAMES[f]}`;
                root.dataset.force = String(f);
            };
            const frame = (t) => {
                id = 0;
                const dt = last ? Math.min(64, t - last) : 16;
                last = t;
                if (gustStart >= 0 && now() - gustStart >= 3000)
                    gustStart = -1;
                rate = spinToward(rate, this.reduced ? 0 : cupRpm(total()), dt);
                angle = (angle + (rate / 60000) * 360 * dt) % 360;
                rotor.setAttribute('transform', `rotate(${Math.round(angle * 10) / 10} 60 60)`);
                draw();
                if (rate > 0.5 || gustStart >= 0 || (!this.reduced && wind > 0))
                    id = raf(frame, this);
                else
                    last = 0;
            };
            const run = () => {
                if (!id && typeof requestAnimationFrame !== 'undefined') {
                    last = 0;
                    id = raf(frame, this);
                }
            };
            const set = (n, why = null) => {
                const next = fclamp(Math.round(n * 2) / 2, 0, max);
                if (beaufort(next) !== beaufort(wind))
                    tick(this, 5);
                const changed = next !== wind;
                wind = next;
                range.value = String(wind);
                draw();
                run();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: wind, force: beaufort(wind), name: BEAUFORT_NAMES[beaufort(wind)] });
                else if (why === 'change')
                    this.emit('change', { value: wind, force: beaufort(wind), name: BEAUFORT_NAMES[beaufort(wind)] });
                if (why === 'change')
                    status.textContent = `${wind} m/s, ${BEAUFORT_NAMES[beaufort(wind)]}`;
            };
            const gust = (peak) => {
                if (disabled)
                    return;
                gustPeak = fclamp(peak ?? Math.max(6, wind * 0.6), 0, max);
                gustStart = now();
                tick(this, [6, 30, 6]);
                status.textContent = `A gust of ${Math.round((wind + gustPeak) * 10) / 10} m/s`;
                this.emit('gust', { peak: gustPeak });
                draw();
                run();
                setTimeout(draw, 3050);
            };
            this._api = { v: () => wind, set: (n) => set(n), gust };
            draw();
            run();
            fieldPress(this, '.usa-anemometer-gust');
            this.listen(range, 'input', () => set(range.valueAsNumber, 'input'));
            this.listen(range, 'change', () => set(range.valueAsNumber, 'change'));
            this.listen(gustBtn, 'click', () => gust());
            this.onCleanup(() => {
                if (id)
                    caf(id);
                id = 0;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineAnemometer };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/anemometer.js.map