'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

const TUNE = 'x.......x.......\n..x.......x.....\n....x.......x...\n......x.......x.\n...x...x...x...x\nx...x...x...x...';
function defineMusicBox(tag = 'usa-music-box') {
    const ctor = base.defineElement(tag, (Base) => class MusicBox extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['notes', 'steps', 'pins', 'tempo', 'label', 'sound', 'disabled', 'haptics'];
        }
        get step() {
            return this._api?.step() ?? 0;
        }
        get playing() {
            return this._api?.playing() ?? false;
        }
        get pins() {
            return this._api?.pins() ?? this.str('pins', TUNE);
        }
        set pins(t) {
            if (this._api)
                this._api.setPins(String(t ?? ''));
            else
                this.setAttribute('pins', String(t ?? ''));
        }
        play() {
            this._api?.play();
        }
        stop() {
            this._api?.stop();
        }
        turn(steps) {
            this._api?.turn(steps);
        }
        toggle(row, step) {
            this._api?.toggle(row, step);
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const low = this.str('notes', 'C5 D5 E5 G5 A5 C6')
                .split(/[\s,|]+/)
                .map((n) => benchKit31.parseNote(n, -1))
                .filter((n) => n >= 0)
                .slice(0, 12);
            const midis = (low.length ? low : [72, 74, 76, 79, 81, 84]).slice().reverse(); // highest first, as drawn
            const names = midis.map(benchKit31.noteName);
            const steps = Math.min(32, Math.max(4, Math.round(this.num('steps', 16))));
            const tempo = this.num('tempo', 100);
            let pins = machineKit32$1.pinsDecode(this.str('pins', TUNE), midis.length, steps);
            let step = 0;
            let playing = false;
            let timer = 0;
            let focus = { r: 0, c: 0 };
            const root = moments.make('div', 'usa-machine usa-mbox');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const drum = moments.make('div', 'usa-mbox-drum');
            drum.setAttribute('role', 'group');
            drum.setAttribute('aria-label', this.str('label', 'Music box'));
            drum.style.setProperty('--steps', String(steps));
            drum.style.setProperty('--notes', String(midis.length));
            const comb = moments.make('div', 'usa-mbox-comb');
            comb.setAttribute('aria-hidden', 'true');
            const teeth = names.map((n) => {
                const t = moments.make('span', 'usa-mbox-tooth', n);
                comb.append(t);
                return t;
            });
            const cells = pins.map((row, r) => row.map((_, c) => {
                const b = moments.make('button', 'usa-mbox-pin');
                b.type = 'button';
                b.dataset.r = String(r);
                b.dataset.c = String(c);
                if (disabled)
                    b.disabled = true;
                drum.append(b);
                return b;
            }));
            const side = moments.make('div', 'usa-mbox-side');
            const crank = moments.make('div', 'usa-mbox-crank');
            crank.setAttribute('role', 'slider');
            crank.setAttribute('aria-label', 'Crank');
            crank.setAttribute('aria-valuemin', '1');
            crank.setAttribute('aria-valuemax', String(steps));
            crank.tabIndex = disabled ? -1 : 0;
            if (disabled)
                crank.setAttribute('aria-disabled', 'true');
            const arm = moments.make('span', 'usa-mbox-arm');
            arm.setAttribute('aria-hidden', 'true');
            crank.append(arm);
            const playBtn = moments.make('button', 'usa-machine-pill');
            playBtn.type = 'button';
            if (disabled)
                playBtn.disabled = true;
            const status = moments.make('output', 'usa-machine-sr');
            status.setAttribute('aria-live', 'polite');
            side.append(crank, playBtn, status);
            root.append(comb, drum, side);
            this.append(root);
            const drawPin = (r, c) => {
                const b = cells[r][c];
                b.setAttribute('aria-pressed', String(pins[r][c]));
                b.setAttribute('aria-label', `${names[r]}, step ${c + 1}`);
                b.tabIndex = r === focus.r && c === focus.c ? 0 : -1;
            };
            const draw = () => {
                pins.forEach((row, r) => row.forEach((_, c) => drawPin(r, c)));
                drum.style.setProperty('--at', String(step));
                cells.forEach((row) => row.forEach((b, c) => b.toggleAttribute('data-head', c === step)));
                crank.setAttribute('aria-valuenow', String(step + 1));
                crank.setAttribute('aria-valuetext', `Step ${step + 1} of ${steps}`);
                arm.style.setProperty('--turn', String(step / 8));
                playBtn.textContent = playing ? 'Stop' : 'Play';
                playBtn.setAttribute('aria-pressed', String(playing));
                root.toggleAttribute('data-playing', playing);
            };
            draw();
            const ring = (announce) => {
                const rows = machineKit32$1.pinsAt(pins, step);
                rows.forEach((r) => {
                    if (sound)
                        machineAudio32.machineBell(benchKit31.noteFreq(midis[r]));
                    const t = teeth[r];
                    if (!this.reduced) {
                        t.removeAttribute('data-ring');
                        void t.offsetWidth;
                        t.toggleAttribute('data-ring', true);
                    }
                });
                if (rows.length)
                    microKit16.tick(this, 4);
                const notes = rows.map((r) => names[r]);
                if (announce)
                    status.textContent = notes.length ? notes.join(' ') : `Step ${step + 1}, rest`;
                this.emit('step', { step: step + 1, notes });
            };
            const move = (n, announce = true) => {
                const by = Math.round(n);
                if (!by)
                    return;
                const dirn = by > 0 ? 1 : -1;
                for (let k = 0; k < Math.abs(by); k++) {
                    step = (step + dirn + steps) % steps;
                    draw();
                    ring(announce && k === Math.abs(by) - 1);
                }
            };
            const loop = () => {
                timer = window.setTimeout(() => {
                    if (!playing)
                        return;
                    move(1, false);
                    loop();
                }, machineKit32$1.stepMs(tempo));
            };
            const play = () => {
                if (disabled || playing)
                    return;
                playing = true;
                draw();
                status.textContent = 'Playing';
                this.emit('play');
                ring(false);
                loop();
            };
            const stop = () => {
                if (!playing)
                    return;
                playing = false;
                clearTimeout(timer);
                draw();
                status.textContent = 'Stopped';
                this.emit('stop');
            };
            const toggle = (r, c) => {
                if (disabled || !pins[r] || c < 0 || c >= steps)
                    return;
                pins[r][c] = !pins[r][c];
                focus = { r, c };
                draw();
                microKit16.tick(this, 5);
                if (pins[r][c] && sound)
                    machineAudio32.machineBell(benchKit31.noteFreq(midis[r]));
                this.emit('change', { pins: machineKit32$1.pinsEncode(pins) });
            };
            const setPins = (t) => {
                pins = machineKit32$1.pinsDecode(t, midis.length, steps);
                draw();
            };
            this._api = { step: () => step, playing: () => playing, pins: () => machineKit32$1.pinsEncode(pins), setPins, play, stop, turn: (n) => !disabled && move(n), toggle };
            this.listen(drum, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.r)
                    toggle(Number(b.dataset.r), Number(b.dataset.c));
            });
            this.listen(drum, 'keydown', (e) => {
                const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
                let to = null;
                if (e.key in moves) {
                    const [dr, dc] = moves[e.key];
                    to = { r: Math.min(midis.length - 1, Math.max(0, focus.r + dr)), c: Math.min(steps - 1, Math.max(0, focus.c + dc)) };
                }
                else if (e.key === 'Home')
                    to = { r: focus.r, c: 0 };
                else if (e.key === 'End')
                    to = { r: focus.r, c: steps - 1 };
                if (!to)
                    return;
                e.preventDefault();
                focus = to;
                draw();
                cells[focus.r][focus.c].focus();
            });
            // keep the one tab stop on the pin that has focus, however focus got there (a tap, a screen reader)
            this.listen(drum, 'focusin', (e) => {
                const b = e.target;
                if (!b.dataset?.r)
                    return;
                const to = { r: Number(b.dataset.r), c: Number(b.dataset.c) };
                if (to.r === focus.r && to.c === focus.c)
                    return;
                focus = to;
                draw();
            });
            this.listen(crank, 'keydown', (e) => {
                if (disabled)
                    return;
                const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 };
                if (e.key in by) {
                    e.preventDefault();
                    move(by[e.key]);
                }
                else if (e.key === 'Home' || e.key === 'End') {
                    e.preventDefault();
                    move((e.key === 'Home' ? 0 : steps - 1) - step);
                }
            });
            // drag the crank round: one step for every eighth of a turn
            let drag = null;
            const angle = (e) => {
                const r = crank.getBoundingClientRect();
                return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
            };
            this.listen(crank, 'pointerdown', (e) => {
                if (disabled || e.button > 0)
                    return;
                crank.setPointerCapture?.(e.pointerId);
                crank.focus({ preventScroll: true });
                drag = { a: angle(e) };
                e.preventDefault();
            });
            this.listen(crank, 'pointermove', (e) => {
                if (!drag)
                    return;
                let d = angle(e) - drag.a;
                if (d > 180)
                    d -= 360;
                if (d < -180)
                    d += 360;
                if (Math.abs(d) >= 45) {
                    const n = Math.trunc(d / 45);
                    drag.a += n * 45;
                    move(n);
                }
            });
            const end = () => {
                drag = null;
            };
            this.listen(crank, 'pointerup', end);
            this.listen(crank, 'pointercancel', end);
            this.listen(playBtn, 'click', () => (playing ? stop() : play()));
            this.onCleanup(() => {
                clearTimeout(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMusicBox = defineMusicBox;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/music-box.cjs.map