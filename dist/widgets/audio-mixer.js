import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { c as createSpring } from '../chunks/spring-COip3Tcg.js';
import { n as fillText } from '../chunks/spatial-kit-27-Ba-RTD37.js';
import { Z as css, B as parseChannels, L as precisionGain, k as dbToGain, i as dbText, A as panText, c as audible, j as dbToFader, n as faderToDb, t as meterStep, I as peakStep } from '../chunks/shape-kit-28-DSp0RAFN.js';

const DEFAULT = '[{"name":"Kick","db":-2,"pan":0},{"name":"Bass","db":-4,"pan":-0.1},{"name":"Vocal","db":0,"pan":0},{"name":"Keys","db":-8,"pan":0.35}]';
const sources = /*#__PURE__*/ new WeakMap();
function defineAudioMixer(tag = 'usa-audio-mixer') {
    const ctor = defineElement(tag, (Base) => class AudioMixer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['channels', 'master', 'for', 'demo', 'label', 'master-label', 'mute-label', 'solo-label', 'fader-label', 'pan-label', 'demo-label', 'mute-name', 'solo-name', 'pan-words'];
        }
        get channelList() {
            return this._api?.list() ?? [];
        }
        recall(scene) {
            if (Array.isArray(scene))
                this._api?.recall(scene);
        }
        setLevels(levels, master) {
            if (Array.isArray(levels))
                this._api?.levels(levels, master);
        }
        mount() {
            let chans = parseChannels(this.str('channels', DEFAULT));
            if (!chans.length)
                chans = parseChannels(DEFAULT);
            const masterCh = { name: this.str('master-label', 'Master'), db: Math.min(6, Math.max(-96, this.num('master', 0))), pan: 0, mute: false, solo: false };
            const T = {
                mute: this.str('mute-label', 'M'),
                solo: this.str('solo-label', 'S'),
                fader: this.str('fader-label', '{name} level'),
                pan: this.str('pan-label', '{name} pan'),
                demo: this.str('demo-label', 'Demo signal'),
                muteName: this.str('mute-name', 'Mute {name}'),
                soloName: this.str('solo-name', 'Solo {name}'),
            };
            const [wl, wr, wc] = this.str('pan-words', 'L,R,C').split(',');
            const demo = this.flag('demo');
            const root = make('div', 'usa-sk usa-mix');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Mixer'));
            const badge = make('span', 'usa-mix-demo', T.demo);
            badge.hidden = !demo;
            const desk = make('div', 'usa-mix-desk');
            root.append(badge, desk);
            this.append(root);
            const strips = [];
            const detail = () => ({ channels: chans.map((c) => ({ ...c, db: Number.isFinite(c.db) ? +c.db.toFixed(1) : -Infinity })), master: Number.isFinite(masterCh.db) ? +masterCh.db.toFixed(1) : -Infinity });
            const paintStrip = (s) => {
                const db = s.ch.db;
                s.cap.style.setProperty('--p', s.pos.toFixed(4));
                s.readout.textContent = dbText(db);
                s.fader.setAttribute('aria-valuenow', String(Number.isFinite(db) ? +db.toFixed(1) : -96));
                s.fader.setAttribute('aria-valuetext', `${dbText(db)} dB`);
                if (s.knob) {
                    s.knob.style.setProperty('--pan', s.ch.pan.toFixed(3));
                    s.knob.setAttribute('aria-valuenow', String(Math.round(s.ch.pan * 100)));
                    s.knob.setAttribute('aria-valuetext', panText(s.ch.pan, wl, wr, wc));
                }
                s.mute?.setAttribute('aria-pressed', String(s.ch.mute));
                s.solo?.setAttribute('aria-pressed', String(s.ch.solo));
            };
            const paintAudible = () => {
                const on = audible(chans);
                strips.forEach((s, i) => i < chans.length && s.el.toggleAttribute('data-silent', !on[i]));
            };
            const makeStrip = (ch, isMaster) => {
                const el = make('div', `usa-mix-strip${isMaster ? ' usa-mix-master' : ''}`);
                el.setAttribute('role', 'group');
                el.setAttribute('aria-label', ch.name);
                if (ch.color)
                    el.style.setProperty('--strip', ch.color);
                const name = make('span', 'usa-mix-name', ch.name);
                name.setAttribute('aria-hidden', 'true');
                let knob;
                if (!isMaster) {
                    knob = make('span', 'usa-mix-knob');
                    knob.tabIndex = 0;
                    knob.setAttribute('role', 'slider');
                    knob.setAttribute('aria-label', fillText(T.pan, { name: ch.name }));
                    knob.setAttribute('aria-valuemin', '-100');
                    knob.setAttribute('aria-valuemax', '100');
                    knob.append(make('span', 'usa-mix-knob-mark'));
                }
                const body = make('div', 'usa-mix-body');
                const meter = make('div', 'usa-mix-meter');
                meter.setAttribute('aria-hidden', 'true');
                meter.append(make('span', 'usa-mix-meter-fill'), make('span', 'usa-mix-meter-peak'));
                const fader = make('div', 'usa-mix-fader');
                fader.tabIndex = 0;
                fader.setAttribute('role', 'slider');
                fader.setAttribute('aria-orientation', 'vertical');
                fader.setAttribute('aria-label', fillText(T.fader, { name: ch.name }));
                fader.setAttribute('aria-valuemin', '-96');
                fader.setAttribute('aria-valuemax', '6');
                const cap = make('span', 'usa-mix-cap');
                cap.setAttribute('aria-hidden', 'true');
                const scale = make('span', 'usa-mix-scale');
                scale.setAttribute('aria-hidden', 'true');
                for (const db of [6, 0, -10, -20, -40]) {
                    const t = make('i', '', db > 0 ? `+${db}` : String(db));
                    t.style.setProperty('--p', dbToFader(db).toFixed(4));
                    scale.append(t);
                }
                fader.append(scale, cap);
                body.append(meter, fader);
                const readout = make('span', 'usa-mix-db usa-sk-mono');
                el.append(name);
                if (knob)
                    el.append(knob);
                el.append(body, readout);
                let mute;
                let solo;
                if (!isMaster) {
                    const keys = make('div', 'usa-mix-keys');
                    mute = make('button', 'usa-mix-key usa-mix-mute', T.mute);
                    mute.type = 'button';
                    mute.setAttribute('aria-label', fillText(T.muteName, { name: ch.name }));
                    solo = make('button', 'usa-mix-key usa-mix-solo', T.solo);
                    solo.type = 'button';
                    solo.setAttribute('aria-label', fillText(T.soloName, { name: ch.name }));
                    keys.append(mute, solo);
                    el.append(keys);
                }
                const s = {
                    ch, el, fader, cap, readout, meter, knob, mute, solo,
                    pos: dbToFader(ch.db),
                    level: 0, peak: 0, held: 0, input: 0,
                    travel: undefined,
                };
                // the motor: critically damped, so a recalled fader arrives without overshooting the mark
                s.travel = createSpring({ value: s.pos, spring: { stiffness: 140, damping: 2 * Math.sqrt(140) }, onUpdate: (v) => {
                        s.pos = v;
                        s.ch.db = faderToDb(v);
                        paintStrip(s);
                        applyMedia();
                    }, onRest: () => this.emit('change', detail()) });
                desk.append(el);
                paintStrip(s);
                return s;
            };
            // media: the master fader drives a gain node in front of the speakers, and the analyser feeds the master meter
            const media = (() => {
                const id = this.str('for');
                const m = id ? document.getElementById(id) : null;
                return m instanceof HTMLMediaElement ? m : null;
            })();
            let graph = null;
            let buf = null;
            const applyMedia = () => {
                if (graph)
                    graph.gain.gain.setTargetAtTime(dbToGain(masterCh.db), graph.ctx.currentTime, 0.015);
            };
            const connect = () => {
                if (!media || graph)
                    return;
                try {
                    graph = sources.get(media) ?? null;
                    if (!graph) {
                        const Ctx = window.AudioContext || window.webkitAudioContext;
                        if (!Ctx)
                            return;
                        const ctx = new Ctx();
                        const src = ctx.createMediaElementSource(media);
                        const gain = ctx.createGain();
                        const analyser = ctx.createAnalyser();
                        analyser.fftSize = 1024;
                        src.connect(gain).connect(analyser).connect(ctx.destination);
                        graph = { ctx, gain, analyser };
                        sources.set(media, graph);
                    }
                    void graph.ctx.resume();
                    buf = new Float32Array(graph.analyser.fftSize);
                    applyMedia();
                    wake();
                }
                catch {
                    graph = null;
                }
            };
            const all = chans.map((c) => makeStrip(c, false));
            strips.push(...all);
            const master = makeStrip(masterCh, true);
            strips.push(master);
            paintAudible();
            // a fader drag: pointer speed decides how far the fader moves for each pixel
            const setPos = (s, p, final) => {
                s.travel.jump(Math.max(0, Math.min(1, p)));
                s.pos = Math.max(0, Math.min(1, p));
                s.ch.db = faderToDb(s.pos);
                paintStrip(s);
                applyMedia();
                this.emit(final ? 'change' : 'input', detail());
            };
            strips.forEach((s) => {
                let drag = null;
                this.listen(s.fader, 'pointerdown', (e) => {
                    if (e.button)
                        return;
                    e.preventDefault();
                    connect();
                    s.fader.focus();
                    s.travel.stop();
                    const r = s.fader.getBoundingClientRect();
                    // a press away from the cap jumps the cap there first, as on a touch screen desk
                    const capY = r.bottom - s.pos * r.height;
                    if (Math.abs(e.clientY - capY) > 22)
                        setPos(s, (r.bottom - e.clientY) / r.height, false);
                    drag = { id: e.pointerId, y: e.clientY, t: e.timeStamp };
                    s.el.setAttribute('data-touching', '');
                    try {
                        s.fader.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* synthetic */
                    }
                });
                this.listen(s.fader, 'pointermove', (e) => {
                    if (!drag || e.pointerId !== drag.id)
                        return;
                    const r = s.fader.getBoundingClientRect();
                    const dy = drag.y - e.clientY;
                    const dt = Math.max(1, e.timeStamp - drag.t);
                    const k = e.shiftKey ? 0.25 : precisionGain(Math.abs(dy) / dt);
                    drag.y = e.clientY;
                    drag.t = e.timeStamp;
                    if (r.height)
                        setPos(s, s.pos + (dy / r.height) * k, false);
                });
                const up = (e) => {
                    if (!drag || e.pointerId !== drag.id)
                        return;
                    drag = null;
                    s.el.removeAttribute('data-touching');
                    this.emit('change', detail());
                };
                this.listen(s.fader, 'pointerup', up);
                this.listen(s.fader, 'pointercancel', up);
                this.listen(s.fader, 'dblclick', () => (this.reduced ? setPos(s, 0.75, true) : s.travel.set(0.75)));
                this.listen(s.fader, 'keydown', (e) => {
                    const db = Number.isFinite(s.ch.db) ? s.ch.db : -60;
                    const step = e.shiftKey ? 0.1 : 0.5;
                    let to = null;
                    if (e.key === 'ArrowUp' || e.key === 'ArrowRight')
                        to = db + step;
                    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft')
                        to = db - step;
                    else if (e.key === 'PageUp')
                        to = db + 3;
                    else if (e.key === 'PageDown')
                        to = db - 3;
                    else if (e.key === 'Home')
                        to = 0;
                    else if (e.key === 'End')
                        to = -Infinity;
                    if (to === null)
                        return;
                    e.preventDefault();
                    setPos(s, dbToFader(Number.isFinite(to) ? Math.min(6, to) : to), true);
                });
                if (s.knob) {
                    const knob = s.knob;
                    let turn = null;
                    const setPan = (p, final) => {
                        s.ch.pan = Math.round(Math.max(-1, Math.min(1, p)) * 100) / 100;
                        paintStrip(s);
                        this.emit(final ? 'change' : 'input', detail());
                    };
                    this.listen(knob, 'pointerdown', (e) => {
                        if (e.button)
                            return;
                        e.preventDefault();
                        knob.focus();
                        turn = { id: e.pointerId, x: e.clientX, y: e.clientY };
                        try {
                            knob.setPointerCapture(e.pointerId);
                        }
                        catch {
                            /* synthetic */
                        }
                    });
                    this.listen(knob, 'pointermove', (e) => {
                        if (!turn || e.pointerId !== turn.id)
                            return;
                        // up or right turns it clockwise; 160 px is full travel
                        const d = e.clientX - turn.x + (turn.y - e.clientY);
                        turn.x = e.clientX;
                        turn.y = e.clientY;
                        setPan(s.ch.pan + (d / 160) * (e.shiftKey ? 0.25 : 1), false);
                    });
                    const let_go = (e) => {
                        if (!turn || e.pointerId !== turn.id)
                            return;
                        turn = null;
                        this.emit('change', detail());
                    };
                    this.listen(knob, 'pointerup', let_go);
                    this.listen(knob, 'pointercancel', let_go);
                    this.listen(knob, 'dblclick', () => setPan(0, true));
                    this.listen(knob, 'keydown', (e) => {
                        const step = e.shiftKey ? 0.01 : 0.05;
                        const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 0.25, PageDown: -0.25 };
                        if (e.key === 'Home')
                            setPan(0, true);
                        else if (e.key === 'End')
                            setPan(1, true);
                        else if (map[e.key] !== undefined)
                            setPan(s.ch.pan + map[e.key], true);
                        else
                            return;
                        e.preventDefault();
                    });
                }
                const toggle = (which) => {
                    s.ch[which] = !s.ch[which];
                    paintStrip(s);
                    paintAudible();
                    this.emit('change', detail());
                };
                if (s.mute)
                    this.listen(s.mute, 'click', () => toggle('mute'));
                if (s.solo)
                    this.listen(s.solo, 'click', () => toggle('solo'));
                if (s !== master)
                    this.listen(s.el, 'keydown', (e) => {
                        if (e.ctrlKey || e.metaKey || e.altKey)
                            return;
                        if (e.key === 'm' || e.key === 'M')
                            toggle('mute');
                        else if (e.key === 's' || e.key === 'S')
                            toggle('solo');
                    });
            });
            this.listen(root, 'pointerdown', connect, { once: true });
            // meters: external levels, the media analyser, or the demo signal; the loop runs only while there is something to show
            let lastLevels = -1e9;
            let seed = 1;
            const noise = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
            let stop = null;
            let visible = true;
            let clock = 0;
            const step = (_t, dtMs) => {
                const dt = Math.min(0.1, dtMs / 1000);
                clock += dt;
                const on = audible(chans);
                let mix = 0;
                strips.forEach((s, i) => {
                    if (s === master)
                        return;
                    let x = s.input;
                    if (demo && performance.now() - lastLevels > 1000) {
                        // a made-up signal per strip: a beat for the first, slower swells for the rest
                        const beat = i === 0 ? Math.max(0, 1 - ((clock * 2) % 1) * 4) : 0.55 + 0.25 * Math.sin(clock * (0.7 + i * 0.37) + i) + noise() * 0.12;
                        x = Math.max(0, Math.min(1, beat * 0.85));
                    }
                    const post = on[i] ? x * dbToGain(s.ch.db) : 0;
                    s.level = meterStep(s.level, post, dt);
                    [s.peak, s.held] = peakStep(s.peak, s.held, s.level, dt);
                    mix = Math.max(mix, post);
                });
                let mx = mix * dbToGain(masterCh.db);
                if (graph && buf) {
                    graph.analyser.getFloatTimeDomainData(buf);
                    let p = 0;
                    for (let i = 0; i < buf.length; i++)
                        p = Math.max(p, Math.abs(buf[i]));
                    mx = Math.max(mx, p);
                }
                else if (master.input)
                    mx = master.input;
                master.level = meterStep(master.level, mx, dt);
                [master.peak, master.held] = peakStep(master.peak, master.held, master.level, dt);
                let busy = false;
                strips.forEach((s) => {
                    // the meter scale is in dB too: −60 dB at the bottom
                    const toBar = (g) => (g > 0.001 ? Math.max(0, Math.min(1, 1 + (20 * Math.log10(g)) / 60)) : 0);
                    s.meter.style.setProperty('--level', toBar(s.level).toFixed(3));
                    s.meter.style.setProperty('--peak', toBar(s.peak).toFixed(3));
                    s.meter.toggleAttribute('data-clip', s.peak >= 0.999);
                    if (s.level > 0.001 || s.peak > 0.001)
                        busy = true;
                });
                const feeding = demo || !!graph || performance.now() - lastLevels < 1000;
                if (!feeding && !busy)
                    sleep();
            };
            const wake = () => {
                if (!stop && visible)
                    stop = onFrame(step, root);
            };
            const sleep = () => {
                stop?.();
                stop = null;
            };
            this.inView((v) => {
                visible = v;
                if (v && (demo || graph))
                    wake();
                else if (!v)
                    sleep();
            });
            if (demo && !this.reduced)
                wake();
            else if (demo) {
                // reduced motion: a still demo reading instead of a moving one
                strips.forEach((s, i) => {
                    if (s === master)
                        return;
                    s.level = s.peak = (0.4 + 0.1 * (i % 3)) * dbToGain(s.ch.db);
                    s.meter.style.setProperty('--level', String(Math.max(0, 1 + (20 * Math.log10(Math.max(s.level, 0.001))) / 60).toFixed(3)));
                });
            }
            this._api = {
                list: () => chans.map((c) => ({ ...c })),
                recall: (scene) => {
                    scene.slice(0, chans.length).forEach((v, i) => {
                        const s = strips[i];
                        const db = typeof v === 'number' ? v : Number(v?.db ?? s.ch.db);
                        if (typeof v === 'object' && v && typeof v.pan === 'number')
                            s.ch.pan = Math.max(-1, Math.min(1, v.pan));
                        const to = dbToFader(Number.isFinite(db) ? Math.min(6, db) : -Infinity);
                        if (this.reduced)
                            setPos(s, to, false);
                        else
                            s.travel.set(to);
                    });
                    strips.forEach(paintStrip);
                    if (this.reduced)
                        this.emit('change', detail());
                },
                levels: (levels, m) => {
                    levels.slice(0, chans.length).forEach((v, i) => (strips[i].input = Math.max(0, Math.min(1, Number(v) || 0))));
                    if (m !== undefined)
                        master.input = Math.max(0, Math.min(1, Number(m) || 0));
                    lastLevels = performance.now();
                    wake();
                },
            };
            this.onCleanup(() => {
                sleep();
                strips.forEach((s) => s.travel.stop());
                // leave the media playing at full level, as it was before the desk took it over
                if (graph)
                    graph.gain.gain.value = 1;
                root.remove();
                this._api = null;
                chans = [];
            });
        }
    }, { id: 'shape-kit-28', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineAudioMixer };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/audio-mixer.js.map