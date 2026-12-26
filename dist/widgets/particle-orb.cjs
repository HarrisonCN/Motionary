'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var scenes18 = require('../chunks/scenes-18-D075h4ME.cjs');

const CHIPS = 'Reading your notes|Looking through files|Comparing two drafts|> outline --short|Writing the reply|Listening';
function defineParticleOrb(tag = 'usa-particle-orb') {
    const ctor = base.defineElement(tag, (Base) => class ParticleOrb extends Base {
        constructor() {
            super(...arguments);
            this._go = null;
            this._stage = 'reading';
        }
        static get observedAttributes() {
            return ['stage', 'autoplay', 'period', 'points', 'chips'];
        }
        get stage() {
            return this._stage;
        }
        set stage(v) {
            if (this._go)
                this._go(scenes18.ORB_STAGES.indexOf(scenes18.orbStage(v)), false);
            else
                this.setAttribute('stage', String(v));
        }
        changed(name) {
            if (this._go && name === 'stage')
                return this._go(scenes18.ORB_STAGES.indexOf(scenes18.orbStage(this.str('stage', ''))), false);
            super.changed(name);
        }
        mount() {
            const N = Math.round(scenes18.sclamp(this.num('points', 480), 120, 900));
            const period = Math.max(800, this.num('period', 3200));
            const auto = this.flag('autoplay');
            const chipText = this.str('chips', CHIPS).split('|');
            const root = moments.make('div', 'usa-scene usa-po');
            const stageBox = moments.make('div', 'usa-po-stage');
            const canvas = document.createElement('canvas');
            canvas.className = 'usa-po-field';
            canvas.setAttribute('aria-hidden', 'true');
            stageBox.append(canvas);
            const chips = [];
            scenes18.ORB_STAGES.forEach((s, i) => {
                const t = (chipText[i] || '').trim();
                if (!t)
                    return;
                const c = moments.make('span', `usa-po-chip usa-po-chip-${i}`, t);
                c.dataset.stage = s;
                c.setAttribute('aria-hidden', 'true');
                if (t.startsWith('>'))
                    c.toggleAttribute('data-code', true);
                stageBox.append(c);
                chips.push(c);
            });
            const word = moments.make('p', 'usa-po-word');
            word.setAttribute('aria-live', 'polite');
            const dots = moments.make('div', 'usa-po-dots');
            dots.setAttribute('role', 'group');
            dots.setAttribute('aria-label', 'Stages');
            const dotBtns = scenes18.ORB_STAGES.map((s, i) => {
                const b = moments.make('button', 'usa-po-dot');
                b.type = 'button';
                b.append(moments.make('i', ''), moments.make('span', '', scenes18.ORB_WORDS[s]));
                b.setAttribute('aria-label', `${scenes18.ORB_WORDS[s]} stage`);
                this.listen(b, 'click', () => go(i, true));
                dots.append(b);
                return b;
            });
            root.append(stageBox, word, dots);
            this.append(root);
            // ---- points
            const pos = [];
            const vel = [];
            const targets = (s) => Array.from({ length: N }, (_, i) => scenes18.orbPoint(s, i, N));
            let idx = Math.max(0, scenes18.ORB_STAGES.indexOf(scenes18.orbStage(this.str('stage', 'reading'))));
            let tgt = targets(scenes18.ORB_STAGES[idx]);
            for (let i = 0; i < N; i++) {
                pos.push([...tgt[i]]);
                vel.push([0, 0, 0]);
            }
            const ctx = scenes18.ctx2d(canvas);
            let W = 0, H = 0, dpr = 0;
            let angle = 0;
            const draw = (t) => {
                const b = stageBox.getBoundingClientRect();
                if (b.width !== W || b.height !== H) {
                    W = b.width;
                    H = b.height;
                    dpr = scenes18.fitCanvas(canvas, W, H);
                }
                if (!ctx || !dpr)
                    return;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, W, H);
                const R = Math.min(W, H) * 0.36;
                const cx = W / 2, cy = H / 2;
                const ca = Math.cos(angle), sa = Math.sin(angle);
                const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
                const swell = scenes18.ORB_STAGES[idx] === 'listening' ? 1 + Math.abs(Math.sin(t / 180) * Math.sin(t / 470)) * 0.16 : 1;
                const ink = getComputedStyle(root).getPropertyValue('--usa-orb-ink').trim() || '236,238,242';
                for (let i = 0; i < N; i++) {
                    const [x0, y0, z0] = pos[i];
                    const x1 = x0 * ca + z0 * sa;
                    const z1 = -x0 * sa + z0 * ca;
                    const y2 = y0 * ct - z1 * st;
                    const z2 = y0 * st + z1 * ct;
                    const p = 2.6 / (2.6 + z2);
                    const sx = cx + x1 * R * p * swell;
                    const sy = cy - y2 * R * p * swell;
                    const a = 0.25 + ((z2 + 1) / 2) * 0.7;
                    ctx.fillStyle = `rgba(${ink},${a.toFixed(3)})`;
                    const r = 0.6 + ((z2 + 1) / 2) * 0.9;
                    ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
                }
            };
            const step = (dt) => {
                const c = 7.5, h = dt / 1000;
                for (let i = 0; i < N; i++) {
                    const p = pos[i], v = vel[i], g = tgt[i];
                    for (let a = 0; a < 3; a++) {
                        v[a] += (-22 * (p[a] - g[a]) - c * v[a]) * h;
                        p[a] += v[a] * h;
                    }
                }
                angle += h * 0.35;
            };
            const paintStage = () => {
                const s = scenes18.ORB_STAGES[idx];
                this._stage = s;
                word.textContent = `${scenes18.ORB_WORDS[s]}…`;
                root.dataset.stage = s;
                for (const c of chips)
                    c.toggleAttribute('data-on', c.dataset.stage === s);
                dotBtns.forEach((b, i) => {
                    b.toggleAttribute('data-on', i === idx);
                    b.setAttribute('aria-pressed', String(i === idx));
                });
            };
            let started = 0;
            let manual = false;
            const go = (i, user) => {
                const next = ((Math.round(i) % scenes18.ORB_STAGES.length) + scenes18.ORB_STAGES.length) % scenes18.ORB_STAGES.length;
                if (user)
                    manual = true;
                if (next === idx)
                    return;
                idx = next;
                tgt = targets(scenes18.ORB_STAGES[idx]);
                if (this.reduced)
                    for (let n = 0; n < N; n++)
                        pos[n] = [...tgt[n]];
                paintStage();
                if (this.reduced)
                    draw(0);
                this.emit('stage', { stage: scenes18.ORB_STAGES[idx], index: idx });
            };
            this._go = go;
            let stop = null;
            const run = (on) => {
                stop?.();
                stop = null;
                if (!on || this.reduced)
                    return draw(0);
                let last = -1;
                stop = base.onFrame((t) => {
                    const dt = last < 0 ? 16 : Math.min(48, t - last);
                    last = t;
                    if (!started)
                        started = t - idx * period;
                    if (auto && !manual) {
                        const s = scenes18.stageAfter(t - started, period);
                        if (s !== idx)
                            go(s, false);
                    }
                    step(dt);
                    draw(t);
                }, root);
            };
            this.inView((v) => run(v));
            paintStage();
            draw(0);
            this.onCleanup(() => {
                stop?.();
                this._go = null;
                root.remove();
            });
        }
    }, { id: 'scenes-18', text: scenes18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineParticleOrb = defineParticleOrb;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/particle-orb.cjs.map