'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

function defineTurntable(tag = 'usa-turntable') {
    const ctor = base.defineElement(tag, (Base) => class Turntable extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['src', 'track', 'artist', 'cover', 'rpm', 'duration', 'label', 'start-label', 'stop-label', 'speed-label', 'arm-label'];
        }
        get playing() {
            return this._api?.on() ?? false;
        }
        get currentTime() {
            return this._api?.time() ?? 0;
        }
        start() {
            this._api?.start();
        }
        stop() {
            this._api?.stop();
        }
        seek(seconds) {
            this._api?.seek(Number(seconds));
        }
        mount() {
            const src = spatialKit27$1.safeMediaUrl(this.str('src'));
            const cover = spatialKit27$1.safeMediaUrl(this.str('cover'));
            const title = this.str('track', 'Untitled');
            const artist = this.str('artist');
            const startWord = this.str('start-label', 'Start');
            const stopWord = this.str('stop-label', 'Stop');
            let rpm = this.num('rpm', 33) >= 40 ? 45 : 33.333;
            const root = moments.make('div', 'usa-sp usa-deck');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Record player'));
            const plinth = moments.make('div', 'usa-deck-plinth');
            const platter = moments.make('div', 'usa-deck-platter');
            const record = moments.make('div', 'usa-deck-record');
            record.setAttribute('aria-hidden', 'true');
            const labelDisc = moments.make('div', 'usa-deck-label');
            if (cover) {
                const img = moments.make('img', 'usa-deck-cover');
                img.alt = '';
                img.decoding = 'async';
                img.src = cover;
                labelDisc.append(img);
            }
            else
                labelDisc.append(moments.make('span', 'usa-deck-label-text', title));
            record.append(moments.make('span', 'usa-deck-grooves'), moments.make('span', 'usa-deck-shine'), labelDisc);
            platter.append(record);
            const arm = moments.make('div', 'usa-deck-arm');
            arm.tabIndex = 0;
            arm.setAttribute('role', 'slider');
            arm.setAttribute('aria-label', this.str('arm-label', 'Tone arm: position in the side'));
            arm.append(moments.make('span', 'usa-deck-arm-rod'), moments.make('span', 'usa-deck-arm-head'));
            const pivot = moments.make('span', 'usa-deck-pivot');
            pivot.setAttribute('aria-hidden', 'true');
            plinth.append(platter, pivot, arm);
            const bar = moments.make('div', 'usa-deck-bar');
            const power = moments.make('button', 'usa-deck-btn usa-deck-power');
            power.type = 'button';
            const speeds = moments.make('div', 'usa-deck-speeds');
            speeds.setAttribute('role', 'radiogroup');
            speeds.setAttribute('aria-label', this.str('speed-label', 'Speed'));
            const speedBtns = [33, 45].map((s) => {
                const b = moments.make('button', 'usa-deck-btn usa-deck-speed', String(s));
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.rpm = String(s);
                b.setAttribute('aria-label', `${s} RPM`);
                speeds.append(b);
                return b;
            });
            const info = moments.make('p', 'usa-deck-info');
            const name = moments.make('span', 'usa-deck-title', title);
            const by = moments.make('span', 'usa-deck-artist', artist);
            by.hidden = !artist;
            const clock = moments.make('span', 'usa-deck-time usa-sp-mono');
            info.append(name, by, clock);
            bar.append(power, speeds, info);
            root.append(plinth, bar);
            this.append(root);
            const audio = src ? document.createElement('audio') : null;
            if (audio) {
                audio.preload = 'metadata';
                audio.src = src;
                audio.preservesPitch = false;
            }
            // ----- state
            let duration = Math.max(1, this.num('duration', 180));
            let time = 0;
            let motor = false;
            let speed = 0; // platter °/s
            let angle = 0; // platter turn
            let needle = false; // needle on the record
            let scratching = null;
            let armDrag = null;
            let ended = false;
            const nominal = () => spatialKit27$1.platterSpeed(rpm);
            const paint = () => {
                record.style.transform = `rotate(${(this.reduced ? 0 : angle % 360).toFixed(2)}deg)`;
                const p = Math.min(1, time / duration);
                arm.setAttribute('aria-valuemin', '0');
                arm.setAttribute('aria-valuemax', String(Math.round(duration)));
                arm.setAttribute('aria-valuenow', String(Math.round(time)));
                arm.setAttribute('aria-valuetext', needle || motor ? `${spatialKit27$1.clipTime(time, false)} of ${spatialKit27$1.clipTime(duration, false)}` : `Resting, ${spatialKit27$1.clipTime(time, false)} of ${spatialKit27$1.clipTime(duration, false)}`);
                clock.textContent = `${spatialKit27$1.clipTime(time, false)} / ${spatialKit27$1.clipTime(duration, false)}`;
                root.style.setProperty('--progress', p.toFixed(4));
                power.textContent = motor ? stopWord : startWord;
                power.setAttribute('aria-pressed', String(motor));
                root.toggleAttribute('data-on', motor);
                speedBtns.forEach((b) => {
                    const on = Number(b.dataset.rpm) === Math.round(rpm);
                    b.setAttribute('aria-checked', String(on));
                    b.tabIndex = on ? 0 : -1;
                });
            };
            const armSpring = spring.createSpring({
                value: spatialKit27$1.ARM_REST,
                spring: { stiffness: 90, damping: 16 },
                onUpdate: (v) => (arm.style.transform = `rotate(${v.toFixed(2)}deg)`),
                onRest: () => {
                    // the needle lands once the arm is over the record
                    if (motor && armSpring.target >= spatialKit27$1.ARM_START - 0.5 && armDrag === null) {
                        needle = true;
                        ensureLoop();
                    }
                },
            });
            const moveArm = (deg) => {
                if (this.reduced) {
                    armSpring.jump(deg);
                    arm.style.transform = `rotate(${deg.toFixed(2)}deg)`;
                    if (motor && deg >= spatialKit27$1.ARM_START - 0.5)
                        needle = true;
                }
                else
                    armSpring.set(deg);
            };
            // ----- audio follows the platter
            const syncAudio = () => {
                if (!audio)
                    return;
                const rate = scratching ? scratching.rate : speed / nominal();
                const play = needle && Math.abs(rate) > 0.08 && rate > 0;
                try {
                    audio.playbackRate = Math.max(0.0625, Math.min(4, Math.abs(rate)));
                }
                catch {
                    /* out of range on this engine */
                }
                if (play && audio.paused)
                    void audio.play()?.catch?.(() => undefined);
                else if (!play && !audio.paused)
                    audio.pause();
            };
            // ----- the frame loop: platter physics, time, arm tracking; it stops when everything is still
            let stopLoop = null;
            let visible = true;
            const step = (_t, dtMs) => {
                const dt = Math.min(0.1, dtMs / 1000);
                if (!scratching?.on) {
                    speed = this.reduced ? (motor ? nominal() : 0) : spatialKit27$1.platterStep(speed, motor ? nominal() : 0, dt);
                    angle += speed * dt;
                }
                else {
                    // the hand decides; it eases towards zero when the hand holds still
                    const idle = performance.now() - scratching.lastT;
                    if (idle > 60)
                        scratching.rate *= Math.exp(-dt / 0.08);
                    speed = scratching.rate * nominal();
                }
                if (needle) {
                    const rate = scratching?.on ? scratching.rate : speed / nominal();
                    if (audio && !audio.paused && !scratching?.on)
                        time = audio.currentTime;
                    else
                        time = Math.max(0, Math.min(duration, time + dt * rate));
                    if (scratching?.on && audio) {
                        try {
                            if (Math.abs(audio.currentTime - time) > 0.25)
                                audio.currentTime = time;
                        }
                        catch {
                            /* not ready */
                        }
                    }
                    if (armSpring.target >= spatialKit27$1.ARM_START - 0.5 && !armSpring.animating && armDrag === null) {
                        arm.style.transform = `rotate(${spatialKit27$1.armAngle(time / duration).toFixed(2)}deg)`;
                        armSpring.jump(spatialKit27$1.armAngle(time / duration));
                    }
                    if (time >= duration - 0.05 && !ended) {
                        ended = true;
                        this.emit('end', {});
                        stop();
                    }
                }
                syncAudio();
                paint();
                if (!motor && speed === 0 && !scratching && !armSpring.animating)
                    halt();
            };
            const halt = () => {
                stopLoop?.();
                stopLoop = null;
            };
            const ensureLoop = () => {
                if (!stopLoop && visible)
                    stopLoop = base.onFrame(step, root);
            };
            const start = () => {
                if (motor)
                    return;
                motor = true;
                if (time >= duration - 0.05)
                    time = 0;
                ended = false;
                microKit16.tick(this, 10);
                moveArm(spatialKit27$1.armAngle(time / duration));
                ensureLoop();
                paint();
                this.emit('play', {});
            };
            const stop = () => {
                if (!motor)
                    return;
                motor = false;
                needle = false;
                audio?.pause();
                moveArm(spatialKit27$1.ARM_REST);
                ensureLoop();
                paint();
                this.emit('pause', {});
            };
            const seek = (t) => {
                time = Math.max(0, Math.min(duration, Number.isFinite(t) ? t : 0));
                ended = false;
                if (audio) {
                    try {
                        audio.currentTime = time;
                    }
                    catch {
                        /* not ready */
                    }
                }
                if (motor)
                    moveArm(spatialKit27$1.armAngle(time / duration));
                paint();
                this.emit('seek', { time: +time.toFixed(2) });
            };
            this._api = { on: () => motor, time: () => time, start, stop, seek };
            if (audio) {
                this.listen(audio, 'loadedmetadata', () => {
                    if (Number.isFinite(audio.duration) && audio.duration > 0)
                        duration = audio.duration;
                    paint();
                });
                this.listen(audio, 'ended', () => {
                    if (!ended) {
                        ended = true;
                        this.emit('end', {});
                    }
                    stop();
                });
            }
            this.listen(power, 'click', () => (motor ? stop() : start()));
            const setRpm = (r) => {
                rpm = r >= 40 ? 45 : 33.333;
                microKit16.tick(this, 6);
                ensureLoop();
                paint();
            };
            this.listen(speeds, 'click', (e) => {
                const b = e.target.closest?.('.usa-deck-speed');
                if (b)
                    setRpm(Number(b.dataset.rpm));
            });
            this.listen(speeds, 'keydown', (e) => {
                if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
                    return;
                e.preventDefault();
                setRpm(rpm >= 40 ? 33 : 45);
                speedBtns.find((b) => b.tabIndex === 0)?.focus();
            });
            // ----- tone arm: drag it over the record, or use the keys
            const armDeg = (e) => {
                const r = pivot.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                // the arm hangs straight down at rest and swings towards the spindle (clockwise in screen terms)
                const a = (Math.atan2(e.clientX - cx, e.clientY - cy) * 180) / Math.PI;
                return Math.max(spatialKit27$1.ARM_REST, Math.min(spatialKit27$1.ARM_END + 4, -a));
            };
            this.listen(arm, 'pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0)
                    return;
                armDrag = e.pointerId;
                needle = false;
                audio?.pause();
                try {
                    arm.setPointerCapture(e.pointerId);
                }
                catch {
                    /* gone */
                }
                root.dataset.drag = 'arm';
                e.preventDefault();
            });
            this.listen(arm, 'pointermove', (e) => {
                if (armDrag !== e.pointerId)
                    return;
                const d = armDeg(e);
                armSpring.jump(d);
                arm.style.transform = `rotate(${d.toFixed(2)}deg)`;
                const p = spatialKit27$1.armProgress(d);
                if (p >= 0) {
                    time = p * duration;
                    paint();
                }
            });
            const armUp = (e) => {
                if (armDrag !== e.pointerId)
                    return;
                armDrag = null;
                delete root.dataset.drag;
                if (arm.hasPointerCapture?.(e.pointerId))
                    arm.releasePointerCapture(e.pointerId);
                const p = spatialKit27$1.armProgress(armSpring.value);
                if (p < 0) {
                    // set back on its rest: the deck stops
                    moveArm(spatialKit27$1.ARM_REST);
                    if (motor)
                        stop();
                    return;
                }
                seek(p * duration);
                if (!motor)
                    start();
                else
                    moveArm(spatialKit27$1.armAngle(p));
            };
            this.listen(arm, 'pointerup', armUp);
            this.listen(arm, 'pointercancel', armUp);
            this.listen(arm, 'lostpointercapture', (e) => armDrag === e.pointerId && armUp(e));
            this.listen(arm, 'keydown', (e) => {
                const big = e.shiftKey ? 30 : 5;
                const map = { ArrowRight: big, ArrowUp: big, ArrowLeft: -big, ArrowDown: -big, PageUp: 30, PageDown: -30 };
                let t = null;
                if (e.key in map)
                    t = time + map[e.key];
                else if (e.key === 'Home')
                    t = 0;
                else if (e.key === 'End')
                    t = duration - 1;
                if (t === null)
                    return;
                e.preventDefault();
                seek(t);
            });
            // ----- scratching: the hand on the record
            const handAngle = (e) => {
                const r = record.getBoundingClientRect();
                return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
            };
            this.listen(platter, 'pointerdown', (e) => {
                if (scratching || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                const a = handAngle(e);
                scratching = { id: e.pointerId, a0: a, t0: e.timeStamp, last: a, lastT: performance.now(), rate: speed / nominal(), on: false };
            });
            this.listen(platter, 'pointermove', (e) => {
                if (!scratching || scratching.id !== e.pointerId)
                    return;
                const a = handAngle(e);
                let d = a - scratching.last;
                if (d > 180)
                    d -= 360;
                if (d < -180)
                    d += 360;
                if (!scratching.on) {
                    if (Math.abs(a - scratching.a0) < 2)
                        return;
                    scratching.on = true;
                    root.dataset.drag = 'record';
                    try {
                        platter.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* gone */
                    }
                    ensureLoop();
                }
                e.preventDefault();
                const now = performance.now();
                const dt = Math.max(1, now - scratching.lastT) / 1000;
                angle += d;
                scratching.rate = spatialKit27$1.scratchRate(d / dt, rpm);
                scratching.last = a;
                scratching.lastT = now;
                this.emit('scratch', { rate: scratching.rate });
            });
            const letGo = (e) => {
                if (!scratching || scratching.id !== e.pointerId)
                    return;
                const was = scratching;
                scratching = null;
                delete root.dataset.drag;
                if (platter.hasPointerCapture?.(e.pointerId))
                    platter.releasePointerCapture(e.pointerId);
                if (was.on) {
                    // the platter keeps the hand's speed and the motor takes it from there
                    speed = was.rate * nominal();
                    if (audio) {
                        try {
                            audio.currentTime = time;
                        }
                        catch {
                            /* not ready */
                        }
                    }
                    ensureLoop();
                }
            };
            this.listen(platter, 'pointerup', letGo);
            this.listen(platter, 'pointercancel', letGo);
            this.listen(platter, 'lostpointercapture', (e) => scratching?.id === e.pointerId && letGo(e));
            this.listen(window, 'blur', () => {
                scratching = null;
                armDrag = null;
                delete root.dataset.drag;
            });
            // pause drawing off screen; the audio carries on
            this.inView((on) => {
                visible = on;
                if (on && (motor || speed))
                    ensureLoop();
                else if (!on)
                    halt();
            });
            arm.style.transform = `rotate(${spatialKit27$1.ARM_REST}deg)`;
            paint();
            this.onCleanup(() => {
                halt();
                armSpring.stop();
                if (audio) {
                    audio.pause();
                    audio.removeAttribute('src');
                    audio.load?.();
                }
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTurntable = defineTurntable;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/turntable.cjs.map