'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');

/**
 * 17.21 force parts: the pure helpers behind `<usa-scatter-field>` — a field of items that a pointer pushes away and a
 * tap scatters, each pulled back home by its own damped spring. No DOM; exported from `motionary/components/widgets`.
 */
const fin = (v, d) => (Number.isFinite(v) ? v : d);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** The most columns a field lays out. */
const SCATTER_MAX_COLUMNS = 24;
/** Columns for `count` items: `columns` when it is a positive integer, otherwise a near-square grid. */
function scatterColumns(count, columns) {
    const c = Math.floor(fin(columns ?? NaN, NaN));
    if (c >= 1)
        return Math.min(c, SCATTER_MAX_COLUMNS);
    const n = Math.max(1, Math.floor(fin(count, 1)));
    return Math.min(SCATTER_MAX_COLUMNS, Math.ceil(Math.sqrt(n)));
}
/**
 * Where an item `dx`, `dy` px from the pointer is pushed: straight away from the pointer, hardest right next to it
 * and not at all from `radius` on (a smooth `(1 - d / radius)²` fall-off), at most `0.6 × radius × strength` px.
 * `strength` is clamped to 0–3. An item exactly under the pointer is pushed up.
 */
function repelOffset(dx, dy, radius, strength = 1) {
    const r = Math.max(0, fin(radius, 0));
    const s = clamp(fin(strength, 1), 0, 3);
    const x = fin(dx, 0);
    const y = fin(dy, 0);
    const d = Math.hypot(x, y);
    if (r === 0 || s === 0 || d >= r)
        return { x: 0, y: 0 };
    const f = 1 - d / r;
    const mag = f * f * r * 0.6 * s;
    if (d < 1e-6)
        return { x: 0, y: -mag };
    return { x: (x / d) * mag, y: (y / d) * mag };
}
/**
 * The outward kick (px/s) a tap gives an item `dx`, `dy` px from it: up to `1800 × power` px/s next to the tap,
 * falling off linearly to nothing at `reach`. `power` is clamped to 0–3. An item exactly under the tap is kicked up.
 */
function shockKick(dx, dy, reach, power = 1) {
    const r = Math.max(0, fin(reach, 0));
    const p = clamp(fin(power, 1), 0, 3);
    const x = fin(dx, 0);
    const y = fin(dy, 0);
    const d = Math.hypot(x, y);
    if (r === 0 || p === 0 || d >= r)
        return { x: 0, y: 0 };
    const speed = 1800 * p * (1 - d / r);
    if (d < 1e-6)
        return { x: 0, y: -speed };
    return { x: (x / d) * speed, y: (y / d) * speed };
}
/**
 * Advance a body towards `tx`, `ty` over `dt` ms on a damped spring (`stiffness` k, `damping` c per unit mass).
 * Sub-stepped in 4 ms steps, so a long frame stays stable; `dt` is clamped to 0–100 ms.
 */
function settleStep(b, tx, ty, dt, stiffness = 240, damping = 16) {
    let { x, y, vx, vy } = { x: fin(b.x, 0), y: fin(b.y, 0), vx: fin(b.vx, 0), vy: fin(b.vy, 0) };
    const gx = fin(tx, 0);
    const gy = fin(ty, 0);
    const k = Math.max(0, fin(stiffness, 240));
    const c = Math.max(0, fin(damping, 16));
    const total = clamp(fin(dt, 0), 0, 100) / 1000;
    const n = Math.max(1, Math.ceil(total / 0.004));
    const h = total / n;
    for (let i = 0; i < n; i++) {
        vx += (-k * (x - gx) - c * vx) * h;
        vy += (-k * (y - gy) - c * vy) * h;
        x += vx * h;
        y += vy * h;
    }
    return { x, y, vx, vy };
}
/** Whether a body has settled at `tx`, `ty`: within 0.25 px and slower than 2 px/s. */
function bodyAtRest(b, tx = 0, ty = 0) {
    return Math.abs(fin(b.x, 0) - fin(tx, 0)) < 0.25 && Math.abs(fin(b.y, 0) - fin(ty, 0)) < 0.25 && Math.hypot(fin(b.vx, 0), fin(b.vy, 0)) < 2;
}
/** The tilt (degrees) of an item pushed `x` px sideways: 0.22° per px, at most ±18°. */
function scatterTilt(x) {
    return clamp(fin(x, 0) * 0.22, -18, 18);
}

