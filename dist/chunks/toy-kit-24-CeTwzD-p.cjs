'use strict';

/**
 * 17.24 helpers shared by the toy-like parts made after the interactions on yui.'s portfolio site yuidot.net
 * (talk-buddy, peek-buddy, float-bubbles, peel-card, tile-toss, mochi-jump, twin-title, follow-eyes). Pure functions
 * with no DOM access, so they are easy to test. Original implementations of general interaction ideas seen on the site;
 * no code, characters, art or wording from it. Sources: docs/toy-motion-17-24.md and showcase/yuidot.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
/* ---------------------------------------------------------------- shared */
/** A small seeded random generator (mulberry32): the same `seed` always gives the same numbers in [0, 1). */
function seeded(seed = 1) {
    let s = Math.floor(Math.abs(fin(seed, 1))) >>> 0 || 1;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/**
 * Where an eye's pupil sits when the thing it looks at is (`dx`, `dy`) px away: in that direction, at most `reach` px
 * from the middle, getting there smoothly (a target 60 px away already pulls it more than halfway).
 */
function lookAt(dx, dy, reach = 4) {
    const x = fin(dx, 0);
    const y = fin(dy, 0);
    const d = Math.hypot(x, y);
    if (!d)
        return { x: 0, y: 0 };
    const k = (Math.max(0, fin(reach, 4)) * (d / (d + 50))) / d;
    return { x: r2(x * k), y: r2(y * k) };
}
/** How closed a blinking eyelid is `t` ms into a blink that lasts `dur` ms: 0 open, 1 shut at the middle, open again. */
function lidAt(t, dur = 160) {
    const D = Math.max(1, fin(dur, 160));
    const ms = fin(t, -1);
    if (ms <= 0 || ms >= D)
        return 0;
    return r2(Math.sin((Math.PI * ms) / D));
}
/** The wait before the next blink, `min`–`max` ms, for a random `roll` (0–1). */
const blinkGap = (roll, min = 2200, max = 5200) => Math.round(Math.max(0, fin(min, 2200)) + clamp(fin(roll, 0.5), 0, 1) * Math.max(0, fin(max, 5200) - fin(min, 2200)));
/**
 * The squash of a soft body pressed by `p` (−1–1; negative stretches it): it gets `max` × `p` shorter and wider, keeping
 * roughly the same area (the width grows with one over the square root of the height).
 */
function squash(p, max = 0.3) {
    const sy = clamp(1 - Math.max(0, fin(max, 0.3)) * clamp(fin(p, 0), -1, 1), 0.2, 2);
    return { sx: r2(1 / Math.sqrt(sy)), sy: r2(sy) };
}
/* ---------------------------------------------------------------- talk buddy */
/** The lines of a `lines` attribute: split at `|` or new lines, trimmed, empty ones dropped. */
function parseLines(list) {
    return String(list ?? '')
        .split(/\||\n/)
        .map((s) => s.trim())
        .filter(Boolean);
}
/**
 * The line to say after line `i` of `n`: the next one round, or with `random` any other line (picked by `roll`, 0–1),
 * never the same one twice in a row. −1 when there are no lines.
 */
function nextLine(i, n, random = false, roll = 0) {
    const N = Math.max(0, Math.floor(fin(n, 0)));
    if (!N)
        return -1;
    const at = Math.floor(fin(i, -1));
    if (N === 1)
        return 0;
    if (!random || at < 0 || at >= N)
        return (((at + 1) % N) + N) % N;
    const k = Math.min(N - 2, Math.floor(clamp(fin(roll, 0), 0, 0.9999) * (N - 1)));
    return k >= at ? k + 1 : k;
}
/** How many of a line's `len` characters show `ms` after it starts typing at `cps` characters a second. */
function typedCount(ms, len, cps = 28) {
    const L = Math.max(0, Math.floor(fin(len, 0)));
    return clamp(Math.floor((Math.max(0, fin(ms, 0)) * Math.max(1, fin(cps, 28))) / 1000), 0, L);
}
const PEEK_EDGES = ['top', 'right', 'bottom', 'left'];
/** A `edge` attribute as an edge (top by default). */
const peekEdge = (v) => (PEEK_EDGES.includes(v) ? v : 'top');
/**
 * The CSS transform of a buddy `size` px across that waits behind a card, just inside its `edge`, and rises `out` (0
 * tucked away, 1 out) of the way to show `show` (0–1) of itself past that edge, head first: upright over the top edge,
 * upside down under the bottom one and on its side past the left or right one.
 */
function peekTransform(edge, out, size, show = 0.6) {
    const S = Math.max(0, fin(size, 56));
    const d = r2(S * (1 - clamp(fin(out, 0), -0.2, 1.4) * clamp(fin(show, 0.6), 0, 1)));
    const e = peekEdge(edge);
    if (e === 'top')
        return `translate(0px, ${d}px)`;
    if (e === 'bottom')
        return `translate(0px, ${r2(-d)}px) rotate(180deg)`;
    if (e === 'left')
        return `translate(${d}px, 0px) rotate(-90deg)`;
    return `translate(${r2(-d)}px, 0px) rotate(90deg)`;
}
/* ---------------------------------------------------------------- float bubbles */
/**
 * Where bubble `i` drifts `t` ms in: a slow bob up and down with a sideways sway (`amp` px), each bubble out of step with
 * the others, and a gentle wobble of its skin (`sx`, `sy` about 1).
 */
function bubbleDrift(t, i, amp = 8) {
    const s = fin(t, 0) / 1000;
    const k = Math.max(0, Math.floor(fin(i, 0)));
    const A = Math.max(0, fin(amp, 8));
    const ph = k * 2.399; // the golden angle keeps neighbours out of step
    const w = Math.sin(s * 3.1 + ph * 1.7) * 0.035;
    return {
        x: r2(Math.sin(s * 0.9 + ph) * A * 0.6),
        y: r2(Math.sin(s * 1.3 + ph * 1.3) * A),
        sx: r2(1 + w),
        sy: r2(1 - w),
    };
}
/**
 * A thing dropped from rest falling `h` px to a floor under gravity `g` (px/s²) and bouncing, losing `bounce` of its
 * speed each time: how far down it is `t` ms after it was let go (0 at the start, `h` on the floor) and whether it has
 * come to rest.
 */
function dropFall(t, h, g = 2400, bounce = 0.42) {
    const H = Math.max(0, fin(h, 0));
    const G = Math.max(1, fin(g, 2400));
    const e = clamp(fin(bounce, 0.42), 0, 0.9);
    let s = Math.max(0, fin(t, 0)) / 1000;
    if (!H)
        return { y: 0, done: true };
    const t1 = Math.sqrt((2 * H) / G);
    if (s < t1)
        return { y: r2(0.5 * G * s * s), done: false };
    s -= t1;
    let v = e * G * t1;
    for (let k = 0; k < 8 && v > 30; k++) {
        const T = (2 * v) / G;
        if (s < T)
            return { y: r2(H - (v * s - 0.5 * G * s * s)), done: false };
        s -= T;
        v *= e;
    }
    return { y: r2(H), done: true };
}
const PEEL_CORNERS = ['tl', 'tr', 'bl', 'br'];
/** A `corner` attribute as a corner (bottom right by default). */
const peelCorner = (v) => (PEEL_CORNERS.includes(v) ? v : 'br');
/**
 * The shapes of a `w` × `h` card whose `corner` is folded back by `d` px along a 45° crease: `front` is what is left of
 * the face (a CSS `polygon()`), `flap` the folded-over triangle lying on it and `hole` the bared triangle where the back
 * shows. `d` is kept between 0 and the shorter side, so the crease never leaves the card.
 */
function peelShapes(corner, w, h, d) {
    const W = Math.max(0, fin(w, 0));
    const H = Math.max(0, fin(h, 0));
    const D = clamp(fin(d, 0), 0, Math.min(W, H));
    const c = peelCorner(corner);
    const fx = c === 'tl' || c === 'bl';
    const fy = c === 'tl' || c === 'tr';
    // drawn for the bottom right corner, then mirrored
    const pt = (x, y) => `${r2(fx ? W - x : x)}px ${r2(fy ? H - y : y)}px`;
    const poly = (...p) => `polygon(${p.map(([x, y]) => pt(x, y)).join(', ')})`;
    return {
        front: poly([0, 0], [W, 0], [W, H - D], [W - D, H], [0, H]),
        flap: poly([W, H - D], [W - D, H], [W - D, H - D]),
        hole: poly([W, H - D], [W, H], [W - D, H]),
    };
}
/**
 * How far a corner is peeled when it is dragged (`dx`, `dy`) px from where it was grabbed: the drag measured along the
 * card's diagonal, towards its middle (a 45° crease moves half as far as the corner).
 */
function peelDrag(corner, dx, dy) {
    const c = peelCorner(corner);
    const sx = c === 'tl' || c === 'bl' ? 1 : -1;
    const sy = c === 'tl' || c === 'tr' ? 1 : -1;
    return r2(Math.max(0, (sx * fin(dx, 0) + sy * fin(dy, 0)) / 2));
}
/**
 * Tile `i` of `n`, `size` px across, thrown into a box `w` px wide: it starts above the box, spread across it, with a
 * little sideways speed and spin from `rnd` (a 0–1 generator, e.g. `seeded()`).
 */
function tossStart(i, n, w, size, rnd = Math.random) {
    const N = Math.max(1, Math.floor(fin(n, 1)));
    const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
    const S = Math.max(1, fin(size, 48));
    const W = Math.max(S, fin(w, 240));
    const lane = (W - S) / N;
    const r = () => clamp(fin(rnd(), 0.5), 0, 1);
    return {
        x: r2(S / 2 + lane * (k + 0.2 + r() * 0.6)),
        y: r2(-S * (0.8 + k * 0.9 + r() * 0.6)),
        vx: r2((r() - 0.5) * 260),
        vy: r2(80 + r() * 120),
        a: r2((r() - 0.5) * 60),
        va: r2((r() - 0.5) * 720),
        rest: false,
    };
}
/**
 * One step of `dt` ms for a tossed tile in a box `w` × `h` px: gravity `g` pulls it down, the walls and the floor bounce
 * it back (losing half its speed and some spin), the floor's friction slows it, and it comes to rest lying on the floor
 * at whatever tilt it landed with (kept within ±18°).
 */
function tossStep(t, dt, w, h, size, g = 2600) {
    if (t.rest)
        return t;
    const s = clamp(fin(dt, 16), 0, 64) / 1000;
    const S = Math.max(1, fin(size, 48));
    const W = Math.max(S, fin(w, 240));
    const H = Math.max(S, fin(h, 160));
    let { x, y, vx, vy, a, va } = t;
    vy += Math.max(0, fin(g, 2600)) * s;
    x += vx * s;
    y += vy * s;
    a += va * s;
    const half = S / 2;
    if (x < half)
        [x, vx, va] = [half, Math.abs(vx) * 0.5, -va * 0.6];
    else if (x > W - half)
        [x, vx, va] = [W - half, -Math.abs(vx) * 0.5, -va * 0.6];
    let rest = false;
    if (y > H - half) {
        y = H - half;
        vy = -Math.abs(vy) * 0.38;
        vx *= 0.72;
        va = va * 0.5 + (vx / half) * 20;
        if (Math.abs(vy) < 60 && Math.abs(vx) < 14) {
            rest = true;
            vx = vy = va = 0;
            a = clamp(((a % 360) + 540) % 360 - 180, -18, 18);
        }
    }
    return { x: r2(x), y: r2(y), vx: r2(vx), vy: r2(vy), a: r2(a), va: r2(va), rest };
}
/** Where tile `i` of `n` lies at rest when there is no motion (reduced motion): along the floor, each a little turned. */
function tossRest(i, n, w, h, size) {
    const N = Math.max(1, Math.floor(fin(n, 1)));
    const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
    const S = Math.max(1, fin(size, 48));
    const W = Math.max(S, fin(w, 240));
    const lane = (W - S) / N;
    return { x: r2(S / 2 + lane * (k + 0.5)), y: r2(Math.max(S, fin(h, 160)) - S / 2), vx: 0, vy: 0, a: [-12, 8, -4, 14, -9, 5][k % 6], va: 0, rest: true };
}
/* ---------------------------------------------------------------- mochi jump */
/** How charged a jump is after the mochi has been held down `ms` ms: 0–1, filling fast at first and reaching 1 at `full` ms. */
function mochiCharge(ms, full = 900) {
    const f = clamp(fin(ms, 0) / Math.max(1, fin(full, 900)), 0, 1);
    return r2(1 - (1 - f) * (1 - f));
}
/** The height (px) of a jump with `power` (0–1): a hop of 14 px at least, up to `max`. */
const jumpHeight = (power, max = 90) => r2(14 + (Math.max(14, fin(max, 90)) - 14) * clamp(fin(power, 0), 0, 1));
/**
 * A mochi's jump `t` ms after take-off to a height of `H` px under gravity `g` (px/s²): how high it is (`y`, up is
 * positive), its stretch while it flies (taller and thinner the faster it goes), the squash and wobble when it lands, and
 * whether it has settled.
 */
function mochiHop(t, H, g = 2600) {
    const h = Math.max(0, fin(H, 0));
    const G = Math.max(1, fin(g, 2600));
    const s = Math.max(0, fin(t, 0)) / 1000;
    const v0 = Math.sqrt(2 * G * h);
    const T = (2 * v0) / G;
    if (h && s < T) {
        const v = v0 - G * s;
        const k = squash(-0.6 * (Math.abs(v) / v0), 0.3);
        return { y: r2(v0 * s - 0.5 * G * s * s), sx: k.sx, sy: k.sy, done: false };
    }
    const tau = s - T;
    const amp = 0.18 + 0.22 * Math.min(1, h / 90);
    const p = amp * Math.exp(-tau / 0.11) * Math.cos(2 * Math.PI * 4.2 * tau);
    const k = squash(p / 0.3, 0.3);
    return { y: 0, sx: k.sx, sy: k.sy, done: tau > 0.6 };
}
/* ---------------------------------------------------------------- twin title */
/** A text split into the characters people see (emoji and accented letters stay whole where the browser can tell). */
function splitChars(text) {
    const s = String(text ?? '');
    const Seg = Intl.Segmenter;
    if (Seg)
        return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment);
    return Array.from(s);
}
/** The start delay (ms) of letter `i` of `n` in a stagger of `stagger` ms that runs from the `start`, the `end` or the `center` out. */
function letterDelay(i, n, stagger = 45, from = 'start') {
    const N = Math.max(1, Math.floor(fin(n, 1)));
    const k = clamp(Math.floor(fin(i, 0)), 0, N - 1);
    const st = Math.max(0, fin(stagger, 45));
    const pos = from === 'end' ? N - 1 - k : from === 'center' ? Math.abs(k - (N - 1) / 2) : k;
    return Math.round(pos * st);
}
/** The CSS translate of a title's outline twin `p` (0 in register, 1 fully apart) of the way to `offset` px down and right. */
const twinShift = (p, offset = 6) => {
    const d = r2(clamp(fin(p, 0), -0.5, 1.5) * fin(offset, 6));
    return `translate(${d}px, ${d}px)`;
};

