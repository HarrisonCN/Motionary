'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const STEP = 34;
function defineLensAperture(tag = 'usa-lens-aperture') {
    const ctor = base.defineElement(tag, (Base) => class LensAperture extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'time', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return darkKit18$1.F_STOPS[this._api?.i() ?? darkKit18$1.fIndex(this.num('value', 8))];
        }
        set value(f) {
            if (this._api)
                this._api.set(darkKit18$1.fIndex(f), false);
            else
                this.setAttribute('value', String(f));
        }
        get seconds() {
            return this._api?.s() ?? Math.max(0, this.num('time', 12));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Lens aperture');
            const from = darkKit18$1.fIndex(this.num('value', 8));
            const time = Math.max(0.1, this.num('time', 12));
            let i = from;
            const root = fieldKit18.el('div', 'usa-dark usa-lens-aperture');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const barrel = fieldKit18.el('div', 'usa-lens-aperture-barrel');
            const ring = fieldKit18.el('div', 'usa-lens-aperture-ring');
            ring.setAttribute('role', 'spinbutton');
            ring.tabIndex = disabled ? -1 : 0;
            if (disabled)
                ring.setAttribute('aria-disabled', 'true');
            // the numbers sit round the ring STEP degrees apart; the ring turns so the chosen one is under the red mark
            const marks = darkKit18$1.F_STOPS.map((f, k) => {
                const a = (k * STEP * Math.PI) / 180;
                return `<text x="${(75 + 62 * Math.sin(a)).toFixed(1)}" y="${(78 - 62 * Math.cos(a)).toFixed(1)}">${f}</text>`;
            }).join('');
            ring.append(fieldKit18.svgOf(marks, '', '0 0 150 150'));
            const iris = fieldKit18.el('span', 'usa-lens-aperture-iris');
            iris.setAttribute('aria-hidden', 'true');
            barrel.append(ring, iris);
            const fLine = fieldKit18.el('span', 'usa-lens-aperture-f');
            const row = fieldKit18.el('div', 'usa-dark-row');
            const open = fieldKit18.el('button', 'usa-dark-btn usa-lens-aperture-open', 'Open up');
            const close = fieldKit18.el('button', 'usa-dark-btn usa-lens-aperture-close', 'Stop down');
            for (const b of [open, close]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(open, close);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(barrel, fLine, row, read, status);
            this.append(root);
            const turnTo = fieldKit18.fieldFollow(this, (x) => ring.style.setProperty('--a', `${Math.round(-x * STEP * 10) / 10}deg`), i);
            // the iris: its diameter goes as 1 / f, against the widest stop
            const irisTo = fieldKit18.fieldFollow(this, (x) => iris.style.setProperty('--i', String(Math.round(x * 1000) / 1000)), darkKit18$1.F_STOPS[0] / darkKit18$1.F_STOPS[i]);
            const secs = () => darkKit18$1.sameExposure(time, from, i);
            const draw = () => {
                const s = secs();
                ring.setAttribute('aria-label', label);
                ring.setAttribute('aria-valuemin', String(darkKit18$1.F_STOPS[0]));
                ring.setAttribute('aria-valuemax', String(darkKit18$1.F_STOPS[darkKit18$1.F_STOPS.length - 1]));
                ring.setAttribute('aria-valuenow', String(darkKit18$1.F_STOPS[i]));
                ring.setAttribute('aria-valuetext', `${darkKit18$1.fText(i)}, ${darkKit18$1.secText(s)} for the same print`);
                fLine.textContent = darkKit18$1.fText(i);
                open.disabled = disabled || i === 0;
                close.disabled = disabled || i === darkKit18$1.F_STOPS.length - 1;
                read.textContent = i === from ? `${darkKit18$1.fText(i)} · ${darkKit18$1.secText(s)}` : `${darkKit18$1.fText(i)} · ${darkKit18$1.secText(s)} (${darkKit18$1.secText(time)} at ${darkKit18$1.fText(from)})`;
            };
            const set = (k, why) => {
                if (disabled && why)
                    return;
                const n = Math.max(0, Math.min(darkKit18$1.F_STOPS.length - 1, Math.round(k)));
                if (n === i)
                    return;
                i = n;
                turnTo.to(i);
                irisTo.to(darkKit18$1.F_STOPS[0] / darkKit18$1.F_STOPS[i]);
                draw();
                if (why)
                    microKit16.tick(this, 8);
                status.textContent = `${darkKit18$1.fText(i)}, ${darkKit18$1.secText(secs())}`;
                this.emit('change', { f: darkKit18$1.F_STOPS[i], stops: i - from, seconds: secs() });
            };
            this._api = { i: () => i, set, s: secs };
            draw();
            fieldKit18.fieldPress(this, '.usa-dark-btn');
            this.listen(open, 'click', () => {
                set(i - 1, true);
                if (open.disabled)
                    close.focus();
            });
            this.listen(close, 'click', () => {
                set(i + 1, true);
                if (close.disabled)
                    open.focus();
            });
            this.listen(ring, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : null;
                let n = d === null ? null : i + d;
                if (e.key === 'Home')
                    n = 0;
                if (e.key === 'End')
                    n = darkKit18$1.F_STOPS.length - 1;
                if (n === null)
                    return;
                e.preventDefault();
                set(n, true);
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

exports.defineLensAperture = defineLensAperture;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/lens-aperture.cjs.map