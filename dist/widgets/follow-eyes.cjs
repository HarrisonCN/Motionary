'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

function defineFollowEyes(tag = 'usa-follow-eyes') {
    const ctor = base.defineElement(tag, (Base) => class FollowEyes extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['count', 'label', 'lazy', 'feel'];
        }
        blink() {
            this._api?.blink();
        }
        lookAt(x, y) {
            this._api?.look(x, y);
        }
        mount() {
            const n = Math.min(6, Math.max(1, Math.round(this.num('count', 2))));
            const label = this.str('label', '');
            const root = moments.make('span', 'usa-toy usa-eyes');
            if (label) {
                root.setAttribute('role', 'img');
                root.setAttribute('aria-label', label);
            }
            else
                root.setAttribute('aria-hidden', 'true');
            const balls = Array.from({ length: n }, () => {
                const ball = moments.make('span', 'usa-eyes-ball');
                const pupil = moments.make('span', 'usa-eyes-pupil');
                const lid = moments.make('span', 'usa-eyes-lid');
                ball.append(pupil, lid);
                return { ball, pupil, lid };
            });
            root.append(...balls.map((b) => b.ball));
            this.append(root);
            const init = { wide: 1 };
            balls.forEach((_, i) => {
                init[`x${i}`] = 0;
                init[`y${i}`] = 0;
            });
            const group = microKit16.hostSprings(this, init, (v) => {
                balls.forEach((b, i) => {
                    b.pupil.style.setProperty('--px', `${Math.round(v[`x${i}`] * 100) / 100}px`);
                    b.pupil.style.setProperty('--py', `${Math.round(v[`y${i}`] * 100) / 100}px`);
                    b.ball.style.setProperty('--wide', String(Math.round(v.wide * 1000) / 1000));
                });
            });
            let wide = false;
            const look = (x, y) => {
                if (this.reduced)
                    return;
                const targets = {};
                let near = Infinity;
                balls.forEach((b, i) => {
                    const r = b.ball.getBoundingClientRect();
                    const size = r.width || 36;
                    const dx = x - (r.left + r.width / 2);
                    const dy = y - (r.top + r.height / 2);
                    near = Math.min(near, Math.hypot(dx, dy) / size);
                    const p = toyKit24$1.lookAt(dx, dy, size * 0.26);
                    targets[`x${i}`] = p.x;
                    targets[`y${i}`] = p.y;
                });
                group.set(targets, { spring: 'snappy' });
                const close = near < 1.1;
                if (close !== wide) {
                    wide = close;
                    group.set({ wide: close ? 1.12 : 1 }, { spring: close ? 'pop' : 'gentle' });
                }
            };
            let blinking;
            let timer = 0;
            const shut = (v) => balls.forEach((b) => b.lid.style.setProperty('--lid', String(Math.round(v * 100) / 100)));
            const blink = (auto) => {
                if (timer)
                    clearTimeout(timer);
                timer = 0;
                if (!this.isConnected)
                    return;
                this.emit('blink', { auto });
                if (this.reduced)
                    return;
                blinking?.();
                let t0 = 0;
                blinking = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    shut(toyKit24$1.lidAt(t - t0, 180));
                    if (t - t0 >= 180) {
                        shut(0);
                        blinking?.();
                        blinking = undefined;
                        timer = window.setTimeout(() => blink(true), toyKit24$1.blinkGap(Math.random()));
                    }
                }, this);
            };
            this._api = { blink: () => blink(false), look };
            const target = this.flag('lazy') ? root : document;
            this.listen(target, 'pointermove', (e) => look(e.clientX, e.clientY));
            if (this.flag('lazy'))
                this.listen(root, 'pointerleave', () => !this.reduced && group.set(Object.fromEntries(balls.flatMap((_, i) => [[`x${i}`, 0], [`y${i}`, 0]])), { spring: 'gentle' }));
            if (!this.reduced)
                timer = window.setTimeout(() => blink(true), toyKit24$1.blinkGap(Math.random()));
            this.onCleanup(() => {
                if (timer)
                    clearTimeout(timer);
                blinking?.();
                group.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFollowEyes = defineFollowEyes;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/follow-eyes.cjs.map