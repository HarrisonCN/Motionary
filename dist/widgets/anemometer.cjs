'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineAnemometer(tag = 'usa-anemometer') {
    const ctor = base.defineElement(tag, (Base) => class Anemometer extends Base {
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
            let wind = fieldKit18$1.fclamp(this.num('value', 0), 0, max);
            const root = fieldKit18$1.el('div', 'usa-field usa-anemometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const head = fieldKit18$1.svgOf('<line class="mast" x1="60" y1="62" x2="60" y2="118"/><g class="rotor"><g class="arms">' +
                [0, 120, 240].map((a) => `<g transform="rotate(${a} 60 60)"><line x1="60" y1="60" x2="60" y2="18"/><path class="cup" d="M60 18 m-11 0 a11 11 0 0 0 22 0 z"/></g>`).join('') +
                '</g><circle class="hub" cx="60" cy="60" r="6"/></g>', 'usa-anemometer-head', '0 0 120 120');
            const rotor = head.querySelector('.rotor');
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const row = fieldKit18$1.el('div', 'usa-field-row');
            const range = fieldKit18$1.el('input', 'usa-field-range');
            range.type = 'range';
            range.min = '0';
            range.max = String(max);
            range.step = '0.5';
            range.value = String(wind);
            range.disabled = disabled;
            range.setAttribute('aria-label', label);
            const gustBtn = fieldKit18$1.el('button', 'usa-field-btn usa-anemometer-gust', 'Gust');
            gustBtn.type = 'button';
            gustBtn.disabled = disabled;
            row.append(range, gustBtn);
            const status = fieldKit18$1.liveNote();
            root.append(head, read, row, status);
            this.append(root);
            let rate = this.reduced ? 0 : fieldKit18$1.cupRpm(wind), angle = 0, id = 0, last = 0, gustStart = -1, gustPeak = 0;
            const now = () => performance.now();
            const total = () => wind + (gustStart >= 0 ? fieldKit18$1.gustAt(now() - gustStart, gustPeak) : 0);
            const draw = () => {
                const w = Math.round(total() * 10) / 10;
                const f = fieldKit18$1.beaufort(w);
                range.setAttribute('aria-valuetext', `${wind} metres a second, force ${fieldKit18$1.beaufort(wind)}, ${fieldKit18$1.BEAUFORT_NAMES[fieldKit18$1.beaufort(wind)]}`);
                read.textContent = `${w} m/s · ${fieldKit18$1.cupRpm(w)} rpm · F${f} ${fieldKit18$1.BEAUFORT_NAMES[f]}`;
                root.dataset.force = String(f);
            };
            const frame = (t) => {
                id = 0;
                const dt = last ? Math.min(64, t - last) : 16;
                last = t;
                if (gustStart >= 0 && now() - gustStart >= 3000)
                    gustStart = -1;
                rate = fieldKit18$1.spinToward(rate, this.reduced ? 0 : fieldKit18$1.cupRpm(total()), dt);
                angle = (angle + (rate / 60000) * 360 * dt) % 360;
                rotor.setAttribute('transform', `rotate(${Math.round(angle * 10) / 10} 60 60)`);
                draw();
                if (rate > 0.5 || gustStart >= 0 || (!this.reduced && wind > 0))
                    id = base.raf(frame, this);
                else
                    last = 0;
            };
            const run = () => {
                if (!id && typeof requestAnimationFrame !== 'undefined') {
                    last = 0;
                    id = base.raf(frame, this);
                }
            };
            const set = (n, why = null) => {
                const next = fieldKit18$1.fclamp(Math.round(n * 2) / 2, 0, max);
                if (fieldKit18$1.beaufort(next) !== fieldKit18$1.beaufort(wind))
                    microKit16.tick(this, 5);
                const changed = next !== wind;
                wind = next;
                range.value = String(wind);
                draw();
                run();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: wind, force: fieldKit18$1.beaufort(wind), name: fieldKit18$1.BEAUFORT_NAMES[fieldKit18$1.beaufort(wind)] });
                else if (why === 'change')
                    this.emit('change', { value: wind, force: fieldKit18$1.beaufort(wind), name: fieldKit18$1.BEAUFORT_NAMES[fieldKit18$1.beaufort(wind)] });
                if (why === 'change')
                    status.textContent = `${wind} m/s, ${fieldKit18$1.BEAUFORT_NAMES[fieldKit18$1.beaufort(wind)]}`;
            };
            const gust = (peak) => {
                if (disabled)
                    return;
                gustPeak = fieldKit18$1.fclamp(peak ?? Math.max(6, wind * 0.6), 0, max);
                gustStart = now();
                microKit16.tick(this, [6, 30, 6]);
                status.textContent = `A gust of ${Math.round((wind + gustPeak) * 10) / 10} m/s`;
                this.emit('gust', { peak: gustPeak });
                draw();
                run();
                setTimeout(draw, 3050);
            };
            this._api = { v: () => wind, set: (n) => set(n), gust };
            draw();
            run();
            fieldKit18$1.fieldPress(this, '.usa-anemometer-gust');
            this.listen(range, 'input', () => set(range.valueAsNumber, 'input'));
            this.listen(range, 'change', () => set(range.valueAsNumber, 'change'));
            this.listen(gustBtn, 'click', () => gust());
            this.onCleanup(() => {
                if (id)
                    base.caf(id);
                id = 0;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineAnemometer = defineAnemometer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/anemometer.cjs.map