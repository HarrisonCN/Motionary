import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { lineLoopSvg, loopDelay } from './line-loops-18';
import { formatSeconds, parseStages, stageAt, totalSeconds } from './agent-kit-18';
import { machineTone } from './machine-audio-32';
import css from './agent-desk-18.css?raw';
import lineCss from './line-loop-18.css?raw';

/** Tasks the desk works through when none are given: `Task title` / stages / tool calls. */
const DEMO: { title: string; stages: string; calls: string[] }[] = [
  { title: 'Plan the Kyoto trip', stages: 'Searching:1.4|Reading:1.6|Planning:1.2|Drafting:1.4', calls: ['search("Kyoto ryokan in April")', 'open("ryokan list")', 'map.route(3 days)', 'write("itinerary.md")'] },
  { title: 'Reply to the landlord', stages: 'Reading:1|Drafting:1.6|Checking:0.8', calls: ['mail.read(thread)', 'draft(reply)', 'check(tone)'] },
  { title: 'Fix the flaky test', stages: 'Reading:1.2|Testing:1.8|Coding:1.6|Checking:1', calls: ['grep("flaky")', 'run(tests × 20)', 'edit("wait.ts")', 'run(tests × 20)'] },
];
export type AgentDeskTask = { title: string; stages: string; calls: string[] };

/**
 * A small agents app in three panes that runs by itself: the task list on the left (the one being worked breathes on the
 * shared 5.5 s rhythm), the stages of that task in the middle with their looping line icons and times, and the tool
 * calls on the right, sliding in one by one and turning ok as each stage finishes. When a task finishes it gets a green
 * dot and the next one starts; after the last it starts over. With `sound`, each tool call and each finished task makes
 * a soft tick (only after the page has been pressed once, as browsers ask). Paused off screen; under reduced motion it
 * steps without moving.
 *
 * Attributes: `tasks` (JSON `[{ "title", "stages", "calls": [] }]`; three tasks by default), `speed` (1), `sound`,
 * `paused`. Colours `--usa-agent-desk-ink`, `--usa-agent-desk-accent`, `--usa-agent-desk-ok`, `--usa-agent-desk-bg`.
 * Events: `usa:stage` ({ task, index, name }), `usa:done` ({ task, seconds }).
 */
export interface UsaAgentDeskElement extends UsaElement {}

export function parseDeskTasks(v: unknown): AgentDeskTask[] {
  if (typeof v !== 'string' || !v.trim()) return DEMO;
  try {
    const list = JSON.parse(v);
    const out = (Array.isArray(list) ? list : []).filter((x) => x && typeof x.title === 'string').slice(0, 8).map((x) => ({
      title: String(x.title).slice(0, 60),
      stages: typeof x.stages === 'string' ? x.stages : '',
      calls: Array.isArray(x.calls) ? x.calls.map(String).slice(0, 12) : [],
    }));
    return out.length ? out : DEMO;
  } catch {
    return DEMO;
  }
}

export function defineAgentDesk(tag = 'usa-agent-desk'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class AgentDesk extends Base {
    static get observedAttributes(): string[] {
      return ['tasks', 'speed', 'sound', 'paused'];
    }
    mount(): void {
      const tasks = parseDeskTasks(this.getAttribute('tasks'));
      const speed = Math.max(0.25, Math.min(4, this.num('speed', 1)));
      const sound = this.flag('sound');
      const root = make('div', 'usa-ad');
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', 'Agents');
      const left = make('section', '');
      const mid = make('section', '');
      const right = make('section', '');
      left.append(make('h4', '', 'Tasks'));
      const taskRows = tasks.map((t) => {
        const r = make('div', 'usa-ad-task');
        r.dataset.s = 'wait';
        r.append(make('span', '', t.title));
        left.append(r);
        return r;
      });
      const midHead = make('h4', '', 'Stages');
      const stageBox = make('div', '');
      stageBox.style.cssText = 'display:grid;gap:4px';
      const foot = make('div', 'usa-ad-foot', '');
      mid.append(midHead, stageBox, foot);
      const log = make('div', 'usa-ad-log');
      log.setAttribute('aria-live', 'polite');
      right.append(make('h4', '', 'Tool calls'), log);
      root.append(left, mid, right);
      this.append(root);

      let ti = -1;
      let stages = parseStages(tasks[0].stages);
      let rows: { el: HTMLElement; b: HTMLElement }[] = [];
      let shown = -1;
      let t0 = -1;
      let rest = 0;
      const ping = (f: number) => sound && machineTone(f, 0.12, 'sine', 0.06);
      const openTask = (i: number) => {
        ti = i % tasks.length;
        if (ti === 0) taskRows.forEach((r) => (r.dataset.s = 'wait'));
        taskRows[ti].dataset.s = 'run';
        stages = parseStages(tasks[ti].stages);
        stageBox.textContent = '';
        log.textContent = '';
        rows = stages.map((s) => {
          const el = make('div', 'usa-ad-stage');
          el.dataset.s = 'wait';
          const ic = make('span', 'usa-ll');
          ic.toggleAttribute('data-bare', true);
          ic.style.setProperty('--p', '1375ms');
          ic.innerHTML = lineLoopSvg(s.loop);
          const b = make('b', '', '');
          el.append(ic, make('span', '', s.name), b);
          stageBox.append(el);
          return { el, b };
        });
        foot.textContent = `${tasks[ti].title} · ${formatSeconds(totalSeconds(stages))}`;
        shown = -1;
        t0 = -1;
      };
      const step = (t: number) => {
        if (rest) {
          if (t < rest) return;
          rest = 0;
          openTask(ti + 1);
        }
        if (t0 < 0) t0 = t;
        const el = ((t - t0) / 1000) * speed;
        const { index, within } = stageAt(stages, el);
        rows.forEach((r, i) => {
          const s = i < index ? 'done' : i === index ? 'run' : 'wait';
          if (r.el.dataset.s !== s) r.el.dataset.s = s;
          r.b.textContent = i < index ? formatSeconds(stages[i].seconds) : i === index ? formatSeconds(stages[i].seconds * within) : '';
        });
        if (index !== shown) {
          const prev = log.lastElementChild as HTMLElement | null;
          if (prev) prev.toggleAttribute('data-ok', true);
          shown = index;
          if (index < stages.length) {
            const call = tasks[ti].calls[index] ?? `${stages[index].name.toLowerCase()}()`;
            const c = make('div', 'usa-ad-call');
            const fn = call.match(/^[\w.]+/)?.[0] ?? call;
            c.append(make('i', '', fn), document.createTextNode(call.slice(fn.length)));
            log.append(c);
            while (log.children.length > 6) log.firstElementChild?.remove();
            ping(660 + index * 60);
            this.emit('stage', { task: ti, index, name: stages[index].name });
          } else {
            taskRows[ti].dataset.s = 'done';
            ping(988);
            this.emit('done', { task: ti, seconds: totalSeconds(stages) });
            rest = t + 2750 / speed;
          }
        }
      };
      openTask(0);
      let stop: (() => void) | null = null;
      if (!this.flag('paused'))
        this.inView((on) => {
          stop?.();
          stop = on ? onFrame((t: number) => step(this.reduced ? Math.floor(t / 1000) * 1000 : t), root) : null;
        });
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'agent-desk-18', text: lineCss + css });
  defineMoName(tag, ctor);
  return ctor;
}
