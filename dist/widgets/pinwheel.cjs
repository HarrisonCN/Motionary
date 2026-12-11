'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-D9QmeUkb.cjs');

const COLOURS = ['#ff6b5b', '#ffc93c', '#4cb8ff', '#6ad48a', '#c18bff', '#ff8fc1', '#ffa45b', '#5de0c8'];
function definePinwheel(tag = 'usa-pinwheel') {
    const ctor = base.defineElement(tag, (Base) => class Pinwheel extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['blades', 'friction', 'colors', 'breath', 'label', 'disabled', 'haptics'];
        }
        get rpm() {
            return this._api?.rpm() ?? 0;
        }
        get angle() {
            return this._api?.angle() ?? 0;
        }
        spin(degPerSec) {
            this._api?.spin(degPerSec);
        }
        mount() {
            const disabled = this.flag('disabled');
            const blades = Math.min(8, Math.max(3, Math.round(this.num('blades', 4))));
            const friction = Math.min(10, Math.max(0.05, this.num('friction', 0.9)));
            const label = this.str('label', 'Pinwheel');
            const custom = this.str('colors', '').split(/[\s,]+/).filter((c) => /^#[0-9a-f]{3,8}$|^[a-z]+$/i.test(c));
            const palette = custom.length ? custom : COLOURS;
            let angle = 0;
            let vel = 0; // degrees a second
            let blowing = false;
            let dragging = false;
            let samples = [];
            let grabAt = 0;
            let grabAngle = 0;
            let raf = 0;
            let last = 0;
            let visible = true;
            let spokenRest = true;
            const root = moments.make('div', 'usa-quiet usa-pin');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('div', 'usa-pin-stage');
            const wheel = moments.make('div', 'usa-pin-wheel');
            wheel.setAttribute('role', 'button');
            wheel.setAttribute('aria-label', `${label}: hold Space to blow`);
            wheel.tabIndex = disabled ? -1 : 0;
            if (disabled)
                wheel.setAttribute('aria-disabled', 'true');
            const breeze = moments.make('div', 'usa-pin-breeze');
            const spinEl = moments.make('div', 'usa-pin-spin');
            const svg = quietKit34.qSvg('svg', { viewBox: '-50 -50 100 100', width: '100%', height: '100%', 'aria-hidden': 'true' });
            for (let i = 0; i < blades; i++) {
                // each blade is a square's corner folded in to the middle: a big triangle and its darker fold
                const a = (i / blades) * Math.PI * 2;
                const b = a + (Math.PI * 2) / blades;
                const p = (r, t) => `${(Math.sin(t) * r).toFixed(2)} ${(-Math.cos(t) * r).toFixed(2)}`;
                const c = palette[i % palette.length];
                svg.append(quietKit34.qSvg('path', { d: `M0 0 L${p(46, a)} L${p(30, (a + b) / 2)} Z`, fill: c }));
                svg.append(quietKit34.qSvg('path', { d: `M0 0 L${p(30, (a + b) / 2)} L${p(46, b - 0.06)} Z`, fill: c, opacity: 0.62 }));
            }
            svg.append(quietKit34.qSvg('circle', { r: 4, fill: '#f6f2ea', stroke: '#b9b2a6', 'stroke-width': 1 }));
            spinEl.append(svg);
            breeze.append(spinEl);
            wheel.append(breeze);
            const stick = moments.make('span', 'usa-pin-stick');
            stick.setAttribute('aria-hidden', 'true');
            stage.append(wheel, stick);
            const row = moments.make('div', 'usa-quiet-row');
            const blow = moments.make('button', 'usa-quiet-pill', 'Blow');
            blow.type = 'button';
            blow.setAttribute('aria-label', `Blow on the ${label.toLowerCase()} (hold)`);
            if (disabled)
                blow.disabled = true;
            const rpmEl = moments.make('span', 'usa-pin-rpm usa-quiet-mono');
            row.append(blow, rpmEl);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(stage, row, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 5000);
            const draw = () => {
                spinEl.style.setProperty('--r', `${Math.round(angle * 10) / 10}deg`);
                root.toggleAttribute('data-spinning', vel !== 0 || dragging || blowing);
                const r = quietKit34.rpmOf(vel);
                rpmEl.textContent = `${r} rpm`;
            };
            const rest = () => {
                if (spokenRest)
                    return;
                spokenRest = true;
                status.textContent = `${label} stopped`;
                this.emit('stop', {});
            };
            const frame = (t) => {
                raf = 0;
                const dt = last ? Math.min(60, t - last) : 16;
                last = t;
                if (blowing)
                    vel = Math.min(1800, (vel || 60) + 900 * (dt / 1000));
                else if (!dragging)
                    vel = quietKit34.spinDecay(vel, dt, friction);
                if (!dragging)
                    angle = (angle + (vel * dt) / 1000) % 360;
                draw();
                if (!vel && !blowing && !dragging)
                    rest();
                loop();
            };
            const loop = () => {
                if (raf || !visible)
                    return;
                if (!vel && !blowing && !dragging)
                    return;
                if (this.reduced) {
                    // no animation: let the spin run its course at once and say how fast it was
                    const was = quietKit34.rpmOf(vel);
                    vel = 0;
                    rpmEl.textContent = `${was} rpm`;
                    rest();
                    return;
                }
                raf = base.raf(frame, this);
            };
            const spin = (v) => {
                if (disabled || !Number.isFinite(v))
                    return;
                vel = Math.max(-2400, Math.min(2400, v));
                last = 0;
                if (vel) {
                    spokenRest = false;
                    microKit16.tick(this, 4);
                    this.emit('spin', { rpm: quietKit34.rpmOf(vel) });
                }
                draw();
                loop();
            };
            this._api = { rpm: () => quietKit34.rpmOf(vel), angle: () => angle, spin };
            draw();
            const centre = () => {
                const r = wheel.getBoundingClientRect();
                return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
            };
            this.listen(wheel, 'pointerdown', (e) => {
                if (disabled || e.button > 0)
                    return;
                const { cx, cy } = centre();
                dragging = true;
                vel = 0;
                grabAt = quietKit34.angleFrom(cx, cy, e.clientX, e.clientY);
                grabAngle = angle;
                samples = [{ a: grabAt, t: e.timeStamp || performance.now() }];
                wheel.setPointerCapture?.(e.pointerId);
                draw();
                e.preventDefault();
            });
            this.listen(wheel, 'pointermove', (e) => {
                if (!dragging)
                    return;
                const { cx, cy } = centre();
                const a = quietKit34.angleFrom(cx, cy, e.clientX, e.clientY);
                // unwrap so a drag past 12 o'clock keeps counting
                const prev = samples[samples.length - 1];
                let d = a - (((prev.a % 360) + 360) % 360);
                if (d > 180)
                    d -= 360;
                if (d < -180)
                    d += 360;
                const un = prev.a + d;
                samples.push({ a: un, t: e.timeStamp || performance.now() });
                if (samples.length > 12)
                    samples.shift();
                angle = (((grabAngle + un - grabAt) % 360) + 360) % 360;
                draw();
            });
            const release = () => {
                if (!dragging)
                    return;
                dragging = false;
                spin(quietKit34.flickSpeed(samples));
                if (!vel)
                    draw();
            };
            this.listen(wheel, 'pointerup', release);
            this.listen(wheel, 'pointercancel', release);
            const startBlow = () => {
                if (disabled || blowing)
                    return;
                blowing = true;
                spokenRest = false;
                last = 0;
                this.emit('spin', { rpm: quietKit34.rpmOf(vel || 60) });
                draw();
                loop();
            };
            const stopBlow = () => {
                if (!blowing)
                    return;
                blowing = false;
                loop();
            };
            this.listen(blow, 'pointerdown', startBlow);
            this.listen(blow, 'pointerup', stopBlow);
            this.listen(blow, 'pointerleave', stopBlow);
            this.listen(blow, 'pointercancel', stopBlow);
            // the keyboard: a click on Blow without a pointer is one puff
            this.listen(blow, 'click', (e) => {
                if (e.detail === 0)
                    spin(Math.max(Math.abs(vel), 0) + 360);
            });
            this.listen(wheel, 'keydown', (e) => {
                if (e.key !== ' ' && e.key !== 'Enter')
                    return;
                e.preventDefault();
                if (!e.repeat)
                    startBlow();
            });
            this.listen(wheel, 'keyup', (e) => {
                if (e.key === ' ' || e.key === 'Enter')
                    stopBlow();
            });
            this.listen(wheel, 'blur', stopBlow);
            this.inView((v) => {
                visible = v;
                last = 0;
                if (v)
                    loop();
            });
            this.onCleanup(() => {
                base.caf(raf);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePinwheel = definePinwheel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/pinwheel.cjs.map