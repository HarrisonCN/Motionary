'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

function defineWindChime(tag = 'usa-wind-chime') {
    const ctor = base.defineElement(tag, (Base) => class WindChime extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['notes', 'wind', 'sound', 'breath', 'label', 'disabled', 'haptics'];
        }
        ring(index) {
            this._api?.ring(index);
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const wind = Math.min(1, Math.max(0, this.num('wind', 0)));
            const notes = quietKit34.parseChimes(this.str('notes', ''));
            const label = this.str('label', 'Wind chime');
            const rnd = quietKit34.quietSeeded(notes.length * 31 + 7);
            const swing = notes.map(() => ({ angle: 0, vel: 0 }));
            const lastRing = notes.map(() => -Infinity);
            let raf = 0;
            let last = 0;
            let visible = true;
            let focus = 0;
            const root = moments.make('div', 'usa-quiet usa-chime');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            root.style.setProperty('--wind', String(wind));
            const stage = moments.make('div', 'usa-chime-stage');
            stage.setAttribute('role', 'toolbar');
            stage.setAttribute('aria-label', label);
            const bar = moments.make('span', 'usa-chime-bar');
            const sail = moments.make('span', 'usa-chime-sail');
            bar.setAttribute('aria-hidden', 'true');
            sail.setAttribute('aria-hidden', 'true');
            stage.append(bar, sail);
            // spread the tubes over the bar, leaving the middle to the sail
            const n = notes.length;
            const xs = notes.map((_, i) => {
                const slot = i < n / 2 ? i : i + 1;
                return 14 + (slot / n) * 72;
            });
            const lo = Math.min(...notes.map((t) => t.freq));
            const tubes = notes.map((t, i) => {
                const b = moments.make('button', 'usa-chime-tube');
                b.type = 'button';
                b.style.left = `${xs[i]}%`;
                // length goes as 1/sqrt(freq) for a free bar
                b.style.setProperty('--len', `${Math.round(150 * Math.sqrt(lo / t.freq))}px`);
                b.setAttribute('aria-label', t.name);
                b.tabIndex = i === 0 ? 0 : -1;
                if (disabled)
                    b.disabled = true;
                b.append(moments.make('span'));
                stage.append(b);
                return b;
            });
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(stage, status);
            this.append(root);
            const breath = quietKit34.linkQuietBreath(this, root, 5000);
            const strike = (i, push, by) => {
                const t = notes[i];
                if (!t)
                    return;
                const now = performance.now();
                if (now - lastRing[i] < 90)
                    return;
                lastRing[i] = now;
                swing[i].vel += push;
                if (sound)
                    machineAudio32.machineBell(t.freq);
                const el = tubes[i];
                el.toggleAttribute('data-ring', true);
                setTimeout(() => el.toggleAttribute('data-ring', false), 260);
                if (by !== 'wind')
                    microKit16.tick(this, 4);
                if (by === 'key')
                    status.textContent = t.name;
                this.emit('ring', { note: t.name, index: i, by });
                loop();
            };
            const frame = (time) => {
                raf = 0;
                const dt = last ? Math.min(50, time - last) : 16;
                last = time;
                const s = wind ? breath.sample() : { value: 0, depth: 0 };
                let moving = false;
                swing.forEach((st, i) => {
                    // a breeze that rises and falls on the breath, with a little gust in it
                    const push = wind * s.depth * ((s.value - 0.35) * 26 + (rnd() - 0.5) * 30);
                    const next = quietKit34.chimeStep(st, dt, push);
                    st.angle = next.angle;
                    st.vel = next.vel;
                    tubes[i].style.setProperty('--a', `${st.angle}deg`);
                    if (Math.abs(st.angle) > 0.05 || Math.abs(st.vel) > 0.05)
                        moving = true;
                    // a tube knocked far enough by the wind rings on its own
                    if (wind && Math.abs(st.angle) > 5 - wind * 2 && rnd() < 0.02 * wind)
                        strike(i, 0, 'wind');
                });
                if (moving || wind)
                    loop();
            };
            const loop = () => {
                if (raf || !visible || this.reduced)
                    return;
                raf = base.raf(frame, this);
            };
            this._api = { ring: (i) => strike(Math.round(i), 40, 'key') };
            loop();
            // a sweep rings every tube between two pointer samples, so a fast stroke misses none
            let px = null;
            let pt = 0;
            const xOf = (e) => {
                const r = stage.getBoundingClientRect();
                return ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
            };
            this.listen(stage, 'pointermove', (e) => {
                if (disabled)
                    return;
                const x = xOf(e);
                const t = e.timeStamp || performance.now();
                if (px !== null) {
                    const v = (x - px) / Math.max(8, t - pt);
                    for (const i of quietKit34.crossedTubes(px, x, xs))
                        strike(i, Math.max(-90, Math.min(90, v * 160)), 'pointer');
                }
                px = x;
                pt = t;
            });
            this.listen(stage, 'pointerleave', () => (px = null));
            tubes.forEach((b, i) => this.listen(b, 'click', (e) => {
                focus = i;
                // a keyboard click has no pointer position (detail 0): ring it as a key press
                strike(i, 40, e.detail === 0 ? 'key' : 'pointer');
            }));
            this.listen(stage, 'keydown', (e) => {
                const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                let next = null;
                if (e.key in by)
                    next = (focus + by[e.key] + n) % n;
                else if (e.key === 'Home')
                    next = 0;
                else if (e.key === 'End')
                    next = n - 1;
                if (next === null)
                    return;
                e.preventDefault();
                tubes[focus].tabIndex = -1;
                focus = next;
                tubes[focus].tabIndex = 0;
                tubes[focus].focus();
            });
            this.listen(stage, 'focusin', (e) => {
                const i = tubes.indexOf(e.target);
                if (i < 0)
                    return;
                tubes[focus].tabIndex = -1;
                focus = i;
                tubes[i].tabIndex = 0;
            });
            this.inView((v) => {
                visible = v;
                last = 0;
                if (v)
                    loop();
            });
            this.onCleanup(() => {
                base.caf(raf);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineWindChime = defineWindChime;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/wind-chime.cjs.map