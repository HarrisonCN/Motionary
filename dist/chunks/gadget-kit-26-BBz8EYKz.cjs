'use strict';

/**
 * 17.26 helpers shared by the retro gadgets (rotary-dial, cassette-tape, polaroid-print, radio-tuner, nixie-tube,
 * metronome, label-maker, tape-measure). Pure functions with no DOM access, so they are easy to test. Original Motionary
 * designs after old household gadgets; nothing is taken from another library or site. Docs: docs/retro-gadgets-17-26.md,
 * demo showcase/retro-gadgets.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const easeOut = (e) => 1 - Math.pow(1 - clamp(e, 0, 1), 3);
const easeIn = (e) => Math.pow(clamp(e, 0, 1), 2);
/* ---------------------------------------------------------------- rotary dial */
/** The digits round a rotary dial, in the order of its holes: 1 next to the finger stop, 0 farthest from it. */
const DIAL_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
/** Where the finger stop sits, in degrees clockwise from 3 o'clock (screen angles: y grows down). */
const DIAL_STOP = 60;
/** How far the hole of the 1 is from the stop; each next hole is 30° farther round. */
const DIAL_GAP = 35;
/** The screen angle (degrees, −180…180) of the hole for `digit` while the dial is at rest. */
function dialHole(digit) {
    const k = DIAL_DIGITS.indexOf(Math.round(fin(digit, 1)));
    const a = DIAL_STOP - DIAL_GAP - 30 * Math.max(0, k);
    return ((((a + 180) % 360) + 360) % 360) - 180;
}
/** How far (degrees, clockwise) the dial must turn to bring the hole of `digit` to the finger stop. */
const dialTravel = (digit) => DIAL_GAP + 30 * Math.max(0, DIAL_DIGITS.indexOf(Math.round(fin(digit, 1))));
/** The digit whose hole is nearest a pointer at screen angle `angle` (degrees), within `reach`°; −1 when none is. */
function dialPick(angle, reach = 15) {
    const a = fin(angle, 0);
    let best = -1;
    let gap = Math.max(0, fin(reach, 15));
    for (const d of DIAL_DIGITS) {
        const diff = Math.abs(((((a - dialHole(d)) % 360) + 540) % 360) - 180);
        if (diff <= gap) {
            gap = diff;
            best = d;
        }
    }
    return best;
}
/**
 * The dial's new turn (degrees, clockwise) when a pointer that grabbed the hole of `digit` moved from screen angle
 * `from` to `to`, starting from `prev`: the small step between the two angles is added, so it unwraps past ±180°,
 * and the dial never turns back past rest or on past the finger stop.
 */
function dialTurn(prev, from, to, digit) {
    const step = ((((fin(to, 0) - fin(from, 0)) % 360) + 540) % 360) - 180;
    return r2(clamp(fin(prev, 0) + step, 0, dialTravel(digit)));
}
/** A rotary dial runs back to rest at a steady speed, `speed`° per ms; how far it still is turned `t` ms in. */
function dialReturn(t, from, speed = 0.32) {
    const turn = Math.max(0, fin(from, 0) - Math.max(0, fin(t, 0)) * Math.max(0.01, fin(speed, 0.32)));
    return { turn: r2(turn), done: turn <= 0 };
}
/**
 * The pulses a dial has sent while it ran back from the stop for `digit` to `turn`°: one per 30° of the way, so a 1
 * sends one, a 9 nine and a 0 ten (the line counts them to know the number).
 */
function dialPulses(digit, turn) {
    const d = Math.round(fin(digit, 1));
    const n = d === 0 ? 10 : clamp(d, 1, 9);
    const back = dialTravel(d) - clamp(fin(turn, 0), 0, dialTravel(d));
    return clamp(Math.floor((back - DIAL_GAP + 30) / 30), 0, n);
}
/** Groups a dialled number for reading: `0612345678` → `061 234 5678`; up to 3 digits stay as they are. */
function dialGroups(value) {
    const v = String(value ?? '').replace(/\D/g, '');
    if (v.length <= 3)
        return v;
    const head = v.slice(0, 3);
    const rest = v.slice(3);
    return rest.length <= 4 ? `${head} ${rest}` : `${head} ${rest.slice(0, rest.length - 4)} ${rest.slice(-4)}`;
}
/* ---------------------------------------------------------------- cassette tape */
/**
 * The radius of a reel holding `share` (0–1) of the tape, from a bare `hub` to a `full` reel. The tape's area grows
 * with the share, so the radius grows with its square root.
 */
