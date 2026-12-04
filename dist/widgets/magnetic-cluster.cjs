'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var cursor = require('../chunks/cursor-CMx3d2dk.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const list = (s) => [...new Set(s.split(',').map((x) => x.trim()).filter(Boolean))].slice(0, 60);
function defineMagneticCluster(tag = 'usa-magnetic-cluster') {
    const ctor = base.defineElement(tag, (Base) => class MagneticCluster extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
            this._quiet = false;
        }
        static get observedAttributes() {
            return ['items', 'value', 'max', 'label', 'disabled'];
        }
        get value() {
            return this._api?.get() ?? list(this.str('value'));
        }
        set value(v) {
            const next = Array.isArray(v) ? v.map(String) : list(String(v ?? ''));
            if (this._api)
                this._api.set(next, false);
            else
                this.setAttribute('value', next.join(','));
        }
        select(item, on) {
            const cur = this.value;
            const has = cur.includes(item);
            const want = on ?? !has;
            if (want === has)
                return;
            this._api?.set(want ? [...cur, item] : cur.filter((x) => x !== item), true, item);
        }
        clear() {
            this._api?.set([], true);
        }
        scatter() {
            this._api?.scatter();
        }
        changed(name) {
            // value written by the element itself: the chips already show it
            if (name === 'value' && this._quiet)
                return;
            if (name === 'value' && this._api) {
                this._api.set(list(this.str('value')), false);
                return;
            }
            super.changed(name);
        }
        mount() {
            const items = list(this.str('items'));
            const max = Math.max(0, Math.round(this.num('max', 0)));
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-sp usa-cluster');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Options'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const field = moments.make('div', 'usa-cluster-field');
            const core = moments.make('span', 'usa-cluster-core');
            core.setAttribute('aria-hidden', 'true');
            field.append(core);
            const live = moments.make('span', 'usa-sp-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(field, live);
            this.append(root);
            let picked = new Set(list(this.str('value')).filter((v) => items.includes(v)));
            if (max)
                picked = new Set([...picked].slice(0, max));
            const chips = items.map((text, i) => {
                const b = moments.make('button', 'usa-cluster-chip', text);
                b.type = 'button';
                b.tabIndex = i === 0 ? 0 : -1;
                if (disabled)
                    b.disabled = true;
                field.append(b);
                return b;
            });
            let W = 320;
            let H = 260;
            const measure = () => {
                const r = field.getBoundingClientRect();
                W = r.width || 320;
                H = r.height || 260;
                // a pill's collision circle: most of its half-width, at least half its height
                bodies.forEach((b, i) => {
                    const c = chips[i].getBoundingClientRect();
                    const w = c.width || 16 + items[i].length * 9;
                    const h = c.height || 34;
                    b.r = Math.max(h / 2, w * 0.42);
                });
            };
            const seed = spatialKit27$1.clusterSeed(items.length, W, H);
            let bodies = items.map((t, i) => ({ x: seed[i].x, y: seed[i].y, vx: 0, vy: 0, r: 20, on: picked.has(t) }));
            const paint = () => {
                bodies.forEach((b, i) => {
                    chips[i].style.transform = `translate(${(b.x - (chips[i].offsetWidth || b.r * 2) / 2).toFixed(1)}px, ${(b.y - (chips[i].offsetHeight || 34) / 2).toFixed(1)}px)`;
                });
            };
            const syncChips = () => {
                chips.forEach((b, i) => {
                    const on = picked.has(items[i]);
                    b.setAttribute('aria-pressed', String(on));
                    bodies[i].on = on;
                });
                core.style.setProperty('--n', String(picked.size));
            };
            const settle = () => {
                // work the cluster out at once (reduced motion, first paint, off-screen changes)
                for (let i = 0; i < 400; i++) {
                    bodies = spatialKit27$1.clusterStep(bodies, 1 / 60, W, H);
                    if (i > 30 && spatialKit27$1.clusterAtRest(bodies, 1))
                        break;
                }
                bodies.forEach((b) => ((b.vx = 0), (b.vy = 0)));
                paint();
            };
            let visible = true;
            let stopLoop;
            const run = () => {
                if (stopLoop || !visible)
                    return;
                if (this.reduced) {
                    settle();
                    return;
                }
                stopLoop = base.onFrame((_t, dt) => {
                    bodies = spatialKit27$1.clusterStep(bodies, Math.min(dt, 34) / 1000, W, H);
                    paint();
                    if (spatialKit27$1.clusterAtRest(bodies)) {
                        stopLoop?.();
                        stopLoop = undefined;
                    }
                }, this);
            };
            const set = (next, emit, item) => {
                let wanted = next.filter((v) => items.includes(v));
                wanted = [...new Set(wanted)];
                if (max && wanted.length > max) {
                    if (emit) {
                        this.emit('limit', { item, max });
                        live.textContent = `${max} max`;
                        microKit16.tick(this, [6, 30, 6]);
                    }
                    return;
                }
                picked = new Set(wanted);
                syncChips();
                const value = [...picked];
                this._quiet = true;
                try {
                    if (value.length)
                        this.setAttribute('value', value.join(','));
                    else
                        this.removeAttribute('value');
                }
                finally {
                    this._quiet = false;
                }
                if (emit) {
                    const selected = item !== undefined && picked.has(item);
                    if (item !== undefined)
                        live.textContent = `${item} ${selected ? '✓' : '✕'}`;
                    microKit16.tick(this, selected ? 10 : 5);
                    this.emit('change', { value, item, selected });
                }
                run();
            };
            const toggle = (i) => {
                if (disabled)
                    return;
                const t = items[i];
                set(picked.has(t) ? [...picked].filter((x) => x !== t) : [...picked, t], true, t);
            };
            const scatter = () => {
                bodies.forEach((b, i) => {
                    const a = (i / Math.max(1, bodies.length)) * Math.PI * 2 + Math.random();
                    b.vx += Math.cos(a) * 520;
                    b.vy += Math.sin(a) * 520;
                });
                run();
            };
            this._api = { get: () => [...picked], set, scatter };
            // a press: a tap picks the chip, a drag holds it and a release flings it
            let grab = null;
            chips.forEach((chip, i) => {
                this.listen(chip, 'click', (e) => {
                    // a click that ended a drag is not a pick; keyboard clicks (detail 0) always are
                    if (e.detail && grab === null && dragged) {
                        dragged = false;
                        return;
                    }
                    toggle(i);
                });
                this.listen(chip, 'pointerdown', (e) => {
                    if (disabled || e.button !== 0 || grab)
                        return;
                    const f = field.getBoundingClientRect();
                    grab = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, ox: e.clientX - f.left - bodies[i].x, oy: e.clientY - f.top - bodies[i].y, moved: false, pts: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
                });
            });
            let dragged = false;
            this.listen(field, 'pointermove', (e) => {
                if (!grab || e.pointerId !== grab.id)
                    return;
                if (!grab.moved) {
                    if (spatialKit27$1.isTap(e.clientX - grab.x0, e.clientY - grab.y0, 0))
                        return;
                    grab.moved = true;
                    // capture only once it is a drag, so a plain tap still clicks the chip (Firefox sends a captured click to the capturer)
                    try {
                        chips[grab.i].setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* the pointer is gone */
                    }
                    chips[grab.i].toggleAttribute('data-held', true);
                    bodies[grab.i].held = true;
                }
                const f = field.getBoundingClientRect();
                const b = bodies[grab.i];
                b.x = Math.min(W - b.r, Math.max(b.r, e.clientX - f.left - grab.ox));
                b.y = Math.min(H - b.r / 2, Math.max(b.r / 2, e.clientY - f.top - grab.oy));
                grab.pts.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
                if (grab.pts.length > 24)
                    grab.pts.shift();
                if (this.reduced)
                    paint();
                else
                    run();
            });
            const release = (e, cancel) => {
                if (!grab || e.pointerId !== grab.id)
                    return;
                const g = grab;
                grab = null;
                const b = bodies[g.i];
                chips[g.i].removeAttribute('data-held');
                if (!g.moved)
                    return;
                dragged = true;
                b.held = false;
                if (!cancel && !this.reduced) {
                    const v = cursor.flingVelocity(g.pts);
                    b.vx = Math.max(-2400, Math.min(2400, v.vx * 1000));
                    b.vy = Math.max(-2400, Math.min(2400, v.vy * 1000));
                }
                microKit16.tick(this, 6);
                run();
            };
            chips.forEach((chip) => {
                this.listen(chip, 'pointerup', (e) => release(e, false));
                this.listen(chip, 'pointercancel', (e) => release(e, true));
                this.listen(chip, 'lostpointercapture', (e) => release(e, true));
            });
            this.listen(field, 'pointerup', (e) => release(e, false));
            // the window losing focus mid-drag (alt-tab, a dialog) drops the chip where it is
            this.listen(window, 'blur', () => grab && release({ pointerId: grab.id }, true));
            // roving focus between chips
            this.listen(field, 'keydown', (e) => {
                const at = chips.indexOf(e.target);
                if (at < 0)
                    return;
                const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                let next = -1;
                if (e.key in step)
                    next = (at + step[e.key] + chips.length) % chips.length;
                else if (e.key === 'Home')
                    next = 0;
                else if (e.key === 'End')
                    next = chips.length - 1;
                else
                    return;
                e.preventDefault();
                chips[at].tabIndex = -1;
                chips[next].tabIndex = 0;
                chips[next].focus();
            });
            syncChips();
            measure();
            settle();
            this.inView((on) => {
                visible = on;
                if (!on) {
                    stopLoop?.();
                    stopLoop = undefined;
                }
                else
                    run();
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    measure();
                    run();
                });
                ro.observe(field);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                stopLoop?.();
                stopLoop = undefined;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMagneticCluster = defineMagneticCluster;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/magnetic-cluster.cjs.map