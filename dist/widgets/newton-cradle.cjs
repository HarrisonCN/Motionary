'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var deskKit25 = require('../chunks/desk-kit-25-BQZKH9Es.cjs');

function defineNewtonCradle(tag = 'usa-newton-cradle') {
    const ctor = base.defineElement(tag, (Base) => class NewtonCradle extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['count', 'amp', 'label', 'disabled', 'haptics'];
        }
        get swinging() {
            return this._api?.swinging() ?? false;
        }
        swing(amp) {
            this._api?.swing(amp);
        }
        mount() {
            const n = Math.min(7, Math.max(3, Math.round(this.num('count', 5))));
            const amp = Math.min(60, Math.max(8, this.num('amp', 32)));
            const disabled = this.flag('disabled');
            const root = moments.make('button', 'usa-desk usa-cradle');
            root.type = 'button';
            root.setAttribute('aria-label', this.str('label', 'Swing the cradle'));
            root.style.setProperty('--n', String(n));
            if (disabled)
                root.disabled = true;
            const arms = Array.from({ length: n }, (_, i) => {
                const arm = moments.make('span', 'usa-cradle-arm');
                arm.setAttribute('aria-hidden', 'true');
                arm.style.setProperty('--i', String(i));
                if (i === 0 || i === n - 1)
                    arm.dataset.end = i ? 'right' : 'left';
                arm.append(moments.make('span', 'usa-cradle-ball'));
                root.append(arm);
                return arm;
            });
            this.append(root);
            // angles in degrees, positive to the right; CSS turns the other way round
            const pose = (left, right) => {
                arms[0].style.setProperty('--a', `${-left}deg`);
                arms[n - 1].style.setProperty('--a', `${-right}deg`);
            };
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            let moving = false;
            const release = (a) => {
                if (disabled)
                    return;
                const A = Math.round(Math.max(-60, Math.min(60, a)) * 10) / 10;
                if (!A)
                    return;
                stopLoop();
                this.emit('swing', { amp: A });
                if (this.reduced) {
                    pose(0, 0);
                    this.emit('settle', { clicks: 0 });
                    return;
                }
                moving = true;
                let t0 = 0;
                let heard = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const s = deskKit25.cradleSwing(t - t0, A);
                    pose(s.left, s.right);
                    const c = deskKit25.cradleClicks(t - t0);
                    if (c > heard && !s.done) {
                        heard = c;
                        microKit16.tick(this, 4);
                    }
                    if (s.done) {
                        stopLoop();
                        pose(0, 0);
                        moving = false;
                        this.emit('settle', { clicks: heard });
                    }
                }, this);
            };
            this._api = {
                swing: (a) => release(typeof a === 'number' && Number.isFinite(a) ? a : amp),
                swinging: () => moving,
            };
            // drag an end ball out, then let go
            let drag = null;
            let dragged = false;
            // the string's length to the middle of the ball (jsdom has no layout: 110 px)
            const len = () => {
                const ball = arms[0].firstElementChild;
                return arms[0].offsetHeight ? arms[0].offsetHeight - (ball?.offsetHeight || 0) / 2 : 110;
            };
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                const arm = e.target.closest?.('[data-end]');
                if (!arm)
                    return;
                stopLoop();
                moving = false;
                pose(0, 0);
                drag = { side: arm.dataset.end, x0: e.clientX, a: 0 };
                dragged = false;
                root.setPointerCapture?.(e.pointerId);
            });
            this.listen(root, 'pointermove', (e) => {
                if (!drag)
                    return;
                const dx = e.clientX - drag.x0;
                if (Math.abs(dx) > 4)
                    dragged = true;
                const a = deskKit25.cradleLift(dx, len());
                // an end ball only lifts outwards
                drag.a = drag.side === 'left' ? Math.min(0, a) : Math.max(0, a);
                if (!this.reduced)
                    pose(drag.side === 'left' ? drag.a : 0, drag.side === 'right' ? drag.a : 0);
            });
            const end = () => {
                if (!drag)
                    return;
                const a = drag.a;
                drag = null;
                if (dragged && Math.abs(a) >= 3)
                    release(-a);
                else if (dragged)
                    pose(0, 0);
            };
            this.listen(root, 'pointerup', end);
            this.listen(root, 'pointercancel', () => {
                drag = null;
                dragged = false;
                if (!moving)
                    pose(0, 0);
            });
            // a press, Enter or Space; the click that ends a drag has already let the ball go
            this.listen(root, 'click', () => {
                if (dragged) {
                    dragged = false;
                    return;
                }
                release(amp);
            });
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: deskKit25.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineNewtonCradle = defineNewtonCradle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/newton-cradle.cjs.map