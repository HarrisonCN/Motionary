import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './ribbon-player-18.css?raw';

/**
 * A glass music player (18.0, after 观默 @guanmo_ai's "Glass Hours", 2026-12-05): a frosted card floating over a slow
 * ribbon of colour that keeps flowing behind it. Title and artist, a scrubber, play / pause and skip. It plays no sound:
 * it is the interface, and it reports what the listener does so you can drive real audio with it. While playing, the
 * time runs and the ribbon flows faster. Under reduced motion the ribbon holds still.
 *
 * Attributes: `track` (Glass Hours), `artist` (Lumen), `duration` (seconds, 214), `time` (seconds, 0), `playing`.
 * Events: `usa:play` ({ time }), `usa:pause` ({ time }), `usa:seek` ({ time }), `usa:skip` ({ direction }) with
 * direction 1 or -1, `usa:ended` ({}) when the time reaches the end.
 * Properties: `playing`, `time`.
 */
export interface UsaRibbonPlayerElement extends UsaElement {
  playing: boolean;
  time: number;
}

export function formatClock(s: number): string {
  const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>';
const SKIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5v11l8-5.5zM13 6.5v11l8-5.5z"/></svg>';

export function defineRibbonPlayer(tag = 'usa-ribbon-player'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RibbonPlayer extends Base {
    static get observedAttributes(): string[] {
      return ['track', 'artist', 'duration', 'time', 'playing'];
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
      const dur = Math.max(1, this.num('duration', 214));
      if (this.hasAttribute('time')) this._time = Math.min(dur, Math.max(0, this.num('time', 0)));
      const root = make('div', 'usa-gp');
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      if (this.reduced) root.toggleAttribute('data-still', true);
      const ribbon = make('div', 'usa-gp-ribbon');
      ribbon.setAttribute('aria-hidden', 'true');
      ribbon.append(make('i', ''), make('i', ''), make('i', ''));
      const card = make('div', 'usa-gp-card');
      card.setAttribute('role', 'group');
      const trackName = this.str('track', 'Glass Hours');
      card.setAttribute('aria-label', `Player: ${trackName}`);
      const art = make('span', 'usa-gp-art');
      art.setAttribute('aria-hidden', 'true');
      const meta = make('div', 'usa-gp-meta');
      meta.append(make('b', '', trackName), make('span', '', this.str('artist', 'Lumen')));
      const scrub = make('input', 'usa-gp-scrub') as HTMLInputElement;
      scrub.type = 'range';
      scrub.min = '0';
      scrub.max = String(dur);
      scrub.step = '1';
      scrub.setAttribute('aria-label', 'Position');
      const times = make('div', 'usa-gp-times');
      const now = make('span', '');
      const left = make('span', '');
      times.append(now, left);
      const ctl = make('div', 'usa-gp-ctl');
      const prev = make('button', 'usa-gp-skip usa-gp-prev') as HTMLButtonElement;
      const play = make('button', 'usa-gp-play') as HTMLButtonElement;
      const next = make('button', 'usa-gp-skip') as HTMLButtonElement;
      for (const b of [prev, play, next]) b.type = 'button';
      prev.innerHTML = SKIP;
      next.innerHTML = SKIP;
      prev.setAttribute('aria-label', 'Previous');
      next.setAttribute('aria-label', 'Next');
      ctl.append(prev, play, next);
      card.append(art, meta, scrub, times, ctl);
      root.append(ribbon, card);
      this.append(root);
      let on = false;
      let stop: (() => void) | null = null;
      const paintTime = () => {
        scrub.value = String(Math.round(this._time));
        scrub.style.setProperty('--k', String(this._time / dur));
        now.textContent = formatClock(this._time);
        left.textContent = `-${formatClock(dur - this._time)}`;
        scrub.setAttribute('aria-valuetext', `${formatClock(this._time)} of ${formatClock(dur)}`);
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
            if (this._time >= dur) {
              setPlay(false, false);
              this.playing = false;
              this.emit('ended', {});
            }
          }, root);
        }
        if (user) {
          this.playing = on;
          this.emit(on ? 'play' : 'pause', { time: Math.round(this._time) });
        }
      };
      const seek = (t: number, user: boolean) => {
        this._time = Math.max(0, Math.min(dur, t));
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
      paintTime();
      paintPlay();
      if (this.playing) setPlay(true, false);
      this.onCleanup(() => {
        stop?.();
        this._ctl = null;
        root.remove();
      });
    }
  }, { id: 'ribbon-player-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
