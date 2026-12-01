'use strict';

/**
 * 17.25 helpers shared by the desk toys (newton-cradle, snow-globe, rubber-stamp, hourglass, dice-roll, fortune-cookie,
 * sand-rake, tear-pad). Pure functions with no DOM access, so they are easy to test. Original Motionary designs after
 * everyday desk toys; nothing is taken from another library or site. Docs: docs/desk-toys-17-25.md, demo
 * showcase/desk-toys.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const easeOut = (e) => 1 - Math.pow(1 - clamp(e, 0, 1), 3);
/* ---------------------------------------------------------------- newton cradle */
/**
 * The swing of a Newton's cradle `t` ms after an end ball was let go from `amp`° (positive: the left ball was lifted,
 * negative: the right one). The two end balls take turns: the left one swings in, the click passes through the middle
 * balls and the right one swings out and back, and so on, each swing a little lower (`decay` ms time constant) until
 * it is still. `left` is the left ball's angle (0 or less), `right` the right ball's (0 or more), in degrees.
 */
function cradleSwing(t, amp = 30, period = 1100, decay = 2600) {
    const A = clamp(fin(amp, 30), -80, 80);
    const ms = Math.max(0, fin(t, 0));
    const k = Math.exp(-ms / Math.max(1, fin(decay, 2600)));
    if (Math.abs(A) * k < 0.4)
        return { left: 0, right: 0, done: true };
    const u = A * k * Math.cos((2 * Math.PI * ms) / Math.max(1, fin(period, 1100)));
    return { left: r2(-Math.max(0, u)), right: r2(Math.max(0, -u)), done: false };
}
/** How many clicks a cradle has made `t` ms into its swing: one each time the end balls meet the middle ones. */
const cradleClicks = (t, period = 1100) => Math.max(0, Math.floor(Math.max(0, fin(t, 0)) / (Math.max(1, fin(period, 1100)) / 2) + 0.5));
/** The angle (degrees, within ±`max`) of an end ball on a string `len` px long, pulled `dx` px sideways. */
function cradleLift(dx, len = 90, max = 50) {
    const L = Math.max(1, fin(len, 90));
    const deg = (Math.asin(clamp(fin(dx, 0) / L, -1, 1)) * 180) / Math.PI;
    const M = Math.max(0, fin(max, 50));
    return r2(clamp(deg, -M, M));
}
/** The floor of a globe `h` px tall: the snow settles `base` (share of the height) above its bottom. */
const globeFloor = (h, base = 0.2) => r2(Math.max(0, fin(h, 0)) * (1 - clamp(fin(base, 0.2), 0, 0.9)));
/** Flake `i` of `n` lying on the floor of a globe `w` × `h` px, spread across it (`rnd` jitters it). */
function flakeStart(i, n, w, h, rnd = Math.random) {
    const N = Math.max(1, Math.floor(fin(n, 1)));
    const W = Math.max(0, fin(w, 0));
    const pad = W * 0.12;
    const x = pad + ((Math.floor(fin(i, 0)) + 0.5 + (rnd() - 0.5) * 0.8) / N) * Math.max(0, W - 2 * pad);
    return { x: r2(clamp(x, 0, W)), y: globeFloor(h), vx: 0, vy: 0, rest: true };
}
/** A shake of strength `power` (0–1) throws a flake up and sideways (`rnd` picks how far). */
function globeShake(f, power = 1, rnd = Math.random) {
    const p = clamp(fin(power, 1), 0, 1);
    return { ...f, vx: r2((rnd() - 0.5) * 420 * p), vy: r2(-(180 + rnd() * 380) * p), rest: false };
}
/**
 * One step of `dt` ms for a flake in a globe `w` × `h` px: thick water slows it, it drifts down slowly (a light pull,
 * a low top speed), bounces softly off the sides and lies still once it reaches the floor.
 */
