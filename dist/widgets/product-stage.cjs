'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var cursor = require('../chunks/cursor-CMx3d2dk.cjs');
var runtimeLink = require('../chunks/runtime-link-DX3WVVoO.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');
var registry = require('../chunks/registry-1_VEzRgb.cjs');

const MODELS = ['vessel', 'puck', 'knob'];
const deg = (r) => Math.round(((((r * 180) / Math.PI) % 360) + 360) % 360);
function defineProductStage(tag = 'usa-product-stage') {
    const ctor = base.defineElement(tag, (Base) => class ProductStage extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
            this._quiet = false;
        }
        static get observedAttributes() {
            return ['model', 'material', 'materials', 'spin', 'label', 'material-label', 'viewer-label', 'hint-label'];
        }
        get material() {
            return this._api?.material() ?? spatialKit27$1.materialOf(this.str('material')).id;
        }
        set material(v) {
            if (this._api)
                this._api.pick(String(v), false);
            else
                this.setAttribute('material', String(v));
        }
        get yaw() {
            return this._api?.yaw() ?? 0;
        }
        turnTo(d) {
            this._api?.turn(Number(d));
        }
        zoomTo(z) {
            this._api?.zoom(Number(z));
        }
        reset() {
            this._api?.reset();
        }
        changed(name) {
            if (name === 'material' && this._quiet)
                return;
            if (name === 'material' && this._api) {
                this._api.pick(this.str('material'), false);
                return;
            }
            super.changed(name);
        }
        mount() {
            const model = MODELS.includes(this.str('model')) ? this.str('model') : 'vessel';
            // `id` or `id:Name` pairs: the name replaces the built-in one (for another language); text only
            const names = new Map();
            const offered = this.str('materials')
                .split(',')
                .map((s) => {
                const [id, ...rest] = s.split(':');
                const key = id.trim().toLowerCase();
                const nm = rest.join(':').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 40);
                if (nm)
                    names.set(key, nm);
                return key;
            })
                .filter((id) => spatialKit27$1.MATERIALS.some((m) => m.id === id));
            const named = (m) => (names.has(m.id) ? { ...m, name: names.get(m.id) } : m);
            const mats = (offered.length ? spatialKit27$1.MATERIALS.filter((m) => offered.includes(m.id)) : [...spatialKit27$1.MATERIALS]).map(named);
            const label = this.str('label', 'Product');
            const spin = this.flag('spin');
            const hintWords = this.str('hint-label', '{material}. Turned {deg} degrees, zoom {zoom} times. Arrow keys turn and tilt, plus and minus zoom, 0 resets.');
            const root = moments.make('div', 'usa-sp usa-stage');
            root.dataset.model = model;
            const view = moments.make('div', 'usa-stage-view');
            view.tabIndex = 0;
            view.setAttribute('role', 'group');
            view.setAttribute('aria-roledescription', this.str('viewer-label', '3D viewer'));
            view.setAttribute('aria-label', label);
            const canvas = moments.make('canvas', 'usa-stage-canvas');
            canvas.setAttribute('aria-hidden', 'true');
            const fallback = moments.make('div', 'usa-stage-css');
            fallback.setAttribute('aria-hidden', 'true');
            fallback.append(moments.make('span', 'usa-stage-shadow'), moments.make('span', 'usa-stage-object'));
            const hint = moments.make('span', 'usa-sp-sr');
            hint.id = `usa-stage-${Math.random().toString(36).slice(2, 8)}`;
            view.setAttribute('aria-describedby', hint.id);
            view.append(canvas, fallback, hint);
            const name = moments.make('p', 'usa-stage-name');
            name.setAttribute('aria-live', 'polite');
            const swatches = moments.make('div', 'usa-stage-swatches');
            swatches.setAttribute('role', 'radiogroup');
            swatches.setAttribute('aria-label', this.str('material-label', 'Material'));
            const buttons = mats.map((m) => {
                const b = moments.make('button', 'usa-stage-swatch');
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.material = m.id;
                b.style.setProperty('--sw', m.color);
                b.setAttribute('aria-label', m.name);
                b.title = m.name;
                swatches.append(b);
                return b;
            });
            root.append(view, name, swatches);
            this.append(root);
            // ----- state
            const want = spatialKit27$1.materialOf(this.str('material')).id;
            let current = mats.find((m) => m.id === want) ?? mats[0];
            let shown = current;
            let from = current;
            let yaw = 0.5;
            let pitch = -0.12;
            let zoom = 1;
            let stage = null;
            let lost = false;
            let visible = false;
            let dirty = true;
            const pointers = new Map();
            let dragging = false;
            let slow = false;
            let frameAvg = 16;
            const paintCss = () => {
                const m = shown;
                fallback.style.setProperty('--m-color', m.color);
                fallback.style.setProperty('--m-metal', String(m.metalness));
                fallback.style.setProperty('--m-gloss', String(Math.max(0, 1 - m.roughness)));
                fallback.style.setProperty('--m-coat', String(m.clearcoat));
                fallback.style.setProperty('--m-film', String(m.iridescence));
                fallback.style.setProperty('--m-clear', String(m.transmission));
                fallback.style.setProperty('--m-sheen', String(m.sheen));
                // the highlight slides round as the object turns; zoom scales it
                const t = Math.sin(yaw);
                fallback.style.setProperty('--hx', `${(38 + t * 22).toFixed(1)}%`);
                fallback.style.setProperty('--hy', `${(30 + pitch * 30).toFixed(1)}%`);
                fallback.style.setProperty('--turn', `${(((yaw * 180) / Math.PI) % 360).toFixed(1)}deg`);
                fallback.style.setProperty('--zoom', zoom.toFixed(3));
            };
            const draw = () => {
                dirty = false;
                if (stage && !lost) {
                    stage.setMaterial(shown);
                    stage.render(yaw, pitch, zoom);
                }
                else
                    paintCss();
            };
            const invalidate = () => {
                dirty = true;
            };
            const syncSwatches = () => {
                buttons.forEach((b) => {
                    const on = b.dataset.material === current.id;
                    b.setAttribute('aria-checked', String(on));
                    b.tabIndex = on ? 0 : -1;
                });
                name.textContent = current.name;
                root.dataset.material = current.id;
            };
            const describe = () => {
                hint.textContent = spatialKit27$1.fillText(hintWords, { material: current.name, deg: deg(yaw), zoom: zoom.toFixed(1) });
            };
            // ----- springs
            const blend = spring.createSpring({
                value: 1,
                spring: { stiffness: 120, damping: 20, precision: 0.001 },
                onUpdate: (t) => ((shown = spatialKit27$1.mixMaterial(from, current, Math.min(1, Math.max(0, t)))), invalidate()),
            });
            let restKey = '';
            const atRest = () => {
                const key = `${deg(yaw)},${Math.round((pitch * 180) / Math.PI)}`;
                describe();
                if (key === restKey)
                    return;
                restKey = key;
                this.emit('rotate', { yaw: deg(yaw), pitch: Math.round((pitch * 180) / Math.PI) });
            };
            const sYaw = spring.createSpring({ value: yaw, spring: { stiffness: 60, damping: 16 }, onUpdate: (v) => ((yaw = v), invalidate()), onRest: atRest });
            const sPitch = spring.createSpring({ value: pitch, spring: { stiffness: 140, damping: 20 }, onUpdate: (v) => ((pitch = v), invalidate()), onRest: atRest });
            const sZoom = spring.createSpring({
                value: 1,
                spring: { stiffness: 200, damping: 26, precision: 0.001 },
                onUpdate: (v) => ((zoom = v), invalidate()),
                onRest: () => (describe(), this.emit('zoom', { zoom: +zoom.toFixed(2) })),
            });
            const clampPitch = (p) => Math.max(-0.6, Math.min(0.6, Number.isFinite(p) ? p : 0));
            const clampZoom = (z) => Math.max(0.6, Math.min(2.6, Number.isFinite(z) ? z : 1));
            const setYaw = (v) => (this.reduced ? (sYaw.jump(v), (yaw = v), invalidate(), atRest()) : sYaw.set(v));
            const setPitch = (v) => (this.reduced ? (sPitch.jump(clampPitch(v)), (pitch = clampPitch(v)), invalidate(), atRest()) : sPitch.set(clampPitch(v)));
            const setZoom = (v) => {
                const z = clampZoom(v);
                if (this.reduced) {
                    sZoom.jump(z);
                    zoom = z;
                    invalidate();
                    describe();
                    this.emit('zoom', { zoom: +z.toFixed(2) });
                }
                else
                    sZoom.set(z);
            };
            const pick = (id, emit) => {
                const next = mats.find((m) => m.id === String(id).trim().toLowerCase());
                if (!next || next === current)
                    return;
                from = shown;
                current = next;
                syncSwatches();
                describe();
                if (this.reduced) {
                    shown = current;
                    blend.jump(1);
                    invalidate();
                }
                else {
                    blend.jump(0);
                    blend.set(1);
                }
                this._quiet = true;
                try {
                    this.setAttribute('material', current.id);
                }
                finally {
                    this._quiet = false;
                }
                if (emit) {
                    microKit16.tick(this, 8);
                    this.emit('material', { material: current.id, name: current.name });
                }
            };
            this._api = {
                material: () => current.id,
                pick,
                yaw: () => deg(yaw),
                turn: (d) => setYaw((Number.isFinite(d) ? d : 0) * (Math.PI / 180)),
                zoom: setZoom,
                reset: () => {
                    setYaw(Math.round(sYaw.target / (2 * Math.PI)) * 2 * Math.PI + 0.5);
                    setPitch(-0.12);
                    setZoom(1);
                },
            };
            // ----- renderer: WebGL when the runtime module and a context are there, the CSS object otherwise
            const size = () => {
                const r = view.getBoundingClientRect();
                stage?.resize(r.width, r.height, dragging && slow ? 1 : 2);
                invalidate();
            };
            const useGl = () => {
                if (stage || root.dataset.renderer === 'css' || !registry.hasModule('spatial-instruments'))
                    return;
                const api = runtimeLink.runtimeModule(this, 'spatial-instruments');
                try {
                    if (!api?.createStage)
                        throw new Error('[motionary] the spatial-instruments runtime module is older than 17.27; update motionary/runtime');
                    stage = api.createStage(canvas, model);
                    root.dataset.renderer = 'webgl';
                    this.dataset.renderer = 'webgl';
                }
                catch {
                    stage = null;
                    root.dataset.renderer = 'css';
                    this.dataset.renderer = 'css';
                }
            };
            if (!registry.hasModule('spatial-instruments')) {
                root.dataset.renderer = 'css';
                this.dataset.renderer = 'css';
            }
            this.listen(canvas, 'webglcontextlost', (e) => {
                e.preventDefault();
                lost = true;
                root.dataset.renderer = 'css';
                this.dataset.renderer = 'css';
                invalidate();
            });
            this.listen(canvas, 'webglcontextrestored', () => {
                if (!stage)
                    return;
                lost = false;
                stage.restore();
                root.dataset.renderer = 'webgl';
                this.dataset.renderer = 'webgl';
                size();
            });
            // ----- frame loop: runs only while on screen, draws only when something changed
            let stopLoop = null;
            const loop = (_t, dt) => {
                if (spin && !dragging && !this.reduced && !sYaw.animating && pointers.size === 0) {
                    yaw += (Math.min(64, dt) / 1000) * 0.35;
                    sYaw.jump(yaw);
                    invalidate();
                }
                if (!dirty)
                    return;
                const t0 = performance.now();
                draw();
                // adaptive resolution: a device that cannot keep up while dragging drops to 1× pixels
                frameAvg = frameAvg * 0.9 + Math.max(dt, performance.now() - t0) * 0.1;
                if (dragging && !slow && frameAvg > 26 && stage) {
                    slow = true;
                    size();
                }
            };
            this.inView((on) => {
                visible = on;
                if (on) {
                    useGl();
                    size();
                    if (!stopLoop)
                        stopLoop = base.onFrame(loop, root);
                }
                else {
                    stopLoop?.();
                    stopLoop = null;
                }
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => visible && size());
                ro.observe(view);
                this.onCleanup(() => ro.disconnect());
            }
            // ----- pointer: one finger turns, two pinch; capture only once a drag really starts
            let start = { x: 0, y: 0, yaw: 0, pitch: 0};
            let pinch0 = 0;
            let zoom0 = 1;
            let lastTap = 0;
            const samples = [];
            this.listen(view, 'pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0)
                    return;
                pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (pointers.size === 1) {
                    start = { x: e.clientX, y: e.clientY, yaw: sYaw.target, pitch: sPitch.target, t: e.timeStamp };
                    samples.length = 0;
                    samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
                }
                else if (pointers.size === 2) {
                    const [a, b] = [...pointers.values()];
                    pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
                    zoom0 = sZoom.target;
                }
            });
            this.listen(view, 'pointermove', (e) => {
                const p = pointers.get(e.pointerId);
                if (!p)
                    return;
                p.x = e.clientX;
                p.y = e.clientY;
                if (pointers.size >= 2) {
                    const [a, b] = [...pointers.values()];
                    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
                    dragging = true;
                    setZoom(zoom0 * (d / pinch0));
                    return;
                }
                const dx = e.clientX - start.x;
                const dy = e.clientY - start.y;
                if (!dragging && Math.hypot(dx, dy) < 5)
                    return;
                if (!dragging) {
                    dragging = true;
                    root.toggleAttribute('data-dragging', true);
                    try {
                        view.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* gone */
                    }
                }
                samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
                if (samples.length > 8)
                    samples.shift();
                const w = Math.max(160, view.clientWidth || 320);
                const ny = start.yaw + (dx / w) * Math.PI * 1.6;
                const np = start.pitch + (dy / w) * 1.4;
                sYaw.jump(ny);
                sPitch.jump(clampPitch(np));
                yaw = ny;
                pitch = clampPitch(np);
                invalidate();
            });
            const end = (e) => {
                if (!pointers.has(e.pointerId))
                    return;
                pointers.delete(e.pointerId);
                if (view.hasPointerCapture?.(e.pointerId))
                    view.releasePointerCapture(e.pointerId);
                if (pointers.size) {
                    // one finger left after a pinch: carry on turning from where it is
                    const [rest] = [...pointers.values()];
                    start = { x: rest.x, y: rest.y, yaw: sYaw.target, pitch: sPitch.target, t: e.timeStamp };
                    samples.length = 0;
                    return;
                }
                const wasDragging = dragging;
                dragging = false;
                root.removeAttribute('data-dragging');
                if (slow) {
                    slow = false;
                    size();
                }
                if (!wasDragging) {
                    // a double tap resets the view
                    if (e.type === 'pointerup' && e.timeStamp - lastTap < 320) {
                        this._api?.reset();
                        lastTap = 0;
                    }
                    else
                        lastTap = e.timeStamp;
                    return;
                }
                const v = cursor.flingVelocity(samples);
                const w = Math.max(160, view.clientWidth || 320);
                // the fling keeps it turning; the spring eases it to a stop
                if (!this.reduced && Math.abs(v.vx) > 0.15)
                    setYaw(yaw + ((v.vx * 1000 * 0.45) / w) * Math.PI * 1.6);
                else
                    atRest();
                setPitch(pitch * 0.6);
            };
            this.listen(view, 'pointerup', end);
            this.listen(view, 'pointercancel', end);
            this.listen(view, 'lostpointercapture', (e) => pointers.has(e.pointerId) && end(e));
            this.listen(window, 'blur', () => {
                pointers.clear();
                dragging = false;
                root.removeAttribute('data-dragging');
            });
            this.listen(view, 'wheel', (e) => {
                if (!e.ctrlKey && !e.metaKey)
                    return;
                e.preventDefault();
                setZoom(sZoom.target * Math.exp(-e.deltaY * 0.004));
            }, { passive: false });
            this.listen(view, 'keydown', (e) => {
                const turn = (e.shiftKey ? 45 : 15) * (Math.PI / 180);
                const map = {
                    ArrowLeft: () => setYaw(sYaw.target - turn),
                    ArrowRight: () => setYaw(sYaw.target + turn),
                    ArrowUp: () => setPitch(sPitch.target - 0.15),
                    ArrowDown: () => setPitch(sPitch.target + 0.15),
                    '+': () => setZoom(sZoom.target * 1.2),
                    '=': () => setZoom(sZoom.target * 1.2),
                    '-': () => setZoom(sZoom.target / 1.2),
                    '0': () => this._api?.reset(),
                };
                const fn = map[e.key];
                if (!fn)
                    return;
                e.preventDefault();
                fn();
            });
            this.listen(swatches, 'click', (e) => {
                const b = e.target.closest?.('.usa-stage-swatch');
                if (b?.dataset.material)
                    pick(b.dataset.material, true);
            });
            this.listen(swatches, 'keydown', (e) => {
                const i = buttons.findIndex((b) => b.dataset.material === current.id);
                const rtl = getComputedStyle(root).direction === 'rtl';
                const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
                const back = rtl ? 'ArrowRight' : 'ArrowLeft';
                let j = -1;
                if (e.key === fwd || e.key === 'ArrowDown')
                    j = (i + 1) % buttons.length;
                else if (e.key === back || e.key === 'ArrowUp')
                    j = (i - 1 + buttons.length) % buttons.length;
                else if (e.key === 'Home')
                    j = 0;
                else if (e.key === 'End')
                    j = buttons.length - 1;
                if (j < 0)
                    return;
                e.preventDefault();
                pick(buttons[j].dataset.material ?? '', true);
                buttons[j].focus();
            });
            syncSwatches();
            describe();
            restKey = `${deg(yaw)},${Math.round((pitch * 180) / Math.PI)}`;
            paintCss();
            this.onCleanup(() => {
                stopLoop?.();
                blend.stop();
                sYaw.stop();
                sPitch.stop();
                sZoom.stop();
                stage?.dispose();
                stage = null;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineProductStage = defineProductStage;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/product-stage.cjs.map