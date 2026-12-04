'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

const SVG = 'http://www.w3.org/2000/svg';
function defineTideProgress(tag = 'usa-tide-progress') {
    const ctor = base.defineElement(tag, (Base) => class TideProgress extends Base {
        constructor() {
            super(...arguments);
            this._value = 0;
            this._max = 100;
            this._seen = {};
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'shape', 'label', 'hide-value'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            this._value = Number.isFinite(Number(v)) ? Number(v) : 0;
            this._api?.(true);
        }
        get max() {
            return this._max;
        }
        set max(v) {
            this._max = Number(v) > 0 ? Number(v) : 100;
            this._api?.(true);
        }
        /** `value` and `max` move the water in place; the other attributes re-render it. */
        changed(name) {
            if (this._api && (name === 'value' || name === 'max')) {
                this.readNumbers();
                return this._api(true);
            }
            super.changed(name);
        }
        readNumbers() {
            const v = this.getAttribute('value');
            if (v !== this._seen.value) {
                this._seen.value = v;
                this._value = this.num('value', 0);
            }
            const m = this.getAttribute('max');
            if (m !== this._seen.max) {
                this._seen.max = m;
                const n = this.num('max', 100);
                this._max = n > 0 ? n : 100;
            }
        }
        mount() {
            this.readNumbers();
            const bar = this.str('shape', 'circle') === 'bar';
            const W = bar ? 300 : 100;
            const H = bar ? 40 : 100;
            const root = moments.make('div', 'usa-umk usa-tide');
            root.dataset.shape = bar ? 'bar' : 'circle';
            root.setAttribute('role', 'progressbar');
            root.setAttribute('aria-label', this.str('label', 'Progress'));
            root.setAttribute('aria-valuemin', '0');
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            svg.setAttribute('preserveAspectRatio', 'none');
            svg.setAttribute('aria-hidden', 'true');
            const id = microKit16.uid('usa-tide-clip');
            const defs = document.createElementNS(SVG, 'defs');
            const clip = document.createElementNS(SVG, 'clipPath');
            clip.id = id;
            const shapeEl = (cls) => {
                if (bar) {
                    const r = document.createElementNS(SVG, 'rect');
                    r.setAttribute('x', '1');
                    r.setAttribute('y', '1');
                    r.setAttribute('width', String(W - 2));
                    r.setAttribute('height', String(H - 2));
                    r.setAttribute('rx', String((H - 2) / 2));
                    if (cls)
                        r.setAttribute('class', cls);
                    return r;
                }
                const c = document.createElementNS(SVG, 'circle');
                c.setAttribute('cx', '50');
                c.setAttribute('cy', '50');
                c.setAttribute('r', '47');
                if (cls)
                    c.setAttribute('class', cls);
                return c;
            };
            clip.append(shapeEl(''));
            defs.append(clip);
            const g = document.createElementNS(SVG, 'g');
            g.setAttribute('clip-path', `url(#${id})`);
            const ground = shapeEl('usa-tide-ground');
            const back = document.createElementNS(SVG, 'path');
            back.setAttribute('class', 'usa-tide-back');
            const front = document.createElementNS(SVG, 'path');
            front.setAttribute('class', 'usa-tide-front');
            g.append(ground, back, front);
            svg.append(defs, g, shapeEl('usa-tide-rim'));
            root.append(svg);
            const text = moments.make('span', 'usa-tide-value');
            text.setAttribute('aria-hidden', 'true');
            if (!this.flag('hide-value'))
                root.append(text);
            this.append(root);
            let level = momentsKit22$1.tideLevel(this._value, this._max);
            let phase = 0;
            let extra = 0;
            let prev = level;
            const base$1 = bar ? 2.2 : 3.2;
            const draw = () => {
                const amp = this.reduced ? 0 : base$1 + extra;
                front.setAttribute('d', momentsKit22$1.wavePath(level, amp, phase, W, H, bar ? 3 : 1.5));
                back.setAttribute('d', momentsKit22$1.wavePath(level, amp * 0.8, phase * 0.7 + 2.1, W, H, bar ? 2.4 : 1.2));
            };
            const group = microKit16.hostSprings(this, { l: level }, (v) => {
                level = Math.max(0, Math.min(1, v.l));
                draw();
            });
            let visible = true;
            let stop;
            const rest = () => {
                stop?.();
                stop = undefined;
            };
            const run = () => {
                if (stop || !visible || this.reduced)
                    return;
                stop = base.onFrame((_t, dt) => {
                    const s = Math.max(1, dt) / 1000;
                    // the water's speed sets how much it sloshes; it calms over about a second
                    extra = Math.max(momentsKit22$1.slosh((level - prev) / s), extra * Math.exp(-s * 2.2));
                    prev = level;
                    phase += s * 2.4;
                    draw();
                }, this);
            };
            this.inView((v) => {
                visible = v;
                if (v)
                    run();
                else
                    rest();
            });
            let full = level >= 1;
            const update = (user) => {
                const target = momentsKit22$1.tideLevel(this._value, this._max);
                const pct = Math.round(target * 100);
                root.setAttribute('aria-valuemax', String(this._max));
                root.setAttribute('aria-valuenow', String(Math.min(this._max, Math.max(0, this._value))));
                root.setAttribute('aria-valuetext', `${pct}%`);
                text.textContent = `${pct}%`;
                if (this.reduced || !user)
                    group.jump({ l: target });
                else
                    group.set({ l: target }, { spring: 'smooth' });
                if (target >= 1 && !full) {
                    full = true;
                    if (user)
                        this.emit('complete', { value: this._value });
                }
                else if (target < 1)
                    full = false;
            };
            this._api = update;
            update(false);
            draw();
            run();
            this.onCleanup(() => {
                rest();
                group.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTideProgress = defineTideProgress;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/tide-progress.cjs.map