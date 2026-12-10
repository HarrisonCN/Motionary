import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { z as parseControl, k as clockFace } from '../chunks/bench-kit-31-As3XzIYM.js';
import { c as css } from '../chunks/bench-kit-31-BHdXacFx.js';

const NAME = ['left', 'right'];
function defineChessClock(tag = 'usa-chess-clock') {
    const ctor = defineElement(tag, (Base) => class ChessClock extends Base {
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
            return Math.round(this._api?.left()[0] ?? parseControl(this.getAttribute('time')).base);
        }
        get right() {
            return Math.round(this._api?.left()[1] ?? parseControl(this.getAttribute('time')).base);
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
            const { base, inc } = parseControl(this.getAttribute('time') ?? '5');
            const labels = [this.str('left-label', 'White'), this.str('right-label', 'Black')];
            const left = [base, base];
            let run = -1; // the side counting down, −1 when stopped
            let since = 0; // performance.now() when the running side last started
            let flagged = -1;
            let timer = 0;
            let paint = 0;
            const root = make('div', 'usa-bench usa-clock');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Game clock'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const faces = [0, 1].map((s) => {
                const side = make('div', 'usa-clock-side');
                side.dataset.side = NAME[s];
                const plunger = make('button', 'usa-clock-plunger');
                plunger.type = 'button';
                if (disabled)
                    plunger.disabled = true;
                const face = make('span', 'usa-clock-face usa-bench-mono');
                face.setAttribute('aria-hidden', 'true');
                const name = make('span', 'usa-clock-name', labels[s]);
                name.setAttribute('aria-hidden', 'true');
                side.append(plunger, face, name);
                root.append(side);
                return { side, plunger, face };
            });
            const bar = make('div', 'usa-clock-bar');
            const pauseBtn = make('button', 'usa-bench-pill', this.str('pause-label', 'Pause'));
            const resetBtn = make('button', 'usa-bench-pill', this.str('reset-label', 'Reset'));
            [pauseBtn, resetBtn].forEach((b) => {
                b.type = 'button';
                if (disabled)
                    b.disabled = true;
            });
            const status = make('span', 'usa-bench-sr');
            status.setAttribute('aria-live', 'polite');
            bar.append(pauseBtn, resetBtn, status);
            root.append(bar);
            this.append(root);
            const now = () => performance.now();
            const remaining = (s) => (s === run ? Math.max(0, left[s] - (now() - since)) : left[s]);
            const draw = () => {
                faces.forEach((f, s) => {
                    const ms = remaining(s);
                    f.face.textContent = clockFace(ms);
                    f.side.toggleAttribute('data-running', s === run);
                    f.side.toggleAttribute('data-low', ms < 10000);
                    f.side.toggleAttribute('data-flag', s === flagged);
                    f.plunger.setAttribute('aria-label', `${labels[s]}: ${clockFace(ms)}${s === run ? ', running, press to end the move' : ''}${s === flagged ? ', out of time' : ''}`);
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
                    tick(this, [30, 60, 30, 60, 30]);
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
                tick(this, 8);
                status.textContent = `${labels[run]} to move, ${clockFace(left[run])}`;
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
    }, { id: 'bench-kit-31', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineChessClock };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/chess-clock.js.map