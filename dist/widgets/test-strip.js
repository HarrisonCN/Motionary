import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { E as stripTimes, b as secText, G as bandShade, r as radioKey } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, l as liveNote, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineTestStrip(tag = 'usa-test-strip') {
    const ctor = defineElement(tag, (Base) => class TestStrip extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['base', 'count', 'mode', 'value', 'label', 'disabled', 'haptics'];
        }
        get times() {
            return stripTimes(this.num('base', 2), this.num('count', 6), this.str('mode', 'stops'));
        }
        get value() {
            return this._api?.v() ?? -1;
        }
        set value(i) {
            if (this._api)
                this._api.set(i, false);
            else
                this.setAttribute('value', String(i));
        }
        get seconds() {
            const i = this.value;
            return i >= 0 ? this.times[i] ?? null : null;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Test strip');
            const times = this.times;
            const longest = times[times.length - 1];
            const has = this.hasAttribute('value');
            let v = has ? Math.round(fclamp(this.num('value', 0), 0, times.length - 1)) : -1;
            const root = el('div', 'usa-dark usa-test-strip');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const paper = el('div', 'usa-test-strip-paper');
            paper.setAttribute('role', 'radiogroup');
            paper.setAttribute('aria-label', label);
            const bands = times.map((t) => {
                const b = el('button', 'usa-test-strip-band', `${t}s`);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.setAttribute('aria-label', secText(t));
                b.disabled = disabled;
                b.style.setProperty('--d', String(bandShade(t, longest)));
                paper.append(b);
                return b;
            });
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(paper, read, status);
            this.append(root);
            const draw = () => {
                bands.forEach((b, i) => {
                    b.setAttribute('aria-checked', String(i === v));
                    b.tabIndex = !disabled && (i === v || (v < 0 && i === 0)) ? 0 : -1;
                });
                read.textContent = v < 0 ? `${times.length} bands, ${secText(times[0])} to ${secText(longest)}` : `Band ${v + 1}: ${secText(times[v])}`;
            };
            const set = (i, why) => {
                if (disabled && why)
                    return;
                const n = Math.round(fclamp(i, 0, times.length - 1));
                if (n === v)
                    return;
                v = n;
                draw();
                if (why)
                    tick(this, 6);
                status.textContent = `Band ${v + 1}, ${secText(times[v])}`;
                this.emit('change', { index: v, seconds: times[v] });
            };
            this._api = { v: () => v, set };
            draw();
            fieldPress(this, '.usa-test-strip-band');
            bands.forEach((b, i) => {
                this.listen(b, 'click', () => set(i, true));
                this.listen(b, 'keydown', (e) => {
                    const n = radioKey(i, e.key, bands.length);
                    if (n === null || disabled)
                        return;
                    e.preventDefault();
                    set(n, true);
                    bands[n].focus();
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

export { defineTestStrip };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/test-strip.js.map