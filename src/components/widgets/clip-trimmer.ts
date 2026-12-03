import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { clipPeaks, clipTime, clipWindow, trimRange } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A clip trimmer like the one in a video or voice-memo editor: a waveform with a selected range, a handle at each
 * end, a playhead and a play button. Drag a handle to trim (the range never gets shorter than `min`), drag the middle
 * of the selection to slide the whole range, tap anywhere on the wave to move the playhead. Zoom in with the buttons,
 * Ctrl + scroll or a pinch for fine cuts; the view follows a handle dragged past its edge. Playback plays the selected
 * range only, through a linked `<video>` or `<audio>` (`for`) or, without one, as a preview of the playhead.
 *
 * The two handles and the playhead are sliders with their times spoken (← → 0.1 s, Shift 1 s, Page Up / Down 5 s,
 * Home / End). Space on the trimmer plays and pauses.
 *
 * Attributes: `duration` (seconds; read from the media when linked; 30), `start`, `end` (seconds), `min` (shortest
 * range; 0.5), `peaks` (waveform heights 0–1, comma-separated; a generated wave otherwise), `for` (id of a media
 * element), `loop`, `label` (Clip), `haptics`. Words, for another language: `start-label` (Start), `end-label` (End),
 * `playhead-label` (Playhead), `play-label` (Play the selection), `pause-label` (Pause), `zoom-in-label` (Zoom in),
 * `zoom-out-label` (Zoom out).
 * Events: `usa:input` ({ start, end }) while trimming, `usa:trim` ({ start, end }) when a trim is let go,
 * `usa:seek` ({ time }), `usa:play`, `usa:pause`.
 * Properties: `start`, `end` (read and write), `duration`, `currentTime` (read). Methods: `play()`, `pause()`,
 * `setRange(start, end)`.
 */
export interface UsaClipTrimmerElement extends UsaElement {
  start: number;
  end: number;
  readonly duration: number;
  readonly currentTime: number;
  play(): void;
  pause(): void;
  setRange(start: number, end: number): void;
}

interface Api {
  range: () => { start: number; end: number };
  set: (s: number, e: number, emit: boolean) => void;
  duration: () => number;
  time: () => number;
  play: () => void;
  pause: () => void;
}

