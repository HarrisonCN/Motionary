'use strict';

/**
 * 18.7 "Six scenes": helpers shared by `<mo-glass-folder>`, `<mo-sand-player>`, `<mo-frost-card>`,
 * `<mo-studio-rail>`, `<mo-fluted-glass>` and `<mo-particle-orb>`, rebuilt from the six small scenes in a clip that
 * Dario (@dariosolenne) shared on X on 2026-12-19. Every part is an original implementation made from watching the
 * clip, with no code, art or wording from it.
 *
 * Pure maths first (fans, rings, a chart, flutes, particle shapes), so it can be tested and reused, then two small DOM
 * helpers (a sharp canvas and a spring follower on the shared frame scheduler).
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const sclamp = (n, lo, hi) => Math.min(hi, Math.max(lo, fin(n, lo)));
const slerp = (a, b, k) => a + (b - a) * k;
/** Rounds to two decimals; never returns -0. */
const r2 = (n) => Math.round(fin(n, 0) * 100) / 100 + 0;
const TAU = Math.PI * 2;
/**
 * Where the papers inside a folder sit. Closed they stand in a tidy stack just above the rim; open they lift and fan
 * out like a hand of cards (the middle one highest). `n` cards, `open` 0–1.
 */
function folderFan(n, open) {
    const c = Math.max(0, Math.min(5, Math.round(fin(n, 3))));
    const k = sclamp(open, 0, 1);
    const out = [];
    for (let i = 0; i < c; i++) {
        const m = c > 1 ? i / (c - 1) - 0.5 : 0; // -0.5 … 0.5
        out.push({
            x: r2(m * (8 + 70 * k)),
            y: r2(-(4 + i * 3) - k * (26 + (0.5 - Math.abs(m)) * 22)),
            r: r2(m * (4 + 22 * k)),
        });
    }
    return out;
}
/** Soft "photo" gradients for the papers, by tone. Original colours. */
const FOLDER_PHOTOS = /*#__PURE__*/ Object.freeze({
    light: [
        'linear-gradient(160deg,#f6c99a 0%,#e48a6a 45%,#7b4a5c 100%)',
        'linear-gradient(170deg,#cfe3f4 0%,#9bb8d6 50%,#55688a 100%)',
        'linear-gradient(150deg,#f3e6c9 0%,#d8b98a 55%,#9a7650 100%)',
        'linear-gradient(165deg,#d9ecd9 0%,#9cc6a4 50%,#4f7a62 100%)',
    ],
    frost: [
        'linear-gradient(160deg,#eef2f6 0%,#cfd8e2 100%)',
        'linear-gradient(160deg,#e9edf2 0%,#c6cfda 100%)',
        'linear-gradient(160deg,#f2f4f7 0%,#d5dbe3 100%)',
    ],
    dark: [
        'linear-gradient(160deg,#ff9a62 0%,#9b2f5f 50%,#2a1730 100%)',
        'linear-gradient(170deg,#6e7cff 0%,#3a2a6e 55%,#120f22 100%)',
        'linear-gradient(150deg,#ffcf6b 0%,#c2503a 50%,#2b1410 100%)',
    ],
});
const folderTone = (v) => (v === 'frost' || v === 'dark' ? v : 'light');
/* ---------------------------------------------------------------- sand player */
/** "m:ss". */
function clock(s) {
    const t = Math.max(0, Math.floor(fin(s, 0)));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
/** "3:42" → 222 (seconds); anything else → 0. */
function parseClock(s) {
    const m = /^\s*(\d+):([0-5]\d)\s*$/.exec(String(s ?? ''));
    return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}
/** "Title|3:42;Other|4:10" → [{ title, length }]. Empty titles are dropped. */
function parseQueue(s) {
    return String(s ?? '').split(';').map((p) => p.split('|')).map(([t, l]) => ({ title: (t || '').trim(), length: parseClock(l || '') })).filter((q) => q.title);
}
/**
 * The rings raked round a stone: radii from just outside the stone outwards, `gap` apart. While music plays a swell
 * runs outwards (`phase` 0–1) and lifts the ring it passes: `lift` 0–1 per ring.
 */
function sandRings(stone, count, gap, phase = -1) {
    const out = [];
    const n = Math.max(0, Math.min(40, Math.round(fin(count, 8))));
    const g = Math.max(2, fin(gap, 10));
    for (let i = 0; i < n; i++) {
        const r = fin(stone, 20) + g * (i + 1);
        const at = phase < 0 ? -9 : phase * n;
        out.push({ r: r2(r), lift: r2(Math.max(0, 1 - Math.abs(i - at) / 1.6)) });
    }
    return out;
}
/* ---------------------------------------------------------------- frost card */
/** "−3, -5 ,-7" → [-3, -5, -7] (the typographic minus works too). Non-numbers are dropped. */
function parseSeries(s) {
    return String(s ?? '').replace(/\u2212/g, '-').split(/[,\s]+/).filter(Boolean).map(Number).filter(Number.isFinite);
}
/** The value at `k` (0–1) along a series, straight between points. */
function seriesAt(values, k) {
    if (!values.length)
        return 0;
    if (values.length === 1)
        return values[0];
    const x = sclamp(k, 0, 1) * (values.length - 1);
    const i = Math.min(values.length - 2, Math.floor(x));
    return r2(slerp(values[i], values[i + 1], x - i));
}
/** A smooth SVG path through the series in a `w` × `h` box (top = `hi`, bottom = `lo`); `close` adds the area under it. */
function seriesPath(values, w, h, lo, hi, close = false) {
    if (!values.length)
        return '';
    const span = hi - lo || 1;
    const pts = values.map((v, i) => [values.length > 1 ? (i / (values.length - 1)) * w : w / 2, h - ((sclamp(v, lo, hi) - lo) / span) * h]);
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const mx = (x0 + x1) / 2;
        d += ` C${r2(mx)} ${r2(y0)} ${r2(mx)} ${r2(y1)} ${r2(x1)} ${r2(y1)}`;
    }
    return close ? `${d} L${r2(w)} ${r2(h)} L0 ${r2(h)} Z` : d;
}
/** What the road does at a surface temperature (°C). */
function iceWord(t) {
    const v = fin(t, 5);
    return v <= -1 ? 'ice' : v <= 1 ? 'risk' : 'clear';
}
/** "9:20" for an hour offset from a start hour (wraps at 24). */
function hourLabel(start, offsetHours) {
    const mins = Math.round((fin(start, 6) + fin(offsetHours, 0)) * 60);
    const m = ((mins % 1440) + 1440) % 1440;
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}
/** A frost branch: a seeded random walk from (x, y) heading `a`, with side shoots. Returns line segments. */
function frostBranch(seed, x, y, a, len, depth = 2) {
    let s = (Math.floor(fin(seed, 1)) >>> 0) || 1;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const out = [];
    const grow = (x0, y0, ang, l, d) => {
        const steps = Math.max(2, Math.round(l / 6));
        let cx = x0, cy = y0, ca = ang;
        for (let i = 0; i < steps; i++) {
            ca += (rnd() - 0.5) * 0.35;
            const nx = cx + Math.cos(ca) * (l / steps);
            const ny = cy + Math.sin(ca) * (l / steps);
            out.push([r2(cx), r2(cy), r2(nx), r2(ny)]);
            if (d > 0 && rnd() < 0.34)
                grow(nx, ny, ca + (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 0.5), l * (0.35 + rnd() * 0.25), d - 1);
            cx = nx;
            cy = ny;
        }
    };
    grow(x, y, a, Math.max(4, fin(len, 60)), Math.max(0, Math.min(3, depth)));
    return out;
}
/** "overview:Overview|invoices:Invoices:2" → items (id, label, optional badge). */
function parseRail(s) {
    return String(s ?? '').split('|').map((p) => p.split(':')).filter((p) => p[0]?.trim()).map(([id, label, badge]) => ({
        id: id.trim(),
        label: (label ?? id).trim() || id.trim(),
        badge: Math.max(0, Math.round(Number(badge) || 0)),
    }));
}
const DOTS = { amber: '#f0a640', green: '#46b37a', pink: '#e86a9a', blue: '#4f8cf0', violet: '#9a7bf0' };
/** "Lisbon lookbook:34:amber|Studio Vela:9:green" → projects. Unknown colours fall back to grey. */
function parseProjects(s) {
    return String(s ?? '').split('|').map((p) => p.split(':')).filter((p) => p[0]?.trim()).map(([n, c, col]) => ({
        name: n.trim(),
        count: Math.max(0, Math.round(Number(c) || 0)),
        color: DOTS[(col || '').trim()] || '#9aa0aa',
    }));
}
/** The next index for a roving focus: arrows step and wrap, Home / End jump. -1 for other keys. */
function railKey(key, i, n) {
    if (n <= 0)
        return -1;
    if (key === 'ArrowDown' || key === 'ArrowRight')
        return (i + 1) % n;
    if (key === 'ArrowUp' || key === 'ArrowLeft')
        return (i - 1 + n) % n;
    if (key === 'Home')
        return 0;
    if (key === 'End')
        return n - 1;
    return -1;
}
/* ---------------------------------------------------------------- fluted glass */
/**
 * How far the picture behind one slice of a flute is shifted sideways. A flute is a half-cylinder lens: the middle
 * shows the picture nearly true, the edges pull it toward the centre and squash it. `u` is the position across the
 * flute (0–1), `width` the flute width in px, `bend` 0–1, `lean` -1–1 tilts the whole lens (follows the pointer).
 */
