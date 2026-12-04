'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
const W = 200;
const H = 120;
const BIG = { x: 70, y: 60, r: 26 };
const SMALL = { x: 142, y: 60, r: 14 };
function defineMergeDrops(tag = 'usa-merge-drops') {
    const ctor = base.defineElement(tag, (Base) => class MergeDrops extends Base {
        constructor() {
            super(...arguments);
            this._merged = false;
            this._set = null;
        }
        static get observedAttributes() {
            return ['merged', 'label', 'disabled', 'feel', 'haptics'];
        }
        get merged() {
            return this._merged;
        }
        set merged(v) {
            if (this._set)
                this._set(!!v, false);
            else
                this._merged = !!v;
        }
        mount() {
            const attr = this.getAttribute('merged');
            if (attr !== this._seen) {
                this._seen = attr;
                this._merged = this.flag('merged');
            }
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-umk usa-merge');
            root.setAttribute('role', 'button');
            root.setAttribute('aria-label', this.str('label', 'Merge the drops'));
            if (disabled)
                root.setAttribute('aria-disabled', 'true');
            else
                root.tabIndex = 0;
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            svg.setAttribute('aria-hidden', 'true');
            const id = microKit16.uid('usa-merge-goo');
            const defs = document.createElementNS(SVG, 'defs');
            const filter = document.createElementNS(SVG, 'filter');
            filter.id = id;
            filter.setAttribute('x', '-20%');
            filter.setAttribute('y', '-40%');
            filter.setAttribute('width', '140%');
            filter.setAttribute('height', '180%');
            const blur = document.createElementNS(SVG, 'feGaussianBlur');
            blur.setAttribute('in', 'SourceGraphic');
            blur.setAttribute('stdDeviation', '7');
            blur.setAttribute('result', 'b');
            const matrix = document.createElementNS(SVG, 'feColorMatrix');
            matrix.setAttribute('in', 'b');
            matrix.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10');
            filter.append(blur, matrix);
            defs.append(filter);
            const g = document.createElementNS(SVG, 'g');
            g.setAttribute('filter', `url(#${id})`);
            g.setAttribute('class', 'usa-merge-liquid');
            const big = document.createElementNS(SVG, 'circle');
            const small = document.createElementNS(SVG, 'circle');
            small.setAttribute('class', 'usa-merge-small');
            g.append(big, small);
            svg.append(defs, g);
            root.append(svg);
            this.append(root);
            const home = (m) => (m
                ? { sx: BIG.x, sy: BIG.y, sr: 0, br: momentsKit23.mergedRadius(BIG.r, SMALL.r), bx: 0 }
                : { sx: SMALL.x, sy: SMALL.y, sr: SMALL.r, br: BIG.r, bx: 0 });
            const group = microKit16.hostSprings(this, home(this._merged), (v) => {
                small.setAttribute('cx', String(Math.round(v.sx * 10) / 10));
                small.setAttribute('cy', String(Math.round(v.sy * 10) / 10));
                small.setAttribute('r', String(Math.max(0, Math.round(v.sr * 10) / 10)));
                big.setAttribute('cx', String(Math.round((BIG.x + v.bx) * 10) / 10));
                big.setAttribute('cy', String(BIG.y));
                big.setAttribute('r', String(Math.max(0, Math.round(v.br * 10) / 10)));
            });
            group.jump(home(this._merged));
            const paint = () => root.setAttribute('aria-pressed', String(this._merged));
            const set = (on, user) => {
                if (on === this._merged)
                    return;
                this._merged = on;
                paint();
                if (this.reduced)
                    group.jump(home(on));
                else if (on) {
                    // drawn in, then the big drop swells as the small one disappears into it
                    group.set({ sx: BIG.x, sy: BIG.y, bx: 0 }, { spring: 'snappy' });
                    group.set({ sr: 0, br: momentsKit23.mergedRadius(BIG.r, SMALL.r) }, { spring: 'jelly' });
                }
                else {
                    group.jump({ sr: SMALL.r * 0.6 });
                    group.set({ sx: SMALL.x, sy: SMALL.y, sr: SMALL.r }, { spring: 'pop' });
                    group.set({ br: BIG.r, bx: 0 }, { spring: 'jelly' });
                }
                if (user)
                    microKit16.tick(this, on ? [8, 30, 8] : 8);
                this.emit('change', { merged: on });
            };
            this._set = set;
            paint();
            // pointer → viewBox units
            const toBox = (e, r) => ({ x: ((e.clientX - r.left) / (r.width || W)) * W, y: ((e.clientY - r.top) / (r.height || H)) * H });
            let drag = null;
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || this._merged || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                const r = root.getBoundingClientRect();
                const p = toBox(e, r);
                const sx = group.get('sx');
                const sy = group.get('sy');
                // only the small drop (with a little room round it) is grabbed
                if (Math.hypot(p.x - sx, p.y - sy) > SMALL.r + 16)
                    return;
                drag = { id: e.pointerId, r, dx: sx - p.x, dy: sy - p.y, moved: false, x0: e.clientX, y0: e.clientY };
                try {
                    root.setPointerCapture?.(e.pointerId);
                }
                catch {
                    /* synthetic event */
                }
            });
            this.listen(root, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 4)
                    return;
                drag.moved = true;
                const p = toBox(e, drag.r);
                const x = Math.min(W - 6, Math.max(6, p.x + drag.dx));
                const y = Math.min(H - 6, Math.max(6, p.y + drag.dy));
                const d = Math.hypot(x - BIG.x, y - BIG.y);
                const pull = momentsKit23.dropPull(d, BIG.r, SMALL.r);
                group.jump({ sx: x, sy: y });
                // the big drop leans towards the small one as they near
                group.set({ bx: (pull * 7 * (x - BIG.x)) / Math.max(1, d) }, { spring: 'drag' });
            });
            // a drag ends with a click too; one that comes right after a drag is part of it
            let dragged = 0;
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const d = drag;
                drag = null;
                if (!d.moved)
                    return;
                dragged = Date.now();
                const dist = Math.hypot(group.get('sx') - BIG.x, group.get('sy') - BIG.y);
                if (momentsKit23.dropsMerge(dist, BIG.r, SMALL.r))
                    set(true, true);
                else
                    group.set({ sx: SMALL.x, sy: SMALL.y, bx: 0 }, { spring: 'jelly' });
            };
            this.listen(root, 'pointerup', end);
            this.listen(root, 'pointercancel', end);
            this.listen(root, 'click', () => {
                if (dragged && Date.now() - dragged < 300) {
                    dragged = 0;
                    return;
                }
                dragged = 0;
                if (!disabled)
                    set(!this._merged, true);
            });
            this.listen(root, 'keydown', (e) => {
                if (disabled || (e.key !== 'Enter' && e.key !== ' '))
                    return;
                e.preventDefault();
                if (!e.repeat)
                    set(!this._merged, true);
            });
            this.onCleanup(() => {
                group.stop();
                root.remove();
                this._set = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMergeDrops = defineMergeDrops;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/merge-drops.cjs.map