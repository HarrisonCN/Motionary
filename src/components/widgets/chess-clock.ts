import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { clockFace, parseControl } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

type Side = 0 | 1;

/**
 * A two-sided game clock. Each player has a face and a plunger: press yours when your move is done, your time stops
 * (gaining the increment, if there is one) and the other side starts counting down. The first press starts the game
 * with the other side running. A side whose time runs out shows its flag and the clock stops. Under ten seconds the face
 * shows tenths. Pause stops both; reset sets both back. Each plunger is a `button`, and its face's time is read out when
 * it changes hands. The time keeps on a timer, so it stays right off screen; under reduced motion the plungers move
 * without travel.
 *
 * Attributes: `time` (`5+3` = five minutes plus three seconds a move; `90s` for seconds; 5), `left-label` (White),
 * `right-label` (Black), `pause-label` (Pause), `reset-label` (Reset), `label` (Game clock), `disabled`, `haptics`.
 * Colours `--usa-clock-body`, `--usa-clock-face`.
 * Events: `usa:switch` ({ running, left, right }) with `running` `left` or `right` and times in ms, `usa:flag`
 * ({ side }), `usa:pause` ({ left, right }), `usa:reset`.
 * Properties: `running` (`left`, `right` or empty), `left`, `right` (ms left). Methods: `press(side)`, `pause()`,
 * `reset()`.
 */
export interface UsaChessClockElement extends UsaElement {
  readonly running: '' | 'left' | 'right';
  readonly left: number;
  readonly right: number;
  press(side: 'left' | 'right'): void;
  pause(): void;
  reset(): void;
}

const NAME = ['left', 'right'] as const;

export function defineChessClock(tag = 'usa-chess-clock'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ChessClock extends Base {
    static get observedAttributes(): string[] {
      return ['time', 'left-label', 'right-label', 'pause-label', 'reset-label', 'label', 'disabled', 'haptics'];
    }
    private _api: { left: () => number[]; run: () => number; press: (s: Side) => void; pause: () => void; reset: () => void } | null = null;
    get running(): '' | 'left' | 'right' {
      const r = this._api?.run() ?? -1;
      return r < 0 ? '' : NAME[r];
    }
    get left(): number {
      return Math.round(this._api?.left()[0] ?? parseControl(this.getAttribute('time')).base);
    }
    get right(): number {
      return Math.round(this._api?.left()[1] ?? parseControl(this.getAttribute('time')).base);
    }
    press(side: 'left' | 'right'): void {
      this._api?.press(side === 'right' ? 1 : 0);
    }
    pause(): void {
      this._api?.pause();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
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
      if (disabled) root.toggleAttribute('data-disabled', true);
      const faces = [0, 1].map((s) => {
        const side = make('div', 'usa-clock-side');
        side.dataset.side = NAME[s];
        const plunger = make('button', 'usa-clock-plunger') as HTMLButtonElement;
        plunger.type = 'button';
        if (disabled) plunger.disabled = true;
        const face = make('span', 'usa-clock-face usa-bench-mono');
        face.setAttribute('aria-hidden', 'true');
        const name = make('span', 'usa-clock-name', labels[s]);
        name.setAttribute('aria-hidden', 'true');
        side.append(plunger, face, name);
        root.append(side);
        return { side, plunger, face };
      });
      const bar = make('div', 'usa-clock-bar');
      const pauseBtn = make('button', 'usa-bench-pill', this.str('pause-label', 'Pause')) as HTMLButtonElement;
      const resetBtn = make('button', 'usa-bench-pill', this.str('reset-label', 'Reset')) as HTMLButtonElement;
      [pauseBtn, resetBtn].forEach((b) => {
        b.type = 'button';
        if (disabled) b.disabled = true;
      });
      const status = make('span', 'usa-bench-sr');
      status.setAttribute('aria-live', 'polite');
      bar.append(pauseBtn, resetBtn, status);
      root.append(bar);
      this.append(root);

      const now = () => performance.now();
      const remaining = (s: number) => (s === run ? Math.max(0, left[s] - (now() - since)) : left[s]);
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
        if (run < 0) return;
        timer = window.setTimeout(() => {
          if (run < 0) return;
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
      const press = (s: Side) => {
        if (disabled || flagged >= 0) return;
        // only the side to move (or anyone before the game starts) can end a move
        if (run >= 0 && run !== s) return;
        if (run === s) left[s] = remaining(s) + inc;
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
        if (run < 0) return;
        left[run] = remaining(run);
        run = -1;
        stopTimers();
        draw();
        status.textContent = 'Paused';
        const t = times();
        this.emit('pause', { left: t.left, right: t.right });
      };
      const reset = () => {
        if (disabled) return;
        stopTimers();
        left[0] = left[1] = base;
        run = -1;
        flagged = -1;
        draw();
        status.textContent = '';
        this.emit('reset');
      };
      this._api = { left: () => [remaining(0), remaining(1)], run: () => run, press, pause, reset };

      faces.forEach((f, s) => this.listen(f.plunger, 'click', () => press(s as Side)));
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
