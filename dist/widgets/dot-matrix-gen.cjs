'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var agentKit18 = require('../chunks/agent-kit-18-Dt3bE7lY.cjs');

var css = ":is(usa-dot-matrix-gen,mo-dot-matrix-gen){display:inline-block;vertical-align:middle}.usa-dm{--dm-ink:var(--usa-dot-matrix-gen-ink,#f6f3ef);--dm-led:var(--usa-dot-matrix-gen-led,#ff6b3d);--dm-dot:4px;display:inline-flex;align-items:center;gap:12px;padding:8px 16px 8px 8px;border-radius:999px;color:var(--dm-ink);background:var(--usa-dot-matrix-gen-bg,#0f0e10);font:500 13px/1 Inter,'SF Pro Text',system-ui,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 16px 40px -24px rgba(0,0,0,.8);cursor:pointer;border:0}.usa-dm:focus-visible{outline:2px solid var(--dm-led);outline-offset:3px}.usa-dm-grid{display:grid;grid-template-columns:repeat(8,var(--dm-dot));gap:1.5px;padding:6px;border-radius:50%;background:radial-gradient(circle,#1d1a1b,#0a090a);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}.usa-dm-grid i{width:var(--dm-dot);height:var(--dm-dot);border-radius:50%;background:var(--dm-led);opacity:calc(.08 + var(--v,0) * .92);box-shadow:0 0 calc(var(--v,0) * 5px) var(--dm-led);transition:opacity .12s}.usa-dm-grid i:is(:nth-child(1),:nth-child(2),:nth-child(7),:nth-child(8),:nth-child(9),:nth-child(16),:nth-child(49),:nth-child(56),:nth-child(57),:nth-child(58),:nth-child(63),:nth-child(64)){visibility:hidden}.usa-dm-text{display:grid;gap:4px;text-align:left;min-width:9.5em}.usa-dm-stage{font-weight:600}.usa-dm[data-busy] .usa-dm-stage{background:linear-gradient(90deg,color-mix(in srgb,var(--dm-ink) 45%,transparent) 0 35%,var(--dm-ink) 50%,color-mix(in srgb,var(--dm-ink) 45%,transparent) 65% 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-dm-shine 1375ms linear infinite}.usa-dm-meta{font-size:11px;opacity:.55;font-variant-numeric:tabular-nums}.usa-dm-bar{height:2px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden}.usa-dm-bar b{display:block;height:100%;width:calc(var(--p,0) * 100%);background:var(--dm-led);box-shadow:0 0 8px var(--dm-led)}@keyframes usa-dm-shine{from{background-position:100% 0}to{background-position:-50% 0}}@media (prefers-reduced-motion:reduce){.usa-dm-stage{animation:none !important}.usa-dm-grid i{transition:none}}";

function defineDotMatrixGen(tag = 'usa-dot-matrix-gen') {
    const ctor = base.defineElement(tag, (Base) => class DotMatrixGen extends Base {
        constructor() {
            super(...arguments);
            this._go = null;
        }
        static get observedAttributes() {
            return ['scene', 'stages', 'duration', 'autoplay', 'loop', 'done-label', 'idle-label', 'dot'];
        }
        generate() {
            this._go?.();
        }
        mount() {
            const raw = agentKit18.parseStages(this.getAttribute('stages'), agentKit18.GEN_STAGES);
            const want = this.num('duration', 12);
            const k = Number.isFinite(want) && want > 0 ? Math.min(120, Math.max(1, want)) / agentKit18.totalSeconds(raw) : 1;
            const stages = raw.map((s) => ({ ...s, seconds: s.seconds * k }));
            const total = agentKit18.totalSeconds(stages);
            const sceneName = String(this.getAttribute('scene') || 'heart').toLowerCase();
            const scene = agentKit18.matrixScene(sceneName);
            const root = moments.make('button', 'usa-dm');
            root.type = 'button';
            root.style.setProperty('--dm-dot', `${Math.max(2, Math.min(10, this.num('dot', 4)))}px`);
            const grid = moments.make('span', 'usa-dm-grid');
            grid.setAttribute('aria-hidden', 'true');
            const leds = Array.from({ length: 64 }, () => grid.appendChild(document.createElement('i')));
            const text = moments.make('span', 'usa-dm-text');
            const stage = moments.make('span', 'usa-dm-stage', stages[0].name);
            const meta = moments.make('span', 'usa-dm-meta', '0%');
            const bar = moments.make('span', 'usa-dm-bar');
            bar.append(document.createElement('b'));
            text.append(stage, bar, meta);
            root.append(grid, text);
            root.setAttribute('aria-live', 'polite');
            this.append(root);
            const doneWord = this.str('done-label', 'Done');
            const paint = (v) => v.forEach((x, i) => leds[i].style.setProperty('--v', x.toFixed(2)));
            paint(agentKit18.matrixFrame(scene, 0, 0));
            let stop = null;
            let wait;
            let shown = -1;
            const show = (elapsed, frame) => {
                const { index } = agentKit18.stageAt(stages, elapsed);
                const p = Math.min(1, elapsed / total);
                root.style.setProperty('--p', p.toFixed(3));
                if (index !== shown) {
                    shown = index;
                    if (index < stages.length) {
                        stage.textContent = stages[index].name;
                        this.emit('stage', { index, name: stages[index].name });
                    }
                    else {
                        stage.textContent = doneWord;
                        root.removeAttribute('data-busy');
                        this.emit('done', { seconds: Math.round(total * 10) / 10, scene: sceneName });
                    }
                }
                meta.textContent = index < stages.length ? `${Math.floor(p * 100)}% · ${agentKit18.formatSeconds(elapsed)}` : agentKit18.formatSeconds(total);
                paint(agentKit18.matrixFrame(scene, this.reduced ? index / stages.length : p, frame));
                return index >= stages.length;
            };
            const go = () => {
                stop?.();
                clearTimeout(wait);
                shown = -1;
                root.toggleAttribute('data-busy', true);
                let t0 = -1;
                stop = base.onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    const el = (t - t0) / 1000;
                    if (show(el, this.reduced ? agentKit18.stageAt(stages, el).index : Math.floor(el * 12))) {
                        stop?.();
                        stop = null;
                        if (this.flag('loop'))
                            wait = setTimeout(go, 2750);
                    }
                }, root);
            };
            this._go = go;
            this.listen(root, 'click', () => go());
            if (this.flag('autoplay')) {
                let played = false;
                this.inView((on) => {
                    if (on && !played) {
                        played = true;
                        go();
                    }
                });
            }
            else {
                stage.textContent = this.str('idle-label', 'Generate');
            }
            this.onCleanup(() => {
                stop?.();
                clearTimeout(wait);
                this._go = null;
                root.remove();
            });
        }
    }, { id: 'dot-matrix-gen-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDotMatrixGen = defineDotMatrixGen;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/dot-matrix-gen.cjs.map