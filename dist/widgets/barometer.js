import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, h as BARO, e as el, i as baroAngle, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow, m as fieldDrag, n as sliderKey, o as ariaSlider, p as baroWord, q as baroTrend, r as angleAt } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineBarometer(tag = 'usa-barometer') {
    const ctor = defineElement(tag, (Base) => class Barometer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'set', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(Math.round(this.num('value', 1013)), BARO.min, BARO.max);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, null);
            else
                this.setAttribute('value', String(n));
        }
        get setPoint() {
            return this._api ? this._api.s() : this.hasAttribute('set') ? fclamp(this.num('set', 1013), BARO.min, BARO.max) : null;
        }
        setHand() {
            this._api?.hand();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Barometer');
            let v = fclamp(Math.round(this.num('value', 1013)), BARO.min, BARO.max);
            let s = this.hasAttribute('set') ? fclamp(Math.round(this.num('set', 1013)), BARO.min, BARO.max) : null;
            const root = el('div', 'usa-field usa-barometer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = el('div', 'usa-barometer-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let marks = '';
            for (let p = BARO.min; p <= BARO.max; p += 5)
                marks += `<line x1="70" y1="${p % 25 === 0 ? 14 : 18}" x2="70" y2="22" transform="rotate(${baroAngle(p)} 70 70)"/>`;
            const words = [[965, 'STORMY'], [985, 'RAIN'], [1005, 'CHANGE'], [1025, 'FAIR'], [1043, 'DRY']]
                .map(([p, w]) => `<text transform="rotate(${baroAngle(p)} 70 70)" x="70" y="34">${w}</text>`).join('');
            const face = svgOf(`<circle class="ring" cx="70" cy="70" r="66"/><g class="ticks">${marks}</g><g class="words">${words}</g>`, 'usa-barometer-face', '0 0 140 140');
            const brass = el('span', 'usa-barometer-brass');
            const hand = el('span', 'usa-barometer-hand');
            const glass = el('span', 'usa-barometer-glass');
            for (const p of [brass, hand, glass])
                p.setAttribute('aria-hidden', 'true');
            dial.append(face, brass, hand, glass);
            const read = el('span', 'usa-field-read');
            const setBtn = el('button', 'usa-field-btn usa-barometer-set', 'Set');
            setBtn.type = 'button';
            setBtn.disabled = disabled;
            const row = el('div', 'usa-field-row');
            row.append(read, setBtn);
            const status = liveNote();
            root.append(dial, row, status);
            this.append(root);
            const hf = fieldFollow(this, (x) => hand.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), baroAngle(v));
            const bf = fieldFollow(this, (x) => brass.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), baroAngle(s ?? v));
            brass.hidden = s === null;
            const trendWord = () => {
                const t = baroTrend(v, s);
                return s === null ? '' : t === 'steady' ? ', steady' : `, ${t} since set`;
            };
            const draw = () => {
                ariaSlider(dial, label, v, BARO.min, BARO.max, `${v} hPa, ${baroWord(v)}${trendWord()}`);
                read.textContent = `${v} hPa · ${baroWord(v)}${s === null ? '' : ` · ${baroTrend(v, s) === 'rising' ? '↑' : baroTrend(v, s) === 'falling' ? '↓' : '→'}`}`;
                setBtn.setAttribute('aria-label', `Set the brass hand to ${v} hPa`);
            };
            const set = (n, why) => {
                const next = fclamp(Math.round(n), BARO.min, BARO.max);
                const changed = next !== v;
                if (changed && baroWord(next) !== baroWord(v))
                    tick(this, 6);
                v = next;
                hf.to(baroAngle(v));
                draw();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, word: baroWord(v), trend: baroTrend(v, s) });
                else if (why === 'change')
                    this.emit('change', { value: v, word: baroWord(v), trend: baroTrend(v, s) });
                if (why === 'change')
                    status.textContent = `${v} hPa, ${baroWord(v)}${trendWord()}`;
            };
            const setHand = () => {
                if (disabled)
                    return;
                s = v;
                brass.hidden = false;
                bf.to(baroAngle(s));
                draw();
                tick(this, 8);
                status.textContent = `Brass hand set to ${s} hPa`;
                this.emit('set', { value: s });
            };
            this._api = { set, hand: setHand, v: () => v, s: () => s };
            draw();
            fieldPress(this, '.usa-barometer-set');
            fieldGlow(this, glass, () => !disabled);
            this.listen(setBtn, 'click', setHand);
            fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return set(v, 'change');
                let a = angleAt(r.width / 2, r.height / 2, x, y);
                if (a > 180)
                    a -= 360;
                set(BARO.min + ((fclamp(a, -135, 135) + 135) / 270) * (BARO.max - BARO.min), 'input');
            }, () => !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(v, e.key, BARO.min, BARO.max, 1, 10);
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
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineBarometer };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/barometer.js.map