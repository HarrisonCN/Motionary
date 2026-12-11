'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-D9QmeUkb.cjs');

const WORDS = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', rest: 'Rest', done: 'Done' };
const PRESETS = [['box', 'Box 4·4·4·4'], ['478', '4·7·8'], ['calm', 'Calm 5.5']];
function defineBreathGuide(tag = 'usa-breath-guide') {
    const ctor = base.defineElement(tag, (Base) => class BreathGuide extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['pattern', 'rounds', 'breath', 'label', 'disabled', 'haptics'];
        }
        get running() {
            return this._api?.running() ?? false;
        }
        get pattern() {
            return this._api?.pattern() ?? quietKit34.parseBreathPattern(this.str('pattern', 'box'));
        }
        start() {
            this._api?.start();
        }
        stop() {
            this._api?.stop();
        }
        mount() {
            const disabled = this.flag('disabled');
            const rounds = Math.min(20, Math.max(1, Math.round(this.num('rounds', 4))));
            const label = this.str('label', 'Breathing guide');
            let name = this.str('pattern', 'box').trim().toLowerCase();
            let pattern = quietKit34.parseBreathPattern(name);
            let started = null;
            let raf = 0;
            let timer = 0;
            let phase = '';
            let round = 0;
            const root = moments.make('div', 'usa-quiet usa-guide');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('div', 'usa-guide-stage');
            const ring = moments.make('span', 'usa-guide-ring');
            const disc = moments.make('span', 'usa-guide-disc');
            ring.setAttribute('aria-hidden', 'true');
            disc.setAttribute('aria-hidden', 'true');
            const face = moments.make('div', 'usa-guide-face');
            const word = moments.make('span', 'usa-guide-word');
            const count = moments.make('span', 'usa-guide-count usa-quiet-mono');
            const roundEl = moments.make('span', 'usa-guide-round');
            face.append(word, count, roundEl);
            stage.append(ring, disc, face);
            const presets = moments.make('div', 'usa-quiet-row');
            presets.setAttribute('role', 'radiogroup');
            presets.setAttribute('aria-label', 'Pattern');
            const radios = PRESETS.map(([key, text]) => {
                const b = moments.make('button', 'usa-quiet-pill', text);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.key = key;
                if (disabled)
                    b.disabled = true;
                presets.append(b);
                return b;
            });
            const go = moments.make('button', 'usa-quiet-pill');
            go.type = 'button';
            if (disabled)
                go.disabled = true;
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'assertive');
            root.append(stage, presets, go, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 5500);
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
            const show = (now) => {
                const g = quietKit34.guideAt(now - (started ?? now), pattern, rounds);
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
                        microKit16.tick(this, 10);
                        finish();
                        return;
                    }
                    status.textContent = `${WORDS[g.phase]}, ${g.left}`;
                    this.emit('phase', { phase: g.phase, round: g.round, seconds: g.left });
                    microKit16.tick(this, 4);
                }
            };
            const loop = () => {
                raf = base.raf(() => {
                    raf = 0;
                    if (!running())
                        return;
                    show(performance.now());
                    if (running())
                        loop();
                }, this);
            };
            const finish = () => {
                started = null;
                base.caf(raf);
                clearInterval(timer);
                raf = 0;
                phase = '';
                round = 0;
                go.textContent = 'Again';
                go.setAttribute('aria-pressed', 'false');
            };
            const start = () => {
                if (disabled || running())
                    return;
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
                if (!running())
                    return;
                finish();
                status.textContent = 'Stopped';
                drawIdle();
            };
            this._api = { running, pattern: () => pattern.slice(), start, stop };
            drawIdle();
            this.listen(go, 'click', () => (running() ? stop() : start()));
            const pick = (b) => {
                name = b.dataset.key || 'box';
                pattern = quietKit34.parseBreathPattern(name);
                if (running())
                    stop();
                drawIdle();
                b.focus();
            };
            radios.forEach((b) => this.listen(b, 'click', () => pick(b)));
            this.listen(presets, 'keydown', (e) => {
                const i = radios.indexOf(e.target);
                if (i < 0)
                    return;
                const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                if (!(e.key in by))
                    return;
                e.preventDefault();
                pick(radios[(i + by[e.key] + radios.length) % radios.length]);
            });
            this.onCleanup(() => {
                base.caf(raf);
                clearInterval(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineBreathGuide = defineBreathGuide;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/breath-guide.cjs.map