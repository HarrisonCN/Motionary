import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { e as loopDelay, d as lineLoopSvg } from '../chunks/line-loops-18-COCM0JU6.js';
import { p as parseStages, t as totalSeconds, f as formatSeconds, a as stageAt } from '../chunks/agent-kit-18-Cz_aTAWH.js';
import { l as lineCss } from '../chunks/line-loop-18-RWAcLyA1.js';

var css = ":is(usa-agent-run,mo-agent-run){display:block;max-width:380px}.usa-ar{--ar-ink:var(--usa-agent-run-ink,#f5f2ee);--ar-dim:color-mix(in srgb,var(--ar-ink) 42%,transparent);--ar-accent:var(--usa-agent-run-accent,#ff7a59);--ar-ok:var(--usa-agent-run-ok,#5bd39a);--usa-line-loop-ink:var(--ar-ink);--usa-line-loop-accent:var(--ar-accent);position:relative;padding:18px 18px 16px;border-radius:24px;color:var(--ar-ink);background:var(--usa-agent-run-bg,linear-gradient(180deg,#19171c,#0f0e11));font:500 13px/1.35 Inter,'SF Pro Text',system-ui,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 24px 60px -32px rgba(0,0,0,.8)}.usa-ar-prompt{display:inline-flex;align-items:center;gap:8px;max-width:100%;margin:0 0 14px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}.usa-ar-prompt span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-ar-prompt::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--ar-accent);flex:none;animation:usa-ar-breath 5500ms infinite cubic-bezier(.45,0,.55,1);animation-delay:var(--bd,0ms)}.usa-ar-list{list-style:none;margin:0;padding:0;display:grid;gap:2px}.usa-ar-step{position:relative;display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:10px;min-height:34px;color:var(--ar-dim);transition:color .4s}.usa-ar-step:not(:last-child)::after{content:'';position:absolute;left:13.5px;top:30px;bottom:-6px;width:1px;background:rgba(255,255,255,.1)}.usa-ar-step::before{content:'';position:absolute;left:13.5px;top:30px;width:1px;height:0;background:linear-gradient(var(--ar-accent),transparent);z-index:1;transition:height .5s}.usa-ar-step[data-s=\"done\"]:not(:last-child)::before{height:calc(100% - 24px)}.usa-ar .usa-ar-ic{position:relative;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.04)}.usa-ar .usa-ar-ic svg{width:22px;height:22px}.usa-ar-step[data-s=\"wait\"] .usa-ar-ic{opacity:.45}.usa-ar-step:not([data-s=\"run\"]) .usa-ar-ic [data-a],.usa-ar-step:not([data-s=\"run\"]) .usa-ar-ic [data-draw]{animation-play-state:paused}.usa-ar-step[data-s=\"run\"]{color:var(--ar-ink)}.usa-ar-step[data-s=\"run\"] .usa-ar-ic{background:color-mix(in srgb,var(--ar-accent) 18%,transparent);box-shadow:0 0 18px -4px color-mix(in srgb,var(--ar-accent) 70%,transparent)}.usa-ar-step[data-s=\"run\"] .usa-ar-name{background:linear-gradient(90deg,var(--ar-dim) 0 35%,var(--ar-ink) 50%,var(--ar-dim) 65% 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-ar-shine 1375ms linear infinite}.usa-ar-step[data-s=\"done\"]{color:color-mix(in srgb,var(--ar-ink) 78%,transparent)}.usa-ar-time{font-variant-numeric:tabular-nums;font-size:12px;display:inline-flex;align-items:center;gap:6px}.usa-ar-check{width:14px;height:14px;border-radius:50%;display:none;place-items:center;background:var(--ar-ok);color:#0b1a12}.usa-ar-check svg{width:9px;height:9px}.usa-ar-step[data-s=\"done\"] .usa-ar-check{display:inline-grid;animation:usa-ar-pop .45s cubic-bezier(.3,1.6,.5,1)}.usa-ar-foot{display:flex;justify-content:flex-end;margin-top:14px;min-height:28px}.usa-ar-done{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-weight:600;font-size:12px;background:color-mix(in srgb,var(--ar-ok) 16%,transparent);color:var(--ar-ok);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ar-ok) 40%,transparent);opacity:0;transform:translateY(6px) scale(.96);transition:opacity .4s,transform .5s cubic-bezier(.3,1.5,.5,1)}.usa-ar[data-done] .usa-ar-done{opacity:1;transform:none}@keyframes usa-ar-shine{from{background-position:100% 0}to{background-position:-50% 0}}@keyframes usa-ar-pop{from{transform:scale(0)}to{transform:scale(1)}}@keyframes usa-ar-breath{0%,100%{opacity:.45;transform:scale(.8)}40%{opacity:1;transform:scale(1.15)}}@media (prefers-reduced-motion:reduce){.usa-ar *,.usa-ar *::before,.usa-ar *::after{animation:none !important;transition:none !important}}";

const CHECK = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.2l2 2 4-4.4"/></svg>';
function defineAgentRun(tag = 'usa-agent-run') {
    const ctor = defineElement(tag, (Base) => class AgentRun extends Base {
        constructor() {
            super(...arguments);
            this._start = null;
            this._reset = null;
        }
        static get observedAttributes() {
            return ['prompt', 'stages', 'autoplay', 'loop', 'speed', 'done-label'];
        }
        start() {
            this._start?.();
        }
        reset() {
            this._reset?.();
        }
        mount() {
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
            let stop = null;
            let wait;
            const paint = (elapsed) => {
                const { index, within } = stageAt(stages, elapsed);
                rows.forEach((r, i) => {
                    const s = i < index ? 'done' : i === index ? 'run' : 'wait';
                    if (r.li.dataset.s !== s)
                        r.li.dataset.s = s;
                    r.t.textContent = i < index ? formatSeconds(stages[i].seconds) : i === index ? formatSeconds(stages[i].seconds * within) : '';
                });
                if (index !== shown) {
                    shown = index;
                    if (index < stages.length) {
                        live.textContent = stages[index].name;
                        this.emit('stage', { index, name: stages[index].name });
                    }
                    else {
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
                        if (end)
                            return this.flag('loop') ? (wait = setTimeout(start, 2750)) : undefined;
                        wait = setTimeout(next, (stages[i].seconds * 1000) / speed);
                        i++;
                    };
                    return next();
                }
                stop = onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    if (paint(((t - t0) / 1000) * speed)) {
                        stop?.();
                        stop = null;
                        if (this.flag('loop'))
                            wait = setTimeout(start, 2750);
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

export { defineAgentRun };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/agent-run.js.map