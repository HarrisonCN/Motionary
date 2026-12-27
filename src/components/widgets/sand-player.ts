import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { clock, parseQueue, sandRings, fitCanvas, ctx2d, sclamp } from './scenes-kit-18';
import css from './scenes-18.css?raw';

/**
 * A glass player over a raked sand garden (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19). Two dark
 * stones sit in sand raked into rings; a pane of glass floats over the garden with the time, play / skip, a volume
 * slider and what comes next. While it plays, a slow swell runs out through the rings around each stone, like a
 * note landing in the sand. It plays no sound itself: it is the interface and reports what the listener does.
 * Under reduced motion the garden holds still.
 *
 * Attributes: `track` (Slow Rake), `artist` (Stillwater), `duration` (seconds, 228), `time` (0), `volume` (0–100, 60),
 * `queue` ("Title|3:42;Other|4:10"), `playing`.
 * Events: `usa:play` / `usa:pause` ({ time }), `usa:seek` ({ time }), `usa:volume` ({ volume }), `usa:skip`
 * ({ direction }), `usa:ended` ({}). Properties: `playing`, `time`.
 */
export interface UsaSandPlayerElement extends UsaElement {
  playing: boolean;
  time: number;
}

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>';
const SKIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5v11l8-5.5zM13 6.5v11l8-5.5z"/></svg>';

