'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

function defineHouseplant(tag = 'usa-houseplant') {
    const ctor = base.defineElement(tag, (Base) => class Houseplant extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['moisture', 'dry-hours', 'speed', 'leaves', 'name', 'breath', 'disabled', 'haptics'];
        }
        get moisture() {
            return this._api?.moisture() ?? this.num('moisture', 0.7);
        }
        get state() {
            return quietKit34.soilWord(this.moisture);
        }
        water(amount = 0.35) {
            this._api?.water(amount);
        }
        mount() {
            const disabled = this.flag('disabled');
            const dryHours = Math.max(0.001, this.num('dry-hours', 72));
            const speed = Math.max(0, this.num('speed', 1));
            const count = Math.min(9, Math.max(3, Math.round(this.num('leaves', 7))));
            const name = this.str('name', 'Plant');
            let m = Math.min(1.4, Math.max(0, this.num('moisture', 0.7)));
            let word = quietKit34.soilWord(m);
            let last = performance.now();
            const root = moments.make('div', 'usa-quiet usa-plant');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('div', 'usa-plant-stage');
            const svg = quietKit34.qSvg('svg', { class: 'usa-plant-svg', viewBox: '0 0 150 190', 'aria-hidden': 'true' });
            const sway = quietKit34.qSvg('g', { class: 'usa-plant-sway' });
            sway.append(quietKit34.qSvg('path', { class: 'usa-plant-stem', d: 'M75 134 C74 100 77 70 75 30' }));
            for (let i = 0; i < count; i++) {
                // leaves alternate sides up the stem, smaller toward the top
                const left = i % 2 === 0;
                const y = 122 - i * (88 / count);
                const s = 1 - i / (count * 1.6);
                const len = 38 * s, wid = 14 * s;
                const d = left
                    ? `M75 ${y} q${-len * 0.5} ${-wid * 1.3} ${-len} ${-wid * 0.4} q${len * 0.45} ${wid * 0.9} ${len} ${wid * 0.4}Z`
                    : `M75 ${y} q${len * 0.5} ${-wid * 1.3} ${len} ${-wid * 0.4} q${-len * 0.45} ${wid * 0.9} ${-len} ${wid * 0.4}Z`;
                sway.append(quietKit34.qSvg('path', { class: 'usa-plant-leaf', 'data-side': left ? 'l' : 'r', d }));
            }
            const pot = quietKit34.qSvg('path', { class: 'usa-plant-pot', d: 'M42 132 L108 132 L100 186 L50 186 Z' });
            const rim = quietKit34.qSvg('rect', { class: 'usa-plant-pot', x: 38, y: 126, width: 74, height: 12, rx: 3 });
            const soil = quietKit34.qSvg('ellipse', { class: 'usa-plant-soil', cx: 75, cy: 128, rx: 33, ry: 4 });
            svg.append(sway, pot, rim, soil);
            stage.append(svg);
            const meter = moments.make('div', 'usa-plant-meter');
            meter.setAttribute('role', 'meter');
            meter.setAttribute('aria-label', `${name} soil moisture`);
            meter.setAttribute('aria-valuemin', '0');
            meter.setAttribute('aria-valuemax', '100');
            meter.append(moments.make('i'));
            const row = moments.make('div', 'usa-quiet-row');
            const btn = moments.make('button', 'usa-quiet-pill', 'Water');
            btn.type = 'button';
            btn.setAttribute('aria-label', `Water the ${name.toLowerCase()}`);
            if (disabled)
                btn.disabled = true;
            const note = moments.make('span', 'usa-quiet-note');
            row.append(btn, note);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(stage, meter, row, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 4500);
            const words = { dry: 'Dry, needs water', thirsty: 'Thirsty', moist: 'Happy', wet: 'Just watered', soggy: 'Soggy, let it drain' };
            const draw = () => {
                const w = quietKit34.soilWord(m);
                root.style.setProperty('--m', String(Math.round(m * 100) / 100));
                root.style.setProperty('--droop', String(quietKit34.leafDroop(m)));
                root.toggleAttribute('data-thirsty', m < 0.35);
                root.toggleAttribute('data-soggy', m > 1);
                meter.setAttribute('aria-valuenow', String(Math.round(Math.min(1, m) * 100)));
                meter.setAttribute('aria-valuetext', `${Math.round(Math.min(1, m) * 100)}%, ${w}`);
                note.textContent = words[w];
                if (w !== word) {
                    const was = word;
                    word = w;
                    if (w === 'thirsty' && (was === 'moist' || was === 'wet')) {
                        status.textContent = `${name} is thirsty`;
                        this.emit('thirsty', { moisture: m });
                    }
                    else if (w === 'dry')
                        status.textContent = `${name} is dry`;
                }
            };
            const drops = () => {
                if (this.reduced)
                    return;
                for (let i = 0; i < 6; i++) {
                    const d = moments.make('span', 'usa-plant-drop');
                    d.setAttribute('aria-hidden', 'true');
                    d.style.left = `${50 + Math.round(Math.random() * 44)}px`;
                    d.style.animationDelay = `${i * 70}ms`;
                    stage.append(d);
                    setTimeout(() => d.remove(), 900 + i * 70);
                }
            };
            const water = (amount) => {
                if (disabled)
                    return;
                m = Math.min(1.4, m + Math.max(0, Number.isFinite(amount) ? amount : 0.35));
                last = performance.now();
                drops();
                draw();
                microKit16.tick(this, 6);
                status.textContent = m > 1 ? `${name} watered, too much: soggy` : `${name} watered`;
                this.emit('water', { moisture: Math.round(m * 100) / 100 });
            };
            this._api = { moisture: () => m, water };
            draw();
            const dryer = window.setInterval(() => {
                const t = performance.now();
                const next = quietKit34.soilAfter(m, t - last, dryHours, speed);
                last = t;
                if (next !== m) {
                    m = next;
                    draw();
                }
            }, 1000);
            this.listen(btn, 'click', () => water(0.35));
            this.onCleanup(() => {
                clearInterval(dryer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineHouseplant = defineHouseplant;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/houseplant.cjs.map