var css = ":is(usa-scatter-field,mo-scatter-field){display:block;min-width:0}.usa-fckit{--fc-ink:var(--mo-kit-ink,#18181b);--fc-paper:var(--mo-kit-paper,#ffffff);--fc-accent:var(--mo-kit-accent,#4f46e5);--fc-soft:var(--mo-kit-soft,color-mix(in srgb,var(--fc-ink) 7%,var(--fc-paper)));--fc-line:var(--mo-kit-line,color-mix(in srgb,var(--fc-ink) 16%,transparent));--fc-radius:var(--mo-kit-radius,14px);--fc-shadow:var(--mo-kit-shadow,0 10px 26px -12px color-mix(in srgb,var(--fc-ink) 45%,transparent));box-sizing:border-box;color:var(--fc-ink);font:inherit}.usa-fckit *,.usa-fckit *::before,.usa-fckit *::after{box-sizing:border-box}.usa-fckit:focus-visible{outline:2px solid var(--fc-accent);outline-offset:3px}.usa-scatter{position:relative;display:grid;grid-template-columns:repeat(var(--usa-scatter-cols,4),var(--usa-scatter-size,56px));gap:var(--usa-scatter-gap,14px);justify-content:center;padding:var(--usa-scatter-pad,20px);border-radius:var(--fc-radius);background:var(--usa-scatter-bg,transparent);touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}.usa-scatter-item{display:grid;place-items:center;width:var(--usa-scatter-size,56px);aspect-ratio:1;border-radius:calc(var(--fc-radius) * .9);background:var(--fc-soft);border:1px solid var(--fc-line);box-shadow:var(--fc-shadow);font-size:calc(var(--usa-scatter-size,56px) * .5);line-height:1;will-change:transform;transform-origin:50% 50%}.usa-scatter-item>*{max-width:100%;max-height:100%}.usa-scatter-item img,.usa-scatter-item svg{width:62%;height:62%;object-fit:contain;pointer-events:none}.usa-scatter[data-plain] .usa-scatter-item{background:none;border:0;box-shadow:none}";