export function defineSandPlayer(tag = 'usa-sand-player'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SandPlayer extends Base {
    static get observedAttributes(): string[] {
      return ['track', 'artist', 'duration', 'time', 'volume', 'queue', 'playing'];
    }
    private _time = 0;
    private _ctl: { play: (on: boolean, user: boolean) => void; seek: (t: number, user: boolean) => void } | null = null;
    get playing(): boolean {
      return this.flag('playing');
    }
    set playing(v: boolean) {
      this.toggleAttribute('playing', !!v);
    }
    get time(): number {
      return this._time;
    }
    set time(v: number) {
      if (this._ctl) this._ctl.seek(Number(v) || 0, false);
      else this._time = Math.max(0, Number(v) || 0);
    }
    changed(name: string): void {
      if (this._ctl && name === 'playing') return this._ctl.play(this.playing, false);
      if (this._ctl && name === 'time') return this._ctl.seek(this.num('time', 0), false);
      super.changed(name);
    }
    mount(): void {
      const dur = Math.max(1, this.num('duration', 228));
      if (this.hasAttribute('time')) this._time = sclamp(this.num('time', 0), 0, dur);
      let vol = Math.round(sclamp(this.num('volume', 60), 0, 100));
      const track = this.str('track', 'Slow Rake');
      const queue = parseQueue(this.str('queue', 'Pebble Hours|3:42;Low Tide Bell|4:10;Moss Room|2:55'));
      const root = make('div', 'usa-scene usa-sdp');
      const garden = document.createElement('canvas');
      garden.className = 'usa-sdp-sand';
      garden.setAttribute('aria-hidden', 'true');
      const glass = make('div', 'usa-sdp-glass');
      glass.setAttribute('role', 'group');
      glass.setAttribute('aria-label', `Player: ${track}`);
      // left pane: time, scrubber, controls, volume
      const left = make('div', 'usa-sdp-left');
      const big = make('span', 'usa-sdp-big');
      const scrub = make('input', 'usa-sdp-scrub') as HTMLInputElement;
      scrub.type = 'range';
      scrub.min = '0';
      scrub.max = String(Math.round(dur));
      scrub.step = '1';
      scrub.setAttribute('aria-label', 'Position');
      const times = make('div', 'usa-sdp-times');
      const now = make('span', '');
      const rest = make('span', '');
      times.append(now, rest);
      const ctl = make('div', 'usa-sdp-ctl');
      const prev = make('button', 'usa-sdp-skip usa-sdp-prev') as HTMLButtonElement;
      const play = make('button', 'usa-sdp-play') as HTMLButtonElement;
      const next = make('button', 'usa-sdp-skip') as HTMLButtonElement;
      for (const b of [prev, play, next]) b.type = 'button';
      prev.innerHTML = SKIP;
      next.innerHTML = SKIP;
      prev.setAttribute('aria-label', 'Previous');
      next.setAttribute('aria-label', 'Next');
      ctl.append(prev, play, next);
      const volRow = make('label', 'usa-sdp-vol');
      const volText = make('span', '');
      const volIn = make('input', '') as HTMLInputElement;
      volIn.type = 'range';
      volIn.min = '0';
      volIn.max = '100';
      volIn.setAttribute('aria-label', 'Volume');
      volRow.append(volText, volIn);
      left.append(big, scrub, times, ctl, volRow);
      // right pane: title and the queue
      const right = make('div', 'usa-sdp-right');
      right.append(make('small', 'usa-sdp-k', 'Now playing'), make('b', 'usa-sdp-title', track), make('span', 'usa-sdp-artist', this.str('artist', 'Stillwater')));
      if (queue.length) {
        const list = make('ol', 'usa-sdp-queue');
        list.setAttribute('aria-label', 'Up next');
        for (const q of queue) {
          const li = make('li', '');
          li.append(make('i', ''), make('span', '', q.title), make('time', '', q.length ? clock(q.length) : ''));
          list.append(li);
        }
        right.append(make('small', 'usa-sdp-k', 'Up next'), list);
      }
      glass.append(left, right);
      root.append(garden, glass);
      this.append(root);

      // ---- the garden
      const ctx = ctx2d(garden);
      let W = 0, H = 0, dpr = 0;
      const stones = [{ x: 0.2, y: 0.24, r: 0.07 }, { x: 0.8, y: 0.66, r: 0.12 }];
      let swell = -1;
      const draw = () => {
        const box = root.getBoundingClientRect();
        if (box.width !== W || box.height !== H) {
          W = box.width;
          H = box.height;
          dpr = fitCanvas(garden, W, H);
        }
        if (!ctx || !dpr) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#c9c0b2';
        ctx.fillRect(0, 0, W, H);
        const gap = Math.max(7, Math.min(W, H) * 0.035);
        const inStone = (x: number, y: number) => stones.some((s) => Math.hypot(x - s.x * W, y - s.y * H) < s.r * Math.min(W, H) + gap * 7.5);
        // straight rake lines, broken round each stone's rings
        ctx.lineWidth = 1.6;
        for (let y = gap / 2; y < H; y += gap) {
          let drawing = false;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 6) {
            const yy = y + Math.sin(x / 90 + y / 40) * 1.2;
            if (inStone(x, yy)) {
              drawing = false;
              continue;
            }
            if (!drawing) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
            drawing = true;
          }
          ctx.strokeStyle = 'rgba(255,250,240,.55)';
          ctx.stroke();
          ctx.translate(0, 1.4);
          ctx.strokeStyle = 'rgba(70,58,44,.28)';
          ctx.stroke();
          ctx.translate(0, -1.4);
        }
        for (const s of stones) {
          const cx = s.x * W, cy = s.y * H, R = s.r * Math.min(W, H);
          for (const ring of sandRings(R, 7, gap, swell)) {
            ctx.beginPath();
            ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255,250,240,${0.5 + ring.lift * 0.45})`;
            ctx.lineWidth = 1.6 + ring.lift * 1.4;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy + 1.4, ring.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(70,58,44,${0.26 + ring.lift * 0.12})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
          const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R);
          g.addColorStop(0, '#5a5550');
          g.addColorStop(0.6, '#24211f');
          g.addColorStop(1, '#141210');
          ctx.beginPath();
          ctx.ellipse(cx + R * 0.12, cy + R * 0.2, R * 1.05, R * 0.8, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(40,30,20,.28)';
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(cx, cy, R, R * 0.82, -0.2, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }
      };

      let on = false;
      let stop: (() => void) | null = null;
      const paintTime = () => {
        scrub.value = String(Math.round(this._time));
        scrub.style.setProperty('--k', String(this._time / dur));
        big.textContent = clock(this._time);
        now.textContent = clock(this._time);
        rest.textContent = `-${clock(dur - this._time)}`;
        scrub.setAttribute('aria-valuetext', `${clock(this._time)} of ${clock(dur)}`);
      };
      const paintVol = () => {
        volIn.value = String(vol);
        volIn.style.setProperty('--k', String(vol / 100));
        volText.textContent = `Volume ${vol}%`;
      };
      const paintPlay = () => {
        play.innerHTML = on ? PAUSE : PLAY;
        play.setAttribute('aria-label', on ? 'Pause' : 'Play');
        root.toggleAttribute('data-playing', on);
      };
      const setPlay = (v: boolean, user: boolean) => {
        if (v === on) return;
        on = v;
        paintPlay();
        stop?.();
        stop = null;
        if (on) {
          let last = -1;
          stop = onFrame((t: number) => {
            if (last < 0) last = t;
            this._time = Math.min(dur, this._time + (t - last) / 1000);
            last = t;
            paintTime();
            if (!this.reduced) {
              swell = ((t / 2600) % 1);
              draw();
            }
            if (this._time >= dur) {
              setPlay(false, false);
              this.playing = false;
              this.emit('ended', {});
            }
          }, root);
        } else {
          swell = -1;
          draw();
        }
        if (user) {
          this.playing = on;
          this.emit(on ? 'play' : 'pause', { time: Math.round(this._time) });
        }
      };
      const seek = (t: number, user: boolean) => {
        this._time = sclamp(t, 0, dur);
        paintTime();
        if (user) this.emit('seek', { time: Math.round(this._time) });
      };
      this._ctl = { play: setPlay, seek };
      this.listen(play, 'click', () => setPlay(!on, true));
      this.listen(prev, 'click', () => {
        seek(0, true);
        this.emit('skip', { direction: -1 });
      });
      this.listen(next, 'click', () => this.emit('skip', { direction: 1 }));
      this.listen(scrub, 'input', () => seek(Number(scrub.value), true));
      this.listen(volIn, 'input', () => {
        vol = Math.round(sclamp(Number(volIn.value), 0, 100));
        paintVol();
        this.emit('volume', { volume: vol });
      });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => draw());
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }
      paintTime();
      paintVol();
      paintPlay();
      draw();
      if (this.playing) setPlay(true, false);
      this.onCleanup(() => {
        stop?.();
        this._ctl = null;
        root.remove();
      });
    }
  }, { id: 'scenes-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
