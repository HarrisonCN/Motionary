'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

let audio = null;
function defineMetronome(tag = 'usa-metronome') {
    const ctor = base.defineElement(tag, (Base) => class Metronome extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['bpm', 'beats', 'min', 'max', 'sound', 'label', 'start-label', 'stop-label', 'disabled', 'haptics'];
        }
        get bpm() {
            return this._api?.bpm() ?? this.num('bpm', 100);
        }
        set bpm(v) {
            this._api?.setBpm(Number(v));
        }
        get running() {
            return this._api?.running() ?? false;
        }
        start() {
            this._api?.start();
        }
        stop() {
            this._api?.stop();
        }
        toggle() {
            if (this.running)
                this.stop();
            else
                this.start();
        }
        mount() {
            const min = Math.max(10, this.num('min', 40));
            const max = Math.max(min + 1, this.num('max', 208));
            const beats = Math.min(12, Math.max(0, Math.round(this.num('beats', 4))));
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const startLabel = this.str('start-label', 'Start');
            const stopLabel = this.str('stop-label', 'Stop');
            let bpm = Math.round(Math.min(max, Math.max(min, this.num('bpm', 100))));
            const root = moments.make('div', 'usa-gadget usa-metro');
            const body = moments.make('div', 'usa-metro-body');
            const face = moments.make('span', 'usa-metro-face');
            const base$1 = moments.make('span', 'usa-metro-base');
            const arm = moments.make('span', 'usa-metro-arm');
            [face, base$1].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            const weight = moments.make('span', 'usa-metro-weight');
            weight.setAttribute('role', 'slider');
            weight.tabIndex = disabled ? -1 : 0;
            weight.setAttribute('aria-label', this.str('label', 'Tempo'));
            weight.setAttribute('aria-valuemin', String(min));
            weight.setAttribute('aria-valuemax', String(max));
            weight.setAttribute('aria-orientation', 'vertical');
            if (disabled)
                weight.setAttribute('aria-disabled', 'true');
            arm.append(weight);
            body.append(face, arm, base$1);
            const bar = moments.make('div', 'usa-metro-bar');
            const btn = moments.make('button', 'usa-gadget-pill', startLabel);
            btn.type = 'button';
            btn.setAttribute('aria-pressed', 'false');
            if (disabled)
                btn.disabled = true;
            const readout = moments.make('span', 'usa-metro-read');
            readout.setAttribute('aria-hidden', 'true');
            const num = moments.make('span', 'usa-metro-bpm');
            const word = moments.make('span', 'usa-metro-name');
            readout.append(num, word);
            const dots = moments.make('span', 'usa-metro-beats');
            dots.setAttribute('aria-hidden', 'true');
            const dotEls = Array.from({ length: beats }, (_, i) => {
                const d = moments.make('i');
                if (i === 0)
                    d.toggleAttribute('data-accent', true);
                return dots.appendChild(d);
            });
            bar.append(btn, readout, dots);
            root.append(body, bar);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            this.append(root);
            const showTempo = () => {
                weight.style.setProperty('--pos', String(gadgetKit26.weightAt(bpm, min, max)));
                weight.setAttribute('aria-valuenow', String(bpm));
                weight.setAttribute('aria-valuetext', `${bpm} BPM, ${gadgetKit26.tempoName(bpm)}`);
                num.textContent = String(bpm);
                word.textContent = gadgetKit26.tempoName(bpm);
            };
            showTempo();
            // beat `n0` fell at `at` (performance.now()); the next ones follow every beatMs(bpm)
            let running = false;
            let count = 0;
            let at = 0;
            let n0 = 0;
            let timer = 0;
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const click = (accent) => {
                if (!sound || !audio)
                    return;
                try {
                    const t = audio.currentTime;
                    const o = audio.createOscillator();
                    const g = audio.createGain();
                    o.frequency.value = accent ? 1560 : 1040;
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.exponentialRampToValueAtTime(0.35, t + 0.002);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
                    o.connect(g);
                    g.connect(audio.destination);
                    o.start(t);
                    o.stop(t + 0.06);
                }
                catch {
                    /* no sound, the lights still count */
                }
            };
            const beat = () => {
                const b = gadgetKit26.beatIn(count, beats);
                dotEls.forEach((d, i) => d.toggleAttribute('data-on', i === b.beat - 1));
                root.toggleAttribute('data-accent', b.accent);
                click(b.accent);
                microKit16.tick(this, b.accent ? 14 : 6);
                this.emit('beat', { beat: b.beat, accent: b.accent, count });
                count++;
            };
            const schedule = () => {
                const due = at + (count - n0) * gadgetKit26.beatMs(bpm);
                timer = window.setTimeout(() => {
                    if (!running)
                        return;
                    beat();
                    schedule();
                }, Math.max(0, due - performance.now()));
            };
            const swing = () => {
                if (this.reduced)
                    return;
                stopLoop();
                loop = base.onFrame(() => {
                    const t = performance.now() - at + n0 * gadgetKit26.beatMs(bpm);
                    arm.style.setProperty('--a', `${gadgetKit26.pendulumAngle(t, bpm)}deg`);
                }, this);
            };
            const start = () => {
                if (disabled || running)
                    return;
                if (sound && !audio) {
                    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
                    try {
                        audio = AC ? new AC() : null;
                    }
                    catch {
                        audio = null;
                    }
                }
                void audio?.resume?.()?.catch?.(() => undefined);
                running = true;
                count = 0;
                n0 = 0;
                at = performance.now();
                btn.textContent = stopLabel;
                btn.setAttribute('aria-pressed', 'true');
                root.toggleAttribute('data-running', true);
                this.emit('start', { bpm });
                beat();
                schedule();
                swing();
            };
            const stop = () => {
                if (!running)
                    return;
                running = false;
                clearTimeout(timer);
                stopLoop();
                arm.style.removeProperty('--a');
                dotEls.forEach((d) => d.removeAttribute('data-on'));
                btn.textContent = startLabel;
                btn.setAttribute('aria-pressed', 'false');
                root.toggleAttribute('data-running', false);
                this.emit('stop', { count });
            };
            const setBpm = (v) => {
                const next = Math.round(Math.min(max, Math.max(min, Number.isFinite(v) ? v : bpm)));
                if (next === bpm)
                    return;
                if (running) {
                    // keep the beat that just fell; the new tempo counts on from it
                    const ms = gadgetKit26.beatMs(bpm);
                    const last = count - 1;
                    at = at + (last - n0) * ms;
                    n0 = last;
                    clearTimeout(timer);
                }
                bpm = next;
                showTempo();
                if (running)
                    schedule();
                this.emit('change', { bpm });
            };
            this._api = { start, stop, setBpm, bpm: () => bpm, running: () => running };
            this.listen(btn, 'click', () => (running ? stop() : start()));
            this.listen(weight, 'keydown', (e) => {
                if (disabled)
                    return;
                // like any slider, Up and Right raise the value (the weight slides down the rod), Page Up and Page Down by 10
                const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
                if (e.key === 'Home')
                    setBpm(min);
                else if (e.key === 'End')
                    setBpm(max);
                else if (e.key in d)
                    setBpm(bpm + d[e.key]);
                else
                    return;
                e.preventDefault();
            });
            // slide the weight along the rod
            let slide = null;
            this.listen(weight, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                slide = { y: e.clientY, pos: gadgetKit26.weightAt(bpm, min, max), h: (arm.getBoundingClientRect().height || 120) * 0.78 };
                weight.setPointerCapture?.(e.pointerId);
                e.preventDefault();
            });
            this.listen(weight, 'pointermove', (e) => {
                if (!slide)
                    return;
                setBpm(gadgetKit26.bpmAt(slide.pos - (e.clientY - slide.y) / slide.h, min, max));
            });
            const letGo = () => (slide = null);
            this.listen(weight, 'pointerup', letGo);
            this.listen(weight, 'pointercancel', letGo);
            this.onCleanup(() => {
                running = false;
                clearTimeout(timer);
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMetronome = defineMetronome;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/metronome.cjs.map