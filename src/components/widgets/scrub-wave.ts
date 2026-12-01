import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { clockTime, parsePeaks, swell, wavePeaks } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

/**
 * A voice-note player: a round play button beside a waveform that is also the seek bar. The played part of the wave
 * fills in as it plays; point at the wave and the bars under the pointer swell, drag (or tap) to seek, and the time
 * readout follows. With `for` naming an `<audio>` or `<video>` on the page it plays and seeks that media; without
 * one it runs a silent timer, which is handy for demos. The wave is a real `slider` (arrow keys step a second, Page
 * keys a tenth, Home and End); the button is a toggle button. Under reduced motion the bars do not swell.
 *
 * Attributes: `for` (id of the media), `duration` (s; 30, or the media's), `value` (s; 0), `bars` (48), `peaks`
 * (bar heights 0–1, comma separated; otherwise made up from `seed`), `seed` (1), `label` (accessible name of the
 * wave; Seek), `play-label` (Play), `pause-label` (Pause), `disabled`, `feel`, `haptics`. Colour: `--usa-scrub-color`.
 * Events: `usa:seek` ({ time }) when the user seeks, `usa:play` ({ playing }), `usa:ended`. Properties: `value`,
 * `duration`, `playing`. Methods: `play()`, `pause()`.
 */
export interface UsaScrubWaveElement extends UsaElement {
  value: number;
  readonly duration: number;
  readonly playing: boolean;
  play(): void;
  pause(): void;
}

const media = (host: HTMLElement): HTMLMediaElement | null => {
  const id = host.getAttribute('for');
  const el = id ? host.ownerDocument.getElementById(id) : null;
  return el && typeof (el as HTMLMediaElement).play === 'function' && 'currentTime' in el ? (el as HTMLMediaElement) : null;
};

