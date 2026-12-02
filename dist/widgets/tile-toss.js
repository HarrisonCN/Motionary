import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { p as parseLines, t as tossRest, r as tossStart, u as tossStep, x as seeded } from '../chunks/toy-kit-24-BkEyDllu.js';
import { c as css } from '../chunks/toy-kit-24-jouMdglp.js';

const ITEMS = '🎨|🎵|📷|✏️|🎬|💡';
function defineTileToss(tag = 'usa-tile-toss') {
    const ctor = defineElement(tag, (Base) => class TileToss extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['items', 'seed', 'trigger', 'label', 'again-label', 'haptics'];
        }
        get settled() {
            return this._api?.settled() ?? false;
        }
        toss() {
            this._api?.toss();
        }
        flick(index) {
            this._api?.flick(index);
        }
        mount() {
            const items = parseLines(this.str('items', ITEMS));
            const seedAttr = this.getAttribute('seed');
            const seed = seedAttr !== null && Number.isFinite(Number(seedAttr)) ? Number(seedAttr) : 0;
            const root = make('div', 'usa-toy usa-toss');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Tiles'));
            const again = make('button', 'usa-toss-again', this.str('again-label', 'Toss again'));
            again.type = 'button';
            const tiles = items.map((text) => {
                const b = make('button', 'usa-toss-tile', text);
                b.type = 'button';
                b.setAttribute('aria-label', text);
                return b;
            });
            root.append(...tiles, again);
            this.append(root);
            let W = 0;
            let H = 0;
            let S = 56;
            const measure = () => {
                W = root.clientWidth || W || 320;
                H = root.clientHeight || H || 200;
                S = tiles[0]?.offsetWidth || S;
            };
            measure();
            let state = items.map((_, i) => tossRest(i, items.length, W, H, S));
            const draw = () => state.forEach((t, i) => {
                tiles[i].style.transform = `translate(${t.x - S / 2}px, ${t.y - S / 2}px) rotate(${t.a}deg)`;
            });
            let stop;
            let landed = true;
            const run = () => {
                if (stop)
                    return;
                let last = 0;
                stop = onFrame((t) => {
                    const dt = last ? t - last : 16;
                    last = t;
                    state = state.map((s) => tossStep(s, dt, W, H, S));
                    draw();
                    if (state.every((s) => s.rest)) {
                        stop?.();
                        stop = undefined;
                        if (!landed) {
                            landed = true;
                            this.emit('land', { count: items.length });
                        }
                    }
                }, this);
            };
            let round = 0;
            const toss = () => {
                measure();
                if (this.reduced) {
                    state = items.map((_, i) => tossRest(i, items.length, W, H, S));
                    draw();
                    this.emit('toss', { count: items.length });
                    this.emit('land', { count: items.length });
                    return;
                }
                const rnd = seed ? seeded(seed + round * 7919) : Math.random;
                round++;
                state = items.map((_, i) => tossStart(i, items.length, W, S, rnd));
                landed = false;
                draw();
                run();
                tick(this, 6);
                this.emit('toss', { count: items.length });
            };
            const flick = (i) => {
                const t = state[i];
                if (!t)
                    return;
                if (!this.reduced) {
                    const side = t.x < W / 2 ? 1 : -1;
                    state[i] = { ...t, vy: -(700 + Math.random() * 300), vx: side * (80 + Math.random() * 140), va: side * 540, rest: false };
                    landed = false;
                    run();
                }
                tick(this, 6);
                this.emit('flick', { index: i, item: items[i] });
            };
            this._api = { toss, flick: (i) => flick(Math.floor(Number(i))), settled: () => state.every((s) => s.rest) };
            tiles.forEach((b, i) => this.listen(b, 'click', () => flick(i)));
            this.listen(again, 'click', () => toss());
            draw();
            let started = false;
            const start = () => {
                if (started)
                    return;
                started = true;
                toss();
            };
            if (this.str('trigger', 'view') === 'load' || this.reduced)
                start();
            else
                this.inView((v) => v && start(), { threshold: 0.3 });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    const was = { W, H };
                    measure();
                    if (was.W === W && was.H === H)
                        return;
                    // keep everything inside the new box; settled tiles drop to the new floor
                    state = state.map((s, i) => (s.rest ? { ...tossRest(i, items.length, W, H, S), a: s.a, x: Math.min(W - S / 2, Math.max(S / 2, s.x)) } : s));
                    draw();
                });
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                stop?.();
                stop = undefined;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'toy-kit-24', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineTileToss };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/tile-toss.js.map