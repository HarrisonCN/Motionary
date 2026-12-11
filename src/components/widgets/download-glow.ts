import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import css from './download-glow-18.css?raw';

/**
 * A dark glass download card (18.0, after 观默 @guanmo_ai, 2026-12-05): the file's name and size, a big counter from 0%
 * and a thin track a comet runs along, a bright head with a fading tail, while the card's rim catches its light. At 100%
 * the comet spends itself in a flash and the button turns to Open. Press Download to start (or call `start()`).
 * Under reduced motion the counter steps up with no comet.
 *
 * Attributes: `file` (Glass Hours.mp4), `size` (248 MB), `duration` (seconds, 4), `autoplay`, `label` (Download),
 * `done-label` (Open), `haptics`.
 * Events: `usa:progress` ({ percent }) every 10 %, `usa:done` ({ file }) at 100 %, `usa:open` ({ file }) when Open is pressed.
 * Methods: `start()`, `reset()`.
 */
export interface UsaDownloadGlowElement extends UsaElement {
  start(): void;
  reset(): void;
}

/** Download pace: quick start, a slower middle, a burst at the end (0…1 → 0…1). */
export function downloadEase(k: number): number {
  const x = Math.max(0, Math.min(1, k));
  // a quick start, a slow middle and a burst at the end: smoothstep bent toward the ends
  const s = x * x * (3 - 2 * x);
  return Math.round((0.55 * x + 0.45 * s + 0.12 * Math.sin(x * Math.PI * 2) * (1 - x)) * 1e4) / 1e4;
}

export function defineDownloadGlow(tag = 'usa-download-glow'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DownloadGlow extends Base {
    static get observedAttributes(): string[] {
      return ['file', 'size', 'duration', 'autoplay', 'label', 'done-label', 'haptics'];
    }
    private _start: (() => void) | null = null;
    private _reset: (() => void) | null = null;
    start(): void {
      this._start?.();
    }
    reset(): void {
      this._reset?.();
    }
    mount(): void {
      const file = this.str('file', 'Glass Hours.mp4');
      const size = this.str('size', '248 MB');
      const label = this.str('label', 'Download');
      const doneLabel = this.str('done-label', 'Open');
      const dur = Math.max(0.5, this.num('duration', 4)) * 1000;
      const root = make('div', 'usa-dg');
      const head = make('div', 'usa-dg-head');
      const ic = make('span', 'usa-dg-ic');
      ic.setAttribute('aria-hidden', 'true');
      const names = make('div', 'usa-dg-names');
      names.append(make('b', '', file), make('span', '', size));
      head.append(ic, names);
      const pct = make('div', 'usa-dg-pct', '0%');
      pct.setAttribute('aria-hidden', 'true');
      const track = make('div', 'usa-dg-track');
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', `Downloading ${file}`);
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      track.append(make('span', 'usa-dg-fill'), make('span', 'usa-dg-comet'));
      const b = make('button', 'usa-dg-btn', label) as HTMLButtonElement;
      b.type = 'button';
      root.append(make('span', 'usa-dg-rim'), head, pct, track, b);
      this.append(root);
      let stop: (() => void) | null = null;
      let state: 'idle' | 'run' | 'done' = 'idle';
      let lastTen = 0;
      const set = (p: number) => {
        const v = Math.round(p * 100);
        root.style.setProperty('--p', p.toFixed(4));
        pct.textContent = `${v}%`;
        track.setAttribute('aria-valuenow', String(v));
        const ten = Math.floor(v / 10);
        if (state === 'run' && ten > lastTen && v < 100) {
          lastTen = ten;
          this.emit('progress', { percent: ten * 10 });
        }
      };
      const finish = () => {
        stop?.();
        stop = null;
        state = 'done';
        set(1);
        root.dataset.state = 'done';
        b.textContent = doneLabel;
        b.disabled = false;
        tick(this, [6, 40, 12]);
        this.emit('done', { file });
      };
      const start = () => {
        if (state === 'run') return;
        stop?.();
        state = 'run';
        lastTen = 0;
        root.dataset.state = 'run';
        b.disabled = true;
        b.textContent = '…';
        set(0);
        let t0 = -1;
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          const k = Math.min(1, (t - t0) / dur);
          if (this.reduced) set(Math.floor(k * 10) / 10);
          else set(downloadEase(k));
          if (k >= 1) finish();
        }, root);
      };
      const reset = () => {
        stop?.();
        stop = null;
        state = 'idle';
        root.dataset.state = 'idle';
        b.disabled = false;
        b.textContent = label;
        set(0);
      };
      this._start = start;
      this._reset = reset;
      reset();
      this.listen(b, 'click', () => {
        if (state === 'done') return void this.emit('open', { file });
        start();
      });
      if (this.flag('autoplay')) {
        let played = false;
        this.inView((on) => {
          if (on && !played) {
            played = true;
            start();
          }
        });
      }
      this.onCleanup(() => {
        stop?.();
        this._start = this._reset = null;
        root.remove();
      });
    }
  }, { id: 'download-glow-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