export function defineScrubWave(tag = 'usa-scrub-wave'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ScrubWave extends Base {
    static get observedAttributes(): string[] {
      return ['for', 'duration', 'value', 'bars', 'peaks', 'seed', 'label', 'play-label', 'pause-label', 'disabled', 'feel', 'haptics'];
    }
    private _value = 0;
    private _seen?: string | null;
    private _playing = false;
    private _api: { seek(t: number, user: boolean): void; play(on: boolean): void; dur(): number } | null = null;
    get value(): number {
      return this._value;
    }
    set value(v: number) {
      const n = Number(v);
      if (this._api) this._api.seek(Number.isFinite(n) ? n : 0, false);
      else this._value = Number.isFinite(n) ? Math.max(0, n) : 0;
    }
    get duration(): number {
      return this._api ? this._api.dur() : Math.max(0, this.num('duration', 30));
    }
    get playing(): boolean {
      return this._playing;
    }
    play(): void {
      this._api?.play(true);
    }
    pause(): void {
      this._api?.play(false);
    }
    /** `value` seeks in place; the other attributes re-render. */
    changed(name: string): void {
      if (this._api && name === 'value') {
        const v = this.getAttribute('value');
        if (v === this._seen) return;
        this._seen = v;
        return this._api.seek(this.num('value', 0), false);
      }
      super.changed(name);
    }
    mount(): void {
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        this._value = Math.max(0, this.num('value', 0));
      }
      const disabled = this.flag('disabled');
      const m = media(this);
      const count = Math.min(200, Math.max(8, Math.floor(this.num('bars', 48))));
      const given = parsePeaks(this.getAttribute('peaks'));
      const peaks = given ?? wavePeaks(count, this.num('seed', 1));
      const playLabel = this.str('play-label', 'Play');
      const pauseLabel = this.str('pause-label', 'Pause');
      const dur = () => {
        const d = m && Number.isFinite(m.duration) && m.duration > 0 ? m.duration : this.num('duration', 30);
        return Math.max(0.001, d);
      };

      const root = make('div', 'usa-umk usa-scrub');
      const btn = make('button', 'usa-scrub-play') as HTMLButtonElement;
      btn.type = 'button';
      btn.disabled = disabled;
      btn.setAttribute('aria-label', playLabel);
      btn.append(make('span', 'usa-scrub-icon'));
      const wave = make('div', 'usa-scrub-wave');
      wave.setAttribute('role', 'slider');
      wave.setAttribute('aria-label', this.str('label', 'Seek'));
      wave.setAttribute('aria-valuemin', '0');
      if (disabled) wave.setAttribute('aria-disabled', 'true');
      else wave.tabIndex = 0;
      const bars = peaks.map((h) => {
        const b = make('span', 'usa-scrub-bar');
        b.style.setProperty('--h', String(h));
        wave.append(b);
        return b;
      });
      const time = make('span', 'usa-scrub-time');
      time.setAttribute('aria-hidden', 'true');
      root.append(btn, wave, time);
      this.append(root);

      // where the pointer is over the wave (0–1), or null; springs make the swell ease in and out
      let at: number | null = null;
      const group = hostSprings(this, { s: 0, a: 0 }, (v) => {
        const k = this.reduced ? 0 : v.s;
        bars.forEach((b, i) => b.style.setProperty('--s', String(Math.round(swell(i, bars.length, v.a, 4) * k * 100) / 100)));
      });
      group.jump({ s: 0, a: 0 });

      const paint = () => {
        const d = dur();
        const f = Math.min(1, Math.max(0, this._value / d));
        const played = Math.round(f * bars.length);
        bars.forEach((b, i) => b.toggleAttribute('data-on', i < played));
        root.style.setProperty('--f', String(Math.round(f * 1000) / 1000));
        wave.setAttribute('aria-valuemax', String(Math.round(d * 100) / 100));
        wave.setAttribute('aria-valuenow', String(Math.round(this._value * 100) / 100));
        wave.setAttribute('aria-valuetext', `${clockTime(this._value)} of ${clockTime(d)}`);
        time.textContent = `${clockTime(this._value)} / ${clockTime(d)}`;
        btn.setAttribute('aria-pressed', String(this._playing));
        btn.setAttribute('aria-label', this._playing ? pauseLabel : playLabel);
        root.toggleAttribute('data-playing', this._playing);
      };

      let stop: (() => void) | undefined;
      const halt = () => {
        stop?.();
        stop = undefined;
      };
      const seek = (t: number, user: boolean) => {
        const v = Math.min(dur(), Math.max(0, Number.isFinite(t) ? t : 0));
        this._value = v;
        if (m && Math.abs(m.currentTime - v) > 0.05) {
          try {
            m.currentTime = v;
          } catch {
            /* not seekable yet */
          }
        }
        paint();
        if (user) this.emit('seek', { time: Math.round(v * 100) / 100 });
      };
      const run = () => {
        halt();
        let last = 0;
        stop = onFrame((t) => {
          if (m) {
            this._value = m.currentTime;
          } else {
            const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
            this._value = Math.min(dur(), this._value + dt);
          }
          last = t;
          paint();
          if (!m && this._value >= dur()) {
            setPlaying(false, false);
            this.emit('ended', {});
          }
        }, this);
      };
      const setPlaying = (on: boolean, user: boolean) => {
        if (on === this._playing) return;
        if (on && !m && this._value >= dur()) this._value = 0;
        this._playing = on;
        if (m) {
          if (on) {
            const p = m.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => {
                if (this._playing) setPlaying(false, false);
              });
            }
          } else if (!m.paused) m.pause();
        }
        if (on) run();
        else halt();
        paint();
        if (user) tick(this, 8);
        this.emit('play', { playing: on });
      };
      this._api = { seek, play: (on) => !disabled && setPlaying(on, false), dur };

      if (m) {
        // the media can be played, paused or seeked by its own controls too
        this.listen(m, 'play', () => setPlaying(true, false));
        this.listen(m, 'pause', () => setPlaying(false, false));
        this.listen(m, 'ended', () => this.emit('ended', {}));
        this.listen(m, 'loadedmetadata', paint);
        this.listen(m, 'timeupdate', () => {
          if (!this._playing && !drag) {
            this._value = m.currentTime;
            paint();
          }
        });
        if (this._value && Math.abs(m.currentTime - this._value) > 0.05) seek(this._value, false);
        else this._value = m.currentTime || this._value;
      }

      this.listen(btn, 'click', () => setPlaying(!this._playing, true));

      const pos = (e: PointerEvent) => {
        const r = wave.getBoundingClientRect();
        return r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0;
      };
      const hover = (f: number | null) => {
        at = f;
        if (f === null) group.set({ s: 0 }, { spring: 'smooth' });
        else {
          if (group.get('s') < 0.05) group.jump({ a: f });
          group.set({ s: 1, a: f }, { spring: 'snappy' });
        }
      };
      let drag: { id: number; was: boolean } | null = null;
      this.listen(wave, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { id: e.pointerId, was: this._playing };
        try {
          wave.setPointerCapture?.(e.pointerId);
        } catch {
          /* synthetic event */
        }
        if (this._playing && !m) halt();
        const f = pos(e);
        hover(f);
        seek(f * dur(), false);
        e.preventDefault();
      });
      this.listen(wave, 'pointermove', (e: PointerEvent) => {
        if (disabled) return;
        const f = pos(e);
        if (drag && e.pointerId === drag.id) seek(f * dur(), false);
        if (e.pointerType !== 'touch' || drag) hover(f);
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        if (d.was && !m && this._playing) run();
        tick(this, 6);
        this.emit('seek', { time: Math.round(this._value * 100) / 100 });
        if (e.pointerType === 'touch') hover(null);
      };
      this.listen(wave, 'pointerup', end);
      this.listen(wave, 'pointercancel', end);
      this.listen(wave, 'pointerleave', () => {
        if (!drag && at !== null) hover(null);
      });
      this.listen(wave, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const d = dur();
        const to: Record<string, number> = {
          ArrowLeft: this._value - 1,
          ArrowDown: this._value - 1,
          ArrowRight: this._value + 1,
          ArrowUp: this._value + 1,
          PageDown: this._value - d / 10,
          PageUp: this._value + d / 10,
          Home: 0,
          End: d,
        };
        if (!(e.key in to)) return;
        e.preventDefault();
        seek(to[e.key], true);
      });
      paint();
      if (this._playing) run();
      this.onCleanup(() => {
        halt();
        group.stop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
