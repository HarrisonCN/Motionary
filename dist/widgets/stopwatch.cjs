'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

function defineStopwatch(tag = 'usa-stopwatch') {
    const ctor = base.defineElement(tag, (Base) => class Stopwatch extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['label', 'start-label', 'stop-label', 'lap-label', 'reset-label', 'disabled', 'haptics'];
        }
        get running() {
            return this._api?.running() ?? false;
        }
        get elapsed() {
            return Math.round(this._api?.elapsed() ?? 0);
        }
        get laps() {
            return this._api?.laps() ?? [];
        }
        start() {
            this._api?.start();
        }
        stop() {
            this._api?.stop();
        }
        lap() {
            this._api?.lap();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const words = {
                start: this.str('start-label', 'Start'),
                stop: this.str('stop-label', 'Stop'),
                lap: this.str('lap-label', 'Lap'),
                reset: this.str('reset-label', 'Reset'),
            };
            let banked = 0; // ms counted before the current run
            let since = 0; // performance.now() when the current run started
            let running = false;
            let lastLap = 0; // elapsed at the last lap
            const laps = [];
            let paint = 0;
            const root = moments.make('div', 'usa-machine usa-watch');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Stopwatch'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = moments.make('div', 'usa-watch-dial');
            dial.setAttribute('aria-hidden', 'true');
            const hand = moments.make('span', 'usa-watch-hand');
            for (let i = 0; i < 12; i++) {
                const m = moments.make('i', 'usa-watch-mark');
                m.style.setProperty('--i', String(i));
                dial.append(m);
            }
            dial.append(hand);
            const face = moments.make('span', 'usa-watch-face usa-machine-mono');
            face.setAttribute('role', 'timer');
            face.setAttribute('aria-live', 'off');
            const status = moments.make('span', 'usa-machine-sr');
            status.setAttribute('aria-live', 'polite');
            const bar = moments.make('div', 'usa-watch-bar');
            const goBtn = moments.make('button', 'usa-watch-go');
            const lapBtn = moments.make('button', 'usa-watch-lap');
            [goBtn, lapBtn].forEach((b) => {
                b.type = 'button';
                if (disabled)
                    b.disabled = true;
            });
            bar.append(lapBtn, goBtn);
            const list = moments.make('ol', 'usa-watch-laps');
            list.setAttribute('aria-label', 'Laps');
            root.append(dial, face, bar, list, status);
            this.append(root);
            const now = () => performance.now();
            const elapsed = () => banked + (running ? now() - since : 0);
            const drawFace = () => {
                const ms = elapsed();
                face.textContent = machineKit32$1.stopwatchFace(ms);
                hand.style.setProperty('--turn', String(this.reduced ? 0 : (ms % 60000) / 60000));
            };
            const drawLaps = () => {
                const { best, worst } = machineKit32$1.lapMarks(laps);
                list.replaceChildren(...laps
                    .map((t, i) => {
                    const li = moments.make('li', 'usa-watch-row usa-machine-mono');
                    const n = moments.make('span', '', `Lap ${i + 1}`);
                    const v = moments.make('span', '', machineKit32$1.stopwatchFace(t));
                    li.append(n, v);
                    if (i === best)
                        li.dataset.mark = 'best';
                    if (i === worst)
                        li.dataset.mark = 'worst';
                    if (i === best || i === worst)
                        li.setAttribute('aria-label', `Lap ${i + 1}, ${machineKit32$1.stopwatchFace(t)}, ${i === best ? 'fastest' : 'slowest'}`);
                    return li;
                })
                    .reverse());
            };
            const draw = () => {
                drawFace();
                goBtn.textContent = running ? words.stop : words.start;
                goBtn.dataset.state = running ? 'stop' : 'start';
                lapBtn.textContent = running || !elapsed() ? words.lap : words.reset;
                lapBtn.disabled = disabled || (!running && !elapsed());
                root.toggleAttribute('data-running', running);
            };
            draw();
            const start = () => {
                if (disabled || running)
                    return;
                running = true;
                since = now();
                paint = window.setInterval(drawFace, 50);
                draw();
                microKit16.tick(this, 8);
                status.textContent = 'Running';
                this.emit('start', { elapsed: Math.round(banked) });
            };
            const stop = () => {
                if (!running)
                    return;
                banked = elapsed();
                running = false;
                clearInterval(paint);
                draw();
                microKit16.tick(this, 8);
                status.textContent = `Stopped at ${machineKit32$1.stopwatchFace(banked)}`;
                this.emit('stop', { elapsed: Math.round(banked) });
            };
            const lap = () => {
                if (!running)
                    return;
                const at = elapsed();
                const t = at - lastLap;
                lastLap = at;
                laps.push(Math.round(t));
                drawLaps();
                microKit16.tick(this, 5);
                status.textContent = `Lap ${laps.length}, ${machineKit32$1.stopwatchFace(t)}`;
                this.emit('lap', { lap: laps.length, time: Math.round(t), split: Math.round(at) });
            };
            const reset = () => {
                if (running || disabled)
                    return;
                banked = 0;
                lastLap = 0;
                laps.length = 0;
                drawLaps();
                draw();
                status.textContent = 'Reset';
                this.emit('reset');
            };
            this._api = { running: () => running, elapsed, laps: () => laps.slice(), start, stop, lap, reset };
            this.listen(goBtn, 'click', () => (running ? stop() : start()));
            this.listen(lapBtn, 'click', () => (running ? lap() : reset()));
            this.onCleanup(() => {
                clearInterval(paint);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineStopwatch = defineStopwatch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/stopwatch.cjs.map