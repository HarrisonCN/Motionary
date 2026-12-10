'use strict';

/**
 * 17.28 shape & studio: pure helpers (no DOM) shared by `squircle`, `gradient-editor`, `tone-curve`, `audio-mixer`,
 * `contact-sheet` and `storyboard`, and exported for anyone who wants the maths without the elements.
 *
 * - Shape: continuous-curvature corners (a rounded rectangle whose corners blend into the edges without the visible
 *   "kink" of a circular arc), radii that adapt to the size of the box, and radii for boxes nested inside each other.
 * - Colour: hex parsing, OKLab mixing (so a stop inserted between two colours is the perceptual middle, not a muddy
 *   sRGB average) and CSS gradient strings.
 * - Curves: a monotone cubic spline (Fritsch–Carlson), so a tone curve never overshoots between its points, and lookup
 *   tables for SVG `feComponentTransfer`.
 * - Audio: fader taper (unity at three quarters of the travel), meter ballistics (fast attack, slow release, peak hold)
 *   and a constant-power pan law.
 * - Film and story: frame edge numbers, loupe placement, shot timing and timecode.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const r3 = (n) => {
    const s = (Math.round(n * 1000) / 1000).toString();
    return s === '-0' ? '0' : s;
};
const rad = (deg) => (deg * Math.PI) / 180;
/**
 * The parameters of one continuous ("squircle") corner. `smoothing` 0 is a plain circular corner; 1 spreads the
 * curvature over the whole extent, as on iOS app icons. The construction is the one described by Figma's engineers
 * ("Desperately seeking squircles"): two cubic Bézier transitions around a shortened circular arc. When the extent
 * would pass half the shorter side the smoothing is reduced first, then the radius, so corners never overlap.
 */
function cornerParams(radius, smoothing, shortSide) {
    const half = Math.max(0, fin(shortSide, 0) / 2);
    let R = clamp(fin(radius, 0), 0, half);
    let s = clamp(fin(smoothing, 0), 0, 1);
    let p = (1 + s) * R;
    if (p > half) {
        s = Math.max(0, half / Math.max(R, 1e-9) - 1);
        p = Math.min(half, (1 + s) * R);
    }
    if (R <= 0)
        return { radius: 0, extent: 0, a: 0, b: 0, c: 0, d: 0, arc: 0 };
    const arcMeasure = 90 * (1 - s);
    const arc = Math.sin(rad(arcMeasure / 2)) * R * Math.SQRT2;
    const alpha = (90 - arcMeasure) / 2;
    const p3p4 = R * Math.tan(rad(alpha / 2));
    const beta = 45 * s;
    const c = p3p4 * Math.cos(rad(beta));
    const d = c * Math.tan(rad(beta));
    const b = Math.max(0, (p - arc - c - d) / 3);
    const a = 2 * b;
    return { radius: R, extent: p, a, b, c, d, arc };
}
/** Rotate a relative vector by `q` quarter turns clockwise (screen coordinates). */
const turn = (x, y, q) => {
    switch (q & 3) {
        case 1:
            return [-y, x];
        case 2:
            return [-x, -y];
        case 3:
            return [y, -x];
        default:
            return [x, y];
    }
};
/** The relative commands of one corner, drawn as if it were the top-right one and then turned `q` quarters. */
function cornerPath(k, q) {
    if (k.radius <= 0)
        return '';
    const { a, b, c, d, arc, radius: R } = k;
    const v = (x, y) => turn(x, y, q).map(r3).join(' ');
    return (`c${v(a, 0)} ${v(a + b, 0)} ${v(a + b + c, d)}` +
        `a${r3(R)} ${r3(R)} 0 0 1 ${v(arc, arc)}` +
        `c${v(d, c)} ${v(d, b + c)} ${v(d, a + b + c)}`);
}
/**
 * An SVG path (also valid in CSS `clip-path: path()`) for a `w` × `h` rectangle with continuous corners, offset by
 * `x`, `y`. `radius` is one number or four (clockwise from the top left).
 */
function squirclePath(w, h, radius, smoothing = 0.6, x = 0, y = 0) {
    const W = Math.max(0, fin(w, 0));
    const H = Math.max(0, fin(h, 0));
    if (!W || !H)
        return '';
    const short = Math.min(W, H);
    const list = Array.isArray(radius) ? radius : [radius];
    const rs = [0, 1, 2, 3].map((i) => fin(list[i] ?? list[list.length - 1], 0));
    const [tl, tr, br, bl] = rs.map((r) => cornerParams(r, smoothing, short));
    const X = fin(x, 0);
    const Y = fin(y, 0);
    return (`M${r3(X + tl.extent)} ${r3(Y)}` +
        `L${r3(X + W - tr.extent)} ${r3(Y)}` +
        cornerPath(tr, 0) +
        `L${r3(X + W)} ${r3(Y + H - br.extent)}` +
        cornerPath(br, 1) +
        `L${r3(X + bl.extent)} ${r3(Y + H)}` +
        cornerPath(bl, 2) +
        `L${r3(X)} ${r3(Y + tl.extent)}` +
        cornerPath(tl, 3) +
        'Z');
}
/**
 * A radius that suits the size of the box: a share (`ratio`) of the shorter side, kept between `min` and `max`. Small
 * chips get small corners and large panels larger ones, without one number for everything.
 */
function adaptiveRadius(w, h, ratio = 0.16, min = 4, max = 44) {
    const short = Math.max(0, Math.min(fin(w, 0), fin(h, 0)));
    const lo = Math.max(0, fin(min, 4));
    const hi = Math.max(lo, fin(max, 44));
    return clamp(short * clamp(fin(ratio, 0.16), 0, 0.5), lo, Math.min(hi, short / 2));
}
/**
 * The radius of a box inset by `gap` inside a box with radius `outer`, so both corners share a centre and the band
 * between them keeps the same width all the way round. `min` keeps very tight insets from turning square.
 */
