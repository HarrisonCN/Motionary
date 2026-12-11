'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

let uid = 0;
const LAMP = { W: '#fff6c8', R: '#ff6a5a', G: '#62f08e', Y: '#ffd84a' };
const PRESETS = ['Fl W 5s', 'Fl(2) W 10s', 'Oc(2) R 8s', 'Iso G 4s', 'LFl W 10s', 'Q W'];
function defineLighthouse(tag = 'usa-lighthouse') {
    const ctor = base.defineElement(tag, (Base) => class Lighthouse extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['light', 'presets', 'breath', 'label', 'disabled'];
        }
        get light() {
            return this._api?.code() ?? quietKit34.parseLight(this.str('light', 'Fl(2) W 10s')).code;
        }
        set light(code) {
            if (this._api)
                this._api.set(String(code));
            else
                this.setAttribute('light', String(code));
        }
        get on() {
            return this._api?.on() ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Lighthouse');
            const presetsAttr = this.str('presets', '').trim();
            const presets = presetsAttr === 'none' ? [] : presetsAttr ? presetsAttr.split('|').map((p) => quietKit34.parseLight(p).code) : PRESETS.map((p) => quietKit34.parseLight(p).code);
            let light = quietKit34.parseLight(this.str('light', 'Fl(2) W 10s'));
            let started = performance.now();
            let on = false;
            let timer = 0;
            let visible = true;
            const root = moments.make('div', 'usa-quiet usa-house');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('div', 'usa-house-stage');
            stage.setAttribute('role', 'img');
            const id = `usa-house-beam-${++uid}`;
            const svg = quietKit34.qSvg('svg', { class: 'usa-house-svg', viewBox: '0 0 240 220', 'aria-hidden': 'true' });
            const defs = quietKit34.qSvg('defs');
            const grad = quietKit34.qSvg('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 });
            grad.append(quietKit34.qSvg('stop', { offset: 0, 'stop-color': '#fff6c8', 'stop-opacity': 0.9 }), quietKit34.qSvg('stop', { offset: 1, 'stop-color': '#fff6c8', 'stop-opacity': 0 }));
            defs.append(grad);
            const beam = quietKit34.qSvg('path', { class: 'usa-house-beam', d: 'M128 58 L240 30 L240 90 Z', fill: `url(#${id})` });
            // the same beam mirrored to the left, so its gradient also fades away from the lamp
            const beamL = quietKit34.qSvg('path', { class: 'usa-house-beam', d: 'M128 58 L240 30 L240 90 Z', fill: `url(#${id})`, transform: 'matrix(-1 0 0 1 240 0)' });
            const rock = quietKit34.qSvg('path', { d: 'M70 200 Q90 170 120 172 Q160 170 176 200 Z', fill: '#3a3a40' });
            const tower = quietKit34.qSvg('path', { d: 'M104 172 L110 72 L130 72 L136 172 Z', fill: '#f2efe8' });
            const stripes = quietKit34.qSvg('path', { d: 'M106 140 L134 140 L135 154 L105 154 Z M108 104 L132 104 L133 118 L107 118 Z', fill: '#c8443a' });
            const gallery = quietKit34.qSvg('rect', { x: 104, y: 68, width: 32, height: 5, rx: 1, fill: '#2a2d34' });
            const lamp = quietKit34.qSvg('rect', { class: 'usa-house-lamp', x: 111, y: 50, width: 18, height: 18, rx: 2 });
            const roof = quietKit34.qSvg('path', { d: 'M108 50 L120 38 L132 50 Z', fill: '#2a2d34' });
            svg.append(defs, beam, beamL, rock, tower, stripes, gallery, lamp, roof);
            const sea1 = moments.make('span', 'usa-house-sea');
            const sea2 = moments.make('span', 'usa-house-sea');
            sea1.setAttribute('aria-hidden', 'true');
            sea2.setAttribute('aria-hidden', 'true');
            stage.append(svg, sea1, sea2);
            const code = moments.make('div', 'usa-house-code usa-quiet-mono');
            const words = moments.make('div', 'usa-quiet-note');
            const list = moments.make('div', 'usa-quiet-row');
            list.setAttribute('role', 'radiogroup');
            list.setAttribute('aria-label', 'Light');
            const radios = presets.map((p) => {
                const b = moments.make('button', 'usa-quiet-pill usa-quiet-mono', p);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.code = p;
                b.setAttribute('aria-label', `${p}: ${quietKit34.lightWords(quietKit34.parseLight(p))}`);
                if (disabled)
                    b.disabled = true;
                list.append(b);
                return b;
            });
            root.append(stage, code, words);
            if (radios.length)
                root.append(list);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 5000);
            const draw = () => {
                const w = quietKit34.lightWords(light);
                code.textContent = light.code;
                words.textContent = w;
                stage.setAttribute('aria-label', `${label}: ${w}`);
                const colour = LAMP[light.color[0]] ?? LAMP.W;
                root.style.setProperty('--lamp', colour);
                for (const s of grad.querySelectorAll('stop'))
                    s.setAttribute('stop-color', colour);
                const hit = radios.find((b) => b.dataset.code === light.code);
                radios.forEach((b) => {
                    b.setAttribute('aria-checked', String(b === hit));
                    b.tabIndex = b === hit || (!hit && b === radios[0]) ? 0 : -1;
                });
            };
            const show = () => {
                const next = quietKit34.lightOn(performance.now() - started, light);
                if (next !== on) {
                    on = next;
                    root.toggleAttribute('data-on', on);
                }
            };
            const run = () => {
                clearInterval(timer);
                timer = 0;
                if (!visible)
                    return;
                show();
                timer = window.setInterval(show, 40);
            };
            const set = (c) => {
                const next = quietKit34.parseLight(c);
                if (next.code === light.code)
                    return;
                light = next;
                started = performance.now();
                draw();
                show();
                this.emit('change', { code: light.code, words: quietKit34.lightWords(light) });
            };
            this._api = { code: () => light.code, set, on: () => on };
            draw();
            run();
            radios.forEach((b) => this.listen(b, 'click', () => {
                set(b.dataset.code || '');
                microKit16.tick(this, 4);
            }));
            this.listen(list, 'keydown', (e) => {
                const i = radios.indexOf(e.target);
                if (i < 0)
                    return;
                const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                if (!(e.key in by))
                    return;
                e.preventDefault();
                const b = radios[(i + by[e.key] + radios.length) % radios.length];
                set(b.dataset.code || '');
                b.focus();
            });
            this.inView((v) => {
                visible = v;
                run();
            });
            this.onCleanup(() => {
                clearInterval(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLighthouse = defineLighthouse;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/lighthouse.cjs.map