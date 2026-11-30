import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { g as dominoRest, e as dominoDelay } from '../chunks/moments-kit-22-BVC1weQw.js';
import { c as css } from '../chunks/moments-kit-22-BoDKeEkF.js';

function defineDominoRow(tag = 'usa-domino-row') {
    const ctor = defineElement(tag, (Base) => class DominoRow extends Base {
        constructor() {
            super(...arguments);
            this._pressed = false;
            this._set = null;
        }
        static get observedAttributes() {
            return ['pressed', 'count', 'label', 'done-label', 'disabled', 'feel', 'haptics'];
        }
        get pressed() {
            return this._pressed;
        }
        set pressed(v) {
            if (this._set)
                this._set(!!v, false);
            else
                this._pressed = !!v;
        }
        mount() {
            const attr = this.getAttribute('pressed');
            if (attr !== this._seen) {
                this._seen = attr;
                this._pressed = this.flag('pressed');
            }
            const count = Math.round(Math.min(16, Math.max(4, this.num('count', 8))));
            const label = this.str('label', 'Push');
            const done = this.str('done-label', '') || label;
            const btn = make('button', 'usa-umk usa-domino');
            btn.type = 'button';
            btn.disabled = this.flag('disabled');
            const row = make('span', 'usa-domino-row');
            row.setAttribute('aria-hidden', 'true');
            const tiles = Array.from({ length: count }, () => make('i', 'usa-domino-tile'));
            row.append(...tiles);
            const text = make('span', 'usa-domino-label');
            btn.append(row, text);
            this.append(btn);
            const style = typeof getComputedStyle === 'function' ? getComputedStyle(this) : null;
            const px = (name, d) => {
                const v = parseFloat(style?.getPropertyValue(name) || '');
                return Number.isFinite(v) && v > 0 ? v : d;
            };
            const rest = dominoRest(count, px('--usa-domino-gap', 14), px('--usa-domino-height', 36));
            const init = {};
            tiles.forEach((_t, i) => (init[`a${i}`] = this._pressed ? rest[i] : 0));
            let running = false;
            const group = hostSprings(this, init, (v) => {
                tiles.forEach((t, i) => t.style.setProperty('--a', `${Math.round((v[`a${i}`] || 0) * 10) / 10}deg`));
            }, {
                onRest: () => {
                    if (!running)
                        return;
                    running = false;
                    this.emit('complete', { pressed: this._pressed });
                },
            });
            let stopRun;
            const paint = () => {
                btn.setAttribute('aria-pressed', String(this._pressed));
                text.textContent = this._pressed ? done : label;
            };
            const play = (on) => {
                stopRun?.();
                stopRun = undefined;
                if (this.reduced) {
                    group.jump(Object.fromEntries(tiles.map((_t, i) => [`a${i}`, on ? rest[i] : 0])));
                    this.emit('complete', { pressed: on });
                    return;
                }
                running = true;
                // falling: the first tile first; standing up: the last first, quicker
                const order = on ? tiles.map((_t, i) => i) : tiles.map((_t, i) => count - 1 - i);
                let t0 = 0;
                let k = 0;
                stopRun = onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    while (k < order.length && t - t0 >= dominoDelay(k, on ? 90 : 45)) {
                        const i = order[k];
                        group.set({ [`a${i}`]: on ? rest[i] : 0 }, { spring: on ? 'heavy' : 'snappy' });
                        if (on && k === order.length - 1)
                            tick(this, 14);
                        k++;
                    }
                    if (k >= order.length) {
                        stopRun?.();
                        stopRun = undefined;
                    }
                }, this);
            };
            const set = (on, user) => {
                if (on === this._pressed)
                    return;
                this._pressed = on;
                paint();
                play(on);
                if (user)
                    tick(this, 8);
                this.emit('change', { pressed: on });
            };
            this._set = set;
            paint();
            group.jump(init);
            this.listen(btn, 'click', () => set(!this._pressed, true));
            this.onCleanup(() => {
                stopRun?.();
                group.stop();
                btn.remove();
                this._set = null;
            });
        }
    }, { id: 'moments-kit-22', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineDominoRow };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.22.0/dist/widgets/domino-row.js.map