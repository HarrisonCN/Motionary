import { f as defineElement, b as caf, r as raf } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { Q as css, z as parseBreathPattern, s as linkQuietBreath, j as guideAt } from '../chunks/quiet-kit-34-CA3gywzC.js';

const WORDS = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', rest: 'Rest', done: 'Done' };
const PRESETS = [['box', 'Box 4·4·4·4'], ['478', '4·7·8'], ['calm', 'Calm 5.5']];
function defineBreathGuide(tag = 'usa-breath-guide') {
    const ctor = defineElement(tag, (Base) => class BreathGuide extends Base {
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
            return this._api?.pattern() ?? parseBreathPattern(this.str('pattern', 'box'));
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
            let pattern = parseBreathPattern(name);
            let started = null;
            let raf$1 = 0;
            let timer = 0;
            let phase = '';
            let round = 0;
            const root = make('div', 'usa-quiet usa-guide');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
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
                const b = make('button', 'usa-quiet-pill', text);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.key = key;
                if (disabled)
                    b.disabled = true;
                presets.append(b);
                return b;
            });
            const go = make('button', 'usa-quiet-pill');
            go.type = 'button';
            if (disabled)
                go.disabled = true;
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
            const show = (now) => {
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
                raf$1 = raf(() => {
                    raf$1 = 0;
                    if (!running())
                        return;
                    show(performance.now());
                    if (running())
                        loop();
                }, this);
            };
            const finish = () => {
                started = null;
                caf(raf$1);
                clearInterval(timer);
                raf$1 = 0;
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
                pattern = parseBreathPattern(name);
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
                caf(raf$1);
                clearInterval(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineBreathGuide };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/breath-guide.js.map