'use strict';

/**
 * 17.31 helpers shared by the workbench widgets (piano-keys, abacus, combination-lock, balance-scale, gear-train,
 * dip-switch, sliding-puzzle, protractor, zipper, bookshelf, chess-clock, spirit-level). Pure functions with no DOM
 * access, so they are easy to test. Original Motionary designs after tools and instruments on a workbench; nothing is
 * taken from another library or site. Docs: docs/workbench-17-31.md, demo showcase/workbench.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const mod = (n, m) => ((n % m) + m) % m;
/* ---------------------------------------------------------------- piano keys */
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** The name of a MIDI note number, with its octave (`60` → `C4`, `61` → `C#4`). */
const noteName = (midi) => {
    const m = Math.round(fin(midi, 60));
    return NOTE_NAMES[mod(m, 12)] + String(Math.floor(m / 12) - 1);
};
/** A note name (`C4`, `F#3`, `Bb2`, `c5`) as a MIDI number; `fallback` when it isn't one. */
function parseNote(name, fallback = 60) {
    const m = /^\s*([A-Ga-g])([#b]?)(-?\d)\s*$/.exec(String(name ?? ''));
    if (!m)
        return fallback;
    const n = NOTE_BASE[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
    return n >= 0 && n <= 127 ? n : fallback;
}
/** The frequency of a MIDI note in Hz, A4 = 440 (two decimals). */
const noteFreq = (midi) => r2(440 * Math.pow(2, (fin(midi, 69) - 69) / 12));
/** Whether a MIDI note is a black key. */
const isBlack = (midi) => [1, 3, 6, 8, 10].includes(mod(Math.round(fin(midi, 60)), 12));
/** The keys of a keyboard from `from` for `count` semitones: each with its MIDI note, colour and place along the row
 *  in white-key widths (a black key sits across the line between two white keys). Starts on a white key. */
function keyLayout(from, count) {
    let m = Math.round(fin(from, 60));
    if (isBlack(m))
        m -= 1;
    const n = clamp(Math.round(fin(count, 13)), 1, 61);
    const out = [];
    let white = 0;
    for (let i = 0; i < n; i++) {
        const midi = m + i;
        const black = isBlack(midi);
        out.push({ midi, black, x: black ? white - 0.3 : white });
        if (!black)
            white++;
    }
    // a run never ends on a black key with no white key to its right
    if (out.length > 1 && out[out.length - 1].black)
        out.push({ midi: m + n, black: false, x: white });
    return out;
}
/** The computer keys that play a keyboard, two rows like a piano: A = the first white key, W the black key after it… */
const KEY_ROW = 'awsedftgyhujkolp;';
/* ---------------------------------------------------------------- abacus */
/** The beads of one rod for a digit: the heaven bead (worth five) down or up, and how many earth beads are pushed up. */
const rodBeads = (digit) => {
    const d = clamp(Math.round(fin(digit, 0)), 0, 9);
    return { five: d >= 5, ones: d % 5 };
};
/** The digit after touching a bead: `heaven` flips the five; earth bead `k` (0 = nearest the bar) moves the beads so the
 *  touched one ends on the other side, the way a finger pushes a run of beads at once. */
function beadTouch(digit, bead) {
    const { five, ones } = rodBeads(digit);
    if (bead === 'heaven')
        return (five ? 0 : 5) + ones;
    const k = clamp(Math.round(fin(bead, 0)), 0, 3);
    const nextOnes = k < ones ? k : k + 1;
    return (five ? 5 : 0) + nextOnes;
}
/** The digits of `value` on `rods` rods, most significant first (the value is clipped to what fits). */
function abacusDigits(value, rods) {
    const n = clamp(Math.round(fin(rods, 5)), 1, 13);
    const v = clamp(Math.floor(Math.abs(fin(value, 0))), 0, Math.pow(10, n) - 1);
    return String(v).padStart(n, '0').split('').map(Number);
}
/** The value of rod digits, most significant first. */
const abacusValue = (digits) => digits.reduce((v, d) => v * 10 + clamp(Math.round(fin(d, 0)), 0, 9), 0);
/* ---------------------------------------------------------------- combination lock */
/** A wheel's digit after `steps` clicks (wraps 0–9). */
const wheelStep = (digit, steps) => mod(Math.round(fin(digit, 0)) + Math.round(fin(steps, 0)), 10);
/** A drag of `dy` px on a wheel whose cells are `cell` px tall: whole clicks (dragging up turns it on) and what is left. */
function wheelDrag(dy, cell) {
    const c = Math.max(1, fin(cell, 28));
    const t = -fin(dy, 0) / c;
    const steps = Math.round(t);
    return { steps: steps + 0, rest: r2((t - steps) * c) };
}
/** Whether the wheels show `code` (only digits count; an empty code never opens). */
const lockMatch = (digits, code) => {
    const want = String(code ?? '').replace(/\D/g, '');
    return want.length > 0 && want === digits.join('');
};
/* ---------------------------------------------------------------- balance scale */
/** Weights from `"1|2|5|5 g"` style text: the numbers, positive, at most 12. */
const parseWeights = (text) => String(text ?? '')
    .split('|')
    .map((s) => Number.parseFloat(s))
    .filter((n) => Number.isFinite(n) && n > 0)
    .slice(0, 12);
/** The beam's tilt in degrees (positive: the right pan is lower), easing toward `max` as the difference grows. */
const beamTilt = (left, right, max = 16) => {
    const l = Math.max(0, fin(left, 0));
    const r = Math.max(0, fin(right, 0));
    const total = l + r;
    if (!total)
        return 0;
    return r2(Math.max(0, fin(max, 16)) * Math.tanh((2.2 * (r - l)) / total));
};
/** Sums of the weights on each pan; `where[i]` is 0 tray, 1 left, 2 right. */
function panSums(weights, where) {
    let left = 0;
    let right = 0;
    weights.forEach((w, i) => {
        if (where[i] === 1)
            left += w;
        else if (where[i] === 2)
            right += w;
    });
    return { left: r2(left), right: r2(right) };
}
/* ---------------------------------------------------------------- gear train */
/** Tooth counts from `"24 12 36"`: 6–96 teeth each, two to five gears. */
const parseTeeth = (text) => {
    const t = String(text ?? '')
        .split(/[\s,|]+/)
        .map((s) => Math.round(Number(s)))
        .filter((n) => Number.isFinite(n) && n >= 6 && n <= 96)
        .slice(0, 5);
    return t.length >= 2 ? t : [24, 12, 36];
};
/** How fast each gear of a simple train turns for one turn of the first: neighbours turn the other way, and the speed
 *  goes by the ratio of teeth (the idler in the middle changes direction, not speed). */
const gearRatios = (teeth) => teeth.map((t, i) => r2((i % 2 ? -1 : 1) * (teeth[0] / t)));
/** Pitch radius of a gear with `teeth` teeth, for a tooth pitch of `module` px. */
const gearRadius = (teeth, module = 3) => r2((Math.max(6, fin(teeth, 12)) * fin(module, 3)) / 2);
/** An SVG path for a gear centred on 0, 0: trapezoid teeth on a pitch circle of `r`, with a round hole. */
function gearPath(teeth, r) {
    const n = Math.max(6, Math.round(fin(teeth, 12)));
    const R = Math.max(4, fin(r, 18));
    const tip = R + 0.9 * ((2 * R) / n);
    const root = R - 1.1 * ((2 * R) / n);
    const step = (Math.PI * 2) / n;
    const p = (a, rad) => `${r2(Math.cos(a) * rad)},${r2(Math.sin(a) * rad)}`;
    let d = '';
    for (let i = 0; i < n; i++) {
        const a = i * step;
        d += `${i ? 'L' : 'M'}${p(a - step * 0.28, root)}L${p(a - step * 0.16, tip)}L${p(a + step * 0.16, tip)}L${p(a + step * 0.28, root)}`;
    }
    const h = r2(Math.max(2, R * 0.22));
    return `${d}Z M${h},0A${h},${h} 0 1 0 ${-h},0A${h},${h} 0 1 0 ${h},0Z`;
}
/** The angle (degrees) to start gear `i` at so its teeth fall between its neighbour's: every second gear is turned
 *  half a tooth. */
const gearPhase = (teeth, i) => (i % 2 ? r2(180 / Math.max(6, fin(teeth, 12))) : 0);
/* ---------------------------------------------------------------- dip switch */
/** The bits of `value` on `n` switches, switch 1 (the lowest bit) first. */
const bitsOf = (value, n) => {
    const k = clamp(Math.round(fin(n, 8)), 1, 16);
    const v = clamp(Math.floor(fin(value, 0)), 0, Math.pow(2, k) - 1);
    return Array.from({ length: k }, (_, i) => Math.floor(v / Math.pow(2, i)) % 2 === 1);
};
/** The value of switch bits, switch 1 the lowest. */
const valueOfBits = (bits) => bits.reduce((v, on, i) => v + (on ? Math.pow(2, i) : 0), 0);
/** A value written out in binary (grouped by four), hexadecimal and decimal. */
const bitText = (value, n) => {
    const k = clamp(Math.round(fin(n, 8)), 1, 16);
    const v = valueOfBits(bitsOf(value, k));
    const bin = v.toString(2).padStart(k, '0').replace(/\B(?=(\d{4})+$)/g, ' ');
    return { bin, hex: '0x' + v.toString(16).toUpperCase().padStart(Math.ceil(k / 4), '0'), dec: String(v) };
};
/* ---------------------------------------------------------------- sliding puzzle */
/** A solved board of size `n`: 1, 2, … with the gap (0) last. */
const solvedBoard = (n) => {
    const k = clamp(Math.round(fin(n, 4)), 2, 6);
    return Array.from({ length: k * k }, (_, i) => (i === k * k - 1 ? 0 : i + 1));
};
const isSolved = (board) => board.every((v, i) => v === (i === board.length - 1 ? 0 : i + 1));
/** Whether the tile at `i` can slide into the gap (they share a side). */
function canSlide(board, i) {
    const n = Math.round(Math.sqrt(board.length));
    const g = board.indexOf(0);
    if (i < 0 || i >= board.length || i === g)
        return false;
    const [r, c, gr, gc] = [Math.floor(i / n), i % n, Math.floor(g / n), g % n];
    return Math.abs(r - gr) + Math.abs(c - gc) === 1;
}
/** The board after sliding the tile at `i` into the gap (the same board when it can't). */
function slide(board, i) {
    const b = board.slice();
    if (!canSlide(b, i))
        return b;
    const g = b.indexOf(0);
    [b[g], b[i]] = [b[i], 0];
    return b;
}
/** The tile that moves when an arrow key is pressed: the arrow pushes a tile into the gap from the other side. */
function arrowTile(board, key) {
    const n = Math.round(Math.sqrt(board.length));
    const g = board.indexOf(0);
    const [r, c] = [Math.floor(g / n), g % n];
    const to = { ArrowUp: [r + 1, c], ArrowDown: [r - 1, c], ArrowLeft: [r, c + 1], ArrowRight: [r, c - 1] };
    const t = to[key];
    if (!t || t[0] < 0 || t[0] >= n || t[1] < 0 || t[1] >= n)
        return -1;
    return t[0] * n + t[1];
}
/** A shuffled board reached by `moves` random slides from the solved one, so it can always be solved; never solved
 *  itself and never sliding a tile straight back. `rnd` returns 0–1. */
function shuffleBoard(n, moves, rnd = Math.random) {
    let b = solvedBoard(n);
    const k = Math.round(Math.sqrt(b.length));
    let last = -1;
    const total = clamp(Math.round(fin(moves, 80)), 1, 2000);
    for (let s = 0; s < total || isSolved(b); s++) {
        const g = b.indexOf(0);
        const near = [g - k, g + k, g % k ? g - 1 : -1, (g + 1) % k ? g + 1 : -1].filter((i) => i >= 0 && i < b.length && i !== last);
        const pick = near[Math.min(near.length - 1, Math.floor(clamp(rnd(), 0, 0.999999) * near.length))];
        last = g;
        b = slide(b, pick);
        if (s > total + 50)
            break;
    }
    return b;
}
/** A small seeded random source (mulberry32): the same seed gives the same numbers, 0–1. */
function seeded(seed) {
    let a = Math.round(fin(seed, 1)) >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/** How many tiles are already in their place (the gap doesn't count). */
const tilesHome = (board) => board.filter((v, i) => v !== 0 && v === i + 1).length;
/* ---------------------------------------------------------------- protractor */
/** The angle (0–180°) of a point at `dx`, `dy` from the centre of a protractor, measured anticlockwise from the right
 *  (screen y grows down; points below the base line clamp to the nearer end). */
function protractorAngle(dx, dy) {
    const x = fin(dx, 1);
    const y = fin(dy, 0);
    if (y > 0 && Math.abs(y) > 1e-9)
        return x >= 0 ? 0 : 180;
    // -0 would put a point on the base line's left end at −180° instead of 180°
    const a = (Math.atan2(y === 0 ? 0 : -y, x) * 180) / Math.PI;
    return r2(clamp(a, 0, 180));
}
/** Snaps an angle to `step` degrees inside 0–180. */
const snapAngle = (a, step = 1) => {
    const s = Math.max(0.01, fin(step, 1));
    return r2(clamp(Math.round(fin(a, 0) / s) * s, 0, 180));
};
/** What kind of angle it is. */
const angleKind = (a) => {
    const v = fin(a, 0);
    if (v <= 0)
        return 'zero';
    if (v < 90)
        return 'acute';
    if (v === 90)
        return 'right';
    if (v < 180)
        return 'obtuse';
    return 'straight';
};
/* ---------------------------------------------------------------- zipper */
/** How far apart (0–1) the two teeth of pair `i` of `count` stand when the slider is at `progress` (0 closed, 1 open):
 *  pairs above the slider are open, and the few just above it part along a V. */
function zipperGap(progress, i, count, spread = 4) {
    const n = Math.max(1, Math.round(fin(count, 16)));
    const at = clamp(fin(progress, 0), 0, 1) * n;
    const behind = at - (fin(i, 0) + 0.5);
    if (behind <= 0)
        return 0;
    return r2(clamp(behind / Math.max(0.5, fin(spread, 4)), 0, 1));
}
/** Where the slider settles when let go: past `commit` it runs to the end, otherwise back to closed. */
const zipperSettle = (progress, commit = 0.85) => (clamp(fin(progress, 0), 0, 1) >= clamp(fin(commit, 0.85), 0, 1) ? 1 : 0);
/* ---------------------------------------------------------------- bookshelf */
/** A stable small hash of a string (FNV-1a), so a title always gets the same spine. */
const hashText = (s) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
};
/** How a book looks on the shelf: height (0.72–1 of the shelf), thickness (px), hue (0–359) and a band on the spine. */
function spineLook(title) {
    const h = hashText(String(title ?? ''));
    return { height: r2(0.72 + ((h % 29) / 28) * 0.28), width: 26 + ((h >>> 5) % 16), hue: (h >>> 9) % 360, band: ((h >>> 17) & 1) === 1 };
}
/** How far a book leans (degrees) when the one at `open` is pulled out: its neighbours tip into the gap. */
const spineLean = (i, open) => {
    if (open < 0 || i === open)
        return 0;
    if (i === open - 1)
        return 4;
    if (i === open + 1)
        return -4;
    return 0;
};
/* ---------------------------------------------------------------- chess clock */
/** The time on a chess clock face: m:ss, h:mm:ss over an hour, and tenths under ten seconds. */
function clockFace(ms) {
    const t = Math.max(0, fin(ms, 0));
    if (t < 10000)
        return (Math.floor(t / 100) / 10).toFixed(1);
    const s = Math.floor(t / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
/** Parses `"5+3"` (minutes plus seconds added per move) or `"90s"`: the base time and the increment in ms. */
function parseControl(text) {
    const m = /^\s*(\d+(?:\.\d+)?)\s*(s|m)?\s*(?:\+\s*(\d+(?:\.\d+)?))?\s*$/i.exec(String(text ?? ''));
    if (!m)
        return { base: 300000, inc: 0 };
    const base = Number(m[1]) * (m[2]?.toLowerCase() === 's' ? 1000 : 60000);
    return { base: clamp(Math.round(base), 1000, 36000000), inc: clamp(Math.round(Number(m[3] ?? 0) * 1000), 0, 600000) };
}
/* ---------------------------------------------------------------- spirit level */
/** Where the bubble sits along the vial (−1…1) for a tilt of `angle` degrees: it runs to the high end, all the way at
 *  `range` degrees. */
const bubbleAt = (angle, range = 10) => r2(clamp(-fin(angle, 0) / Math.max(0.1, fin(range, 10)), -1, 1));
/** Whether a tilt counts as level. */
const isLevel = (angle, tolerance = 0.5) => Math.abs(fin(angle, 0)) <= Math.max(0, fin(tolerance, 0.5));
/** The tilt from a device's orientation: `beta` and `gamma` from `deviceorientation`, with the screen turned `turn`°.
 *  A level lying along the screen's long edge reads `gamma` in portrait and `beta` in landscape. */
function deviceTilt(beta, gamma, turn = 0) {
    const t = mod(Math.round(fin(turn, 0) / 90) * 90, 360);
    const b = fin(beta, 0);
    const g = fin(gamma, 0);
    const v = t === 0 ? g : t === 90 ? -b : t === 180 ? -g : b;
    return r2(clamp(v, -90, 90));
}

exports.KEY_ROW = KEY_ROW;
exports.abacusDigits = abacusDigits;
exports.abacusValue = abacusValue;
exports.angleKind = angleKind;
exports.arrowTile = arrowTile;
exports.beadTouch = beadTouch;
exports.beamTilt = beamTilt;
exports.bitText = bitText;
exports.bitsOf = bitsOf;
exports.bubbleAt = bubbleAt;
exports.canSlide = canSlide;
exports.clockFace = clockFace;
exports.deviceTilt = deviceTilt;
exports.gearPath = gearPath;
exports.gearPhase = gearPhase;
exports.gearRadius = gearRadius;
exports.gearRatios = gearRatios;
exports.hashText = hashText;
exports.isBlack = isBlack;
exports.isLevel = isLevel;
exports.isSolved = isSolved;
exports.keyLayout = keyLayout;
exports.lockMatch = lockMatch;
exports.noteFreq = noteFreq;
exports.noteName = noteName;
exports.panSums = panSums;
exports.parseControl = parseControl;
exports.parseNote = parseNote;
exports.parseTeeth = parseTeeth;
exports.parseWeights = parseWeights;
exports.protractorAngle = protractorAngle;
exports.rodBeads = rodBeads;
exports.seeded = seeded;
exports.shuffleBoard = shuffleBoard;
exports.slide = slide;
exports.snapAngle = snapAngle;
exports.solvedBoard = solvedBoard;
exports.spineLean = spineLean;
exports.spineLook = spineLook;
exports.tilesHome = tilesHome;
exports.valueOfBits = valueOfBits;
exports.wheelDrag = wheelDrag;
exports.wheelStep = wheelStep;
exports.zipperGap = zipperGap;
exports.zipperSettle = zipperSettle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/bench-kit-31-DAB5m6G6.cjs.map