function fluteShift(u, width, bend, lean = 0) {
    const x = sclamp(u, 0, 1) * 2 - 1; // -1 … 1 across the flute
    const b = sclamp(bend, 0, 1);
    return r2((Math.sin(x * Math.PI * 0.5) * -0.5 * b + sclamp(lean, -1, 1) * 0.35 * b) * fin(width, 20));
}
/** Brightness of a slice: a highlight on the leading edge and a soft shade on the trailing one (−1 … 1). */
function fluteShade(u, lean = 0) {
    const x = sclamp(u, 0, 1);
    const hi = Math.exp(-((x - (0.22 + sclamp(lean, -1, 1) * 0.12)) ** 2) / 0.012);
    const lo = Math.exp(-((x - 0.96) ** 2) / 0.006);
    return r2(hi * 0.5 - lo * 0.6);
}
/* ---------------------------------------------------------------- particle orb */
const ORB_STAGES = /*#__PURE__*/ Object.freeze(['reading', 'searching', 'weighing', 'shaping', 'writing', 'listening']);
const ORB_WORDS = /*#__PURE__*/ Object.freeze({
    reading: 'Reading', searching: 'Searching', weighing: 'Weighing', shaping: 'Shaping', writing: 'Writing', listening: 'Listening',
});
function orbStage(v, fallback = 'reading') {
    const s = String(v ?? '').trim().toLowerCase();
    return ORB_STAGES.includes(s) ? s : fallback;
}
/** A golden-angle point `i` of `n` on the unit sphere. */
function fibSphere(i, n) {
    const y = 1 - ((i + 0.5) / Math.max(1, n)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [r2(Math.cos(a) * r), r2(y), r2(Math.sin(a) * r)];
}
const hash = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
};
/**
 * Where particle `i` of `n` sits for a stage, in a unit box. reading: three tilted rings (a gyroscope); searching: a
 * loose cloud; weighing: a sphere; shaping: a tight core with a thin halo; writing: a ribbon (a twisted band);
 * listening: a sphere whose radius the element swells with the voice.
 */
