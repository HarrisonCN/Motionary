'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function defineNixieTube(tag = 'usa-nixie-tube') {
    const ctor = base.defineElement(tag, (Base) => class NixieTube extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'clock', 'hide-seconds', 'hour12', 'label', 'roll'];
        }
        get value() {
            return this._api?.value() ?? this.str('value');
        }
        set value(v) {
            if (this._api)
                this._api.set(String(v ?? ''));
            else
                this.setAttribute('value', String(v ?? ''));
        }
        changed(name) {
            // a new value rolls the digits on the tubes there are; anything else rebuilds them
            if (name === 'value' && this._api && !this.flag('clock'))
                this._api.set(this.str('value'));
            else
                super.changed(name);
        }
        mount() {
            const clock = this.flag('clock');
            const secs = !this.flag('hide-seconds');
            const h12 = this.flag('hour12');
            const rollMs = Math.max(0, this.num('roll', 320));
            const label = this.str('label');
            const root = moments.make('div', 'usa-gadget usa-nixie');
            root.setAttribute('role', 'img');
            this.append(root);
            let cells = [];
            let value = '';
            let layout = '\u0000';
            const build = (chars) => {
                root.replaceChildren();
                cells = chars.map((c) => {
                    if (c === ':' || c === '.') {
                        const el = moments.make('span', 'usa-nixie-sep');
                        if (c === '.')
                            el.toggleAttribute('data-dot', true);
                        for (let i = 0; i < (c === ':' ? 2 : 1); i++)
                            el.append(moments.make('i'));
                        el.setAttribute('aria-hidden', 'true');
                        root.append(el);
                        return { kind: 'sep', el, ch: c };
                    }
                    const el = moments.make('span', 'usa-nixie-tube');
                    el.setAttribute('aria-hidden', 'true');
                    // the cathodes stand one behind another; 1 is at the front and 0 at the back, as in the real tubes
                    const digits = Array.from({ length: 10 }, (_, d) => moments.make('span', 'usa-nixie-digit', String(d)));
                    [1, 6, 2, 7, 5, 0, 4, 9, 8, 3].reverse().forEach((d) => el.append(digits[d]));
                    root.append(el);
                    return { kind: 'digit', el, digits, lit: -1 };
                });
            };
            const light = (c, d) => {
                if (c.kind !== 'digit' || c.lit === d)
                    return;
                if (c.lit >= 0)
                    c.digits[c.lit].removeAttribute('data-on');
                if (d >= 0)
                    c.digits[d].setAttribute('data-on', '');
                c.lit = d;
            };
            const name = () => root.setAttribute('aria-label', `${label ? `${label} ` : ''}${value}`.trim());
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const set = (next, quiet = false) => {
                const chars = gadgetKit26.nixieCells(next);
                const shape = chars.map((c) => (c === ':' || c === '.' ? c : 'd')).join('');
                const same = shape === layout;
                layout = shape;
                const prev = value;
                value = next;
                name();
                stopLoop();
                if (!same)
                    build(chars);
                const targets = chars.map((c) => (/[0-9]/.test(c) ? Number(c) : -1));
                if (!same || this.reduced || rollMs === 0) {
                    cells.forEach((c, i) => light(c, targets[i]));
                }
                else {
                    // tubes that change flick through the digits between, each a little after the one to its left
                    const from = cells.map((c) => (c.kind === 'digit' ? c.lit : -1));
                    let t0 = 0;
                    loop = base.onFrame((t) => {
                        if (!t0)
                            t0 = t;
                        let done = true;
                        let k = 0;
                        cells.forEach((c, i) => {
                            if (c.kind !== 'digit')
                                return;
                            const to = targets[i];
                            if (to < 0 || from[i] < 0 || from[i] === to)
                                return light(c, to);
                            const s = t - t0 - k++ * 40;
                            if (s < 0)
                                return void (done = false);
                            const d = gadgetKit26.nixieRoll(from[i], to, s, rollMs);
                            light(c, d);
                            if (s < rollMs)
                                done = false;
                        });
                        if (done)
                            stopLoop();
                    }, this);
                }
                if (!quiet && prev !== next)
                    this.emit('change', { value: next });
            };
            this._api = { set: (v) => set(v), value: () => value };
            let timer = 0;
            if (clock) {
                const now = () => gadgetKit26.clockDigits(new Date(), secs, h12);
                set(now(), true);
                // tick on the turn of each second
                const next = () => {
                    timer = window.setTimeout(() => {
                        set(now());
                        next();
                    }, 1000 - (Date.now() % 1000) + 5);
                };
                next();
            }
            else
                set(this.str('value'), true);
            this.onCleanup(() => {
                stopLoop();
                clearTimeout(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineNixieTube = defineNixieTube;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/nixie-tube.cjs.map