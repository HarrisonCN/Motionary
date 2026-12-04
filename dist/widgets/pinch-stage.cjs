'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var cursor = require('../chunks/cursor-CMx3d2dk.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

function definePinchStage(tag = 'usa-pinch-stage') {
    const ctor = base.defineElement(tag, (Base) => class PinchStage extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['min', 'max', 'rotate', 'label', 'disabled'];
        }
        get view() {
            return this._api?.view() ?? { x: 0, y: 0, scale: 1, rotate: 0 };
        }
        zoomTo(scale, x, y) {
            const v = this.view;
            const r = this.getBoundingClientRect();
            const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
            this._api?.zoomAt(s / (v.scale || 1), x ?? (r.width || 0) / 2, y ?? (r.height || 0) / 2);
        }
        rotateBy(deg) {
            if (!this.flag('rotate') || !Number.isFinite(deg))
                return;
            const r = this.getBoundingClientRect();
            this._api?.zoomAt(1, (r.width || 0) / 2, (r.height || 0) / 2, deg);
        }
        reset() {
            this._api?.to({ x: 0, y: 0, scale: 1, rotate: 0 }, true);
        }
        mount() {
            const min = Math.max(0.1, this.num('min', 1));
            const max = Math.max(min, this.num('max', 4));
            const turnable = this.flag('rotate');
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-sp usa-pinch');
            root.tabIndex = disabled ? -1 : 0;
            root.setAttribute('role', 'group');
            root.setAttribute('aria-roledescription', 'zoomable view');
            root.setAttribute('aria-label', this.str('label', 'Zoomable view'));
            const content = moments.make('div', 'usa-pinch-content');
            const kids = [...this.childNodes];
            content.append(...kids);
            const badge = moments.make('span', 'usa-pinch-badge');
            badge.setAttribute('aria-hidden', 'true');
            const live = moments.make('span', 'usa-sp-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(content, badge, live);
            this.append(root);
            let view = { x: 0, y: 0, scale: 1, rotate: 0 };
            const paint = () => {
                content.style.transform = `translate(${view.x.toFixed(2)}px, ${view.y.toFixed(2)}px) rotate(${view.rotate.toFixed(2)}deg) scale(${view.scale.toFixed(4)})`;
                badge.textContent = `${Math.round(view.scale * 100)}%`;
                root.toggleAttribute('data-zoomed', Math.abs(view.scale - 1) > 0.01 || Math.abs(view.rotate) > 0.5);
            };
            let quiet = false;
            const springs = {
                x: spring.createSpring({ spring: { stiffness: 210, damping: 26 }, onUpdate: (v) => ((view.x = v), frame()) }),
                y: spring.createSpring({ spring: { stiffness: 210, damping: 26 }, onUpdate: (v) => ((view.y = v), frame()) }),
                scale: spring.createSpring({ spring: { stiffness: 260, damping: 28, precision: 0.0001 }, onUpdate: (v) => ((view.scale = v), frame()) }),
                rotate: spring.createSpring({ spring: { stiffness: 220, damping: 26 }, onUpdate: (v) => ((view.rotate = v), frame()) }),
            };
            let pending = 0;
            const frame = () => {
                paint();
                if (quiet)
                    return;
                this.emit('transform', { ...rounded() });
                clearTimeout(pending);
                pending = window.setTimeout(() => {
                    if (!Object.values(springs).some((s) => s.animating) && !pointers.size)
                        settleNow();
                }, 0);
            };
            const rounded = () => ({ x: Math.round(view.x * 10) / 10 + 0, y: Math.round(view.y * 10) / 10 + 0, scale: Math.round(view.scale * 1000) / 1000, rotate: Math.round(view.rotate * 10) / 10 + 0 });
            let lastSettled = '';
            const settleNow = () => {
                const key = JSON.stringify(rounded());
                if (key === lastSettled)
                    return;
                lastSettled = key;
                live.textContent = `${Math.round(view.scale * 100)}%`;
                this.emit('change', rounded());
            };
            const size = () => {
                const r = root.getBoundingClientRect();
                return { w: r.width || 0, h: r.height || 0, cw: content.offsetWidth || r.width || 0, ch: content.offsetHeight || r.height || 0 };
            };
            /** the in-bounds view nearest `v` */
            const bounded = (v) => {
                const s = size();
                const o = spatialKit27$1.viewOverflow(v, s.w, s.h, s.cw, s.ch);
                return { ...v, x: v.x + o.dx, y: v.y + o.dy };
            };
            const jumpAll = (v) => {
                quiet = true;
                springs.x.jump(v.x);
                springs.y.jump(v.y);
                springs.scale.jump(v.scale);
                springs.rotate.jump(v.rotate);
                quiet = false;
                view = { ...v };
                frame();
            };
            const to = (target, _emit, vx = 0, vy = 0) => {
                const v = bounded({ ...target, scale: Math.min(max, Math.max(min, target.scale)) });
                if (this.reduced) {
                    jumpAll(v);
                    settleNow();
                    return;
                }
                springs.x.set(v.x, vx);
                springs.y.set(v.y, vy);
                springs.scale.set(v.scale);
                springs.rotate.set(v.rotate);
            };
            const zoomAt = (f, x, y, turn = 0) => {
                if (disabled)
                    return;
                const base = { x: springs.x.target, y: springs.y.target, scale: springs.scale.target, rotate: springs.rotate.target };
                to(spatialKit27$1.zoomAbout(base, f, x, y, min, max, turnable ? turn : 0));
                microKit16.tick(this, 5);
            };
            this._api = { view: () => ({ ...view }), to: (v, e) => to(v), zoomAt };
            // pointers: one pans, two pinch (and turn)
            const pointers = new Map();
            let start = null;
            const pts = [];
            let lastTap = { t: 0, x: 0, y: 0 };
            const local = (e) => {
                const r = root.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };
            const begin = () => {
                const [a, b] = [...pointers.values()];
                start = { view: { ...view }, a: { ...a }, b: b && { ...b }, t: performance.now(), moved: start?.moved ?? false, captured: start?.captured ?? false };
                pts.length = 0;
            };
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0) || pointers.size >= 2)
                    return;
                pointers.set(e.pointerId, local(e));
                Object.values(springs).forEach((s) => s.stop());
                begin();
            });
            this.listen(root, 'pointermove', (e) => {
                if (!pointers.has(e.pointerId) || !start)
                    return;
                pointers.set(e.pointerId, local(e));
                const [a, b] = [...pointers.values()];
                if (!start.moved) {
                    if (pointers.size < 2 && spatialKit27$1.isTap(a.x - start.a.x, a.y - start.a.y, 0))
                        return;
                    start.moved = true;
                }
                if (!start.captured) {
                    // take the pointers only once a gesture has begun, so a tap on a link inside still lands on it
                    start.captured = true;
                    for (const id of pointers.keys())
                        try {
                            root.setPointerCapture(id);
                        }
                        catch {
                            /* gone */
                        }
                }
                root.toggleAttribute('data-dragging', true);
                let next;
                if (b && start.b) {
                    const p = spatialKit27$1.pinchDelta(start.a, start.b, a, b);
                    next = spatialKit27$1.zoomAbout(start.view, p.scale, p.cx, p.cy, min * 0.7, max * 1.3, turnable ? p.rotate : 0);
                    next.x += p.dx;
                    next.y += p.dy;
                }
                else {
                    next = { ...start.view, x: start.view.x + a.x - start.a.x, y: start.view.y + a.y - start.a.y };
                    pts.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
                    if (pts.length > 24)
                        pts.shift();
                }
                // past the edges it gives like rubber
                const s = size();
                const o = spatialKit27$1.viewOverflow(next, s.w, s.h, s.cw, s.ch);
                next.x += o.dx - spring.rubberBand(o.dx, s.w || 1);
                next.y += o.dy - spring.rubberBand(o.dy, s.h || 1);
                jumpAll(next);
            });
            const end = (e, cancel) => {
                if (!pointers.has(e.pointerId))
                    return;
                pointers.delete(e.pointerId);
                if (root.hasPointerCapture?.(e.pointerId))
                    root.releasePointerCapture(e.pointerId);
                const st = start;
                if (pointers.size) {
                    // one finger lifted from a pinch: carry on panning with the other from here
                    begin();
                    if (start && st)
                        start.moved = st.moved;
                    return;
                }
                start = null;
                root.removeAttribute('data-dragging');
                if (!st)
                    return;
                if (st.moved) {
                    // swallow the click that ends a pan, so it does not open a link under the finger
                    root.toggleAttribute('data-just-moved', true);
                    setTimeout(() => root.removeAttribute('data-just-moved'), 0);
                }
                if (!st.moved && !cancel) {
                    // a double tap zooms in on the spot, or back out
                    const p = local(e);
                    const now = performance.now();
                    if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 24) {
                        lastTap.t = 0;
                        if (springs.scale.target > min + 0.05)
                            to({ x: 0, y: 0, scale: min, rotate: 0 });
                        else
                            zoomAt(Math.min(max, 2.5) / (view.scale || 1), p.x, p.y);
                    }
                    else
                        lastTap = { t: now, x: p.x, y: p.y };
                    return;
                }
                if (cancel) {
                    to(st.view);
                    return;
                }
                const v = this.reduced ? { vx: 0, vy: 0 } : cursor.flingVelocity(pts);
                const vx = Math.max(-3e3, Math.min(3000, v.vx * 1000));
                const vy = Math.max(-3e3, Math.min(3000, v.vy * 1000));
                // a flick glides on: aim where it would coast to, then hold it in bounds
                to({ ...view, x: view.x + vx * 0.3, y: view.y + vy * 0.3, rotate: turnable ? view.rotate : 0 }, true, vx, vy);
            };
            this.listen(root, 'pointerup', (e) => end(e, false));
            this.listen(root, 'pointercancel', (e) => end(e, true));
            this.listen(root, 'lostpointercapture', (e) => end(e, pointers.size > 1));
            // the window losing focus mid-gesture ends it where it is, as a cancel
            this.listen(window, 'blur', () => [...pointers.keys()].forEach((pointerId) => end({ pointerId }, true)));
            this.listen(root, 'click', (e) => {
                // the click that ends a pan does not reach the content
                if (root.hasAttribute('data-just-moved')) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, { capture: true });
            this.listen(root, 'wheel', (e) => {
                if (disabled || !e.ctrlKey)
                    return;
                e.preventDefault();
                const p = local(e);
                zoomAt(Math.exp(-e.deltaY * 0.01), p.x, p.y);
            }, { passive: false });
            this.listen(root, 'keydown', (e) => {
                if (disabled || e.target !== root)
                    return;
                const s = size();
                const cx = s.w / 2;
                const cy = s.h / 2;
                const pan = e.shiftKey ? 120 : 40;
                const base = { x: springs.x.target, y: springs.y.target, scale: springs.scale.target, rotate: springs.rotate.target };
                if (e.key === '+' || e.key === '=')
                    zoomAt(1.25, cx, cy);
                else if (e.key === '-' || e.key === '_')
                    zoomAt(0.8, cx, cy);
                else if (e.key === '0')
                    to({ x: 0, y: 0, scale: min, rotate: 0 });
                else if (e.key === ']' && turnable)
                    zoomAt(1, cx, cy, 15);
                else if (e.key === '[' && turnable)
                    zoomAt(1, cx, cy, -15);
                else if (e.key === 'ArrowLeft')
                    to({ ...base, x: base.x + pan });
                else if (e.key === 'ArrowRight')
                    to({ ...base, x: base.x - pan });
                else if (e.key === 'ArrowUp')
                    to({ ...base, y: base.y + pan });
                else if (e.key === 'ArrowDown')
                    to({ ...base, y: base.y - pan });
                else
                    return;
                e.preventDefault();
            });
            view = { x: 0, y: 0, scale: min, rotate: 0 };
            jumpAll(bounded(view));
            lastSettled = JSON.stringify(rounded());
            this.onCleanup(() => {
                clearTimeout(pending);
                Object.values(springs).forEach((s) => s.stop());
                // give the children back as they were
                this.append(...content.childNodes);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePinchStage = definePinchStage;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/pinch-stage.cjs.map