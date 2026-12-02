'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function defineFlipCoin(tag = 'usa-flip-coin') {
    const ctor = base.defineElement(tag, (Base) => class FlipCoin extends Base {
        constructor() {
            super(...arguments);
            this._value = 'heads';
            this._toss = null;
        }
        static get observedAttributes() {
            return ['value', 'heads', 'tails', 'heads-label', 'tails-label', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._value;
        }
        toss(side) {
            this._toss?.(side === undefined ? undefined : momentsKit22$1.parseSide(side));
        }
        mount() {
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                this._value = momentsKit22$1.parseSide(attr);
            }
            const words = { heads: this.str('heads-label', 'Heads'), tails: this.str('tails-label', 'Tails') };
            const wrap = moments.make('div', 'usa-umk usa-coin-wrap');
            const btn = moments.make('button', 'usa-coin');
            btn.type = 'button';
            btn.disabled = this.flag('disabled');
            btn.setAttribute('aria-label', this.str('label', 'Toss a coin'));
            const shadow = moments.make('span', 'usa-coin-shadow');
            const body = moments.make('span', 'usa-coin-body');
            body.append(moments.make('span', 'usa-coin-face usa-coin-heads', this.str('heads', 'H')), moments.make('span', 'usa-coin-face usa-coin-tails', this.str('tails', 'T')));
            shadow.setAttribute('aria-hidden', 'true');
            body.setAttribute('aria-hidden', 'true');
            btn.append(shadow, body);
            const result = moments.make('span', 'usa-coin-result');
            result.setAttribute('aria-hidden', 'true');
            const status = base.srText('');
            status.setAttribute('role', 'status');
            wrap.append(btn, result, status);
            this.append(wrap);
            let rot = this._value === 'tails' ? 180 : 0;
            const pose = (y, r, sq = 1) => {
                body.style.setProperty('--y', `${Math.round(y * 10) / 10}px`);
                body.style.setProperty('--r', `${Math.round(r * 10) / 10}deg`);
                body.style.setProperty('--sq', String(Math.round(sq * 1000) / 1000));
                // the shadow is smallest at the top of the throw
                shadow.style.setProperty('--sh', String(Math.round((1 + y / 260) * 1000) / 1000));
            };
            const show = () => (result.textContent = words[this._value]);
            let stop;
            const land = () => {
                this._value = momentsKit22$1.coinSide(rot);
                show();
                status.textContent = words[this._value];
                this.emit('flip', { value: this._value });
            };
            const toss = (forced) => {
                if (stop)
                    return;
                const side = forced ?? (Math.random() < 0.5 ? 'heads' : 'tails');
                const from = rot;
                const to = momentsKit22$1.coinRotation(rot, side, 4 + Math.floor(Math.random() * 2));
                if (this.reduced) {
                    rot = to;
                    pose(0, rot);
                    land();
                    return;
                }
                status.textContent = '';
                const size = body.offsetHeight || 84;
                const height = size * 1.25;
                const dur = 820;
                let t0 = 0;
                stop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const p = Math.min(1, (t - t0) / dur);
                    if (p < 1) {
                        // up and down on a parabola, spinning fast at first and slowing into the catch
                        const y = -height * 4 * p * (1 - p);
                        const e = 1 - Math.pow(1 - p, 2.2);
                        pose(y, from + (to - from) * e);
                        return;
                    }
                    // the landing: a short squash that springs back
                    const q = Math.min(1, (t - t0 - dur) / 220);
                    const sq = 1 - Math.sin(q * Math.PI) * 0.12 * (1 - q);
                    rot = to;
                    pose(0, rot, sq);
                    if (q >= 1) {
                        stop?.();
                        stop = undefined;
                        pose(0, rot);
                        land();
                    }
                }, this);
            };
            this._toss = toss;
            pose(0, rot);
            show();
            this.listen(btn, 'click', () => {
                microKit16.tick(this, 10);
                toss();
            });
            this.onCleanup(() => {
                stop?.();
                stop = undefined;
                wrap.remove();
                this._toss = null;
            });
        }
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFlipCoin = defineFlipCoin;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/flip-coin.cjs.map