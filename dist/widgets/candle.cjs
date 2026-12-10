'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-D9QmeUkb.cjs');

function defineCandle(tag = 'usa-candle') {
    const ctor = base.defineElement(tag, (Base) => class Candle extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['out', 'burn', 'height', 'breath', 'label', 'disabled', 'haptics'];
        }
        get lit() {
            return this._api?.lit() ?? !this.flag('out');
        }
        get wax() {
            return this._api?.wax() ?? Math.min(1, Math.max(0, this.num('height', 1)));
        }
        light() {
            this._api?.set(true);
        }
        blowOut() {
            this._api?.set(false);
        }
        mount() {
            const disabled = this.flag('disabled');
            const burn = Math.max(0.1, this.num('burn', 60));
            const label = this.str('label', 'Candle');
            let wax = Math.min(1, Math.max(0, this.num('height', 1)));
            let lit = !this.flag('out') && wax > 0;
            let last = performance.now();
            const root = moments.make('div', 'usa-quiet usa-candle');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('button', 'usa-candle-stage');
            stage.type = 'button';
            if (disabled)
                stage.disabled = true;
            const glow = moments.make('span', 'usa-candle-glow');
            const body = moments.make('span', 'usa-candle-body');
            const wick = moments.make('span', 'usa-candle-wick');
            const flicker = moments.make('span', 'usa-candle-flicker');
            const flame = moments.make('span', 'usa-candle-flame');
            flicker.append(flame);
            body.append(wick, flicker);
            const dish = moments.make('span', 'usa-candle-dish');
            for (const el of [glow, body, dish])
                el.setAttribute('aria-hidden', 'true');
            stage.append(glow, body, dish);
            const note = moments.make('span', 'usa-quiet-note');
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(stage, note, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 3000);
            const draw = () => {
                root.toggleAttribute('data-lit', lit);
                root.style.setProperty('--h', String(Math.round(wax * 1000) / 1000));
                stage.setAttribute('aria-label', `${label}, ${lit ? 'lit' : 'out'}. ${lit ? 'Blow out' : 'Light'}`);
                stage.setAttribute('aria-pressed', String(lit));
                note.textContent = wax <= 0 ? 'Burnt down' : `${Math.round(wax * 100)}% wax${lit ? `, about ${Math.ceil((wax * burn))} min left` : ''}`;
            };
            const smoke = () => {
                if (this.reduced)
                    return;
                for (let i = 0; i < 3; i++) {
                    const p = moments.make('span', 'usa-candle-smoke');
                    p.setAttribute('aria-hidden', 'true');
                    p.style.bottom = `${Math.round(wax * 110) + 14 + 26}px`;
                    p.style.setProperty('--dx', `${(i - 1) * 8 + 4}px`);
                    p.style.animationDelay = `${i * 140}ms`;
                    stage.append(p);
                    setTimeout(() => p.remove(), 2200 + i * 140);
                }
            };
            const set = (on, reason = 'blown') => {
                if (on && wax <= 0)
                    return;
                if (on === lit)
                    return;
                lit = on;
                last = performance.now();
                draw();
                microKit16.tick(this, 6);
                if (lit) {
                    status.textContent = `${label} lit`;
                    this.emit('light', {});
                }
                else {
                    smoke();
                    status.textContent = reason === 'burnt' ? `${label} burnt down` : `${label} blown out`;
                    this.emit('out', { reason });
                }
            };
            this._api = { lit: () => lit, wax: () => wax, set: (on) => set(on) };
            draw();
            const burner = window.setInterval(() => {
                const t = performance.now();
                if (lit) {
                    wax = quietKit34.waxAfter(wax, t - last, burn);
                    if (wax <= 0)
                        set(false, 'burnt');
                    else
                        draw();
                }
                last = t;
            }, 1000);
            this.listen(stage, 'click', () => {
                if (!disabled)
                    set(!lit);
            });
            // a draft: how fast the pointer crosses the stage leans the flame, then it settles
            let px = 0, pt = 0, settle = 0;
            this.listen(stage, 'pointermove', (e) => {
                const t = e.timeStamp || performance.now();
                if (pt && lit && !this.reduced) {
                    const vx = (e.clientX - px) / Math.max(8, t - pt);
                    if (Math.abs(vx) > 0.4) {
                        flame.style.setProperty('--lean', `${quietKit34.flameLean(vx)}deg`);
                        clearTimeout(settle);
                        settle = window.setTimeout(() => flame.style.setProperty('--lean', '0deg'), 260);
                    }
                }
                px = e.clientX;
                pt = t;
            });
            this.listen(stage, 'pointerleave', () => (pt = 0));
            this.onCleanup(() => {
                clearInterval(burner);
                clearTimeout(settle);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCandle = defineCandle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/candle.cjs.map