function reelRadius(share, hub = 12, full = 30) {
    const h = Math.max(0, fin(hub, 12));
    const f = Math.max(h, fin(full, 30));
    return r2(Math.sqrt(h * h + (f * f - h * h) * clamp(fin(share, 0), 0, 1)));
}
/** How far (degrees) a reel of radius `r` px turns in `dt` ms while the tape runs past at `speed` px per second. */
const reelSpin = (dt, r, speed = 40) => r2(((Math.max(0, fin(dt, 0)) / 1000) * fin(speed, 40) * 180) / (Math.PI * Math.max(1, fin(r, 1))));
/** `m:ss` for a time in seconds (whole seconds, rounded down). */
function tapeClock(sec) {
    const s = Math.floor(Math.max(0, fin(sec, 0)));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
/* ---------------------------------------------------------------- polaroid print */
/**
 * How far an instant print has come out of the camera `t` ms after the shutter (0 inside, 1 all the way out): a motor
 * pushes it in small steps, so it moves in a slightly juddering line, and it takes `dur` ms.
 */
function ejectAt(t, dur = 1100) {
    const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 1100)), 0, 1);
    if (e >= 1)
        return 1;
    const steps = 9;
    const stepped = (Math.floor(e * steps) + easeOut((e * steps) % 1)) / steps;
    return r2(clamp(stepped, 0, 1));
}
/**
 * How a print looks `p` (0–1) of the way through developing: at first a flat grey-green fog hides it, then the picture
 * comes up dark and cool, and the colour and warmth come last. `fog` is the cover's opacity, `sat` the saturation,
 * `bright` the brightness and `warm` a sepia share, for CSS filters.
 */
function developLook(p) {
    const e = clamp(fin(p, 0), 0, 1);
    const fog = r2(1 - easeOut(clamp(e / 0.55, 0, 1)));
    const sat = r2(0.15 + 0.85 * easeIn(clamp((e - 0.3) / 0.7, 0, 1)));
    const bright = r2(0.55 + 0.45 * easeOut(clamp((e - 0.1) / 0.6, 0, 1)));
    const warm = r2(0.35 * (1 - clamp((e - 0.6) / 0.4, 0, 1)));
    return { fog, sat, bright, warm };
}
/** Reads `88.1 Jazz|96.5 News|101.7`: a frequency, then a name (the frequency itself when none is given), sorted. */
function parseStations(list) {
    return String(list ?? '')
        .split(/\||\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
        const m = /^(-?\d+(?:\.\d+)?)\s*(.*)$/.exec(s);
        return m ? { freq: Number(m[1]), name: m[2].trim() || m[1] } : null;
    })
        .filter((s) => !!s && Number.isFinite(s.freq))
        .sort((a, b) => a.freq - b.freq);
}
/**
 * How well a radio at `value` picks up the nearest station: 1 right on it, falling to 0 at `width` away. `station` is
 * that station's index (−1 when nothing is in reach).
 */
function tunerSignal(value, stations, width = 0.4) {
    const v = fin(value, 0);
    const w = Math.max(0.01, fin(width, 0.4));
    let strength = 0;
    let station = -1;
    stations.forEach((s, i) => {
        const k = 1 - Math.abs(v - s.freq) / w;
        if (k > strength) {
            strength = k;
            station = i;
        }
    });
    return { strength: r2(clamp(strength, 0, 1)), station };
}
/** Where a tuner let go at `value` settles: on a station within `reach`, otherwise where it was left. */
function tunerSnap(value, stations, reach = 0.25) {
    const v = fin(value, 0);
    let best = v;
    let gap = Math.max(0, fin(reach, 0.25));
    for (const s of stations) {
        const d = Math.abs(v - s.freq);
        if (d <= gap) {
            gap = d;
            best = s.freq;
        }
    }
    return best;
}
/** The next station above `value` (`dir` 1) or below it (−1), round the ends; −1 when there are none. */
function nextStation(value, stations, dir = 1) {
    if (!stations.length)
        return -1;
    const v = fin(value, 0);
    if (dir < 0) {
        for (let i = stations.length - 1; i >= 0; i--)
            if (stations[i].freq < v - 1e-6)
                return i;
        return stations.length - 1;
    }
    for (let i = 0; i < stations.length; i++)
        if (stations[i].freq > v + 1e-6)
            return i;
    return 0;
}
/* ---------------------------------------------------------------- nixie tube */
/** The cells of a nixie display: a digit `0`–`9` per tube, and `:` or `.` as small neon dots. Anything else is a blank tube. */
function nixieCells(value) {
    return [...String(value ?? '')].map((c) => (/[0-9:.]/.test(c) ? c : ' '));
}
/**
 * The digit a tube lights `t` ms after it was told to change from `from` to `to`: it runs through the cathodes in
 * between, counting up and going round at least `min` steps, faster than the eye can follow, and settles on `to` after
 * `dur` ms.
 */
function nixieRoll(from, to, t, dur = 320, min = 6) {
    const a = Math.round(clamp(fin(from, 0), 0, 9));
    const b = Math.round(clamp(fin(to, 0), 0, 9));
    const e = fin(t, 0) / Math.max(1, fin(dur, 320));
    if (e >= 1 || a === b)
        return b;
    let span = (b - a + 10) % 10;
    while (span < Math.max(0, fin(min, 6)))
        span += 10;
    return (a + Math.floor(clamp(e, 0, 1) * span)) % 10;
}
/** The time on a nixie clock: `HH:MM:SS`, or `HH:MM` without `seconds`; `hour12` counts 1–12. */
function clockDigits(date, seconds = true, hour12 = false) {
    const d = date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date(0);
    let h = d.getHours();
    if (hour12)
        h = h % 12 || 12;
    const p = (n) => String(n).padStart(2, '0');
    return `${p(h)}:${p(d.getMinutes())}${seconds ? `:${p(d.getSeconds())}` : ''}`;
}
/* ---------------------------------------------------------------- metronome */
/** The time between two beats at `bpm` beats a minute, in ms. */
const beatMs = (bpm) => r2(60000 / clamp(fin(bpm, 100), 1, 1000));
/**
 * The pendulum's angle `t` ms after it was started at `bpm`: it swings `amp`° out to each side, reaching an end on every
 * beat (one to the right, the next to the left), slowing at the ends and fastest through the middle.
 */
