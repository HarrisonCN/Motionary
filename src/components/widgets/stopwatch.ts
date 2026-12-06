import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { lapMarks, stopwatchFace } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

/**
 * A stopwatch with laps. Start runs it, Stop holds it; while running the second button takes a lap, while stopped it
 * resets. Laps list newest first, with the fastest and slowest marked once there are two. A sweep hand goes round once a
 * minute (only when motion is allowed). The face is a `timer` that keeps quiet while it counts and reads out when it
 * stops; each lap is announced. The time keeps on the clock, not on frames, so it stays right off screen.
 *
 * Attributes: `label` (Stopwatch), `start-label` (Start), `stop-label` (Stop), `lap-label` (Lap), `reset-label`
 * (Reset), `disabled`, `haptics`. Colours `--usa-stopwatch-face`, `--usa-stopwatch-hand`.
 * Events: `usa:start` ({ elapsed }), `usa:stop` ({ elapsed }), `usa:lap` ({ lap, time, split }), `usa:reset`.
 * Properties: `running`, `elapsed` (ms), `laps` (lap times in ms, oldest first). Methods: `start()`, `stop()`,
 * `lap()`, `reset()`.
 */
export interface UsaStopwatchElement extends UsaElement {
  readonly running: boolean;
  readonly elapsed: number;
  readonly laps: number[];
  start(): void;
  stop(): void;
  lap(): void;
  reset(): void;
}

export function defineStopwatch(tag = 'usa-stopwatch'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Stopwatch extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'start-label', 'stop-label', 'lap-label', 'reset-label', 'disabled', 'haptics'];
    }
    private _api: { running: () => boolean; elapsed: () => number; laps: () => number[]; start: () => void; stop: () => void; lap: () => void; reset: () => void } | null = null;
    get running(): boolean {
      return this._api?.running() ?? false;
    }
    get elapsed(): number {
      return Math.round(this._api?.elapsed() ?? 0);
    }
    get laps(): number[] {
      return this._api?.laps() ?? [];
    }
    start(): void {
      this._api?.start();
    }
    stop(): void {
      this._api?.stop();
    }
    lap(): void {
      this._api?.lap();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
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
      const laps: number[] = [];
      let paint = 0;

      const root = make('div', 'usa-machine usa-watch');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Stopwatch'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const dial = make('div', 'usa-watch-dial');
      dial.setAttribute('aria-hidden', 'true');
      const hand = make('span', 'usa-watch-hand');
      for (let i = 0; i < 12; i++) {
        const m = make('i', 'usa-watch-mark');
        m.style.setProperty('--i', String(i));
        dial.append(m);
      }
      dial.append(hand);
      const face = make('span', 'usa-watch-face usa-machine-mono');
      face.setAttribute('role', 'timer');
      face.setAttribute('aria-live', 'off');
      const status = make('span', 'usa-machine-sr');
      status.setAttribute('aria-live', 'polite');
      const bar = make('div', 'usa-watch-bar');
      const goBtn = make('button', 'usa-watch-go') as HTMLButtonElement;
      const lapBtn = make('button', 'usa-watch-lap') as HTMLButtonElement;
      [goBtn, lapBtn].forEach((b) => {
        b.type = 'button';
        if (disabled) b.disabled = true;
      });
      bar.append(lapBtn, goBtn);
      const list = make('ol', 'usa-watch-laps');
      list.setAttribute('aria-label', 'Laps');
      root.append(dial, face, bar, list, status);
      this.append(root);

      const now = () => performance.now();
      const elapsed = () => banked + (running ? now() - since : 0);
      const drawFace = () => {
        const ms = elapsed();
        face.textContent = stopwatchFace(ms);
        hand.style.setProperty('--turn', String(this.reduced ? 0 : (ms % 60000) / 60000));
      };
      const drawLaps = () => {
        const { best, worst } = lapMarks(laps);
        list.replaceChildren(
          ...laps
            .map((t, i) => {
              const li = make('li', 'usa-watch-row usa-machine-mono');
              const n = make('span', '', `Lap ${i + 1}`);
              const v = make('span', '', stopwatchFace(t));
              li.append(n, v);
              if (i === best) li.dataset.mark = 'best';
              if (i === worst) li.dataset.mark = 'worst';
              if (i === best || i === worst) li.setAttribute('aria-label', `Lap ${i + 1}, ${stopwatchFace(t)}, ${i === best ? 'fastest' : 'slowest'}`);
              return li;
            })
            .reverse(),
        );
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
        if (disabled || running) return;
        running = true;
        since = now();
        paint = window.setInterval(drawFace, 50);
        draw();
        tick(this, 8);
        status.textContent = 'Running';
        this.emit('start', { elapsed: Math.round(banked) });
      };
      const stop = () => {
        if (!running) return;
        banked = elapsed();
        running = false;
        clearInterval(paint);
        draw();
        tick(this, 8);
        status.textContent = `Stopped at ${stopwatchFace(banked)}`;
        this.emit('stop', { elapsed: Math.round(banked) });
      };
      const lap = () => {
        if (!running) return;
        const at = elapsed();
        const t = at - lastLap;
        lastLap = at;
        laps.push(Math.round(t));
        drawLaps();
        tick(this, 5);
        status.textContent = `Lap ${laps.length}, ${stopwatchFace(t)}`;
        this.emit('lap', { lap: laps.length, time: Math.round(t), split: Math.round(at) });
      };
      const reset = () => {
        if (running || disabled) return;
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
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
