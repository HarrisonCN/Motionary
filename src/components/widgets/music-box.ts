import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { noteFreq, noteName, parseNote } from './bench-kit-31';
import { pinsAt, pinsDecode, pinsEncode, stepMs } from './machine-kit-32';
import { machineBell } from './machine-audio-32';
import css from './machine-kit-32.css?raw';

/**
 * A hand-cranked music box you can write tunes for. The drum is a grid of pins, one row per note (highest at the top)
 * and one column per step: tap a hole to set or pull a pin, or move round with the arrow keys and press Space or Enter.
 * Turn the crank (drag it round, or use the arrow keys on it: one step per press) and every pin under the comb rings;
 * Play turns it for you at the tempo and loops. Pins are `button`s with `aria-pressed`; the crank is a `slider` whose
 * value is the step; the notes that ring are read out. With `sound` each pin rings a bell tone. The comb's teeth
 * shiver when they ring, which reduced motion leaves out.
 *
 * Attributes: `notes` (`C5 D5 E5 G5 A5 C6`, low to high), `steps` (16), `pins` (the tune, one line per note from the
 * highest, `x` for a pin, rows split by `/`), `tempo` (beats a minute, two steps a beat, 100), `label` (Music box),
 * `sound`, `disabled`, `haptics`. Colours `--usa-music-box-body`, `--usa-music-box-drum`, `--usa-music-box-pin`.
 * Events: `usa:step` ({ step, notes }) when the crank reaches a step, `usa:change` ({ pins }) when a pin is set or
 * pulled, `usa:play` (), `usa:stop` ().
 * Properties: `step`, `playing`, `pins` (settable tune text). Methods: `play()`, `stop()`, `turn(steps)`, `toggle(row,
 * step)`.
 */
export interface UsaMusicBoxElement extends UsaElement {
  readonly step: number;
  readonly playing: boolean;
  pins: string;
  play(): void;
  stop(): void;
  turn(steps: number): void;
  toggle(row: number, step: number): void;
}

const TUNE = 'x.......x.......\n..x.......x.....\n....x.......x...\n......x.......x.\n...x...x...x...x\nx...x...x...x...';

