'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');
var agentKit18 = require('./agent-kit-18-Dt3bE7lY.cjs');
var machineAudio32 = require('./machine-audio-32-B7YjNI9N.cjs');
var lineLoop18 = require('./line-loop-18-Qq588RNb.cjs');

var css = ":is(usa-agent-desk,mo-agent-desk){display:block}.usa-ad{--ad-ink:var(--usa-agent-desk-ink,#f3f0ec);--ad-dim:color-mix(in srgb,var(--ad-ink) 48%,transparent);--ad-accent:var(--usa-agent-desk-accent,#ff7a59);--ad-ok:var(--usa-agent-desk-ok,#5bd39a);--ad-line:rgba(255,255,255,.07);--usa-line-loop-ink:var(--ad-ink);--usa-line-loop-accent:var(--ad-accent);display:grid;grid-template-columns:minmax(150px,.9fr) minmax(190px,1.1fr) minmax(200px,1.2fr);min-height:320px;border-radius:22px;overflow:hidden;background:var(--usa-agent-desk-bg,#111013);color:var(--ad-ink);font:500 12.5px/1.4 Inter,'SF Pro Text',system-ui,sans-serif;box-shadow:inset 0 0 0 1px var(--ad-line),0 30px 80px -40px rgba(0,0,0,.85)}.usa-ad>section{padding:14px;min-width:0;display:flex;flex-direction:column;gap:8px}.usa-ad>section + section{border-left:1px solid var(--ad-line)}.usa-ad h4{margin:0 0 2px;font:600 11px/1 inherit;letter-spacing:.08em;text-transform:uppercase;color:var(--ad-dim)}.usa-ad-task{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:12px;color:var(--ad-dim);transition:background .4s,color .4s}.usa-ad-task span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-ad-task::before{content:'';flex:none;width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.5}.usa-ad-task[data-s=\"run\"]{background:rgba(255,255,255,.06);color:var(--ad-ink)}.usa-ad-task[data-s=\"run\"]::before{background:var(--ad-accent);opacity:1;box-shadow:0 0 10px var(--ad-accent);animation:usa-ad-breath 5500ms infinite cubic-bezier(.45,0,.55,1);animation-delay:var(--bd,0ms)}.usa-ad-task[data-s=\"done\"]::before{background:var(--ad-ok);opacity:1}.usa-ad-stage{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:8px;color:var(--ad-dim);min-height:26px}.usa-ad-stage .usa-ll{--ll-size:22px}.usa-ad-stage svg{width:20px;height:20px}.usa-ad-stage:not([data-s=\"run\"]) [data-a],.usa-ad-stage:not([data-s=\"run\"]) [data-draw]{animation-play-state:paused}.usa-ad-stage[data-s=\"wait\"] .usa-ll{opacity:.4}.usa-ad-stage[data-s=\"run\"]{color:var(--ad-ink)}.usa-ad-stage[data-s=\"done\"]{color:color-mix(in srgb,var(--ad-ink) 75%,transparent)}.usa-ad-stage b{font-weight:500;font-variant-numeric:tabular-nums;font-size:11px;opacity:.75}.usa-ad-stage[data-s=\"done\"] b::after{content:' ✓';color:var(--ad-ok)}.usa-ad-log{display:flex;flex-direction:column;gap:6px;font:500 11.5px/1.35 'JetBrains Mono','SF Mono',ui-monospace,monospace;overflow:hidden}.usa-ad-call{padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px var(--ad-line);animation:usa-ad-in .45s cubic-bezier(.2,.9,.3,1.2) both;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-ad-call i{font-style:normal;color:var(--ad-accent)}.usa-ad-call[data-ok] i::after{content:' · ok';color:var(--ad-ok)}.usa-ad-foot{margin-top:auto;color:var(--ad-dim);font-size:11px}@keyframes usa-ad-breath{0%,100%{transform:scale(.8);opacity:.6}40%{transform:scale(1.2);opacity:1}}@keyframes usa-ad-in{from{opacity:0;transform:translateY(8px)}}@media (max-width:560px){.usa-ad{grid-template-columns:1fr}.usa-ad>section + section{border-left:0;border-top:1px solid var(--ad-line)}}@media (prefers-reduced-motion:reduce){.usa-ad *,.usa-ad *::before{animation:none !important;transition:none !important}}";