function flakeStep(f, dt, w, h) {
    if (f.rest)
        return f;
    const s = clamp(fin(dt, 16), 0, 50) / 1000;
    const drag = Math.exp(-s * 2.4);
    let vx = f.vx * drag;
    let vy = f.vy * drag + 70 * s;
    vy = Math.min(vy, 42);
    let x = f.x + vx * s;
    let y = f.y + vy * s;
    const W = Math.max(0, fin(w, 0));
    if (x < 0) {
        x = -x;
        vx = Math.abs(vx) * 0.5;
    }
    else if (x > W) {
        x = 2 * W - x;
        vx = -Math.abs(vx) * 0.5;
    }
    if (y < 4) {
        y = 4;
        vy = Math.abs(vy) * 0.3;
    }
    const floor = globeFloor(h);
    if (y >= floor && vy >= 0)
        return { x: r2(clamp(x, 0, W)), y: floor, vx: 0, vy: 0, rest: true };
    return { x: r2(clamp(x, 0, W)), y: r2(y), vx: r2(vx), vy: r2(vy), rest: false };
}
/* ---------------------------------------------------------------- rubber stamp */
/**
 * A stamp coming down `t` ms into a press that lasts `dur` ms: it drops from `lift` px above the paper (speeding up),
 * squashes on the paper as the ink goes down, then lifts away. `ink` turns 1 the moment it touches.
 */
function stampPress(t, dur = 460, lift = 70) {
    const D = Math.max(1, fin(dur, 460));
    const H = Math.max(0, fin(lift, 70));
    const e = clamp(fin(t, 0) / D, 0, 1);
    if (e >= 1)
        return { y: r2(-H), sy: 1, ink: 1, done: true };
    if (e < 0.4)
        return { y: r2(-H * (1 - (e / 0.4) ** 2)), sy: 1, ink: 0, done: false };
    if (e < 0.6) {
        const q = Math.sin(((e - 0.4) / 0.2) * Math.PI);
        return { y: 0, sy: r2(1 - 0.14 * q), ink: 1, done: false };
    }
    return { y: r2(-H * easeOut((e - 0.6) / 0.4)), sy: 1, ink: 1, done: false };
}
/** The tilt of a stamped mark for a random `roll` (0–1): up to `max`° either way, so no two look the same. */
const stampTilt = (roll, max = 9) => Math.round((clamp(fin(roll, 0.5), 0, 1) * 2 - 1) * Math.max(0, fin(max, 9)) * 10) / 10 + 0;
/** Where a mark `size` px across lands for a press at (`x`, `y`) on paper `w` × `h` px: kept wholly on the paper. */
function stampSpot(x, y, w, h, size = 96) {
    const S = Math.max(0, fin(size, 96)) / 2;
    const W = Math.max(0, fin(w, 0));
    const H = Math.max(0, fin(h, 0));
    const cx = W < 2 * S ? W / 2 : clamp(fin(x, W / 2), S, W - S);
    const cy = H < 2 * S ? H / 2 : clamp(fin(y, H / 2), S, H - S);
    return { x: r2(cx), y: r2(cy) };
}
/* ---------------------------------------------------------------- hourglass */
/**
 * How full each bulb of an hourglass is (as a share of its height) once `p` (0–1) of the sand has run: the top bulb
 * is a cone with its tip at the neck, so its sand sinks slowly at first and fast at the end (height = ∛ of what is
 * left); the bottom one fills the other way.
 */
