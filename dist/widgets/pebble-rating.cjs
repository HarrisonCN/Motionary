'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function definePebbleRating(tag = 'usa-pebble-rating') {
    const ctor = base.defineElement(tag, (Base) => class PebbleRating extends Base {
        constructor() {
            super(...arguments);
            this._value = 0;
            this._set = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'readonly', 'disabled', 'show-value', 'feel', 'haptics'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            if (this._set)
                this._set(Number(v), false);
            else
                this._value = Math.max(0, Math.round(Number(v)) || 0);
        }
        mount() {
            const max = Math.round(Math.min(8, Math.max(3, this.num('max', 5))));
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                this._value = this.num('value', 0);
            }
            this._value = momentsKit22$1.stepRating(this._value, max);
            const readonly = this.flag('readonly');
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Rating');
            const root = moments.make('div', 'usa-umk usa-pebble');
            root.setAttribute('role', 'slider');
            root.setAttribute('aria-label', label);
            root.setAttribute('aria-valuemin', '0');
            root.setAttribute('aria-valuemax', String(max));
            if (readonly)
                root.setAttribute('aria-readonly', 'true');
            if (disabled)
                root.setAttribute('aria-disabled', 'true');
            else
                root.tabIndex = 0;
            const pile = moments.make('div', 'usa-pebble-cairn');
            pile.setAttribute('aria-hidden', 'true');
            const base$1 = 64;
            const plan = momentsKit22$1.cairn(max, base$1);
            const top = plan[plan.length - 1];
            pile.style.height = `${Math.ceil(top.y + top.h / 2 + 4)}px`;
            const stones = plan.map((p, i) => {
                const s = moments.make('span', 'usa-pebble-stone');
                s.dataset.level = String(i + 1);
                s.style.width = `${p.w}px`;
                s.style.height = `${p.h}px`;
                s.style.setProperty('--x', `${p.x}px`);
                s.style.setProperty('--y', `${Math.round((p.y - p.h / 2) * 10) / 10}px`);
                s.style.setProperty('--rot', `${(i % 2 ? -1 : 1) * (2 + (i % 3))}deg`);
                pile.append(s);
                return s;
            });
            const ground = moments.make('span', 'usa-pebble-ground');
            ground.setAttribute('aria-hidden', 'true');
            root.append(pile, ground);
            const shown = this.flag('show-value') ? moments.make('span', 'usa-pebble-value') : null;
            if (shown) {
                shown.setAttribute('aria-hidden', 'true');
                root.append(shown);
            }
            this.append(root);
            // d<i>: how far stone i still has to fall (px above its place); 0 at rest
            const init = {};
            stones.forEach((_s, i) => (init[`d${i}`] = 0));
            const group = microKit16.hostSprings(this, init, (v) => {
                stones.forEach((s, i) => s.style.setProperty('--drop', `${Math.round(-(v[`d${i}`] || 0) * 10) / 10}px`));
            });
            let stopDrop;
            const paint = () => {
                root.setAttribute('aria-valuenow', String(this._value));
                root.setAttribute('aria-valuetext', `${this._value} of ${max}`);
                stones.forEach((s, i) => s.toggleAttribute('data-on', i < this._value));
                if (shown)
                    shown.textContent = `${this._value} / ${max}`;
            };
            const drop = (from, to) => {
                stopDrop?.();
                stopDrop = undefined;
                if (this.reduced)
                    return group.jump(Object.fromEntries(stones.map((_s, i) => [`d${i}`, 0])));
                if (to > from) {
                    // the new stones wait above the stack and fall one after another, 90 ms apart
                    const jumpTo = {};
                    for (let i = from; i < to; i++)
                        jumpTo[`d${i}`] = 46 + (i - from) * 6;
                    group.jump(jumpTo);
                    let t0 = 0;
                    let next = from;
                    stopDrop = base.onFrame((t) => {
                        if (!t0)
                            t0 = t;
                        while (next < to && t - t0 >= (next - from) * 90) {
                            group.set({ [`d${next}`]: 0 }, { spring: 'pop' });
                            next++;
                        }
                        if (next >= to) {
                            stopDrop?.();
                            stopDrop = undefined;
                        }
                    }, this);
                }
                else {
                    // the stones above the new level lift off a little as they go
                    const lift = {};
                    for (let i = to; i < from; i++)
                        lift[`d${i}`] = 10;
                    group.jump(lift);
                    group.set(Object.fromEntries(Object.keys(lift).map((k) => [k, 0])), { spring: 'settle' });
                }
            };
            const set = (v, user) => {
                const k = momentsKit22$1.stepRating(v, max);
                if (k === this._value)
                    return;
                const from = this._value;
                this._value = k;
                paint();
                drop(from, k);
                if (user)
                    microKit16.tick(this, k > from ? [6, 40, 6] : 8);
                this.emit('change', { value: k });
            };
            this._set = set;
            paint();
            const locked = () => readonly || disabled;
            this.listen(root, 'click', (e) => {
                if (locked())
                    return;
                const s = e.target.closest?.('.usa-pebble-stone');
                if (s) {
                    const lv = Number(s.dataset.level);
                    set(lv === this._value ? lv - 1 : lv, true);
                    return;
                }
                // a tap above the stack adds a stone, on the ground takes the top one away
                const r = pile.getBoundingClientRect();
                if (r.height && e.clientY)
                    set(this._value + (e.clientY < r.top + r.height / 2 ? 1 : -1), true);
            });
            this.listen(root, 'keydown', (e) => {
                if (locked())
                    return;
                const keys = { ArrowRight: this._value + 1, ArrowUp: this._value + 1, ArrowLeft: this._value - 1, ArrowDown: this._value - 1, Home: 0, End: max, PageUp: max, PageDown: 0 };
                let to = keys[e.key];
                if (to === undefined && /^[0-9]$/.test(e.key))
                    to = Number(e.key);
                if (to === undefined)
                    return;
                e.preventDefault();
                set(to, true);
            });
            this.onCleanup(() => {
                stopDrop?.();
                group.stop();
                root.remove();
                this._set = null;
            });
        }
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePebbleRating = definePebbleRating;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/pebble-rating.cjs.map