export function defineClipTrimmer(tag = 'usa-clip-trimmer'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ClipTrimmer extends Base {
    static get observedAttributes(): string[] {
      return ['duration', 'start', 'end', 'min', 'peaks', 'for', 'loop', 'label', 'start-label', 'end-label', 'playhead-label', 'play-label', 'pause-label', 'zoom-in-label', 'zoom-out-label'];
    }
    private _api: Api | null = null;
    private _quiet = false;
    get start(): number {
      return this._api?.range().start ?? this.num('start', 0);
    }
    set start(v: number) {
      if (this._api) this._api.set(Number(v), this._api.range().end, false);
      else this.setAttribute('start', String(v));
    }
    get end(): number {
      return this._api?.range().end ?? this.num('end', this.num('duration', 30));
    }
    set end(v: number) {
      if (this._api) this._api.set(this._api.range().start, Number(v), false);
      else this.setAttribute('end', String(v));
    }
    get duration(): number {
      return this._api?.duration() ?? this.num('duration', 30);
    }
    get currentTime(): number {
      return this._api?.time() ?? 0;
    }
    play(): void {
      this._api?.play();
    }
    pause(): void {
      this._api?.pause();
    }
    setRange(start: number, end: number): void {
      this._api?.set(Number(start), Number(end), true);
    }
    changed(name: string): void {
      if ((name === 'start' || name === 'end') && this._quiet) return;
      if ((name === 'start' || name === 'end') && this._api) return void this._api.set(this.num('start', 0), this.num('end', this.duration), false);
      super.changed(name);
    }
    mount(): void {
      const min = Math.max(0.05, this.num('min', 0.5));
      const loop = this.flag('loop');
      const label = this.str('label', 'Clip');
      const words = {
        start: this.str('start-label', 'Start'),
        end: this.str('end-label', 'End'),
        playhead: this.str('playhead-label', 'Playhead'),
        play: this.str('play-label', 'Play the selection'),
        pause: this.str('pause-label', 'Pause'),
        zoomIn: this.str('zoom-in-label', 'Zoom in'),
        zoomOut: this.str('zoom-out-label', 'Zoom out'),
      };
      const linked = this.str('for') ? document.getElementById(this.str('for')) : null;
      const media = linked && 'play' in linked && 'currentTime' in linked ? (linked as HTMLMediaElement) : null;

      const root = make('div', 'usa-sp usa-trim');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      const bar = make('div', 'usa-trim-bar');
      const playBtn = make('button', 'usa-trim-play') as HTMLButtonElement;
      playBtn.type = 'button';
      const glyph = make('span', 'usa-trim-glyph');
      glyph.setAttribute('aria-hidden', 'true');
      playBtn.append(glyph);
      const read = make('p', 'usa-trim-read usa-sp-mono');
      const zoomOut = make('button', 'usa-trim-zoom', '−') as HTMLButtonElement;
      const zoomIn = make('button', 'usa-trim-zoom', '+') as HTMLButtonElement;
      zoomOut.type = zoomIn.type = 'button';
      zoomOut.setAttribute('aria-label', words.zoomOut);
      zoomIn.setAttribute('aria-label', words.zoomIn);
      bar.append(playBtn, read, zoomOut, zoomIn);
      const track = make('div', 'usa-trim-track');
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', 'usa-trim-wave');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('preserveAspectRatio', 'none');
      const waveOut = document.createElementNS(SVG, 'path');
      waveOut.setAttribute('class', 'usa-trim-wave-out');
      const waveIn = document.createElementNS(SVG, 'path');
      waveIn.setAttribute('class', 'usa-trim-wave-in');
      const clipRect = document.createElementNS(SVG, 'clipPath');
      const clipId = `usa-trim-${Math.random().toString(36).slice(2, 8)}`;
      clipRect.setAttribute('id', clipId);
      const rect = document.createElementNS(SVG, 'rect');
      rect.setAttribute('y', '0');
      rect.setAttribute('height', '100');
      clipRect.append(rect);
      waveIn.setAttribute('clip-path', `url(#${clipId})`);
      svg.append(clipRect, waveOut, waveIn);
      const sel = make('div', 'usa-trim-sel');
      const hStart = make('div', 'usa-trim-handle');
      const hEnd = make('div', 'usa-trim-handle');
      hStart.dataset.edge = 'start';
      hEnd.dataset.edge = 'end';
      const head = make('div', 'usa-trim-head');
      for (const [el, name] of [[hStart, words.start], [hEnd, words.end], [head, words.playhead]] as const) {
        el.tabIndex = 0;
        el.setAttribute('role', 'slider');
        el.setAttribute('aria-label', name);
      }
      track.append(svg, sel, hStart, hEnd, head);
      root.append(bar, track);
      this.append(root);

      // ----- state
      let duration = Math.max(min, media?.duration && Number.isFinite(media.duration) ? media.duration : this.num('duration', 30));
      let range = trimRange(this.num('start', 0), this.num('end', duration), duration, min);
      let time = range.start;
      let zoom = 1;
      let offset = 0;
      let playing = false;
      let peaks = clipPeaks(this.str('peaks'), 160);

      const win = () => clipWindow(duration, zoom, offset);
      const pct = (t: number) => {
        const w = win();
        return ((t - w.from) / Math.max(1e-6, w.to - w.from)) * 100;
      };
      const drawWave = () => {
        const w = win();
        const n = peaks.length;
        const from = Math.floor((w.from / duration) * n);
        const to = Math.min(n, Math.ceil((w.to / duration) * n));
        const count = Math.max(1, to - from);
        let d = '';
        for (let i = from; i < to; i++) {
          const x = ((i - from) / count) * 100;
          const bw = Math.max(0.2, (100 / count) * 0.62);
          const h = Math.max(2, peaks[i] * 92);
          d += `M${x.toFixed(2)} ${(50 - h / 2).toFixed(2)}h${bw.toFixed(2)}v${h.toFixed(2)}h${(-bw).toFixed(2)}Z`;
        }
        svg.setAttribute('viewBox', '0 0 100 100');
        waveOut.setAttribute('d', d);
        waveIn.setAttribute('d', d);
      };
      const paint = () => {
        const a = pct(range.start);
        const b = pct(range.end);
        sel.style.left = `${a}%`;
        sel.style.width = `${Math.max(0, b - a)}%`;
        hStart.style.left = `${a}%`;
        hEnd.style.left = `${b}%`;
        head.style.left = `${pct(time)}%`;
        rect.setAttribute('x', String(a));
        rect.setAttribute('width', String(Math.max(0, b - a)));
        hStart.hidden = a < -2 || a > 102;
        hEnd.hidden = b < -2 || b > 102;
        head.hidden = pct(time) < 0 || pct(time) > 100;
        read.textContent = `${clipTime(range.start)} – ${clipTime(range.end)} · ${clipTime(range.end - range.start)}`;
        const aria = (el: HTMLElement, v: number, lo: number, hi: number, text: string) => {
          el.setAttribute('aria-valuemin', lo.toFixed(1));
          el.setAttribute('aria-valuemax', hi.toFixed(1));
          el.setAttribute('aria-valuenow', v.toFixed(1));
          el.setAttribute('aria-valuetext', text);
        };
        aria(hStart, range.start, 0, range.end - min, `${clipTime(range.start)}`);
        aria(hEnd, range.end, range.start + min, duration, `${clipTime(range.end)}`);
        aria(head, time, 0, duration, clipTime(time));
        playBtn.setAttribute('aria-label', playing ? words.pause : words.play);
        root.toggleAttribute('data-playing', playing);
      };
      const commit = (emit: boolean) => {
        this._quiet = true;
        try {
          this.setAttribute('start', String(range.start));
          this.setAttribute('end', String(range.end));
        } finally {
          this._quiet = false;
        }
        if (emit) this.emit('trim', { start: range.start, end: range.end });
      };
      const setRange = (s: number, e: number, moving: 'start' | 'end' | 'both', emitInput: boolean) => {
        const next = trimRange(s, e, duration, min, moving);
        if (next.start === range.start && next.end === range.end) return;
        range = next;
        if (time < range.start || time > range.end) time = moving === 'end' ? range.end : range.start;
        paint();
        if (emitInput) this.emit('input', { start: range.start, end: range.end });
      };
      // keep a dragged edge in view when zoomed in
      const follow = (t: number) => {
        if (zoom <= 1) return;
        const w = win();
        const span = w.to - w.from;
        if (t < w.from + span * 0.05 || t > w.to - span * 0.05) {
          offset = Math.max(0, Math.min(1, (t - span / 2) / Math.max(1e-6, duration - span)));
          drawWave();
        }
      };
      const seek = (t: number, emit = true) => {
        time = Math.max(0, Math.min(duration, Number.isFinite(t) ? t : 0));
        if (media) {
          try {
            media.currentTime = time;
          } catch {
            /* not ready */
          }
        }
        paint();
        if (emit) this.emit('seek', { time: +time.toFixed(3) });
      };

      // ----- playback: the linked media, or a preview clock
      let stopLoop: (() => void) | null = null;
      const frame = (_t: number, dt: number) => {
        if (!playing) return;
        time = media ? media.currentTime : time + Math.min(100, dt) / 1000;
        if (time >= range.end) {
          if (loop) {
            seek(range.start, false);
            if (media) void media.play()?.catch?.(() => undefined);
          } else {
            time = range.end;
            pause();
          }
        }
        paint();
      };
      const play = () => {
        if (playing) return;
        if (time < range.start || time >= range.end - 0.02) seek(range.start, false);
        playing = true;
        if (media) {
          const p = media.play();
          p?.catch?.(() => {
            playing = false;
            paint();
          });
        }
        if (!stopLoop) stopLoop = onFrame(frame, root);
        tick(this, 8);
        paint();
        this.emit('play', {});
      };
      const pause = () => {
        if (!playing) return;
        playing = false;
        media?.pause();
        stopLoop?.();
        stopLoop = null;
        paint();
        this.emit('pause', {});
      };

      this._api = {
        range: () => ({ ...range }),
        set: (s, e, emit) => {
          setRange(s, e, 'both', false);
          commit(emit);
        },
        duration: () => duration,
        time: () => time,
        play,
        pause,
      };

      if (media) {
        this.listen(media, 'loadedmetadata', () => {
          if (Number.isFinite(media.duration) && media.duration > 0) {
            const was = duration;
            duration = Math.max(min, media.duration);
            range = trimRange(range.start, range.end >= was - 0.001 ? duration : range.end, duration, min);
            drawWave();
            paint();
          }
        });
        this.listen(media, 'pause', () => playing && pause());
        this.listen(media, 'ended', () => playing && pause());
      }
      this.listen(playBtn, 'click', () => (playing ? pause() : play()));

      // ----- zoom
      const zoomBy = (f: number, at = 0.5) => {
        const w = win();
        const t = w.from + (w.to - w.from) * at;
        zoom = Math.max(1, Math.min(32, zoom * f));
        const span = duration / zoom;
        offset = zoom <= 1 ? 0 : Math.max(0, Math.min(1, (t - span * at) / Math.max(1e-6, duration - span)));
        zoomOut.disabled = zoom <= 1;
        zoomIn.disabled = zoom >= 32;
        drawWave();
        paint();
      };
      this.listen(zoomIn, 'click', () => zoomBy(2));
      this.listen(zoomOut, 'click', () => zoomBy(0.5));
      this.listen(
        track,
        'wheel',
        (e: WheelEvent) => {
          const r = track.getBoundingClientRect();
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            zoomBy(Math.exp(-e.deltaY * 0.004), r.width ? (e.clientX - r.left) / r.width : 0.5);
          } else if (zoom > 1 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            e.preventDefault();
            offset = Math.max(0, Math.min(1, offset + e.deltaX / Math.max(200, r.width) / (zoom - 1)));
            drawWave();
            paint();
          }
        },
        { passive: false },
      );

      // ----- pointer
      const timeAt = (x: number) => {
        const r = track.getBoundingClientRect();
        const w = win();
        return w.from + ((x - r.left) / Math.max(1, r.width)) * (w.to - w.from);
      };
      let drag: { kind: 'start' | 'end' | 'both' | 'head' | 'tap'; id: number; x0: number; t0: number; s0: number; e0: number; on: boolean } | null = null;
      const touches = new Map<number, number>();
      let pinch: { d: number; z: number } | null = null;
      this.listen(track, 'pointerdown', (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.pointerType === 'touch') {
          touches.set(e.pointerId, e.clientX);
          if (touches.size === 2) {
            const [a, b] = [...touches.values()];
            pinch = { d: Math.abs(a - b) || 1, z: zoom };
            drag = null;
            return;
          }
        }
        if (drag) return;
        const t = e.target as HTMLElement;
        const kind = t === hStart ? 'start' : t === hEnd ? 'end' : t === head ? 'head' : t === sel ? 'both' : 'tap';
        drag = { kind, id: e.pointerId, x0: e.clientX, t0: timeAt(e.clientX), s0: range.start, e0: range.end, on: false };
        if (kind !== 'tap' && kind !== 'both') {
          // a handle drags at once: it has no click of its own to lose
          drag.on = true;
          try {
            t.setPointerCapture(e.pointerId);
          } catch {
            /* gone */
          }
          root.dataset.drag = kind;
          e.preventDefault();
        }
      });
      this.listen(track, 'pointermove', (e: PointerEvent) => {
        if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX);
        if (pinch && touches.size >= 2) {
          const [a, b] = [...touches.values()];
          zoomBy((pinch.z * ((Math.abs(a - b) || 1) / pinch.d)) / zoom);
          return;
        }
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.on) {
          if (Math.abs(e.clientX - drag.x0) < 4) return;
          drag.on = true;
          try {
            track.setPointerCapture(e.pointerId);
          } catch {
            /* gone */
          }
          root.dataset.drag = drag.kind;
          if (drag.kind === 'tap') drag.kind = 'head';
        }
        const t = timeAt(e.clientX);
        const d = t - drag.t0;
        if (drag.kind === 'start') {
          setRange(drag.s0 + d, range.end, 'start', true);
          follow(range.start);
        } else if (drag.kind === 'end') {
          setRange(range.start, drag.e0 + d, 'end', true);
          follow(range.end);
        } else if (drag.kind === 'both') {
          const len = drag.e0 - drag.s0;
          const s = Math.max(0, Math.min(duration - len, drag.s0 + d));
          setRange(s, s + len, 'both', true);
        } else seek(t, false);
      });
      const end = (e: PointerEvent) => {
        touches.delete(e.pointerId);
        if (touches.size < 2) pinch = null;
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        delete root.dataset.drag;
        if (!d.on) {
          // a tap on the wave moves the playhead there
          if (e.type === 'pointerup') seek(timeAt(e.clientX));
          return;
        }
        if (d.kind === 'head') this.emit('seek', { time: +time.toFixed(3) });
        else if (range.start !== d.s0 || range.end !== d.e0) {
          tick(this, 6);
          commit(true);
        }
      };
      this.listen(track, 'pointerup', end);
      this.listen(track, 'pointercancel', end);
      this.listen(track, 'lostpointercapture', (e: PointerEvent) => drag?.id === e.pointerId && end(e));

      // ----- keyboard
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        const t = e.target as HTMLElement;
        if (e.key === ' ' && (t === root || t === hStart || t === hEnd || t === head)) {
          e.preventDefault();
          if (playing) pause();
          else play();
          return;
        }
        if (t !== hStart && t !== hEnd && t !== head) return;
        const rtl = getComputedStyle(root).direction === 'rtl';
        const big = e.shiftKey ? 1 : 0.1;
        const step: Record<string, number> = { ArrowRight: rtl ? -big : big, ArrowUp: big, ArrowLeft: rtl ? big : -big, ArrowDown: -big, PageUp: 5, PageDown: -5 };
        let target: number | null = null;
        const cur = t === hStart ? range.start : t === hEnd ? range.end : time;
        if (e.key in step) target = cur + step[e.key];
        else if (e.key === 'Home') target = t === hEnd ? range.start + min : 0;
        else if (e.key === 'End') target = t === hStart ? range.end - min : duration;
        if (target === null) return;
        e.preventDefault();
        if (t === head) return seek(target);
        if (t === hStart) setRange(target, range.end, 'start', true);
        else setRange(range.start, target, 'end', true);
        follow(t === hStart ? range.start : range.end);
        commit(true);
      });
      this.listen(window, 'blur', () => {
        drag = null;
        pinch = null;
        touches.clear();
        delete root.dataset.drag;
      });

      zoomOut.disabled = true;
      drawWave();
      paint();
      this.onCleanup(() => {
        if (playing) media?.pause();
        stopLoop?.();
        root.remove();
        peaks = [];
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