export function defineMusicBox(tag = 'usa-music-box'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MusicBox extends Base {
    static get observedAttributes(): string[] {
      return ['notes', 'steps', 'pins', 'tempo', 'label', 'sound', 'disabled', 'haptics'];
    }
    private _api: { step: () => number; playing: () => boolean; pins: () => string; setPins: (t: string) => void; play: () => void; stop: () => void; turn: (n: number) => void; toggle: (r: number, s: number) => void } | null = null;
    get step(): number {
      return this._api?.step() ?? 0;
    }
    get playing(): boolean {
      return this._api?.playing() ?? false;
    }
    get pins(): string {
      return this._api?.pins() ?? this.str('pins', TUNE);
    }
    set pins(t: string) {
      if (this._api) this._api.setPins(String(t ?? ''));
      else this.setAttribute('pins', String(t ?? ''));
    }
    play(): void {
      this._api?.play();
    }
    stop(): void {
      this._api?.stop();
    }
    turn(steps: number): void {
      this._api?.turn(steps);
    }
    toggle(row: number, step: number): void {
      this._api?.toggle(row, step);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const sound = this.flag('sound');
      const low = this.str('notes', 'C5 D5 E5 G5 A5 C6')
        .split(/[\s,|]+/)
        .map((n) => parseNote(n, -1))
        .filter((n) => n >= 0)
        .slice(0, 12);
      const midis = (low.length ? low : [72, 74, 76, 79, 81, 84]).slice().reverse(); // highest first, as drawn
      const names = midis.map(noteName);
      const steps = Math.min(32, Math.max(4, Math.round(this.num('steps', 16))));
      const tempo = this.num('tempo', 100);
      let pins = pinsDecode(this.str('pins', TUNE), midis.length, steps);
      let step = 0;
      let playing = false;
      let timer = 0;
      let focus = { r: 0, c: 0 };

      const root = make('div', 'usa-machine usa-mbox');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const drum = make('div', 'usa-mbox-drum');
      drum.setAttribute('role', 'group');
      drum.setAttribute('aria-label', this.str('label', 'Music box'));
      drum.style.setProperty('--steps', String(steps));
      drum.style.setProperty('--notes', String(midis.length));
      const comb = make('div', 'usa-mbox-comb');
      comb.setAttribute('aria-hidden', 'true');
      const teeth = names.map((n) => {
        const t = make('span', 'usa-mbox-tooth', n);
        comb.append(t);
        return t;
      });
      const cells = pins.map((row, r) =>
        row.map((_, c) => {
          const b = make('button', 'usa-mbox-pin') as HTMLButtonElement;
          b.type = 'button';
          b.dataset.r = String(r);
          b.dataset.c = String(c);
          if (disabled) b.disabled = true;
          drum.append(b);
          return b;
        }),
      );
      const side = make('div', 'usa-mbox-side');
      const crank = make('div', 'usa-mbox-crank');
      crank.setAttribute('role', 'slider');
      crank.setAttribute('aria-label', 'Crank');
      crank.setAttribute('aria-valuemin', '1');
      crank.setAttribute('aria-valuemax', String(steps));
      crank.tabIndex = disabled ? -1 : 0;
      if (disabled) crank.setAttribute('aria-disabled', 'true');
      const arm = make('span', 'usa-mbox-arm');
      arm.setAttribute('aria-hidden', 'true');
      crank.append(arm);
      const playBtn = make('button', 'usa-machine-pill') as HTMLButtonElement;
      playBtn.type = 'button';
      if (disabled) playBtn.disabled = true;
      const status = make('output', 'usa-machine-sr');
      status.setAttribute('aria-live', 'polite');
      side.append(crank, playBtn, status);
      root.append(comb, drum, side);
      this.append(root);

      const drawPin = (r: number, c: number) => {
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
      const ring = (announce: boolean) => {
        const rows = pinsAt(pins, step);
        rows.forEach((r) => {
          if (sound) machineBell(noteFreq(midis[r]));
          const t = teeth[r];
          if (!this.reduced) {
            t.removeAttribute('data-ring');
            void t.offsetWidth;
            t.toggleAttribute('data-ring', true);
          }
        });
        if (rows.length) tick(this, 4);
        const notes = rows.map((r) => names[r]);
        if (announce) status.textContent = notes.length ? notes.join(' ') : `Step ${step + 1}, rest`;
        this.emit('step', { step: step + 1, notes });
      };
      const move = (n: number, announce = true) => {
        const by = Math.round(n);
        if (!by) return;
        const dirn = by > 0 ? 1 : -1;
        for (let k = 0; k < Math.abs(by); k++) {
          step = (step + dirn + steps) % steps;
          draw();
          ring(announce && k === Math.abs(by) - 1);
        }
      };
      const loop = () => {
        timer = window.setTimeout(() => {
          if (!playing) return;
          move(1, false);
          loop();
        }, stepMs(tempo));
      };
      const play = () => {
        if (disabled || playing) return;
        playing = true;
        draw();
        status.textContent = 'Playing';
        this.emit('play');
        ring(false);
        loop();
      };
      const stop = () => {
        if (!playing) return;
        playing = false;
        clearTimeout(timer);
        draw();
        status.textContent = 'Stopped';
        this.emit('stop');
      };
      const toggle = (r: number, c: number) => {
        if (disabled || !pins[r] || c < 0 || c >= steps) return;
        pins[r][c] = !pins[r][c];
        focus = { r, c };
        draw();
        tick(this, 5);
        if (pins[r][c] && sound) machineBell(noteFreq(midis[r]));
        this.emit('change', { pins: pinsEncode(pins) });
      };
      const setPins = (t: string) => {
        pins = pinsDecode(t, midis.length, steps);
        draw();
      };
      this._api = { step: () => step, playing: () => playing, pins: () => pinsEncode(pins), setPins, play, stop, turn: (n) => !disabled && move(n), toggle };

      this.listen(drum, 'click', (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.r) toggle(Number(b.dataset.r), Number(b.dataset.c));
      });
      this.listen(drum, 'keydown', (e: KeyboardEvent) => {
        const moves: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
        let to: { r: number; c: number } | null = null;
        if (e.key in moves) {
          const [dr, dc] = moves[e.key];
          to = { r: Math.min(midis.length - 1, Math.max(0, focus.r + dr)), c: Math.min(steps - 1, Math.max(0, focus.c + dc)) };
        } else if (e.key === 'Home') to = { r: focus.r, c: 0 };
        else if (e.key === 'End') to = { r: focus.r, c: steps - 1 };
        if (!to) return;
        e.preventDefault();
        focus = to;
        draw();
        cells[focus.r][focus.c].focus();
      });
      // keep the one tab stop on the pin that has focus, however focus got there (a tap, a screen reader)
      this.listen(drum, 'focusin', (e: FocusEvent) => {
        const b = e.target as HTMLElement;
        if (!b.dataset?.r) return;
        const to = { r: Number(b.dataset.r), c: Number(b.dataset.c) };
        if (to.r === focus.r && to.c === focus.c) return;
        focus = to;
        draw();
      });
      this.listen(crank, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const by: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 };
        if (e.key in by) {
          e.preventDefault();
          move(by[e.key]);
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          move((e.key === 'Home' ? 0 : steps - 1) - step);
        }
      });
      // drag the crank round: one step for every eighth of a turn
      let drag: { a: number } | null = null;
      const angle = (e: PointerEvent) => {
        const r = crank.getBoundingClientRect();
        return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
      };
      this.listen(crank, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button > 0) return;
        crank.setPointerCapture?.(e.pointerId);
        crank.focus({ preventScroll: true });
        drag = { a: angle(e) };
        e.preventDefault();
      });
      this.listen(crank, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        let d = angle(e) - drag.a;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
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
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
