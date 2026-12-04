import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { fillText, safeMediaUrl } from './spatial-kit-27';
import { parseShots, totalDuration, shotAt, shotStart, timecode, shotMove, type Shot } from './shape-kit-28';
import css from './shape-kit-28.css?raw';

/**
 * A storyboard that plays as an animatic. The panels sit in a strip under a letterboxed viewer; press play and the
 * viewer runs through them for each shot's length, with the slow camera move written for the shot (push in, pull out,
 * pan) and a short dissolve between shots. Under the viewer, a timeline shows each shot as a block as long as the shot
 * and a playhead that can be dragged; the timecode is shown in hours, minutes, seconds and frames.
 *
 * Keyboard: Space plays and pauses; on the timeline, Left / Right step one second (Shift: one frame), Page Up / Down
 * jump to the previous or next shot, Home / End to the start or the end. The panels are buttons that jump to their shot.
 * Playback pauses while the storyboard is off screen or the tab is hidden. With reduced motion there is no camera move
 * and shots cut instead of dissolving.
 *
 * Attributes: `shots` (JSON: `[{ "title": "Harbour, dawn", "duration": 4, "src": "1.jpg", "size": "WS", "move": "in",
 * "note": "Gulls" }]`; `move` is in | out | left | right | none), `fps` (24), `aspect` (picture shape inside the 16:9
 * viewer, e.g. 2.39 for scope; 2.39), `move` (strength of the camera move, 0–0.3; 0.08), `fade` (dissolve in seconds;
 * 0.4), `autoplay`, `loop`, `label`; words: `play-label`, `pause-label`, `timeline-label`, `shot-label`
 * (`Shot {n} of {total}: {title}`), `empty-label`.
 * Events: `usa:shot` ({ index, title, start }) when a new shot comes up, `usa:play`, `usa:pause`, `usa:end`.
 * Properties: `currentTime`, `duration`, `playing` (read). Methods: `play()`, `pause()`, `seek(seconds)`, `go(index)`.
 */
export interface UsaStoryboardElement extends UsaElement {
  readonly currentTime: number;
  readonly duration: number;
  readonly playing: boolean;
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  go(index: number): void;
}

