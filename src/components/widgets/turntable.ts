import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { createSpring } from '../physics/spring';
import { ARM_END, ARM_REST, ARM_START, armAngle, armProgress, clipTime, platterSpeed, platterStep, safeMediaUrl, scratchRate } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

/**
 * A record player that behaves like one. Start spins the platter up (it takes a moment to reach speed) and swings the
 * tone arm onto the record; the music begins as the needle lands and the pitch only settles once the platter is up to
 * speed. Stop lifts the arm and the platter coasts down. Lift the arm and set it down anywhere to jump in the side.
 * Put a finger (or the mouse) on the record to slow it, stop it or scratch it backwards and forwards; let go and the
 * motor pulls it back up to speed. 33 / 45 switches the speed.
 *
 * With `src` it plays that audio file (its pitch follows the platter); without one it runs as a silent player of
 * `duration` seconds. The tone arm is a slider (← → 5 s, Shift 30 s, Home / End) and every control is a real button.
 * Under reduced motion the platter does not visibly spin and the arm moves at once.
 *
 * Attributes: `src` (audio URL: http(s), blob:, relative or data:audio), `track` (the track's name; not `title`, which
 * would give the whole player a browser tooltip), `artist`, `cover` (image URL for the record's label), `rpm` (33 or 45;
 * 33), `duration` (seconds without `src`; 180), `label` (Record player), `haptics`. Words, for another language:
 * `start-label` (Start), `stop-label` (Stop), `speed-label` (Speed), `arm-label` (Tone arm: position in the side).
 * Colours: `--usa-deck-body`, `--usa-deck-label`.
 * Events: `usa:play`, `usa:pause`, `usa:seek` ({ time }), `usa:scratch` ({ rate }), `usa:end`.
 * Properties: `playing`, `currentTime` (read). Methods: `start()`, `stop()`, `seek(seconds)`.
 */
export interface UsaTurntableElement extends UsaElement {
  readonly playing: boolean;
  readonly currentTime: number;
  start(): void;
  stop(): void;
  seek(seconds: number): void;
}

