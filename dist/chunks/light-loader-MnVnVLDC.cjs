'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');

/** Shape names, in the order of the original grid. */
const LIGHT_LOADERS = /*#__PURE__*/ Object.freeze([
    'cube', 'tetra', 'octa', 'icosa', 'sphere', 'torus', 'cylinder', 'cone', 'helix', 'double-helix', 'knot', 'spring',
    'prism', 'pyramid', 'diamond', 'ring', 'gyroscope', 'atom', 'wave-grid', 'ripple', 'tube', 'star', 'capsule', 'hourglass',
    'spiral', 'lissajous', 'nested-cubes', 'tesseract', 'crystal', 'globe', 'saturn', 'vortex', 'cage', 'columns', 'mobius', 'bloom',
]);
function lightLoaderName(v, fallback = 'cube') {
    const s = String(v ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
    return LIGHT_LOADERS.includes(s) ? s : fallback;
}
/** A caption: `Double helix`, `Wave grid`… */
function lightLoaderCaption(name) {
    const s = name.replace(/-/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
}
const TAU = Math.PI * 2;
const ring = (n, f, closed = true) => {
    const w = [];
    for (let i = 0; i <= (closed ? n : n - 1); i++)
        w.push(f((i % n) / n));
    return w;
};
const seg = (a, b) => [a, b];
const edges = (v, e) => e.map(([a, b]) => seg(v[a], v[b]));
const circleXZ = (r, y, n = 40) => ring(n, (t) => [Math.cos(t * TAU) * r, y, Math.sin(t * TAU) * r]);
const scale = (w, s) => w.map((l) => l.map(([x, y, z]) => [x * s, y * s, z * s]));
function cube(s = 0.62) {
    const v = [];
    for (const x of [-s, s])
        for (const y of [-s, s])
            for (const z of [-s, s])
                v.push([x, y, z]);
    return edges(v, [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]);
}
function polyhedron(v, len) {
    const out = [];
    for (let i = 0; i < v.length; i++)
        for (let j = i + 1; j < v.length; j++) {
            const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
            if (Math.abs(d - len) < len * 0.05)
                out.push([i, j]);
        }
    return edges(v, out);
}
const norm = (v, r) => v.map((p) => { const l = Math.hypot(...p) || 1; return [(p[0] / l) * r, (p[1] / l) * r, (p[2] / l) * r]; });
function tetra() {
    const v = norm([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], 0.85);
    return polyhedron(v, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1], v[0][2] - v[1][2]));
}
function octa() {
    const r = 0.85;
    return polyhedron([[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]], r * Math.SQRT2);
}
function icosa() {
    const g = (1 + Math.sqrt(5)) / 2;
    const raw = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
    const v = norm(raw, 0.82);
    return polyhedron(v, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1], v[0][2] - v[1][2]));
}
function sphere(lat = 5, lon = 6, r = 0.8) {
    const w = [];
    for (let i = 1; i < lat; i++) {
        const a = (i / lat) * Math.PI - Math.PI / 2;
        w.push(circleXZ(Math.cos(a) * r, Math.sin(a) * r));
    }
    for (let j = 0; j < lon; j++) {
        const b = (j / lon) * Math.PI;
        w.push(ring(40, (t) => [Math.cos(t * TAU) * Math.cos(b) * r, Math.sin(t * TAU) * r, Math.cos(t * TAU) * Math.sin(b) * r]));
    }
    return w;
}
function torus(R = 0.6, r = 0.24, a = 10, b = 4) {
    const w = [];
    for (let i = 0; i < a; i++) {
        const u = (i / a) * TAU;
        w.push(ring(20, (t) => [(R + r * Math.cos(t * TAU)) * Math.cos(u), r * Math.sin(t * TAU), (R + r * Math.cos(t * TAU)) * Math.sin(u)]));
    }
    for (let j = 0; j < b; j++) {
        const v = (j / b) * TAU;
        w.push(circleXZ(R + r * Math.cos(v), r * Math.sin(v), 48));
    }
    return w;
}
function cylinder(r = 0.5, h = 0.75, n = 8) {
    const w = [circleXZ(r, -h), circleXZ(r, h)];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        w.push(seg([Math.cos(a) * r, -h, Math.sin(a) * r], [Math.cos(a) * r, h, Math.sin(a) * r]));
    }
    return w;
}
function cone(r = 0.6, h = 0.8, n = 10, flip = false) {
    const y0 = flip ? h : -h;
    const w = [circleXZ(r, y0)];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        w.push(seg([Math.cos(a) * r, y0, Math.sin(a) * r], [0, -y0, 0]));
    }
    return w;
}
function helix(turns = 3, r = 0.45, phase = 0, h = 0.85) {
    return ring(120, (t) => [Math.cos(t * turns * TAU + phase) * r, -h + t * 2 * h, Math.sin(t * turns * TAU + phase) * r], false);
}
function knot() {
    return [ring(160, (t) => { const u = t * TAU; return [(Math.sin(u) + 2 * Math.sin(2 * u)) * 0.25, (Math.cos(u) - 2 * Math.cos(2 * u)) * 0.25, -Math.sin(3 * u) * 0.3]; })];
}
function prism(n = 3, r = 0.65, h = 0.6) {
    const top = [];
    const bot = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        top.push([Math.cos(a) * r, h, Math.sin(a) * r]);
        bot.push([Math.cos(a) * r, -h, Math.sin(a) * r]);
    }
    const w = [[...top, top[0]], [...bot, bot[0]]];
    for (let i = 0; i < n; i++)
        w.push(seg(top[i], bot[i]));
    return w;
}
function pyramid() {
    const s = 0.62;
    const b = [[-s, -0.55, -s], [s, -0.55, -s], [s, -0.55, s], [-s, -0.55, s]];
    return [[...b, b[0]], ...b.map((p) => seg(p, [0, 0.75, 0]))];
}
function diamond() {
    const n = 8;
    const r = 0.62;
    const mid = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        mid.push([Math.cos(a) * r, 0.2, Math.sin(a) * r]);
    }
    const top = mid.map((p) => [p[0] * 0.55, 0.45, p[2] * 0.55]);
    const w = [[...mid, mid[0]], [...top, top[0]]];
    for (let i = 0; i < n; i++)
        w.push(seg(mid[i], top[i]), seg(mid[i], [0, -0.8, 0]));
    return w;
}
function star() {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - Math.PI / 2;
        const r = i % 2 ? 0.34 : 0.82;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    const w = [[...pts, pts[0]]];
    for (let i = 0; i < 10; i++)
        w.push(seg(pts[i], [0, 0, 0.32]), seg(pts[i], [0, 0, -0.32]));
    return w;
}
function capsule() {
    const r = 0.36;
    const h = 0.42;
    const w = [circleXZ(r, h), circleXZ(r, -h)];
    for (let j = 0; j < 4; j++) {
        const b = (j / 4) * Math.PI;
        w.push(ring(48, (t) => { const a = t * TAU; const y = Math.sin(a) * r + (Math.sin(a) >= 0 ? h : -h); return [Math.cos(a) * r * Math.cos(b), y, Math.cos(a) * r * Math.sin(b)]; }));
    }
    return w;
}
function hourglass() {
    return [...cone(0.6, 0.8, 8), ...cone(0.6, 0.8, 8, true), circleXZ(0.08, 0, 12)];
}
function spiral() {
    return [ring(140, (t) => { const a = t * 5 * TAU; const r = 0.1 + t * 0.75; return [Math.cos(a) * r, (t - 0.5) * 0.5, Math.sin(a) * r]; }, false)];
}
function lissajous() {
    return [ring(200, (t) => { const u = t * TAU; return [Math.sin(3 * u) * 0.8, Math.sin(2 * u) * 0.8, Math.cos(5 * u) * 0.5]; })];
}
function tesseract() {
    const v = [];
    const v2 = [];
    for (const x of [-1, 1])
        for (const y of [-1, 1])
            for (const z of [-1, 1]) {
                v.push([x * 0.72, y * 0.72, z * 0.72]);
                v2.push([x * 0.36, y * 0.36, z * 0.36]);
            }
    const e = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    return [...edges(v, e), ...edges(v2, e), ...v.map((p, i) => seg(p, v2[i]))];
}
function crystal() {
    const n = 6;
    const r = 0.42;
    const mid = [];
    const lo = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        mid.push([Math.cos(a) * r, 0.35, Math.sin(a) * r]);
        lo.push([Math.cos(a) * r, -0.35, Math.sin(a) * r]);
    }
    const w = [[...mid, mid[0]], [...lo, lo[0]]];
    for (let i = 0; i < n; i++)
        w.push(seg(mid[i], lo[i]), seg(mid[i], [0, 0.9, 0]), seg(lo[i], [0, -0.9, 0]));
    return w;
}
function wavegrid(rip = false) {
    const w = [];
    const n = 7;
    const y = (x, z) => rip ? Math.cos(Math.hypot(x, z) * 7) * 0.12 : Math.sin(x * 4) * Math.cos(z * 4) * 0.14;
    for (let i = 0; i < n; i++) {
        const a = -0.8 + (i / (n - 1)) * 1.6;
        w.push(ring(24, (t) => { const b = -0.8 + t * 1.6; return [a, y(a, b), b]; }, false));
        w.push(ring(24, (t) => { const b = -0.8 + t * 1.6; return [b, y(b, a), a]; }, false));
    }
    return w;
}
const SHAPES = {
    cube: () => cube(),
    tetra,
    octa,
    icosa,
    sphere: () => sphere(),
    torus: () => torus(),
    cylinder: () => cylinder(),
    cone: () => cone(),
    helix: () => [helix()],
    'double-helix': () => { const a = helix(2.5, 0.4, 0); const b = helix(2.5, 0.4, Math.PI); const w = [a, b]; for (let i = 6; i < 120; i += 12)
        w.push(seg(a[i], b[i])); return w; },
    knot,
    spring: () => [helix(6, 0.38, 0, 0.7)],
    prism: () => prism(),
    pyramid,
    diamond,
    ring: () => [circleXZ(0.8, 0, 60), circleXZ(0.62, 0, 60)],
    gyroscope: () => [ring(60, (t) => [Math.cos(t * TAU) * 0.8, Math.sin(t * TAU) * 0.8, 0]), circleXZ(0.8, 0, 60), ring(60, (t) => [0, Math.cos(t * TAU) * 0.8, Math.sin(t * TAU) * 0.8])],
    atom: () => [0, 1, 2].map((k) => ring(60, (t) => { const a = t * TAU; const b = (k / 3) * Math.PI; const x = Math.cos(a) * 0.85; const y = Math.sin(a) * 0.3; return [x * Math.cos(b) - y * Math.sin(b), x * Math.sin(b) + y * Math.cos(b), Math.sin(a) * 0.3]; })),
    'wave-grid': () => wavegrid(),
    ripple: () => wavegrid(true),
    tube: () => torus(0.55, 0.12, 14, 3),
    star,
    capsule,
    hourglass,
    spiral,
    lissajous,
    'nested-cubes': () => [...cube(0.7), ...scale(cube(0.7), 0.6), ...scale(cube(0.7), 0.3)],
    tesseract,
    crystal,
    globe: () => sphere(7, 8, 0.78),
    saturn: () => [...sphere(4, 4, 0.45), circleXZ(0.85, 0, 60), circleXZ(0.72, 0, 60)],
    vortex: () => [0, 1, 2, 3].map((k) => ring(80, (t) => { const a = t * 2.2 * TAU + (k / 4) * TAU; const r = 0.85 - t * 0.7; return [Math.cos(a) * r, -0.7 + t * 1.4, Math.sin(a) * r]; }, false)),
    cage: () => cylinder(0.6, 0.7, 14),
    columns: () => [-0.5, 0, 0.5].flatMap((x, i) => cylinder(0.16, 0.35 + i * 0.2, 6).map((l) => l.map(([a, b, c]) => [a + x, b, c]))),
    mobius: () => [ring(120, (t) => { const u = t * TAU; return [(0.62 + 0.18 * Math.cos(u / 2)) * Math.cos(u), 0.18 * Math.sin(u / 2), (0.62 + 0.18 * Math.cos(u / 2)) * Math.sin(u)]; }), ring(120, (t) => { const u = t * TAU; return [(0.62 - 0.18 * Math.cos(u / 2)) * Math.cos(u), -0.18 * Math.sin(u / 2), (0.62 - 0.18 * Math.cos(u / 2)) * Math.sin(u)]; })],
    bloom: () => [0, 1, 2, 3, 4, 5].map((k) => ring(48, (t) => { const a = t * TAU; const b = (k / 6) * Math.PI; const r = Math.sin(a) * 0.8; return [Math.cos(a) * 0.25 + r * Math.cos(b) * 0.9, Math.abs(Math.sin(a)) * 0.4 - 0.2, r * Math.sin(b) * 0.9]; })),
};
/** The wireframe for a shape: polylines of [x, y, z] in about −1…1. */
function lightLoaderWires(name) {
    return (SHAPES[name] ?? SHAPES.cube)();
}
/** Turn a point by `ay` round y and `ax` round x. */
function turn3(p, ax, ay) {
    const [x, y, z] = p;
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
}
/** Perspective: `[sx, sy, depth]` in −1…1 screen units; depth is 0 at the back, 1 at the front. */
function project(p, dist = 3.2) {
    const k = dist / (dist - p[2]);
    return [p[0] * k, p[1] * k, Math.min(1, Math.max(0, (p[2] + 1) / 2))];
}
/** Where the roaming light is at phase `t` (0…1): it circles the shape and bobs up and down. */
function lightAt(t) {
    const a = t * Math.PI * 2;
    return [Math.cos(a) * 1.1, Math.sin(a * 2) * 0.5, Math.sin(a) * 1.1];
}
/** How brightly the light catches a point (0…1): a soft falloff with distance. */
function glowFor(p, light) {
    const d = Math.hypot(p[0] - light[0], p[1] - light[1], p[2] - light[2]);
    return Math.max(0, Math.min(1, 1 - d / 1.5)) ** 2;
}
/** Light tints: base stroke, hot colour (`r,g,b`). */
const LIGHT_TINTS = /*#__PURE__*/ Object.freeze({
    amber: ['255,214,170', '255,170,80'],
    violet: ['214,200,255', '170,120,255'],
    ice: ['200,232,255', '110,200,255'],
    rose: ['255,210,220', '255,120,160'],
});
function lightTint(v) {
    return LIGHT_TINTS[String(v ?? '').trim().toLowerCase()] ?? LIGHT_TINTS.amber;
}