function defineScatterField(tag = 'usa-scatter-field') {
    const ctor = base.defineElement(tag, (Base) => class ScatterField extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._api = null;
        }
        static get observedAttributes() {
            return ['columns', 'radius', 'strength', 'plain', 'label', 'haptics'];
        }
        scatter(x, y) {
            const api = this._api;
            if (!api)
                return;
            const { w, h } = api.size();
            api.shock(Number.isFinite(x) ? x : w / 2, Number.isFinite(y) ? y : h / 2);
        }
        mount() {
            if (!this._source) {
                const nodes = [...this.childNodes];
                this._source = nodes.filter((x) => x.nodeType === 1);
                nodes.forEach((x) => x.parentNode === this && this.removeChild(x));
            }
            const radius = Math.min(400, Math.max(0, this.num('radius', 96)));
            const strength = Math.min(3, Math.max(0, this.num('strength', 1)));
            const name = this.str('label', 'Scatter field');
            const root = moments.make('div', 'usa-fckit usa-scatter');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', name);
            root.tabIndex = 0;
            root.toggleAttribute('data-plain', this.flag('plain'));
            const items = this._source.map((src) => {
                const item = moments.make('div', 'usa-scatter-item');
                item.append(src.cloneNode(true));
                return item;
            });
            root.style.setProperty('--usa-scatter-cols', String(scatterColumns(items.length, this.num('columns', NaN))));
            root.append(...items);
            this.append(root);
            const bodies = items.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
            // each item's home centre in the field (layout positions: transforms do not move offsetLeft / offsetTop)
            let homes = [];
            const measure = () => {
                homes = items.map((it) => ({ x: it.offsetLeft + it.offsetWidth / 2, y: it.offsetTop + it.offsetHeight / 2 }));
            };
            let pointer = null;
            const local = (e) => {
                const r = root.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };
            const draw = (i) => {
                const b = bodies[i];
                const r = (v) => Math.round(v * 100) / 100;
                items[i].style.transform = b.x === 0 && b.y === 0 ? '' : `translate(${r(b.x)}px, ${r(b.y)}px) rotate(${r(scatterTilt(b.x))}deg)`;
            };
            let visible = true;
            let stop;
            const rest = () => {
                stop?.();
                stop = undefined;
            };
            const run = () => {
                if (stop || this.reduced || !visible)
                    return;
                if (homes.length !== items.length)
                    measure();
                stop = base.onFrame((_t, dt) => {
                    let moving = false;
                    for (let i = 0; i < items.length; i++) {
                        const home = homes[i] ?? { x: 0, y: 0 };
                        const goal = pointer ? repelOffset(home.x - pointer.x, home.y - pointer.y, radius, strength) : { x: 0, y: 0 };
                        const next = settleStep(bodies[i], goal.x, goal.y, dt);
                        if (bodyAtRest(next, goal.x, goal.y)) {
                            next.x = goal.x;
                            next.y = goal.y;
                            next.vx = 0;
                            next.vy = 0;
                        }
                        else
                            moving = true;
                        bodies[i] = next;
                        draw(i);
                    }
                    if (!moving && !pointer)
                        rest();
                }, this);
            };
            this.inView((v) => {
                visible = v;
                if (!v)
                    rest();
                else if (pointer || bodies.some((b) => !bodyAtRest(b)))
                    run();
            });
            const shock = (x, y) => {
                this.emit('scatter', { x: Math.round(x), y: Math.round(y) });
                if (this.reduced)
                    return;
                measure();
                // the shock wave reaches about half the field (at least the pointer radius)
                const reach = Math.max(radius * 1.6, Math.hypot(root.clientWidth, root.clientHeight) * 0.55);
                for (let i = 0; i < items.length; i++) {
                    const home = homes[i];
                    const b = bodies[i];
                    const k = shockKick(home.x + b.x - x, home.y + b.y - y, reach, strength);
                    bodies[i] = { ...b, vx: b.vx + k.x, vy: b.vy + k.y };
                }
                microKit16.tick(this, 12);
                run();
            };
            this._api = { shock, size: () => ({ w: root.clientWidth, h: root.clientHeight }) };
            this.listen(root, 'pointermove', (e) => {
                if (this.reduced)
                    return;
                if (!pointer)
                    measure();
                pointer = local(e);
                run();
            });
            const leave = () => {
                if (!pointer)
                    return;
                pointer = null;
                run();
            };
            this.listen(root, 'pointerleave', leave);
            this.listen(root, 'pointercancel', leave);
            this.listen(root, 'pointerup', (e) => {
                if (e.pointerType !== 'mouse')
                    leave(); // a finger lifting is no longer pushing
            });
            // a tap scatters from where it lands; the item's own click (a link, a button) still happens
            this.listen(root, 'click', (e) => {
                const p = e.detail === 0 && e.clientX === 0 && e.clientY === 0 ? { x: root.clientWidth / 2, y: root.clientHeight / 2 } : local(e);
                shock(p.x, p.y);
            });
            this.listen(root, 'keydown', (e) => {
                if (e.target !== root || (e.key !== 'Enter' && e.key !== ' '))
                    return;
                e.preventDefault();
                shock(root.clientWidth / 2, root.clientHeight / 2);
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => measure());
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                rest();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'force-kit-21', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.SCATTER_MAX_COLUMNS = SCATTER_MAX_COLUMNS;
exports.bodyAtRest = bodyAtRest;
exports.defineScatterField = defineScatterField;
exports.repelOffset = repelOffset;
exports.scatterColumns = scatterColumns;
exports.scatterTilt = scatterTilt;
exports.settleStep = settleStep;
exports.shockKick = shockKick;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/chunks/scatter-field-CpdE2U-k.cjs.map