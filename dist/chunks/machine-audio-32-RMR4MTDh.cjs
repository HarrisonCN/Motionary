'use strict';

var machineKit32 = require('./machine-kit-32-D4XJAe4L.cjs');

/**
 * 17.32 sound for the everyday-machine widgets that make a noise when their `sound` attribute is set (drum-pad,
 * music-box, calculator, elevator-panel, ticket-dispenser). One shared audio context, made on the first sound (always
 * after a press, so browsers allow it). Every call is safe without Web Audio: it does nothing.
 */
let ctx = null;
let noise = null;
function audio() {
    if (!ctx) {
        const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        try {
            ctx = AC ? new AC() : null;
        }
        catch {
            ctx = null;
        }
    }
    if (ctx)
        void ctx.resume?.()?.catch?.(() => undefined);
    return ctx;
}
/** A short tone: a sine, triangle or square at `freq` Hz that fades out over `decay` seconds. */
function machineTone(freq, decay = 0.25, type = 'sine', level = 0.18) {
    const a = audio();
    if (!a)
        return;
    try {
        const t = a.currentTime;
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(level, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, decay));
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + Math.max(0.03, decay) + 0.05);
    }
    catch {
        /* a browser that refuses the graph stays silent */
    }
}
/** A music-box bell: a sine with a quieter overtone an octave and a fifth up. */
function machineBell(freq) {
    machineTone(freq, 0.9, 'sine', 0.16);
    machineTone(freq * 3, 0.35, 'sine', 0.04);
}
/** A synthesized drum by name (see `drumVoice`). */
function machineDrum(name) {
    const a = audio();
    if (!a)
        return;
    const v = machineKit32.drumVoice(name);
    try {
        const t = a.currentTime;
        if (v.tone) {
            const o = a.createOscillator();
            const g = a.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(v.freq, t);
            o.frequency.exponentialRampToValueAtTime(Math.max(20, v.to), t + v.decay * 0.8);
            g.gain.setValueAtTime(0.5, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + v.decay);
            o.connect(g).connect(a.destination);
            o.start(t);
            o.stop(t + v.decay + 0.05);
        }
        if (v.noise) {
            if (!noise) {
                noise = a.createBuffer(1, Math.floor(a.sampleRate), a.sampleRate);
                const d = noise.getChannelData(0);
                for (let i = 0; i < d.length; i++)
                    d[i] = Math.random() * 2 - 1;
            }
            const src = a.createBufferSource();
            src.buffer = noise;
            const f = a.createBiquadFilter();
            f.type = v.freq > 3000 ? 'highpass' : 'bandpass';
            f.frequency.value = v.freq;
            const g = a.createGain();
            g.gain.setValueAtTime(0.35, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + v.decay);
            src.connect(f).connect(g).connect(a.destination);
            src.start(t);
            src.stop(t + v.decay + 0.05);
        }
    }
    catch {
        /* silent where the graph is refused */
    }
}

exports.machineBell = machineBell;
exports.machineDrum = machineDrum;
exports.machineTone = machineTone;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/machine-audio-32-RMR4MTDh.cjs.map