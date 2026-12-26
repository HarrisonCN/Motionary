'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineTestStrip(tag = 'usa-test-strip') {
    const ctor = base.defineElement(tag, (Base) => class TestStrip extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['base', 'count', 'mode', 'value', 'label', 'disabled', 'haptics'];
        }
        get times() {
            return darkKit18$1.stripTimes(this.num('base', 2), this.num('count', 6), this.str('mode', 'stops'));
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
            let v = has ? Math.round(fieldKit18.fclamp(this.num('value', 0), 0, times.length - 1)) : -1;
            const root = fieldKit18.el('div', 'usa-dark usa-test-strip');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const paper = fieldKit18.el('div', 'usa-test-strip-paper');
            paper.setAttribute('role', 'radiogroup');
            paper.setAttribute('aria-label', label);
            const bands = times.map((t) => {
                const b = fieldKit18.el('button', 'usa-test-strip-band', `${t}s`);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.setAttribute('aria-label', darkKit18$1.secText(t));
                b.disabled = disabled;
                b.style.setProperty('--d', String(darkKit18$1.bandShade(t, longest)));
                paper.append(b);
                return b;
            });
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(paper, read, status);
            this.append(root);
            const draw = () => {
                bands.forEach((b, i) => {
                    b.setAttribute('aria-checked', String(i === v));
                    b.tabIndex = !disabled && (i === v || (v < 0 && i === 0)) ? 0 : -1;
                });
                read.textContent = v < 0 ? `${times.length} bands, ${darkKit18$1.secText(times[0])} to ${darkKit18$1.secText(longest)}` : `Band ${v + 1}: ${darkKit18$1.secText(times[v])}`;
            };
            const set = (i, why) => {
                if (disabled && why)
                    return;
                const n = Math.round(fieldKit18.fclamp(i, 0, times.length - 1));
                if (n === v)
                    return;
                v = n;
                draw();
                if (why)
                    microKit16.tick(this, 6);
                status.textContent = `Band ${v + 1}, ${darkKit18$1.secText(times[v])}`;
                this.emit('change', { index: v, seconds: times[v] });
            };
            this._api = { v: () => v, set };
            draw();
            fieldKit18.fieldPress(this, '.usa-test-strip-band');
            bands.forEach((b, i) => {
                this.listen(b, 'click', () => set(i, true));
                this.listen(b, 'keydown', (e) => {
                    const n = darkKit18$1.radioKey(i, e.key, bands.length);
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
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTestStrip = defineTestStrip;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/test-strip.cjs.map