const nestedRadius = (outer, gap, min = 0) => Math.max(Math.max(0, fin(min, 0)), fin(outer, 0) - Math.max(0, fin(gap, 0)));
/** Parse a radius attribute: `auto`, one length or four (`12 12 4 4`). Returns null for `auto` or nothing valid. */
function parseCorners(value) {
    const parts = String(value ?? '')
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map((p) => parseFloat(p));
    if (!parts.length || parts.some((n) => !Number.isFinite(n) || n < 0))
        return null;
    const [a, b = a, c = a, d = b] = parts;
    return [a, b, c, d];
}
/** `#rgb` / `#rrggbb` (case-insensitive) → 0–255 channels, or null. */
function parseHex(hex) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
    if (!m)
        return null;
    const s = m[1].length === 3 ? m[1].replace(/./g, (ch) => ch + ch) : m[1];
    const n = parseInt(s, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => clamp(Math.round(fin(v, 0)), 0, 255).toString(16).padStart(2, '0')).join('');
const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
/** sRGB → OKLab. */
function toOklab({ r, g, b }) {
    const R = lin(r);
    const G = lin(g);
    const B = lin(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
}
/** OKLab → sRGB (clipped to the gamut). */
function fromOklab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const enc = (v) => clamp(Math.round(v <= 0.0031308 ? 255 * 12.92 * v : 255 * (1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055)), 0, 255);
    return {
        r: enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        g: enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        b: enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    };
}
/** The colour `t` of the way from `a` to `b`, mixed in OKLab. Non-hex input falls back to the nearer end. */
function mixColor(a, b, t) {
    const A = parseHex(a);
    const B = parseHex(b);
    const k = clamp(fin(t, 0.5), 0, 1);
    if (!A || !B)
        return k < 0.5 ? a : b;
    const x = toOklab(A);
    const y = toOklab(B);
    return toHex(fromOklab([x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]));
}
/** Relative luminance (WCAG) of a hex colour, 0–1; NaN for anything else. */
function luminance(hex) {
    const c = parseHex(hex);
    if (!c)
        return NaN;
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}
const GRADIENT_KINDS = ['linear', 'radial', 'conic'];
/** `"#ff5f6d 0, #ffc371 100"` → stops sorted by position. Only hex colours are accepted; bad entries are dropped. */
function parseStops(value) {
    const out = [];
    for (const part of String(value ?? '').split(',')) {
        const [c, p] = part.trim().split(/\s+/);
        const rgb = parseHex(c || '');
        const pos = parseFloat(p ?? '');
        if (rgb)
            out.push({ color: toHex(rgb), pos: Number.isFinite(pos) ? clamp(pos, 0, 100) : NaN });
    }
    // stops without a position are spread evenly, as CSS does
    const n = out.length;
    out.forEach((s, i) => {
        if (!Number.isFinite(s.pos))
            s.pos = n > 1 ? (i / (n - 1)) * 100 : 0;
    });
    return sortStops(out);
}
const sortStops = (stops) => stops.slice().sort((a, b) => a.pos - b.pos);
/** Stops back to the attribute form. */
const stopsText = (stops) => sortStops(stops).map((s) => `${s.color} ${r3(s.pos)}`).join(', ');
/** The CSS gradient for `kind` at `angle` degrees. */
function gradientCss(kind, angle, stops) {
    const list = sortStops(stops).map((s) => `${s.color} ${r3(s.pos)}%`).join(', ');
    if (!list)
        return 'none';
    const a = r3(((fin(angle, 90) % 360) + 360) % 360);
    if (kind === 'radial')
        return `radial-gradient(circle at 50% 50%, ${list})`;
    if (kind === 'conic')
        return `conic-gradient(from ${a}deg at 50% 50%, ${list})`;
    return `linear-gradient(${a}deg, ${list})`;
}
/** The colour of the gradient at `pos` (0–100), mixed in OKLab between the two stops around it. */
function colorAt(stops, pos) {
    const s = sortStops(stops);
    if (!s.length)
        return '#000000';
    const p = clamp(fin(pos, 0), 0, 100);
    if (p <= s[0].pos)
        return s[0].color;
    for (let i = 1; i < s.length; i++) {
        if (p <= s[i].pos) {
            const span = s[i].pos - s[i - 1].pos;
            return mixColor(s[i - 1].color, s[i].color, span > 0 ? (p - s[i - 1].pos) / span : 0);
        }
    }
    return s[s.length - 1].color;
}
/** How far below the track a stop must be pulled before it tears off, and the resistance before that. */
const TEAR_DISTANCE = 44;
/** Rubber band: the visible offset for a pull of `d` px against a limit `limit` (grows ever more slowly). */
function rubberBand(d, limit, k = 0.55) {
    const L = Math.max(1, fin(limit, 1));
    const x = Math.abs(fin(d, 0));
    return Math.sign(d) * ((1 - 1 / ((x * k) / L + 1)) * L);
}
/** `"0,0 0.25,0.2 1,1"` → points in 0–1, sorted by x, duplicates on x dropped; always includes x = 0 and x = 1. */
function parsePoints(value) {
    const pts = [];
    for (const pair of String(value ?? '').trim().split(/\s+/)) {
        const [a, b] = pair.split(',').map(Number);
        if (Number.isFinite(a) && Number.isFinite(b))
            pts.push({ x: clamp(a, 0, 1), y: clamp(b, 0, 1) });
    }
    return normalizePoints(pts);
}
/** Sort, drop points closer than `gap` on x (keeping the later one), and make sure both ends exist. */
function normalizePoints(points, gap = 0.01) {
    const s = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => ({ x: clamp(p.x, 0, 1), y: clamp(p.y, 0, 1) }));
    s.sort((a, b) => a.x - b.x);
    const out = [];
    for (const p of s) {
        if (out.length && p.x - out[out.length - 1].x < gap)
            out[out.length - 1] = p;
        else
            out.push(p);
    }
    if (!out.length || out[0].x > 0)
        out.unshift({ x: 0, y: out[0]?.x === 0 ? out[0].y : 0 });
    if (out[out.length - 1].x < 1)
        out.push({ x: 1, y: 1 });
    return out;
}
const pointsText = (points) => points.map((p) => `${r3(p.x)},${r3(p.y)}`).join(' ');
/**
 * A monotone cubic Hermite spline through `points` (Fritsch–Carlson tangents): between two points it never rises above
 * or dips below them, so dragging one point of a tone curve cannot invert tones elsewhere. Returns x → y, clamped 0–1.
 */
