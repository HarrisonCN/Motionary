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

var css = ":is(usa-piano-keys,mo-piano-keys,usa-abacus,mo-abacus,usa-combination-lock,mo-combination-lock,usa-dip-switch,mo-dip-switch,usa-sliding-puzzle,mo-sliding-puzzle,usa-protractor,mo-protractor,usa-chess-clock,mo-chess-clock){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}:is(usa-balance-scale,mo-balance-scale,usa-gear-train,mo-gear-train,usa-zipper,mo-zipper,usa-bookshelf,mo-bookshelf,usa-spirit-level,mo-spirit-level){display:block;min-width:0}.usa-bench{--mk-ink:var(--mo-kit-ink,#26282c);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#2f6fde);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 55%,transparent);--mk-radius:var(--mo-kit-radius,18px);--mk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--mk-ink) 45%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--ok:#2f9e5b;box-sizing:border-box;color:var(--mk-ink);font:inherit;-webkit-tap-highlight-color:transparent}.usa-bench *,.usa-bench *::before,.usa-bench *::after{box-sizing:border-box}:where(.usa-bench button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-bench :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-bench [disabled],.usa-bench[data-disabled]{cursor:not-allowed}.usa-bench[data-disabled]{opacity:.55}.usa-bench-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-bench-pill{padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.78em;line-height:1.3}.usa-bench-pill[aria-pressed=\"true\"]{background:var(--mk-ink);color:var(--mk-paper)}.usa-bench-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-piano{--kw:var(--usa-piano-key,34px);position:relative;display:block;width:calc(var(--whites) * var(--kw));max-width:100%;height:var(--usa-piano-height,132px);padding:0;border-radius:8px 8px 10px 10px;background:#121315;box-shadow:0 0 0 4px #121315,var(--mk-shadow);touch-action:none;user-select:none;-webkit-user-select:none}.usa-piano-key{position:absolute;top:0;left:calc(var(--x) / var(--whites) * 100%);width:calc(100% / var(--whites));height:100%;border-radius:0 0 6px 6px;background:linear-gradient(#f4f4f2,#fff 70%,#eceae5);box-shadow:inset 0 -6px 0 #d9d6cf,inset -1px 0 0 #b8b5ad;transform-origin:50% 0;transition:transform .06s,box-shadow .06s,background .06s}.usa-piano-key[data-down]{transform:perspective(400px) rotateX(-3deg);box-shadow:inset 0 -2px 0 #d9d6cf,inset -1px 0 0 #b8b5ad;background:linear-gradient(#e9eef8,#f3f6fc 70%,#e2e8f4)}.usa-piano-black{z-index:1;width:calc(60% / var(--whites));left:calc((var(--x) + .5) / var(--whites) * 100%);height:62%;border-radius:0 0 4px 4px;background:linear-gradient(#2a2b2e,#0e0f10);box-shadow:inset 0 -5px 0 #000,inset 1px 0 0 #3c3d41}.usa-piano-black[data-down]{background:linear-gradient(#1f2533,#0b0d12);box-shadow:inset 0 -2px 0 #000}.usa-piano-c{position:absolute;bottom:10px;left:0;right:0;text-align:center;font-size:10px;color:#8e8a80;pointer-events:none}.usa-piano[data-disabled] .usa-piano-key{cursor:not-allowed}.usa-abacus{display:inline-grid;gap:10px;justify-items:center}.usa-abacus-frame{--bead:var(--usa-abacus-bead,22px);position:relative;display:grid;grid-template-columns:repeat(var(--rods),calc(var(--bead) * 1.55));padding:10px 12px;border-radius:10px;border:10px solid var(--usa-abacus-frame,#6b4126);background:color-mix(in srgb,var(--usa-abacus-frame,#6b4126) 12%,#f6efe3);box-shadow:var(--mk-shadow)}.usa-abacus-rod{position:relative;height:calc(var(--bead) * 8.4);cursor:pointer;border-radius:6px}.usa-abacus-wire{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:linear-gradient(90deg,#8b8f96,#d7d9dd,#8b8f96)}.usa-abacus-bar{position:absolute;left:0;right:0;top:calc(10px + var(--bead) * 2.4);height:8px;background:var(--usa-abacus-frame,#6b4126);box-shadow:0 1px 0 rgb(255 255 255 / .2) inset}.usa-abacus-bead{position:absolute;left:50%;width:calc(var(--bead) * 1.45);height:calc(var(--bead) * .9);margin-left:calc(var(--bead) * -.725);border-radius:50% / 50%;background:radial-gradient(ellipse at 40% 30%,color-mix(in srgb,var(--usa-abacus-bead-color,#b3472b) 50%,#fff),var(--usa-abacus-bead-color,#b3472b) 55%,color-mix(in srgb,var(--usa-abacus-bead-color,#b3472b) 70%,#000));box-shadow:0 2px 3px rgb(0 0 0 / .3);transition:top .16s cubic-bezier(.3,1.4,.5,1)}.usa-abacus-five{top:0}.usa-abacus-five[data-on]{top:calc(var(--bead) * 1.25)}.usa-abacus-bead[data-bead]:not(.usa-abacus-five){top:calc(var(--bead) * (4.7 + var(--k) * .9))}.usa-abacus-bead[data-bead]:not(.usa-abacus-five)[data-on]{top:calc(var(--bead) * (2.8 + var(--k) * .9))}.usa-abacus-foot{display:flex;gap:12px;align-items:center}.usa-abacus-read{min-width:5ch;font-size:1.25em;font-weight:600;text-align:right}.usa-abacus[data-sweep] .usa-abacus-bead{transition-duration:.32s}.usa-lock{--cell:var(--usa-lock-cell,28px);position:relative;display:inline-grid;justify-items:center;padding-top:calc(var(--cell) * 2.2)}.usa-lock-shackle{position:absolute;top:calc(var(--cell) * .3);width:62%;height:calc(var(--cell) * 2.6);border:7px solid #9aa0a8;border-bottom:0;border-radius:999px 999px 0 0;background:none;transform:translateY(calc(var(--cell) * .35));transition:transform .32s cubic-bezier(.3,1.6,.5,1),border-color .2s}.usa-lock-shackle:disabled{cursor:default}.usa-lock[data-open] .usa-lock-shackle{transform:translateY(calc(var(--cell) * -.55));border-color:var(--ok)}.usa-lock-body{position:relative;z-index:1;display:flex;gap:6px;padding:12px 14px;border-radius:14px;background:linear-gradient(160deg,color-mix(in srgb,var(--usa-lock-body,#c79a3b) 70%,#fff),var(--usa-lock-body,#c79a3b) 55%,color-mix(in srgb,var(--usa-lock-body,#c79a3b) 70%,#000));box-shadow:var(--mk-shadow)}.usa-lock-wheel{position:relative;width:calc(var(--cell) * 1.1);height:calc(var(--cell) * 3);overflow:hidden;border-radius:7px;background:var(--usa-lock-wheel,#1f2125);box-shadow:inset 0 8px 10px -6px #000,inset 0 -8px 10px -6px #000;cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none}.usa-lock-wheel::after{content:'';position:absolute;left:0;right:0;top:var(--cell);height:var(--cell);border-block:1px solid rgb(255 255 255 / .25);pointer-events:none}.usa-lock-strip{position:absolute;left:0;right:0;top:0;display:grid;color:#f2efe6;font-size:calc(var(--cell) * .62);font-weight:700;transform:translateY(calc((var(--d) + 9) * var(--cell) * -1 + var(--rest,0px)));transition:transform .14s cubic-bezier(.3,1.4,.5,1)}.usa-lock-wheel[data-drag] .usa-lock-strip{transition:none}.usa-lock-strip i{display:grid;place-items:center;height:var(--cell);font-style:normal}.usa-balance{--metal:var(--usa-balance-metal,#6f757d);display:grid;gap:14px;justify-items:center;user-select:none;-webkit-user-select:none}.usa-balance-stand{position:relative;width:min(100%,340px);height:170px}.usa-balance-post{position:absolute;left:50%;top:20px;bottom:0;width:8px;margin-left:-4px;border-radius:4px;background:var(--metal)}.usa-balance-post::after{content:'';position:absolute;left:50%;bottom:0;width:120px;height:10px;margin-left:-60px;border-radius:6px;background:var(--metal)}.usa-balance-beam{position:absolute;z-index:1;left:6%;right:6%;top:16px;height:8px;border-radius:4px;background:var(--metal);transform:rotate(var(--tilt,0deg));transition:transform .9s cubic-bezier(.25,1.55,.45,1)}.usa-balance-hang{position:absolute;top:4px;width:0;display:grid;justify-items:center;transform:rotate(calc(var(--tilt,0deg) * -1));transform-origin:0 0;transition:transform .9s cubic-bezier(.25,1.55,.45,1)}.usa-balance-hang[data-side=\"left\"]{left:6%}.usa-balance-hang[data-side=\"right\"]{right:6%}.usa-balance-chain{display:block;width:2px;height:70px;background:var(--metal)}.usa-balance-pan{display:flex;flex-wrap:wrap-reverse;justify-content:center;align-content:flex-start;gap:3px;width:112px;min-height:22px;padding:4px;margin-top:-2px;border-bottom:6px solid var(--metal);border-radius:0 0 60px 60px / 0 0 18px 18px;translate:0 0}.usa-balance-tray{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;min-height:44px;min-width:200px;padding:8px 12px;border-radius:var(--mk-radius);background:var(--mk-soft);border:var(--mk-bw) dashed var(--mk-line)}.usa-balance-weight{display:grid;place-items:end center;width:calc(30px * var(--w));height:calc(36px * var(--w));min-width:22px;min-height:26px;padding-bottom:2px;border-radius:6px 6px 4px 4px;background:linear-gradient(90deg,#a7802e,#f0d27c 40%,#b38a33);color:#3b2a08;font-size:11px;font-weight:700;box-shadow:0 2px 3px rgb(0 0 0 / .3);touch-action:none;transition:translate .2s}.usa-balance-weight::before{content:'';position:absolute;margin-top:-8px;width:40%;height:8px;border-radius:4px 4px 0 0;background:inherit;translate:0 calc(-100% + 2px)}.usa-balance-weight{position:relative}.usa-balance-weight[data-drag]{z-index:5;transition:none;cursor:grabbing;box-shadow:0 10px 18px rgb(0 0 0 / .3)}.usa-balance-box{display:grid;place-items:center;width:40px;height:34px;border-radius:6px;background:#3d4f8f;color:#fff;font-weight:700}.usa-balance-box[data-found]{background:var(--ok)}.usa-balance-read{font-size:.9em}.usa-balance[data-level] .usa-balance-read{color:var(--ok);font-weight:600}.usa-gears{display:grid;gap:10px}.usa-gears-stage{position:relative;width:100%;max-width:640px;margin:auto}.usa-gears-svg{display:block;width:100%;height:auto;max-height:var(--usa-gear-height,220px);overflow:visible}.usa-gear path{fill:var(--usa-gear-metal,#9aa1aa);stroke:color-mix(in srgb,var(--usa-gear-metal,#9aa1aa) 60%,#000);stroke-width:1}.usa-gear-driver path{fill:var(--usa-gear-driver,#d9773b)}.usa-gear-mark{stroke:rgb(0 0 0 / .35);stroke-width:2;stroke-linecap:round}.usa-gear-crank{fill:#2b2d31}.usa-gears-knob{position:absolute;left:var(--x);top:var(--y);width:var(--d);aspect-ratio:1;translate:-50% -50%;border-radius:50%;cursor:grab;touch-action:none}.usa-gears[data-grab] .usa-gears-knob{cursor:grabbing}.usa-gears-read{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:.78em;color:var(--mk-mute)}.usa-gears-read [data-out]{color:var(--mk-ink);font-weight:600}.usa-dip{display:inline-grid;gap:10px;justify-items:center}.usa-dip-block{--s:var(--usa-dip-size,22px);position:relative;padding:18px 10px 8px;border-radius:5px;background:linear-gradient(var(--usa-dip-body,#c8312b),color-mix(in srgb,var(--usa-dip-body,#c8312b) 75%,#000));box-shadow:var(--mk-shadow)}.usa-dip-on{position:absolute;top:3px;left:10px;font:700 9px/1 ui-monospace,monospace;color:#fff;letter-spacing:.08em}.usa-dip-row{display:flex;gap:5px;touch-action:none;user-select:none;-webkit-user-select:none}.usa-dip-sw{display:grid;justify-items:center;gap:3px}.usa-dip-sw::before{content:'';display:block;width:var(--s);height:calc(var(--s) * 1.9);border-radius:3px;background:#2a0f0d;box-shadow:inset 0 2px 3px #000}.usa-dip-rocker{position:absolute;width:calc(var(--s) - 6px);height:calc(var(--s) * .85);margin-top:3px;border-radius:2px;background:linear-gradient(#fff,#d8d8d8);box-shadow:0 1px 1px rgb(0 0 0 / .4);transform:translateY(calc(var(--s) * .95));transition:transform .08s}.usa-dip-sw{position:relative}.usa-dip-sw[data-on] .usa-dip-rocker{transform:none}.usa-dip-num{font:600 9px/1 ui-monospace,monospace;color:#fff}.usa-dip-read{display:flex;gap:12px;font-size:.82em}.usa-dip-hex,.usa-dip-dec{color:var(--mk-mute)}.usa-puzzle{display:inline-grid;gap:10px;justify-items:center}.usa-puzzle-grid{--t:var(--usa-puzzle-tile,58px);position:relative;width:calc(var(--n) * var(--t) + 12px);max-width:100%;aspect-ratio:1;padding:6px;border-radius:14px;background:var(--usa-puzzle-frame,#2b2e34);box-shadow:var(--mk-shadow)}.usa-puzzle-tile{position:absolute;left:calc(6px + var(--c) * (100% - 12px) / var(--n));top:calc(6px + var(--r) * (100% - 12px) / var(--n));width:calc((100% - 12px) / var(--n));height:calc((100% - 12px) / var(--n));padding:3px;font-weight:700;font-size:calc(var(--t) * .34);transition:left .12s ease-out,top .12s ease-out}.usa-puzzle-tile::before{content:'';position:absolute;inset:3px;z-index:-1;border-radius:9px;background:linear-gradient(160deg,color-mix(in srgb,var(--usa-puzzle-tile-color,#f1e4c8) 80%,#fff),var(--usa-puzzle-tile-color,#f1e4c8));box-shadow:inset 0 -3px 0 rgb(0 0 0 / .14)}.usa-puzzle-tile{z-index:0;color:#3b3226;isolation:isolate}.usa-puzzle-tile[data-home]{color:#1f6b3c}.usa-puzzle-tile[data-nope]{animation:usa-puzzle-nope .22s}@keyframes usa-puzzle-nope{25%{translate:-3px 0}75%{translate:3px 0}}.usa-puzzle[data-solved] .usa-puzzle-grid{box-shadow:0 0 0 3px var(--ok),var(--mk-shadow)}.usa-puzzle[data-shuffling] .usa-puzzle-tile{transition-duration:.28s}.usa-puzzle-bar{display:flex;gap:12px;align-items:center;font-size:.82em}.usa-protractor{display:inline-grid;gap:8px;justify-items:center;width:var(--usa-protractor-width,300px);max-width:100%}.usa-protractor-face{position:relative;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}.usa-protractor-svg{display:block;width:100%;height:auto;overflow:visible}.usa-protractor-disc{fill:color-mix(in srgb,var(--usa-protractor-plastic,#9fd3ff) 28%,transparent);stroke:color-mix(in srgb,var(--usa-protractor-plastic,#9fd3ff) 80%,#000);stroke-width:1}.usa-protractor-sweep{fill:color-mix(in srgb,var(--usa-protractor-arm,#e2553b) 16%,transparent)}.usa-protractor-tick{stroke:#2b4258;stroke-width:.8}.usa-protractor-num{font:600 8px ui-monospace,monospace;fill:#2b4258;text-anchor:middle}.usa-protractor-base{stroke:#2b4258;stroke-width:1.2}.usa-protractor-arc{fill:none;stroke:var(--usa-protractor-arm,#e2553b);stroke-width:2}.usa-protractor-arm{stroke:var(--usa-protractor-arm,#e2553b);stroke-width:3;stroke-linecap:round}.usa-protractor-pin{fill:#2b4258}.usa-protractor-handle{position:absolute;left:var(--hx);top:var(--hy);width:26px;height:26px;translate:-50% -50%;border-radius:50%;background:var(--usa-protractor-arm,#e2553b);box-shadow:0 2px 6px rgb(0 0 0 / .3);cursor:grab}.usa-protractor[data-drag] .usa-protractor-handle{cursor:grabbing;scale:1.1}.usa-protractor-read{display:flex;gap:10px;align-items:baseline}.usa-protractor-deg{font-size:1.5em;font-weight:700}.usa-protractor-kind{color:var(--mk-mute);font-size:.85em}.usa-protractor[data-kind=\"right\"] .usa-protractor-kind{color:var(--ok);font-weight:600}.usa-zip{position:relative;display:block;height:var(--usa-zip-height,220px);border-radius:var(--mk-radius);overflow:hidden;background:var(--mk-soft);--fab:var(--usa-zip-fabric,#2f4f6f)}.usa-zip-inside{position:absolute;inset:0;padding:18px;overflow:auto}.usa-zip-flap{position:absolute;top:0;bottom:0;width:50%;background:repeating-linear-gradient(45deg,var(--fab) 0 6px,color-mix(in srgb,var(--fab) 88%,#000) 6px 7px);transition:translate .35s cubic-bezier(.3,1,.4,1)}.usa-zip-left{left:0;clip-path:polygon(0 0,calc(100% - var(--p) * 40%) 0,100% calc(var(--p) * 100%),100% 100%,0 100%)}.usa-zip-right{right:0;clip-path:polygon(calc(var(--p) * 40%) 0,100% 0,100% 100%,0 100%,0 calc(var(--p) * 100%))}.usa-zip[data-open] .usa-zip-left{translate:-100% 0}.usa-zip[data-open] .usa-zip-right{translate:100% 0}.usa-zip-track{position:absolute;left:50%;top:0;bottom:0;width:0;display:grid;grid-template-rows:repeat(var(--teeth),1fr);pointer-events:none}.usa-zip-pair{position:relative}.usa-zip-pair i{position:absolute;top:15%;width:7px;height:70%;border-radius:2px;background:var(--usa-zip-teeth,#d9d2c4);transition:translate .12s}.usa-zip-pair i:first-child{right:0;translate:calc(var(--gap) * -40px) 0}.usa-zip-pair i:last-child{left:0;translate:calc(var(--gap) * 40px) 0}.usa-zip-pair:nth-child(even) i{top:45%}.usa-zip[data-open] .usa-zip-pair i{opacity:0}.usa-zip-pull{position:absolute;left:50%;top:calc(var(--p) * (100% - 44px));width:22px;height:44px;translate:-50% 0;border-radius:6px 6px 11px 11px;background:linear-gradient(90deg,#8d9299,#e4e6ea,#8d9299);box-shadow:0 3px 6px rgb(0 0 0 / .35);cursor:grab;touch-action:none}.usa-zip-pull::after{content:'';position:absolute;left:50%;bottom:6px;width:8px;height:14px;margin-left:-4px;border-radius:4px;background:rgb(0 0 0 / .3)}.usa-zip[data-drag] .usa-zip-pull{cursor:grabbing}.usa-zip[data-open] .usa-zip-pull{opacity:.85}.usa-shelf{display:block;margin-bottom:14px}.usa-shelf-row{display:flex;align-items:flex-end;gap:3px;height:var(--usa-shelf-height,170px);padding:0 10px;overflow-x:auto;overflow-y:visible}.usa-shelf-book{position:relative;flex:none;width:var(--w);height:calc(var(--h) * 100%);border-radius:3px 3px 1px 1px;background:linear-gradient(90deg,hsl(var(--hue) 45% 30%),hsl(var(--hue) 50% 42%) 30%,hsl(var(--hue) 45% 34%));color:hsl(var(--hue) 40% 92%);transform-origin:50% 100%;rotate:var(--lean,0deg);transition:translate .3s cubic-bezier(.3,1.4,.5,1),rotate .3s}.usa-shelf-book[data-band]::before{content:'';position:absolute;left:0;right:0;top:14%;height:8px;background:hsl(calc(var(--hue) + 40) 60% 70%)}.usa-shelf-title{position:absolute;inset:24% 0 10%;writing-mode:vertical-rl;font-size:11px;font-weight:600;letter-spacing:.04em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:grid;place-items:center}.usa-shelf-book[data-out]{translate:0 -18px;rotate:-6deg;box-shadow:0 10px 16px -8px rgb(0 0 0 / .45)}.usa-shelf-end{flex:none;width:10px;height:60%;border-radius:2px;background:color-mix(in srgb,var(--usa-shelf-wood,#8b5a33) 70%,#000)}.usa-shelf-board{display:block;height:12px;border-radius:3px;background:linear-gradient(var(--usa-shelf-wood,#8b5a33),color-mix(in srgb,var(--usa-shelf-wood,#8b5a33) 70%,#000));box-shadow:var(--mk-shadow)}.usa-shelf-page{display:block;margin-top:12px;padding:14px 16px;border-radius:var(--mk-radius);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);animation:usa-shelf-open .25s ease-out}.usa-shelf-page[hidden]{display:none}@keyframes usa-shelf-open{from{opacity:0;translate:0 -6px}}.usa-clock{display:inline-grid;grid-template-columns:1fr 1fr;gap:6px 10px;padding:12px;border-radius:16px;background:var(--usa-clock-body,#2d2620);box-shadow:var(--mk-shadow)}.usa-clock-side{display:grid;gap:6px;justify-items:center;min-width:110px}.usa-clock-plunger{width:56px;height:18px;border-radius:8px 8px 3px 3px;background:linear-gradient(#e7e3dc,#b8b2a7);box-shadow:0 4px 0 #6b6358;transition:transform .06s,box-shadow .06s}.usa-clock-side:not([data-running]) .usa-clock-plunger{transform:translateY(4px);box-shadow:0 0 0 #6b6358}.usa-clock-face{padding:8px 10px;min-width:100%;border-radius:8px;background:var(--usa-clock-face,#f3efe6);color:#211d19;font-size:1.6em;font-weight:700;text-align:center;transition:background .2s}.usa-clock-side[data-running] .usa-clock-face{background:#fff8d6;box-shadow:0 0 0 2px #f2c14e}.usa-clock-side[data-running][data-low] .usa-clock-face{color:#c0392b}.usa-clock-side[data-flag] .usa-clock-face{background:#c0392b;color:#fff}.usa-clock-name{font-size:.75em;color:#d9d0c3}.usa-clock-bar{grid-column:1 / -1;display:flex;gap:8px;justify-content:center}.usa-level{display:grid;gap:10px;justify-items:center;padding:16px 0}.usa-level-bar{position:relative;display:flex;align-items:center;justify-content:space-between;width:var(--usa-level-width,320px);max-width:100%;height:44px;padding:0 8px;border-radius:6px;background:linear-gradient(var(--usa-level-body,#e9b92a),color-mix(in srgb,var(--usa-level-body,#e9b92a) 75%,#000));box-shadow:var(--mk-shadow);rotate:var(--tilt,0deg);transition:rotate .12s;touch-action:none;cursor:ns-resize}.usa-level-grip{width:34px;height:24px;border-radius:4px;background:repeating-linear-gradient(90deg,rgb(0 0 0 / .25) 0 2px,transparent 2px 5px)}.usa-level-vial{position:relative;width:42%;height:22px;border-radius:11px;overflow:hidden;background:linear-gradient(color-mix(in srgb,var(--usa-level-liquid,#c7e85a) 70%,#fff),var(--usa-level-liquid,#c7e85a));box-shadow:inset 0 0 0 2px rgb(0 0 0 / .35)}.usa-level-line{position:absolute;top:0;bottom:0;left:calc(50% - 16px);width:2px;background:rgb(0 0 0 / .55)}.usa-level-line-r{left:calc(50% + 14px)}.usa-level-bubble{position:absolute;top:3px;left:calc(50% + var(--b,0) * (50% - 16px));width:28px;height:16px;margin-left:-14px;border-radius:50%;background:radial-gradient(ellipse at 40% 30%,#fff,rgb(255 255 255 / .55));transition:left .5s cubic-bezier(.2,.8,.3,1.15)}.usa-level[data-level] .usa-level-vial{box-shadow:inset 0 0 0 2px var(--ok),0 0 12px color-mix(in srgb,var(--ok) 60%,transparent)}.usa-level-read{display:flex;gap:10px;align-items:center}.usa-level-deg{font-weight:700}.usa-level-word{color:var(--mk-mute);font-size:.85em}.usa-level[data-level] .usa-level-word{color:var(--ok);font-weight:600}@media (prefers-reduced-motion:reduce){.usa-bench,.usa-bench *{transition:none !important;animation:none !important}}";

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
exports.css = css;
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
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/chunks/bench-kit-31-A4ogXzER.cjs.map