function orbPoint(stage, i, n) {
    const t = (i + 0.5) / Math.max(1, n);
    switch (stage) {
        case 'reading': {
            const ring = i % 3;
            const a = t * TAU * 3 + ring;
            const tilt = [0, 1.05, -1.05][ring];
            const x = Math.cos(a) * 0.86;
            const y = Math.sin(a) * 0.86;
            return [r2(x), r2(y * Math.cos(tilt)), r2(y * Math.sin(tilt))];
        }
        case 'searching': {
            const [x, y, z] = fibSphere(i, n);
            const r = 0.35 + hash(i, 1) * 0.75;
            return [r2(x * r * 1.15), r2(y * r * 0.85), r2(z * r)];
        }
        case 'shaping': {
            const [x, y, z] = fibSphere(i, n);
            const r = i % 5 === 0 ? 0.95 : 0.12 + hash(i, 2) * 0.22;
            return [r2(x * r), r2(y * r), r2(z * r)];
        }
        case 'writing': {
            const a = t * TAU * 1.5;
            const w = (hash(i, 3) - 0.5) * 0.34;
            return [r2(Math.cos(a) * 0.75), r2((t - 0.5) * 1.5 + Math.sin(a * 2) * 0.08), r2(Math.sin(a) * 0.75 + w)];
        }
        default:
            return fibSphere(i, n).map((v) => r2(v * 0.82));
    }
}
/** The stage a run is at after `ms`, `period` ms per stage, looping. */
const stageAfter = (ms, period = 3200) => Math.floor(Math.max(0, fin(ms, 0)) / Math.max(100, fin(period, 3200))) % ORB_STAGES.length;
/* ---------------------------------------------------------------- DOM helpers */
/** Sizes a canvas to its box at the device pixel ratio (capped at 2). Returns the ratio, or 0 when it has no size. */
function fitCanvas(canvas, w, h) {
    const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    const pw = Math.round(Math.max(0, fin(w, 0)) * dpr);
    const ph = Math.round(Math.max(0, fin(h, 0)) * dpr);
    if (!pw || !ph)
        return 0;
    if (canvas.width !== pw)
        canvas.width = pw;
    if (canvas.height !== ph)
        canvas.height = ph;
    return dpr;
}
/** A 2D context, or null where canvas is missing (tests, old engines). */
function ctx2d(canvas) {
    try {
        return canvas.getContext('2d');
    }
    catch {
        return null;
    }
}

