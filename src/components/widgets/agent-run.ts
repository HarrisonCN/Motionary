import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { lineLoopSvg, loopDelay } from './line-loops-18';
import { formatSeconds, parseStages, stageAt, totalSeconds } from './agent-kit-18';
import css from './agent-run-18.css?raw';
import lineCss from './line-loop-18.css?raw';

const CHECK = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.2l2 2 4-4.4"/></svg>';

/**
 * An AI agent's run as a short timeline: the prompt in a chip at the top, then each stage on its own row with a looping
 * line icon, its name and a running time. The active stage's icon moves and glows and its name has a light running
 * across it; finished stages get a green check and their time, and a line fills down between them. When the last one
 * finishes a Done pill with the total (Done · 7.8s) springs in. Plays when it scrolls into view (`autoplay`), or call
 * `start()`. Under reduced motion it jumps straight to each stage with no motion.
 *
 * Attributes: `prompt`, `stages` (`Name:seconds[:loop]` joined by `|`; seven stages by default, 7.8 s), `autoplay`,
 * `loop` (start again 2.75 s after Done), `speed` (1), `done-label` (Done).
 * Colours `--usa-agent-run-ink`, `--usa-agent-run-accent`, `--usa-agent-run-ok`, `--usa-agent-run-bg`.
 * Events: `usa:stage` ({ index, name }) as each stage starts, `usa:done` ({ seconds }) at the end.
 * Methods: `start()` (plays from the top), `reset()`.
 */
export interface UsaAgentRunElement extends UsaElement {
  start(): void;
  reset(): void;
}

export function defineAgentRun(tag = 'usa-agent-run'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class AgentRun extends Base {
    static get observedAttributes(): string[] {
      return ['prompt', 'stages', 'autoplay', 'loop', 'speed', 'done-label'];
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
      const stages = parseStages(this.getAttribute('stages'));
      const total = totalSeconds(stages);
      const speed = Math.max(0.25, Math.min(4, this.num('speed', 1)));
      const root = make('div', 'usa-ar');
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('prompt', 'Agent run'));
      const prompt = make('div', 'usa-ar-prompt');
      prompt.append(make('span', '', this.str('prompt', 'Plan a three-day trip to Kyoto')));
      const list = make('ol', 'usa-ar-list');
      const rows = stages.map((s) => {
        const li = make('li', 'usa-ar-step');
        li.dataset.s = 'wait';
        const ic = make('span', 'usa-ar-ic usa-ll');
        ic.style.setProperty('--p', '1375ms');
        ic.style.setProperty('--ll-size', '28px');
        ic.toggleAttribute('data-bare', true);
        ic.innerHTML = lineLoopSvg(s.loop);
        const name = make('span', 'usa-ar-name', s.name);
        const time = make('span', 'usa-ar-time');
        const t = make('span', '', '');
        const ok = make('span', 'usa-ar-check');
        ok.innerHTML = CHECK;
        time.append(t, ok);
        li.append(ic, name, time);
        list.append(li);
        return { li, t };
      });
      const foot = make('div', 'usa-ar-foot');
      const done = make('span', 'usa-ar-done', `${this.str('done-label', 'Done')} · ${formatSeconds(total)}`);
      foot.append(done);
      const live = make('span', '');
      live.setAttribute('aria-live', 'polite');
      live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
      root.append(prompt, list, foot, live);
      this.append(root);

      let t0 = -1;
      let shown = -2;
      let stop: (() => void) | null = null;
      let wait: ReturnType<typeof setTimeout> | undefined;
      const paint = (elapsed: number) => {
        const { index, within } = stageAt(stages, elapsed);
        rows.forEach((r, i) => {
          const s = i < index ? 'done' : i === index ? 'run' : 'wait';
          if (r.li.dataset.s !== s) r.li.dataset.s = s;
          r.t.textContent = i < index ? formatSeconds(stages[i].seconds) : i === index ? formatSeconds(stages[i].seconds * within) : '';
        });
        if (index !== shown) {
          shown = index;
          if (index < stages.length) {
            live.textContent = stages[index].name;
            this.emit('stage', { index, name: stages[index].name });
          } else {
            root.toggleAttribute('data-done', true);
            live.textContent = done.textContent ?? '';
            this.emit('done', { seconds: total });
          }
        }
        return index >= stages.length;
      };
      const reset = () => {
        stop?.();
        stop = null;
        clearTimeout(wait);
        t0 = -1;
        shown = -2;
        root.removeAttribute('data-done');
        rows.forEach((r) => {
          r.li.dataset.s = 'wait';
          r.t.textContent = '';
        });
      };
      const start = () => {
        reset();
        if (this.reduced) {
          // step through without motion, one stage per real stage time
          let i = 0;
          const next = () => {
            const at = stages.slice(0, i).reduce((s, x) => s + x.seconds, 0);
            const end = paint(at + 0.0001);
            if (end) return this.flag('loop') ? (wait = setTimeout(start, 2750)) : undefined;
            wait = setTimeout(next, (stages[i].seconds * 1000) / speed);
            i++;
          };
          return next();
        }
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          if (paint(((t - t0) / 1000) * speed)) {
            stop?.();
            stop = null;
            if (this.flag('loop')) wait = setTimeout(start, 2750);
          }
        }, root);
      };
      this._start = start;
      this._reset = reset;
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
        reset();
        this._start = this._reset = null;
        root.remove();
      });
    }
  }, { id: 'agent-run-18', text: lineCss + css });
  defineMoName(tag, ctor);
  return ctor;
}
