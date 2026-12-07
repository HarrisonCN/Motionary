'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function defineTapeMeasure(tag = 'usa-tape-measure') {
    const ctor = base.defineElement(tag, (Base) => class TapeMeasure extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['max', 'step', 'scale', 'unit', 'value', 'label', 'lock-label', 'disabled', 'haptics'];
        }
        get length() {
            return this._api?.length() ?? 0;
        }
        set length(v) {
            this._api?.set(Number(v));
        }
        get locked() {
            return this._api?.locked() ?? false;
        }
        lock(on) {
            this._api?.lock(on);
        }
        retract() {
            this._api?.retract();
        }
        mount() {
            const max = Math.max(1, this.num('max', 40));
            const step = Math.max(0, this.num('step', 0.5));
            const scale = Math.max(1, this.num('scale', 6));
            const unit = this.str('unit', 'cm');
            const disabled = this.flag('disabled');
            const places = (String(step).split('.')[1] || '').length;
            const root = moments.make('div', 'usa-gadget usa-measure');
            root.style.setProperty('--scale', `${scale}px`);
            root.style.setProperty('--max', String(max));
            const box = moments.make('div', 'usa-measure-case');
            const read = moments.make('span', 'usa-measure-read');
            read.setAttribute('aria-hidden', 'true');
            const lockBtn = moments.make('button', 'usa-measure-lock', this.str('lock-label', 'Lock'));
            lockBtn.type = 'button';
            lockBtn.setAttribute('aria-pressed', 'false');
            box.append(read, lockBtn);
            const track = moments.make('div', 'usa-measure-track');
            const blade = moments.make('div', 'usa-measure-blade');
            blade.setAttribute('aria-hidden', 'true');
            const ticks = moments.make('span', 'usa-measure-ticks');
            gadgetKit26.tapeMarks(max).forEach((m) => {
                const n = moments.make('span', 'usa-measure-num', String(m));
                n.style.left = `${m * scale}px`;
                ticks.append(n);
            });
            blade.append(ticks);
            const hook = moments.make('span', 'usa-measure-hook');
            hook.setAttribute('role', 'slider');
            hook.tabIndex = disabled ? -1 : 0;
            hook.setAttribute('aria-label', this.str('label', 'Tape length'));
            hook.setAttribute('aria-valuemin', '0');
            hook.setAttribute('aria-valuemax', String(max));
            if (disabled) {
                hook.setAttribute('aria-disabled', 'true');
                lockBtn.disabled = true;
                root.toggleAttribute('data-disabled', true);
            }
            track.append(blade, hook);
            root.append(box, track);
            this.append(root);
            const fmt = (v) => v.toFixed(places);
            let len = gadgetKit26.tapeLength(this.num('value', 0) * scale, scale, max, step);
            let locked = len > 0;
            const draw = (v) => {
                root.style.setProperty('--len', String(Math.round(v * 100) / 100));
                read.textContent = `${fmt(gadgetKit26.tapeLength(v * scale, scale, max, step))} ${unit}`;
            };
            const aria = () => {
                hook.setAttribute('aria-valuenow', String(len));
                hook.setAttribute('aria-valuetext', `${fmt(len)} ${unit}`);
                lockBtn.setAttribute('aria-pressed', String(locked));
            };
            draw(len);
            aria();
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const retract = () => {
                if (disabled || len <= 0)
                    return;
                stopLoop();
                const from = len;
                locked = false;
                len = 0;
                aria();
                const done = () => {
                    box.style.removeProperty('--kick');
                    draw(0);
                    microKit16.tick(this, [4, 30, 14]);
                    this.emit('retract', { from });
                };
                if (this.reduced)
                    return done();
                let t0 = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const r = gadgetKit26.tapeRetract(t - t0, from);
                    draw(r.len);
                    box.style.setProperty('--kick', `${r.kick}deg`);
                    if (r.done) {
                        stopLoop();
                        done();
                    }
                }, this);
            };
            const set = (v, emit = true) => {
                stopLoop();
                box.style.removeProperty('--kick');
                const next = gadgetKit26.tapeLength(v * scale, scale, max, step);
                const moved = next !== len;
                len = next;
                if (!len)
                    locked = false;
                draw(len);
                aria();
                if (moved && emit)
                    this.emit('change', { length: len });
            };
            const lock = (on = !locked) => {
                if (disabled)
                    return;
                if (!on && len > 0) {
                    this.emit('lock', { locked: false, length: len });
                    return retract();
                }
                // locked with the blade in, it stays out wherever the next pull leaves it
                locked = !!on;
                aria();
                microKit16.tick(this, 6);
                this.emit('lock', { locked, length: len });
            };
            this._api = {
                set: (v) => {
                    if (disabled || !Number.isFinite(v))
                        return;
                    set(v);
                    if (len > 0)
                        locked = true;
                    aria();
                },
                length: () => len,
                locked: () => locked,
                lock,
                retract,
            };
            this.listen(lockBtn, 'click', () => lock());
            // pull the hook or the blade; letting go winds it back in unless it is locked
            let drag = null;
            this.listen(track, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                stopLoop();
                box.style.removeProperty('--kick');
                drag = { x: e.clientX, from: len };
                track.setPointerCapture?.(e.pointerId);
                if (e.target === hook)
                    hook.focus({ preventScroll: true });
            });
            this.listen(track, 'pointermove', (e) => {
                if (!drag)
                    return;
                const raw = Math.min(max, Math.max(0, drag.from + (e.clientX - drag.x) / scale));
                draw(raw);
                const next = gadgetKit26.tapeLength(raw * scale, scale, max, step);
                if (next !== len) {
                    len = next;
                    aria();
                    this.emit('input', { length: len });
                }
            });
            const letGo = () => {
                if (!drag)
                    return;
                const d = drag;
                drag = null;
                draw(len);
                if (len !== d.from)
                    this.emit('change', { length: len });
                if (!locked && len > 0)
                    retract();
            };
            this.listen(track, 'pointerup', letGo);
            this.listen(track, 'pointercancel', letGo);
            this.listen(hook, 'keydown', (e) => {
                if (disabled)
                    return;
                const s = step || 1;
                const big = e.shiftKey ? 10 : 1;
                const to = {
                    ArrowRight: len + s * big,
                    ArrowUp: len + s * big,
                    ArrowLeft: len - s * big,
                    ArrowDown: len - s * big,
                    PageUp: len + 10,
                    PageDown: len - 10,
                    Home: 0,
                    End: max,
                };
                if (e.key === 'Escape') {
                    if (len > 0)
                        lock(false);
                    return;
                }
                if (!(e.key in to))
                    return;
                e.preventDefault();
                set(to[e.key]);
                // a blade moved by keyboard stays out, as if a thumb held the lock
                if (len > 0 && !locked) {
                    locked = true;
                    aria();
                    this.emit('lock', { locked, length: len });
                }
            });
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTapeMeasure = defineTapeMeasure;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/tape-measure.cjs.map