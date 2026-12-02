'use strict';

/**
 * 17.23 helpers shared by the second set of parts rebuilt from 观默 (@guanmo_ai)'s UI Moments gallery (elastic-string,
 * merge-drops, jelly-cube, scrub-wave, zoom-slider, paper-plane, bell-toggle, tristate-check). Pure functions with no
 * DOM access, so they are easy to test. Original implementations of the ideas named in the gallery; no code, art or
 * wording from it. Sources: docs/ui-moments-17-23.md and showcase/guanmo-more.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;
/* ---------------------------------------------------------------- elastic string */
/**
 * How far a string pulled `pull` px off its line actually bends: freely up to half of `max`, then with growing
 * resistance, never past `max`. Keeps the sign.
 */
function pluckBend(pull, max = 60) {
    const m = Math.max(1, fin(max, 60));
    const p = fin(pull, 0);
    const a = Math.abs(p);
    const free = m / 2;
    const out = a <= free ? a : free + (m - free) * (1 - Math.exp(-(a - free) / (m - free)));
    return r2(Math.sign(p) * Math.min(m, out));
}
/**
 * The SVG path of a string `w` px long resting at height `y`. Held at (`at` × w, `y + bend`), it runs straight to the
 * point it is held at from both pins, the way a plucked string does; `at` is kept away from the pins.
 */
function stringPath(w, y, bend, at = 0.5) {
    const W = Math.max(1, fin(w, 200));
    const Y = fin(y, 0);
    const x = r2(W * clamp(fin(at, 0.5), 0.12, 0.88));
    return `M0 ${r2(Y)} L${x} ${r2(Y + fin(bend, 0))} L${r2(W)} ${r2(Y)}`;
}
/** The SVG path of a string swinging in its first mode: a smooth arch whose middle is `amp` px off the line. */
function swingPath(w, y, amp) {
    const W = Math.max(1, fin(w, 200));
    const Y = fin(y, 0);
    // a quadratic curve's middle sits halfway to its control point, so the control is twice as far out
    return `M0 ${r2(Y)} Q${r2(W / 2)} ${r2(Y + 2 * fin(amp, 0))} ${r2(W)} ${r2(Y)}`;
}
/**
 * The swing of a released string `t` ms after it was let go from `amp` px: a cosine at `freq` Hz under an exponential
 * decay that loses 1/e of its height every `decay` ms.
 */
function stringSwing(amp, t, freq = 7, decay = 380) {
    const ms = Math.max(0, fin(t, 0));
    const k = Math.max(1, fin(decay, 380));
    return r2(fin(amp, 0) * Math.exp(-ms / k) * Math.cos(2 * Math.PI * Math.max(0, fin(freq, 7)) * (ms / 1000)));
}
/** A string's swing frequency (Hz) for a `tension` (0.2–3, 1 = normal): it rises with the square root, as a real string's does. */
function stringFreq(tension) {
    return r2(7 * Math.sqrt(clamp(fin(tension, 1), 0.2, 3)));
}
/* ---------------------------------------------------------------- merge drops */
/** The radius of the drop two drops of radius `a` and `b` make when they merge: their areas add up. */
function mergedRadius(a, b) {
    return r2(Math.hypot(Math.max(0, fin(a, 0)), Math.max(0, fin(b, 0))));
}
/**
 * How strongly two drops pull on each other when their centres are `dist` px apart: 0 out of reach, rising to 1 when
 * their edges touch. `reach` is how far past touching the pull starts (px).
 */
