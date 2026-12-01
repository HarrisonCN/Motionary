'use strict';

/**
 * 17.21 helpers shared by the parts inspired by public posts on X (ascii-print, dither-gradient, flashlight-tabs,
 * edge-glow, contents-island, stretch-dots). Pure functions with no DOM access, so they are easy to test. The posts
 * that inspired each part are listed in docs/inspired-parts-17-21.md and on showcase/inspired.html; these are original
 * implementations of the ideas, with no code, art or wording taken from them.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const r3 = (n) => Math.round(n * 1000) / 1000;
/* ---------------------------------------------------------------- ascii */
/** The default character ramp, from empty to dense. */
const ASCII_RAMP = ' .:-=+*#%@';
/** A ramp of 2 to 70 distinct characters (line breaks and tabs dropped, order kept); anything shorter falls back to `ASCII_RAMP`. */
function parseRamp(text) {
    const out = [];
    for (const ch of String(text ?? '').replace(/[\r\n\t]/g, ''))
        if (!out.includes(ch) && out.length < 70)
            out.push(ch);
    return out.length >= 2 ? out.join('') : ASCII_RAMP;
}
/** The character of `ramp` for a brightness `luma` (0 empty – 1 dense). */
function charFor(luma, ramp = ASCII_RAMP) {
    const r = ramp.length >= 2 ? ramp : ASCII_RAMP;
    return r[Math.round(clamp(fin(luma, 0), 0, 1) * (r.length - 1))];
}
/**
 * How many rows of characters cover a source `aspect` (height / width) at `cols` columns. A monospace cell is about
 * 0.6 as wide as it is tall at `line-height: 1`, so a square takes 0.6 × cols rows. 4 to 200 rows.
 */
function asciiRows(cols, aspect, cell = 0.6) {
    return clamp(Math.round(clamp(fin(cols, 64), 8, 240) * clamp(fin(aspect, 1), 0.05, 20) * clamp(fin(cell, 0.6), 0.2, 2)), 4, 200);
}
/** A stable pseudo-random number in [0, 1) for an integer `n`. */
function hash01(n) {
    let x = Math.floor(fin(n, 0)) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
}
/** The built-in scenes an ASCII print can show without an image. */
const ASCII_SCENES = ['orb', 'waves'];
/**
 * Brightness (0–1) of a built-in scene at (`u`, `v`) in a unit square (0,0 top left) at time `t` seconds. `orb`: a
 * lit sphere with a light circling it and a soft highlight. `waves`: the interference of two ripples.
 */
function sceneLuma(scene, u, v, t = 0) {
    const x = (fin(u, 0.5) - 0.5) * 2;
    const y = (fin(v, 0.5) - 0.5) * 2;
    const time = fin(t, 0);
    if (scene === 'waves') {
        const d1 = Math.hypot(x + 0.45, y + 0.3);
        const d2 = Math.hypot(x - 0.5, y - 0.35);
        const w = Math.sin(d1 * 11 - time * 2.2) + Math.sin(d2 * 9 - time * 1.7);
        return clamp(0.5 + w * 0.25 - Math.hypot(x, y) * 0.12, 0, 1);
    }
    const r = 0.86;
    const r2 = (x * x + y * y) / (r * r);
    if (r2 > 1)
        return clamp(0.06 - (Math.sqrt(r2) - 1) * 0.2, 0, 1);
    const nz = Math.sqrt(1 - r2);
    const nx = x / r;
    const ny = y / r;
    const a = time * 0.7;
    let lx = Math.cos(a) * 0.75;
    let ly = -0.55;
    let lz = 0.45 + Math.sin(a) * 0.25;
    const len = Math.hypot(lx, ly, lz);
    lx /= len;
    ly /= len;
    lz /= len;
    const diffuse = Math.max(0, nx * lx + ny * ly + nz * lz);
    // Blinn highlight towards a viewer straight in front
    const hx = lx;
    const hy = ly;
    const hz = lz + 1;
    const hl = Math.hypot(hx, hy, hz);
    const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 28);
    return clamp(0.05 + diffuse * 0.8 + spec * 0.5, 0, 1);
}
/** Rows of fresh, still-changing characters behind the print head. */
const PRINT_TAIL_ROWS = 2;
/**
 * State of the character at `row`, `col` while a print is `progress` (0–1) through a grid of `rows` × `cols`: the
 * head lays characters down left to right, line by line, and the last `PRINT_TAIL_ROWS` lines are still flickering.
 * 0 = not printed yet, 1 = printed but still changing, 2 = settled.
 */
