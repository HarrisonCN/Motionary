import { defineElement, raf as nextFrame, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { machineBell } from './machine-audio-32';
import { clockAngles, linkQuietBreath, parseClockTime, pendulumAngle, qSvg, strikeCount } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

const DAY = 86400000;

/**
 * A wall clock with a seconds pendulum, the kind that has to be wound. It shows your time (or starts at `time`), the
 * pendulum swings once a second in step with the seconds hand, and it strikes the hours and once at the half hour:
 * with `sound` you hear a bell (after your first press, as browsers ask), and the count is announced either way. The
 * spring runs down over `run` minutes; the swing gets smaller as it does, and when it is spent the pendulum and the
 * hands stop, and the clock is slow from then on until you set it, like a real one. Wind turns the key a quarter of a
 * full winding. The pendulum keeps its own time; only the warm light on the wall behind follows the page breath (18)
 * or its own lap. Under reduced motion the pendulum hangs still and the clock still keeps time.
 *
 * Attributes: `time` (`HH:MM` or `HH:MM:SS` to start at, else now), `run` (minutes a full winding lasts, 1–10080, 60),
 * `wound` (0–1 at the start, 1), `sound`, `breath` (`auto`, `page` or `own`), `label` (Clock), `disabled`, `haptics`.
 * Colours `--usa-pendulum-clock-case`, `--usa-pendulum-clock-brass`, `--usa-pendulum-clock-face`.
 * Events: `usa:wind` ({ wound }), `usa:strike` ({ count, hour, minute }), `usa:stop`. Properties: `time` (`HH:MM:SS`
 * shown), `wound` (0–1), `running`. Methods: `wind()`, `set(time)` to set the hands.
 */
export interface UsaPendulumClockElement extends UsaElement {
  readonly time: string;
  readonly wound: number;
  readonly running: boolean;
  wind(): void;
  set(time: string): void;
}

const pad = (n: number) => String(n).padStart(2, '0');
const hms = (ms: number) => {
  const s = Math.floor((((ms % DAY) + DAY) % DAY) / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
};

export function definePendulumClock(tag = 'usa-pendulum-clock'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PendulumClock extends Base {
    static get observedAttributes(): string[] {
      return ['time', 'run', 'wound', 'sound', 'breath', 'label', 'disabled', 'haptics'];
    }
    private _api: { time: () => string; wound: () => number; running: () => boolean; wind: () => void; set: (t: string) => void } | null = null;
    get time(): string {
      return this._api?.time() ?? '';
    }
    get wound(): number {
      return this._api?.wound() ?? Math.min(1, Math.max(0, this.num('wound', 1)));
    }
    get running(): boolean {
      return this._api?.running() ?? this.wound > 0;
    }
    wind(): void {
      this._api?.wind();
    }
    set(time: string): void {
      this._api?.set(time);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const sound = this.flag('sound');
      const runMs = Math.min(10080, Math.max(1, this.num('run', 60))) * 60000;
      const label = this.str('label', 'Clock');
      const now = new Date();
      const local = ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000 + now.getMilliseconds();
      let shown = parseClockTime(this.str('time', '')) ?? local; // ms into the day the hands show
      let wound = Math.min(1, Math.max(0, this.num('wound', 1)));
      let last = performance.now();
      let raf = 0;
      let timer = 0;
      let visible = true;
      let strikeTimers: number[] = [];

      const root = make('div', 'usa-quiet usa-pclock');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const cs = make('div', 'usa-pclock-case');
      const glow = make('span', 'usa-pclock-room');
      glow.setAttribute('aria-hidden', 'true');
      const face = make('div', 'usa-pclock-face');
      face.setAttribute('role', 'img');
      const svg = qSvg('svg', { viewBox: '0 0 128 128', 'aria-hidden': 'true' });
      for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0;
        const a = (i / 60) * Math.PI * 2;
        const r1 = big ? 50 : 54, r2 = 58;
        svg.append(qSvg('line', { x1: 64 + Math.sin(a) * r1, y1: 64 - Math.cos(a) * r1, x2: 64 + Math.sin(a) * r2, y2: 64 - Math.cos(a) * r2, stroke: '#3a3d44', 'stroke-width': big ? 2.4 : 1 }));
      }
      const hourH = qSvg('line', { class: 'usa-pclock-hand', x1: 64, y1: 70, x2: 64, y2: 34, 'stroke-width': 4 });
      const minH = qSvg('line', { class: 'usa-pclock-hand', x1: 64, y1: 72, x2: 64, y2: 18, 'stroke-width': 2.6 });
      const secH = qSvg('line', { class: 'usa-pclock-hand usa-pclock-sec', x1: 64, y1: 76, x2: 64, y2: 14, 'stroke-width': 1.2 });
      svg.append(hourH, minH, secH, qSvg('circle', { cx: 64, cy: 64, r: 3, fill: '#20242a' }));
      face.append(svg);
      const win = make('div', 'usa-pclock-window');
      win.setAttribute('aria-hidden', 'true');
      const rod = make('span', 'usa-pclock-rod');
      win.append(rod);
      cs.append(glow, face, win);
      const spring = make('div', 'usa-pclock-spring');
      spring.setAttribute('role', 'meter');
      spring.setAttribute('aria-label', 'Spring');
      spring.setAttribute('aria-valuemin', '0');
      spring.setAttribute('aria-valuemax', '100');
      spring.append(make('i'));
      const row = make('div', 'usa-quiet-row');
      const windBtn = make('button', 'usa-quiet-pill', 'Wind') as HTMLButtonElement;
      windBtn.type = 'button';
      windBtn.setAttribute('aria-label', 'Wind the clock');
      if (disabled) windBtn.disabled = true;
      const note = make('span', 'usa-quiet-note');
      row.append(windBtn, note);
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'polite');
      root.append(cs, spring, row, status);
      this.append(root);
      linkQuietBreath(this, root, 6000);

      const text = () => hms(shown).map(pad).join(':');
      let spokenMinute = -1;
      const draw = () => {
        const [h, m, s] = hms(shown);
        const a = clockAngles(h, m, s);
        hourH.style.setProperty('--a', `${a.hour}deg`);
        minH.style.setProperty('--a', `${a.minute}deg`);
        secH.style.setProperty('--a', `${a.second}deg`);
        if (m !== spokenMinute) {
          spokenMinute = m;
          face.setAttribute('aria-label', `${label}, ${pad(h)}:${pad(m)}${wound > 0 ? '' : ', stopped'}`);
        }
        root.style.setProperty('--k', String(Math.round(wound * 100) / 100));
        spring.setAttribute('aria-valuenow', String(Math.round(wound * 100)));
        note.textContent = wound > 0 ? `Runs ${Math.max(1, Math.round((wound * runMs) / 60000))} min more` : 'Stopped, needs winding';
      };
      const swing = () => {
        // amplitude falls with the spring; the swing is locked to the seconds the hands show
        const amp = wound > 0 && !this.reduced ? 3 + 4 * Math.sqrt(wound) : 0;
        rod.style.setProperty('--swing', `${pendulumAngle(shown % 2000, amp)}deg`);
      };
      const strike = (h: number, m: number) => {
        const count = strikeCount(h, m);
        if (!count) return;
        strikeTimers.forEach(clearTimeout);
        strikeTimers = [];
        if (sound) for (let i = 0; i < count; i++) strikeTimers.push(window.setTimeout(() => machineBell(m === 0 ? 392 : 523.25), i * 1100));
        status.textContent = m === 0 ? `Strikes ${count}` : 'Strikes once for the half hour';
        this.emit('strike', { count, hour: h, minute: m });
      };
      const advance = () => {
        const t = performance.now();
        const dt = Math.min(t - last, 60000);
        last = t;
        if (wound <= 0) return;
        const run = Math.min(dt, wound * runMs);
        const before = Math.floor(shown / 60000);
        shown = (shown + run) % DAY;
        wound = Math.max(0, wound - run / runMs);
        // every minute the hands passed (a hidden tab can pass several), strike the ones that strike
        const after = Math.floor(shown / 60000);
        const passed = (after - before + 1440) % 1440;
        for (let k = Math.max(1, passed - 2); k <= passed; k++) {
          const minute = (before + k) % 1440;
          strike(Math.floor(minute / 60), minute % 60);
        }
        if (wound <= 0) {
          status.textContent = `${label} stopped`;
          spokenMinute = -1;
          this.emit('stop', {});
        }
      };
      const frame = () => {
        raf = 0;
        advance();
        swing();
        draw();
        loop();
      };
      const loop = () => {
        if (raf || !visible || wound <= 0 || this.reduced) return;
        raf = nextFrame(frame, this);
      };
      // the hands and the strikes go on in a background tab, where frames stop
      timer = window.setInterval(() => {
        advance();
        draw();
        if (wound > 0) loop();
      }, 1000);
      const wind = () => {
        if (disabled) return;
        const was = wound;
        wound = Math.min(1, Math.round((wound + 0.25) * 100) / 100);
        last = performance.now();
        if (!was) spokenMinute = -1;
        draw();
        swing();
        loop();
        tick(this, 6);
        status.textContent = wound >= 1 ? 'Fully wound' : `Wound to ${Math.round(wound * 100)}%`;
        this.emit('wind', { wound });
      };
      const set = (t: string) => {
        const ms = parseClockTime(t);
        if (ms === null) return;
        shown = ms;
        spokenMinute = -1;
        last = performance.now();
        draw();
        swing();
      };
      this._api = { time: text, wound: () => wound, running: () => wound > 0, wind, set };
      draw();
      swing();
      loop();
      this.listen(windBtn, 'click', wind);
      this.inView((v) => {
        visible = v;
        if (v) loop();
      });

      this.onCleanup(() => {
        caf(raf);
        clearInterval(timer);
        strikeTimers.forEach(clearTimeout);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