function dropPull(dist, a, b, reach = 40) {
    const touch = Math.max(0, fin(a, 0)) + Math.max(0, fin(b, 0));
    const r = Math.max(1, fin(reach, 40));
    const gap = fin(dist, Infinity) - touch;
    if (!(gap < r))
        return 0;
    if (gap <= 0)
        return 1;
    const f = 1 - gap / r;
    return r2(f * f);
}
/** Whether a drop let go `dist` px from the other drop's centre merges into it: when they overlap by a third of the small one. */
const dropsMerge = (dist, big, small) => fin(dist, Infinity) <= Math.max(0, fin(big, 0)) + Math.max(0, fin(small, 0)) * 0.34;
/* ---------------------------------------------------------------- jelly cube */
/**
 * The squash and stretch of a jelly block moving at (`vx`, `vy`) px/s: it stretches along the motion and thins across
 * it, keeping its volume, by up to `max`. `angle` is the motion's direction in degrees.
 */
function jellyStretch(vx, vy, max = 0.28, per = 2600) {
    const x = fin(vx, 0);
    const y = fin(vy, 0);
    const s = Math.min(Math.max(0, fin(max, 0.28)), Math.hypot(x, y) / Math.max(1, fin(per, 2600)));
    const along = 1 + s;
    return { angle: s ? r2((Math.atan2(y, x) * 180) / Math.PI) : 0, along: r2(along), across: r2(1 / Math.sqrt(along)) };
}
/** The CSS transform of a jelly block at (`x`, `y`) px, stretched as `jellyStretch()` says, with an extra squash `press` (0–1). */
function jellyTransform(x, y, stretch, press = 0) {
    const p = clamp(fin(press, 0), -0.5, 0.5);
    const a = fin(stretch.angle, 0);
    return `translate(${r2(fin(x, 0))}px, ${r2(fin(y, 0))}px) rotate(${a}deg) scale(${r2(fin(stretch.along, 1) * (1 + p * 0.5))}, ${r2(fin(stretch.across, 1) * (1 - p))}) rotate(${r2(-a)}deg)`;
}
/** A drag (`dx`, `dy`) kept inside a box: free up to `room` px from home, then rubber-banded. */
function jellyLeash(dx, dy, room = 70) {
    const R = Math.max(1, fin(room, 70));
    const x = fin(dx, 0);
    const y = fin(dy, 0);
    const d = Math.hypot(x, y);
    if (d <= R)
        return { x: r2(x), y: r2(y) };
    const k = (R + R * 0.5 * (1 - Math.exp(-(d - R) / R))) / d;
    return { x: r2(x * k), y: r2(y * k) };
}
/* ---------------------------------------------------------------- scrub wave */
/** `n` bar heights (0.12–1) for a waveform, the same for the same `seed`: louder in the middle, like a voice note. */
function wavePeaks(n, seed = 1) {
    const k = clamp(Math.floor(fin(n, 48)), 1, 400);
    let s = (Math.floor(Math.abs(fin(seed, 1))) % 2147483646) + 1;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: k }, (_, i) => {
        const env = 0.45 + 0.55 * Math.sin(Math.PI * ((i + 0.5) / k));
        return r2(clamp(0.12 + 0.88 * env * (0.35 + 0.65 * rnd()), 0.12, 1));
    });
}
/** Bar heights from a comma or space separated list of numbers (0–1); bad entries and an empty list give `null`. */
function parsePeaks(list) {
    const out = String(list ?? '')
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number)
        .filter((n) => Number.isFinite(n))
        .map((n) => r2(clamp(n, 0.05, 1)));
    return out.length ? out : null;
}
/** `m:ss` (or `h:mm:ss`) for `s` seconds. */
function clockTime(s) {
    const t = Math.max(0, Math.floor(fin(s, 0)));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const sec = String(t % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
/**
 * How much bar `i` of `n` swells when the pointer is at `at` (0–1 across the wave): 1 under the pointer, fading to 0
 * over `reach` bars on each side (a cosine bump). Nothing when `at` is null.
 */
function swell(i, n, at, reach = 5) {
    if (at === null || !Number.isFinite(at))
        return 0;
    const k = Math.max(1, Math.floor(fin(n, 1)));
    const c = clamp(at, 0, 1) * k - 0.5;
    const d = Math.abs(fin(i, 0) - c);
    const r = Math.max(0.5, fin(reach, 5));
    return d >= r ? 0 : r2(0.5 + 0.5 * Math.cos((Math.PI * d) / r));
}
/* ---------------------------------------------------------------- zoom slider */
/**
 * The lift of tick `i` of `n` while the thumb is at `f` (0–1): ticks right by the thumb grow most, like icons in a
 * dock, falling off over `reach` ticks. 0–1.
 */
function tickLift(i, n, f, reach = 3) {
    const k = Math.max(2, Math.floor(fin(n, 24)));
    const at = clamp(fin(f, 0), 0, 1) * (k - 1);
    const d = Math.abs(fin(i, 0) - at);
    const r = Math.max(0.5, fin(reach, 3));
    return d >= r ? 0 : r2(Math.pow(1 - d / r, 2));
}
/** The text of a zoom value: `150%`, or with another unit `1.5×`. */
function zoomText(v, unit = '%') {
    const n = fin(v, 0);
    const u = String(unit ?? '%');
    return `${Math.round(n * 100) / 100}${u}`;
}
/* ---------------------------------------------------------------- paper plane */
/**
 * Where a paper plane is `t` (0–1) into its flight off a button: it dips back a little, then climbs away up and to the
 * right on a curve, nose following its path, shrinking as it goes. `dist` is how far it flies (px).
 */
function planeFlight(t, dist = 140) {
    const p = clamp(fin(t, 0), 0, 1);
    const D = Math.max(1, fin(dist, 140));
    if (p < 0.15) {
        // a little wind-up: back and down, nose tipping up
        const w = Math.sin(Math.PI * (p / 0.15));
        return { x: r2(-6 * w), y: r2(3 * w), angle: r2(-8 * w), scale: 1, opacity: 1 };
    }
    const g = (p - 0.15) / 0.85;
    // a quadratic climb up and to the right; the nose follows the curve's slope
    const angle = (Math.atan2(-1.1 * D * g, D * (0.1 + 1.8 * g)) * 180) / Math.PI;
    return { x: r2(D * (0.1 * g + 0.9 * g * g)), y: r2(-0.55 * D * g * g), angle: r2(angle), scale: r2(1 - 0.45 * g), opacity: r2(p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3) };
}
/* ---------------------------------------------------------------- bell toggle */
/**
 * A bell's swing (degrees) `t` ms after it was rung `amp` degrees: a damped pendulum. The clapper lags a quarter swing
 * behind and swings a little further (`clapper`).
 */
function bellSwing(t, amp = 18, freq = 3.2, decay = 420) {
    const ms = Math.max(0, fin(t, 0));
    const A = fin(amp, 18) * Math.exp(-ms / Math.max(1, fin(decay, 420)));
    const w = 2 * Math.PI * Math.max(0, fin(freq, 3.2)) * (ms / 1000);
    return { bell: r2(A * Math.sin(w)), clapper: r2(A * 1.3 * Math.sin(w - Math.PI / 2) * (ms < 30 ? ms / 30 : 1)) };
}
/** A badge count as shown: nothing for 0 or less, `99+` past 99. */
function bellBadge(n) {
    const k = Math.floor(fin(n, 0));
    return k <= 0 ? '' : k > 99 ? '99+' : String(k);
}
/* ---------------------------------------------------------------- tristate check */
/** The state of a parent checkbox over children that are `checked`: all, none, or some (mixed). */
function groupState(checked) {
    const list = Array.isArray(checked) ? checked : [];
    const on = list.filter(Boolean).length;
    return !list.length || on === 0 ? 'none' : on === list.length ? 'all' : 'some';
}
/** What the children become when the parent is pressed: all checked, unless they already all are. */
const pressParent = (checked) => {
    const all = groupState(checked) === 'all';
    return (Array.isArray(checked) ? checked : []).map(() => !all);
};
/**
 * The mark inside a checkbox as an SVG polyline in a 24 × 24 box, morphing with `m`: 0 a flat bar (mixed), 1 a tick.
 * The bar's three points slide to the tick's, so the line bends into the tick rather than being redrawn.
 */
function markPoints(m) {
    const t = clamp(fin(m, 1), -0.2, 1.2);
    const bar = [6, 12, 12, 12, 18, 12];
    const tick = [5.5, 12.5, 10, 17, 18.5, 7.5];
    return [0, 2, 4].map((i) => `${r2(bar[i] + (tick[i] - bar[i]) * t)},${r2(bar[i + 1] + (tick[i + 1] - bar[i + 1]) * t)}`).join(' ');
}

var css = ":is(usa-merge-drops,mo-merge-drops,usa-jelly-cube,mo-jelly-cube,usa-paper-plane,mo-paper-plane,usa-bell-toggle,mo-bell-toggle,usa-tristate-check,mo-tristate-check){display:inline-block;vertical-align:middle;min-width:0}:is(usa-elastic-string,mo-elastic-string,usa-scrub-wave,mo-scrub-wave,usa-zoom-slider,mo-zoom-slider){display:block;min-width:0}.usa-umk{--mk-ink:var(--mo-kit-ink,#18181b);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#4f46e5);--mk-on-accent:var(--mo-kit-on-accent,#ffffff);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 8%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 18%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 60%,transparent);--mk-radius:var(--mo-kit-radius,14px);--mk-shadow:var(--mo-kit-shadow,0 10px 26px -12px color-mix(in srgb,var(--mk-ink) 50%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-umk *,.usa-umk *::before,.usa-umk *::after{box-sizing:border-box}:where(button.usa-umk,.usa-umk button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-umk:focus-visible,.usa-umk :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-umk[disabled],.usa-umk[aria-disabled=\"true\"]{cursor:not-allowed;opacity:.5}.usa-estr{position:relative;display:block;width:100%;height:var(--usa-estring-height,120px);border-radius:var(--mk-radius);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.usa-estr:active{cursor:grabbing}.usa-estr-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.usa-estr-line{fill:none;stroke:var(--usa-estring-color,var(--mk-ink));stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.usa-estr-pin{fill:var(--usa-estring-pin,var(--mk-accent))}.usa-merge{display:block;width:var(--usa-merge-width,220px);max-width:100%;border-radius:var(--mk-radius);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}.usa-merge svg{display:block;width:100%;height:auto;overflow:visible}.usa-merge-liquid{fill:var(--usa-merge-color,var(--mk-accent))}.usa-merge[aria-pressed=\"false\"] .usa-merge-small{cursor:grab}.usa-jelly{position:relative;display:grid;place-items:center;width:calc(var(--usa-jelly-size,72px) * 2.6);height:calc(var(--usa-jelly-size,72px) * 2.2);border-radius:var(--mk-radius);background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-jelly-cube{position:relative;z-index:1;width:var(--usa-jelly-size,72px);aspect-ratio:1;border-radius:calc(var(--usa-jelly-size,72px) * .26);background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--usa-jelly-color,#22c55e) 45%,#fff),var(--usa-jelly-color,#22c55e) 55%,color-mix(in srgb,var(--usa-jelly-color,#22c55e) 75%,#000));box-shadow:inset 0 -8px 14px -6px rgb(0 0 0 / .3),inset 0 6px 10px -6px rgb(255 255 255 / .6);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;will-change:transform}.usa-jelly-cube:active{cursor:grabbing}.usa-jelly-shine{position:absolute;left:18%;top:14%;width:30%;height:18%;border-radius:50%;background:rgb(255 255 255 / .55);filter:blur(1px)}.usa-jelly-shadow{position:absolute;left:50%;top:calc(50% + var(--usa-jelly-size,72px) * .55);width:calc(var(--usa-jelly-size,72px) * .9);height:10px;margin-left:calc(var(--usa-jelly-size,72px) * -.45);border-radius:50%;background:color-mix(in srgb,var(--mk-ink) 22%,transparent);filter:blur(3px);opacity:calc(1 - var(--lift,0) * .6);transform:scale(calc(1 - var(--lift,0) * .3))}.usa-scrub{display:flex;align-items:center;gap:12px;width:100%;padding:8px 14px 8px 8px;border-radius:999px;background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-scrub-play{position:relative;flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--usa-scrub-color,var(--mk-accent));color:var(--mk-on-accent);box-shadow:var(--mk-shadow);transition:transform .15s}.usa-scrub-play:active{transform:scale(.92)}.usa-scrub-icon{display:block;width:14px;height:16px;margin-left:3px;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%);transition:clip-path .2s,margin .2s}.usa-scrub[data-playing] .usa-scrub-icon{margin-left:0;clip-path:polygon(0 0,36% 0,36% 100%,0 100%,0 0,64% 0,100% 0,100% 100%,64% 100%,64% 0)}.usa-scrub-wave{position:relative;flex:1;display:flex;align-items:center;gap:2px;height:36px;min-width:60px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:6px}.usa-scrub-bar{flex:1;min-width:1px;height:calc(var(--h,.5) * 100%);border-radius:2px;background:color-mix(in srgb,var(--mk-ink) 26%,transparent);transform:scaleY(calc(1 + var(--s,0) * .45));transition:background .12s}.usa-scrub-bar[data-on]{background:var(--usa-scrub-color,var(--mk-accent))}.usa-scrub-time{flex:none;min-width:7.5ch;text-align:right;font:600 .8rem/1 ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;color:var(--mk-mute)}.usa-zoom{display:flex;align-items:center;gap:10px;width:100%;padding:30px 10px 8px}.usa-zoom-step{flex:none;width:28px;height:28px;border-radius:50%;background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-weight:700;line-height:1}.usa-zoom-step[data-end]{opacity:.4}.usa-zoom-track{position:relative;flex:1;height:34px;min-width:80px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:6px}.usa-zoom-tick{position:absolute;bottom:4px;width:2px;height:calc(9px + var(--lift,0) * 18px);margin-left:-1px;border-radius:1px;background:color-mix(in srgb,var(--mk-ink) calc(28% + var(--lift,0) * 60%),transparent)}.usa-zoom-tick[data-major]{height:calc(14px + var(--lift,0) * 16px)}.usa-zoom-thumb{position:absolute;bottom:0;width:4px;height:34px;margin-left:-2px;border-radius:2px;background:var(--usa-zoom-color,var(--mk-accent));will-change:left}.usa-zoom-bubble{position:absolute;left:50%;bottom:calc(100% + 6px);padding:3px 8px;border-radius:999px;background:var(--usa-zoom-color,var(--mk-accent));color:var(--mk-on-accent);font:650 .78rem/1.2 ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;transform:translateX(-50%) scale(calc(.9 + var(--act,0) * .15));transform-origin:50% 100%}.usa-plane{position:relative;display:inline-flex;align-items:center;gap:10px;min-width:var(--usa-plane-width,132px);height:46px;padding:0 20px 0 16px;overflow:visible;border-radius:999px;background:var(--usa-plane-color,var(--mk-accent));color:var(--usa-plane-ink,var(--mk-on-accent));font-weight:650;box-shadow:var(--mk-shadow);transition:transform .15s}.usa-plane:active{transform:scale(.97)}.usa-plane[aria-disabled=\"true\"]{cursor:default}.usa-plane[disabled]{cursor:not-allowed;opacity:.5}.usa-plane-fly{position:relative;flex:none;display:block;width:22px;height:22px;transform:translate(calc((1 - var(--in,1)) * -22px),calc((1 - var(--in,1)) * 6px)) rotate(calc((1 - var(--in,1)) * 10deg)) scale(calc(.6 + var(--in,1) * .4));opacity:var(--in,1);will-change:transform}.usa-plane[data-state=\"idle\"] .usa-plane-fly{opacity:var(--in,1)}.usa-plane-fly svg,.usa-plane-check{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.usa-plane-fly path:first-child{fill:currentColor;fill-opacity:.18}.usa-plane-check{position:absolute;left:16px;top:50%;margin-top:-11px;stroke-width:2.6;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--c,0));opacity:var(--c,0)}.usa-plane-text{display:inline-block;transform:translateX(calc((1 - var(--in,1)) * 14px));opacity:calc(.25 + var(--in,1) * .75);white-space:nowrap}.usa-plane-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.usa-bell{position:relative;display:inline-grid;place-items:center;width:var(--usa-bell-size,52px);aspect-ratio:1;border-radius:50%;background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line);color:var(--usa-bell-color,var(--mk-ink))}.usa-bell svg{width:58%;height:58%;overflow:visible}.usa-bell-swing{transform-box:view-box;transform-origin:16px 4px;translate:0 calc(var(--off,0) * 1.5px);rotate:calc(var(--off,0) * -8deg)}.usa-bell-body{fill:currentColor;fill-opacity:calc(1 - var(--off,0) * .65);stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}.usa-bell-clapper{fill:currentColor;transform-box:view-box}.usa-bell-slash{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--off,0));opacity:calc(var(--off,0) * 4)}.usa-bell-badge{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--usa-bell-badge,#ef4444);color:#fff;font:700 .7rem/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px var(--mk-paper);transform:scale(var(--b,0));pointer-events:none}.usa-bell:not([data-count]) .usa-bell-badge{visibility:hidden}.usa-tri{display:grid;gap:2px;min-width:200px;padding:6px;border-radius:var(--mk-radius);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-tri-list{display:grid;gap:2px;margin:0;padding:0 0 0 22px;list-style:none}.usa-tri-row{display:flex;align-items:center;gap:10px;width:100%;padding:7px 10px;border-radius:calc(var(--mk-radius) - 6px);text-align:left}.usa-tri-row:hover{background:var(--mk-soft)}.usa-tri-parent{font-weight:650;border-bottom:var(--mk-bw) var(--mk-bs) var(--mk-line);border-radius:calc(var(--mk-radius) - 6px) calc(var(--mk-radius) - 6px) 0 0}.usa-tri-box{flex:none;display:grid;place-items:center;width:20px;height:20px;border-radius:6px;border:2px solid color-mix(in srgb,var(--mk-ink) 35%,transparent);background:color-mix(in srgb,var(--usa-tri-color,var(--mk-accent)) calc(var(--d,0) * 100%),transparent);border-color:color-mix(in srgb,var(--usa-tri-color,var(--mk-accent)) calc(var(--d,0) * 100%),color-mix(in srgb,var(--mk-ink) 35%,transparent));transform:scale(calc(.92 + var(--d,0) * .08))}.usa-tri-box svg{width:16px;height:16px;overflow:visible}.usa-tri-box polyline{fill:none;stroke:var(--mk-on-accent);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--d,0))}.usa-tri-pbox polyline{stroke-dashoffset:0;opacity:var(--d,0)}.usa-tri-text{font-size:.92rem}";

exports.bellBadge = bellBadge;
exports.bellSwing = bellSwing;
exports.clockTime = clockTime;
exports.css = css;
exports.dropPull = dropPull;
exports.dropsMerge = dropsMerge;
exports.groupState = groupState;
exports.jellyLeash = jellyLeash;
exports.jellyStretch = jellyStretch;
exports.jellyTransform = jellyTransform;
exports.markPoints = markPoints;
exports.mergedRadius = mergedRadius;
exports.parsePeaks = parsePeaks;
exports.planeFlight = planeFlight;
exports.pluckBend = pluckBend;
exports.pressParent = pressParent;
exports.stringFreq = stringFreq;
exports.stringPath = stringPath;
exports.stringSwing = stringSwing;
exports.swell = swell;
exports.swingPath = swingPath;
exports.tickLift = tickLift;
exports.wavePeaks = wavePeaks;
exports.zoomText = zoomText;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/chunks/moments-kit-23-Db-ZANlS.cjs.map