function monotoneCurve(points) {
    const p = normalizePoints(points);
    const n = p.length;
    if (n < 2)
        return (x) => clamp(x, 0, 1);
    const dx = [];
    const m = [];
    for (let i = 0; i < n - 1; i++) {
        dx[i] = p[i + 1].x - p[i].x;
        m[i] = dx[i] > 0 ? (p[i + 1].y - p[i].y) / dx[i] : 0;
    }
    const t = new Array(n);
    t[0] = m[0];
    t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++)
        t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
        if (m[i] === 0) {
            t[i] = 0;
            t[i + 1] = 0;
            continue;
        }
        const a = t[i] / m[i];
        const b = t[i + 1] / m[i];
        const h = a * a + b * b;
        if (h > 9) {
            const k = 3 / Math.sqrt(h);
            t[i] = k * a * m[i];
            t[i + 1] = k * b * m[i];
        }
    }
    return (xIn) => {
        const x = clamp(fin(xIn, 0), 0, 1);
        let i = 0;
        while (i < n - 2 && x > p[i + 1].x)
            i++;
        const h = dx[i] || 1;
        const s = (x - p[i].x) / h;
        const s2 = s * s;
        const s3 = s2 * s;
        const y = (2 * s3 - 3 * s2 + 1) * p[i].y + (s3 - 2 * s2 + s) * h * t[i] + (-2 * s3 + 3 * s2) * p[i + 1].y + (s3 - s2) * h * t[i + 1];
        return clamp(y, 0, 1);
    };
}
/** `size` samples of a curve, 0–1 (for `feComponentTransfer` `tableValues`, a canvas LUT or a preview path). */
function curveTable(points, size = 33) {
    const f = monotoneCurve(points);
    const N = Math.max(2, Math.round(fin(size, 33)));
    return Array.from({ length: N }, (_, i) => f(i / (N - 1)));
}
/** Compose two tables: `outer(inner(x))`, both sampled at the same evenly spaced inputs. */
function composeTables(inner, outer) {
    const n = outer.length - 1;
    return inner.map((v) => {
        const f = clamp(v, 0, 1) * n;
        const i = Math.min(n - 1, Math.floor(f));
        const k = f - i;
        return outer[i] + (outer[i + 1] - outer[i]) * k;
    });
}
/** An SVG path for a sampled curve inside a `w` × `h` box (y up). */
function curvePath(samples, w, h) {
    const n = samples.length - 1;
    if (n < 1)
        return '';
    return samples.map((v, i) => `${i ? 'L' : 'M'}${r3((i / n) * w)} ${r3((1 - clamp(v, 0, 1)) * h)}`).join('');
}
/** Mix two sampled curves of the same length. */
const mixTables = (a, b, t) => a.map((v, i) => v + ((b[i] ?? v) - v) * t);
/** Named tone curves for the preset buttons. */
const TONE_PRESETS = {
    linear: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    contrast: [{ x: 0, y: 0 }, { x: 0.25, y: 0.18 }, { x: 0.75, y: 0.84 }, { x: 1, y: 1 }],
    fade: [{ x: 0, y: 0.12 }, { x: 0.5, y: 0.52 }, { x: 1, y: 0.92 }],
    invert: [{ x: 0, y: 1 }, { x: 1, y: 0 }],
};
/* ------------------------------------------------------------------ audio */
/** Fader travel 0–1 → dB. Unity (0 dB) sits at 0.75; the top is +6 dB; the bottom 2% is −∞. */
function faderToDb(p) {
    const x = clamp(fin(p, 0), 0, 1);
    if (x <= 0.02)
        return -Infinity;
    if (x >= 0.75)
        return ((x - 0.75) / 0.25) * 6;
    return 60 * Math.log10(x / 0.75);
}
/** dB → fader travel (inverse of `faderToDb`). */
function dbToFader(db) {
    if (!Number.isFinite(db))
        return db > 0 ? 1 : 0;
    if (db >= 0)
        return clamp(0.75 + (db / 6) * 0.25, 0, 1);
    return clamp(0.75 * 10 ** (db / 60), 0.02, 0.75);
}
const dbToGain = (db) => (Number.isFinite(db) ? 10 ** (db / 20) : 0);
const gainToDb = (g) => (g > 0 ? 20 * Math.log10(g) : -Infinity);
/** dB as text: `+2.5`, `0.0`, `−12.0`, `−∞`. */
const dbText = (db) => (!Number.isFinite(db) ? (db > 0 ? '+∞' : '−∞') : (db > 0.04 ? '+' : db < -0.04 ? '−' : '') + Math.abs(db).toFixed(1));
/**
 * One step of a meter's ballistics: the needle climbs toward a louder input with time constant `attack` and falls
 * toward a quieter one with `release` (seconds), so it reads like a meter and not like a flicker.
 */