const pendulumAngle = (t, bpm, amp = 28) => r2(Math.max(0, fin(amp, 28)) * Math.cos((Math.PI * Math.max(0, fin(t, 0))) / beatMs(bpm)));
/**
 * Where the sliding weight sits on the rod (0 bottom, 1 top) for `bpm` between `min` and `max`: higher is slower.
 * Kept to four places so that `bpmAt(weightAt(b))` gives back `b` on any whole-beat scale up to a few thousand steps.
 */
function weightAt(bpm, min = 40, max = 208) {
    const lo = fin(min, 40);
    const hi = Math.max(lo + 1, fin(max, 208));
    return Math.round((1 - (clamp(fin(bpm, lo), lo, hi) - lo) / (hi - lo)) * 1e4) / 1e4 + 0;
}
/** The tempo for a weight at `pos` (0 bottom, 1 top) on the rod: whole beats a minute between `min` and `max`. */
function bpmAt(pos, min = 40, max = 208) {
    const lo = fin(min, 40);
    const hi = Math.max(lo + 1, fin(max, 208));
    return Math.round(hi - clamp(fin(pos, 0), 0, 1) * (hi - lo));
}
/** The Italian name a metronome's scale gives `bpm`. */
function tempoName(bpm) {
    const b = fin(bpm, 100);
    if (b < 60)
        return 'Largo';
    if (b < 76)
        return 'Adagio';
    if (b < 108)
        return 'Andante';
    if (b < 120)
        return 'Moderato';
    if (b < 168)
        return 'Allegro';
    return 'Presto';
}
/** Beat `n` (0 first) counted in bars of `beats`: its place in the bar (1 first) and whether it is the bar's first, accented beat. */
function beatIn(n, beats = 4) {
    const b = Math.max(0, Math.round(fin(beats, 4)));
    const i = Math.max(0, Math.floor(fin(n, 0)));
    if (!b)
        return { beat: 1, accent: false };
    return { beat: (i % b) + 1, accent: i % b === 0 };
}
/* ---------------------------------------------------------------- label maker */
/** The text a label maker prints: one line, runs of spaces as one, cut to `max` characters (whole characters, emoji kept whole). */
function labelText(text, max = 24) {
    const chars = [...String(text ?? '').replace(/\s+/g, ' ').trim()];
    return chars.slice(0, Math.max(0, Math.floor(fin(max, 24)))).join('');
}
/**
 * How far a label of `n` letters has printed `t` ms in, at `per` ms a letter: `shown` letters are pressed, the letter
 * under the die is `press` (0–1) of the way through its squeeze, and `done` once every letter is out.
 */
function labelFeed(t, n, per = 150) {
    const N = Math.max(0, Math.floor(fin(n, 0)));
    const P = Math.max(1, fin(per, 150));
    const k = Math.max(0, fin(t, 0)) / P;
    if (k >= N)
        return { shown: N, press: 0, done: true };
    const shown = Math.floor(k);
    const f = k - shown;
    return { shown, press: r2(f < 0.5 ? f * 2 : 2 - f * 2), done: false };
}
/** The cut label drops away from the cutter `t` ms after the snip: it falls `y` px, tilts `a`° and curls `curl` (0–1). */
function labelCut(t, dur = 520) {
    const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 520)), 0, 1);
    const k = easeOut(e);
    return { y: r2(18 * k), a: r2(-4 * Math.sin(e * Math.PI) + 3 * k), curl: r2(0.35 * Math.sin(e * Math.PI)), done: e >= 1 };
}
/* ---------------------------------------------------------------- tape measure */
/** The reading for a blade pulled `px` px out at `scale` px a unit: rounded to `step`, between 0 and `max`. */
function tapeLength(px, scale = 6, max = 60, step = 0.5) {
    const v = Math.max(0, fin(px, 0)) / Math.max(0.1, fin(scale, 6));
    const s = fin(step, 0.5);
    const snapped = s > 0 ? Math.round(v / s) * s : v;
    return r2(clamp(snapped, 0, Math.max(0, fin(max, 60))));
}
/**
 * A blade let go at `from` units winds back in: slow for a moment, then fast (`len`), until it is in; then the case
 * jolts as the hook hits it (`kick`, degrees, dying away). The longer the blade, the longer the wind.
 */
function tapeRetract(t, from) {
    const F = Math.max(0, fin(from, 0));
    const ms = Math.max(0, fin(t, 0));
    if (F === 0)
        return { len: 0, kick: 0, done: true };
    const wind = Math.min(620, 160 + F * 6);
    if (ms < wind)
        return { len: r2(F * (1 - easeIn(ms / wind))), kick: 0, done: false };
    const k = ms - wind;
    if (k >= 360)
        return { len: 0, kick: 0, done: true };
    return { len: 0, kick: r2(-Math.min(9, 2 + F * 0.12) * Math.exp(-k / 90) * Math.cos(k / 28)), done: false };
}
/** The numbers printed along a blade of `max` units: every `every` units from `every` on. */
function tapeMarks(max = 60, every = 10) {
    const M = Math.max(0, fin(max, 60));
    const E = Math.max(1, fin(every, 10));
    const out = [];
    for (let v = E; v <= M + 1e-9; v += E)
        out.push(r2(v));
    return out;
}

