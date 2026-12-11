'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');
const hms = (ms) => {
    const s = Math.floor((((ms % DAY) + DAY) % DAY) / 1000);
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
};
function definePendulumClock(tag = 'usa-pendulum-clock') {
    const ctor = base.defineElement(tag, (Base) => class PendulumClock extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['time', 'run', 'wound', 'sound', 'breath', 'label', 'disabled', 'haptics'];
        }
        get time() {
            return this._api?.time() ?? '';
        }
        get wound() {
            return this._api?.wound() ?? Math.min(1, Math.max(0, this.num('wound', 1)));
        }
        get running() {
            return this._api?.running() ?? this.wound > 0;
        }
        wind() {
            this._api?.wind();
        }
        set(time) {
            this._api?.set(time);
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const runMs = Math.min(10080, Math.max(1, this.num('run', 60))) * 60000;
            const label = this.str('label', 'Clock');
            const now = new Date();
            const local = ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000 + now.getMilliseconds();
            let shown = quietKit34.parseClockTime(this.str('time', '')) ?? local; // ms into the day the hands show
            let wound = Math.min(1, Math.max(0, this.num('wound', 1)));
            let last = performance.now();
            let raf = 0;
            let timer = 0;
            let visible = true;
            let strikeTimers = [];
            const root = moments.make('div', 'usa-quiet usa-pclock');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const cs = moments.make('div', 'usa-pclock-case');
            const glow = moments.make('span', 'usa-pclock-room');
            glow.setAttribute('aria-hidden', 'true');
            const face = moments.make('div', 'usa-pclock-face');
            face.setAttribute('role', 'img');
            const svg = quietKit34.qSvg('svg', { viewBox: '0 0 128 128', 'aria-hidden': 'true' });
            for (let i = 0; i < 60; i++) {
                const big = i % 5 === 0;
                const a = (i / 60) * Math.PI * 2;
                const r1 = big ? 50 : 54, r2 = 58;
                svg.append(quietKit34.qSvg('line', { x1: 64 + Math.sin(a) * r1, y1: 64 - Math.cos(a) * r1, x2: 64 + Math.sin(a) * r2, y2: 64 - Math.cos(a) * r2, stroke: '#3a3d44', 'stroke-width': big ? 2.4 : 1 }));
            }
            const hourH = quietKit34.qSvg('line', { class: 'usa-pclock-hand', x1: 64, y1: 70, x2: 64, y2: 34, 'stroke-width': 4 });
            const minH = quietKit34.qSvg('line', { class: 'usa-pclock-hand', x1: 64, y1: 72, x2: 64, y2: 18, 'stroke-width': 2.6 });
            const secH = quietKit34.qSvg('line', { class: 'usa-pclock-hand usa-pclock-sec', x1: 64, y1: 76, x2: 64, y2: 14, 'stroke-width': 1.2 });
            svg.append(hourH, minH, secH, quietKit34.qSvg('circle', { cx: 64, cy: 64, r: 3, fill: '#20242a' }));
            face.append(svg);
            const win = moments.make('div', 'usa-pclock-window');
            win.setAttribute('aria-hidden', 'true');
            const rod = moments.make('span', 'usa-pclock-rod');
            win.append(rod);
            cs.append(glow, face, win);
            const spring = moments.make('div', 'usa-pclock-spring');
            spring.setAttribute('role', 'meter');
            spring.setAttribute('aria-label', 'Spring');
            spring.setAttribute('aria-valuemin', '0');
            spring.setAttribute('aria-valuemax', '100');
            spring.append(moments.make('i'));
            const row = moments.make('div', 'usa-quiet-row');
            const windBtn = moments.make('button', 'usa-quiet-pill', 'Wind');
            windBtn.type = 'button';
            windBtn.setAttribute('aria-label', 'Wind the clock');
            if (disabled)
                windBtn.disabled = true;
            const note = moments.make('span', 'usa-quiet-note');
            row.append(windBtn, note);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(cs, spring, row, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 6000);
            const text = () => hms(shown).map(pad).join(':');
            let spokenMinute = -1;
            const draw = () => {
                const [h, m, s] = hms(shown);
                const a = quietKit34.clockAngles(h, m, s);
                hourH.style.setProperty('--a', `${a.hour}deg`);
                minH.style.setProperty('--a', `${a.minute}deg`);
                secH.style.setProperty('--a', `${a.second}deg`);
                if (m !== spokenMinute) {
                    spokenMinute = m;
                    face.setAttribute('aria-label', `${label}, ${pad(h)}:${pad(m)}${wound > 0 ? '' : ', stopped'}`);
                }
                root.style.setProperty('--k', String(Math.round(wound * 100) / 100));
                spring.setAttribute('aria-valuenow', String(Math.round(wound * 100)));
                note.textContent = wound > 0 ? `Runs ${Math.max(1, Math.round((wound * runMs) / 60000))} min more` : 'Stopped, needs winding';
            };
            const swing = () => {
                // amplitude falls with the spring; the swing is locked to the seconds the hands show
                const amp = wound > 0 && !this.reduced ? 3 + 4 * Math.sqrt(wound) : 0;
                rod.style.setProperty('--swing', `${quietKit34.pendulumAngle(shown % 2000, amp)}deg`);
            };
            const strike = (h, m) => {
                const count = quietKit34.strikeCount(h, m);
                if (!count)
                    return;
                strikeTimers.forEach(clearTimeout);
                strikeTimers = [];
                if (sound)
                    for (let i = 0; i < count; i++)
                        strikeTimers.push(window.setTimeout(() => machineAudio32.machineBell(m === 0 ? 392 : 523.25), i * 1100));
                status.textContent = m === 0 ? `Strikes ${count}` : 'Strikes once for the half hour';
                this.emit('strike', { count, hour: h, minute: m });
            };
            const advance = () => {
                const t = performance.now();
                const dt = Math.min(t - last, 60000);
                last = t;
                if (wound <= 0)
                    return;
                const run = Math.min(dt, wound * runMs);
                const before = Math.floor(shown / 60000);
                shown = (shown + run) % DAY;
                wound = Math.max(0, wound - run / runMs);
                // every minute the hands passed (a hidden tab can pass several), strike the ones that strike
                const after = Math.floor(shown / 60000);
                const passed = (after - before + 1440) % 1440;
                for (let k = Math.max(1, passed - 2); k <= passed; k++) {
                    const minute = (before + k) % 1440;
                    strike(Math.floor(minute / 60), minute % 60);
                }
                if (wound <= 0) {
                    status.textContent = `${label} stopped`;
                    spokenMinute = -1;
                    this.emit('stop', {});
                }
            };
            const frame = () => {
                raf = 0;
                advance();
                swing();
                draw();
                loop();
            };
            const loop = () => {
                if (raf || !visible || wound <= 0 || this.reduced)
                    return;
                raf = base.raf(frame, this);
            };
            // the hands and the strikes go on in a background tab, where frames stop
            timer = window.setInterval(() => {
                advance();
                draw();
                if (wound > 0)
                    loop();
            }, 1000);
            const wind = () => {
                if (disabled)
                    return;
                const was = wound;
                wound = Math.min(1, Math.round((wound + 0.25) * 100) / 100);
                last = performance.now();
                if (!was)
                    spokenMinute = -1;
                draw();
                swing();
                loop();
                microKit16.tick(this, 6);
                status.textContent = wound >= 1 ? 'Fully wound' : `Wound to ${Math.round(wound * 100)}%`;
                this.emit('wind', { wound });
            };
            const set = (t) => {
                const ms = quietKit34.parseClockTime(t);
                if (ms === null)
                    return;
                shown = ms;
                spokenMinute = -1;
                last = performance.now();
                draw();
                swing();
            };
            this._api = { time: text, wound: () => wound, running: () => wound > 0, wind, set };
            draw();
            swing();
            loop();
            this.listen(windBtn, 'click', wind);
            this.inView((v) => {
                visible = v;
                if (v)
                    loop();
            });
            this.onCleanup(() => {
                base.caf(raf);
                clearInterval(timer);
                strikeTimers.forEach(clearTimeout);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePendulumClock = definePendulumClock;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/pendulum-clock.cjs.map