function meterStep(current, input, dt, attack = 0.01, release = 0.3) {
    const x = clamp(fin(input, 0), 0, 1);
    const c = clamp(fin(current, 0), 0, 1);
    const tau = Math.max(1e-4, x > c ? attack : release);
    return c + (x - c) * (1 - Math.exp(-Math.max(0, fin(dt, 0)) / tau));
}
/** A peak marker that holds for `hold` seconds, then falls at `fall` per second. Returns [peak, heldFor]. */
function peakStep(peak, held, input, dt, hold = 1.2, fall = 0.6) {
    const x = clamp(fin(input, 0), 0, 1);
    const d = Math.max(0, fin(dt, 0));
    if (x >= peak)
        return [x, 0];
    const h = held + d;
    return h < hold ? [peak, h] : [Math.max(x, peak - fall * d), h];
}
/** Constant-power pan: −1 (left) … 1 (right) → [left gain, right gain]; both 0.707 in the middle. */
function panGains(pan) {
    const a = ((clamp(fin(pan, 0), -1, 1) + 1) * Math.PI) / 4;
    return [Math.cos(a), Math.sin(a)];
}
const panText = (pan, left = 'L', right = 'R', centre = 'C') => {
    const p = Math.round(clamp(fin(pan, 0), -1, 1) * 100);
    return p === 0 ? centre : p < 0 ? `${left}${-p}` : `${right}${p}`;
};
/** Which channels can be heard: with any solo only the soloed ones, and never a muted one. */
function audible(channels) {
    const anySolo = channels.some((c) => c.solo);
    return channels.map((c) => !c.mute && (!anySolo || c.solo));
}
/** `channels` JSON → validated channels (at most 24). */
function parseChannels(json) {
    let list;
    try {
        list = JSON.parse(String(json ?? ''));
    }
    catch {
        return [];
    }
    if (!Array.isArray(list))
        return [];
    return list.slice(0, 24).map((c, i) => ({
        name: String(c?.name ?? `${i + 1}`).slice(0, 24),
        db: c?.db === '-inf' || c?.db === null ? -Infinity : clamp(fin(Number(c?.db), 0), -96, 6),
        pan: clamp(fin(Number(c?.pan), 0), -1, 1),
        mute: c?.mute === true,
        solo: c?.solo === true,
        color: parseHex(String(c?.color ?? '')) ? toHex(parseHex(String(c.color))) : undefined,
    }));
}
/**
 * Pointer-speed-sensitive control: slow movement is scaled down so a fader or knob can be placed precisely, fast
 * movement passes through. `speed` in px / ms.
 */
function precisionGain(speed, fine = 0.25, fast = 1.2) {
    const v = Math.abs(fin(speed, 0));
    const k = clamp((v - 0.05) / (fast - 0.05), 0, 1);
    return fine + (1 - fine) * k * k;
}
/** Edge print for frame `i` on a roll starting at `start`: `14`, then `14A` for the half-frame mark between. */
const edgeNumber = (i, start = 1) => String(Math.max(0, Math.round(fin(start, 1))) + Math.max(0, Math.round(fin(i, 0))));
/** Clamp a loupe of diameter `size` centred at (x, y) inside a `w` × `h` box; returns its top-left. */
function loupeSpot(x, y, w, h, size) {
    const s = Math.max(0, fin(size, 0));
    return { left: clamp(fin(x, 0) - s / 2, -s / 2, Math.max(-s / 2, fin(w, 0) - s / 2)), top: clamp(fin(y, 0) - s / 2, -s / 2, Math.max(-s / 2, fin(h, 0) - s / 2)) };
}
/** Index of the next cell in a grid of `count` cells, `cols` wide, after an arrow / Home / End key; −1 to ignore. */
function gridMove(index, key, count, cols) {
    const c = Math.max(1, Math.round(fin(cols, 1)));
    const n = Math.max(0, Math.round(fin(count, 0)));
    if (!n)
        return -1;
    const i = clamp(Math.round(fin(index, 0)), 0, n - 1);
    switch (key) {
        case 'ArrowRight':
            return Math.min(n - 1, i + 1);
        case 'ArrowLeft':
            return Math.max(0, i - 1);
        case 'ArrowDown':
            return i + c < n ? i + c : i;
        case 'ArrowUp':
            return i - c >= 0 ? i - c : i;
        case 'Home':
            return 0;
        case 'End':
            return n - 1;
        default:
            return -1;
    }
}
/**
 * A hand-drawn loop around a `w` × `h` frame, like a grease-pencil circle on a contact sheet: an ellipse that starts a
 * little past where it ends, with a seeded wobble so every mark is slightly different.
 */
