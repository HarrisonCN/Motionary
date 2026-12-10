import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as parsePads, P as PAD_KEYS, p as padKey } from '../chunks/machine-kit-32-DSiMb1KF.js';
import { a as machineDrum } from '../chunks/machine-audio-32-Dd91DaWf.js';
import { c as css } from '../chunks/machine-kit-32-iuzmq5xk.js';

function defineDrumPad(tag = 'usa-drum-pad') {
    const ctor = defineElement(tag, (Base) => class DrumPad extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['pads', 'cols', 'label', 'sound', 'disabled', 'haptics'];
        }
        get pads() {
            return (this._api?.pads ?? parsePads(this.getAttribute('pads'))).slice();
        }
        get hits() {
            return this._api?.hits() ?? 0;
        }
        hit(pad) {
            const api = this._api;
            if (!api)
                return;
            const i = typeof pad === 'number' ? pad : api.pads.indexOf(String(pad));
            if (i >= 0 && i < api.pads.length)
                api.hit(i);
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const pads = parsePads(this.getAttribute('pads'));
            const cols = Math.min(8, Math.max(1, Math.round(this.num('cols', 4))));
            let hits = 0;
            const timers = new Map();
            const root = make('div', 'usa-machine usa-drum');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Drum pad'));
            root.style.setProperty('--cols', String(cols));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            // keys follow the 4-wide layout; a wider or narrower grid still numbers its pads in reading order
            const btns = pads.map((name, i) => {
                const b = make('button', 'usa-drum-pad');
                b.type = 'button';
                b.dataset.i = String(i);
                const label = make('span', 'usa-drum-name', name);
                const key = make('kbd', 'usa-drum-key', PAD_KEYS[i]?.toUpperCase() ?? '');
                key.setAttribute('aria-hidden', 'true');
                b.append(label, key);
                b.setAttribute('aria-label', name);
                if (PAD_KEYS[i])
                    b.setAttribute('aria-keyshortcuts', PAD_KEYS[i].toUpperCase());
                b.style.setProperty('--hue', String((i * 47) % 360));
                if (disabled)
                    b.disabled = true;
                root.append(b);
                return b;
            });
            this.append(root);
            const hit = (i, key) => {
                if (disabled || i < 0 || i >= pads.length)
                    return;
                hits += 1;
                const b = btns[i];
                b.removeAttribute('data-hit');
                void b.offsetWidth;
                b.toggleAttribute('data-hit', true);
                clearTimeout(timers.get(i));
                timers.set(i, window.setTimeout(() => b.removeAttribute('data-hit'), 140));
                if (sound)
                    machineDrum(pads[i]);
                tick(this, 6);
                this.emit('hit', { pad: pads[i], index: i, key: key ?? '' });
            };
            this._api = { pads, hits: () => hits, hit };
            this.listen(root, 'pointerdown', (e) => {
                if (e.button > 0)
                    return;
                const b = e.target.closest('button');
                if (b?.dataset.i)
                    hit(Number(b.dataset.i));
            });
            // Enter or Space on a focused pad (a click with no pointer behind it)
            this.listen(root, 'click', (e) => {
                if (e.detail !== 0)
                    return;
                const b = e.target.closest('button');
                if (b?.dataset.i)
                    hit(Number(b.dataset.i));
            });
            this.listen(root, 'keydown', (e) => {
                if (e.ctrlKey || e.metaKey || e.altKey || e.repeat)
                    return;
                const i = padKey(e.key);
                if (i < 0 || i >= pads.length)
                    return;
                e.preventDefault();
                hit(i, e.key.toLowerCase());
            });
            this.onCleanup(() => {
                timers.forEach((t) => clearTimeout(t));
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineDrumPad };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/drum-pad.js.map