'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

let uid = 0;
function defineLavaLamp(tag = 'usa-lava-lamp') {
    const ctor = base.defineElement(tag, (Base) => class LavaLamp extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['off', 'blobs', 'seed', 'speed', 'breath', 'label', 'disabled', 'haptics'];
        }
        get on() {
            return this._api?.on() ?? !this.flag('off');
        }
        toggle(on) {
            this._api?.set(on === undefined ? !this.on : !!on);
        }
        mount() {
            const disabled = this.flag('disabled');
            const speed = Math.min(20, Math.max(0.1, this.num('speed', 1)));
            const label = this.str('label', 'Lava lamp');
            let on = !this.flag('off');
            let blobs = quietKit34.lavaInit(this.num('blobs', 5), this.num('seed', 7));
            let warm = false;
            let visible = true;
            let raf = 0;
            let last = 0;
            const root = moments.make('div', 'usa-quiet usa-lava');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const halo = moments.make('span', 'usa-lava-halo');
            halo.setAttribute('aria-hidden', 'true');
            const id = `usa-lava-goo-${++uid}`;
            const clip = `usa-lava-clip-${uid}`;
            const W = 120, H = 230;
            // the glass is a cone: narrow at the cap (y 30), wide at the base (y 190)
            const glassPath = 'M44 30 L76 30 L96 190 L24 190 Z';
            const svg = quietKit34.qSvg('svg', { class: 'usa-lava-glass', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
            const defs = quietKit34.qSvg('defs');
            const filter = quietKit34.qSvg('filter', { id, x: '-20%', y: '-20%', width: '140%', height: '140%' });
            filter.append(quietKit34.qSvg('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 5, result: 'b' }), quietKit34.qSvg('feColorMatrix', { in: 'b', mode: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9' }));
            const cp = quietKit34.qSvg('clipPath', { id: clip });
            cp.append(quietKit34.qSvg('path', { d: glassPath }));
            defs.append(filter, cp);
            const liquid = quietKit34.qSvg('path', { class: 'usa-lava-liquid', d: glassPath });
            const bulb = quietKit34.qSvg('ellipse', { class: 'usa-lava-bulb', cx: 60, cy: 192, rx: 30, ry: 6 });
            const wax = quietKit34.qSvg('g', { class: 'usa-lava-wax', filter: `url(#${id})`, 'clip-path': `url(#${clip})` });
            const pool = quietKit34.qSvg('ellipse', { cx: 60, cy: 190, rx: 38, ry: 12 });
            const circles = blobs.map(() => quietKit34.qSvg('circle', { cx: 60, cy: 180, r: 10 }));
            wax.append(pool, ...circles);
            const cap = quietKit34.qSvg('path', { class: 'usa-lava-cap', d: 'M42 30 L78 30 L70 6 Q60 0 50 6 Z' });
            const base$1 = quietKit34.qSvg('path', { class: 'usa-lava-base', d: 'M24 190 L96 190 L104 224 L16 224 Z' });
            svg.append(defs, liquid, bulb, wax, cap, base$1);
            const row = moments.make('div', 'usa-quiet-row');
            const btn = moments.make('button', 'usa-quiet-pill');
            btn.type = 'button';
            if (disabled)
                btn.disabled = true;
            const note = moments.make('span', 'usa-quiet-note');
            row.append(btn, note);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(halo, svg, row, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 6000);
            const placeAt = (b) => {
                // across the cone at this height
                const top = 30, bottom = 190;
                const y = top + b.y * (bottom - top);
                const half = 16 + ((y - top) / (bottom - top)) * 36;
                return { x: 60 + (b.x - 0.5) * 2 * (half - b.r * 40), y, r: b.r * 60 };
            };
            const draw = () => {
                root.toggleAttribute('data-on', on);
                btn.textContent = on ? 'Switch off' : 'Switch on';
                btn.setAttribute('aria-pressed', String(on));
                btn.setAttribute('aria-label', `${label}: ${on ? 'on' : 'off'}`);
                blobs.forEach((b, i) => {
                    const p = placeAt(b);
                    circles[i].setAttribute('cx', p.x.toFixed(1));
                    circles[i].setAttribute('cy', p.y.toFixed(1));
                    circles[i].setAttribute('r', p.r.toFixed(1));
                });
                const hot = blobs.reduce((s, b) => s + b.heat, 0) / blobs.length;
                note.textContent = on ? (warm ? 'Flowing' : 'Warming up') : hot > 0.25 ? 'Cooling down' : 'Off';
            };
            const frame = (t) => {
                raf = 0;
                const dt = last ? Math.min(100, t - last) : 16;
                last = t;
                // several small steps per frame keep the wax calm when sped up
                const steps = Math.max(1, Math.ceil(speed));
                for (let i = 0; i < steps; i++)
                    blobs = quietKit34.lavaStep(blobs, (dt * speed) / steps, on ? 1 : 0);
                if (on && !warm && blobs.some((b) => b.y < 0.32)) {
                    warm = true;
                    status.textContent = `${label} is warm`;
                    this.emit('warm', {});
                }
                draw();
                loop();
            };
            const loop = () => {
                if (raf || !visible || this.reduced)
                    return;
                // switched off and fully settled: stop until something changes
                if (!on && blobs.every((b) => b.heat < 0.02 && Math.abs(b.vy) < 0.001))
                    return;
                raf = base.raf(frame, this);
            };
            const set = (next) => {
                if (next === on)
                    return;
                on = next;
                if (!on)
                    warm = false;
                last = 0;
                draw();
                microKit16.tick(this, 6);
                status.textContent = `${label} ${on ? 'on' : 'off'}`;
                this.emit('power', { on });
                loop();
            };
            this._api = { on: () => on, set };
            draw();
            loop();
            this.listen(btn, 'click', () => set(!on));
            this.inView((v) => {
                visible = v;
                last = 0;
                if (v)
                    loop();
            });
            this.onCleanup(() => {
                base.caf(raf);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLavaLamp = defineLavaLamp;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/lava-lamp.cjs.map