function printState(row, col, progress, rows, cols) {
    const p = clamp(fin(progress, 1), 0, 1);
    if (p >= 1)
        return 2;
    const c = Math.max(1, Math.floor(fin(cols, 1)));
    const n = Math.max(1, Math.floor(fin(rows, 1))) * c;
    const tail = PRINT_TAIL_ROWS * c;
    const head = p * (n + tail);
    const k = Math.floor(fin(row, 0)) * c + Math.floor(fin(col, 0));
    if (k >= head)
        return 0;
    return head - k < tail ? 1 : 2;
}
/** Fraction (0–1) of the grid's height the print head has reached. */
function printHead(progress, rows) {
    const n = Math.max(1, Math.floor(fin(rows, 1)));
    return clamp((clamp(fin(progress, 1), 0, 1) * (n + PRINT_TAIL_ROWS)) / n, 0, 1);
}
/**
 * One frame of ASCII art: `sample(u, v)` gives the brightness at the centre of each cell, `progress` the print (1 =
 * done), `seed` varies the flickering characters behind the head from frame to frame. `invert` maps bright to empty
 * (dark text on a light ground). Rows are joined with line breaks.
 */
function asciiFrame(sample, cols, rows, ramp = ASCII_RAMP, progress = 1, seed = 0, invert = false) {
    const c = clamp(Math.floor(fin(cols, 64)), 1, 400);
    const r = clamp(Math.floor(fin(rows, 32)), 1, 400);
    const chars = ramp.length >= 2 ? ramp : ASCII_RAMP;
    const lines = [];
    for (let y = 0; y < r; y++) {
        let line = '';
        for (let x = 0; x < c; x++) {
            const state = printState(y, x, progress, r, c);
            if (state === 0) {
                line += ' ';
                continue;
            }
            let l = clamp(fin(sample((x + 0.5) / c, (y + 0.5) / r), 0), 0, 1);
            if (invert)
                l = 1 - l;
            if (state === 1)
                line += chars[1 + Math.floor(hash01(seed * 7919 + y * c + x) * (chars.length - 1))] ?? chars[chars.length - 1];
            else
                line += charFor(l, chars);
        }
        lines.push(line);
    }
    return lines.join('\n');
}
/** Relative brightness (0–1) of an 8-bit RGBA pixel; transparent pixels count as empty. */
function pixelLuma(r, g, b, a = 255) {
    const l = ((0.2126 * fin(r, 0) + 0.7152 * fin(g, 0) + 0.0722 * fin(b, 0)) / 255) * (clamp(fin(a, 255), 0, 255) / 255);
    // 4 decimals: the weights do not add up to exactly 1 in floating point (white would read 0.9999999999999999)
    return clamp(Math.round(l * 10000) / 10000, 0, 1);
}
/* ---------------------------------------------------------------- dither */
/** The ordered-dither (Bayer) matrix of size 2, 4 or 8 as thresholds in (0, 1), row by row. */
function bayerMatrix(size) {
    const n = size >= 8 ? 8 : size >= 4 ? 4 : 2;
    let m = [0, 2, 3, 1];
    let k = 2;
    while (k < n) {
        const next = new Array(4 * k * k);
        for (let y = 0; y < k; y++)
            for (let x = 0; x < k; x++) {
                const v = 4 * m[y * k + x];
                next[y * 2 * k + x] = v;
                next[y * 2 * k + x + k] = v + 2;
                next[(y + k) * 2 * k + x] = v + 3;
                next[(y + k) * 2 * k + x + k] = v + 1;
            }
        m = next;
        k *= 2;
    }
    return m.map((v) => (v + 0.5) / (n * n));
}
/** Threshold of the `size` matrix at pixel (`x`, `y`). */
function bayerAt(x, y, size, matrix = bayerMatrix(size)) {
    const n = Math.round(Math.sqrt(matrix.length)) || 2;
    const i = ((Math.floor(fin(x, 0)) % n) + n) % n;
    const j = ((Math.floor(fin(y, 0)) % n) + n) % n;
    return matrix[j * n + i];
}
/**
 * Which of `count` palette colours a gradient position `t` (0–1) shows at a pixel whose dither threshold is
 * `threshold`: between two neighbouring colours, a pixel takes the next one when the remainder passes its threshold.
 */