/** Tasks the desk works through when none are given: `Task title` / stages / tool calls. */
const DEMO = [
    { title: 'Plan the Kyoto trip', stages: 'Searching:1.4|Reading:1.6|Planning:1.2|Drafting:1.4', calls: ['search("Kyoto ryokan in April")', 'open("ryokan list")', 'map.route(3 days)', 'write("itinerary.md")'] },
    { title: 'Reply to the landlord', stages: 'Reading:1|Drafting:1.6|Checking:0.8', calls: ['mail.read(thread)', 'draft(reply)', 'check(tone)'] },
    { title: 'Fix the flaky test', stages: 'Reading:1.2|Testing:1.8|Coding:1.6|Checking:1', calls: ['grep("flaky")', 'run(tests × 20)', 'edit("wait.ts")', 'run(tests × 20)'] },
];
function parseDeskTasks(v) {
    if (typeof v !== 'string' || !v.trim())
        return DEMO;
    try {
        const list = JSON.parse(v);
        const out = (Array.isArray(list) ? list : []).filter((x) => x && typeof x.title === 'string').slice(0, 8).map((x) => ({
            title: String(x.title).slice(0, 60),
            stages: typeof x.stages === 'string' ? x.stages : '',
            calls: Array.isArray(x.calls) ? x.calls.map(String).slice(0, 12) : [],
        }));
        return out.length ? out : DEMO;
    }
    catch {
        return DEMO;
    }
}
function defineAgentDesk(tag = 'usa-agent-desk') {
    const ctor = base.defineElement(tag, (Base) => class AgentDesk extends Base {
        static get observedAttributes() {
            return ['tasks', 'speed', 'sound', 'paused'];
        }
        mount() {
            const tasks = parseDeskTasks(this.getAttribute('tasks'));
            const speed = Math.max(0.25, Math.min(4, this.num('speed', 1)));
            const sound = this.flag('sound');
            const root = moments.make('div', 'usa-ad');
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', 'Agents');
            const left = moments.make('section', '');
            const mid = moments.make('section', '');
            const right = moments.make('section', '');
            left.append(moments.make('h4', '', 'Tasks'));
            const taskRows = tasks.map((t) => {
                const r = moments.make('div', 'usa-ad-task');
                r.dataset.s = 'wait';
                r.append(moments.make('span', '', t.title));
                left.append(r);
                return r;
            });
            const midHead = moments.make('h4', '', 'Stages');
            const stageBox = moments.make('div', '');
            stageBox.style.cssText = 'display:grid;gap:4px';
            const foot = moments.make('div', 'usa-ad-foot', '');
            mid.append(midHead, stageBox, foot);
            const log = moments.make('div', 'usa-ad-log');
            log.setAttribute('aria-live', 'polite');
            right.append(moments.make('h4', '', 'Tool calls'), log);
            root.append(left, mid, right);
            this.append(root);
            let ti = -1;
            let stages = agentKit18.parseStages(tasks[0].stages);
            let rows = [];
            let shown = -1;
            let t0 = -1;
            let rest = 0;
            const ping = (f) => sound && machineAudio32.machineTone(f, 0.12, 'sine', 0.06);
            const openTask = (i) => {
                ti = i % tasks.length;
                if (ti === 0)
                    taskRows.forEach((r) => (r.dataset.s = 'wait'));
                taskRows[ti].dataset.s = 'run';
                stages = agentKit18.parseStages(tasks[ti].stages);
                stageBox.textContent = '';
                log.textContent = '';
                rows = stages.map((s) => {
                    const el = moments.make('div', 'usa-ad-stage');
                    el.dataset.s = 'wait';
                    const ic = moments.make('span', 'usa-ll');
                    ic.toggleAttribute('data-bare', true);
                    ic.style.setProperty('--p', '1375ms');
                    ic.innerHTML = lineLoops18.lineLoopSvg(s.loop);
                    const b = moments.make('b', '', '');
                    el.append(ic, moments.make('span', '', s.name), b);
                    stageBox.append(el);
                    return { el, b };
                });
                foot.textContent = `${tasks[ti].title} · ${agentKit18.formatSeconds(agentKit18.totalSeconds(stages))}`;
                shown = -1;
                t0 = -1;
            };
            const step = (t) => {
                if (rest) {
                    if (t < rest)
                        return;
                    rest = 0;
                    openTask(ti + 1);
                }
                if (t0 < 0)
                    t0 = t;
                const el = ((t - t0) / 1000) * speed;
                const { index, within } = agentKit18.stageAt(stages, el);
                rows.forEach((r, i) => {
                    const s = i < index ? 'done' : i === index ? 'run' : 'wait';
                    if (r.el.dataset.s !== s)
                        r.el.dataset.s = s;
                    r.b.textContent = i < index ? agentKit18.formatSeconds(stages[i].seconds) : i === index ? agentKit18.formatSeconds(stages[i].seconds * within) : '';
                });
                if (index !== shown) {
                    const prev = log.lastElementChild;
                    if (prev)
                        prev.toggleAttribute('data-ok', true);
                    shown = index;
                    if (index < stages.length) {
                        const call = tasks[ti].calls[index] ?? `${stages[index].name.toLowerCase()}()`;
                        const c = moments.make('div', 'usa-ad-call');
                        const fn = call.match(/^[\w.]+/)?.[0] ?? call;
                        c.append(moments.make('i', '', fn), document.createTextNode(call.slice(fn.length)));
                        log.append(c);
                        while (log.children.length > 6)
                            log.firstElementChild?.remove();
                        ping(660 + index * 60);
                        this.emit('stage', { task: ti, index, name: stages[index].name });
                    }
                    else {
                        taskRows[ti].dataset.s = 'done';
                        ping(988);
                        this.emit('done', { task: ti, seconds: agentKit18.totalSeconds(stages) });
                        rest = t + 2750 / speed;
                    }
                }
            };
            openTask(0);
            let stop = null;
            if (!this.flag('paused'))
                this.inView((on) => {
                    stop?.();
                    stop = on ? base.onFrame((t) => step(this.reduced ? Math.floor(t / 1000) * 1000 : t), root) : null;
                });
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'agent-desk-18', text: lineLoop18.lineCss + css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineAgentDesk = defineAgentDesk;
exports.parseDeskTasks = parseDeskTasks;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/agent-desk-Du2jo2DK.cjs.map