var css = ":is(usa-rotary-dial,mo-rotary-dial,usa-cassette-tape,mo-cassette-tape,usa-polaroid-print,mo-polaroid-print,usa-nixie-tube,mo-nixie-tube,usa-metronome,mo-metronome){display:inline-block;vertical-align:middle;min-width:0}:is(usa-radio-tuner,mo-radio-tuner,usa-label-maker,mo-label-maker,usa-tape-measure,mo-tape-measure){display:block;min-width:0}.usa-gadget{--mk-ink:var(--mo-kit-ink,#2b2b2e);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#d9573b);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 55%,transparent);--mk-radius:var(--mo-kit-radius,22px);--mk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--mk-ink) 45%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--bakelite:var(--usa-gadget-body,#2f2a27);--chrome:color-mix(in srgb,var(--mk-ink) 22%,#dfe2e6);box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-gadget *,.usa-gadget *::before,.usa-gadget *::after{box-sizing:border-box}:where(button.usa-gadget,.usa-gadget button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-gadget:focus-visible,.usa-gadget :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-gadget [disabled],.usa-gadget[data-disabled]{cursor:not-allowed;opacity:.5}.usa-gadget-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-gadget-pill{padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.78em;line-height:1.3}.usa-gadget-pill[aria-pressed=\"true\"]{background:var(--mk-ink);color:var(--mk-paper)}.usa-gadget-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-rotary{display:inline-grid;justify-items:center;gap:10px}.usa-rotary-face{--size:var(--usa-rotary-size,200px);position:relative;width:var(--size);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--usa-rotary-card,#f6f1e6) 0 30%,var(--bakelite) 31%);box-shadow:var(--mk-shadow),inset 0 -6px 12px rgb(0 0 0 / .35);touch-action:none;user-select:none;-webkit-user-select:none}.usa-rotary-num{position:absolute;left:50%;top:50%;width:calc(var(--size) * .15);margin:calc(var(--size) * -.075) 0 0 calc(var(--size) * -.075);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:var(--usa-rotary-card,#f6f1e6);color:var(--bakelite);font:700 calc(var(--size) * .075)/1 ui-monospace,monospace;transform:rotate(var(--a)) translate(calc(var(--size) * .37)) rotate(calc(var(--a) * -1))}.usa-rotary-wheel{position:absolute;inset:0;border-radius:50%;transform:rotate(var(--turn,0deg));will-change:transform;pointer-events:none}.usa-rotary-wheel::after{content:'';position:absolute;inset:31%;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--chrome) 70%,#fff),var(--chrome) 60%);box-shadow:0 2px 6px rgb(0 0 0 / .4)}.usa-rotary-hole{position:absolute;left:50%;top:50%;width:calc(var(--size) * .17);margin:calc(var(--size) * -.085) 0 0 calc(var(--size) * -.085);aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 calc(var(--size) * .012) color-mix(in srgb,var(--chrome) 60%,var(--bakelite)),inset 0 2px 4px rgb(0 0 0 / .45);transform:rotate(var(--a)) translate(calc(var(--size) * .37));pointer-events:auto;cursor:grab}.usa-rotary-hole:active{cursor:grabbing}.usa-rotary-stop{position:absolute;left:50%;top:50%;width:calc(var(--size) * .2);height:calc(var(--size) * .05);margin-top:calc(var(--size) * -.025);border-radius:4px;background:linear-gradient(var(--chrome),color-mix(in srgb,var(--chrome) 60%,#000));transform-origin:0 50%;transform:rotate(var(--stop,60deg)) translate(calc(var(--size) * .34));box-shadow:0 2px 3px rgb(0 0 0 / .4);pointer-events:none}.usa-rotary-lamp{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;background:color-mix(in srgb,var(--mk-accent) 30%,var(--bakelite));transition:background .05s;pointer-events:none}.usa-rotary[data-pulse] .usa-rotary-lamp{background:var(--mk-accent);box-shadow:0 0 10px var(--mk-accent)}.usa-rotary-read{display:flex;align-items:center;gap:10px;min-height:2em}.usa-rotary-number{min-width:8ch;padding:4px 10px;border-radius:8px;background:var(--mk-soft);font:600 1.05em/1.4 ui-monospace,monospace;letter-spacing:.06em;text-align:center}.usa-tape{display:inline-grid;justify-items:center;gap:10px}.usa-tape-shell{position:relative;width:var(--usa-tape-width,240px);aspect-ratio:1.6;border-radius:12px;background:linear-gradient(var(--usa-tape-shell,#3a3d44),color-mix(in srgb,var(--usa-tape-shell,#3a3d44) 75%,#000));box-shadow:var(--mk-shadow),inset 0 0 0 2px rgb(255 255 255 / .06)}.usa-tape-sticker{position:absolute;left:7%;right:7%;top:7%;height:62%;border-radius:6px;background:var(--usa-tape-label,#f3e7cf);box-shadow:inset 0 -18% 0 var(--mk-accent)}.usa-tape-text{position:absolute;left:10%;right:10%;top:9%;overflow:hidden;font:600 calc(var(--usa-tape-width,240px) * .055)/1.2 'Marker Felt','Comic Sans MS',cursive;color:#3b3328;white-space:nowrap;text-overflow:ellipsis;text-align:center}.usa-tape-side{position:absolute;left:10%;top:9%;font:800 calc(var(--usa-tape-width,240px) * .06)/1.2 system-ui,sans-serif;color:var(--mk-accent)}.usa-tape-window{position:absolute;left:22%;right:22%;top:28%;height:30%;border-radius:999px;background:rgb(20 20 24 / .85);box-shadow:inset 0 2px 6px rgb(0 0 0 / .6);overflow:hidden}.usa-tape-reel{position:absolute;top:50%;width:calc(var(--r,12px) * 2);height:calc(var(--r,12px) * 2);margin:calc(var(--r,12px) * -1) 0 0 calc(var(--r,12px) * -1);border-radius:50%;background:radial-gradient(circle,transparent 0 calc(var(--hub,12px) - 1px),#5a3a26 var(--hub,12px));transition:width .3s linear,height .3s linear,margin .3s linear}.usa-tape-reel[data-l]{left:20%}.usa-tape-reel[data-r]{left:80%}.usa-tape-hub{position:absolute;left:50%;top:50%;width:calc(var(--hub,12px) * 1.6);height:calc(var(--hub,12px) * 1.6);margin:calc(var(--hub,12px) * -.8);border-radius:50%;background:repeating-conic-gradient(#eee 0 14deg,transparent 14deg 60deg);-webkit-mask:radial-gradient(circle,transparent 0 32%,#000 33%);mask:radial-gradient(circle,transparent 0 32%,#000 33%);transform:rotate(var(--spin,0deg))}.usa-tape-holes{position:absolute;left:30%;right:30%;bottom:7%;height:14%;border-radius:4px 4px 0 0;background:color-mix(in srgb,var(--usa-tape-shell,#3a3d44) 70%,#000)}.usa-tape-bar{display:flex;align-items:center;gap:8px}.usa-tape-key{display:grid;place-items:center;width:40px;height:32px;border-radius:6px;background:linear-gradient(#f4f4f4,#cfd2d6);box-shadow:0 3px 0 #9a9ea4,0 4px 6px rgb(0 0 0 / .25);font-size:.8em;color:#33363b;transition:transform .08s,box-shadow .08s}.usa-tape-key[aria-pressed=\"true\"],.usa-tape-key:active{transform:translateY(2px);box-shadow:0 1px 0 #9a9ea4,0 2px 3px rgb(0 0 0 / .25)}.usa-tape-time{min-width:9ch;font-size:.8em;color:var(--mk-mute);text-align:center}.usa-polaroid{display:inline-grid;justify-items:center;width:var(--usa-polaroid-width,200px)}.usa-polaroid-camera{position:relative;z-index:2;width:100%;aspect-ratio:1.5;border-radius:18px 18px 10px 10px;background:linear-gradient(var(--usa-polaroid-body,#f1eee8) 0 62%,color-mix(in srgb,var(--usa-polaroid-body,#f1eee8) 80%,var(--mk-ink)) 62%);box-shadow:var(--mk-shadow),inset 0 -4px 0 rgb(0 0 0 / .08)}.usa-polaroid-camera::before{content:'';position:absolute;left:50%;top:30%;width:38%;aspect-ratio:1;margin-left:-19%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#6b7b9c 0 10%,#1c1f27 28%,#0b0c10 52%,#44474f 56%,#1a1b20 64%);box-shadow:0 0 0 5px #2a2b30}.usa-polaroid-camera::after{content:'';position:absolute;right:10%;top:10%;width:18%;height:16%;border-radius:4px;background:linear-gradient(135deg,#fff,#c8ccd4)}.usa-polaroid-stripe{position:absolute;left:8%;top:13%;display:flex;width:22%;height:7%;border-radius:3px;overflow:hidden;background:linear-gradient(90deg,#e2553d 0 20%,#f2a03d 20% 40%,#f5d547 40% 60%,#5fb45c 60% 80%,#3d7fd1 80%)}.usa-polaroid-flash{position:fixed;inset:0;z-index:2147483000;background:#fff;opacity:0;pointer-events:none}.usa-polaroid[data-flash] .usa-polaroid-flash{animation:usa-polaroid-flash .35s ease-out}@keyframes usa-polaroid-flash{0%{opacity:.85}100%{opacity:0}}.usa-polaroid-slot{position:relative;z-index:1;width:86%;height:calc(var(--usa-polaroid-width,200px) * 1.05);margin-top:-6px;overflow:hidden;pointer-events:none}.usa-polaroid-print{position:absolute;left:0;right:0;top:0;margin:0;padding:7% 7% 0;border-radius:2px;background:var(--usa-polaroid-paper,#fbfaf6);box-shadow:0 6px 14px -8px rgb(0 0 0 / .45);transform:translateY(calc((var(--out,0) - 1) * 100%)) rotate(var(--wig,0deg));touch-action:none;pointer-events:auto;cursor:grab}.usa-polaroid-print[hidden]{display:block;visibility:hidden}.usa-polaroid-photo{position:relative;aspect-ratio:1;overflow:hidden;display:grid;place-items:center;background:linear-gradient(#f7b267 0%,#f4845f 45%,#4d5e8c 46%,#2e3a5c 100%);font-size:calc(var(--usa-polaroid-width,200px) * .3);filter:saturate(var(--sat,1)) brightness(var(--bright,1)) sepia(var(--warm,0))}.usa-polaroid-photo>img,.usa-polaroid-photo>svg,.usa-polaroid-photo>video{width:100%;height:100%;object-fit:cover;display:block}.usa-polaroid-fog{position:absolute;inset:0;background:linear-gradient(160deg,#6f7768,#4f574d);opacity:var(--fog,0)}.usa-polaroid-caption{min-height:calc(var(--usa-polaroid-width,200px) * .2);padding:.35em .2em;font:500 calc(var(--usa-polaroid-width,200px) * .075)/1.2 'Marker Felt','Bradley Hand','Comic Sans MS',cursive;color:#2c3550;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-radio{position:relative;display:grid;gap:10px;padding:14px;border-radius:var(--mk-radius);background:linear-gradient(var(--usa-radio-body,#7a4b2c),color-mix(in srgb,var(--usa-radio-body,#7a4b2c) 70%,#000));box-shadow:var(--mk-shadow);color:#f6ead6}.usa-radio-dial{position:relative;display:block;height:var(--usa-radio-height,74px);border-radius:10px;background:linear-gradient(var(--usa-radio-glass,#f3dfa8),color-mix(in srgb,var(--usa-radio-glass,#f3dfa8) 75%,#b47b2c));box-shadow:inset 0 0 0 3px rgb(0 0 0 / .25),inset 0 6px 14px rgb(255 255 255 / .4);overflow:hidden;touch-action:none;cursor:ew-resize;user-select:none;-webkit-user-select:none}.usa-radio-tick{position:absolute;bottom:8px;width:1px;height:10px;background:rgb(60 36 20 / .65);transform:translateX(-50%)}.usa-radio-tick[data-major]{height:18px;width:2px}.usa-radio-tick span{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);font:600 10px/1 ui-monospace,monospace;color:#4a2e18}.usa-radio-mark{position:absolute;top:12px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:color-mix(in srgb,var(--mk-accent) 80%,#4a2e18)}.usa-radio-needle{position:absolute;top:4px;bottom:4px;left:var(--f,0%);width:3px;margin-left:-1.5px;border-radius:2px;background:#c0261a;box-shadow:0 0 6px rgb(192 38 26 / .6);will-change:left}.usa-radio-static{position:absolute;inset:0;opacity:calc(var(--noise,1) * .55);background:repeating-radial-gradient(circle at 17% 32%,rgb(0 0 0 / .18) 0 1px,transparent 1px 3px),repeating-radial-gradient(circle at 71% 64%,rgb(255 255 255 / .22) 0 1px,transparent 1px 4px);mix-blend-mode:multiply;animation:usa-radio-hiss .18s steps(3) infinite;pointer-events:none}@keyframes usa-radio-hiss{0%{background-position:0 0,0 0}33%{background-position:5px -3px,-4px 2px}66%{background-position:-3px 4px,3px -5px}}.usa-radio-read{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.usa-radio-freq{font:700 1.15em/1 ui-monospace,monospace;font-variant-numeric:tabular-nums;color:#ffd58a}.usa-radio-name{flex:1;min-width:6ch;font-size:.9em;opacity:.6;transition:opacity .2s}.usa-radio[data-locked] .usa-radio-name{opacity:1}.usa-radio-bars{display:flex;align-items:flex-end;gap:2px;height:16px}.usa-radio-bars i{width:4px;border-radius:1px;background:rgb(255 255 255 / .25)}.usa-radio-bars i:nth-child(1){height:20%}.usa-radio-bars i:nth-child(2){height:40%}.usa-radio-bars i:nth-child(3){height:60%}.usa-radio-bars i:nth-child(4){height:80%}.usa-radio-bars i:nth-child(5){height:100%}.usa-radio-bars i[data-on]{background:#9be37a}.usa-nixie{display:inline-flex;align-items:flex-end;gap:var(--usa-nixie-gap,6px);padding:10px 12px;border-radius:12px;background:linear-gradient(#2a2520,#14110e);box-shadow:var(--mk-shadow)}.usa-nixie-tube{position:relative;width:var(--usa-nixie-size,40px);height:calc(var(--usa-nixie-size,40px) * 1.6);border-radius:44% 44% 8px 8px / 26% 26% 8px 8px;background:radial-gradient(circle at 50% 30%,rgb(255 255 255 / .1),rgb(255 160 80 / .03) 60%,transparent),linear-gradient(90deg,rgb(255 255 255 / .06),transparent 30% 70%,rgb(255 255 255 / .06));box-shadow:inset 0 0 0 1px rgb(255 255 255 / .14);overflow:hidden}.usa-nixie-tube::after{content:'';position:absolute;inset:8% 10%;background:repeating-linear-gradient(60deg,rgb(160 140 120 / .14) 0 1px,transparent 1px 5px),repeating-linear-gradient(-60deg,rgb(160 140 120 / .14) 0 1px,transparent 1px 5px);pointer-events:none}.usa-nixie-digit{position:absolute;inset:0;display:grid;place-items:center;font:300 calc(var(--usa-nixie-size,40px) * 1.15)/1 ui-monospace,'Courier New',monospace;color:rgb(150 120 100 / .13);transition:color .06s,text-shadow .06s}.usa-nixie-digit[data-on]{color:var(--usa-nixie-glow,#ffb15c);text-shadow:0 0 4px var(--usa-nixie-glow,#ffb15c),0 0 12px var(--usa-nixie-core,#ff6a1f),0 0 22px color-mix(in srgb,var(--usa-nixie-core,#ff6a1f) 55%,transparent)}.usa-nixie-sep{display:grid;gap:calc(var(--usa-nixie-size,40px) * .3);align-content:center;height:calc(var(--usa-nixie-size,40px) * 1.6);padding-bottom:4px}.usa-nixie-sep i{width:7px;height:7px;border-radius:50%;background:var(--usa-nixie-glow,#ffb15c);box-shadow:0 0 6px var(--usa-nixie-core,#ff6a1f)}.usa-nixie-sep[data-dot]{align-content:end}.usa-metro{display:inline-grid;justify-items:center;gap:10px}.usa-metro-body{position:relative;width:var(--usa-metro-width,150px);height:calc(var(--usa-metro-width,150px) * 1.35);clip-path:polygon(28% 0,72% 0,100% 100%,0 100%);background:linear-gradient(var(--usa-metro-wood,#8a4f2a),color-mix(in srgb,var(--usa-metro-wood,#8a4f2a) 70%,#000));overflow:hidden}.usa-metro-face{position:absolute;left:34%;right:34%;top:6%;bottom:24%;border-radius:4px;background:var(--usa-metro-face,#f3e9d2)}.usa-metro-face::before{content:'';position:absolute;left:50%;top:6%;bottom:6%;width:1px;background:repeating-linear-gradient(transparent 0 7px,rgb(80 50 30 / .5) 7px 8px);box-shadow:-6px 0 0 rgb(80 50 30 / .15),6px 0 0 rgb(80 50 30 / .15)}.usa-metro-arm{position:absolute;left:50%;bottom:20%;width:4px;height:74%;margin-left:-2px;border-radius:2px;background:var(--chrome);transform-origin:50% 100%;transform:rotate(var(--a,0deg));will-change:transform}.usa-metro-weight{position:absolute;left:50%;bottom:calc(14% + var(--pos,.5) * 78%);width:26px;height:20px;margin:0 0 -10px -13px;border-radius:4px 4px 6px 6px;background:linear-gradient(#e6e8eb,#9aa0a8);box-shadow:0 2px 4px rgb(0 0 0 / .35);cursor:ns-resize;touch-action:none}.usa-metro-weight::before{content:'';position:absolute;inset:-8px -6px}.usa-metro-base{position:absolute;left:0;right:0;bottom:0;height:20%;background:color-mix(in srgb,var(--usa-metro-wood,#8a4f2a) 60%,#000)}.usa-metro-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center}.usa-metro-read{display:grid;justify-items:center;line-height:1.15}.usa-metro-bpm{font:700 1.1em/1 ui-monospace,monospace;font-variant-numeric:tabular-nums}.usa-metro-name{font-size:.72em;color:var(--mk-mute);font-style:italic}.usa-metro-beats{display:flex;gap:6px}.usa-metro-beats i{width:10px;height:10px;border-radius:50%;background:var(--mk-line);transition:background .06s}.usa-metro-beats i[data-accent]{box-shadow:0 0 0 2px var(--mk-line)}.usa-metro-beats i[data-on]{background:var(--mk-accent)}.usa-labeler{display:grid;gap:12px;justify-items:start}.usa-labeler-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.usa-labeler-input{min-width:0;width:min(22ch,60vw);padding:7px 12px;border-radius:10px;border:var(--mk-bw) var(--mk-bs) var(--mk-line);background:var(--mk-paper);font:inherit;color:inherit;text-transform:uppercase;letter-spacing:.08em}.usa-labeler-out{position:relative;display:flex;align-items:center;min-height:64px;max-width:100%;overflow:hidden;padding-left:4px}.usa-labeler-gun{position:relative;z-index:2;flex:none;width:54px;height:52px;border-radius:14px 26px 26px 14px;background:linear-gradient(var(--usa-labeler-body,#2f6fd1),color-mix(in srgb,var(--usa-labeler-body,#2f6fd1) 65%,#000));box-shadow:var(--mk-shadow);transform:scaleY(calc(1 - var(--press,0) * .08))}.usa-labeler-gun::after{content:'';position:absolute;right:-6px;top:50%;width:12px;height:26px;margin-top:-13px;border-radius:4px;background:#202227}.usa-labeler-tape{position:relative;z-index:1;display:flex;align-items:center;height:30px;margin-left:-2px;padding:0 10px;border-radius:2px 4px 4px 2px;background:var(--usa-labeler-tape,#d9233c);box-shadow:inset 0 2px 0 rgb(255 255 255 / .18),inset 0 -2px 0 rgb(0 0 0 / .2),0 3px 6px -3px rgb(0 0 0 / .4);transform:translateY(var(--y,0px)) rotate(var(--ta,0deg)) skewY(calc(var(--curl,0) * 8deg));transform-origin:0 50%;white-space:pre}.usa-labeler-tape:empty{visibility:hidden}.usa-labeler-ch{display:inline-block;width:.9em;font:800 15px/1 'Arial Rounded MT Bold','Helvetica Neue',Arial,sans-serif;color:rgb(255 255 255 / .94);text-align:center;text-transform:uppercase;text-shadow:0 1px 0 rgb(0 0 0 / .35),0 -1px 0 rgb(255 255 255 / .35);opacity:0}.usa-labeler-ch[data-on]{opacity:1}.usa-labeler-ch[data-on=\"new\"]{animation:usa-labeler-chunk .18s ease-out}@keyframes usa-labeler-chunk{from{transform:scale(.6,1.2);filter:brightness(1.4)}to{transform:none}}.usa-measure{position:relative;display:flex;align-items:center;gap:0;min-height:110px;padding:6px 0;touch-action:pan-y;user-select:none;-webkit-user-select:none}.usa-measure-case{position:relative;z-index:2;flex:none;display:grid;place-items:center;gap:4px;width:var(--usa-measure-case,104px);aspect-ratio:1;border-radius:26px;background:linear-gradient(145deg,var(--usa-measure-body,#f2c230),color-mix(in srgb,var(--usa-measure-body,#f2c230) 70%,#8a5a00));box-shadow:var(--mk-shadow),inset 0 0 0 6px rgb(0 0 0 / .08);transform:rotate(var(--kick,0deg));transform-origin:30% 80%;padding:14px 8px}.usa-measure-read{padding:3px 8px;border-radius:6px;background:#1f2226;color:#cff7a8;font:600 .82em/1.3 ui-monospace,monospace;font-variant-numeric:tabular-nums;white-space:nowrap}.usa-measure-lock{padding:3px 10px;border-radius:999px;background:rgb(0 0 0 / .78);color:#fff;font-size:.7em;line-height:1.4}.usa-measure-lock[aria-pressed=\"true\"]{background:var(--mk-accent)}.usa-measure-track{position:relative;flex:1;min-width:0;height:40px;margin-left:-10px;overflow:hidden;cursor:grab}.usa-measure-blade{position:absolute;left:0;top:4px;height:30px;width:calc(var(--len,0) * var(--scale,6px) + 10px);border-radius:0 3px 3px 0;background:linear-gradient(var(--usa-measure-blade,#f7df4f),color-mix(in srgb,var(--usa-measure-blade,#f7df4f) 75%,#9a7b00));box-shadow:0 2px 4px -2px rgb(0 0 0 / .4);overflow:hidden}.usa-measure-ticks{position:absolute;left:10px;top:0;bottom:0;width:calc(var(--max,40) * var(--scale,6px) + 1px);background:repeating-linear-gradient(90deg,#1d1d1d 0 1px,transparent 1px var(--scale,6px)) top / 100% 30% no-repeat,repeating-linear-gradient(90deg,#1d1d1d 0 1px,transparent 1px calc(var(--scale,6px) * 5)) top / 100% 48% no-repeat,repeating-linear-gradient(90deg,#c3271d 0 2px,transparent 2px calc(var(--scale,6px) * 10)) top / 100% 70% no-repeat}.usa-measure-num{position:absolute;bottom:3px;transform:translateX(-50%);font:700 9px/1 ui-monospace,monospace;color:#1d1d1d}.usa-measure-hook{position:absolute;top:0;left:calc(var(--len,0) * var(--scale,6px) + 6px);width:14px;height:40px;border-radius:2px 4px 4px 2px;background:linear-gradient(90deg,#8d9299,#d6d9de);box-shadow:1px 1px 3px rgb(0 0 0 / .4);cursor:ew-resize;touch-action:none}.usa-measure-hook::before{content:'';position:absolute;inset:-6px -10px}";

