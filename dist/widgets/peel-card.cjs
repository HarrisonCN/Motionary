'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

const FOLD_DIR = { br: '315deg', bl: '45deg', tr: '225deg', tl: '135deg' };
function definePeelCard(tag = 'usa-peel-card') {
    const ctor = base.defineElement(tag, (Base) => class PeelCard extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._peeled = null;
            this._toggle = null;
        }
        static get observedAttributes() {
            return ['corner', 'depth', 'peeled', 'label', 'feel', 'haptics'];
        }
        get peeled() {
            return this._peeled ?? this.flag('peeled');
        }
        toggle(force) {
            this._toggle?.(force);
        }
        mount() {
            if (!this._source) {
                this._source = [...this.children];
                [...this.childNodes].forEach((n) => this.removeChild(n));
            }
            if (this._peeled === null)
                this._peeled = this.flag('peeled');
            const corner = toyKit24$1.peelCorner(this.str('corner', 'br'));
            const depth = Math.min(1, Math.max(0.1, this.num('depth', 0.55)));
            const root = moments.make('div', 'usa-toy usa-peel');
            root.dataset.corner = corner;
            const back = moments.make('div', 'usa-peel-back');
            const front = moments.make('div', 'usa-peel-front');
            const [face, rear] = this._source;
            if (face)
                front.append(face.cloneNode(true));
            if (rear)
                back.append(rear.cloneNode(true));
            const fold = moments.make('span', 'usa-peel-fold');
            fold.setAttribute('aria-hidden', 'true');
            const flap = moments.make('span', 'usa-peel-flap');
            flap.style.setProperty('--fold-dir', FOLD_DIR[corner]);
            fold.append(flap);
            const tab = moments.make('button', 'usa-peel-tab');
            tab.type = 'button';
            tab.setAttribute('aria-label', this.str('label', 'Peel back'));
            root.append(back, front, fold, tab);
            this.append(root);
            let w = 0;
            let h = 0;
            const measure = () => {
                w = front.offsetWidth || w || 280;
                h = front.offsetHeight || h || 160;
            };
            measure();
            const full = () => Math.min(w, h) * depth;
            const draw = (d) => {
                const s = toyKit24$1.peelShapes(corner, w, h, d);
                front.style.clipPath = d > 0.5 ? s.front : '';
                flap.style.clipPath = s.flap;
                fold.style.visibility = d > 0.5 ? '' : 'hidden';
            };
            let hover = false;
            let dragging = false;
            const rest = () => (this._peeled ? full() : this.reduced ? 0 : hover ? 14 : 6);
            const group = microKit16.hostSprings(this, { d: 0 }, (v) => draw(Math.max(0, v.d)));
            group.jump({ d: rest() });
            draw(rest());
            const sync = () => {
                tab.setAttribute('aria-pressed', String(!!this._peeled));
                root.toggleAttribute('data-peeled', !!this._peeled);
                back.toggleAttribute('inert', !this._peeled);
                if (this._peeled)
                    back.removeAttribute('aria-hidden');
                else
                    back.setAttribute('aria-hidden', 'true');
            };
            sync();
            const settle = () => {
                if (this.reduced)
                    group.jump({ d: rest() });
                else
                    group.set({ d: rest() }, { spring: this._peeled ? 'bouncy' : 'jelly' });
            };
            const setPeeled = (on) => {
                const was = !!this._peeled;
                this._peeled = on;
                sync();
                settle();
                if (was !== on) {
                    microKit16.tick(this, 8);
                    this.emit('change', { peeled: on });
                }
            };
            this._toggle = (force) => setPeeled(typeof force === 'boolean' ? force : !this._peeled);
            this.listen(root, 'pointerenter', () => {
                hover = true;
                if (!dragging && !this.reduced)
                    settle();
            });
            this.listen(root, 'pointerleave', () => {
                hover = false;
                if (!dragging && !this.reduced)
                    settle();
            });
            // drag the corner; a press without a real drag toggles
            let from = null;
            let moved = false;
            this.listen(tab, 'pointerdown', (e) => {
                if (e.button !== 0)
                    return;
                measure();
                from = { x: e.clientX, y: e.clientY, d: this._peeled ? full() : 0 };
                moved = false;
                dragging = true;
                tab.setPointerCapture?.(e.pointerId);
            });
            this.listen(tab, 'pointermove', (e) => {
                if (!from)
                    return;
                const dx = e.clientX - from.x;
                const dy = e.clientY - from.y;
                if (!moved && Math.hypot(dx, dy) < 6)
                    return;
                moved = true;
                const pull = toyKit24$1.peelDrag(corner, dx, dy) - toyKit24$1.peelDrag(corner, -dx, -dy);
                const d = Math.min(full() * 1.15, Math.max(0, from.d + pull));
                group.jump({ d });
            });
            const end = () => {
                if (!from)
                    return;
                dragging = false;
                from = null;
                if (!moved)
                    return; // the click that follows toggles
                const v = group.get('d');
                setPeeled(v > full() / 2);
            };
            this.listen(tab, 'pointerup', end);
            this.listen(tab, 'pointercancel', end);
            this.listen(tab, 'click', (e) => {
                if (moved) {
                    moved = false;
                    e.preventDefault();
                    return;
                }
                setPeeled(!this._peeled);
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    measure();
                    group.jump({ d: rest() });
                    draw(rest());
                });
                ro.observe(front);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                group.stop();
                root.remove();
                this._toggle = null;
            });
        }
        changed(name) {
            if (name === 'peeled')
                this._peeled = this.flag('peeled');
            super.changed(name);
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePeelCard = definePeelCard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/peel-card.cjs.map