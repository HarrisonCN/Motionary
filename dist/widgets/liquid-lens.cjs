'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
let seq = 0;
/** A displacement map for a convex lens as a PNG data URL (red = x, green = y, 128 = no shift), or '' without canvas. */
function lensMap(px, zoom) {
    try {
        const c = document.createElement('canvas');
        const n = Math.max(16, Math.min(256, Math.round(px)));
        c.width = c.height = n;
        const g = c.getContext('2d');
        if (!g)
            return '';
        const img = g.createImageData(n, n);
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const x = (i + 0.5) / n * 2 - 1;
                const y = (j + 0.5) / n * 2 - 1;
                const r = Math.hypot(x, y);
                const k = (i + j * n) * 4;
                // the copy is already magnified `zoom` times; the map only bends the rim back towards 1:1
                const s = r > 0 && r <= 1 ? (spatialKit27$1.lensSample(r, zoom) * zoom) / r : 1;
                const dx = r <= 1 ? x * (s - 1) : 0;
                const dy = r <= 1 ? y * (s - 1) : 0;
                img.data[k] = Math.round(128 + Math.max(-1, Math.min(1, dx)) * 127);
                img.data[k + 1] = Math.round(128 + Math.max(-1, Math.min(1, dy)) * 127);
                img.data[k + 2] = 128;
                img.data[k + 3] = 255;
            }
        g.putImageData(img, 0, 0);
        return c.toDataURL('image/png');
    }
    catch {
        return '';
    }
}
function defineLiquidLens(tag = 'usa-liquid-lens') {
    const ctor = base.defineElement(tag, (Base) => class LiquidLens extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['zoom', 'size', 'follow', 'aberration', 'label', 'x', 'y'];
        }
        changed(name) {
            // x / y move the drop; they do not rebuild it
            if ((name === 'x' || name === 'y') && this._api) {
                const at = this._api.at();
                return void this._api.move(this.num('x', at.x), this.num('y', at.y));
            }
            super.changed(name);
        }
        get x() {
            return this._api?.at().x ?? 0;
        }
        get y() {
            return this._api?.at().y ?? 0;
        }
        moveTo(x, y) {
            this._api?.move(Number(x), Number(y));
        }
        mount() {
            const zoom = Math.min(4, Math.max(1, this.num('zoom', 1.8)));
            const size = Math.min(360, Math.max(60, this.num('size', 150)));
            const ab = Math.min(6, Math.max(0, this.num('aberration', 1.5)));
            const follow = this.flag('follow');
            const id = `usa-lens-${++seq}`;
            const root = moments.make('div', 'usa-sp usa-lens');
            root.style.setProperty('--size', `${size}px`);
            const content = moments.make('div', 'usa-lens-content');
            content.append(...this.childNodes);
            const drop = moments.make('div', 'usa-lens-drop');
            drop.tabIndex = 0;
            drop.setAttribute('role', 'slider');
            drop.setAttribute('aria-label', this.str('label', 'Magnifier'));
            drop.setAttribute('aria-roledescription', 'movable lens');
            const view = moments.make('div', 'usa-lens-view');
            view.setAttribute('aria-hidden', 'true');
            const copy = moments.make('div', 'usa-lens-copy');
            copy.setAttribute('inert', '');
            view.append(copy);
            const rim = moments.make('span', 'usa-lens-rim');
            rim.setAttribute('aria-hidden', 'true');
            drop.append(view, rim);
            // the refraction and the colour split, as an SVG filter on the copy
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('class', 'usa-lens-defs');
            svg.setAttribute('aria-hidden', 'true');
            const map = lensMap(size, zoom);
            if (map) {
                const f = document.createElementNS(SVG, 'filter');
                f.setAttribute('id', id);
                f.setAttribute('x', '0');
                f.setAttribute('y', '0');
                f.setAttribute('width', '100%');
                f.setAttribute('height', '100%');
                f.setAttribute('color-interpolation-filters', 'sRGB');
                const fe = (name, attrs) => {
                    const n = document.createElementNS(SVG, name);
                    for (const [a, v] of Object.entries(attrs))
                        n.setAttribute(a, v);
                    f.append(n);
                    return n;
                };
                fe('feImage', { href: map, x: '0', y: '0', width: String(size), height: String(size), result: 'map', preserveAspectRatio: 'none' });
                const scale = String(Math.round(size * 0.5));
                // each colour bends by a slightly different amount: that is the split at the rim
                fe('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: String(+scale + ab * 4), xChannelSelector: 'R', yChannelSelector: 'G', result: 'r' });
                fe('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G', result: 'g' });
                fe('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: String(Math.max(0, +scale - ab * 4)), xChannelSelector: 'R', yChannelSelector: 'G', result: 'b' });
                fe('feColorMatrix', { in: 'r', type: 'matrix', values: '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', result: 'r2' });
                fe('feColorMatrix', { in: 'g', type: 'matrix', values: '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', result: 'g2' });
                fe('feColorMatrix', { in: 'b', type: 'matrix', values: '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', result: 'b2' });
                fe('feBlend', { in: 'r2', in2: 'g2', mode: 'screen', result: 'rg' });
                fe('feBlend', { in: 'rg', in2: 'b2', mode: 'screen' });
                svg.append(f);
                view.style.filter = `url(#${id})`;
                root.toggleAttribute('data-refract', true);
            }
            root.append(content, drop, svg);
            this.append(root);
            // the copy is kept in step with the content (ids dropped, so nothing is duplicated)
            let cloneTimer = 0;
            const reclone = () => {
                cloneTimer = 0;
                const c = content.cloneNode(true);
                c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
                c.querySelectorAll('input,select,textarea,button,a,[tabindex]').forEach((n) => n.setAttribute('tabindex', '-1'));
                copy.replaceChildren(...c.childNodes);
                copy.style.width = `${content.offsetWidth || 0}px`;
            };
            reclone();
            if (typeof MutationObserver !== 'undefined') {
                const mo = new MutationObserver(() => {
                    if (!cloneTimer)
                        cloneTimer = window.setTimeout(reclone, 60);
                });
                mo.observe(content, { childList: true, subtree: true, characterData: true, attributes: true });
                this.onCleanup(() => {
                    mo.disconnect();
                    clearTimeout(cloneTimer);
                });
            }
            const box = () => {
                const r = root.getBoundingClientRect();
                return { w: r.width || size * 2, h: r.height || size * 2 };
            };
            const b0 = box();
            let x = Math.min(b0.w, Math.max(0, this.num('x', b0.w / 2)));
            let y = Math.min(b0.h, Math.max(0, this.num('y', b0.h / 2)));
            let vx = 0;
            let vy = 0;
            const paint = () => {
                const s = this.reduced ? { angle: 0, sx: 1, sy: 1 } : spatialKit27$1.dropStretch(vx, vy);
                drop.style.transform = `translate(${(x - size / 2).toFixed(2)}px, ${(y - size / 2).toFixed(2)}px) rotate(${s.angle}deg) scale(${s.sx}, ${s.sy}) rotate(${-s.angle}deg)`;
                // the copy sits so the point under the middle of the drop is magnified in its middle
                copy.style.transform = `translate(${(size / 2 - x * zoom).toFixed(2)}px, ${(size / 2 - y * zoom).toFixed(2)}px) scale(${zoom})`;
                drop.setAttribute('aria-valuetext', `${Math.round(x)}, ${Math.round(y)}`);
            };
            let lastEmit = '';
            const rest = () => {
                const key = `${Math.round(x)},${Math.round(y)}`;
                if (key === lastEmit)
                    return;
                lastEmit = key;
                this.emit('move', { x: Math.round(x), y: Math.round(y) });
            };
            const sx = spring.createSpring({ value: x, spring: { stiffness: 240, damping: 20 }, onUpdate: (v, vel) => ((x = v), (vx = vel), paint()), onRest: rest });
            const sy = spring.createSpring({ value: y, spring: { stiffness: 240, damping: 20 }, onUpdate: (v, vel) => ((y = v), (vy = vel), paint()), onRest: rest });
            const move = (nx, ny) => {
                const b = box();
                const tx = Math.min(b.w, Math.max(0, Number.isFinite(nx) ? nx : x));
                const ty = Math.min(b.h, Math.max(0, Number.isFinite(ny) ? ny : y));
                if (this.reduced) {
                    sx.jump(tx);
                    sy.jump(ty);
                    vx = vy = 0;
                    paint();
                    rest();
                    return;
                }
                sx.set(tx);
                sy.set(ty);
            };
            this._api = { at: () => ({ x, y }), move };
            let drag = null;
            const local = (e) => {
                const r = root.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };
            this.listen(drop, 'pointerdown', (e) => {
                if (drag || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                const p = local(e);
                drag = { id: e.pointerId, dx: p.x - sx.target, dy: p.y - sy.target };
                try {
                    drop.setPointerCapture(e.pointerId);
                }
                catch {
                    /* gone */
                }
                root.toggleAttribute('data-dragging', true);
                microKit16.tick(this, 6);
                e.preventDefault();
            });
            this.listen(drop, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const p = local(e);
                move(p.x - drag.dx, p.y - drag.dy);
            });
            const drop2 = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                drag = null;
                root.removeAttribute('data-dragging');
                if (drop.hasPointerCapture?.(e.pointerId))
                    drop.releasePointerCapture(e.pointerId);
            };
            this.listen(drop, 'pointerup', drop2);
            this.listen(drop, 'pointercancel', drop2);
            this.listen(drop, 'lostpointercapture', drop2);
            this.listen(window, 'blur', () => drag && drop2({ pointerId: drag.id }));
            if (follow)
                this.listen(root, 'pointermove', (e) => {
                    if (drag || e.pointerType !== 'mouse')
                        return;
                    const p = local(e);
                    move(p.x, p.y);
                });
            this.listen(drop, 'keydown', (e) => {
                const d = e.shiftKey ? 40 : 10;
                const step = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                const s = step[e.key];
                if (!s)
                    return;
                e.preventDefault();
                move(sx.target + s[0], sy.target + s[1]);
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    copy.style.width = `${content.offsetWidth || 0}px`;
                    move(sx.target, sy.target);
                });
                ro.observe(content);
                this.onCleanup(() => ro.disconnect());
            }
            paint();
            lastEmit = `${Math.round(x)},${Math.round(y)}`;
            this.onCleanup(() => {
                sx.stop();
                sy.stop();
                this.append(...content.childNodes);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLiquidLens = defineLiquidLens;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/liquid-lens.cjs.map