function pencilLoop(w, h, seed = 1, steps = 28) {
    let s = (Math.abs(Math.round(fin(seed, 1))) % 2147483646) + 1;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const cx = w / 2;
    const cy = h / 2;
    const rx = w * 0.56;
    const ry = h * 0.6;
    const start = -0.4 + rnd() * 0.2;
    const sweep = Math.PI * 2 * 1.08;
    let d = '';
    for (let i = 0; i <= steps; i++) {
        const t = start + (sweep * i) / steps;
        const k = 1 + (rnd() - 0.5) * 0.06;
        d += `${i ? 'L' : 'M'}${r3(cx + Math.cos(t) * rx * k)} ${r3(cy + Math.sin(t) * ry * k)}`;
    }
    return d;
}
const SHOT_MOVES = ['in', 'out', 'left', 'right', 'none'];
/** `shots` JSON → validated shots (at most 200); durations 0.5–600 s. `safe` filters picture URLs. */
function parseShots(json, safe) {
    let list;
    try {
        list = JSON.parse(String(json ?? ''));
    }
    catch {
        return [];
    }
    if (!Array.isArray(list))
        return [];
    return list.slice(0, 200).map((s, i) => ({
        title: String(s?.title ?? `${i + 1}`).slice(0, 80),
        duration: clamp(fin(Number(s?.duration), 3), 0.5, 600),
        src: safe(String(s?.src ?? '')),
        note: String(s?.note ?? '').slice(0, 280),
        size: String(s?.size ?? '').slice(0, 8),
        move: SHOT_MOVES.includes(s?.move) ? s.move : 'in',
    }));
}
const totalDuration = (shots) => shots.reduce((t, s) => t + s.duration, 0);
/** The shot playing at time `t` (seconds) and the time into it. */
function shotAt(shots, t) {
    let start = 0;
    const T = Math.max(0, fin(t, 0));
    for (let i = 0; i < shots.length; i++) {
        if (T < start + shots[i].duration || i === shots.length - 1)
            return { index: i, local: Math.min(shots[i].duration, T - start), start };
        start += shots[i].duration;
    }
    return { index: -1, local: 0, start: 0 };
}
/** Start time of shot `i`. */
const shotStart = (shots, i) => shots.slice(0, Math.max(0, i)).reduce((t, s) => t + s.duration, 0);
/** `HH:MM:SS:FF` at `fps`. */
function timecode(t, fps = 24) {
    const f = Math.max(1, Math.round(fin(fps, 24)));
    const total = Math.max(0, Math.floor(fin(t, 0) * f + 1e-6));
    const ff = total % f;
    const s = Math.floor(total / f);
    const p = (n) => String(n).padStart(2, '0');
    return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(ff)}`;
}
/**
 * The slow camera move over a still panel (a "Ken Burns" move) at progress `p` 0–1: scale and offset in percent.
 * Eased in and out so a cut never lands on a moving frame.
 */
function shotMove(move, p, amount = 0.08) {
    const k = clamp(fin(p, 0), 0, 1);
    const e = k * k * (3 - 2 * k);
    const a = clamp(fin(amount, 0.08), 0, 0.3);
    switch (move) {
        case 'in':
            return { scale: 1 + a * e, x: 0, y: 0 };
        case 'out':
            return { scale: 1 + a * (1 - e), x: 0, y: 0 };
        case 'left':
            return { scale: 1 + a, x: (a / 2) * 100 * (1 - 2 * e), y: 0 };
        case 'right':
            return { scale: 1 + a, x: -(a / 2) * 100 * (1 - 2 * e), y: 0 };
        default:
            return { scale: 1, x: 0, y: 0 };
    }
}

var css = ":is(usa-squircle,mo-squircle){display:block;position:relative;min-width:0}:is(usa-gradient-editor,mo-gradient-editor,usa-tone-curve,mo-tone-curve,usa-audio-mixer,mo-audio-mixer,usa-contact-sheet,mo-contact-sheet,usa-storyboard,mo-storyboard){display:block;min-width:0}.usa-sk,.usa-sq{--mk-ink:var(--mo-kit-ink,#1d1d1f);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#0a66d8);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 5%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 13%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 58%,transparent);--mk-radius:var(--mo-kit-radius,16px);--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--mk-ease:cubic-bezier(.2,.8,.2,1);position:relative;box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-sk *,.usa-sk *::before,.usa-sk *::after{box-sizing:border-box}:where(.usa-sk button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-sk :focus-visible,.usa-sq:focus-visible{outline:2px solid var(--mk-accent);outline-offset:2px}.usa-sk [disabled]{cursor:not-allowed;opacity:.45}.usa-sk [hidden]{display:none !important}.usa-sk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-sk-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-sk-btn{min-height:30px;padding:5px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.82em;line-height:1.2;transition:background .15s,transform .12s}.usa-sk-btn:hover{background:var(--mk-soft)}.usa-sk-btn:active{transform:scale(.96)}.usa-sq{display:block;position:relative;height:100%;transform:scale(var(--usa-sq-scale,1));transform-origin:50% 50%;outline-offset:4px}.usa-sq-shape{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0;filter:var(--usa-sq-shadow,drop-shadow(0 1px 1px color-mix(in srgb,var(--mk-ink) 8%,transparent)) drop-shadow(0 10px 24px color-mix(in srgb,var(--mk-ink) 10%,transparent)))}.usa-sq-fill{fill:var(--usa-sq-fill,var(--mk-paper))}.usa-sq-edge{fill:none;stroke:var(--usa-sq-edge,var(--mk-line));vector-effect:non-scaling-stroke}.usa-sq-content{position:relative;z-index:1;box-sizing:border-box;padding:var(--usa-sq-padding,0);height:100%}.usa-sq-content>:is(img,video,canvas){display:block;width:100%;height:auto}.usa-grad{display:grid;gap:12px}.usa-grad-preview{height:var(--usa-grad-height,168px);border-radius:var(--mk-radius);border:var(--mk-bw) var(--mk-bs) var(--mk-line);background-color:var(--mk-soft)}.usa-grad-track{position:relative;height:28px;margin:0 14px 18px;touch-action:none;cursor:copy}.usa-grad-track-fill{position:absolute;inset:6px 0;border-radius:999px;box-shadow:inset 0 0 0 1px var(--mk-line);background-color:var(--mk-paper);background-image:repeating-conic-gradient(var(--mk-soft) 0 25%,transparent 0 50%);background-size:10px 10px}.usa-grad-stop{position:absolute;left:var(--x);top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:7px;background:var(--c);border:2.5px solid var(--mk-paper);box-shadow:0 0 0 1px var(--mk-line),0 4px 10px -4px color-mix(in srgb,var(--mk-ink) 55%,transparent);cursor:grab;outline-offset:3px;transform:translateY(var(--dy,0px)) scale(var(--grow,1));transition:box-shadow .2s,border-radius .25s var(--mk-ease)}.usa-grad-stop::after{content:'';position:absolute;left:50%;top:100%;width:2px;height:7px;margin-left:-1px;background:var(--mk-line)}.usa-grad-stop[data-selected]{box-shadow:0 0 0 2px var(--mk-ink),0 6px 14px -5px color-mix(in srgb,var(--mk-ink) 60%,transparent)}.usa-grad-stop[data-dragging]{cursor:grabbing;z-index:2}.usa-grad-stop[data-tearing]{border-radius:50%;opacity:.55}.usa-grad-controls{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.usa-grad-kinds{display:inline-flex;padding:2px;border-radius:999px;background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-grad-kind{padding:4px 11px;border-radius:999px;font-size:.82em;transition:background .2s,box-shadow .2s}.usa-grad-kind[aria-checked=\"true\"]{background:var(--mk-paper);box-shadow:0 1px 3px color-mix(in srgb,var(--mk-ink) 22%,transparent)}.usa-grad-dial{position:relative;width:34px;height:34px;border-radius:50%;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);cursor:grab;touch-action:none;transition:opacity .2s}.usa-grad-dial[data-off]{opacity:.35;cursor:default}.usa-grad-needle{position:absolute;left:50%;top:4px;width:2px;height:13px;margin-left:-1px;border-radius:1px;background:var(--mk-ink);transform-origin:50% 13px}.usa-grad-field{display:inline-flex;align-items:center;gap:6px;font-size:.82em;color:var(--mk-mute)}.usa-grad-color{width:30px;height:26px;padding:0;border:var(--mk-bw) var(--mk-bs) var(--mk-line);border-radius:8px;background:none;cursor:pointer}.usa-grad-pos{width:4.2em;padding:4px 6px;border:var(--mk-bw) var(--mk-bs) var(--mk-line);border-radius:8px;background:var(--mk-paper);color:var(--mk-ink);font-size:1em}.usa-grad-out{display:flex;gap:8px;align-items:center;padding:8px 8px 8px 12px;border-radius:calc(var(--mk-radius) * .7);background:var(--mk-soft)}.usa-grad-code{flex:1;min-width:0;font-size:.78em;overflow-x:auto;white-space:nowrap;user-select:all}.usa-tone{display:grid;gap:10px;max-width:var(--usa-tone-width,420px)}.usa-tone-defs{position:absolute;width:0;height:0;overflow:hidden}.usa-tone-picture{border-radius:var(--mk-radius);overflow:hidden;background:var(--mk-soft)}.usa-tone-picture :is(img,video){display:block;width:100%;height:auto}.usa-tone-bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center}.usa-tone-tabs{display:inline-flex;padding:2px;border-radius:999px;background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-tone-tab{padding:4px 10px;border-radius:999px;font-size:.8em}.usa-tone-tab[aria-checked=\"true\"]{background:var(--mk-paper);box-shadow:0 1px 3px color-mix(in srgb,var(--mk-ink) 22%,transparent)}.usa-tone-presets{display:inline-flex;flex-wrap:wrap;gap:6px}.usa-tone-graph{position:relative;aspect-ratio:1;border-radius:calc(var(--mk-radius) * .75);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);touch-action:none;cursor:crosshair}.usa-tone-plot{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.usa-tone-hist{fill:color-mix(in srgb,var(--mk-ink) 7%,transparent)}.usa-tone-grid{stroke:var(--mk-line);stroke-width:.4;fill:none}.usa-tone-diag{stroke:var(--mk-line);stroke-width:.5;stroke-dasharray:1.5 1.5;fill:none}.usa-tone-line,.usa-tone-ghost{fill:none;vector-effect:non-scaling-stroke;stroke-linejoin:round}.usa-tone-line{stroke:var(--mk-ink);stroke-width:2}.usa-tone-line[data-channel=\"r\"],.usa-tone-r{stroke:#e0393e}.usa-tone-line[data-channel=\"g\"],.usa-tone-g{stroke:#2a9d4b}.usa-tone-line[data-channel=\"b\"],.usa-tone-b{stroke:#2f6fde}.usa-tone-ghost{stroke-width:1;opacity:.55}.usa-tone-point{position:absolute;left:var(--x);top:var(--y);width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--mk-paper);border:2px solid var(--mk-ink);cursor:grab;outline-offset:3px;transform:translateY(var(--pull,0px));transition:transform .15s,opacity .15s}.usa-tone-point[data-dragging]{cursor:grabbing;transform:scale(1.25)}.usa-tone-point[data-removing]{opacity:.35;border-style:dashed}.usa-mix{--usa-mix-desk:var(--mo-mix-desk,#1c1d20);--usa-mix-ink:var(--mo-mix-ink,#e9e9ec);--usa-mix-line:color-mix(in srgb,var(--usa-mix-ink) 16%,transparent);--usa-mix-green:#38c172;--usa-mix-amber:#f2b33d;--usa-mix-red:#ef4b4b;color:var(--usa-mix-ink)}.usa-mix-demo{position:absolute;right:12px;top:10px;z-index:1;padding:2px 8px;border-radius:999px;font-size:.7em;letter-spacing:.02em;background:color-mix(in srgb,var(--usa-mix-ink) 12%,transparent)}.usa-mix-desk{display:flex;gap:2px;overflow-x:auto;padding:30px 10px 12px;border-radius:var(--mk-radius);background:var(--usa-mix-desk);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--usa-mix-ink) 8%,transparent);scrollbar-width:thin}.usa-mix-strip{flex:0 0 auto;display:grid;justify-items:center;gap:8px;width:72px;padding:8px 4px 10px;border-radius:12px;background:color-mix(in srgb,var(--usa-mix-ink) 4%,transparent);transition:opacity .2s}.usa-mix-strip[data-silent] .usa-mix-meter{opacity:.35}.usa-mix-master{margin-left:8px;background:color-mix(in srgb,var(--usa-mix-ink) 8%,transparent)}.usa-mix-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.74em;font-weight:600;padding-bottom:4px;border-bottom:2px solid var(--strip,var(--usa-mix-line))}.usa-mix-knob{position:relative;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#4a4c52,#26272b 70%);box-shadow:0 2px 4px #0008,inset 0 1px 0 #fff2;cursor:ns-resize;touch-action:none}.usa-mix-knob-mark{position:absolute;left:50%;top:3px;width:2px;height:9px;margin-left:-1px;border-radius:1px;background:var(--usa-mix-ink);transform-origin:50% 12px;transform:rotate(calc(var(--pan,0) * 135deg))}.usa-mix-body{display:flex;gap:7px;height:var(--usa-mix-height,190px)}.usa-mix-meter{position:relative;width:6px;border-radius:3px;overflow:hidden;background:color-mix(in srgb,var(--usa-mix-ink) 10%,transparent)}.usa-mix-meter-fill{position:absolute;inset:0;transform-origin:50% 100%;transform:scaleY(var(--level,0));background:linear-gradient(to top,var(--usa-mix-green) 0 70%,var(--usa-mix-amber) 70% 90%,var(--usa-mix-red) 90%);background-size:100% var(--usa-mix-height,190px);background-position:bottom}.usa-mix-meter-peak{position:absolute;left:0;right:0;bottom:calc(var(--peak,0) * 100%);height:2px;background:var(--usa-mix-ink);opacity:calc(var(--peak,0) * 4)}.usa-mix-meter[data-clip] .usa-mix-meter-peak{background:var(--usa-mix-red)}.usa-mix-fader{position:relative;width:30px;touch-action:none;cursor:ns-resize}.usa-mix-fader::before{content:'';position:absolute;left:50%;top:6px;bottom:6px;width:3px;margin-left:-1.5px;border-radius:2px;background:#0009;box-shadow:0 1px 0 #fff1}.usa-mix-scale{position:absolute;inset:6px 0;pointer-events:none}.usa-mix-scale i{position:absolute;right:calc(100% + 1px);bottom:calc(var(--p) * 100%);transform:translateY(50%);font:normal 8px/1 ui-monospace,monospace;opacity:.45}.usa-mix-cap{position:absolute;left:50%;bottom:calc(6px + var(--p,.75) * (100% - 12px));width:28px;height:16px;margin:0 0 -8px -14px;border-radius:4px;background:linear-gradient(#5b5d63,#303136 45%,#3c3e43 55%,#23242a);box-shadow:0 3px 6px #000a,inset 0 1px 0 #fff3;transition:box-shadow .15s}.usa-mix-cap::after{content:'';position:absolute;left:3px;right:3px;top:50%;height:1px;background:var(--strip,var(--usa-mix-ink))}.usa-mix-strip[data-touching] .usa-mix-cap{box-shadow:0 4px 10px #000c,inset 0 1px 0 #fff4,0 0 0 1px color-mix(in srgb,var(--usa-mix-ink) 40%,transparent)}.usa-mix-db{font-size:.7em;opacity:.8}.usa-mix-keys{display:flex;gap:4px}.usa-mix-key{width:26px;height:20px;border-radius:5px;font-size:.68em;font-weight:700;background:color-mix(in srgb,var(--usa-mix-ink) 10%,transparent);transition:background .15s,color .15s}.usa-mix-mute[aria-pressed=\"true\"]{background:#e0493c;color:#fff}.usa-mix-solo[aria-pressed=\"true\"]{background:#f0c43a;color:#1c1d20}.usa-sheet{--usa-sheet-film:var(--mo-sheet-film,#17140f);--usa-sheet-edge:var(--mo-sheet-edge,#e2a43a);--usa-sheet-pencil:var(--mo-sheet-pencil,#e63b2e);position:relative}.usa-sheet-list{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:0;padding:0;border-radius:var(--mk-radius);background:var(--mk-soft);outline-offset:3px}.usa-sheet-frame{position:relative;padding:16px 3px 22px;background-color:var(--usa-sheet-film);cursor:pointer;background-image:radial-gradient(ellipse 3px 2.2px at 50% 50%,var(--mk-soft) 98%,transparent),radial-gradient(ellipse 3px 2.2px at 50% 50%,var(--mk-soft) 98%,transparent);background-size:10px 8px,10px 8px;background-repeat:repeat-x,repeat-x;background-position:0 4px,0 calc(100% - 4px)}.usa-sheet-frame[data-strip-start]{border-radius:4px 0 0 4px}.usa-sheet-img{display:block;width:100%;aspect-ratio:3 / 2;object-fit:cover;border-radius:2px;background:#2b2721;user-select:none;-webkit-user-select:none}.usa-sheet-edge{position:absolute;left:6px;bottom:5px;font-size:9px;color:var(--usa-sheet-edge);letter-spacing:.04em}.usa-sheet-mark{position:absolute;inset:16px 3px 22px;width:calc(100% - 6px);height:calc(100% - 38px);overflow:visible;pointer-events:none}.usa-sheet-loop,.usa-sheet-cross{fill:none;stroke:var(--usa-sheet-pencil);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;stroke-dasharray:1 1;stroke-dashoffset:1;transition:stroke-dashoffset .45s var(--mk-ease)}.usa-sheet-frame[data-pick] .usa-sheet-loop,.usa-sheet-frame[data-reject] .usa-sheet-cross{stroke-dashoffset:0}.usa-sheet-frame[data-reject] .usa-sheet-img{opacity:.45;filter:grayscale(.6)}.usa-sheet-frame[data-active]{box-shadow:inset 0 0 0 2px var(--mk-accent);z-index:1}.usa-sheet-loupe{position:absolute;left:0;top:0;width:var(--size);height:var(--size);border-radius:50%;pointer-events:none;z-index:3;opacity:0;scale:.85;background-color:#111;background-repeat:no-repeat;box-shadow:0 0 0 3px var(--mk-paper),0 0 0 4px var(--mk-line),0 18px 40px -12px #000a;transition:opacity .18s,scale .25s var(--mk-ease)}.usa-sheet[data-loupe] .usa-sheet-loupe{opacity:1;scale:1}.usa-story{display:grid;gap:10px}.usa-story-viewer{position:relative;aspect-ratio:16 / 9;border-radius:var(--mk-radius);overflow:hidden;background:#000;color:#f4f4f5}.usa-story-gate{position:absolute;left:0;right:0;top:50%;height:min(100%,calc(100% * 16 / 9 / var(--aspect,2.39)));transform:translateY(-50%);overflow:hidden;background:#0d0d0f}.usa-story-layer{position:absolute;inset:0;background-size:cover;background-position:center;transform-origin:50% 50%;will-change:transform,opacity}.usa-story-layer[data-blank]{background:repeating-linear-gradient(135deg,#1a1a1d 0 10px,#141416 10px 20px)}.usa-story-caption{position:absolute;left:14px;right:14px;bottom:10px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;font-size:.82em;text-shadow:0 1px 2px #000c}.usa-story-size{padding:1px 6px;border-radius:4px;background:#fff2;font-size:.85em}.usa-story-size:empty{display:none}.usa-story-title{font-weight:600}.usa-story-note{opacity:.75}.usa-story-bar{display:flex;gap:10px;align-items:center}.usa-story-play{flex:0 0 auto;width:34px;height:34px;border-radius:50%;background:var(--mk-ink);color:var(--mk-paper);display:grid;place-items:center;transition:transform .12s}.usa-story-play:active{transform:scale(.92)}.usa-story-play-icon{width:0;height:0;margin-left:3px;border-style:solid;border-width:6px 0 6px 10px;border-color:transparent transparent transparent currentColor}.usa-story[data-playing] .usa-story-play-icon{width:10px;height:12px;margin:0;border:0;border-left:3px solid currentColor;border-right:3px solid currentColor}.usa-story-tc{font-size:.76em;color:var(--mk-mute);flex:0 0 auto}.usa-story-scrub{position:relative;flex:1;display:flex;gap:2px;height:26px;padding:4px 0;touch-action:none;cursor:pointer;min-width:80px}.usa-story-seg{flex-basis:0;min-width:2px;border-radius:4px;background:color-mix(in srgb,var(--mk-ink) 12%,transparent)}.usa-story-head{position:absolute;top:0;bottom:0;left:calc(var(--p,0) * 100%);width:2px;margin-left:-1px;background:var(--mk-accent);border-radius:1px;pointer-events:none}.usa-story-head::before{content:'';position:absolute;left:50%;top:-4px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--mk-accent)}.usa-story-strip{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scroll-snap-type:x proximity;scrollbar-width:thin}.usa-story-panel{flex:0 0 auto;display:grid;grid-template-columns:1fr auto;gap:4px 6px;width:132px;padding:5px;border-radius:calc(var(--mk-radius) * .6);border:var(--mk-bw) var(--mk-bs) var(--mk-line);background:var(--mk-paper);text-align:left;scroll-snap-align:start;transition:border-color .2s,box-shadow .2s}.usa-story-panel[aria-current]{border-color:var(--mk-accent);box-shadow:0 0 0 1px var(--mk-accent)}.usa-story-thumb{grid-column:1 / -1;aspect-ratio:16 / 9;border-radius:5px;background:var(--mk-soft) center / cover no-repeat}.usa-story-num,.usa-story-len{font-size:.7em;color:var(--mk-mute)}.usa-story[data-empty] .usa-story-bar{opacity:.4}@media (prefers-reduced-motion:reduce){.usa-grad-stop,.usa-tone-point,.usa-sheet-loupe,.usa-sheet-loop,.usa-sheet-cross,.usa-mix-cap{transition:none}}@media (forced-colors:active){.usa-sq-edge{stroke:CanvasText}.usa-grad-stop,.usa-tone-point,.usa-mix-cap{forced-color-adjust:none;border-color:CanvasText}.usa-tone-line{stroke:CanvasText}}";

exports.GRADIENT_KINDS = GRADIENT_KINDS;
exports.SHOT_MOVES = SHOT_MOVES;
exports.TEAR_DISTANCE = TEAR_DISTANCE;
exports.TONE_PRESETS = TONE_PRESETS;
exports.adaptiveRadius = adaptiveRadius;
exports.audible = audible;
exports.colorAt = colorAt;
exports.composeTables = composeTables;
exports.cornerParams = cornerParams;
exports.css = css;
exports.curvePath = curvePath;
exports.curveTable = curveTable;
exports.dbText = dbText;
exports.dbToFader = dbToFader;
exports.dbToGain = dbToGain;
exports.edgeNumber = edgeNumber;
exports.faderToDb = faderToDb;
exports.fromOklab = fromOklab;
exports.gainToDb = gainToDb;
exports.gradientCss = gradientCss;
exports.gridMove = gridMove;
exports.loupeSpot = loupeSpot;
exports.luminance = luminance;
exports.meterStep = meterStep;
exports.mixColor = mixColor;
exports.mixTables = mixTables;
exports.monotoneCurve = monotoneCurve;
exports.nestedRadius = nestedRadius;
exports.normalizePoints = normalizePoints;
exports.panGains = panGains;
exports.panText = panText;
exports.parseChannels = parseChannels;
exports.parseCorners = parseCorners;
exports.parseHex = parseHex;
exports.parsePoints = parsePoints;
exports.parseShots = parseShots;
exports.parseStops = parseStops;
exports.peakStep = peakStep;
exports.pencilLoop = pencilLoop;
exports.pointsText = pointsText;
exports.precisionGain = precisionGain;
exports.rubberBand = rubberBand;
exports.shotAt = shotAt;
exports.shotMove = shotMove;
exports.shotStart = shotStart;
exports.sortStops = sortStops;
exports.squirclePath = squirclePath;
exports.stopsText = stopsText;
exports.timecode = timecode;
exports.toHex = toHex;
exports.toOklab = toOklab;
exports.totalDuration = totalDuration;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/shape-kit-28-DflzS6TI.cjs.map