function ditherPick(t, count, threshold) {
    const k = Math.max(1, Math.floor(fin(count, 1)));
    if (k === 1)
        return 0;
    const s = clamp(fin(t, 0), 0, 1) * (k - 1);
    const i = Math.floor(s);
    if (i >= k - 1)
        return k - 1;
    return s - i > fin(threshold, 0.5) ? i + 1 : i;
}
/** The default dither palette (night, violet, ember, sand). */
const DITHER_COLORS = ['#0d0b1f', '#4b2bd6', '#ff6a3d', '#ffd9a0'];
/** Split a colour list on commas outside parentheses: `"#000, rgb(1, 2, 3)"` → 2 colours; 2 to 8, else the default. */
function parseColorList(text, fallback = DITHER_COLORS) {
    const out = [];
    let depth = 0;
    let cur = '';
    for (const ch of String(text ?? '')) {
        if (ch === '(')
            depth++;
        if (ch === ')')
            depth = Math.max(0, depth - 1);
        if (ch === ',' && !depth) {
            if (cur.trim())
                out.push(cur.trim());
            cur = '';
        }
        else
            cur += ch;
    }
    if (cur.trim())
        out.push(cur.trim());
    return out.length >= 2 ? out.slice(0, 8) : [...fallback];
}
/** `#rgb`, `#rrggbb` (alpha ignored) or `rgb()` / `rgba()` as [r, g, b]; anything else is null. */
function parseRgb(color) {
    const s = String(color ?? '').trim().toLowerCase();
    let m = /^#([0-9a-f]{3,4})$/.exec(s);
    if (m)
        return [0, 1, 2].map((i) => parseInt(m[1][i] + m[1][i], 16));
    m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(s);
    if (m)
        return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
    if (m)
        return [m[1], m[2], m[3]].map((v) => clamp(Math.round(Number(v)), 0, 255));
    return null;
}
/** The gradient shapes a dither gradient can draw. */
const DITHER_SHAPES = ['linear', 'radial', 'conic'];
const pingpong = (x) => {
    const m = ((x % 2) + 2) % 2;
    return m > 1 ? 2 - m : m;
};
/**
 * Gradient position (0–1) at pixel (`x`, `y`) of a `w` × `h` field. `linear` runs along `angle` degrees (CSS
 * convention: 0 = to top, 90 = to right), `radial` from the centre out, `conic` round the centre from `angle`.
 * `phase` drifts the bands (they bounce back at the ends, so the field never jumps) and adds a soft warp.
 */
function gradientAt(shape, x, y, w, h, angle = 180, phase = 0) {
    const W = Math.max(1, fin(w, 1));
    const H = Math.max(1, fin(h, 1));
    const px = fin(x, 0) - W / 2;
    const py = fin(y, 0) - H / 2;
    const ph = fin(phase, 0);
    const a = (fin(angle, 180) * Math.PI) / 180;
    let t;
    if (shape === 'radial')
        t = Math.hypot(px, py) / (Math.hypot(W, H) / 2);
    else if (shape === 'conic') {
        const turn = (Math.atan2(px, -py) - a) / (Math.PI * 2);
        t = 1 - Math.abs((((turn % 1) + 1) % 1) * 2 - 1);
    }
    else {
        const dx = Math.sin(a);
        const dy = -Math.cos(a);
        const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2 || 1;
        t = 0.5 + (px * dx + py * dy) / (2 * half);
    }
    if (ph)
        t = pingpong(t + ph * 0.25 + Math.sin((fin(y, 0) / H) * 5 + ph * 2) * 0.04 + Math.cos((fin(x, 0) / W) * 4 - ph * 1.3) * 0.03);
    return clamp(t, 0, 1);
}
/* ---------------------------------------------------------------- edge glow */
/** The states of an assistant edge glow. */
const GLOW_STATES = ['idle', 'listening', 'thinking', 'speaking'];
/** A valid glow state, else `idle`. */
function parseGlowState(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return GLOW_STATES.includes(s) ? s : 'idle';
}
/** The default glow colours (an original palette: violet, cyan, rose, amber). */
const GLOW_COLORS = ['#8b5cf6', '#22d3ee', '#f472b6', '#fbbf24'];
/**
 * Follow a level towards `target` over `dt` ms the way a VU meter does: quick to rise (`attack` ms), slower to fall
 * (`release` ms).
 */
function envelope(current, target, dt, attack = 60, release = 260) {
    const c = fin(current, 0);
    const t = clamp(fin(target, 0), 0, 1);
    const tau = Math.max(1, t > c ? fin(attack, 60) : fin(release, 260));
    const k = 1 - Math.exp(-Math.max(0, fin(dt, 16)) / tau);
    return r3(c + (t - c) * k);
}
/**
 * How a glow looks for a state and a level (0–1): `opacity` of the whole glow, `spread` (px the haze reaches out),
 * `turn` (seconds per lap of the colours) and `inner` (strength of the inner glow).
 */