export function defineTurntable(tag = 'usa-turntable'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Turntable extends Base {
    static get observedAttributes(): string[] {
      return ['src', 'track', 'artist', 'cover', 'rpm', 'duration', 'label', 'start-label', 'stop-label', 'speed-label', 'arm-label'];
    }
    private _api: { on: () => boolean; time: () => number; start: () => void; stop: () => void; seek: (t: number) => void } | null = null;
    get playing(): boolean {
      return this._api?.on() ?? false;
    }
    get currentTime(): number {
      return this._api?.time() ?? 0;
    }
    start(): void {
      this._api?.start();
    }
    stop(): void {
      this._api?.stop();
    }
    seek(seconds: number): void {
      this._api?.seek(Number(seconds));
    }
    mount(): void {
      const src = safeMediaUrl(this.str('src'));
      const cover = safeMediaUrl(this.str('cover'));
      const title = this.str('track', 'Untitled');
      const artist = this.str('artist');
      const startWord = this.str('start-label', 'Start');
      const stopWord = this.str('stop-label', 'Stop');
      let rpm = this.num('rpm', 33) >= 40 ? 45 : 33.333;

      const root = make('div', 'usa-sp usa-deck');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Record player'));
      const plinth = make('div', 'usa-deck-plinth');
      const platter = make('div', 'usa-deck-platter');
      const record = make('div', 'usa-deck-record');
      record.setAttribute('aria-hidden', 'true');
      const labelDisc = make('div', 'usa-deck-label');
      if (cover) {
        const img = make('img', 'usa-deck-cover') as HTMLImageElement;
        img.alt = '';
        img.decoding = 'async';
        img.src = cover;
        labelDisc.append(img);
      } else labelDisc.append(make('span', 'usa-deck-label-text', title));
      record.append(make('span', 'usa-deck-grooves'), make('span', 'usa-deck-shine'), labelDisc);
      platter.append(record);
      const arm = make('div', 'usa-deck-arm');
      arm.tabIndex = 0;
      arm.setAttribute('role', 'slider');
      arm.setAttribute('aria-label', this.str('arm-label', 'Tone arm: position in the side'));
      arm.append(make('span', 'usa-deck-arm-rod'), make('span', 'usa-deck-arm-head'));
      const pivot = make('span', 'usa-deck-pivot');
      pivot.setAttribute('aria-hidden', 'true');
      plinth.append(platter, pivot, arm);
      const bar = make('div', 'usa-deck-bar');
      const power = make('button', 'usa-deck-btn usa-deck-power') as HTMLButtonElement;
      power.type = 'button';
      const speeds = make('div', 'usa-deck-speeds');
      speeds.setAttribute('role', 'radiogroup');
      speeds.setAttribute('aria-label', this.str('speed-label', 'Speed'));
      const speedBtns = [33, 45].map((s) => {
        const b = make('button', 'usa-deck-btn usa-deck-speed', String(s)) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.rpm = String(s);
        b.setAttribute('aria-label', `${s} RPM`);
        speeds.append(b);
        return b;
      });
      const info = make('p', 'usa-deck-info');
      const name = make('span', 'usa-deck-title', title);
      const by = make('span', 'usa-deck-artist', artist);
      by.hidden = !artist;
      const clock = make('span', 'usa-deck-time usa-sp-mono');
      info.append(name, by, clock);
      bar.append(power, speeds, info);
      root.append(plinth, bar);
      this.append(root);

      const audio = src ? (document.createElement('audio') as HTMLAudioElement) : null;
      if (audio) {
        audio.preload = 'metadata';
        audio.src = src;
        (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = false;
      }

      // ----- state
      let duration = Math.max(1, this.num('duration', 180));
      let time = 0;
      let motor = false;
      let speed = 0; // platter °/s
      let angle = 0; // platter turn
      let needle = false; // needle on the record
      let scratching: { id: number; a0: number; t0: number; last: number; lastT: number; rate: number; on: boolean } | null = null;
      let armDrag: number | null = null;
      let ended = false;

      const nominal = () => platterSpeed(rpm);
      const paint = () => {
        record.style.transform = `rotate(${(this.reduced ? 0 : angle % 360).toFixed(2)}deg)`;
        const p = Math.min(1, time / duration);
        arm.setAttribute('aria-valuemin', '0');
        arm.setAttribute('aria-valuemax', String(Math.round(duration)));
        arm.setAttribute('aria-valuenow', String(Math.round(time)));
        arm.setAttribute('aria-valuetext', needle || motor ? `${clipTime(time, false)} of ${clipTime(duration, false)}` : `Resting, ${clipTime(time, false)} of ${clipTime(duration, false)}`);
        clock.textContent = `${clipTime(time, false)} / ${clipTime(duration, false)}`;
        root.style.setProperty('--progress', p.toFixed(4));
        power.textContent = motor ? stopWord : startWord;
        power.setAttribute('aria-pressed', String(motor));
        root.toggleAttribute('data-on', motor);
        speedBtns.forEach((b) => {
          const on = Number(b.dataset.rpm) === Math.round(rpm);
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
        });
      };
      const armSpring = createSpring({
        value: ARM_REST,
        spring: { stiffness: 90, damping: 16 },
        onUpdate: (v) => (arm.style.transform = `rotate(${v.toFixed(2)}deg)`),
        onRest: () => {
          // the needle lands once the arm is over the record
          if (motor && armSpring.target >= ARM_START - 0.5 && armDrag === null) {
            needle = true;
            ensureLoop();
          }
        },
      });
      const moveArm = (deg: number) => {
        if (this.reduced) {
          armSpring.jump(deg);
          arm.style.transform = `rotate(${deg.toFixed(2)}deg)`;
          if (motor && deg >= ARM_START - 0.5) needle = true;
        } else armSpring.set(deg);
      };

      // ----- audio follows the platter
      const syncAudio = () => {
        if (!audio) return;
        const rate = scratching ? scratching.rate : speed / nominal();
        const play = needle && Math.abs(rate) > 0.08 && rate > 0;
        try {
          audio.playbackRate = Math.max(0.0625, Math.min(4, Math.abs(rate)));
        } catch {
          /* out of range on this engine */
        }
        if (play && audio.paused) void audio.play()?.catch?.(() => undefined);
        else if (!play && !audio.paused) audio.pause();
      };

      // ----- the frame loop: platter physics, time, arm tracking; it stops when everything is still
      let stopLoop: (() => void) | null = null;
      let visible = true;
      const step = (_t: number, dtMs: number) => {
        const dt = Math.min(0.1, dtMs / 1000);
        if (!scratching?.on) {
          speed = this.reduced ? (motor ? nominal() : 0) : platterStep(speed, motor ? nominal() : 0, dt);
          angle += speed * dt;
        } else {
          // the hand decides; it eases towards zero when the hand holds still
          const idle = performance.now() - scratching.lastT;
          if (idle > 60) scratching.rate *= Math.exp(-dt / 0.08);
          speed = scratching.rate * nominal();
        }
        if (needle) {
          const rate = scratching?.on ? scratching.rate : speed / nominal();
          if (audio && !audio.paused && !scratching?.on) time = audio.currentTime;
          else time = Math.max(0, Math.min(duration, time + dt * rate));
          if (scratching?.on && audio) {
            try {
              if (Math.abs(audio.currentTime - time) > 0.25) audio.currentTime = time;
            } catch {
              /* not ready */
            }
          }
          if (armSpring.target >= ARM_START - 0.5 && !armSpring.animating && armDrag === null) {
            arm.style.transform = `rotate(${armAngle(time / duration).toFixed(2)}deg)`;
            armSpring.jump(armAngle(time / duration));
          }
          if (time >= duration - 0.05 && !ended) {
            ended = true;
            this.emit('end', {});
            stop();
          }
        }
        syncAudio();
        paint();
        if (!motor && speed === 0 && !scratching && !armSpring.animating) halt();
      };
      const halt = () => {
        stopLoop?.();
        stopLoop = null;
      };
      const ensureLoop = () => {
        if (!stopLoop && visible) stopLoop = onFrame(step, root);
      };

      const start = () => {
        if (motor) return;
        motor = true;
        if (time >= duration - 0.05) time = 0;
        ended = false;
        tick(this, 10);
        moveArm(armAngle(time / duration));
        ensureLoop();
        paint();
        this.emit('play', {});
      };
      const stop = () => {
        if (!motor) return;
        motor = false;
        needle = false;
        audio?.pause();
        moveArm(ARM_REST);
        ensureLoop();
        paint();
        this.emit('pause', {});
      };
      const seek = (t: number) => {
        time = Math.max(0, Math.min(duration, Number.isFinite(t) ? t : 0));
        ended = false;
        if (audio) {
          try {
            audio.currentTime = time;
          } catch {
            /* not ready */
          }
        }
        if (motor) moveArm(armAngle(time / duration));
        paint();
        this.emit('seek', { time: +time.toFixed(2) });
      };
      this._api = { on: () => motor, time: () => time, start, stop, seek };

      if (audio) {
        this.listen(audio, 'loadedmetadata', () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
          paint();
        });
        this.listen(audio, 'ended', () => {
          if (!ended) {
            ended = true;
            this.emit('end', {});
          }
          stop();
        });
      }
      this.listen(power, 'click', () => (motor ? stop() : start()));
      const setRpm = (r: number) => {
        rpm = r >= 40 ? 45 : 33.333;
        tick(this, 6);
        ensureLoop();
        paint();
      };
      this.listen(speeds, 'click', (e: Event) => {
        const b = (e.target as Element).closest?.('.usa-deck-speed') as HTMLElement | null;
        if (b) setRpm(Number(b.dataset.rpm));
      });
      this.listen(speeds, 'keydown', (e: KeyboardEvent) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        setRpm(rpm >= 40 ? 33 : 45);
        speedBtns.find((b) => b.tabIndex === 0)?.focus();
      });

      // ----- tone arm: drag it over the record, or use the keys
      const armDeg = (e: PointerEvent) => {
        const r = pivot.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        // the arm hangs straight down at rest and swings towards the spindle (clockwise in screen terms)
        const a = (Math.atan2(e.clientX - cx, e.clientY - cy) * 180) / Math.PI;
        return Math.max(ARM_REST, Math.min(ARM_END + 4, -a));
      };
      this.listen(arm, 'pointerdown', (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        armDrag = e.pointerId;
        needle = false;
        audio?.pause();
        try {
          arm.setPointerCapture(e.pointerId);
        } catch {
          /* gone */
        }
        root.dataset.drag = 'arm';
        e.preventDefault();
      });
      this.listen(arm, 'pointermove', (e: PointerEvent) => {
        if (armDrag !== e.pointerId) return;
        const d = armDeg(e);
        armSpring.jump(d);
        arm.style.transform = `rotate(${d.toFixed(2)}deg)`;
        const p = armProgress(d);
        if (p >= 0) {
          time = p * duration;
          paint();
        }
      });
      const armUp = (e: PointerEvent) => {
        if (armDrag !== e.pointerId) return;
        armDrag = null;
        delete root.dataset.drag;
        if (arm.hasPointerCapture?.(e.pointerId)) arm.releasePointerCapture(e.pointerId);
        const p = armProgress(armSpring.value);
        if (p < 0) {
          // set back on its rest: the deck stops
          moveArm(ARM_REST);
          if (motor) stop();
          return;
        }
        seek(p * duration);
        if (!motor) start();
        else moveArm(armAngle(p));
      };
      this.listen(arm, 'pointerup', armUp);
      this.listen(arm, 'pointercancel', armUp);
      this.listen(arm, 'lostpointercapture', (e: PointerEvent) => armDrag === e.pointerId && armUp(e));
      this.listen(arm, 'keydown', (e: KeyboardEvent) => {
        const big = e.shiftKey ? 30 : 5;
        const map: Record<string, number> = { ArrowRight: big, ArrowUp: big, ArrowLeft: -big, ArrowDown: -big, PageUp: 30, PageDown: -30 };
        let t: number | null = null;
        if (e.key in map) t = time + map[e.key];
        else if (e.key === 'Home') t = 0;
        else if (e.key === 'End') t = duration - 1;
        if (t === null) return;
        e.preventDefault();
        seek(t);
      });

      // ----- scratching: the hand on the record
      const handAngle = (e: PointerEvent) => {
        const r = record.getBoundingClientRect();
        return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
      };
      this.listen(platter, 'pointerdown', (e: PointerEvent) => {
        if (scratching || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const a = handAngle(e);
        scratching = { id: e.pointerId, a0: a, t0: e.timeStamp, last: a, lastT: performance.now(), rate: speed / nominal(), on: false };
      });
      this.listen(platter, 'pointermove', (e: PointerEvent) => {
        if (!scratching || scratching.id !== e.pointerId) return;
        const a = handAngle(e);
        let d = a - scratching.last;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        if (!scratching.on) {
          if (Math.abs(a - scratching.a0) < 2) return;
          scratching.on = true;
          root.dataset.drag = 'record';
          try {
            platter.setPointerCapture(e.pointerId);
          } catch {
            /* gone */
          }
          ensureLoop();
        }
        e.preventDefault();
        const now = performance.now();
        const dt = Math.max(1, now - scratching.lastT) / 1000;
        angle += d;
        scratching.rate = scratchRate(d / dt, rpm);
        scratching.last = a;
        scratching.lastT = now;
        this.emit('scratch', { rate: scratching.rate });
      });
      const letGo = (e: PointerEvent) => {
        if (!scratching || scratching.id !== e.pointerId) return;
        const was = scratching;
        scratching = null;
        delete root.dataset.drag;
        if (platter.hasPointerCapture?.(e.pointerId)) platter.releasePointerCapture(e.pointerId);
        if (was.on) {
          // the platter keeps the hand's speed and the motor takes it from there
          speed = was.rate * nominal();
          if (audio) {
            try {
              audio.currentTime = time;
            } catch {
              /* not ready */
            }
          }
          ensureLoop();
        }
      };
      this.listen(platter, 'pointerup', letGo);
      this.listen(platter, 'pointercancel', letGo);
      this.listen(platter, 'lostpointercapture', (e: PointerEvent) => scratching?.id === e.pointerId && letGo(e));
      this.listen(window, 'blur', () => {
        scratching = null;
        armDrag = null;
        delete root.dataset.drag;
      });

      // pause drawing off screen; the audio carries on
      this.inView((on) => {
        visible = on;
        if (on && (motor || speed)) ensureLoop();
        else if (!on) halt();
      });
      arm.style.transform = `rotate(${ARM_REST}deg)`;
      paint();
      this.onCleanup(() => {
        halt();
        armSpring.stop();
        if (audio) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load?.();
        }
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
