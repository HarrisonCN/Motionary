'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function defineRotaryDial(tag = 'usa-rotary-dial') {
    const ctor = base.defineElement(tag, (Base) => class RotaryDial extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'clear-label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.value() ?? '';
        }
        get dialing() {
            return this._api?.dialing() ?? false;
        }
        dial(digit) {
            this._api?.dial(digit);
        }
        clear() {
            this._api?.clear();
        }
        mount() {
            const max = Math.min(32, Math.max(1, Math.round(this.num('max', 12))));
            const disabled = this.flag('disabled');
            let value = this.str('value').replace(/\D/g, '').slice(0, max);
            const root = moments.make('div', 'usa-gadget usa-rotary');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Rotary dial'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const face = moments.make('div', 'usa-rotary-face');
            const wheel = moments.make('div', 'usa-rotary-wheel');
            const holes = gadgetKit26.DIAL_DIGITS.map((d, i) => {
                const a = `${gadgetKit26.dialHole(d)}deg`;
                const num = moments.make('span', 'usa-rotary-num', String(d));
                num.style.setProperty('--a', a);
                num.setAttribute('aria-hidden', 'true');
                face.append(num);
                const hole = moments.make('button', 'usa-rotary-hole');
                hole.type = 'button';
                hole.dataset.digit = String(d);
                hole.style.setProperty('--a', a);
                hole.setAttribute('aria-label', String(d));
                hole.tabIndex = i === 0 ? 0 : -1;
                if (disabled)
                    hole.disabled = true;
                wheel.append(hole);
                return hole;
            });
            const stop = moments.make('span', 'usa-rotary-stop');
            stop.style.setProperty('--stop', `${gadgetKit26.DIAL_STOP}deg`);
            const lamp = moments.make('span', 'usa-rotary-lamp');
            [stop, lamp].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            face.append(wheel, stop, lamp);
            const read = moments.make('div', 'usa-rotary-read');
            const number = moments.make('output', 'usa-rotary-number');
            number.setAttribute('aria-live', 'polite');
            const clearBtn = moments.make('button', 'usa-gadget-pill', this.str('clear-label', 'Clear'));
            clearBtn.type = 'button';
            if (disabled)
                clearBtn.disabled = true;
            read.append(number, clearBtn);
            root.append(face, read);
            this.append(root);
            const show = () => {
                number.textContent = gadgetKit26.dialGroups(value) || '—';
            };
            show();
            let turn = 0;
            const setTurn = (deg) => {
                turn = deg;
                wheel.style.setProperty('--turn', `${Math.round(deg * 10) / 10}deg`);
            };
            // one digit at a time: it winds to the stop, then runs back sending its pulses; taps meanwhile wait their turn
            const queue = [];
            let busy = null;
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const add = (d) => {
                if (value.length >= max)
                    return;
                value += String(d);
                show();
                microKit16.tick(this, 6);
                this.emit('dial', { digit: d, value });
            };
            const next = () => {
                busy = null;
                const d = queue.shift();
                if (d !== undefined)
                    wind(d, 0);
            };
            // runs back from `from`°, blinking the lamp on every pulse, then adds the digit
            const runBack = (d, from) => {
                busy = d;
                stopLoop();
                if (this.reduced) {
                    setTurn(0);
                    add(d);
                    return next();
                }
                let t0 = 0;
                let sent = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const r = gadgetKit26.dialReturn(t - t0, from);
                    setTurn(r.turn);
                    const p = gadgetKit26.dialPulses(d, r.turn);
                    if (p > sent) {
                        sent = p;
                        root.toggleAttribute('data-pulse', true);
                        microKit16.tick(this, 4);
                    }
                    else if (t - t0 > 10)
                        root.toggleAttribute('data-pulse', false);
                    if (r.done) {
                        stopLoop();
                        root.toggleAttribute('data-pulse', false);
                        add(d);
                        next();
                    }
                }, this);
            };
            // winds from `from`° to the stop for `d` on its own (a tap or a key), then runs back
            const wind = (d, from) => {
                busy = d;
                const to = gadgetKit26.dialTravel(d);
                if (this.reduced)
                    return runBack(d, to);
                stopLoop();
                let t0 = 0;
                const dur = Math.max(160, (to - from) * 2.4);
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const e = Math.min(1, (t - t0) / dur);
                    setTurn(from + (to - from) * (1 - Math.pow(1 - e, 2)));
                    if (e >= 1)
                        runBack(d, to);
                }, this);
            };
            const dial = (d) => {
                if (disabled || !gadgetKit26.DIAL_DIGITS.includes(d) || value.length + queue.length + (busy !== null && busy >= 0 ? 1 : 0) >= max)
                    return;
                if (busy === null && !drag)
                    wind(d, 0);
                else
                    queue.push(d);
            };
            const clear = () => {
                if (disabled)
                    return;
                queue.length = 0;
                value = '';
                show();
                this.emit('clear', { value });
            };
            const erase = () => {
                if (disabled || !value)
                    return;
                value = value.slice(0, -1);
                show();
                this.emit('erase', { value });
            };
            this._api = { dial: (d) => dial(Math.round(Number(d))), clear, value: () => value, dialing: () => busy !== null || !!drag };
            // a finger in a hole: the wheel follows the pointer round the centre, up to the stop
            let drag = null;
            let skipClick = false;
            const angleOf = (e) => {
                const r = face.getBoundingClientRect();
                return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
            };
            this.listen(face, 'pointerdown', (e) => {
                const hole = e.target.closest?.('.usa-rotary-hole');
                if (disabled || e.button !== 0 || !hole || busy !== null)
                    return;
                drag = { digit: Number(hole.dataset.digit), angle: angleOf(e), moved: 0 };
                // no pointer capture yet: a tap's click has to land on the hole itself (Firefox sends a captured
                // pointer's click to the capturing element), so the wheel only takes the pointer once it really turns
            });
            this.listen(face, 'pointermove', (e) => {
                if (!drag)
                    return;
                const a = angleOf(e);
                const next = gadgetKit26.dialTurn(turn, drag.angle, a, drag.digit);
                drag.moved += Math.abs(next - turn);
                drag.angle = a;
                if (drag.moved >= 4 && !face.hasPointerCapture?.(e.pointerId))
                    face.setPointerCapture?.(e.pointerId);
                setTurn(next);
            });
            const letGo = () => {
                if (!drag)
                    return;
                const d = drag;
                drag = null;
                if (d.moved < 4) {
                    // hardly moved: let the click dial it
                    setTurn(0);
                    return;
                }
                skipClick = true;
                if (turn >= gadgetKit26.dialTravel(d.digit) - 6)
                    runBack(d.digit, turn);
                else if (this.reduced)
                    setTurn(0);
                else {
                    // not wound far enough: it just runs back, sending nothing
                    const from = turn;
                    busy = -1;
                    let t0 = 0;
                    stopLoop();
                    loop = base.onFrame((t) => {
                        if (!t0)
                            t0 = t;
                        const r = gadgetKit26.dialReturn(t - t0, from, 0.6);
                        setTurn(r.turn);
                        if (r.done) {
                            stopLoop();
                            next();
                        }
                    }, this);
                }
            };
            this.listen(face, 'pointerup', letGo);
            this.listen(face, 'pointercancel', () => {
                drag = null;
                if (busy === null)
                    setTurn(0);
            });
            this.listen(wheel, 'click', (e) => {
                const hole = e.target.closest?.('.usa-rotary-hole');
                if (!hole)
                    return;
                if (skipClick) {
                    skipClick = false;
                    return;
                }
                dial(Number(hole.dataset.digit));
            });
            this.listen(clearBtn, 'click', clear);
            this.listen(root, 'keydown', (e) => {
                if (disabled || e.altKey || e.ctrlKey || e.metaKey)
                    return;
                if (/^[0-9]$/.test(e.key)) {
                    e.preventDefault();
                    return dial(Number(e.key));
                }
                if (e.key === 'Backspace' || e.key === 'Delete') {
                    e.preventDefault();
                    return erase();
                }
                if (e.key === 'Escape')
                    return clear();
                const at = holes.indexOf(document.activeElement);
                if (at < 0)
                    return;
                const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                const to = e.key === 'Home' ? 0 : e.key === 'End' ? holes.length - 1 : step ? (at + step + holes.length) % holes.length : -1;
                if (to < 0)
                    return;
                e.preventDefault();
                holes.forEach((h, i) => (h.tabIndex = i === to ? 0 : -1));
                holes[to].focus();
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

exports.defineRotaryDial = defineRotaryDial;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/rotary-dial.cjs.map