export function defineStoryboard(tag = 'usa-storyboard'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Storyboard extends Base {
    static get observedAttributes(): string[] {
      return ['shots', 'fps', 'aspect', 'move', 'fade', 'autoplay', 'loop', 'label', 'play-label', 'pause-label', 'timeline-label', 'shot-label', 'empty-label'];
    }
    private _api: { t: () => number; d: number; on: () => boolean; play: () => void; pause: () => void; seek: (t: number) => void; go: (i: number) => void } | null = null;
    get currentTime(): number {
      return this._api?.t() ?? 0;
    }
    get duration(): number {
      return this._api?.d ?? 0;
    }
    get playing(): boolean {
      return this._api?.on() ?? false;
    }
    play(): void {
      this._api?.play();
    }
    pause(): void {
      this._api?.pause();
    }
    seek(seconds: number): void {
      this._api?.seek(Number(seconds));
    }
    go(index: number): void {
      this._api?.go(Number(index));
    }
    mount(): void {
      const shots: Shot[] = parseShots(this.str('shots', '[]'), safeMediaUrl);
      const fps = Math.max(1, Math.min(120, Math.round(this.num('fps', 24))));
      const aspect = Math.max(1, Math.min(3, this.num('aspect', 2.39)));
      const amount = Math.max(0, Math.min(0.3, this.num('move', 0.08)));
      const fade = Math.max(0, Math.min(2, this.num('fade', 0.4)));
      const loop = this.flag('loop');
      const T = {
        play: this.str('play-label', 'Play'),
        pause: this.str('pause-label', 'Pause'),
        timeline: this.str('timeline-label', 'Timeline'),
        shot: this.str('shot-label', 'Shot {n} of {total}: {title}'),
        empty: this.str('empty-label', 'No shots yet'),
      };
      const total = totalDuration(shots);

      const root = make('div', 'usa-sk usa-story');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Storyboard'));
      root.style.setProperty('--aspect', String(aspect));
      const viewer = make('div', 'usa-story-viewer');
      const gate = make('div', 'usa-story-gate');
      const layers = [make('div', 'usa-story-layer'), make('div', 'usa-story-layer')];
      layers.forEach((l) => l.setAttribute('aria-hidden', 'true'));
      gate.append(...layers);
      const caption = make('div', 'usa-story-caption');
      const capSize = make('span', 'usa-story-size usa-sk-mono');
      const capTitle = make('span', 'usa-story-title');
      const capNote = make('span', 'usa-story-note');
      caption.append(capSize, capTitle, capNote);
      caption.setAttribute('aria-live', 'polite');
      viewer.append(gate, caption);

      const bar = make('div', 'usa-story-bar');
      const playBtn = make('button', 'usa-story-play');
      playBtn.type = 'button';
      playBtn.setAttribute('aria-label', T.play);
      playBtn.append(make('span', 'usa-story-play-icon'));
      const tc = make('span', 'usa-story-tc usa-sk-mono', timecode(0, fps));
      const scrub = make('div', 'usa-story-scrub');
      scrub.tabIndex = 0;
      scrub.setAttribute('role', 'slider');
      scrub.setAttribute('aria-label', T.timeline);
      scrub.setAttribute('aria-valuemin', '0');
      scrub.setAttribute('aria-valuemax', String(+total.toFixed(2)));
      shots.forEach((s, i) => {
        const seg = make('span', 'usa-story-seg');
        seg.style.flexGrow = String(s.duration);
        seg.dataset.i = String(i);
        seg.setAttribute('aria-hidden', 'true');
        scrub.append(seg);
      });
      const head = make('span', 'usa-story-head');
      head.setAttribute('aria-hidden', 'true');
      scrub.append(head);
      const end = make('span', 'usa-story-tc usa-story-total usa-sk-mono', timecode(total, fps));
      bar.append(playBtn, tc, scrub, end);

      const strip = make('div', 'usa-story-strip');
      const panels = shots.map((s, i) => {
        const b = make('button', 'usa-story-panel');
        b.type = 'button';
        b.dataset.i = String(i);
        b.setAttribute('aria-label', fillText(T.shot, { n: i + 1, total: shots.length, title: s.title }));
        const pic = make('span', 'usa-story-thumb');
        if (s.src) pic.style.backgroundImage = `url("${s.src.replace(/"/g, '%22')}")`;
        pic.setAttribute('aria-hidden', 'true');
        const num = make('span', 'usa-story-num usa-sk-mono', `${String(i + 1).padStart(2, '0')}${s.size ? ` · ${s.size}` : ''}`);
        num.setAttribute('aria-hidden', 'true');
        const len = make('span', 'usa-story-len usa-sk-mono', `${s.duration.toFixed(1)}s`);
        len.setAttribute('aria-hidden', 'true');
        b.append(pic, num, len);
        strip.append(b);
        return b;
      });
      root.append(viewer, bar, strip);
      if (!shots.length) {
        root.setAttribute('data-empty', '');
        capTitle.textContent = T.empty;
        playBtn.disabled = true;
      }
      this.append(root);

      let t = 0;
      let playing = false;
      let current = -1;
      let front = 0;
      let fadeLeft = 0;
      const reduced = () => this.reduced;
      const showShot = (i: number, cut: boolean) => {
        const s = shots[i];
        if (!s) return;
        // the next picture goes on the back layer, which then fades over the front one
        front = cut ? front : 1 - front;
        const layer = layers[front];
        layer.style.backgroundImage = s.src ? `url("${s.src.replace(/"/g, '%22')}")` : '';
        layer.toggleAttribute('data-blank', !s.src);
        layers.forEach((l, j) => l.toggleAttribute('data-front', j === front));
        fadeLeft = cut || reduced() ? 0 : fade;
        layers.forEach((l, j) => (l.style.opacity = j === front ? (fadeLeft ? '0' : '1') : fadeLeft ? '1' : '0'));
        capSize.textContent = s.size;
        capTitle.textContent = `${i + 1}. ${s.title}`;
        capNote.textContent = s.note;
        panels.forEach((p, j) => (j === i ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current')));
        panels[i]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        this.emit('shot', { index: i, title: s.title, start: +shotStart(shots, i).toFixed(3) });
      };
      const paint = (dt = 0) => {
        if (!shots.length) return;
        const at = shotAt(shots, t);
        if (at.index !== current) {
          const jumped = current < 0 || Math.abs(at.index - current) !== 1 || !playing;
          current = at.index;
          showShot(current, jumped);
        }
        if (fadeLeft > 0) {
          fadeLeft = Math.max(0, fadeLeft - dt);
          const k = fade ? 1 - fadeLeft / fade : 1;
          const e = k * k * (3 - 2 * k);
          layers[front].style.opacity = e.toFixed(3);
          layers[1 - front].style.opacity = (1 - e).toFixed(3);
        }
        const s = shots[current];
        const m = shotMove(reduced() ? 'none' : s.move, s.duration ? at.local / s.duration : 0, amount);
        layers[front].style.transform = `translate(${m.x.toFixed(3)}%, ${m.y.toFixed(3)}%) scale(${m.scale.toFixed(4)})`;
        tc.textContent = timecode(t, fps);
        head.style.setProperty('--p', total ? (t / total).toFixed(5) : '0');
        scrub.setAttribute('aria-valuenow', String(+t.toFixed(2)));
        scrub.setAttribute('aria-valuetext', `${timecode(t, fps)}, ${fillText(T.shot, { n: current + 1, total: shots.length, title: s.title })}`);
      };

      let stop: (() => void) | null = null;
      let visible = true;
      const step = (_t: number, dtMs: number) => {
        const dt = Math.min(0.1, dtMs / 1000);
        if (playing) {
          t += dt;
          if (t >= total) {
            if (loop) t = 0;
            else {
              t = total;
              paint(dt);
              pause();
              this.emit('end', { duration: total });
              return;
            }
          }
        }
        paint(dt);
        if (!playing && fadeLeft <= 0) halt();
      };
      const run = () => {
        if (!stop && visible && !document.hidden) stop = onFrame(step, root);
      };
      const halt = () => {
        stop?.();
        stop = null;
      };
      const play = () => {
        if (!shots.length || playing) return;
        if (t >= total) t = 0;
        playing = true;
        root.setAttribute('data-playing', '');
        playBtn.setAttribute('aria-label', T.pause);
        run();
        this.emit('play', { time: +t.toFixed(3) });
      };
      const pause = () => {
        if (!playing) return;
        playing = false;
        root.removeAttribute('data-playing');
        playBtn.setAttribute('aria-label', T.play);
        this.emit('pause', { time: +t.toFixed(3) });
      };
      const seek = (to: number) => {
        if (!Number.isFinite(to)) return;
        t = Math.max(0, Math.min(total, to));
        paint();
        if (fadeLeft > 0) run();
      };

      this.listen(playBtn, 'click', () => (playing ? pause() : play()));
      panels.forEach((p, i) => this.listen(p, 'click', () => seek(shotStart(shots, i) + 1e-6)));
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== ' ' || (e.target as HTMLElement).closest('button')) return;
        e.preventDefault();
        playing ? pause() : play();
      });
      this.listen(scrub, 'keydown', (e: KeyboardEvent) => {
        const step = e.shiftKey ? 1 / fps : 1;
        let to: number | null = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') to = t + step;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') to = t - step;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = total;
        else if (e.key === 'PageDown') to = shotStart(shots, Math.min(shots.length - 1, current + 1)) + 1e-6;
        else if (e.key === 'PageUp') {
          // like an editor: to the start of this shot, or of the one before if already there
          const here = shotStart(shots, current);
          to = (t - here > 0.25 ? here : shotStart(shots, Math.max(0, current - 1))) + 1e-6;
        }
        if (to === null) return;
        e.preventDefault();
        seek(to);
      });
      let scrubId = -1;
      let wasPlaying = false;
      const scrubTo = (e: PointerEvent) => {
        const r = scrub.getBoundingClientRect();
        if (r.width) seek(((e.clientX - r.left) / r.width) * total);
      };
      this.listen(scrub, 'pointerdown', (e: PointerEvent) => {
        if (e.button || !shots.length) return;
        e.preventDefault();
        scrub.focus();
        scrubId = e.pointerId;
        wasPlaying = playing;
        pause();
        root.setAttribute('data-scrubbing', '');
        try {
          scrub.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic */
        }
        scrubTo(e);
      });
      this.listen(scrub, 'pointermove', (e: PointerEvent) => e.pointerId === scrubId && scrubTo(e));
      const scrubEnd = (e: PointerEvent) => {
        if (e.pointerId !== scrubId) return;
        scrubId = -1;
        root.removeAttribute('data-scrubbing');
        if (wasPlaying) play();
      };
      this.listen(scrub, 'pointerup', scrubEnd);
      this.listen(scrub, 'pointercancel', scrubEnd);

      // off screen or in a hidden tab the clock stops; it carries on where it was when the storyboard comes back
      this.inView((v: boolean) => {
        visible = v;
        if (v && playing) run();
        else if (!v) halt();
      });
      this.listen(document, 'visibilitychange', () => (document.hidden ? halt() : playing && run()));

      paint();
      if (this.flag('autoplay') && !this.reduced) play();
      this._api = { t: () => +t.toFixed(4), d: total, on: () => playing, play, pause, seek, go: (i) => Number.isInteger(i) && shots[i] && seek(shotStart(shots, i) + 1e-6) };
      this.onCleanup(() => {
        halt();
        playing = false;
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'shape-kit-28', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