var css = ":is(usa-glass-folder,mo-glass-folder,usa-particle-orb,mo-particle-orb){display:inline-block;vertical-align:middle;max-width:100%}:is(usa-sand-player,mo-sand-player,usa-frost-card,mo-frost-card,usa-studio-rail,mo-studio-rail,usa-fluted-glass,mo-fluted-glass){display:block;min-width:0;max-width:100%}:is(usa-sand-player,mo-sand-player){width:100%}.usa-scene{--sc-spring:cubic-bezier(.34,1.36,.5,1);--sc-accent:var(--mo-kit-accent,#2f6fde);position:relative;box-sizing:border-box;font:inherit;-webkit-tap-highlight-color:transparent}.usa-scene *,.usa-scene *::before,.usa-scene *::after{box-sizing:border-box}:where(.usa-scene button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer}.usa-scene :focus-visible{outline:2px solid var(--sc-accent);outline-offset:3px}.usa-scene svg{display:block}@media (prefers-reduced-motion:reduce){.usa-scene,.usa-scene *{transition:none !important;animation:none !important}}.usa-gf{--gf-w:168px;display:inline-block;width:var(--gf-w);height:calc(var(--gf-w) * .86);color:#1f2229}.usa-gf-pocket{position:absolute;inset:0;display:block;border-radius:18px;text-align:left}.usa-gf-back{position:absolute;left:4%;right:4%;bottom:0;height:78%;border-radius:12px 14px 16px 16px;background:linear-gradient(180deg,#d9dde4,#c4c9d2);box-shadow:0 1px 2px rgba(20,24,32,.12)}.usa-gf-back::before{content:\"\";position:absolute;left:0;top:-10px;width:42%;height:16px;border-radius:10px 12px 0 0;background:#d9dde4}.usa-gf-papers{position:absolute;left:18%;right:18%;bottom:22%;height:56%}.usa-gf-paper{position:absolute;inset:0;border-radius:8px;border:2px solid rgba(255,255,255,.9);box-shadow:0 6px 14px -6px rgba(20,24,32,.35);transform:var(--t,none);transition:transform .55s var(--sc-spring)}.usa-gf-front{position:absolute;z-index:10;left:0;right:0;bottom:0;height:58%;padding:30px 14px 12px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;border-radius:6px 18px 18px 18px;background:linear-gradient(170deg,rgba(255,255,255,.72),rgba(245,246,250,.5));backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 0 0 1px rgba(255,255,255,.55),0 10px 26px -14px rgba(20,24,32,.45);clip-path:polygon(0 18%,30% 18%,38% 0,100% 0,100% 100%,0 100%)}.usa-gf-name{font-size:14px;font-weight:650;letter-spacing:-.01em}.usa-gf-sub{font-size:11px;opacity:.6}.usa-gf-act{position:absolute;z-index:11;right:12px;bottom:12px;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#16181d;color:#fff;box-shadow:0 4px 10px -4px rgba(0,0,0,.5);transition:transform .3s var(--sc-spring)}.usa-gf-act svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.usa-gf-act:active{transform:scale(.9)}.usa-gf[data-tone=\"frost\"] .usa-gf-paper{filter:blur(3px) saturate(.5)}.usa-gf[data-tone=\"frost\"] .usa-gf-act{background:#fff;color:#1f2229;box-shadow:0 0 0 1px rgba(20,24,32,.1),0 4px 10px -4px rgba(0,0,0,.25)}.usa-gf[data-tone=\"dark\"]{color:#f4f1ee}.usa-gf[data-tone=\"dark\"] .usa-gf-back,.usa-gf[data-tone=\"dark\"] .usa-gf-back::before{background:linear-gradient(180deg,#3a2430,#22161d)}.usa-gf[data-tone=\"dark\"] .usa-gf-front{background:linear-gradient(170deg,rgba(70,36,50,.72),rgba(28,16,22,.82));box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 12px 28px -14px rgba(0,0,0,.7)}.usa-gf[data-locked] .usa-gf-paper{filter:blur(5px)}.usa-gf[data-shake]{animation:usa-gf-shake .42s cubic-bezier(.36,.07,.19,.97)}@keyframes usa-gf-shake{20%{translate:-5px 0}40%{translate:4px 0}60%{translate:-3px 0}80%{translate:2px 0}}.usa-sdp{container-type:inline-size;display:grid;place-items:center;min-height:300px;padding:28px;overflow:hidden;border-radius:22px;background:#c9c0b2;color:#f5f3ef}.usa-sdp-sand{position:absolute;inset:0;width:100%;height:100%}.usa-sdp-glass{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);width:min(100%,470px);border-radius:20px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.28),0 24px 48px -20px rgba(30,22,12,.6)}.usa-sdp-left{display:grid;gap:8px;align-content:start;padding:18px 16px;background:rgba(14,13,12,.86)}.usa-sdp-right{display:grid;gap:4px;align-content:start;padding:18px 16px;background:rgba(255,252,246,.16);backdrop-filter:blur(12px) saturate(1.2);-webkit-backdrop-filter:blur(12px) saturate(1.2);text-shadow:0 1px 8px rgba(0,0,0,.35)}.usa-sdp-big{font-size:34px;font-weight:300;letter-spacing:-.02em;color:#f2b25a;font-variant-numeric:tabular-nums}.usa-sdp-scrub,.usa-sdp-vol input{-webkit-appearance:none;appearance:none;width:100%;height:3px;margin:4px 0;border-radius:3px;background:linear-gradient(90deg,#f5f3ef calc(var(--k,0) * 100%),rgba(255,255,255,.22) 0);cursor:pointer}.usa-sdp-scrub::-webkit-slider-thumb,.usa-sdp-vol input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:50%;background:#fff}.usa-sdp-scrub::-moz-range-thumb,.usa-sdp-vol input::-moz-range-thumb{width:11px;height:11px;border:0;border-radius:50%;background:#fff}.usa-sdp-times{display:flex;justify-content:space-between;font-size:10px;opacity:.6;font-variant-numeric:tabular-nums}.usa-sdp-ctl{display:flex;align-items:center;justify-content:center;gap:16px;margin:4px 0}.usa-sdp-skip svg{width:16px;height:16px;fill:currentColor}.usa-sdp-prev svg{rotate:180deg}.usa-sdp-play{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#f5f3ef;color:#141210;transition:transform .3s var(--sc-spring)}.usa-sdp-play svg{width:16px;height:16px;fill:currentColor}.usa-sdp-play:active{transform:scale(.9)}.usa-sdp-vol{display:grid;gap:2px;font-size:10px;opacity:.85}.usa-sdp-k{font-size:9px;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin-top:6px}.usa-sdp-title{font-size:20px;font-weight:650;letter-spacing:-.01em}.usa-sdp-artist{font-size:12px;opacity:.8}.usa-sdp-queue{list-style:none;margin:2px 0 0;padding:0;display:grid;gap:6px;font-size:12px}.usa-sdp-queue li{display:grid;grid-template-columns:18px 1fr auto;align-items:center;gap:8px}.usa-sdp-queue i{width:18px;height:18px;border-radius:5px;background:linear-gradient(135deg,#7f8f6a,#3e4a36)}.usa-sdp-queue li:nth-child(2) i{background:linear-gradient(135deg,#9a8f7e,#4f463b)}.usa-sdp-queue li:nth-child(3) i{background:linear-gradient(135deg,#6c7a86,#2f3942)}.usa-sdp-queue time{opacity:.7;font-variant-numeric:tabular-nums}@container (max-width:440px){.usa-sdp-glass{grid-template-columns:1fr}.usa-sdp-queue,.usa-sdp-queue + *,.usa-sdp-right .usa-sdp-k:nth-last-child(2){display:none}}.usa-fc{display:grid;place-items:center;padding:28px 18px;border-radius:22px;color:#eef3f8}.usa-fc[data-scene=\"meadow\"]{background:radial-gradient(120% 60% at 50% 100%,rgba(170,190,215,.55),transparent 60%),linear-gradient(180deg,#1c2a44 0%,#3a4766 38%,#a7889a 58%,#2a3550 62%,#55688a 80%,#8ea2bf 100%)}.usa-fc-card{--usa-frost-accent:#eaf3ff;position:relative;width:min(100%,260px);padding:18px 16px 14px;border-radius:20px;overflow:hidden;color:var(--usa-frost-ink,#eef3f8);background:linear-gradient(170deg,rgba(210,225,245,.26),rgba(40,52,78,.55));backdrop-filter:blur(10px) saturate(1.2);-webkit-backdrop-filter:blur(10px) saturate(1.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 0 0 1px rgba(255,255,255,.22),0 20px 40px -18px rgba(5,10,25,.7)}.usa-fc:not([data-scene]) .usa-fc-card{background:linear-gradient(170deg,#5d6f8f,#26314a)}.usa-fc-frost{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.usa-fc-head,.usa-fc-facts,.usa-fc-k,.usa-fc-scrub,.usa-fc-axis,.usa-fc-read{position:relative}.usa-fc-head{display:grid}.usa-fc-temp{font-size:44px;font-weight:250;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}.usa-fc-label{font-size:14px;font-weight:550;margin-top:2px}.usa-fc-facts{list-style:none;margin:8px 0 14px;padding:0;display:grid;gap:2px;font-size:11px;opacity:.8}.usa-fc-k{display:block;font-size:9px;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin-bottom:4px}.usa-fc-scrub{display:block;touch-action:none;cursor:ew-resize;border-radius:6px}.usa-fc-chart{width:100%;height:auto;overflow:visible}.usa-fc-chart .zero{stroke:rgba(255,255,255,.25);stroke-dasharray:2 3}.usa-fc-chart .area{fill:rgba(234,243,255,.14)}.usa-fc-chart .line{fill:none;stroke:var(--usa-frost-accent);stroke-width:1.6}.usa-fc-chart .cursor{stroke:rgba(255,255,255,.7)}.usa-fc-chart .dot{fill:#fff;filter:drop-shadow(0 0 4px rgba(200,225,255,.9))}.usa-fc-axis{display:flex;justify-content:space-between;font-size:9px;opacity:.6;font-variant-numeric:tabular-nums;margin-top:3px}.usa-fc-read{display:grid;gap:1px;margin-top:10px}.usa-fc-when{font-size:18px;font-weight:600;font-variant-numeric:tabular-nums}.usa-fc-note{font-size:11px;opacity:.85}.usa-fc[data-ice=\"ice\"] .usa-fc-note::before{content:\"❄ \"}.usa-srl{display:flex;justify-content:center;padding:26px 16px;border-radius:22px;overflow:hidden;color:#f1eef8}.usa-srl[data-backdrop=\"bokeh\"]{background:radial-gradient(70px 70px at 12% 22%,rgba(255,190,140,.45),transparent 70%),radial-gradient(110px 110px at 86% 30%,rgba(190,150,255,.4),transparent 70%),radial-gradient(90px 90px at 20% 82%,rgba(255,210,170,.35),transparent 70%),radial-gradient(130px 130px at 78% 86%,rgba(150,120,230,.35),transparent 70%),linear-gradient(160deg,#2a1d45,#1a1230 60%,#120c22)}.usa-sr-panel{--sr-w:228px;position:relative;z-index:1;width:var(--sr-w);padding:12px 10px;display:grid;gap:12px;border-radius:20px 0 0 20px;background:linear-gradient(175deg,rgba(92,70,150,.72),rgba(44,32,82,.86));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.1);transition:width .45s var(--sc-spring)}.usa-srl[data-collapsed] .usa-sr-panel{--sr-w:64px}.usa-srl[data-collapsed] :is(.usa-sr-label,.usa-sr-brand,.usa-sr-badge,.usa-sr-count,.usa-sr-k,.usa-sr-expand){display:none}.usa-srl[data-collapsed] .usa-sr-fold svg{rotate:180deg}.usa-sr-head{display:flex;align-items:center;gap:9px;min-height:34px}.usa-sr-logo{flex:none;width:30px;height:30px;border-radius:50%;background:conic-gradient(from 30deg,#f4d6ff,#a88cf0,#f4d6ff);box-shadow:inset 0 0 0 6px rgba(44,32,82,.5)}.usa-sr-brand{display:grid;flex:1;min-width:0;font-size:13px}.usa-sr-brand small,.usa-sr-label small{font-size:10px;opacity:.65}.usa-sr-fold{flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:rgba(255,255,255,.1)}.usa-sr-fold svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:rotate .3s}.usa-sr-items{position:relative;list-style:none;margin:0;padding:0;display:grid;gap:4px}.usa-sr-item{position:relative;z-index:1;width:100%;min-height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:10px;font-size:12.5px;background:rgba(255,255,255,.06);transition:color .25s}.usa-sr-item svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.usa-sr-item:hover:not([data-on]){background:rgba(255,255,255,.12)}.usa-sr-item[data-on]{color:#2a1d45;background:transparent}.usa-sr-label{flex:1;min-width:0;display:grid;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.usa-sr-badge{min-width:18px;height:18px;padding:0 5px;border-radius:9px;display:grid;place-items:center;font-size:10px;font-weight:700;background:#f2a24a;color:#2a1d45}.usa-sr-tab{position:absolute;left:0;right:-10px;top:0;height:var(--h,34px);transform:translateY(var(--y,0));border-radius:10px 0 0 10px;background:#fff;box-shadow:0 6px 16px -8px rgba(10,5,30,.6);transition:transform .5s var(--sc-spring),height .3s}.usa-srl[data-still] .usa-sr-tab{transition:none}.usa-sr-projects ul{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:2px}.usa-sr-projects li{display:flex;align-items:center;gap:10px;min-height:28px;padding:0 10px;font-size:12px;border-radius:8px}.usa-sr-projects i{flex:none;width:8px;height:8px;border-radius:50%}.usa-sr-k{display:block;padding:0 10px;font-size:9px;letter-spacing:.14em;text-transform:uppercase;opacity:.6}.usa-sr-count{font-size:10px;opacity:.7;font-variant-numeric:tabular-nums;padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.1)}.usa-sr-store,.usa-sr-user{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:rgba(255,255,255,.08);font-size:12px}.usa-sr-ring{flex:none;width:28px;height:28px;border-radius:50%;background:conic-gradient(#f2a24a calc(var(--k) * 360deg),rgba(255,255,255,.18) 0);-webkit-mask:radial-gradient(circle,transparent 9px,#000 10px);mask:radial-gradient(circle,transparent 9px,#000 10px)}.usa-sr-expand{flex:none;padding:4px 9px;border-radius:8px;font-size:11px;font-weight:600;background:#f2c27a;color:#2a1d45}.usa-sr-user{background:none;padding:4px 8px}.usa-sr-face{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:linear-gradient(135deg,#f6c7a0,#c4786a);color:#2a1d45}.usa-sr-rail{position:relative;width:28px;padding:16px 0;display:grid;align-content:start;justify-items:center;gap:14px;border-radius:0 20px 20px 0;background:#fff;box-shadow:0 12px 30px -16px rgba(10,5,30,.7)}.usa-sr-rail i{width:12px;height:12px;border-radius:4px;background:#d9d3ea}.usa-sr-rail i:first-child{background:#9a7bf0}.usa-fg{margin:0;display:grid;gap:8px;border-radius:20px;overflow:hidden;background:#1b1716}.usa-fg-pane{display:block;width:100%;aspect-ratio:4 / 3;height:auto;cursor:ew-resize}.usa-fg-cap{padding:0 14px 12px;font-size:12px;color:color-mix(in srgb,#fff 70%,transparent)}.usa-po{--usa-orb-ink:236,238,242;display:inline-grid;justify-items:center;gap:10px;width:min(100%,440px);padding:18px 14px 14px;border-radius:22px;background:#0b0c0e;color:#e9ebef}.usa-po-stage{position:relative;width:100%;aspect-ratio:16 / 10}.usa-po-field{position:absolute;inset:0;width:100%;height:100%}.usa-po-chip{position:absolute;z-index:1;max-width:46%;padding:6px 11px;border-radius:999px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(233,235,239,.55);background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:color .4s,background .4s,box-shadow .4s,transform .5s var(--sc-spring)}.usa-po-chip[data-code]{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:#000}.usa-po-chip[data-on]{color:#16181c;background:#f1f2f4;box-shadow:0 6px 18px -8px rgba(255,255,255,.35);transform:scale(1.04)}.usa-po-chip[data-code][data-on]{color:#fff;background:#000;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)}.usa-po-chip-0{left:4%;top:10%}.usa-po-chip-1{left:2%;bottom:14%}.usa-po-chip-2{right:3%;top:46%}.usa-po-chip-3{right:4%;top:8%}.usa-po-chip-4{left:30%;bottom:2%}.usa-po-chip-5{right:6%;bottom:14%}.usa-po-word{margin:0;font-size:15px;font-weight:500;letter-spacing:.01em;background:linear-gradient(90deg,#6b6f78 0%,#f4f5f7 45%,#6b6f78 90%) 0 0 / 200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-po-shine 2.4s linear infinite}@keyframes usa-po-shine{to{background-position:-200% 0}}.usa-po-dots{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px}.usa-po-dot{display:flex;align-items:center;gap:5px;padding:3px 2px;font-size:10px;color:rgba(233,235,239,.45);transition:color .3s}.usa-po-dot i{width:6px;height:6px;border-radius:50%;background:currentColor;transition:transform .4s var(--sc-spring)}.usa-po-dot[data-on]{color:#f1f2f4}.usa-po-dot[data-on] i{transform:scale(1.5)}";

exports.FOLDER_PHOTOS = FOLDER_PHOTOS;
exports.ORB_STAGES = ORB_STAGES;
exports.ORB_WORDS = ORB_WORDS;
exports.clock = clock;
exports.css = css;
exports.ctx2d = ctx2d;
exports.fibSphere = fibSphere;
exports.fitCanvas = fitCanvas;
exports.fluteShade = fluteShade;
exports.fluteShift = fluteShift;
exports.folderFan = folderFan;
exports.folderTone = folderTone;
exports.frostBranch = frostBranch;
exports.hourLabel = hourLabel;
exports.iceWord = iceWord;
exports.orbPoint = orbPoint;
exports.orbStage = orbStage;
exports.parseClock = parseClock;
exports.parseProjects = parseProjects;
exports.parseQueue = parseQueue;
exports.parseRail = parseRail;
exports.parseSeries = parseSeries;
exports.railKey = railKey;
exports.sandRings = sandRings;
exports.sclamp = sclamp;
exports.seriesAt = seriesAt;
exports.seriesPath = seriesPath;
exports.stageAfter = stageAfter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/scenes-18-Cqm6z6NM.cjs.map