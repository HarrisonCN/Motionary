import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { F as F_STOPS, i as fIndex, j as sameExposure, k as fText, b as secText } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

const STEP = 34;
function defineLensAperture(tag = 'usa-lens-aperture') {
    const ctor = defineElement(tag, (Base) => class LensAperture extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'time', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return F_STOPS[this._api?.i() ?? fIndex(this.num('value', 8))];
        }
        set value(f) {
            if (this._api)
                this._api.set(fIndex(f), false);
            else
                this.setAttribute('value', String(f));
        }
        get seconds() {
            return this._api?.s() ?? Math.max(0, this.num('time', 12));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Lens aperture');
            const from = fIndex(this.num('value', 8));
            const time = Math.max(0.1, this.num('time', 12));
            let i = from;
            const root = el('div', 'usa-dark usa-lens-aperture');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const barrel = el('div', 'usa-lens-aperture-barrel');
            const ring = el('div', 'usa-lens-aperture-ring');
            ring.setAttribute('role', 'spinbutton');
            ring.tabIndex = disabled ? -1 : 0;
            if (disabled)
                ring.setAttribute('aria-disabled', 'true');
            // the numbers sit round the ring STEP degrees apart; the ring turns so the chosen one is under the red mark
            const marks = F_STOPS.map((f, k) => {
                const a = (k * STEP * Math.PI) / 180;
                return `<text x="${(75 + 62 * Math.sin(a)).toFixed(1)}" y="${(78 - 62 * Math.cos(a)).toFixed(1)}">${f}</text>`;
            }).join('');
            ring.append(svgOf(marks, '', '0 0 150 150'));
            const iris = el('span', 'usa-lens-aperture-iris');
            iris.setAttribute('aria-hidden', 'true');
            barrel.append(ring, iris);
            const fLine = el('span', 'usa-lens-aperture-f');
            const row = el('div', 'usa-dark-row');
            const open = el('button', 'usa-dark-btn usa-lens-aperture-open', 'Open up');
            const close = el('button', 'usa-dark-btn usa-lens-aperture-close', 'Stop down');
            for (const b of [open, close]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(open, close);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(barrel, fLine, row, read, status);
            this.append(root);
            const turnTo = fieldFollow(this, (x) => ring.style.setProperty('--a', `${Math.round(-x * STEP * 10) / 10}deg`), i);
            // the iris: its diameter goes as 1 / f, against the widest stop
            const irisTo = fieldFollow(this, (x) => iris.style.setProperty('--i', String(Math.round(x * 1000) / 1000)), F_STOPS[0] / F_STOPS[i]);
            const secs = () => sameExposure(time, from, i);
            const draw = () => {
                const s = secs();
                ring.setAttribute('aria-label', label);
                ring.setAttribute('aria-valuemin', String(F_STOPS[0]));
                ring.setAttribute('aria-valuemax', String(F_STOPS[F_STOPS.length - 1]));
                ring.setAttribute('aria-valuenow', String(F_STOPS[i]));
                ring.setAttribute('aria-valuetext', `${fText(i)}, ${secText(s)} for the same print`);
                fLine.textContent = fText(i);
                open.disabled = disabled || i === 0;
                close.disabled = disabled || i === F_STOPS.length - 1;
                read.textContent = i === from ? `${fText(i)} · ${secText(s)}` : `${fText(i)} · ${secText(s)} (${secText(time)} at ${fText(from)})`;
            };
            const set = (k, why) => {
                if (disabled && why)
                    return;
                const n = Math.max(0, Math.min(F_STOPS.length - 1, Math.round(k)));
                if (n === i)
                    return;
                i = n;
                turnTo.to(i);
                irisTo.to(F_STOPS[0] / F_STOPS[i]);
                draw();
                if (why)
                    tick(this, 8);
                status.textContent = `${fText(i)}, ${secText(secs())}`;
                this.emit('change', { f: F_STOPS[i], stops: i - from, seconds: secs() });
            };
            this._api = { i: () => i, set, s: secs };
            draw();
            fieldPress(this, '.usa-dark-btn');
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
                    n = F_STOPS.length - 1;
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineLensAperture };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/lens-aperture.js.map