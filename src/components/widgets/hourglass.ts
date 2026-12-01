import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { clockLabel, hourglassFlip, sandLevels } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * An hourglass timer. Flip it and it turns over with a spring, and the sand runs through the neck: the top bulb, a cone,
 * empties slowly at first and fast at the end while a heap grows below, and the time left counts down underneath. Flip
 * it again halfway and the sand that had run is on top, so it measures what had passed. The glass is a `button` (Enter
 * or Space flips it); the time left is its description. It starts empty, waiting for a flip, unless `autostart`. Under
 * reduced motion it doesn't turn over, but the sand still runs.
 *
 * Attributes: `duration` (seconds; 60), `autostart`, `label` (the button's name; Flip the hourglass), `disabled`, `feel`,
 * `haptics`.
 * Size: `--usa-hour-size`; colours `--usa-hour-sand`, `--usa-hour-glass`, `--usa-hour-frame`.
 * Events: `usa:flip` ({ remaining }) in ms, `usa:done` ({ duration }) in ms when the sand has run out.
 * Properties: `remaining` (ms), `running`. Methods: `flip()`, `reset()`.
 */
export interface UsaHourglassElement extends UsaElement {
  readonly remaining: number;
  readonly running: boolean;
  flip(): void;
  reset(): void;
}

let seq = 0;

export function defineHourglass(tag = 'usa-hourglass'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Hourglass extends Base {
    static get observedAttributes(): string[] {
      return ['duration', 'autostart', 'label', 'disabled', 'feel', 'haptics'];
    }
    private _api: { flip: () => void; reset: () => void; remaining: () => number; running: () => boolean } | null = null;
    get remaining(): number {
      return this._api?.remaining() ?? 0;
    }
    get running(): boolean {
      return this._api?.running() ?? false;
    }
    flip(): void {
      this._api?.flip();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const dur = Math.max(1000, Math.round(this.num('duration', 60) * 1000));
      const disabled = this.flag('disabled');

      const root = make('div', 'usa-desk usa-hour');
      const glass = make('button', 'usa-hour-glass') as HTMLButtonElement;
      glass.type = 'button';
      glass.setAttribute('aria-label', this.str('label', 'Flip the hourglass'));
      if (disabled) glass.disabled = true;
      const bulb = (pos: 'top' | 'bottom') => {
        const b = make('span', 'usa-hour-bulb');
        b.setAttribute(`data-${pos}`, '');
        const sand = make('span', 'usa-hour-sand');
        b.append(sand);
        return { b, sand };
      };
      const top = bulb('top');
      const bottom = bulb('bottom');
      const neck = make('span', 'usa-hour-neck');
      neck.append(make('span', 'usa-hour-stream'));
      [top.b, neck, bottom.b].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      glass.append(top.b, neck, bottom.b);
      const time = make('span', 'usa-hour-time');
      time.id = `usa-hour-${++seq}`;
      glass.setAttribute('aria-describedby', time.id);
      root.append(glass, time);
      this.append(root);

      // `ran` ms of sand had run at `since` (performance.now()) while `running`
      let ran = this.flag('autostart') ? 0 : dur;
      let since = 0;
      let running = false;
      const elapsed = () => Math.min(dur, Math.max(0, ran + (running ? performance.now() - since : 0)));
      let shown = '';
      const draw = () => {
        const e = elapsed();
        const l = sandLevels(e / dur);
        top.sand.style.setProperty('--fill', String(l.top));
        bottom.sand.style.setProperty('--fill', String(l.bottom));
        const label = clockLabel(dur - e);
        if (label !== shown) time.textContent = shown = label;
        root.toggleAttribute('data-running', running);
      };

      const turn = hostSprings(this, { r: 0 }, (v) => glass.style.setProperty('--r', `${Math.round(v.r * 10) / 10}deg`));
      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      // the frame loop draws the sand; a timer ends the run, so it ends on time even off screen
      let timer = 0;
      const finish = () => {
        timer = 0;
        ran = dur;
        running = false;
        stopLoop();
        draw();
        tick(this, [10, 40, 10]);
        this.emit('done', { duration: dur });
      };
      const halt = () => {
        stopLoop();
        if (timer) clearTimeout(timer);
        timer = 0;
      };
      const run = () => {
        halt();
        if (ran >= dur) return draw();
        since = performance.now();
        running = true;
        timer = window.setTimeout(finish, dur - ran);
        loop = onFrame(draw, this);
        draw();
      };

      const flip = () => {
        if (disabled) return;
        ran = hourglassFlip(elapsed(), dur);
        running = false;
        tick(this, 8);
        this.emit('flip', { remaining: Math.round(dur - ran) });
        // the glass turns over; it is upside down already, then springs upright
        if (!this.reduced) {
          turn.jump({ r: -180 });
          turn.set({ r: 0 }, { spring: 'bouncy' });
        }
        run();
      };

      this._api = {
        flip,
        reset: () => {
          halt();
          ran = dur;
          running = false;
          draw();
        },
        remaining: () => Math.round(dur - elapsed()),
        running: () => running,
      };

      this.listen(glass, 'click', flip);
      draw();
      if (ran < dur) run();

      this.onCleanup(() => {
        halt();
        turn.stop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
