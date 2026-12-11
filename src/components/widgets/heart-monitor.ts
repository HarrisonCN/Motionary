import { defineElement, raf as nextFrame, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { machineTone } from './machine-audio-32';
import { beatMs, ecgAt, heartAlarm, linkQuietBreath } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

/**
 * A bedside heart monitor. A green trace sweeps across the screen at the set rate, writing over the last pass with a
 * small gap ahead of it, and the heart beside the number beats with it. The rate is a spin button (arrow keys, Page
 * Up/Down by ten, or the − and + buttons); outside the alarm limits the number turns red and LOW or HIGH blinks. With
 * `sound`, every beat beeps (after your first press, as browsers ask). The heartbeat keeps its own time; only the
 * baseline's slow wander follows the page breath, the way breathing moves a real trace. It pauses off screen; under
 * reduced motion it shows a still strip of beats.
 *
 * Attributes: `bpm` (20–250, 72), `low` (50), `high` (120), `sound`, `breath` (`auto`, `page` or `own`), `label`
 * (Heart rate), `disabled`, `haptics`. Colours `--usa-heart-monitor-screen`, `--usa-heart-monitor-trace`,
 * `--usa-heart-monitor-alarm`.
 * Events: `usa:change` ({ bpm }), `usa:alarm` ({ state: 'low' | 'high' | null, bpm }), `usa:beat` ({ bpm }).
 * Properties: `bpm` (settable), `alarm`.
 */
export interface UsaHeartMonitorElement extends UsaElement {
  bpm: number;
  readonly alarm: 'low' | 'high' | null;
}

export function defineHeartMonitor(tag = 'usa-heart-monitor'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class HeartMonitor extends Base {
    static get observedAttributes(): string[] {
      return ['bpm', 'low', 'high', 'sound', 'breath', 'label', 'disabled', 'haptics'];
    }
    private _api: { bpm: () => number; set: (v: number) => void; alarm: () => 'low' | 'high' | null } | null = null;
    get bpm(): number {
      return this._api?.bpm() ?? this.num('bpm', 72);
    }
    set bpm(v: number) {
      if (this._api) this._api.set(Number(v));
      else this.setAttribute('bpm', String(v));
    }
    get alarm(): 'low' | 'high' | null {
      return this._api?.alarm() ?? heartAlarm(this.bpm, this.num('low', 50), this.num('high', 120));
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const low = this.num('low', 50);
      const high = Math.max(low + 1, this.num('high', 120));
      const sound = this.flag('sound');
      const label = this.str('label', 'Heart rate');
      const clampBpm = (v: number) => Math.round(Math.min(250, Math.max(20, Number.isFinite(v) ? v : 72)));
      let bpm = clampBpm(this.num('bpm', 72));
      let alarm = heartAlarm(bpm, low, high);
      let visible = true;
      let raf = 0;
      let lastT = 0;
      let x = 0;
      let beatAt = performance.now();
      let lastY = 0;

      const root = make('div', 'usa-quiet usa-heart');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const canvas = make('canvas', 'usa-heart-screen') as HTMLCanvasElement;
      canvas.setAttribute('aria-hidden', 'true');
      const side = make('div', 'usa-heart-side');
      const rate = make('div', 'usa-heart-rate usa-quiet-mono');
      rate.setAttribute('role', 'spinbutton');
      rate.setAttribute('aria-label', label);
      rate.setAttribute('aria-valuemin', '20');
      rate.setAttribute('aria-valuemax', '250');
      rate.tabIndex = disabled ? -1 : 0;
      if (disabled) rate.setAttribute('aria-disabled', 'true');
      const heart = make('span', 'usa-heart-icon', '♥');
      heart.setAttribute('aria-hidden', 'true');
      const num = make('b');
      const unit = make('small', '', 'bpm');
      rate.append(heart, num, unit);
      const flagEl = make('span', 'usa-heart-flag');
      const spin = make('div', 'usa-heart-spin');
      const less = make('button', 'usa-quiet-pill', '−') as HTMLButtonElement;
      const more = make('button', 'usa-quiet-pill', '+') as HTMLButtonElement;
      less.type = more.type = 'button';
      less.setAttribute('aria-label', 'Slower');
      more.setAttribute('aria-label', 'Faster');
      less.tabIndex = more.tabIndex = -1;
      if (disabled) less.disabled = more.disabled = true;
      spin.append(less, more);
      const limits = make('span', 'usa-quiet-note', `Alarm ${low}–${high}`);
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'assertive');
      side.append(rate, flagEl, spin, limits, status);
      root.append(canvas, side);
      this.append(root);
      const breath = linkQuietBreath(this, root, 4000);
      const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;

      const trace = () => getComputedStyle(root).getPropertyValue(alarm ? '--alarm' : '--trace').trim() || '#4cff9a';
      const size = () => {
        const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
        const w = Math.max(100, Math.round(canvas.clientWidth || 360));
        const h = Math.max(60, Math.round(canvas.clientHeight || 120));
        if (canvas.width !== w * dpr) canvas.width = w * dpr;
        if (canvas.height !== h * dpr) canvas.height = h * dpr;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w, h };
      };
      const yAt = (v: number, h: number) => h * 0.62 - v * h * 0.48;
      /** The still strip shown under reduced motion: three beats across the screen. */
      const still = () => {
        if (!ctx) return;
        const { w, h } = size();
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = trace();
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let px = 0; px <= w; px++) {
          const y = yAt(ecgAt((px / w) * 3), h);
          px ? ctx.lineTo(px, y) : ctx.moveTo(px, y);
        }
        ctx.stroke();
      };
      const draw = () => {
        root.toggleAttribute('data-alarm', !!alarm);
        num.textContent = String(bpm);
        flagEl.textContent = alarm ? alarm.toUpperCase() : '';
        rate.setAttribute('aria-valuenow', String(bpm));
        rate.setAttribute('aria-valuetext', `${bpm} beats a minute${alarm ? `, ${alarm === 'low' ? 'below' : 'above'} the alarm limit` : ''}`);
      };
      const frame = (t: number) => {
        raf = 0;
        if (!ctx) return;
        const { w, h } = size();
        const dt = lastT ? Math.min(80, t - lastT) : 16;
        lastT = t;
        const pxPerMs = w / 4000; // four seconds across the screen
        const period = beatMs(bpm);
        const s = breath.sample();
        const wander = (s.value - 0.5) * 0.12 * s.depth;
        ctx.strokeStyle = trace();
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        let from = x;
        const to = x + dt * pxPerMs;
        ctx.clearRect(from, 0, Math.min(18, w - from) + (to - from), h);
        ctx.beginPath();
        ctx.moveTo(from, lastY || yAt(0, h));
        for (let px = Math.floor(from) + 1; px <= to; px++) {
          const at = t - (to - px) / pxPerMs;
          const y = yAt(ecgAt((at - beatAt) / period) + wander, h);
          ctx.lineTo(px % w, y);
          lastY = y;
          if (px >= w) {
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.clearRect(0, 0, 18, h);
          }
        }
        ctx.stroke();
        from = to;
        x = from >= w ? from - w : from;
        if (t - beatAt >= period) {
          beatAt += period * Math.floor((t - beatAt) / period);
          heart.toggleAttribute('data-beat', true);
          setTimeout(() => heart.toggleAttribute('data-beat', false), 120);
          if (sound) machineTone(alarm ? 980 : 880, 0.08, 'sine', 0.1);
          this.emit('beat', { bpm });
        }
        loop();
      };
      const loop = () => {
        if (raf || !visible) return;
        if (this.reduced) return still();
        raf = nextFrame(frame, this);
      };
      const set = (v: number) => {
        const n = clampBpm(v);
        if (n === bpm) return;
        bpm = n;
        const a = heartAlarm(bpm, low, high);
        draw();
        tick(this, 3);
        this.emit('change', { bpm });
        if (a !== alarm) {
          alarm = a;
          draw();
          status.textContent = a ? `Alarm: heart rate ${a}, ${bpm}` : `Heart rate back in range, ${bpm}`;
          this.emit('alarm', { state: a, bpm });
        }
        if (this.reduced) still();
      };
      this._api = { bpm: () => bpm, set, alarm: () => alarm };
      draw();
      loop();

      this.listen(less, 'click', () => set(bpm - 1));
      this.listen(more, 'click', () => set(bpm + 1));
      this.listen(rate, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const by: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
        let v: number | null = null;
        if (e.key in by) v = bpm + by[e.key];
        else if (e.key === 'Home') v = 20;
        else if (e.key === 'End') v = 250;
        if (v === null) return;
        e.preventDefault();
        set(v);
      });
      this.inView((v) => {
        visible = v;
        lastT = 0;
        if (v) loop();
      });

      this.onCleanup(() => {
        caf(raf);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
