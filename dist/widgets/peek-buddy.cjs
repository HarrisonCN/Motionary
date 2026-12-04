'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyFace = require('../chunks/toy-face-BvBlrUVE.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

function definePeekBuddy(tag = 'usa-peek-buddy') {
    const ctor = base.defineElement(tag, (Base) => class PeekBuddy extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._out = false;
            this._api = null;
        }
        static get observedAttributes() {
            return ['edge', 'at', 'trigger', 'show', 'feel', 'haptics'];
        }
        get out() {
            return this._out;
        }
        show() {
            this._api?.set(true);
        }
        hide() {
            this._api?.set(false);
        }
        mount() {
            if (!this._source) {
                this._source = [...this.childNodes];
                this._source.forEach((n) => n.parentNode === this && this.removeChild(n));
            }
            const edge = toyKit24$1.peekEdge(this.str('edge', 'top'));
            const at = Math.min(1, Math.max(0, this.num('at', 0.5)));
            const reveal = Math.min(1, Math.max(0, this.num('show', 0.6)));
            const trigger = this.str('trigger', 'hover');
            const root = moments.make('div', 'usa-toy usa-peek');
            root.dataset.edge = edge;
            root.style.setProperty('--at', String(at));
            const slot = moments.make('span', 'usa-peek-slot');
            slot.setAttribute('aria-hidden', 'true');
            const face = toyFace.toyFace();
            slot.append(face.el);
            const card = moments.make('div', 'usa-peek-card');
            card.append(...this._source.map((n) => n.cloneNode(true)));
            root.append(slot, card);
            this.append(root);
            const size = () => slot.offsetWidth || 56;
            const group = microKit16.hostSprings(this, { o: 0 }, (v) => {
                face.el.style.transform = toyKit24$1.peekTransform(edge, v.o, size(), reveal);
            });
            face.el.style.transform = toyKit24$1.peekTransform(edge, 0, size(), reveal);
            const set = (out) => {
                if (out === this._out)
                    return;
                this._out = out;
                root.toggleAttribute('data-out', out);
                if (this.reduced)
                    group.jump({ o: out ? 1 : 0 });
                else
                    group.set({ o: out ? 1 : 0 }, { spring: out ? 'bouncy' : 'snappy' });
                if (!out)
                    face.look(0, 0);
                if (out)
                    microKit16.tick(this, 6);
                this.emit('peek', { out });
            };
            this._api = { set };
            if (trigger === 'always')
                set(true);
            else if (trigger === 'view')
                this.inView((v) => v && set(true), { threshold: 0.4 });
            else {
                this.listen(root, 'pointerenter', () => set(true));
                this.listen(root, 'pointerleave', () => set(false));
                this.listen(root, 'focusin', () => set(true));
                this.listen(root, 'focusout', (e) => {
                    if (!root.contains(e.relatedTarget))
                        set(false);
                });
            }
            // eyes on the pointer while it is out
            this.listen(root, 'pointermove', (e) => {
                if (!this._out)
                    return;
                const r = slot.getBoundingClientRect();
                let dx = e.clientX - (r.left + r.width / 2);
                let dy = e.clientY - (r.top + r.height / 2);
                // the buddy is turned to face out of its edge, so turn the pointer with it
                if (edge === 'bottom')
                    [dx, dy] = [-dx, -dy];
                else if (edge === 'left')
                    [dx, dy] = [-dy, dx];
                else if (edge === 'right')
                    [dx, dy] = [dy, -dx];
                face.look(dx, dy);
            });
            // a blink now and then
            let timer = 0;
            let blinking;
            const blink = () => {
                timer = 0;
                if (this.reduced || !this.isConnected)
                    return;
                blinking?.();
                let t0 = 0;
                blinking = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    face.lid(toyKit24$1.lidAt(t - t0));
                    if (t - t0 >= 160) {
                        face.lid(0);
                        blinking?.();
                        blinking = undefined;
                        timer = window.setTimeout(blink, toyKit24$1.blinkGap(Math.random()));
                    }
                }, this);
            };
            if (!this.reduced)
                timer = window.setTimeout(blink, toyKit24$1.blinkGap(Math.random()));
            this.onCleanup(() => {
                if (timer)
                    clearTimeout(timer);
                blinking?.();
                group.stop();
                root.remove();
                this._api = null;
                this._out = false;
            });
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePeekBuddy = definePeekBuddy;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/peek-buddy.cjs.map