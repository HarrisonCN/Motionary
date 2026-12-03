'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function defineDominoRow(tag = 'usa-domino-row') {
    const ctor = base.defineElement(tag, (Base) => class DominoRow extends Base {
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
            const btn = moments.make('button', 'usa-umk usa-domino');
            btn.type = 'button';
            btn.disabled = this.flag('disabled');
            const row = moments.make('span', 'usa-domino-row');
            row.setAttribute('aria-hidden', 'true');
            const tiles = Array.from({ length: count }, () => moments.make('i', 'usa-domino-tile'));
            row.append(...tiles);
            const text = moments.make('span', 'usa-domino-label');
            btn.append(row, text);
            this.append(btn);
            const style = typeof getComputedStyle === 'function' ? getComputedStyle(this) : null;
            const px = (name, d) => {
                const v = parseFloat(style?.getPropertyValue(name) || '');
                return Number.isFinite(v) && v > 0 ? v : d;
            };
            const rest = momentsKit22$1.dominoRest(count, px('--usa-domino-gap', 14), px('--usa-domino-height', 36));
            const init = {};
            tiles.forEach((_t, i) => (init[`a${i}`] = this._pressed ? rest[i] : 0));
            let running = false;
            const group = microKit16.hostSprings(this, init, (v) => {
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
                stopRun = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    while (k < order.length && t - t0 >= momentsKit22$1.dominoDelay(k, on ? 90 : 45)) {
                        const i = order[k];
                        group.set({ [`a${i}`]: on ? rest[i] : 0 }, { spring: on ? 'heavy' : 'snappy' });
                        if (on && k === order.length - 1)
                            microKit16.tick(this, 14);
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
                    microKit16.tick(this, 8);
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
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDominoRow = defineDominoRow;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/domino-row.cjs.map