import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { guideAt, linkQuietBreath, parseBreathPattern, type GuidePhase } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

const WORDS: Record<GuidePhase, string> = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', rest: 'Rest', done: 'Done' };
const PRESETS: [string, string][] = [['box', 'Box 4·4·4·4'], ['478', '4·7·8'], ['calm', 'Calm 5.5']];

/**
 * A guided breath. Pick a pattern and press Start: the disc fills while you breathe in, stays full while you hold,
 * empties while you breathe out and waits while you rest, with the seconds counted down in the middle and a ring
 * showing how far through each step you are, for a number of rounds. Each step is announced once, so it also works
 * with the screen off and a screen reader on. While idle the disc follows the page breath on an 18 page (5.5 s, the
 * same as the Calm pattern) and its own slow lap otherwise. The pattern keeps its own seconds. Under reduced motion
 * the disc does not grow; the words and the count still guide you.
 *
 * Attributes: `pattern` (`box`, `478`, `calm`, `sigh` or up to four numbers of seconds: in, hold, out, rest; `box`),
 * `rounds` (1–20, 4), `breath` (`auto`, `page` or `own`), `label` (Breathing guide), `disabled`, `haptics`. Colour
 * `--usa-breath-guide-color`.
 * Events: `usa:phase` ({ phase, round, seconds }), `usa:done` ({ rounds }). Properties: `running`, `pattern` (seconds).
 * Methods: `start()`, `stop()`.
 */
export interface UsaBreathGuideElement extends UsaElement {
  readonly running: boolean;
  readonly pattern: number[];
  start(): void;
  stop(): void;
}

export function defineBreathGuide(tag = 'usa-breath-guide'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BreathGuide extends Base {
    static get observedAttributes(): string[] {
      return ['pattern', 'rounds', 'breath', 'label', 'disabled', 'haptics'];
    }
    private _api: { running: () => boolean; pattern: () => number[]; start: () => void; stop: () => void } | null = null;
    get running(): boolean {
      return this._api?.running() ?? false;
    }
    get pattern(): number[] {
      return this._api?.pattern() ?? parseBreathPattern(this.str('pattern', 'box'));
    }
    start(): void {
      this._api?.start();
    }
    stop(): void {
      this._api?.stop();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const rounds = Math.min(20, Math.max(1, Math.round(this.num('rounds', 4))));
      const label = this.str('label', 'Breathing guide');
      let name = this.str('pattern', 'box').trim().toLowerCase();
      let pattern = parseBreathPattern(name);
      let started: number | null = null;
      let raf = 0;
      let timer = 0;
      let phase: GuidePhase | '' = '';
      let round = 0;

      const root = make('div', 'usa-quiet usa-guide');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      if (disabled) root.toggleAttribute('data-disabled', true);
      const stage = make('div', 'usa-guide-stage');
      const ring = make('span', 'usa-guide-ring');
      const disc = make('span', 'usa-guide-disc');
      ring.setAttribute('aria-hidden', 'true');
      disc.setAttribute('aria-hidden', 'true');
      const face = make('div', 'usa-guide-face');
      const word = make('span', 'usa-guide-word');
      const count = make('span', 'usa-guide-count usa-quiet-mono');
      const roundEl = make('span', 'usa-guide-round');
      face.append(word, count, roundEl);
      stage.append(ring, disc, face);
      const presets = make('div', 'usa-quiet-row');
      presets.setAttribute('role', 'radiogroup');
      presets.setAttribute('aria-label', 'Pattern');
      const radios = PRESETS.map(([key, text]) => {
        const b = make('button', 'usa-quiet-pill', text) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.key = key;
        if (disabled) b.disabled = true;
        presets.append(b);
        return b;
      });
      const go = make('button', 'usa-quiet-pill') as HTMLButtonElement;
      go.type = 'button';
      if (disabled) go.disabled = true;
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'assertive');
      root.append(stage, presets, go, status);
      this.append(root);
      linkQuietBreath(this, root, 5500);

      const running = () => started !== null;
      const secs = () => pattern.map((s) => String(s)).join('·');
      const drawIdle = () => {
        root.toggleAttribute('data-idle', true);
        stage.style.setProperty('--p', '0');
        stage.style.removeProperty('--s');
        word.textContent = 'Ready';
        count.textContent = secs();
        roundEl.textContent = `${rounds} ${rounds === 1 ? 'round' : 'rounds'}`;
        go.textContent = 'Start';
        go.setAttribute('aria-pressed', 'false');
        radios.forEach((b) => {
          const on = b.dataset.key === name;
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on || (!radios.some((r) => r.dataset.key === name) && b === radios[0]) ? 0 : -1;
        });
      };
      const show = (now: number) => {
        const g = guideAt(now - (started ?? now), pattern, rounds);
        root.toggleAttribute('data-idle', false);
        stage.style.setProperty('--p', String(g.progress));
        stage.style.setProperty('--s', this.reduced ? '1' : String(g.size));
        word.textContent = WORDS[g.phase];
        count.textContent = g.phase === 'done' ? '✓' : String(g.left);
        roundEl.textContent = g.phase === 'done' ? `${rounds} ${rounds === 1 ? 'round' : 'rounds'}` : `Round ${g.round} of ${rounds}`;
        if (g.phase !== phase || g.round !== round) {
          phase = g.phase;
          round = g.round;
          if (g.phase === 'done') {
            status.textContent = `Done, ${rounds} ${rounds === 1 ? 'round' : 'rounds'}`;
            this.emit('done', { rounds });
            tick(this, 10);
            finish();
            return;
          }
          status.textContent = `${WORDS[g.phase]}, ${g.left}`;
          this.emit('phase', { phase: g.phase, round: g.round, seconds: g.left });
          tick(this, 4);
        }
      };
      const loop = () => {
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (!running()) return;
          show(performance.now());
          if (running()) loop();
        });
      };
      const finish = () => {
        started = null;
        cancelAnimationFrame(raf);
        clearInterval(timer);
        raf = 0;
        phase = '';
        round = 0;
        go.textContent = 'Again';
        go.setAttribute('aria-pressed', 'false');
      };
      const start = () => {
        if (disabled || running()) return;
        started = performance.now();
        phase = '';
        go.textContent = 'Stop';
        go.setAttribute('aria-pressed', 'true');
        show(started);
        // the count keeps going in a background tab, where frames stop
        timer = window.setInterval(() => running() && show(performance.now()), 250);
        loop();
      };
      const stop = () => {
        if (!running()) return;
        finish();
        status.textContent = 'Stopped';
        drawIdle();
      };
      this._api = { running, pattern: () => pattern.slice(), start, stop };
      drawIdle();

      this.listen(go, 'click', () => (running() ? stop() : start()));
      const pick = (b: HTMLButtonElement) => {
        name = b.dataset.key || 'box';
        pattern = parseBreathPattern(name);
        if (running()) stop();
        drawIdle();
        b.focus();
      };
      radios.forEach((b) => this.listen(b, 'click', () => pick(b)));
      this.listen(presets, 'keydown', (e: KeyboardEvent) => {
        const i = radios.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        const by: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!(e.key in by)) return;
        e.preventDefault();
        pick(radios[(i + by[e.key] + radios.length) % radios.length]);
      });

      this.onCleanup(() => {
        cancelAnimationFrame(raf);
        clearInterval(timer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
