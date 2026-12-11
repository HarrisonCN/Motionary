'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

const COLOURS = ['#ff8a3c', '#ffd23c', '#4cc3ff', '#ff5d8f', '#9be15d', '#c49bff', '#ff6f4c', '#5de0c8', '#ffb3d1', '#f2f2f2'];
function defineAquarium(tag = 'usa-aquarium') {
    const ctor = base.defineElement(tag, (Base) => class Aquarium extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['fish', 'seed', 'colors', 'breath', 'label', 'disabled', 'haptics'];
        }
        get flakes() {
            return this._api?.flakes() ?? 0;
        }
        feed(count = 6) {
            this._api?.feed(count);
        }
        tap(x = 0.5, y = 0.5) {
            this._api?.tap(x, y);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Aquarium');
            const n = Math.min(10, Math.max(1, Math.round(this.num('fish', 5))));
            const rnd = quietKit34.quietSeeded(this.num('seed', 3));
            const custom = this.str('colors', '').split(/[\s,]+/).filter((c) => /^#[0-9a-f]{3,8}$|^[a-z]+$/i.test(c));
            const palette = custom.length ? custom : COLOURS;
            let fish = Array.from({ length: n }, (_, i) => ({ x: 0.15 + rnd() * 0.7, y: 0.2 + rnd() * 0.55, vx: (rnd() - 0.5) * 0.1, vy: 0, wander: rnd() * Math.PI * 2 + i }));
            let flakes = [];
            let scare = null;
            let raf = 0;
            let last = 0;
            let visible = true;
            const root = moments.make('div', 'usa-quiet usa-aqua');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tank = moments.make('div', 'usa-aqua-tank');
            tank.setAttribute('role', 'img');
            tank.setAttribute('aria-label', `${label} with ${n} fish`);
            const sand = moments.make('span', 'usa-aqua-sand');
            const light = moments.make('span', 'usa-aqua-light');
            tank.append(light, sand);
            for (const [left, h, delay] of [[8, 44, 0], [13, 30, -900], [84, 52, -400], [90, 34, -1500]]) {
                const w = moments.make('span', 'usa-aqua-weed');
                w.style.left = `${left}%`;
                w.style.setProperty('--h', `${h}%`);
                w.style.animationDelay = `calc(var(--mo-breath-delay, 0s) + ${delay}ms)`;
                tank.append(w);
            }
            for (const [left, delay] of [[22, 0], [24, 1.2], [70, 0.6], [72, 2.3]]) {
                const b = moments.make('span', 'usa-aqua-bubble');
                b.style.left = `${left}%`;
                b.style.animationDelay = `${delay}s`;
                tank.append(b);
            }
            const fishEls = fish.map((_, i) => {
                const el = moments.make('span', 'usa-aqua-fish');
                el.style.setProperty('--c', palette[i % palette.length]);
                el.append(moments.make('span', 'usa-aqua-eye'));
                tank.append(el);
                return el;
            });
            for (const el of tank.children)
                el.setAttribute('aria-hidden', 'true');
            const row = moments.make('div', 'usa-quiet-row');
            const feedBtn = moments.make('button', 'usa-quiet-pill', 'Feed');
            const tapBtn = moments.make('button', 'usa-quiet-pill', 'Tap the glass');
            feedBtn.type = tapBtn.type = 'button';
            if (disabled)
                feedBtn.disabled = tapBtn.disabled = true;
            const note = moments.make('span', 'usa-quiet-note');
            row.append(feedBtn, tapBtn, note);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(tank, row, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 6000);
            const size = () => ({ w: tank.clientWidth || 480, h: tank.clientHeight || 270 });
            const place = () => {
                const { w, h } = size();
                tank.style.setProperty('--rise', `${Math.round(h * 0.85)}px`);
                fish.forEach((f, i) => {
                    const el = fishEls[i];
                    el.style.setProperty('--x', `${(f.x * w).toFixed(1)}px`);
                    el.style.setProperty('--y', `${(f.y * h).toFixed(1)}px`);
                    if (Math.abs(f.vx) > 0.004)
                        el.style.setProperty('--dir', f.vx < 0 ? '-1' : '1');
                });
                for (const fl of flakes) {
                    fl.el.style.setProperty('--x', `${(fl.x * w).toFixed(1)}px`);
                    fl.el.style.setProperty('--y', `${(fl.y * h).toFixed(1)}px`);
                }
            };
            const count = () => {
                note.textContent = flakes.length ? `${flakes.length} ${flakes.length === 1 ? 'flake' : 'flakes'} left` : '';
            };
            const eat = (i, fl) => {
                fl.el.remove();
                flakes = flakes.filter((f) => f !== fl);
                count();
                this.emit('eat', { fish: i, left: flakes.length });
                if (!flakes.length)
                    status.textContent = 'All eaten';
            };
            const frame = (t) => {
                raf = 0;
                const dt = last ? Math.min(60, t - last) : 16;
                last = t;
                if (scare && t > scare.until)
                    scare = null;
                for (const fl of flakes)
                    fl.y = Math.min(0.86, fl.y + (0.05 * dt) / 1000);
                fish = fish.map((f, i) => {
                    let near = null;
                    let best = Infinity;
                    for (const fl of flakes) {
                        const d = Math.hypot(fl.x - f.x, fl.y - f.y);
                        if (d < best)
                            (best = d), (near = fl);
                    }
                    const next = quietKit34.fishStep(f, dt, rnd, near, scare);
                    if (near && best < 0.045)
                        eat(i, near);
                    return next;
                });
                place();
                loop();
            };
            const loop = () => {
                if (raf || !visible || this.reduced)
                    return;
                raf = base.raf(frame, this);
            };
            const feed = (k) => {
                if (disabled)
                    return;
                const m = Math.min(20, Math.max(1, Math.round(Number.isFinite(k) ? k : 6)));
                const centre = 0.25 + rnd() * 0.5;
                const added = [];
                for (let i = 0; i < m; i++) {
                    const el = moments.make('span', 'usa-aqua-flake');
                    el.setAttribute('aria-hidden', 'true');
                    tank.append(el);
                    added.push({ x: Math.min(0.95, Math.max(0.05, centre + (rnd() - 0.5) * 0.3)), y: 0.02 + rnd() * 0.04, el });
                }
                flakes = flakes.concat(added);
                microKit16.tick(this, 4);
                status.textContent = `Fed ${m} flakes`;
                this.emit('feed', { flakes: m });
                count();
                place();
                if (this.reduced) {
                    // nothing swims under reduced motion: the fish eat it all at once
                    added.forEach((fl, i) => eat(i % n, fl));
                }
                loop();
            };
            const tap = (x, y) => {
                if (disabled)
                    return;
                const cx = Math.min(1, Math.max(0, x)), cy = Math.min(1, Math.max(0, y));
                scare = { x: cx, y: cy, until: performance.now() + 700 };
                if (!this.reduced) {
                    const { w, h } = size();
                    const r = moments.make('span', 'usa-aqua-ripple');
                    r.setAttribute('aria-hidden', 'true');
                    r.style.left = `${cx * w}px`;
                    r.style.top = `${cy * h}px`;
                    tank.append(r);
                    setTimeout(() => r.remove(), 700);
                }
                microKit16.tick(this, 5);
                this.emit('tap', { x: Math.round(cx * 100) / 100, y: Math.round(cy * 100) / 100 });
                loop();
            };
            this._api = { flakes: () => flakes.length, feed, tap };
            place();
            count();
            loop();
            this.listen(feedBtn, 'click', () => feed(6));
            this.listen(tapBtn, 'click', () => {
                tap(0.5, 0.5);
                status.textContent = 'Tapped the glass';
            });
            this.listen(tank, 'pointerdown', (e) => {
                const r = tank.getBoundingClientRect();
                tap((e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height));
            });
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

exports.defineAquarium = defineAquarium;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/aquarium.cjs.map