exports.DIAL_DIGITS = DIAL_DIGITS;
exports.DIAL_GAP = DIAL_GAP;
exports.DIAL_STOP = DIAL_STOP;
exports.beatIn = beatIn;
exports.beatMs = beatMs;
exports.bpmAt = bpmAt;
exports.clockDigits = clockDigits;
exports.css = css;
exports.developLook = developLook;
exports.dialGroups = dialGroups;
exports.dialHole = dialHole;
exports.dialPick = dialPick;
exports.dialPulses = dialPulses;
exports.dialReturn = dialReturn;
exports.dialTravel = dialTravel;
exports.dialTurn = dialTurn;
exports.ejectAt = ejectAt;
exports.labelCut = labelCut;
exports.labelFeed = labelFeed;
exports.labelText = labelText;
exports.nextStation = nextStation;
exports.nixieCells = nixieCells;
exports.nixieRoll = nixieRoll;
exports.parseStations = parseStations;
exports.pendulumAngle = pendulumAngle;
exports.reelRadius = reelRadius;
exports.reelSpin = reelSpin;
exports.tapeClock = tapeClock;
exports.tapeLength = tapeLength;
exports.tapeMarks = tapeMarks;
exports.tapeRetract = tapeRetract;
exports.tempoName = tempoName;
exports.tunerSignal = tunerSignal;
exports.tunerSnap = tunerSnap;
exports.weightAt = weightAt;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/chunks/gadget-kit-26-BBz8EYKz.cjs.map