'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyFace = require('../chunks/toy-face-BvBlrUVE.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

function defineMochiJump(tag = 'usa-mochi-jump') {
    const ctor = base.defineElement(tag, (Base) => class MochiJump extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['max', 'charge', 'label', 'disabled', 'haptics'];
        }
        get jumping() {
            return this._api?.jumping() ?? false;
        }
        jump(power) {
            this._api?.jump(power);
        }
        mount() {
            const max = Math.max(14, this.num('max', 90));
            const full = Math.max(100, this.num('charge', 900));
            const disabled = this.flag('disabled');
            const btn = moments.make('button', 'usa-toy usa-mochi');
            btn.type = 'button';
            btn.setAttribute('aria-label', this.str('label', 'Jump'));
            if (disabled)
                btn.disabled = true;
            const shadow = moments.make('span', 'usa-mochi-shadow');
            shadow.setAttribute('aria-hidden', 'true');
            const face = toyFace.toyFace('usa-mochi-body');
            const meter = moments.make('span', 'usa-mochi-meter');
            meter.setAttribute('aria-hidden', 'true');
            btn.append(meter, shadow, face.el);
            this.append(btn);
            const pose = (y, sx, sy) => {
                face.el.style.transform = y || sx !== 1 || sy !== 1 ? `translateY(${-Math.round(y * 100) / 100}px) scale(${sx}, ${sy})` : '';
                shadow.style.setProperty('--sh', String(Math.round(Math.max(0.35, 1 - y / (max * 1.6)) * 100) / 100));
            };
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            let charging = 0; // time the hold started
            let flying = false;
            const startCharge = () => {
                if (disabled || flying || charging)
                    return;
                charging = performance.now() || 1;
                face.mood('');
                if (this.reduced)
                    return;
                stopLoop();
                loop = base.onFrame((t) => {
                    const c = toyKit24$1.mochiCharge(t - charging, full);
                    const k = toyKit24$1.squash(c * 0.8);
                    pose(0, k.sx, k.sy);
                    meter.style.setProperty('--charge', String(c));
                }, this);
            };
            const launch = (power) => {
                const p = Math.min(1, Math.max(0, power));
                const height = toyKit24$1.jumpHeight(p, max);
                charging = 0;
                stopLoop();
                meter.style.setProperty('--charge', '0');
                microKit16.tick(this, p > 0.6 ? [10, 20, 10] : 8);
                this.emit('jump', { power: Math.round(p * 100) / 100, height });
                if (this.reduced) {
                    this.emit('land', { height });
                    return;
                }
                flying = true;
                face.mood('o');
                let t0 = 0;
                let touched = false;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const s = toyKit24$1.mochiHop(t - t0, height);
                    pose(s.y, s.sx, s.sy);
                    if (!touched && s.y === 0 && t - t0 > 30) {
                        touched = true;
                        face.mood('');
                        microKit16.tick(this, 6);
                    }
                    if (s.done) {
                        stopLoop();
                        pose(0, 1, 1);
                        flying = false;
                        this.emit('land', { height });
                    }
                }, this);
            };
            const release = () => {
                if (!charging)
                    return;
                launch(toyKit24$1.mochiCharge(performance.now() - charging, full));
            };
            const cancel = () => {
                if (!charging)
                    return;
                charging = 0;
                stopLoop();
                meter.style.setProperty('--charge', '0');
                pose(0, 1, 1);
            };
            this._api = {
                jump: (power) => {
                    if (disabled || flying)
                        return;
                    launch(typeof power === 'number' && Number.isFinite(power) ? power : 0.5);
                },
                jumping: () => flying,
            };
            this.listen(btn, 'pointerdown', (e) => {
                if (e.button !== 0)
                    return;
                btn.setPointerCapture?.(e.pointerId);
                startCharge();
            });
            this.listen(btn, 'pointerup', release);
            this.listen(btn, 'pointercancel', cancel);
            this.listen(btn, 'keydown', (e) => {
                if (e.key === ' ' || e.key === 'Spacebar') {
                    e.preventDefault();
                    if (!e.repeat)
                        startCharge();
                }
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!e.repeat && !charging)
                        this._api?.jump(0.3);
                }
            });
            this.listen(btn, 'keyup', (e) => {
                if (e.key === ' ' || e.key === 'Spacebar') {
                    e.preventDefault();
                    release();
                }
            });
            this.listen(btn, 'blur', cancel);
            // a pointer press and the keys are handled above (their keys' default clicks are prevented); a click with no
            // pointer behind it (a screen reader's, or el.click()) is a hop
            this.listen(btn, 'click', (e) => {
                if (e.detail === 0 && !charging)
                    this._api?.jump(0.3);
            });
            this.onCleanup(() => {
                stopLoop();
                btn.remove();
                this._api = null;
            });
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMochiJump = defineMochiJump;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/mochi-jump.cjs.map