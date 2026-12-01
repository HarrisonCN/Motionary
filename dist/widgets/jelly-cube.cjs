'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

function defineJellyCube(tag = 'usa-jelly-cube') {
    const ctor = base.defineElement(tag, (Base) => class JellyCube extends Base {
        constructor() {
            super(...arguments);
            this._poke = null;
        }
        static get observedAttributes() {
            return ['label', 'room', 'disabled', 'feel', 'haptics'];
        }
        poke() {
            this._poke?.();
        }
        mount() {
            const disabled = this.flag('disabled');
            const room = Math.max(10, this.num('room', 70));
            const root = moments.make('div', 'usa-umk usa-jelly');
            const cube = moments.make('div', 'usa-jelly-cube');
            cube.setAttribute('role', 'button');
            cube.setAttribute('aria-label', this.str('label', 'Poke the jelly'));
            if (disabled)
                cube.setAttribute('aria-disabled', 'true');
            else
                cube.tabIndex = 0;
            cube.append(moments.make('span', 'usa-jelly-shine'));
            root.append(cube, moments.make('span', 'usa-jelly-shadow'));
            this.append(root);
            let g = null;
            const group = microKit16.hostSprings(this, { x: 0, y: 0, p: 0 }, (v) => {
                const s = this.reduced || !g ? { angle: 0, along: 1, across: 1 } : momentsKit23.jellyStretch(g.velocity('x'), g.velocity('y'));
                cube.style.transform = momentsKit23.jellyTransform(v.x, v.y, s, v.p);
                root.style.setProperty('--lift', String(Math.round(Math.min(1, Math.hypot(v.x, v.y) / room) * 100) / 100));
            });
            g = group;
            group.jump({ x: 0, y: 0, p: 0 });
            const home = (x, y) => {
                group.set({ x: 0, y: 0 }, { spring: 'jelly' });
                microKit16.tick(this, 10);
                this.emit('poke', { x: Math.round(x), y: Math.round(y) });
            };
            const squash = () => {
                if (disabled)
                    return;
                if (this.reduced)
                    group.jump({ p: 0 });
                else {
                    group.jump({ p: 0.38 });
                    group.set({ p: 0 }, { spring: 'jelly' });
                }
                microKit16.tick(this, [6, 20, 6]);
                this.emit('poke', { x: 0, y: 0 });
            };
            this._poke = squash;
            let drag = null;
            // a drag ends with a click too; one that comes right after a drag is part of it
            let dragged = 0;
            let nudge = 0;
            this.listen(cube, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ox: group.get('x'), oy: group.get('y'), moved: false, tx: 0, ty: 0 };
                try {
                    cube.setPointerCapture?.(e.pointerId);
                }
                catch {
                    /* synthetic event */
                }
                e.preventDefault();
            });
            this.listen(cube, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const dx = e.clientX - drag.x0;
                const dy = e.clientY - drag.y0;
                if (!drag.moved && Math.hypot(dx, dy) < 4)
                    return;
                drag.moved = true;
                const p = momentsKit23.jellyLeash(drag.ox + dx, drag.oy + dy, room);
                drag.tx = p.x;
                drag.ty = p.y;
                // a stiff spring towards the pointer, so the block keeps a velocity to stretch by
                if (this.reduced)
                    group.jump(p);
                else
                    group.set(p, { spring: 'drag' });
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const d = drag;
                drag = null;
                if (!d.moved)
                    return;
                dragged = Date.now();
                // reported from where it was pulled to, which the block may not have caught up with yet
                home(d.tx, d.ty);
            };
            this.listen(cube, 'pointerup', end);
            this.listen(cube, 'pointercancel', end);
            this.listen(cube, 'click', () => {
                if (dragged && Date.now() - dragged < 300) {
                    dragged = 0;
                    return;
                }
                dragged = 0;
                squash();
            });
            this.listen(cube, 'keydown', (e) => {
                if (disabled)
                    return;
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!e.repeat)
                        squash();
                    return;
                }
                const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
                if (!step)
                    return;
                e.preventDefault();
                const x = step[0] * room * 0.6;
                const y = step[1] * room * 0.6;
                // a nudge: out, then back home with a wobble
                if (this.reduced) {
                    this.emit('poke', { x: Math.round(x), y: Math.round(y) });
                    return;
                }
                group.set({ x, y }, { spring: 'snappy' });
                clearTimeout(nudge);
                nudge = setTimeout(() => home(x, y), 140);
            });
            this.onCleanup(() => {
                clearTimeout(nudge);
                group.stop();
                root.remove();
                this._poke = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineJellyCube = defineJellyCube;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/jelly-cube.cjs.map