function sandLevels(p) {
    const left = 1 - clamp(fin(p, 0), 0, 1);
    const top = r2(Math.cbrt(left));
    return { top, bottom: r2(1 - top) };
}
/** After a flip the sand that had run (`elapsed` of `dur` ms) is on top again, so `dur − elapsed` has run. */
const hourglassFlip = (elapsed, dur) => {
    const D = Math.max(0, fin(dur, 0));
    return D - clamp(fin(elapsed, 0), 0, D);
};
/** `ms` as a clock, rounded up to the second: `0:05`, `1:30`, `1:02:03`. */
function clockLabel(ms) {
    const s = Math.ceil(Math.max(0, fin(ms, 0)) / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
/* ---------------------------------------------------------------- dice */
/** The turn (degrees about x and y) that brings each face of a die to the front. */
const DIE_FACES = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: -90 },
    3: { x: -90, y: 0 },
    4: { x: 90, y: 0 },
    5: { x: 0, y: 90 },
    6: { x: 0, y: 180 },
};
/** A die value, 1–6, for a random `roll` (0–1). */
const dieValue = (roll) => clamp(Math.floor(clamp(fin(roll, 0), 0, 0.9999) * 6) + 1, 1, 6);
/**
 * Where a die at `from` should turn to so it shows `value` after `spins` extra full turns on each axis, always turning
 * forwards from where it is.
 */
function dieTarget(value, from = { x: 0, y: 0 }, spins = 2) {
    const f = DIE_FACES[clamp(Math.round(fin(value, 1)), 1, 6)];
    const S = Math.max(0, Math.round(fin(spins, 2)));
    const base = (v) => Math.ceil(fin(v, 0) / 360) * 360;
    return { x: base(from.x) + 360 * S + f.x, y: base(from.y) + 360 * S + f.y };
}
/**
 * A die tumbling from `from` to `to` (degrees) `t` ms into a roll of `dur` ms: it turns fast and slows down, hopping
 * up `hop` px a couple of times, lower each time, and lands.
 */
function dieRoll(t, from, to, dur = 900, hop = 34) {
    const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 900)), 0, 1);
    if (e >= 1)
        return { x: to.x, y: to.y, lift: 0, done: true };
    const k = easeOut(e);
    const lift = Math.max(0, fin(hop, 34)) * (1 - e) * Math.abs(Math.sin(e * 2 * Math.PI));
    return { x: r2(from.x + (to.x - from.x) * k), y: r2(from.y + (to.y - from.y) * k), lift: r2(lift), done: false };
}
/* ---------------------------------------------------------------- fortune cookie */
/**
 * A fortune cookie `t` ms after it is tapped: it wobbles (`wobble`, degrees) for 280 ms, then its halves come apart
 * (`split` 0–1, with a little overshoot) and the paper slip slides out (`slip` 0–1). Done after 1100 ms.
 */
function crackPhase(t) {
    const ms = Math.max(0, fin(t, 0));
    if (ms >= 1100)
        return { wobble: 0, split: 1, slip: 1, done: true };
    const w = ms < 280 ? 7 * Math.sin((ms / 280) * 3 * Math.PI) * (1 - ms / 280) : 0;
    const se = clamp((ms - 280) / 380, 0, 1);
    // ease out with a small overshoot past 1
    const split = se ? 1 + 2.2 * (se - 1) ** 3 + 1.2 * (se - 1) ** 2 : 0;
    return { wobble: r2(w), split: r2(split), slip: r2(easeOut((ms - 560) / 540)), done: false };
}
/* ---------------------------------------------------------------- sand rake */
/**
 * The tips of a rake with `tines` tines `gap` px apart, its middle at (`x`, `y`), dragged in the direction `angle`
 * (radians): they lie across the way it moves, so the grooves run side by side behind it.
 */
