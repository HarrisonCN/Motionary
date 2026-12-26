'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineBarometer(tag = 'usa-barometer') {
    const ctor = base.defineElement(tag, (Base) => class Barometer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'set', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fieldKit18$1.fclamp(Math.round(this.num('value', 1013)), fieldKit18$1.BARO.min, fieldKit18$1.BARO.max);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, null);
            else
                this.setAttribute('value', String(n));
        }
        get setPoint() {
            return this._api ? this._api.s() : this.hasAttribute('set') ? fieldKit18$1.fclamp(this.num('set', 1013), fieldKit18$1.BARO.min, fieldKit18$1.BARO.max) : null;
        }
        setHand() {
            this._api?.hand();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Barometer');
            let v = fieldKit18$1.fclamp(Math.round(this.num('value', 1013)), fieldKit18$1.BARO.min, fieldKit18$1.BARO.max);
            let s = this.hasAttribute('set') ? fieldKit18$1.fclamp(Math.round(this.num('set', 1013)), fieldKit18$1.BARO.min, fieldKit18$1.BARO.max) : null;
            const root = fieldKit18$1.el('div', 'usa-field usa-barometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = fieldKit18$1.el('div', 'usa-barometer-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let marks = '';
            for (let p = fieldKit18$1.BARO.min; p <= fieldKit18$1.BARO.max; p += 5)
                marks += `<line x1="70" y1="${p % 25 === 0 ? 14 : 18}" x2="70" y2="22" transform="rotate(${fieldKit18$1.baroAngle(p)} 70 70)"/>`;
            const words = [[965, 'STORMY'], [985, 'RAIN'], [1005, 'CHANGE'], [1025, 'FAIR'], [1043, 'DRY']]
                .map(([p, w]) => `<text transform="rotate(${fieldKit18$1.baroAngle(p)} 70 70)" x="70" y="34">${w}</text>`).join('');
            const face = fieldKit18$1.svgOf(`<circle class="ring" cx="70" cy="70" r="66"/><g class="ticks">${marks}</g><g class="words">${words}</g>`, 'usa-barometer-face', '0 0 140 140');
            const brass = fieldKit18$1.el('span', 'usa-barometer-brass');
            const hand = fieldKit18$1.el('span', 'usa-barometer-hand');
            const glass = fieldKit18$1.el('span', 'usa-barometer-glass');
            for (const p of [brass, hand, glass])
                p.setAttribute('aria-hidden', 'true');
            dial.append(face, brass, hand, glass);
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const setBtn = fieldKit18$1.el('button', 'usa-field-btn usa-barometer-set', 'Set');
            setBtn.type = 'button';
            setBtn.disabled = disabled;
            const row = fieldKit18$1.el('div', 'usa-field-row');
            row.append(read, setBtn);
            const status = fieldKit18$1.liveNote();
            root.append(dial, row, status);
            this.append(root);
            const hf = fieldKit18$1.fieldFollow(this, (x) => hand.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), fieldKit18$1.baroAngle(v));
            const bf = fieldKit18$1.fieldFollow(this, (x) => brass.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), fieldKit18$1.baroAngle(s ?? v));
            brass.hidden = s === null;
            const trendWord = () => {
                const t = fieldKit18$1.baroTrend(v, s);
                return s === null ? '' : t === 'steady' ? ', steady' : `, ${t} since set`;
            };
            const draw = () => {
                fieldKit18$1.ariaSlider(dial, label, v, fieldKit18$1.BARO.min, fieldKit18$1.BARO.max, `${v} hPa, ${fieldKit18$1.baroWord(v)}${trendWord()}`);
                read.textContent = `${v} hPa · ${fieldKit18$1.baroWord(v)}${s === null ? '' : ` · ${fieldKit18$1.baroTrend(v, s) === 'rising' ? '↑' : fieldKit18$1.baroTrend(v, s) === 'falling' ? '↓' : '→'}`}`;
                setBtn.setAttribute('aria-label', `Set the brass hand to ${v} hPa`);
            };
            const set = (n, why) => {
                const next = fieldKit18$1.fclamp(Math.round(n), fieldKit18$1.BARO.min, fieldKit18$1.BARO.max);
                const changed = next !== v;
                if (changed && fieldKit18$1.baroWord(next) !== fieldKit18$1.baroWord(v))
                    microKit16.tick(this, 6);
                v = next;
                hf.to(fieldKit18$1.baroAngle(v));
                draw();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, word: fieldKit18$1.baroWord(v), trend: fieldKit18$1.baroTrend(v, s) });
                else if (why === 'change')
                    this.emit('change', { value: v, word: fieldKit18$1.baroWord(v), trend: fieldKit18$1.baroTrend(v, s) });
                if (why === 'change')
                    status.textContent = `${v} hPa, ${fieldKit18$1.baroWord(v)}${trendWord()}`;
            };
            const setHand = () => {
                if (disabled)
                    return;
                s = v;
                brass.hidden = false;
                bf.to(fieldKit18$1.baroAngle(s));
                draw();
                microKit16.tick(this, 8);
                status.textContent = `Brass hand set to ${s} hPa`;
                this.emit('set', { value: s });
            };
            this._api = { set, hand: setHand, v: () => v, s: () => s };
            draw();
            fieldKit18$1.fieldPress(this, '.usa-barometer-set');
            fieldKit18$1.fieldGlow(this, glass, () => !disabled);
            this.listen(setBtn, 'click', setHand);
            fieldKit18$1.fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return set(v, 'change');
                let a = fieldKit18$1.angleAt(r.width / 2, r.height / 2, x, y);
                if (a > 180)
                    a -= 360;
                set(fieldKit18$1.BARO.min + ((fieldKit18$1.fclamp(a, -135, 135) + 135) / 270) * (fieldKit18$1.BARO.max - fieldKit18$1.BARO.min), 'input');
            }, () => !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = fieldKit18$1.sliderKey(v, e.key, fieldKit18$1.BARO.min, fieldKit18$1.BARO.max, 1, 10);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, 'change');
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineBarometer = defineBarometer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/barometer.cjs.map