var css = ":is(usa-talk-buddy,mo-talk-buddy,usa-mochi-jump,mo-mochi-jump,usa-follow-eyes,mo-follow-eyes){display:inline-block;vertical-align:middle;min-width:0}:is(usa-peek-buddy,mo-peek-buddy,usa-float-bubbles,mo-float-bubbles,usa-peel-card,mo-peel-card,usa-tile-toss,mo-tile-toss,usa-twin-title,mo-twin-title){display:block;min-width:0}.usa-toy{--mk-ink:var(--mo-kit-ink,#2b2b2e);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#f97316);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 55%,transparent);--mk-radius:var(--mo-kit-radius,22px);--mk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--mk-ink) 45%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--toy-body:var(--usa-toy-color,color-mix(in srgb,var(--mk-ink) 38%,var(--mk-paper)));--toy-eye:var(--usa-toy-eye,var(--mk-ink));box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-toy *,.usa-toy *::before,.usa-toy *::after{box-sizing:border-box}:where(button.usa-toy,.usa-toy button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-toy:focus-visible,.usa-toy :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-toy[disabled],.usa-toy [disabled],.usa-toy[aria-disabled=\"true\"]{cursor:not-allowed;opacity:.5}.usa-toy-blob{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:50% 50% 44% 44% / 62% 62% 38% 38%;background:var(--toy-body);box-shadow:inset 0 -6px 12px -6px rgb(0 0 0 / .18),inset 0 6px 10px -6px rgb(255 255 255 / .55);transform-origin:50% 100%;will-change:transform}.usa-toy-face{display:grid;justify-items:center;gap:10%;width:62%;transform:translate(var(--ex,0px),var(--ey,0px))}.usa-toy-eyes{display:flex;justify-content:space-between;width:62%}.usa-toy-eye{width:14%;min-width:4px;aspect-ratio:.82;border-radius:50%;background:var(--toy-eye);transform:scaleY(calc(1 - var(--lid,0) * .9))}.usa-toy-eyes .usa-toy-eye{width:auto;flex:0 0 18%}.usa-toy-mouth{width:16%;aspect-ratio:2;border:2px solid var(--toy-eye);border-top:0;border-radius:0 0 999px 999px;opacity:.8}.usa-toy-blob[data-mood=\"o\"] .usa-toy-mouth{aspect-ratio:1;border-top:2px solid var(--toy-eye);border-radius:50%}.usa-talk{display:inline-flex;align-items:flex-end;gap:12px;max-width:100%}.usa-talk-btn{position:relative;flex:0 0 auto;width:var(--usa-buddy-size,72px);height:calc(var(--usa-buddy-size,72px) * .82);border-radius:40%}.usa-talk-hint{position:absolute;left:50%;bottom:calc(100% + 4px);translate:-50% 0;white-space:nowrap;font-size:.72em;color:var(--mk-mute);transition:opacity .3s;pointer-events:none}.usa-talk[data-said] .usa-talk-hint{opacity:0}.usa-talk-bubble{position:relative;align-self:flex-start;min-height:2.4em;max-width:min(24ch,70vw);padding:.6em .9em;border-radius:16px;background:var(--usa-bubble-bg,var(--mk-paper));border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:var(--mk-shadow);font-size:.9em;line-height:1.45;transform-origin:0 100%;transform:scale(var(--pop,1));opacity:clamp(0,var(--pop,1) * 2,1)}.usa-talk-bubble::before{content:'';position:absolute;left:-7px;bottom:10px;width:12px;height:12px;background:inherit;border:inherit;border-top:0;border-right:0;transform:rotate(45deg);border-radius:0 0 0 3px}.usa-talk-bubble:empty{visibility:hidden}.usa-peek{position:relative;display:block;isolation:isolate}.usa-peek-card{position:relative;z-index:1;display:block;border-radius:var(--mk-radius);background:var(--usa-peek-card,var(--mk-paper));border:var(--mk-bw) var(--mk-bs) var(--mk-line);min-height:calc(var(--usa-buddy-size,56px) * .9)}.usa-peek-slot{position:absolute;z-index:0;width:var(--usa-buddy-size,56px);height:var(--usa-buddy-size,56px);pointer-events:none}.usa-peek[data-edge=\"top\"] .usa-peek-slot{bottom:calc(100% - var(--usa-buddy-size,56px));left:calc(var(--at,.5) * (100% - var(--usa-buddy-size,56px)))}.usa-peek[data-edge=\"bottom\"] .usa-peek-slot{top:calc(100% - var(--usa-buddy-size,56px));left:calc(var(--at,.5) * (100% - var(--usa-buddy-size,56px)))}.usa-peek[data-edge=\"left\"] .usa-peek-slot{right:calc(100% - var(--usa-buddy-size,56px));top:calc(var(--at,.5) * (100% - var(--usa-buddy-size,56px)))}.usa-peek[data-edge=\"right\"] .usa-peek-slot{left:calc(100% - var(--usa-buddy-size,56px));top:calc(var(--at,.5) * (100% - var(--usa-buddy-size,56px)))}.usa-peek-slot .usa-toy-blob{will-change:transform}.usa-bubbles{position:relative;display:block;width:100%;height:var(--usa-bubbles-height,200px);border-radius:var(--mk-radius);background:var(--mk-soft);overflow:hidden}.usa-bubble{position:absolute;left:0;top:0;width:var(--usa-bubble-size,72px);height:var(--usa-bubble-size,72px);display:grid;place-items:center;border-radius:50%}.usa-bubble-skin{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgb(255 255 255 / .95) 0 7%,rgb(255 255 255 / 0) 8%),radial-gradient(circle at 50% 50%,rgb(255 255 255 / .05) 55%,color-mix(in srgb,var(--usa-bubble-tint,#7dd3fc) 45%,rgb(255 255 255 / .6)) 100%);box-shadow:inset 0 0 0 1px rgb(255 255 255 / .7),0 6px 16px -10px rgb(0 0 0 / .35);transform:scale(var(--skin,1));opacity:clamp(0,var(--skin,1),1)}.usa-bubble-item{position:relative;font-size:calc(var(--usa-bubble-size,72px) * .42);line-height:1;transform:translateY(var(--fall,0px)) rotate(var(--tilt,0deg));pointer-events:none}.usa-bubble-ring{position:absolute;inset:-6px;border-radius:50%;border:2px dashed color-mix(in srgb,var(--usa-bubble-tint,#7dd3fc) 70%,#fff);opacity:var(--ring,0);transform:scale(calc(1 + (1 - var(--ring,0)) * .5));pointer-events:none}.usa-peel{position:relative;display:block;border-radius:var(--mk-radius)}.usa-peel-back{position:absolute;inset:0;border-radius:inherit;background:var(--usa-peel-back,var(--mk-accent));color:var(--usa-peel-back-ink,#fff);overflow:hidden;display:grid}.usa-peel-front{position:relative;z-index:1;border-radius:inherit;background:var(--usa-peel-front,var(--mk-paper));border:var(--mk-bw) var(--mk-bs) var(--mk-line);min-height:120px}.usa-peel-fold{position:absolute;inset:0;z-index:2;pointer-events:none;filter:drop-shadow(-3px -3px 4px rgb(0 0 0 / .18))}.usa-peel-flap{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(var(--fold-dir,315deg),color-mix(in srgb,var(--usa-peel-flap,var(--mk-paper)) 82%,#000) 0%,var(--usa-peel-flap,var(--mk-paper)) 45%,#fff 100%)}.usa-peel-tab{position:absolute;z-index:3;width:44px;height:44px;border-radius:12px;touch-action:none}.usa-peel[data-corner=\"br\"] .usa-peel-tab{right:0;bottom:0;cursor:nwse-resize}.usa-peel[data-corner=\"bl\"] .usa-peel-tab{left:0;bottom:0;cursor:nesw-resize}.usa-peel[data-corner=\"tr\"] .usa-peel-tab{right:0;top:0;cursor:nesw-resize}.usa-peel[data-corner=\"tl\"] .usa-peel-tab{left:0;top:0;cursor:nwse-resize}.usa-toss{position:relative;display:block;width:100%;height:var(--usa-toss-height,200px);border-radius:var(--mk-radius);background:var(--mk-soft);overflow:hidden}.usa-toss-tile{position:absolute;left:0;top:0;width:var(--usa-tile-size,56px);height:var(--usa-tile-size,56px);display:grid;place-items:center;border-radius:28%;background:var(--usa-tile-bg,var(--mk-paper));box-shadow:0 6px 14px -8px rgb(0 0 0 / .4),inset 0 -3px 0 rgb(0 0 0 / .06);font-size:calc(var(--usa-tile-size,56px) * .46);line-height:1;will-change:transform;touch-action:manipulation}.usa-toss-again{position:absolute;right:10px;top:10px;z-index:2;padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.78em}.usa-mochi{position:relative;display:grid;place-items:end center;width:calc(var(--usa-mochi-size,64px) * 2.2);height:calc(var(--usa-mochi-size,64px) * 2.9);border-radius:var(--mk-radius);padding-bottom:12px;background:var(--mk-soft);touch-action:none;user-select:none;-webkit-user-select:none}.usa-mochi::after{content:'';position:absolute;left:12%;right:12%;bottom:11px;height:2px;border-radius:2px;background:var(--mk-line)}.usa-mochi-shadow{position:absolute;bottom:8px;left:50%;width:calc(var(--usa-mochi-size,64px) * .9);height:8px;margin-left:calc(var(--usa-mochi-size,64px) * -.45);border-radius:50%;background:rgb(0 0 0 / .14);transform:scale(var(--sh,1));opacity:calc(.4 + var(--sh,1) * .6)}.usa-mochi-body{position:relative;z-index:1;width:var(--usa-mochi-size,64px);height:calc(var(--usa-mochi-size,64px) * .78);--toy-body:var(--usa-mochi-color,#f5d0c5)}.usa-mochi-meter{position:absolute;left:50%;top:10px;width:40%;height:4px;margin-left:-20%;border-radius:4px;background:var(--mk-line);overflow:hidden;opacity:clamp(0,var(--charge,0) * 4,1)}.usa-mochi-meter::after{content:'';position:absolute;inset:0;background:var(--mk-accent);transform-origin:0 50%;transform:scaleX(var(--charge,0))}.usa-twin{position:relative;display:block;line-height:1.1}.usa-twin-row{position:relative;display:inline-block;isolation:isolate;white-space:pre-wrap;color:var(--usa-twin-color,currentColor)}.usa-twin-ghost{position:absolute;inset:0;z-index:-1;color:transparent;-webkit-text-stroke:var(--usa-twin-stroke,1.5px) var(--usa-twin-outline,var(--mk-accent));transform:var(--shift,none);pointer-events:none}.usa-twin-ch{display:inline-block;white-space:pre;transform:translateY(.55em);opacity:0;transition:transform .7s cubic-bezier(.34,1.56,.64,1) var(--d,0ms),opacity .35s ease var(--d,0ms)}.usa-twin[data-in] .usa-twin-ch{transform:none;opacity:1}.usa-twin-sub{display:block;margin-top:.5em;font-size:.32em;letter-spacing:.4em;color:var(--mk-mute);opacity:0;transition:opacity .6s ease var(--sub-d,400ms),letter-spacing .9s cubic-bezier(.22,1,.36,1) var(--sub-d,400ms)}.usa-twin[data-in] .usa-twin-sub{opacity:1;letter-spacing:.18em}.usa-twin[data-still] .usa-twin-ch,.usa-twin[data-still] .usa-twin-sub{transition:none}.usa-eyes{display:inline-flex;gap:calc(var(--usa-eye-size,36px) * .18)}.usa-eyes-ball{position:relative;display:grid;place-items:center;width:var(--usa-eye-size,36px);aspect-ratio:1;border-radius:50%;background:var(--usa-eye-white,#fff);border:2px solid var(--usa-eye-ring,var(--mk-ink));overflow:hidden;transform:scale(var(--wide,1))}.usa-eyes-pupil{width:calc(44% * var(--iris,1));aspect-ratio:1;border-radius:50%;background:var(--usa-eye-pupil,var(--mk-ink));transform:translate(var(--px,0px),var(--py,0px));box-shadow:inset 3px 3px 0 -1px rgb(255 255 255 / .5)}.usa-eyes-lid{position:absolute;inset:-2px;background:var(--usa-eye-lid,var(--toy-body));transform-origin:50% 0;transform:scaleY(var(--lid,0))}@media (prefers-reduced-motion:reduce){.usa-twin-ch,.usa-twin-sub{transition:none}}";

exports.PEEK_EDGES = PEEK_EDGES;
exports.PEEL_CORNERS = PEEL_CORNERS;
exports.blinkGap = blinkGap;
exports.bubbleDrift = bubbleDrift;
exports.css = css;
exports.dropFall = dropFall;
exports.jumpHeight = jumpHeight;
exports.letterDelay = letterDelay;
exports.lidAt = lidAt;
exports.lookAt = lookAt;
exports.mochiCharge = mochiCharge;
exports.mochiHop = mochiHop;
exports.nextLine = nextLine;
exports.parseLines = parseLines;
exports.peekEdge = peekEdge;
exports.peekTransform = peekTransform;
exports.peelCorner = peelCorner;
exports.peelDrag = peelDrag;
exports.peelShapes = peelShapes;
exports.seeded = seeded;
exports.splitChars = splitChars;
exports.squash = squash;
exports.tossRest = tossRest;
exports.tossStart = tossStart;
exports.tossStep = tossStep;
exports.twinShift = twinShift;
exports.typedCount = typedCount;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/chunks/toy-kit-24-CeTwzD-p.cjs.map