function tinePoints(x, y, angle, tines = 4, gap = 9) {
    const n = clamp(Math.round(fin(tines, 4)), 1, 9);
    const g = Math.max(0, fin(gap, 9));
    const a = fin(angle, 0) + Math.PI / 2;
    const ox = Math.cos(a);
    const oy = Math.sin(a);
    return Array.from({ length: n }, (_, i) => {
        const d = (i - (n - 1) / 2) * g;
        return { x: r2(fin(x, 0) + ox * d), y: r2(fin(y, 0) + oy * d) };
    });
}
/** The way a rake faces after moving (`dx`, `dy`): along the move, or `prev` for a move too small to tell. */
function rakeAngle(dx, dy, prev = 0) {
    const x = fin(dx, 0);
    const y = fin(dy, 0);
    if (Math.hypot(x, y) < 1.5)
        return fin(prev, 0);
    return Math.round(Math.atan2(y, x) * 1000) / 1000 + 0;
}
/** How deep a groove `age` ms old still looks when the sand smooths itself over `fade` ms (0: never). */
const grooveAlpha = (age, fade = 0) => {
    const F = fin(fade, 0);
    if (!(F > 0))
        return 1;
    return r2(clamp(1 - Math.max(0, fin(age, 0)) / F, 0, 1));
};
/* ---------------------------------------------------------------- tear pad */
/** How far a sheet `h` px tall is torn after a drag of (`dx`, `dy`): 1 once it has been pulled 45% of its height. */
function padTear(dx, dy, h) {
    const pull = Math.max(fin(dy, 0), Math.abs(fin(dx, 0)) * 0.8);
    return r2(clamp(pull / Math.max(1, fin(h, 1) * 0.45), 0, 1));
}
/**
 * A sheet torn off a pad, `t` ms later: it flutters to the `dir` side (−1 left, 1 right), turning as it drops under a
 * light pull, and fades out. Done after 720 ms.
 */
function padFall(t, dir = 1) {
    const D = fin(dir, 1) < 0 ? -1 : 1;
    const ms = clamp(fin(t, 0), 0, 720);
    const s = ms / 1000;
    const e = ms / 720;
    return {
        x: r2(D * (150 * easeOut(e) + 14 * Math.sin(e * 3 * Math.PI))),
        y: r2(-30 * s + 0.5 * 1500 * s * s),
        a: r2(D * (34 * easeOut(e) + 6 * Math.sin(e * 4 * Math.PI))),
        o: r2(1 - e * e),
        done: ms >= 720,
    };
}