var css = ":is(usa-light-loader,mo-light-loader){display:inline-block;vertical-align:middle}.usa-lld{--lld-size:140px;--lld-bg:var(--usa-light-loader-bg,radial-gradient(120% 90% at 50% 0%,#1d1a22,#0c0b0e 70%));box-sizing:border-box;position:relative;display:grid;justify-items:center;align-content:center;gap:6px;width:var(--lld-size);aspect-ratio:1;border-radius:22px;background:var(--lld-bg);color:var(--usa-light-loader-ink,rgba(255,240,225,.72));font:500 11px/1.2 Inter,'SF Pro Text',system-ui,sans-serif;letter-spacing:.02em;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),0 14px 36px -22px rgba(0,0,0,.7)}.usa-lld[data-bare]{background:none;box-shadow:none}.usa-lld::after{content:'';position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;padding:1px;background:conic-gradient(from var(--lld-rim,0deg),transparent 0 70%,rgba(var(--lld-hot,255,170,80),.7) 82%,transparent 94%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.75}.usa-lld[data-bare]::after{display:none}.usa-lld canvas{display:block;width:74%;aspect-ratio:1}.usa-lld-cap{opacity:.8}";

function defineLightLoader(tag = 'usa-light-loader') {
    const ctor = base.defineElement(tag, (Base) => class LightLoader extends Base {
        static get observedAttributes() {
            return ['name', 'tint', 'label', 'size', 'speed', 'bare'];
        }
        get name() {
            return lightLoaderName(this.getAttribute('name'));
        }
        set name(v) {
            this.setAttribute('name', String(v));
        }
        mount() {
            const name = this.name;
            const [base$1, hot] = lightTint(this.getAttribute('tint'));
            const size = Math.max(60, Math.min(480, this.num('size', 140)));
            const speed = Math.max(0.25, Math.min(4, this.num('speed', 1)));
            const root = moments.make('div', 'usa-lld');
            root.dataset.name = name;
            root.style.setProperty('--lld-size', `${size}px`);
            root.style.setProperty('--lld-hot', hot);
            if (this.flag('bare'))
                root.toggleAttribute('data-bare', true);
            const cap = this.hasAttribute('label') ? this.str('label', '') : lightLoaderCaption(name);
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', cap || lightLoaderCaption(name));
            const canvas = document.createElement('canvas');
            canvas.setAttribute('aria-hidden', 'true');
            root.append(canvas);
            if (cap) {
                const c = moments.make('span', 'usa-lld-cap', cap);
                c.setAttribute('aria-hidden', 'true');
                root.append(c);
            }
            this.append(root);
            let ctx = null;
            try {
                ctx = canvas.getContext('2d');
            }
            catch {
                ctx = null;
            }
            const wires = lightLoaderWires(name);
            const px = Math.round(size * 0.74 * Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1));
            canvas.width = canvas.height = px;
            const draw = (ms) => {
                if (!ctx)
                    return;
                const t = (ms / 5500) * speed;
                const ay = (t / 2) * Math.PI * 2;
                const ax = 0.42 + Math.sin(t * Math.PI) * 0.12;
                const light = lightAt(t % 1);
                root.style.setProperty('--lld-rim', `${Math.round(((Math.atan2(light[2], light[0]) * 180) / Math.PI + 450) % 360)}deg`);
                ctx.clearRect(0, 0, px, px);
                ctx.lineCap = 'round';
                const half = px / 2;
                const S = px * 0.36;
                for (const w of wires) {
                    for (let i = 1; i < w.length; i++) {
                        const a = turn3(w[i - 1], ax, ay);
                        const b = turn3(w[i], ax, ay);
                        const pa = project(a);
                        const pb = project(b);
                        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
                        const g = glowFor(mid, light);
                        const depth = (pa[2] + pb[2]) / 2;
                        ctx.strokeStyle = g > 0.08 ? `rgba(${hot},${0.35 + g * 0.65})` : `rgba(${base$1},${0.12 + depth * 0.3})`;
                        ctx.lineWidth = (px / 140) * (0.7 + depth * 0.6 + g * 1.2);
                        ctx.shadowColor = g > 0.08 ? `rgba(${hot},${g})` : 'transparent';
                        ctx.shadowBlur = g * px * 0.06;
                        ctx.beginPath();
                        ctx.moveTo(half + pa[0] * S, half - pa[1] * S);
                        ctx.lineTo(half + pb[0] * S, half - pb[1] * S);
                        ctx.stroke();
                    }
                }
                // the light itself, a soft spark where it passes in front
                const lp = project(turn3(light, 0, 0));
                if (light[2] > -0.2) {
                    const r = px * 0.09;
                    const grd = ctx.createRadialGradient(half + lp[0] * S, half - lp[1] * S, 0, half + lp[0] * S, half - lp[1] * S, r);
                    grd.addColorStop(0, `rgba(${hot},.55)`);
                    grd.addColorStop(1, `rgba(${hot},0)`);
                    ctx.shadowBlur = 0;
                    ctx.fillStyle = grd;
                    ctx.fillRect(0, 0, px, px);
                }
            };
            let stop = null;
            const run = (on) => {
                stop?.();
                stop = null;
                if (on && !this.reduced)
                    stop = base.onFrame((tm) => draw(tm), root);
                else
                    draw(1375);
            };
            draw(1375);
            this.inView((v) => run(v));
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'light-loader-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.LIGHT_LOADERS = LIGHT_LOADERS;
exports.LIGHT_TINTS = LIGHT_TINTS;
exports.defineLightLoader = defineLightLoader;
exports.glowFor = glowFor;
exports.lightAt = lightAt;
exports.lightLoaderCaption = lightLoaderCaption;
exports.lightLoaderName = lightLoaderName;
exports.lightLoaderWires = lightLoaderWires;
exports.lightTint = lightTint;
exports.project = project;
exports.turn3 = turn3;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/light-loader-MnVnVLDC.cjs.map