'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

const NAME = ['left', 'right'];
function defineChessClock(tag = 'usa-chess-clock') {
    const ctor = base.defineElement(tag, (Base) => class ChessClock extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['time', 'left-label', 'right-label', 'pause-label', 'reset-label', 'label', 'disabled', 'haptics'];
        }
        get running() {
            const r = this._api?.run() ?? -1;
            return r < 0 ? '' : NAME[r];
        }
        get left() {
            return Math.round(this._api?.left()[0] ?? benchKit31$1.parseControl(this.getAttribute('time')).base);
        }
        get right() {
            return Math.round(this._api?.left()[1] ?? benchKit31$1.parseControl(this.getAttribute('time')).base);
        }
        press(side) {
            this._api?.press(side === 'right' ? 1 : 0);
        }
        pause() {
            this._api?.pause();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const { base, inc } = benchKit31$1.parseControl(this.getAttribute('time') ?? '5');
            const labels = [this.str('left-label', 'White'), this.str('right-label', 'Black')];
            const left = [base, base];
            let run = -1; // the side counting down, −1 when stopped
            let since = 0; // performance.now() when the running side last started
            let flagged = -1;
            let timer = 0;
            let paint = 0;
            const root = moments.make('div', 'usa-bench usa-clock');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Game clock'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const faces = [0, 1].map((s) => {
                const side = moments.make('div', 'usa-clock-side');
                side.dataset.side = NAME[s];
                const plunger = moments.make('button', 'usa-clock-plunger');
                plunger.type = 'button';
                if (disabled)
                    plunger.disabled = true;
                const face = moments.make('span', 'usa-clock-face usa-bench-mono');
                face.setAttribute('aria-hidden', 'true');
                const name = moments.make('span', 'usa-clock-name', labels[s]);
                name.setAttribute('aria-hidden', 'true');
                side.append(plunger, face, name);
                root.append(side);
                return { side, plunger, face };
            });
            const bar = moments.make('div', 'usa-clock-bar');
            const pauseBtn = moments.make('button', 'usa-bench-pill', this.str('pause-label', 'Pause'));
            const resetBtn = moments.make('button', 'usa-bench-pill', this.str('reset-label', 'Reset'));
            [pauseBtn, resetBtn].forEach((b) => {
                b.type = 'button';
                if (disabled)
                    b.disabled = true;
            });
            const status = moments.make('span', 'usa-bench-sr');
            status.setAttribute('aria-live', 'polite');
            bar.append(pauseBtn, resetBtn, status);
            root.append(bar);
            this.append(root);
            const now = () => performance.now();
            const remaining = (s) => (s === run ? Math.max(0, left[s] - (now() - since)) : left[s]);
            const draw = () => {
                faces.forEach((f, s) => {
                    const ms = remaining(s);
                    f.face.textContent = benchKit31$1.clockFace(ms);
                    f.side.toggleAttribute('data-running', s === run);
                    f.side.toggleAttribute('data-low', ms < 10000);
                    f.side.toggleAttribute('data-flag', s === flagged);
                    f.plunger.setAttribute('aria-label', `${labels[s]}: ${benchKit31$1.clockFace(ms)}${s === run ? ', running, press to end the move' : ''}${s === flagged ? ', out of time' : ''}`);
                });
                pauseBtn.disabled = disabled || run < 0;
            };
            draw();
            const stopTimers = () => {
                clearTimeout(timer);
                clearInterval(paint);
            };
            const arm = () => {
                stopTimers();
                if (run < 0)
                    return;
                timer = window.setTimeout(() => {
                    if (run < 0)
                        return;
                    const s = run;
                    left[s] = 0;
                    flagged = s;
                    run = -1;
                    stopTimers();
                    draw();
                    status.textContent = `${labels[s]} is out of time`;
                    microKit16.tick(this, [30, 60, 30, 60, 30]);
                    this.emit('flag', { side: NAME[s] });
                }, left[run]);
                paint = window.setInterval(draw, 100);
            };
            const times = () => ({ left: Math.round(remaining(0)), right: Math.round(remaining(1)) });
            const press = (s) => {
                if (disabled || flagged >= 0)
                    return;
                // only the side to move (or anyone before the game starts) can end a move
                if (run >= 0 && run !== s)
                    return;
                if (run === s)
                    left[s] = remaining(s) + inc;
                run = 1 - s;
                since = now();
                arm();
                draw();
                microKit16.tick(this, 8);
                status.textContent = `${labels[run]} to move, ${benchKit31$1.clockFace(left[run])}`;
                const t = times();
                this.emit('switch', { running: NAME[run], left: t.left, right: t.right });
            };
            const pause = () => {
                if (run < 0)
                    return;
                left[run] = remaining(run);
                run = -1;
                stopTimers();
                draw();
                status.textContent = 'Paused';
                const t = times();
                this.emit('pause', { left: t.left, right: t.right });
            };
            const reset = () => {
                if (disabled)
                    return;
                stopTimers();
                left[0] = left[1] = base;
                run = -1;
                flagged = -1;
                draw();
                status.textContent = '';
                this.emit('reset');
            };
            this._api = { left: () => [remaining(0), remaining(1)], run: () => run, press, pause, reset };
            faces.forEach((f, s) => this.listen(f.plunger, 'click', () => press(s)));
            this.listen(pauseBtn, 'click', pause);
            this.listen(resetBtn, 'click', reset);
            this.onCleanup(() => {
                stopTimers();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineChessClock = defineChessClock;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/chess-clock.cjs.map