function glowLook(state, level = 0) {
    const l = clamp(fin(level, 0), 0, 1);
    switch (parseGlowState(state)) {
        case 'listening':
            return { opacity: r3(0.7 + l * 0.3), spread: Math.round(14 + l * 26), turn: 5, inner: r3(0.35 + l * 0.6) };
        case 'thinking':
            return { opacity: 0.85, spread: 18, turn: 1.6, inner: 0.45 };
        case 'speaking':
            return { opacity: r3(0.75 + l * 0.25), spread: Math.round(12 + l * 34), turn: 3.2, inner: r3(0.3 + l * 0.7) };
        default:
            return { opacity: 0, spread: 8, turn: 8, inner: 0 };
    }
}
/* ---------------------------------------------------------------- contents island */
/** How far (0–1) a box of `view` px showing `top` px of `height` px of content has been read; content that fits counts as read. */
function readProgress(top, height, view) {
    const max = fin(height, 0) - fin(view, 0);
    if (!(max > 0.5))
        return 1;
    return r3(clamp(fin(top, 0) / max, 0, 1));
}
/**
 * The section being read: the last one whose top (`tops`, in px from the top of the content, in order) is at or
 * above `y + offset`; the first section before any is reached, and the last once `progress` reaches 1. -1 for none.
 */
function sectionInView(tops, y, offset = 80, progress = 0) {
    if (!tops.length)
        return -1;
    if (fin(progress, 0) >= 1)
        return tops.length - 1;
    const line = fin(y, 0) + fin(offset, 80);
    let k = 0;
    for (let i = 0; i < tops.length; i++)
        if (fin(tops[i], 0) <= line)
            k = i;
    return k;
}
/** `0.426` → `"43%"`. */
function percentText(p) {
    return `${Math.round(clamp(fin(p, 0), 0, 1) * 100)}%`;
}
/* ---------------------------------------------------------------- stretch dots */
/**
 * How centred a slide is (0–1): 1 when its centre is on the viewport's centre, falling to 0 one slide `size` away.
 */
function slideFocus(center, viewCenter, size) {
    const s = Math.max(1, fin(size, 1));
    return r3(clamp(1 - Math.abs(fin(center, 0) - fin(viewCenter, 0)) / s, 0, 1));
}
/** The flex-grow of a dot whose slide is `focus` centred: 1 at rest up to `stretch` (1–8) for the slide in view. */
function dotGrow(focus, stretch = 3) {
    return r3(1 + (clamp(fin(stretch, 3), 1, 8) - 1) * clamp(fin(focus, 0), 0, 1));
}
/** Index of the centre in `centers` nearest to `viewCenter`; -1 for none. */
function nearestIndex(centers, viewCenter) {
    let best = -1;
    let dist = Infinity;
    centers.forEach((c, i) => {
        const d = Math.abs(fin(c, 0) - fin(viewCenter, 0));
        if (d < dist)
            [best, dist] = [i, d];
    });
    return best;
}
/** `"Slide {n} of {total}"` with the placeholders filled in (`{n}` is 1-based). */
function fillLabel(template, n, total) {
    return String(template || 'Slide {n} of {total}')
        .replace(/\{n\}/g, String(n))
        .replace(/\{total\}/g, String(total));
}

exports.ASCII_RAMP = ASCII_RAMP;
exports.ASCII_SCENES = ASCII_SCENES;
exports.DITHER_COLORS = DITHER_COLORS;
exports.DITHER_SHAPES = DITHER_SHAPES;
exports.GLOW_COLORS = GLOW_COLORS;
exports.GLOW_STATES = GLOW_STATES;
exports.PRINT_TAIL_ROWS = PRINT_TAIL_ROWS;
exports.asciiFrame = asciiFrame;
exports.asciiRows = asciiRows;
exports.bayerAt = bayerAt;
exports.bayerMatrix = bayerMatrix;
exports.charFor = charFor;
exports.ditherPick = ditherPick;
exports.dotGrow = dotGrow;
exports.envelope = envelope;
exports.fillLabel = fillLabel;
exports.glowLook = glowLook;
exports.gradientAt = gradientAt;
exports.hash01 = hash01;
exports.nearestIndex = nearestIndex;
exports.parseColorList = parseColorList;
exports.parseGlowState = parseGlowState;
exports.parseRamp = parseRamp;
exports.parseRgb = parseRgb;
exports.percentText = percentText;
exports.pixelLuma = pixelLuma;
exports.printHead = printHead;
exports.printState = printState;
exports.readProgress = readProgress;
exports.sceneLuma = sceneLuma;
exports.sectionInView = sectionInView;
exports.slideFocus = slideFocus;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/chunks/inspired-kit-21-XNsaKhjX.cjs.map