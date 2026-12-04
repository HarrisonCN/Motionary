'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
function defineSoftbodyPanel(tag = 'usa-softbody-panel') {
    const ctor = base.defineElement(tag, (Base) => class SoftbodyPanel extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['stretch', 'grip', 'radius', 'stiffness', 'damping', 'label'];
        }
        poke(strength = 1) {
            this._api?.poke(Number.isFinite(strength) ? strength : 1);
        }
        wobble() {
            this._api?.wobble();
        }
        mount() {
            const reach = Math.min(200, Math.max(0, this.num('stretch', 56)));
            const grip = Math.min(80, Math.max(6, this.num('grip', 26)));
            const radius = Math.min(80, Math.max(0, this.num('radius', 24)));
            const k = Math.min(600, Math.max(80, this.num('stiffness', 260)));
            const damp = Math.min(30, Math.max(2, this.num('damping', 9)));
            const label = this.str('label');
            const root = moments.make('div', 'usa-sp usa-soft');
            if (label) {
                root.setAttribute('role', 'region');
                root.setAttribute('aria-label', label);
            }
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('class', 'usa-soft-body');
            svg.setAttribute('aria-hidden', 'true');
            const path = document.createElementNS(SVG, 'path');
            svg.append(path);
            const content = moments.make('div', 'usa-soft-content');
            content.append(...this.childNodes);
            root.append(svg, content);
            this.append(root);
            let W = 0;
            let H = 0;
            let rest = [];
            let pos = [];
            let vel = [];
            const N = 44;
            const layout = () => {
                const r = root.getBoundingClientRect();
                const w = Math.round(r.width) || 280;
                const h = Math.round(r.height) || 180;
                if (w === W && h === H && rest.length)
                    return;
                W = w;
                H = h;
                // the body is drawn in a box with room round it for the stretch
                svg.setAttribute('viewBox', `${-reach} ${-reach} ${W + reach * 2} ${H + reach * 2}`);
                svg.style.setProperty('--pad', `${reach}px`);
                rest = spatialKit27$1.outlinePoints(W, H, radius, N);
                pos = rest.flatMap((p) => [p.x, p.y]);
                vel = new Array(N * 2).fill(0);
                draw();
            };
            const draw = () => {
                const pts = [];
                let sx = 0;
                let sy = 0;
                for (let i = 0; i < rest.length; i++) {
                    pts.push({ x: pos[i * 2], y: pos[i * 2 + 1] });
                    sx += pos[i * 2] - rest[i].x;
                    sy += pos[i * 2 + 1] - rest[i].y;
                }
                path.setAttribute('d', spatialKit27$1.smoothPath(pts));
                // the content leans after the body, a third as far
                const n = rest.length || 1;
                content.style.transform = `translate(${((sx / n) * 0.35).toFixed(2)}px, ${((sy / n) * 0.35).toFixed(2)}px)`;
            };
            let pull = null;
            let stopLoop;
            let visible = true;
            let moving = false;
            const run = () => {
                if (stopLoop || !visible || this.reduced)
                    return;
                moving = true;
                stopLoop = base.onFrame((_t, dt) => {
                    const pinned = pull ? rest.map((_, i) => i).filter((i) => pull.weights[i] > 0.02) : [];
                    const at = pull ? pinned.map((i) => pull.to[i]) : [];
                    const fastest = spatialKit27$1.ringStep(pos, vel, rest, Math.min(dt, 34) / 1000, k, k * 0.45, damp, pinned, at);
                    draw();
                    if (!pull && fastest < 2) {
                        pos = rest.flatMap((p) => [p.x, p.y]);
                        vel.fill(0);
                        draw();
                        stopLoop?.();
                        stopLoop = undefined;
                        if (moving) {
                            moving = false;
                            this.emit('rest');
                        }
                    }
                }, this);
            };
            const kick = (fn) => {
                if (this.reduced)
                    return;
                layout();
                rest.forEach((p, i) => {
                    const [vx, vy] = fn(i, p);
                    vel[i * 2] += vx;
                    vel[i * 2 + 1] += vy;
                });
                run();
            };
            const poke = (s) => {
                const f = Math.max(-3, Math.min(3, s)) * 260;
                // every point is pushed towards the middle, more at the long sides, so it squashes like jelly
                kick((_, p) => {
                    const dx = p.x - W / 2;
                    const dy = p.y - H / 2;
                    const d = Math.hypot(dx, dy) || 1;
                    return [(-dx / d) * f * 0.6, (-dy / d) * f];
                });
                microKit16.tick(this, 8);
            };
            const wobble = () => kick((i) => [Math.sin(i * 0.9) * 180, Math.cos(i * 0.7) * 180]);
            this._api = { poke, wobble };
            const local = (e) => {
                const r = root.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };
            // a link, button or field inside the panel (not one round it)
            const control = (t) => {
                const hit = t instanceof Element ? t.closest('a,button,input,select,textarea,label,[tabindex]') : null;
                return !!hit && root.contains(hit);
            };
            this.listen(root, 'pointerdown', (e) => {
                if (pull || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                layout();
                const p = local(e);
                const edge = Math.min(p.x, p.y, W - p.x, H - p.y);
                if (edge > grip) {
                    // a press in the middle squashes it a little; the content still gets the press
                    if (!control(e.target))
                        poke(0.6);
                    return;
                }
                // a link or button in the edge band keeps its press
                if (control(e.target))
                    return;
                const g = spatialKit27$1.grabWeights(rest, p.x, p.y, 0.16);
                pull = { id: e.pointerId, index: g.index, weights: g.weights, x0: p.x, y0: p.y, to: rest.map((q, i) => ({ x: pos[i * 2] ?? q.x, y: pos[i * 2 + 1] ?? q.y })), dist: 0 };
                try {
                    root.setPointerCapture(e.pointerId);
                }
                catch {
                    /* gone */
                }
                root.toggleAttribute('data-pulling', true);
                e.preventDefault();
                run();
            });
            this.listen(root, 'pointermove', (e) => {
                if (!pull || e.pointerId !== pull.id)
                    return;
                const p = local(e);
                const dx = p.x - pull.x0;
                const dy = p.y - pull.y0;
                const raw = Math.hypot(dx, dy);
                // the further it goes the harder it pulls back
                const dist = reach ? Math.abs(spring.rubberBand(raw, reach * 2.2, 0.9)) : 0;
                const k2 = raw ? dist / raw : 0;
                pull.dist = Math.round(dist);
                pull.to = rest.map((q, i) => ({ x: q.x + dx * k2 * pull.weights[i], y: q.y + dy * k2 * pull.weights[i] }));
                if (this.reduced)
                    return;
                this.emit('stretch', { distance: pull.dist });
                run();
            });
            const release = (e) => {
                if (!pull || e.pointerId !== pull.id)
                    return;
                const d = pull.dist;
                pull = null;
                root.removeAttribute('data-pulling');
                if (root.hasPointerCapture?.(e.pointerId))
                    root.releasePointerCapture(e.pointerId);
                this.emit('release', { distance: d });
                if (d > 8)
                    microKit16.tick(this, [8, 20, 6]);
                run();
            };
            this.listen(root, 'pointerup', release);
            this.listen(root, 'pointercancel', release);
            this.listen(root, 'lostpointercapture', release);
            this.listen(window, 'blur', () => pull && release({ pointerId: pull.id }));
            layout();
            this.inView((on) => {
                visible = on;
                if (!on) {
                    stopLoop?.();
                    stopLoop = undefined;
                    pos = rest.flatMap((p) => [p.x, p.y]);
                    vel.fill(0);
                    draw();
                }
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => layout());
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                stopLoop?.();
                stopLoop = undefined;
                this.append(...content.childNodes);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSoftbodyPanel = defineSoftbodyPanel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/softbody-panel.cjs.map