var css = ":is(usa-newton-cradle,mo-newton-cradle,usa-snow-globe,mo-snow-globe,usa-hourglass,mo-hourglass,usa-dice-roll,mo-dice-roll,usa-fortune-cookie,mo-fortune-cookie,usa-tear-pad,mo-tear-pad){display:inline-block;vertical-align:middle;min-width:0}:is(usa-rubber-stamp,mo-rubber-stamp,usa-sand-rake,mo-sand-rake){display:block;min-width:0}.usa-desk{--mk-ink:var(--mo-kit-ink,#2b2b2e);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#e2553d);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 55%,transparent);--mk-radius:var(--mo-kit-radius,22px);--mk-shadow:var(--mo-kit-shadow,0 10px 24px -14px color-mix(in srgb,var(--mk-ink) 45%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--metal:var(--usa-desk-metal,color-mix(in srgb,var(--mk-ink) 30%,#d7dbe2));box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-desk *,.usa-desk *::before,.usa-desk *::after{box-sizing:border-box}:where(button.usa-desk,.usa-desk button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-desk:focus-visible,.usa-desk :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-desk [disabled],.usa-desk[disabled]{cursor:not-allowed;opacity:.5}.usa-desk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-desk-pill{padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.78em;line-height:1.3}.usa-cradle{position:relative;display:block;width:calc(var(--usa-cradle-ball,28px) * (var(--n,5) + 3));height:calc(var(--usa-cradle-len,96px) + var(--usa-cradle-ball,28px) + 36px);border-radius:var(--mk-radius);background:var(--mk-soft);touch-action:none;user-select:none;-webkit-user-select:none}.usa-cradle::before{content:'';position:absolute;left:calc(var(--usa-cradle-ball,28px) * .6);right:calc(var(--usa-cradle-ball,28px) * .6);top:14px;height:4px;border-radius:4px;background:var(--metal)}.usa-cradle::after{content:'';position:absolute;left:calc(var(--usa-cradle-ball,28px) * .6);right:calc(var(--usa-cradle-ball,28px) * .6);bottom:10px;height:6px;border-radius:6px;background:var(--mk-line)}.usa-cradle-arm{position:absolute;top:16px;left:calc(50% + (var(--i,0) - (var(--n,5) - 1) / 2) * var(--usa-cradle-ball,28px));width:0;height:calc(var(--usa-cradle-len,96px) + var(--usa-cradle-ball,28px));transform-origin:0 0;transform:rotate(var(--a,0deg));will-change:transform}.usa-cradle-arm::before{content:'';position:absolute;left:-.5px;top:0;width:1px;height:var(--usa-cradle-len,96px);background:var(--mk-mute)}.usa-cradle-ball{position:absolute;left:calc(var(--usa-cradle-ball,28px) / -2);bottom:0;width:var(--usa-cradle-ball,28px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff 0 8%,var(--usa-cradle-color,var(--metal)) 45%,color-mix(in srgb,var(--usa-cradle-color,var(--metal)) 60%,#000) 100%);box-shadow:0 4px 8px -4px rgb(0 0 0 / .4)}.usa-cradle-arm[data-end] .usa-cradle-ball{cursor:grab}.usa-globe{position:relative;display:inline-grid;justify-items:center;width:var(--usa-globe-size,180px)}.usa-globe-dome{position:relative;display:block;width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--usa-globe-water,#bfe3ff) 50%,#fff),var(--usa-globe-water,#bfe3ff) 70%,color-mix(in srgb,var(--usa-globe-water,#bfe3ff) 70%,var(--mk-ink)) 100%);box-shadow:inset 0 -14px 24px -12px rgb(0 0 0 / .25),inset 10px 10px 18px -8px rgb(255 255 255 / .8),var(--mk-shadow);transform:translate(var(--gx,0px),var(--gy,0px)) rotate(var(--ga,0deg));touch-action:none;isolation:isolate}.usa-globe-dome::after{content:'';position:absolute;left:16%;top:12%;width:22%;height:12%;border-radius:50%;background:rgb(255 255 255 / .55);transform:rotate(-30deg);pointer-events:none}.usa-globe-scene{position:absolute;left:0;right:0;bottom:20%;display:flex;justify-content:center;align-items:flex-end;font-size:calc(var(--usa-globe-size,180px) * .26);line-height:1;pointer-events:none}.usa-globe-ground{position:absolute;left:0;right:0;bottom:0;height:21%;background:var(--usa-snow,#fff);border-radius:40% 40% 0 0 / 30% 30% 0 0;pointer-events:none}.usa-globe-snow{position:absolute;inset:0;pointer-events:none}.usa-globe-flake{position:absolute;left:0;top:0;width:var(--s,4px);height:var(--s,4px);margin:calc(var(--s,4px) / -2) 0 0 calc(var(--s,4px) / -2);border-radius:50%;background:var(--usa-snow,#fff);box-shadow:0 0 2px rgb(0 0 0 / .12)}.usa-globe-base{width:76%;height:calc(var(--usa-globe-size,180px) * .16);margin-top:-6%;border-radius:12px 12px 18px 18px;background:linear-gradient(var(--usa-globe-base,#8b5a3c),color-mix(in srgb,var(--usa-globe-base,#8b5a3c) 70%,#000));box-shadow:var(--mk-shadow)}.usa-stamp{position:relative;display:block}.usa-stamp-paper{position:relative;display:block;width:100%;height:var(--usa-stamp-height,220px);border-radius:calc(var(--mk-radius) * .6);background:var(--usa-stamp-paper,#fffdf6);border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:var(--mk-shadow);overflow:hidden;cursor:crosshair}.usa-stamp-mark{position:absolute;left:0;top:0;display:grid;place-items:center;min-width:var(--usa-stamp-size,96px);padding:.35em .7em;border:3px double var(--usa-stamp-ink,var(--mk-accent));border-radius:var(--round,8px);color:var(--usa-stamp-ink,var(--mk-accent));font-weight:800;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;transform:translate(-50%,-50%) rotate(var(--tilt,0deg));opacity:.86;mix-blend-mode:multiply;-webkit-mask:radial-gradient(circle at var(--gx,30%) var(--gy,40%),transparent 0 6px,#000 7px),radial-gradient(circle at var(--hx,70%) var(--hy,70%),rgb(0 0 0 / .55) 0 10px,#000 11px);-webkit-mask-composite:source-in;mask:radial-gradient(circle at var(--gx,30%) var(--gy,40%),transparent 0 6px,#000 7px) intersect,radial-gradient(circle at var(--hx,70%) var(--hy,70%),rgb(0 0 0 / .55) 0 10px,#000 11px)}.usa-stamp[data-shape=\"round\"] .usa-stamp-mark{--round:50%;aspect-ratio:1;min-width:calc(var(--usa-stamp-size,96px) * .9);padding:.3em;white-space:normal;text-align:center;font-size:.8em}.usa-stamp-mark[data-new]{animation:usa-stamp-ink .5s ease-out both}@keyframes usa-stamp-ink{from{opacity:.3;filter:blur(.6px)}to{opacity:.86;filter:none}}.usa-stamp-tool{position:absolute;left:0;top:0;width:calc(var(--usa-stamp-size,96px) * .7);height:calc(var(--usa-stamp-size,96px) * .9);margin:calc(var(--usa-stamp-size,96px) * -.85) 0 0 calc(var(--usa-stamp-size,96px) * -.35);pointer-events:none;transform-origin:50% 100%;visibility:hidden}.usa-stamp-tool::before{content:'';position:absolute;left:28%;right:28%;top:0;height:48%;border-radius:40% 40% 8px 8px;background:var(--usa-stamp-handle,#8b5a3c)}.usa-stamp-tool::after{content:'';position:absolute;left:0;right:0;bottom:0;height:52%;border-radius:6px;background:linear-gradient(#5b5b62,#2f2f35);box-shadow:inset 0 -6px 0 var(--usa-stamp-ink,var(--mk-accent))}.usa-stamp-tool[data-on]{visibility:visible}.usa-hour{display:inline-grid;justify-items:center;gap:8px}.usa-hour-glass{position:relative;display:grid;grid-template-rows:1fr 6px 1fr;width:var(--usa-hour-size,72px);height:calc(var(--usa-hour-size,72px) * 1.7);padding:8px 6px;transform:rotate(var(--r,0deg));will-change:transform}.usa-hour-glass::before,.usa-hour-glass::after{content:'';position:absolute;left:-4px;right:-4px;height:8px;border-radius:4px;background:var(--usa-hour-frame,#8b5a3c)}.usa-hour-glass::before{top:0}.usa-hour-glass::after{bottom:0}.usa-hour-bulb{position:relative;overflow:hidden;background:color-mix(in srgb,var(--usa-hour-glass,#cfe8ff) 55%,transparent)}.usa-hour-bulb[data-top]{clip-path:polygon(0 0,100% 0,54% 100%,46% 100%)}.usa-hour-bulb[data-bottom]{clip-path:polygon(46% 0,54% 0,100% 100%,0 100%)}.usa-hour-sand{position:absolute;left:0;right:0;bottom:0;height:calc(var(--fill,0) * 100%);background:var(--usa-hour-sand,#e0b35a);transition:height .25s linear}.usa-hour-neck{position:relative}.usa-hour-stream{position:absolute;left:50%;top:-40%;width:2px;height:calc(100% + var(--usa-hour-size,72px) * .8);margin-left:-1px;background:var(--usa-hour-sand,#e0b35a);opacity:0;transition:opacity .2s}.usa-hour[data-running] .usa-hour-stream{opacity:1}.usa-hour-time{font:600 .9em/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums;color:var(--mk-mute)}.usa-dice{display:inline-grid;justify-items:center;gap:8px}.usa-dice-tray{display:flex;gap:calc(var(--usa-die-size,56px) * .5);align-items:flex-end;padding:calc(var(--usa-die-size,56px) * .7) calc(var(--usa-die-size,56px) * .5) calc(var(--usa-die-size,56px) * .35);border-radius:var(--mk-radius);background:var(--usa-dice-felt,#1f6b4a);box-shadow:inset 0 4px 14px rgb(0 0 0 / .35);perspective:600px}.usa-die{position:relative;width:var(--usa-die-size,56px);aspect-ratio:1;transform-style:preserve-3d;transform:translateY(calc(var(--lift,0px) * -1)) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));will-change:transform}.usa-die-face{position:absolute;inset:0;display:grid;grid-template:repeat(3,1fr) / repeat(3,1fr);padding:14%;border-radius:18%;background:var(--usa-die-color,#fffdf8);box-shadow:inset 0 0 0 1px rgb(0 0 0 / .08),inset 0 -4px 8px rgb(0 0 0 / .08);backface-visibility:hidden}.usa-die-face[data-f=\"1\"]{transform:translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-face[data-f=\"6\"]{transform:rotateY(180deg) translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-face[data-f=\"2\"]{transform:rotateY(90deg) translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-face[data-f=\"5\"]{transform:rotateY(-90deg) translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-face[data-f=\"3\"]{transform:rotateX(90deg) translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-face[data-f=\"4\"]{transform:rotateX(-90deg) translateZ(calc(var(--usa-die-size,56px) / 2))}.usa-die-pip{width:70%;aspect-ratio:1;margin:auto;border-radius:50%;background:var(--usa-die-pip,var(--mk-ink));box-shadow:inset 1px 1px 2px rgb(0 0 0 / .4)}.usa-die-face[data-f=\"1\"] .usa-die-pip{background:var(--usa-die-one,var(--mk-accent))}.usa-dice-total{font-size:.85em;color:var(--mk-mute);min-height:1.3em}.usa-cookie{display:inline-grid;justify-items:center;gap:10px}.usa-cookie-btn{position:relative;width:var(--usa-cookie-size,120px);height:calc(var(--usa-cookie-size,120px) * .8);transform:rotate(var(--wob,0deg))}.usa-cookie-half{position:absolute;bottom:6%;width:52%;height:70%;background:radial-gradient(circle at 70% 30%,color-mix(in srgb,var(--usa-cookie-color,#e8b35e) 60%,#fff),var(--usa-cookie-color,#e8b35e) 55%,color-mix(in srgb,var(--usa-cookie-color,#e8b35e) 75%,#6b3a10) 100%);box-shadow:inset 0 -6px 10px -6px rgb(0 0 0 / .3);will-change:transform}.usa-cookie-half[data-l]{left:0;border-radius:100% 10% 30% 70% / 100% 20% 60% 50%;transform-origin:100% 100%;transform:translateX(calc(var(--split,0) * -12%)) rotate(calc(var(--split,0) * -26deg))}.usa-cookie-half[data-r]{right:0;border-radius:10% 100% 70% 30% / 20% 100% 50% 60%;transform-origin:0 100%;transform:translateX(calc(var(--split,0) * 12%)) rotate(calc(var(--split,0) * 26deg))}.usa-cookie-slip{position:absolute;left:50%;bottom:30%;z-index:1;width:max-content;max-width:min(30ch,76vw);padding:.45em .8em;border-radius:3px;background:var(--usa-cookie-slip,#fffdf3);box-shadow:0 2px 6px -2px rgb(0 0 0 / .3);font-size:.82em;line-height:1.35;text-align:center;transform:translate(-50%,calc(var(--slip,0) * -70%)) scaleX(calc(.15 + var(--slip,0) * .85));opacity:clamp(0,var(--slip,0) * 3,1);pointer-events:none}.usa-cookie-again{min-height:1.6em}.usa-cookie-again[hidden]{display:none}.usa-rake{position:relative;display:grid;gap:8px}.usa-rake-tray{position:relative;display:block;width:100%;height:var(--usa-rake-height,220px);border-radius:calc(var(--mk-radius) * .6);background:var(--usa-rake-sand,#e9dcc0);box-shadow:inset 0 0 0 6px color-mix(in srgb,var(--usa-rake-frame,#6b4a2f) 80%,transparent),inset 0 0 24px rgb(0 0 0 / .18);overflow:hidden;touch-action:none;cursor:none}.usa-rake-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.usa-rake-stone{position:absolute;left:0;top:0;width:var(--s,34px);height:calc(var(--s,34px) * .72);margin:calc(var(--s,34px) * -.36) 0 0 calc(var(--s,34px) * -.5);border-radius:50% 46% 52% 48%;background:radial-gradient(circle at 35% 30%,#9a9aa0,#55555c 70%);box-shadow:0 0 0 5px rgb(0 0 0 / .05),0 0 0 11px rgb(0 0 0 / .035),0 3px 4px rgb(0 0 0 / .3);pointer-events:none}.usa-rake-tool{position:absolute;left:0;top:0;width:calc(var(--w,40px) + 10px);height:6px;margin:-3px 0 0 calc((var(--w,40px) + 10px) / -2);border-radius:3px;background:var(--usa-rake-frame,#6b4a2f);opacity:0;transform:translate(var(--tx,0px),var(--ty,0px)) rotate(var(--ta,90deg));transition:opacity .2s;pointer-events:none}.usa-rake-tray[data-raking] .usa-rake-tool,.usa-rake-tray:hover .usa-rake-tool,.usa-rake-tray:focus-visible .usa-rake-tool{opacity:.85}.usa-rake-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.8em;color:var(--mk-mute)}.usa-pad{display:inline-grid;justify-items:center;gap:10px}.usa-pad-stack{position:relative;width:var(--usa-pad-width,160px);height:var(--usa-pad-height,170px);margin-top:14px}.usa-pad-stack::before{content:'';position:absolute;left:8%;right:8%;top:-12px;height:16px;z-index:50;border-radius:6px 6px 2px 2px;background:var(--usa-pad-binding,var(--mk-accent));box-shadow:0 2px 4px rgb(0 0 0 / .2)}.usa-pad-sheet{position:absolute;inset:0;display:grid;place-items:center;padding:16px;border-radius:2px 2px 10px 10px;background:var(--usa-pad-paper,#fffdf6);border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:0 1px 0 var(--mk-line);text-align:center;transform-origin:50% 0;transform:translate(var(--x,0px),var(--y,0px)) rotate(var(--a,0deg));opacity:var(--o,1);touch-action:none;user-select:none;-webkit-user-select:none}.usa-pad-sheet[data-top]{cursor:grab}.usa-pad-sheet[data-torn]{visibility:hidden}.usa-pad-sheet[data-falling]{visibility:visible;pointer-events:none}.usa-pad-empty{position:absolute;inset:0;display:grid;place-items:center;color:var(--mk-mute);font-size:.85em;border:2px dashed var(--mk-line);border-radius:2px 2px 10px 10px}";

exports.DIE_FACES = DIE_FACES;
exports.clockLabel = clockLabel;
exports.crackPhase = crackPhase;
exports.cradleClicks = cradleClicks;
exports.cradleLift = cradleLift;
exports.cradleSwing = cradleSwing;
exports.css = css;
exports.dieRoll = dieRoll;
exports.dieTarget = dieTarget;
exports.dieValue = dieValue;
exports.flakeStart = flakeStart;
exports.flakeStep = flakeStep;
exports.globeFloor = globeFloor;
exports.globeShake = globeShake;
exports.grooveAlpha = grooveAlpha;
exports.hourglassFlip = hourglassFlip;
exports.padFall = padFall;
exports.padTear = padTear;
exports.rakeAngle = rakeAngle;
exports.sandLevels = sandLevels;
exports.stampPress = stampPress;
exports.stampSpot = stampSpot;
exports.stampTilt = stampTilt;
exports.tinePoints = tinePoints;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/chunks/desk-kit-25-BQZKH9Es.cjs.map