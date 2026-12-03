'use strict';

/**
 * 17.27 helpers shared by the spatial & material parts (magnetic-cluster, pinch-stage, softbody-panel, product-stage,
 * fluid-orb, liquid-lens, iridescent-surface, ai-stream, generation-queue, node-canvas, clip-trimmer,
 * contextual-toolbar, turntable). Pure functions with no DOM access, so they are easy to test. Original Motionary
 * designs; nothing is taken from another library or site. Docs: docs/spatial-material-17-27.md, demo
 * showcase/spatial-material.html.
 */
const fin = (n, d) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** Rounds to `p` decimals and never returns -0. */
const round = (n, p = 2) => {
    const k = Math.pow(10, p);
    return Math.round(n * k) / k + 0;
};
/**
 * Two pointers moved from `a0`, `b0` to `a1`, `b1`: how much they scaled, turned (degrees) and how far their midpoint
 * travelled. A pinch whose fingers start on the same spot scales by 1 rather than dividing by zero.
 */
function pinchDelta(a0, b0, a1, b1) {
    const d0 = Math.hypot(fin(b0.x, 0) - fin(a0.x, 0), fin(b0.y, 0) - fin(a0.y, 0));
    const d1 = Math.hypot(fin(b1.x, 0) - fin(a1.x, 0), fin(b1.y, 0) - fin(a1.y, 0));
    const r0 = Math.atan2(b0.y - a0.y, b0.x - a0.x);
    const r1 = Math.atan2(b1.y - a1.y, b1.x - a1.x);
    let turn = ((r1 - r0) * 180) / Math.PI;
    turn = ((((turn + 180) % 360) + 360) % 360) - 180;
    const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
    const m1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
    return {
        scale: d0 > 0.5 && d1 > 0 ? round(d1 / d0, 4) : 1,
        rotate: Number.isFinite(turn) ? round(turn, 2) : 0,
        dx: round(m1.x - m0.x),
        dy: round(m1.y - m0.y),
        cx: round(m0.x),
        cy: round(m0.y),
    };
}
/** The point of the content (in its own, untransformed px) that sits under the stage point (`px`, `py`). */
function viewToContent(v, px, py) {
    const a = (-fin(v.rotate, 0) * Math.PI) / 180;
    const s = fin(v.scale, 1) || 1;
    const x = fin(px, 0) - fin(v.x, 0);
    const y = fin(py, 0) - fin(v.y, 0);
    return { x: round((x * Math.cos(a) - y * Math.sin(a)) / s), y: round((x * Math.sin(a) + y * Math.cos(a)) / s) };
}
/**
 * The view after scaling by `factor` and turning by `turn`° about the stage point (`px`, `py`), so that whatever is
 * under that point stays there (zooming towards the cursor or the pinch). The scale is held to [`min`, `max`].
 */
function zoomAbout(v, factor, px, py, min = 0.5, max = 6, turn = 0) {
    const c = viewToContent(v, px, py);
    const scale = clamp(fin(v.scale, 1) * (fin(factor, 1) > 0 ? fin(factor, 1) : 1), min, max);
    const rotate = round(fin(v.rotate, 0) + fin(turn, 0), 2);
    const a = (rotate * Math.PI) / 180;
    return {
        x: round(fin(px, 0) - (c.x * Math.cos(a) - c.y * Math.sin(a)) * scale),
        y: round(fin(py, 0) - (c.x * Math.sin(a) + c.y * Math.cos(a)) * scale),
        scale: round(scale, 4),
        rotate,
    };
}
/**
 * How far (`dx`, `dy`, px) a view must move so the content (`cw` × `ch`, scaled) covers the stage (`w` × `h`) — or,
 * when it is smaller than the stage, sits inside it. Rotation is ignored (bounds use the scaled box). 0 when in bounds.
 */
function viewOverflow(v, w, h, cw, ch) {
    const s = fin(v.scale, 1);
    const sw = fin(cw, 0) * s;
    const sh = fin(ch, 0) * s;
    const axis = (pos, size, stage) => {
        if (size <= stage) {
            const lo = 0;
            const hi = stage - size;
            return pos < lo ? lo - pos : pos > hi ? hi - pos : 0;
        }
        const lo = stage - size;
        return pos > 0 ? -pos : pos < lo ? lo - pos : 0;
    };
    return { dx: round(axis(fin(v.x, 0), sw, fin(w, 0))), dy: round(axis(fin(v.y, 0), sh, fin(h, 0))) };
}
/** Exponential decay of a fling: the velocity after `dt` seconds with time constant `tau` (s). */
const coast = (v, dt, tau = 0.325) => round(fin(v, 0) * Math.exp(-Math.max(0, fin(dt, 0)) / Math.max(0.01, fin(tau, 0.325))), 4);
/** A pointer press counts as a tap (not a drag) while it has moved less than `slop` px and lasted under `ms`. */
const isTap = (dx, dy, dt, slop = 6, ms = 500) => Math.hypot(fin(dx, 99), fin(dy, 99)) < slop && fin(dt, 1e9) < ms;
/**
 * One step (`dt` seconds) of the magnetic cluster on a `w` × `h` field: selected bodies are pulled towards the centre,
 * unselected ones towards a ring at `rim` of the half-size, bodies that overlap push apart (and trade momentum), and
 * the walls bounce with `bounce`. Velocities lose `drag` per second (non-linear: faster bodies lose more). Returns
 * new bodies; the input is not changed.
 */
function clusterStep(bodies, dt, w, h, opts = {}) {
    const t = clamp(fin(dt, 0), 0, 0.05);
    const W = Math.max(1, fin(w, 1));
    const H = Math.max(1, fin(h, 1));
    const pull = Math.max(0, fin(opts.pull, 22));
    const rim = clamp(fin(opts.rim, 0.78), 0.2, 1);
    const drag = clamp(fin(opts.drag, 2.6), 0, 20);
    const bounce = clamp(fin(opts.bounce, 0.45), 0, 1);
    const cx = W / 2;
    const cy = H / 2;
    const out = bodies.map((b) => ({ ...b }));
    for (const b of out) {
        if (b.held)
            continue;
        const dx = cx - b.x;
        const dy = cy - b.y;
        const d = Math.hypot(dx, dy) || 1;
        // selected: a spring to the centre; free: a spring to the rim ring
        const goal = b.on ? 0 : Math.min(W, H) * 0.5 * rim;
        const stretch = d - goal;
        b.vx += (dx / d) * stretch * pull * t;
        b.vy += (dy / d) * stretch * pull * t;
        const speed = Math.hypot(b.vx, b.vy);
        const loss = Math.exp(-(drag + speed * 0.004) * t);
        b.vx *= loss;
        b.vy *= loss;
    }
    // overlap: push apart along the centre line and swap the normal part of the velocity (equal masses)
    for (let i = 0; i < out.length; i++) {
        for (let j = i + 1; j < out.length; j++) {
            const a = out[i];
            const b = out[j];
            let nx = b.x - a.x;
            let ny = b.y - a.y;
            let d = Math.hypot(nx, ny);
            const min = a.r + b.r + 4;
            if (d >= min)
                continue;
            if (d < 0.001) {
                nx = 1;
                ny = 0;
                d = 1;
            }
            else {
                nx /= d;
                ny /= d;
            }
            const push = min - d;
            const share = a.held ? 0 : b.held ? 1 : 0.5;
            a.x -= nx * push * share;
            a.y -= ny * push * share;
            b.x += nx * push * (1 - share);
            b.y += ny * push * (1 - share);
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel < 0) {
                const k = rel * 0.9;
                if (!a.held) {
                    a.vx += nx * k;
                    a.vy += ny * k;
                }
                if (!b.held) {
                    b.vx -= nx * k;
                    b.vy -= ny * k;
                }
            }
        }
    }
    for (const b of out) {
        if (b.held)
            continue;
        b.x += b.vx * t;
        b.y += b.vy * t;
        if (b.x < b.r) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * bounce;
        }
        else if (b.x > W - b.r) {
            b.x = W - b.r;
            b.vx = -Math.abs(b.vx) * bounce;
        }
        if (b.y < b.r) {
            b.y = b.r;
            b.vy = Math.abs(b.vy) * bounce;
        }
        else if (b.y > H - b.r) {
            b.y = H - b.r;
            b.vy = -Math.abs(b.vy) * bounce;
        }
    }
    return out;
}
/** True when no free body is moving faster than `eps` px/s (the cluster can stop its frame loop). */
const clusterAtRest = (bodies, eps = 4) => bodies.every((b) => b.held || Math.hypot(b.vx, b.vy) < eps);
/** Starting places for `n` bodies on a `w` × `h` field: a sunflower spiral round the centre, so none overlap much. */
function clusterSeed(n, w, h) {
    const count = clamp(Math.round(fin(n, 0)), 0, 200);
    const r = Math.min(fin(w, 0), fin(h, 0)) * 0.42;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
        const k = Math.sqrt((i + 0.5) / Math.max(1, count)) * r;
        return { x: round(fin(w, 0) / 2 + Math.cos(i * golden) * k), y: round(fin(h, 0) / 2 + Math.sin(i * golden) * k) };
    });
}
/* ------------------------------------------------------------------ soft body */
/** `n` rest points round a `w` × `h` rounded rectangle of corner radius `r`, clockwise from the top-left corner's end. */
function outlinePoints(w, h, r, n) {
    const W = Math.max(1, fin(w, 1));
    const H = Math.max(1, fin(h, 1));
    const R = clamp(fin(r, 0), 0, Math.min(W, H) / 2);
    const N = clamp(Math.round(fin(n, 32)), 8, 160);
    const straightW = W - 2 * R;
    const straightH = H - 2 * R;
    const arc = (Math.PI / 2) * R;
    const total = 2 * straightW + 2 * straightH + 4 * arc;
    const pts = [];
    for (let i = 0; i < N; i++) {
        let s = (i / N) * total;
        const seg = [straightW, arc, straightH, arc, straightW, arc, straightH, arc];
        let k = 0;
        while (k < 7 && s > seg[k]) {
            s -= seg[k];
            k++;
        }
        const f = seg[k] ? s / seg[k] : 0;
        const corner = (cx, cy, a0) => {
            const a = a0 + f * (Math.PI / 2);
            return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
        };
        const p = [
            () => ({ x: R + f * straightW, y: 0 }),
            () => corner(W - R, R, -Math.PI / 2),
            () => ({ x: W, y: R + f * straightH }),
            () => corner(W - R, H - R, 0),
            () => ({ x: W - R - f * straightW, y: H }),
            () => corner(R, H - R, Math.PI / 2),
            () => ({ x: 0, y: H - R - f * straightH }),
            () => corner(R, R, Math.PI),
        ][k]();
        pts.push({ x: round(p.x), y: round(p.y) });
    }
    return pts;
}
/** A smooth closed SVG path through the points (Catmull-Rom turned into cubic Béziers). */
function smoothPath(pts, tension = 1) {
    const n = pts.length;
    if (n < 3)
        return '';
    const t = clamp(fin(tension, 1), 0, 2) / 6;
    const p = (i) => pts[((i % n) + n) % n];
    let d = `M${round(p(0).x)} ${round(p(0).y)}`;
    for (let i = 0; i < n; i++) {
        const p0 = p(i - 1);
        const p1 = p(i);
        const p2 = p(i + 1);
        const p3 = p(i + 2);
        d += `C${round(p1.x + (p2.x - p0.x) * t)} ${round(p1.y + (p2.y - p0.y) * t)} ${round(p2.x - (p3.x - p1.x) * t)} ${round(p2.y - (p3.y - p1.y) * t)} ${round(p2.x)} ${round(p2.y)}`;
    }
    return d + 'Z';
}
/**
 * One step (`dt` s) of a ring of point masses tied to their rest places by springs (`k`) and to their neighbours
 * (`couple`), with `damp` per second. `pos` / `vel` are flat [x0, y0, x1, y1, …] arrays and are updated in place;
 * points listed in `pinned` follow `pinnedAt` instead. Returns the largest speed left (px/s).
 */
function ringStep(pos, vel, rest, dt, k = 260, couple = 120, damp = 9, pinned = [], pinnedAt = []) {
    const n = rest.length;
    const t = clamp(fin(dt, 0), 0, 0.034);
    let fastest = 0;
    const ax = new Array(n).fill(0);
    const ay = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        const x = pos[i * 2];
        const y = pos[i * 2 + 1];
        ax[i] = k * (rest[i].x - x);
        ay[i] = k * (rest[i].y - y);
        // neighbours pull this point towards keeping the same offset as at rest
        for (const j of [(i + n - 1) % n, (i + 1) % n]) {
            const ox = rest[i].x - rest[j].x;
            const oy = rest[i].y - rest[j].y;
            ax[i] += couple * (pos[j * 2] + ox - x);
            ay[i] += couple * (pos[j * 2 + 1] + oy - y);
        }
    }
    for (let i = 0; i < n; i++) {
        const pin = pinned.indexOf(i);
        if (pin >= 0) {
            const to = pinnedAt[pin] ?? rest[i];
            vel[i * 2] = t ? (to.x - pos[i * 2]) / t : 0;
            vel[i * 2 + 1] = t ? (to.y - pos[i * 2 + 1]) / t : 0;
            pos[i * 2] = to.x;
            pos[i * 2 + 1] = to.y;
            continue;
        }
        const loss = Math.exp(-damp * t);
        vel[i * 2] = (vel[i * 2] + ax[i] * t) * loss;
        vel[i * 2 + 1] = (vel[i * 2 + 1] + ay[i] * t) * loss;
        pos[i * 2] += vel[i * 2] * t;
        pos[i * 2 + 1] += vel[i * 2 + 1] * t;
        fastest = Math.max(fastest, Math.hypot(vel[i * 2], vel[i * 2 + 1]), Math.hypot(pos[i * 2] - rest[i].x, pos[i * 2 + 1] - rest[i].y) * 8);
    }
    return fastest;
}
/** The outline point nearest (`x`, `y`) and a weight for each other point, falling off with distance along the ring. */
function grabWeights(rest, x, y, spread = 0.18) {
    const n = rest.length;
    let index = 0;
    let best = Infinity;
    rest.forEach((p, i) => {
        const d = Math.hypot(p.x - fin(x, 0), p.y - fin(y, 0));
        if (d < best) {
            best = d;
            index = i;
        }
    });
    const reach = Math.max(1, clamp(fin(spread, 0.18), 0.02, 0.5) * n);
    const weights = rest.map((_, i) => {
        const gap = Math.min(Math.abs(i - index), n - Math.abs(i - index));
        return round(Math.exp(-(gap * gap) / (2 * reach * reach)), 4);
    });
    return { index, weights };
}
/** The built-in materials, in their Store order. */
const MATERIALS = [
    { id: 'brushed', name: 'Brushed aluminium', color: '#c9ccd1', metalness: 1, roughness: 0.34, clearcoat: 0, anisotropy: 0.85, iridescence: 0, sheen: 0, transmission: 0 },
    { id: 'anodized', name: 'Anodized blue', color: '#3c6fd8', metalness: 0.9, roughness: 0.28, clearcoat: 0.35, anisotropy: 0.4, iridescence: 0, sheen: 0, transmission: 0 },
    { id: 'ceramic', name: 'Glazed ceramic', color: '#f1ede4', metalness: 0, roughness: 0.42, clearcoat: 1, anisotropy: 0, iridescence: 0, sheen: 0, transmission: 0 },
    { id: 'silicone', name: 'Soft silicone', color: '#f08a6c', metalness: 0, roughness: 0.78, clearcoat: 0, anisotropy: 0, iridescence: 0, sheen: 1, transmission: 0 },
    { id: 'pearl', name: 'Pearlescent', color: '#f4eef4', metalness: 0.15, roughness: 0.22, clearcoat: 0.8, anisotropy: 0, iridescence: 1, sheen: 0.3, transmission: 0 },
    { id: 'glass', name: 'Clear glass', color: '#e8f4ff', metalness: 0, roughness: 0.06, clearcoat: 1, anisotropy: 0, iridescence: 0.15, sheen: 0, transmission: 0.92 },
];
/** A material by id; an unknown id falls back to the first. */
const materialOf = (id) => MATERIALS.find((m) => m.id === String(id ?? '').trim().toLowerCase()) ?? MATERIALS[0];
/** A CSS colour (#rgb or #rrggbb) as [r, g, b] 0–255, or `fallback` when it is not one. */
function hexRgb(hex, fallback = [200, 200, 200]) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
    if (!m)
        return fallback;
    const s = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
/** Blend `a` towards `b` by `t` (0–1), each channel rounded. */
const mixRgb = (a, b, t) => {
    const k = clamp(fin(t, 0), 0, 1);
    return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k));
};
/** Blends two materials' numbers (colour included) by `t`, so a material change can be animated with one spring. */
function mixMaterial(a, b, t) {
    const k = clamp(fin(t, 0), 0, 1);
    const lerp = (x, y) => round(x + (y - x) * k, 4);
    const [r, g, bl] = mixRgb(hexRgb(a.color), hexRgb(b.color), k);
    return {
        id: k < 0.5 ? a.id : b.id,
        name: k < 0.5 ? a.name : b.name,
        color: '#' + [r, g, bl].map((c) => c.toString(16).padStart(2, '0')).join(''),
        metalness: lerp(a.metalness, b.metalness),
        roughness: lerp(a.roughness, b.roughness),
        clearcoat: lerp(a.clearcoat, b.clearcoat),
        anisotropy: lerp(a.anisotropy, b.anisotropy),
        iridescence: lerp(a.iridescence, b.iridescence),
        sheen: lerp(a.sheen, b.sheen),
        transmission: lerp(a.transmission, b.transmission),
    };
}
/** Schlick's Fresnel: how much a surface reflects at `cos` (cosine of the view angle) with base reflectance `f0`. */
const fresnel = (cos, f0 = 0.04) => round(fin(f0, 0.04) + (1 - fin(f0, 0.04)) * Math.pow(1 - clamp(fin(cos, 1), 0, 1), 5), 4);
/**
 * The colour a thin film (soap bubble, oil, pearl) reflects: a film `nm` nanometres thick with refractive index `n`,
 * seen at `cos` (cosine of the angle from the normal), as [r, g, b] 0–255 sampled at 650 / 532 / 460 nm. Thicker
 * films and grazing angles shift the hue, which is the whole effect.
 */
function thinFilm(nm, cos = 1, n = 1.33) {
    const d = clamp(fin(nm, 400), 0, 3000);
    const ni = clamp(fin(n, 1.33), 1.01, 3);
    const c = clamp(fin(cos, 1), 0, 1);
    // refracted angle inside the film (Snell), then the optical path difference 2 n d cos θt
    const sinT = Math.sqrt(1 - c * c) / ni;
    const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
    const path = 2 * ni * d * cosT;
    return [650, 532, 460].map((lambda) => {
        // half-wave shift at the top surface: reflection peaks when the path is an odd number of half-waves
        const phase = (2 * Math.PI * path) / lambda + Math.PI;
        return Math.round(clamp(0.5 + 0.5 * Math.cos(phase), 0, 1) * 255);
    });
}
/**
 * CSS gradient stops for an iridescent sheet `nm` thick seen tilted by (`tx`, `ty`) (each −1…1): `steps` colours from
 * the film formula across the sheet, mixed `strength` (0–1) over `base`.
 */
function filmStops(nm, tx, ty, strength = 0.7, base = '#f2f2f6', steps = 7) {
    const k = clamp(fin(strength, 0.7), 0, 1);
    const b = hexRgb(base, [242, 242, 246]);
    const n = clamp(Math.round(fin(steps, 7)), 2, 24);
    const tilt = clamp(Math.hypot(fin(tx, 0), fin(ty, 0)), 0, 1);
    return Array.from({ length: n }, (_, i) => {
        const across = i / (n - 1);
        const cos = clamp(1 - 0.75 * Math.abs(across - 0.5 - fin(tx, 0) * 0.4) - 0.25 * tilt, 0.05, 1);
        const thick = fin(nm, 400) * (0.82 + 0.36 * across) + fin(ty, 0) * 90;
        const [r, g, bl] = mixRgb(b, thinFilm(thick, cos), k * (0.55 + 0.45 * (1 - cos)));
        return `rgb(${r} ${g} ${bl}) ${Math.round(across * 100)}%`;
    });
}
const ORB_STATES = ['idle', 'listening', 'thinking', 'speaking', 'error'];
/** How the orb moves in each state: wobble amplitude (share of the radius), speed, swirl and hue. */
function orbMotion(state, level = 0) {
    const s = ORB_STATES.includes(state) ? state : 'idle';
    const l = clamp(fin(level, 0), 0, 1);
    const base = {
        idle: { amp: 0.04, speed: 0.35, swirl: 0.15, hue: 220 },
        listening: { amp: 0.06 + 0.16 * l, speed: 0.8, swirl: 0.25, hue: 200 },
        thinking: { amp: 0.07, speed: 1.6, swirl: 1, hue: 268 },
        speaking: { amp: 0.05 + 0.22 * l, speed: 1.1, swirl: 0.4, hue: 186 },
        error: { amp: 0.03, speed: 0.5, swirl: 0, hue: 6 },
    }[s];
    return { amp: round(base.amp, 4), speed: base.speed, swirl: base.swirl, hue: base.hue };
}
/** A smooth value noise of three sines, −1…1, for the orb's surface at direction (`x`, `y`, `z`) and time `t` (s). */
function orbNoise(x, y, z, t, swirl = 0.3) {
    const a = Math.sin(x * 2.1 + t * 1.3 + Math.sin(y * 1.7 + t * swirl) * 1.2);
    const b = Math.sin(y * 2.7 - t * 0.9 + Math.sin(z * 2.3 - t * swirl) * 1.1);
    const c = Math.sin(z * 3.1 + t * 0.7 + Math.sin(x * 1.9 + t) * 0.8);
    return round((a + b + c) / 3, 5);
}
/** Follows a jumpy input `level` smoothly: rises in about `rise` s, falls in about `fall` s (like a VU meter). */
function levelFollow(prev, level, dt, rise = 0.06, fall = 0.28) {
    const p = clamp(fin(prev, 0), 0, 1);
    const l = clamp(fin(level, 0), 0, 1);
    const tau = l > p ? Math.max(0.005, rise) : Math.max(0.005, fall);
    return round(p + (l - p) * (1 - Math.exp(-clamp(fin(dt, 0), 0, 1) / tau)), 4);
}
/* ------------------------------------------------------------------ liquid lens */
/**
 * How far the lens bends the picture at distance `r` (0 = centre, 1 = rim): a convex lens magnifies the middle and
 * squeezes the rim. Returns the radius (0–1) of the source point shown at `r` for magnification `zoom`.
 */
function lensSample(r, zoom = 1.6, edge = 0.25) {
    const x = clamp(fin(r, 0), 0, 1);
    const z = clamp(fin(zoom, 1.6), 1, 4);
    const e = clamp(fin(edge, 0.25), 0.01, 0.9);
    // inside the flat middle the picture is just magnified; across the rim it blends back to 1:1
    const inner = x / z;
    if (x <= 1 - e)
        return round(inner, 4);
    const f = (x - (1 - e)) / e;
    const s = f * f * (3 - 2 * f);
    return round(inner + (x - inner) * s, 4);
}
/** The squash and stretch of a moving drop: with velocity (`vx`, `vy`) px/s it stretches along the motion. */
function dropStretch(vx, vy, k = 0.0006, max = 0.35) {
    const v = Math.hypot(fin(vx, 0), fin(vy, 0));
    const s = clamp(v * clamp(fin(k, 0.0006), 0, 0.01), 0, clamp(fin(max, 0.35), 0, 0.8));
    return { angle: v ? round((Math.atan2(vy, vx) * 180) / Math.PI, 1) : 0, sx: round(1 + s, 4), sy: round(1 / (1 + s), 4) };
}
/**
 * Splits model output into safe inline pieces: `code`, **strong**, *em* and line breaks; everything else is text.
 * Nothing is ever treated as HTML, so the pieces can go straight into `textContent`. An unclosed marker stays text.
 */
function inlineParts(src) {
    const s = String(src ?? '');
    const out = [];
    const push = (kind, text) => {
        if (!text && kind !== 'break')
            return;
        const last = out[out.length - 1];
        if (kind === 'text' && last?.kind === 'text')
            last.text += text;
        else
            out.push({ kind, text });
    };
    let i = 0;
    while (i < s.length) {
        const ch = s[i];
        if (ch === '\n') {
            push('break', '');
            i++;
            continue;
        }
        if (ch === '`') {
            const end = s.indexOf('`', i + 1);
            if (end > i + 1 && !s.slice(i + 1, end).includes('\n')) {
                push('code', s.slice(i + 1, end));
                i = end + 1;
                continue;
            }
        }
        if (ch === '*' && s[i + 1] === '*') {
            const end = s.indexOf('**', i + 2);
            if (end > i + 2 && !s.slice(i + 2, end).includes('\n')) {
                push('strong', s.slice(i + 2, end));
                i = end + 2;
                continue;
            }
        }
        if (ch === '*' && s[i + 1] !== '*' && s[i + 1] !== ' ') {
            const end = s.indexOf('*', i + 1);
            if (end > i + 1 && s[end - 1] !== ' ' && !s.slice(i + 1, end).includes('\n')) {
                push('em', s.slice(i + 1, end));
                i = end + 1;
                continue;
            }
        }
        push('text', ch);
        i++;
    }
    return out;
}
/** Splits text into words with their trailing spaces kept, so revealing them one by one never reflows the line. CJK runs split per character. */
function streamWords(text) {
    const s = String(text ?? '');
    return s.match(/[　-鿿가-힯＀-￯]|[^\s　-鿿가-힯＀-￯]+\s*|\s+/g) ?? [];
}
/** The part of `text` up to and including its last finished sentence (for the live region), or '' when none ends yet. */
function settledText(text) {
    const s = String(text ?? '');
    const m = /^[\s\S]*[.!?。！？…\n](?=\s|$)/.exec(s) || /^[\s\S]*[。！？]/.exec(s);
    return m ? m[0] : '';
}
const JOB_STATES = ['queued', 'running', 'done', 'failed', 'cancelled'];
/** A copy of `list` with the item at `from` moved to `to` (both clamped). */
function moveItem(list, from, to) {
    const out = list.slice();
    const n = out.length;
    if (!n)
        return out;
    const f = clamp(Math.round(fin(from, 0)), 0, n - 1);
    const t = clamp(Math.round(fin(to, 0)), 0, n - 1);
    const [it] = out.splice(f, 1);
    out.splice(t, 0, it);
    return out;
}
/** Where a dragged row of height `rowH` that started at `index` lands after moving `dy` px, in a list of `n`. */
const dropIndex = (index, dy, rowH, n) => clamp(Math.round(fin(index, 0) + fin(dy, 0) / Math.max(1, fin(rowH, 1))), 0, Math.max(0, Math.round(fin(n, 1)) - 1));
/** Counts per state and the overall progress (0–1) of the jobs that are not cancelled. */
function queueSummary(jobs) {
    const c = { queued: 0, running: 0, done: 0, failed: 0, cancelled: 0 };
    let sum = 0;
    let live = 0;
    for (const j of jobs) {
        const s = JOB_STATES.includes(j.state) ? j.state : 'queued';
        c[s]++;
        if (s === 'cancelled')
            continue;
        live++;
        sum += s === 'done' ? 1 : s === 'running' ? clamp(fin(j.progress, 0), 0, 1) : 0;
    }
    return { ...c, total: jobs.length, progress: live ? round(sum / live, 4) : 0 };
}
// letters and digits of any script (a port may be called 文本), `_` and `-`: never a quote, bracket or backslash, so an
// id is always safe inside a quoted attribute selector
const safeId = (v) => String(v ?? '').trim().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 64);
const safeText = (v, max = 80) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
/**
 * Reads a graph from JSON (`{ nodes: [{ id, title, x, y, inputs, outputs }], edges: [{ from, out, to, in }] }`).
 * Bad JSON gives an empty graph; ids are cleaned (letters, digits, `_` and `-`), duplicate nodes dropped, numbers
 * held to ±100000, and edges that point at a missing node or port, or connect a node to itself, are dropped.
 */
function parseGraph(json, limit = 200) {
    let raw;
    try {
        raw = JSON.parse(String(json ?? ''));
    }
    catch {
        return { nodes: [], edges: [] };
    }
    const obj = raw && typeof raw === 'object' ? raw : {};
    const max = clamp(Math.round(fin(limit, 200)), 1, 1000);
    const nodes = [];
    const seen = new Set();
    const ports = (v) => (Array.isArray(v) ? [...new Set(v.map((p) => safeId(p)).filter(Boolean))].slice(0, 12) : []);
    for (const n of Array.isArray(obj.nodes) ? obj.nodes : []) {
        if (!n || typeof n !== 'object' || nodes.length >= max)
            continue;
        const r = n;
        const id = safeId(r.id);
        if (!id || seen.has(id))
            continue;
        seen.add(id);
        nodes.push({ id, title: safeText(r.title ?? id) || id, x: clamp(fin(Number(r.x), 0), -1e5, 1e5), y: clamp(fin(Number(r.y), 0), -1e5, 1e5), inputs: ports(r.inputs), outputs: ports(r.outputs) });
    }
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const edges = [];
    const keys = new Set();
    for (const e of Array.isArray(obj.edges) ? obj.edges : []) {
        if (!e || typeof e !== 'object' || edges.length >= max * 4)
            continue;
        const r = e;
        const edge = { from: safeId(r.from), out: safeId(r.out), to: safeId(r.to), in: safeId(r.in) };
        const a = byId.get(edge.from);
        const b = byId.get(edge.to);
        if (!a || !b || a === b || !a.outputs.includes(edge.out) || !b.inputs.includes(edge.in))
            continue;
        const key = edgeKey(edge);
        if (keys.has(key))
            continue;
        keys.add(key);
        edges.push(edge);
    }
    return { nodes, edges };
}
/** A stable key for an edge: `from.out>to.in`. */
const edgeKey = (e) => `${e.from}.${e.out}>${e.to}.${e.in}`;
/** True when adding `from → to` would close a loop (there is already a path from `to` back to `from`). */
function makesCycle(edges, from, to) {
    if (from === to)
        return true;
    const next = new Map();
    for (const e of edges)
        next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
    const stack = [to];
    const seen = new Set();
    while (stack.length) {
        const id = stack.pop();
        if (id === from)
            return true;
        if (seen.has(id))
            continue;
        seen.add(id);
        stack.push(...(next.get(id) ?? []));
    }
    return false;
}
/** An SVG path for a wire from an output at (`x1`, `y1`) to an input at (`x2`, `y2`): an S-curve that leaves rightwards. */
function wire(x1, y1, x2, y2) {
    const a = { x: fin(x1, 0), y: fin(y1, 0) };
    const b = { x: fin(x2, 0), y: fin(y2, 0) };
    const pull = Math.max(40, Math.abs(b.x - a.x) * 0.5, Math.min(160, Math.abs(b.y - a.y) * 0.4));
    return `M${round(a.x)} ${round(a.y)}C${round(a.x + pull)} ${round(a.y)} ${round(b.x - pull)} ${round(b.y)} ${round(b.x)} ${round(b.y)}`;
}
/** Snaps to a `grid` px grid (no snapping when `grid` is 0 or less). */
const snapGrid = (v, grid) => (fin(grid, 0) > 0 ? Math.round(fin(v, 0) / grid) * grid + 0 : round(fin(v, 0)));
/* ------------------------------------------------------------------ clip trimmer */
/** `m:ss.t` (or `h:mm:ss.t`) for a time in seconds; negative or bad times read as 0. */
function clipTime(sec, tenths = true) {
    const s = Math.max(0, fin(sec, 0));
    const whole = Math.floor(s + 1e-6);
    const h = Math.floor(whole / 3600);
    const m = Math.floor((whole % 3600) / 60);
    const ss = String(whole % 60).padStart(2, '0');
    const t = tenths ? '.' + Math.floor((s - whole) * 10 + 1e-6) : '';
    return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + ':' + ss + t;
}
/**
 * Holds a trim range to the clip: `start` ≥ 0, `end` ≤ `duration`, at least `min` seconds long. Moving one handle
 * (`moving`) never shifts the other unless it has to.
 */
function trimRange(start, end, duration, min = 0.5, moving = 'both') {
    const d = Math.max(0, fin(duration, 0));
    const gap = clamp(fin(min, 0.5), 0, d);
    let s = clamp(fin(start, 0), 0, d);
    let e = clamp(fin(end, d), 0, d);
    if (moving === 'start')
        s = Math.min(s, e - gap);
    else if (moving === 'end')
        e = Math.max(e, s + gap);
    else if (e - s < gap)
        e = s + gap;
    s = clamp(s, 0, Math.max(0, d - gap));
    e = clamp(e, Math.min(d, s + gap), d);
    return { start: round(s, 3), end: round(e, 3) };
}
/** `count` waveform peaks (0–1) from a list (`0.2,0.8,…`) or, when none is given, a steady pseudo-random wave from `seed`. */
function clipPeaks(list, count = 96, seed = 7) {
    const n = clamp(Math.round(fin(count, 96)), 4, 2000);
    const given = String(list ?? '')
        .split(/[\s,]+/)
        .map(Number)
        .filter((v) => Number.isFinite(v))
        .map((v) => clamp(v, 0, 1));
    if (given.length)
        return Array.from({ length: n }, (_, i) => given[Math.floor((i / n) * given.length)]);
    let x = Math.abs(Math.round(fin(seed, 7))) % 2147483646 || 1;
    return Array.from({ length: n }, (_, i) => {
        x = (x * 48271) % 2147483647;
        const r = x / 2147483647;
        const env = 0.55 + 0.45 * Math.sin((i / n) * Math.PI * 3.2) * Math.sin((i / n) * Math.PI);
        return round(clamp(0.12 + env * (0.35 + 0.65 * r), 0, 1), 3);
    });
}
/** The visible window [from, to] (seconds) of a clip `duration` long zoomed `zoom`× and scrolled to `offset` (0–1). */
function clipWindow(duration, zoom, offset) {
    const d = Math.max(0, fin(duration, 0));
    const z = clamp(fin(zoom, 1), 1, 64);
    const span = d / z;
    const from = clamp(fin(offset, 0), 0, 1) * (d - span);
    return { from: round(from, 3), to: round(from + span, 3) };
}
/* ------------------------------------------------------------------ contextual toolbar */
/**
 * Where a `bw` × `bh` toolbar goes for a selection box (`x`, `y`, `w`, `h`) inside a `vw` × `vh` area: centred above
 * the selection with a `gap`, moved below it when there is no room above, and kept `pad` px inside the edges.
 */
function toolbarSpot(sel, bw, bh, vw, vh, gap = 8, pad = 8) {
    const W = Math.max(0, fin(vw, 0));
    const H = Math.max(0, fin(vh, 0));
    const w = Math.max(0, fin(bw, 0));
    const h = Math.max(0, fin(bh, 0));
    const sx = fin(sel.x, 0);
    const sy = fin(sel.y, 0);
    const sw = Math.max(0, fin(sel.w, 0));
    const sh = Math.max(0, fin(sel.h, 0));
    const mid = sx + sw / 2;
    const x = clamp(mid - w / 2, pad, Math.max(pad, W - w - pad));
    const above = sy - gap - h;
    const below = above < pad && sy + sh + gap + h <= H - pad;
    const y = below ? sy + sh + gap : Math.max(pad, above);
    return { x: round(x), y: round(y), below, arrow: round(clamp(mid - x, 12, Math.max(12, w - 12))) };
}
/* ------------------------------------------------------------------ turntable */
/** The tone arm's rest angle and its angles over the lead-in groove and the run-out groove (degrees). */
const ARM_REST = 0;
const ARM_START = 18;
const ARM_END = 38;
/** The arm angle while playing a share `p` (0–1) of the side. */
const armAngle = (p) => round(ARM_START + (ARM_END - ARM_START) * clamp(fin(p, 0), 0, 1), 3);
/** The share (0–1) of the side under the needle at arm angle `deg`, or −1 when the arm is off the record. */
const armProgress = (deg) => {
    const a = fin(deg, 0);
    if (a < ARM_START - 3)
        return -1;
    return round(clamp((a - ARM_START) / (ARM_END - ARM_START), 0, 1), 4);
};
/** Degrees per second of a platter at `rpm`. */
const platterSpeed = (rpm) => round((clamp(fin(rpm, 33.333), 0, 120) * 360) / 60, 3);
/**
 * The platter's speed after `dt` seconds of a motor pulling it to `target`°/s: it spins up over about `spinUp` s and,
 * with the motor off (target 0), coasts down over about `spinDown` s.
 */
function platterStep(speed, target, dt, spinUp = 0.7, spinDown = 1.6) {
    const v = fin(speed, 0);
    const to = fin(target, 0);
    const tau = Math.abs(to) > Math.abs(v) ? Math.max(0.02, spinUp / 4) : Math.max(0.02, spinDown / 4);
    const next = to + (v - to) * Math.exp(-clamp(fin(dt, 0), 0, 1) / tau);
    return Math.abs(next - to) < 0.05 ? to : round(next, 3);
}
/** The playback rate a hand on the record makes: its turning speed (°/s) over the motor's, held to ±`max` (backwards when negative). */
const scratchRate = (degPerSec, rpm, max = 4) => {
    const base = platterSpeed(rpm) || 200;
    return round(clamp(fin(degPerSec, 0) / base, -Math.abs(fin(max, 4)), Math.abs(fin(max, 4))), 3);
};
/* ------------------------------------------------------------------ urls */
/**
 * A URL that is safe to load as an image or a media file: http(s), blob:, a relative path, or a `data:image/` /
 * `data:audio/` URI. Anything else (javascript:, other data: types, protocol-relative tricks) gives ''.
 */
function safeMediaUrl(src) {
    const s = String(src ?? '').trim();
    if (!s || /[\u0000-\u001f\s]/.test(s.replace(/ /g, '')))
        return '';
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(s);
    if (!scheme)
        return s.startsWith('//') ? '' : s;
    const p = scheme[1].toLowerCase();
    if (p === 'http' || p === 'https' || p === 'blob')
        return s;
    if (p === 'data' && /^data:(image\/(png|jpe?g|gif|webp|avif|svg\+xml)|audio\/[\w.+-]+)[;,]/i.test(s))
        return s;
    return '';
}
/* ------------------------------------------------------------------ words */
/**
 * Fills `{name}` slots in a phrase from `vars` (unknown slots stay as written), so a widget's spoken and shown phrases
 * can be translated whole through a `*-label` attribute: `fillText('Moved {title} to {n}', { title: 'A', n: 2 })`.
 * The result is plain text for `textContent` or an ARIA attribute, never HTML.
 */
const fillText = (phrase, vars) => String(phrase ?? '').replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));

var css = ":is(usa-fluid-orb,mo-fluid-orb,usa-turntable,mo-turntable){display:inline-block;vertical-align:middle;min-width:0}:is(usa-magnetic-cluster,mo-magnetic-cluster,usa-pinch-stage,mo-pinch-stage,usa-softbody-panel,mo-softbody-panel,usa-liquid-lens,mo-liquid-lens,usa-iridescent-surface,mo-iridescent-surface,usa-product-stage,mo-product-stage,usa-ai-stream,mo-ai-stream,usa-generation-queue,mo-generation-queue,usa-node-canvas,mo-node-canvas,usa-clip-trimmer,mo-clip-trimmer,usa-contextual-toolbar,mo-contextual-toolbar){display:block;min-width:0}.usa-sp{--mk-ink:var(--mo-kit-ink,#1f2328);--mk-paper:var(--mo-kit-paper,#ffffff);--mk-accent:var(--mo-kit-accent,#4f6bed);--mk-soft:var(--mo-kit-soft,color-mix(in srgb,var(--mk-ink) 6%,var(--mk-paper)));--mk-line:var(--mo-kit-line,color-mix(in srgb,var(--mk-ink) 14%,transparent));--mk-mute:color-mix(in srgb,var(--mk-ink) 60%,transparent);--mk-radius:var(--mo-kit-radius,18px);--mk-shadow:var(--mo-kit-shadow,0 12px 28px -16px color-mix(in srgb,var(--mk-ink) 50%,transparent));--mk-bw:var(--mo-kit-border-width,1px);--mk-bs:var(--mo-kit-border-style,solid);--mk-ok:var(--usa-sp-ok,#1f9d63);--mk-bad:var(--usa-sp-bad,#d64545);--mk-ease:cubic-bezier(.2,.8,.2,1);position:relative;box-sizing:border-box;color:var(--mk-ink);font:inherit}.usa-sp *,.usa-sp *::before,.usa-sp *::after{box-sizing:border-box}:where(.usa-sp button){font:inherit;color:inherit;-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.usa-sp:focus-visible,.usa-sp :focus-visible{outline:2px solid var(--mk-accent);outline-offset:3px}.usa-sp [disabled],.usa-sp[data-disabled]{cursor:not-allowed;opacity:.5}.usa-sp [hidden]{display:none !important}.usa-sp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-sp-mono{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums}.usa-sp-btn,.usa-ai-btn,.usa-queue-act,.usa-nodes-btn,.usa-trim-zoom,.usa-deck-btn,.usa-ctx-btn{min-height:32px;padding:6px 12px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);font-size:.82em;line-height:1.2;transition:background .15s,transform .12s}:is(.usa-ai-btn,.usa-queue-act,.usa-nodes-btn,.usa-trim-zoom,.usa-deck-btn):hover{background:var(--mk-soft)}:is(.usa-ai-btn,.usa-queue-act,.usa-nodes-btn,.usa-trim-zoom,.usa-deck-btn,.usa-ctx-btn):active{transform:scale(.96)}.usa-cluster-field{position:relative;height:var(--usa-cluster-height,260px);border-radius:var(--mk-radius);background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--mk-accent) 10%,var(--mk-paper)) 0 22%,var(--mk-soft) 60%);border:var(--mk-bw) var(--mk-bs) var(--mk-line);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}.usa-cluster-core{position:absolute;left:50%;top:50%;width:calc(56px + var(--n,0) * 18px);aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle,color-mix(in srgb,var(--mk-accent) 22%,transparent),transparent 70%);transition:width .4s var(--mk-ease);pointer-events:none}.usa-cluster-chip{position:absolute;left:0;top:0;padding:7px 14px;border-radius:999px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:0 2px 6px -3px color-mix(in srgb,var(--mk-ink) 40%,transparent);white-space:nowrap;font-size:.88em;will-change:transform;cursor:grab;transition:background .2s,color .2s,box-shadow .2s}.usa-cluster-chip[aria-pressed=\"true\"]{background:var(--mk-accent);color:#fff;border-color:transparent;box-shadow:0 6px 16px -8px var(--mk-accent)}.usa-cluster-chip[data-held]{cursor:grabbing;box-shadow:0 12px 24px -10px color-mix(in srgb,var(--mk-ink) 55%,transparent);z-index:2}.usa-pinch{position:relative;height:var(--usa-pinch-height,320px);overflow:hidden;border-radius:var(--mk-radius);background:var(--mk-soft);border:var(--mk-bw) var(--mk-bs) var(--mk-line);touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.usa-pinch[data-dragging]{cursor:grabbing}.usa-pinch-content{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;will-change:transform}.usa-pinch-content :is(img,svg,video,canvas){display:block;max-width:100%;-webkit-user-drag:none}.usa-pinch-badge{position:absolute;right:10px;bottom:10px;padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--mk-paper) 82%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 .75em/1.4 ui-monospace,monospace;opacity:0;transition:opacity .25s;pointer-events:none}.usa-pinch[data-zoomed] .usa-pinch-badge,.usa-pinch:focus-visible .usa-pinch-badge{opacity:1}.usa-soft{position:relative;isolation:isolate}.usa-soft-body{position:absolute;left:calc(var(--pad,56px) * -1);top:calc(var(--pad,56px) * -1);width:calc(100% + var(--pad,56px) * 2);height:calc(100% + var(--pad,56px) * 2);z-index:-1;overflow:visible;pointer-events:none}.usa-soft-body path{fill:var(--usa-soft-fill,var(--mk-paper));stroke:var(--usa-soft-edge,var(--mk-line));stroke-width:1.2;filter:drop-shadow(0 10px 18px color-mix(in srgb,var(--mk-ink) 22%,transparent))}.usa-soft-content{position:relative;padding:20px 22px;touch-action:none;will-change:transform}.usa-soft[data-pulling]{cursor:grabbing}.usa-lens{position:relative;overflow:hidden;border-radius:var(--mk-radius)}.usa-lens-drop{position:absolute;left:0;top:0;width:var(--size,150px);height:var(--size,150px);border-radius:50%;touch-action:none;cursor:grab;will-change:transform;z-index:2}.usa-lens[data-dragging] .usa-lens-drop{cursor:grabbing}.usa-lens-view{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--mk-paper)}.usa-lens-copy{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}.usa-lens-rim{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 32% 26%,rgb(255 255 255 / .55),transparent 22%),radial-gradient(circle at 50% 50%,transparent 58%,color-mix(in srgb,var(--usa-lens-tint,#9fc6ff) 30%,transparent) 86%,rgb(255 255 255 / .5) 99%);box-shadow:0 14px 30px -12px rgb(0 0 0 / .45),inset 0 0 0 1.5px var(--usa-lens-rim,rgb(255 255 255 / .7)),inset 0 -6px 14px rgb(0 0 0 / .15)}.usa-lens-defs{position:absolute;width:0;height:0;overflow:hidden}.usa-iris{position:relative;isolation:isolate;overflow:hidden;border-radius:var(--mk-radius);padding:22px;color:var(--usa-iris-ink,var(--mk-ink));background:var(--usa-iris-base,#f2f2f6);box-shadow:var(--mk-shadow);transform:perspective(700px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d;touch-action:pan-y}.usa-iris-film{position:absolute;inset:-1px;z-index:-2;pointer-events:none}.usa-iris-rim{position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 1px rgb(255 255 255 / calc(.35 + var(--rim,0) * .5)),inset 0 0 32px rgb(255 255 255 / calc(var(--rim,0) * .6))}.usa-iris-glint{position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at var(--gx,50%) var(--gy,40%),rgb(255 255 255 / .55),transparent 42%);mix-blend-mode:soft-light}.usa-iris-content{position:relative;padding:14px 16px;border-radius:calc(var(--mk-radius) - 8px);background:color-mix(in srgb,var(--usa-iris-base,#f2f2f6) 78%,transparent)}.usa-stage{display:grid;gap:10px;justify-items:center}.usa-stage-view{position:relative;width:100%;height:var(--usa-stage-height,320px);border-radius:var(--mk-radius);background:radial-gradient(ellipse at 50% 38%,var(--mk-paper),var(--mk-soft) 70%);border:var(--mk-bw) var(--mk-bs) var(--mk-line);overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.usa-stage[data-dragging] .usa-stage-view{cursor:grabbing}.usa-stage-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.usa-stage[data-renderer=\"webgl\"] .usa-stage-css,.usa-stage:not([data-renderer=\"webgl\"]) .usa-stage-canvas{display:none}.usa-stage-css{position:absolute;inset:0;display:grid;place-items:center;transform:scale(var(--zoom,1));transition:transform .1s linear}.usa-stage-shadow{position:absolute;left:50%;bottom:16%;width:46%;height:9%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgb(0 0 0 / .28),transparent)}.usa-stage-object{position:relative;width:34%;aspect-ratio:.72;border-radius:42% 42% 18% 18% / 34% 34% 12% 12%;background:radial-gradient(ellipse 22% 38% at var(--hx,38%) var(--hy,30%),rgb(255 255 255 / calc(.25 + var(--m-gloss,.6) * .65)),transparent 70%),conic-gradient(from calc(var(--turn,0deg) * -1) at 50% 50%,hsl(0 0% 100% / calc(var(--m-film,0) * .35)),hsl(190 90% 70% / calc(var(--m-film,0) * .35)),hsl(290 90% 75% / calc(var(--m-film,0) * .35)),hsl(50 90% 70% / calc(var(--m-film,0) * .35)),hsl(0 0% 100% / calc(var(--m-film,0) * .35))),repeating-linear-gradient(90deg,rgb(255 255 255 / calc(var(--m-metal,0) * .08)) 0 1px,transparent 1px 3px),linear-gradient(90deg,color-mix(in srgb,var(--m-color,#c9ccd1) 55%,#000) 0%,var(--m-color,#c9ccd1) 30%,color-mix(in srgb,var(--m-color,#c9ccd1) 70%,#fff) 52%,var(--m-color,#c9ccd1) 70%,color-mix(in srgb,var(--m-color,#c9ccd1) 45%,#000) 100%);opacity:calc(1 - var(--m-clear,0) * .55);box-shadow:inset 0 0 0 1px rgb(255 255 255 / calc(var(--m-coat,0) * .5)),inset -10px 0 24px rgb(0 0 0 / .18),0 0 calc(var(--m-sheen,0) * 18px) color-mix(in srgb,var(--m-color,#c9ccd1) 60%,#fff)}.usa-stage[data-model=\"puck\"] .usa-stage-object{width:52%;aspect-ratio:3.2;border-radius:50% / 40%}.usa-stage[data-model=\"knob\"] .usa-stage-object{width:38%;aspect-ratio:1.15;border-radius:22% 22% 14% 14% / 26% 26% 12% 12%}.usa-stage-name{margin:0;font-weight:600;font-size:.92em;min-height:1.4em}.usa-stage-swatches{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.usa-stage-swatch{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--sw) 40%,#fff),var(--sw) 55%,color-mix(in srgb,var(--sw) 60%,#000));box-shadow:0 0 0 1px var(--mk-line);transition:transform .2s var(--mk-ease),box-shadow .2s}.usa-stage-swatch[aria-checked=\"true\"]{box-shadow:0 0 0 2px var(--mk-paper),0 0 0 4px var(--mk-accent);transform:scale(1.08)}.usa-orb{display:inline-grid;justify-items:center;gap:10px}.usa-orb-button{position:relative;width:var(--size,160px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;transition:transform .25s var(--mk-ease)}.usa-orb-button:active{transform:scale(.96)}.usa-orb-canvas,.usa-orb-svg{position:absolute;inset:-14%;width:128%;height:128%;display:block;pointer-events:none}.usa-orb[data-renderer=\"webgl\"] .usa-orb-svg,.usa-orb:not([data-renderer=\"webgl\"]) .usa-orb-canvas{display:none}.usa-orb-svg{overflow:visible;filter:drop-shadow(0 12px 22px rgb(0 0 0 / .22))}.usa-orb[data-pressed] .usa-orb-button{box-shadow:0 0 0 3px var(--mk-paper),0 0 0 5px var(--mk-accent)}.usa-orb-state{margin:0;font-size:.85em;color:var(--mk-mute);min-height:1.3em}.usa-orb[data-state=\"error\"] .usa-orb-state{color:var(--mk-bad)}.usa-ai{display:grid;gap:10px;padding:16px 18px;border-radius:var(--mk-radius);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:var(--mk-shadow)}.usa-ai-thinking{display:flex;align-items:center;gap:10px;color:var(--mk-mute);font-size:.9em}.usa-ai-dots{display:inline-flex;gap:4px}.usa-ai-dots i{width:6px;height:6px;border-radius:50%;background:currentColor;animation:usa-ai-dot 1.2s ease-in-out infinite}.usa-ai-dots i:nth-child(2){animation-delay:.15s}.usa-ai-dots i:nth-child(3){animation-delay:.3s}@keyframes usa-ai-dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}.usa-ai-think-text{background:linear-gradient(90deg,var(--mk-mute) 30%,var(--mk-ink) 50%,var(--mk-mute) 70%) 0 0 / 300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-ai-shimmer 2s linear infinite}@keyframes usa-ai-shimmer{to{background-position:-150% 0}}.usa-ai-clock{font-variant-numeric:tabular-nums}.usa-ai-body{line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;min-height:1.6em}.usa-ai[data-state=\"idle\"] .usa-ai-body{min-height:0}.usa-ai-new{animation:usa-ai-word .42s var(--mk-ease) both}@keyframes usa-ai-word{from{opacity:0;filter:blur(4px)}to{opacity:1;filter:none}}.usa-ai-code{padding:1px 5px;border-radius:6px;background:var(--mk-soft);font:.9em ui-monospace,'SF Mono',Menlo,monospace}.usa-ai-caret{display:inline-block;width:.5em;height:1.05em;margin-left:2px;vertical-align:-.15em;border-radius:2px;background:var(--mk-accent);animation:usa-ai-blink 1s steps(2,start) infinite}@keyframes usa-ai-blink{to{visibility:hidden}}.usa-ai-error{margin:0;color:var(--mk-bad);font-size:.9em}.usa-ai-bar{display:flex;flex-wrap:wrap;gap:8px}.usa-ai-bar:not(:has(:not([hidden]))){display:none}.usa-queue{display:grid;gap:10px}.usa-queue-head{display:grid;gap:6px}.usa-queue-summary{margin:0;font-size:.88em;color:var(--mk-mute)}.usa-queue-total,.usa-queue-bar{position:relative;display:block;height:6px;border-radius:999px;background:var(--mk-soft);overflow:hidden}.usa-queue-fill{position:absolute;inset:0;background:var(--mk-accent);transform-origin:0 50%;transform:scaleX(0);transition:transform .45s var(--mk-ease)}.usa-queue-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}.usa-queue-row{position:relative;display:grid;grid-template-columns:auto auto 1fr auto auto;grid-template-areas:'h t x b a' 'h t p p p';align-items:center;column-gap:10px;row-gap:6px;padding:10px 12px;border-radius:calc(var(--mk-radius) - 4px);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);transition:box-shadow .2s,transform .25s var(--mk-ease)}.usa-queue[data-dragging] .usa-queue-row:not([data-lifted]){transition:transform .25s var(--mk-ease)}.usa-queue-row[data-lifted]{z-index:2;box-shadow:0 16px 30px -14px color-mix(in srgb,var(--mk-ink) 55%,transparent);transition:box-shadow .2s}.usa-queue-handle{grid-area:h;width:28px;height:36px;border-radius:8px;cursor:grab;touch-action:none;background:radial-gradient(circle,var(--mk-mute) 1.4px,transparent 1.8px) 50% 50% / 8px 8px;opacity:.7}.usa-queue-row[data-lifted] .usa-queue-handle{cursor:grabbing}.usa-queue-thumb{grid-area:t;width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,color-mix(in srgb,var(--mk-accent) 50%,#fff),color-mix(in srgb,var(--mk-accent) 30%,#f2b))}.usa-queue-row[data-state=\"running\"] .usa-queue-thumb{background-size:200% 200%;animation:usa-queue-shine 1.6s linear infinite}@keyframes usa-queue-shine{to{background-position:-200% 0}}.usa-queue-text{grid-area:x;display:grid;min-width:0}.usa-queue-title{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-queue-detail{font-size:.8em;color:var(--mk-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-queue-badge{grid-area:b;padding:2px 8px;border-radius:999px;font-size:.75em;background:var(--mk-soft)}.usa-queue-row[data-state=\"running\"] .usa-queue-badge{background:color-mix(in srgb,var(--mk-accent) 16%,var(--mk-paper));color:color-mix(in srgb,var(--mk-accent) 80%,var(--mk-ink))}.usa-queue-row[data-state=\"done\"] .usa-queue-badge{background:color-mix(in srgb,var(--mk-ok) 16%,var(--mk-paper));color:color-mix(in srgb,var(--mk-ok) 70%,var(--mk-ink))}.usa-queue-row[data-state=\"failed\"] .usa-queue-badge{background:color-mix(in srgb,var(--mk-bad) 14%,var(--mk-paper));color:color-mix(in srgb,var(--mk-bad) 80%,var(--mk-ink))}.usa-queue-row[data-state=\"cancelled\"]{opacity:.7}.usa-queue-bar{grid-area:p}.usa-queue-act{grid-area:a}.usa-queue-x{grid-area:a;justify-self:end;transform:translateX(calc(100% + 6px));padding:6px 10px}.usa-queue-row:has(.usa-queue-x:not([hidden])){grid-template-columns:auto auto 1fr auto auto auto;grid-template-areas:'h t x b a y' 'h t p p p p'}.usa-queue-row:has(.usa-queue-x:not([hidden])) .usa-queue-x{grid-area:y;transform:none}.usa-queue-empty{margin:0;padding:18px;text-align:center;color:var(--mk-mute);border:1px dashed var(--mk-line);border-radius:var(--mk-radius)}.usa-nodes{display:grid;gap:8px}.usa-nodes-view{position:relative;height:var(--usa-nodes-height,360px);overflow:hidden;border-radius:var(--mk-radius);border:var(--mk-bw) var(--mk-bs) var(--mk-line);background-color:var(--mk-soft);background-image:radial-gradient(circle,var(--mk-line) 1px,transparent 1.4px);background-size:var(--grid-step,16px) var(--grid-step,16px);background-position:var(--grid-x,0) var(--grid-y,0);touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.usa-nodes[data-drag=\"pan\"] .usa-nodes-view{cursor:grabbing}.usa-nodes-world{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}.usa-nodes-wires{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}.usa-wire{fill:none;stroke:color-mix(in srgb,var(--mk-ink) 45%,transparent);stroke-width:2.2;pointer-events:stroke;cursor:pointer;transition:stroke .15s}.usa-wire:hover,.usa-wire:focus{stroke:var(--mk-accent);stroke-width:3;outline:none}.usa-wire:focus-visible{stroke:var(--mk-accent);stroke-width:3.5;filter:drop-shadow(0 0 3px var(--mk-accent))}.usa-nodes-ghost{fill:none;stroke:var(--mk-accent);stroke-width:2.2;stroke-dasharray:6 5}.usa-node{position:absolute;left:0;top:0;min-width:150px;border-radius:12px;background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line);box-shadow:0 6px 16px -10px color-mix(in srgb,var(--mk-ink) 50%,transparent);font-size:.85em}.usa-node-title{display:block;width:100%;padding:7px 10px;text-align:start;font-weight:600;border-bottom:var(--mk-bw) var(--mk-bs) var(--mk-line);border-radius:12px 12px 0 0;cursor:grab;touch-action:none}.usa-nodes[data-drag=\"node\"] .usa-node-title{cursor:grabbing}.usa-node-ports{display:flex;justify-content:space-between;gap:12px;padding:6px 0}.usa-node-in,.usa-node-out{display:grid;gap:2px}.usa-port{display:flex;align-items:center;gap:6px;padding:3px 10px;font-size:.92em;color:var(--mk-mute);touch-action:none}.usa-port-out{flex-direction:row-reverse}.usa-port-dot{width:11px;height:11px;border-radius:50%;background:var(--mk-paper);border:2px solid color-mix(in srgb,var(--mk-ink) 45%,transparent);transition:transform .15s,background .15s,border-color .15s}.usa-port-in .usa-port-dot{margin-left:-16px}.usa-port-out .usa-port-dot{margin-right:-16px}.usa-port[data-linked] .usa-port-dot{background:var(--mk-accent);border-color:var(--mk-accent)}.usa-port:hover .usa-port-dot,.usa-port[data-target] .usa-port-dot,.usa-port[data-pending] .usa-port-dot{transform:scale(1.35);border-color:var(--mk-accent)}.usa-nodes[data-connecting] .usa-port-in .usa-port-dot{box-shadow:0 0 0 4px color-mix(in srgb,var(--mk-accent) 22%,transparent)}.usa-nodes-tools{display:flex;align-items:center;gap:10px;font-size:.85em;color:var(--mk-mute)}.usa-trim{display:grid;gap:10px;padding:12px;border-radius:var(--mk-radius);background:var(--mk-paper);border:var(--mk-bw) var(--mk-bs) var(--mk-line)}.usa-trim-bar{display:flex;align-items:center;gap:10px}.usa-trim-play{width:40px;height:40px;border-radius:50%;background:var(--mk-ink);color:var(--mk-paper);display:grid;place-items:center;flex:none}.usa-trim-glyph{width:0;height:0;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent currentColor;margin-left:3px}.usa-trim[data-playing] .usa-trim-glyph{width:12px;height:14px;border:0;margin:0;border-left:4px solid currentColor;border-right:4px solid currentColor}.usa-trim-read{flex:1;margin:0;font-size:.85em}.usa-trim-zoom{width:32px;padding:0}.usa-trim-track{position:relative;height:var(--usa-trim-height,72px);border-radius:10px;background:var(--mk-soft);touch-action:none;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none}.usa-trim-wave{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.usa-trim-wave-out{fill:color-mix(in srgb,var(--mk-ink) 22%,transparent)}.usa-trim-wave-in{fill:var(--mk-accent)}.usa-trim-sel{position:absolute;top:0;bottom:0;border-block:3px solid #f2b631;background:color-mix(in srgb,#f2b631 10%,transparent);cursor:grab}.usa-trim[data-drag=\"both\"] .usa-trim-sel{cursor:grabbing}.usa-trim-handle{position:absolute;top:0;bottom:0;width:16px;margin-left:-8px;border-radius:6px;background:#f2b631;cursor:ew-resize;touch-action:none;z-index:2}.usa-trim-handle::after{content:'';position:absolute;left:50%;top:50%;width:3px;height:24px;margin:-12px 0 0 -1.5px;border-radius:2px;background:rgb(0 0 0 / .35)}.usa-trim-handle[data-edge=\"start\"]{border-radius:6px 2px 2px 6px}.usa-trim-handle[data-edge=\"end\"]{border-radius:2px 6px 6px 2px}.usa-trim-head{position:absolute;top:-2px;bottom:-2px;width:14px;margin-left:-7px;z-index:3;cursor:ew-resize;touch-action:none}.usa-trim-head::before{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--mk-ink);border-radius:1px}.usa-ctx{position:relative}.usa-ctx-bar{position:absolute;left:0;top:0;z-index:10;display:flex;gap:2px;padding:4px;border-radius:12px;background:var(--usa-ctx-bg,color-mix(in srgb,var(--mk-ink) 92%,transparent));color:var(--usa-ctx-ink,var(--mk-paper));box-shadow:0 12px 28px -12px rgb(0 0 0 / .45);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);white-space:nowrap}.usa-ctx-bar[data-in]{animation:usa-ctx-in .26s var(--mk-ease) both}@keyframes usa-ctx-in{from{opacity:0;scale:.86;translate:0 6px}to{opacity:1;scale:1;translate:0 0}}.usa-ctx-bar[data-below][data-in]{animation-name:usa-ctx-in-below}@keyframes usa-ctx-in-below{from{opacity:0;scale:.86;translate:0 -6px}to{opacity:1;scale:1;translate:0 0}}.usa-ctx-btn{background:none;border:0;color:inherit;border-radius:8px;min-height:30px;padding:5px 10px}.usa-ctx-btn:hover,.usa-ctx-btn:focus-visible{background:rgb(255 255 255 / .14)}.usa-ctx-arrow{position:absolute;left:var(--arrow,50%);bottom:-5px;width:10px;height:10px;margin-left:-5px;background:inherit;transform:rotate(45deg);border-radius:0 0 2px 0;pointer-events:none}.usa-ctx-bar[data-below] .usa-ctx-arrow{bottom:auto;top:-5px;border-radius:2px 0 0 0}.usa-ctx-content ::selection{background:color-mix(in srgb,var(--mk-accent) 30%,transparent)}.usa-deck{display:inline-grid;gap:10px;width:var(--usa-deck-width,300px)}.usa-deck-plinth{position:relative;aspect-ratio:1.18;border-radius:var(--mk-radius);background:linear-gradient(160deg,color-mix(in srgb,var(--usa-deck-body,#c9a27a) 85%,#fff),var(--usa-deck-body,#c9a27a) 55%,color-mix(in srgb,var(--usa-deck-body,#c9a27a) 70%,#000));box-shadow:var(--mk-shadow),inset 0 1px 0 rgb(255 255 255 / .35)}.usa-deck-platter{position:absolute;left:6%;top:7%;width:72%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#6f7378 0 64%,#3b3e42 65% 69%,#8a8e93 70%);box-shadow:0 6px 14px -6px rgb(0 0 0 / .5);touch-action:none;cursor:grab}.usa-deck[data-drag=\"record\"] .usa-deck-platter{cursor:grabbing}.usa-deck-record{position:absolute;inset:3%;border-radius:50%;background:radial-gradient(circle,#111 0 30%,#1b1b1d 31% 100%);will-change:transform}.usa-deck-grooves{position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle,rgb(255 255 255 / .05) 0 1px,transparent 1px 3px);-webkit-mask:radial-gradient(circle,transparent 0 33%,#000 34% 97%,transparent 98%);mask:radial-gradient(circle,transparent 0 33%,#000 34% 97%,transparent 98%)}.usa-deck-shine{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 10%,rgb(255 255 255 / .12) 14%,transparent 20% 60%,rgb(255 255 255 / .1) 64%,transparent 70%)}.usa-deck-label{position:absolute;inset:33%;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--usa-deck-label,var(--mk-accent));color:#fff;font:700 .62em/1.1 system-ui,sans-serif;text-align:center;padding:6%}.usa-deck-label::after{content:'';position:absolute;left:50%;top:50%;width:8%;aspect-ratio:1;margin:-4%;border-radius:50%;background:#d8d8d8;box-shadow:inset 0 1px 2px rgb(0 0 0 / .5)}.usa-deck-cover{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.usa-deck-label-text{overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}.usa-deck-pivot{position:absolute;right:9%;top:9%;width:13%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f2f2f2,#9da1a6 60%,#5f6368);box-shadow:0 3px 6px rgb(0 0 0 / .35)}.usa-deck-arm{position:absolute;right:calc(9% + 6.5% - 9px);top:calc(9% + 6.5% * 1.18 - 9px);width:18px;height:62%;transform-origin:9px 9px;touch-action:none;cursor:grab;z-index:2;border-radius:9px}.usa-deck[data-drag=\"arm\"] .usa-deck-arm{cursor:grabbing}.usa-deck-arm-rod{position:absolute;left:7px;top:4px;width:4px;height:calc(100% - 10px);border-radius:2px;background:linear-gradient(90deg,#c5c8cc,#f4f4f4,#8d9196);box-shadow:2px 3px 4px rgb(0 0 0 / .3)}.usa-deck-arm-head{position:absolute;left:1px;bottom:0;width:16px;height:26px;border-radius:3px 3px 5px 5px;background:linear-gradient(#2b2d31,#45484e);transform:rotate(-18deg);box-shadow:2px 3px 5px rgb(0 0 0 / .35)}.usa-deck-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.usa-deck-power[aria-pressed=\"true\"]{background:var(--mk-ink);color:var(--mk-paper)}.usa-deck-speeds{display:inline-flex;gap:4px}.usa-deck-speed{min-width:40px;padding:6px 8px}.usa-deck-speed[aria-checked=\"true\"]{background:var(--mk-accent);color:#fff;border-color:transparent}.usa-deck-info{flex:1 1 100%;margin:0;display:flex;flex-wrap:wrap;gap:4px 10px;font-size:.85em}.usa-deck-title{font-weight:600}.usa-deck-artist{color:var(--mk-mute)}.usa-deck-time{margin-left:auto}@media (prefers-reduced-motion:reduce){.usa-sp *,.usa-sp *::before,.usa-sp *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important}.usa-ai-think-text{color:var(--mk-mute);background:none}}@media (forced-colors:active){.usa-cluster-chip,.usa-stage-swatch,.usa-queue-row,.usa-node,.usa-trim-handle,.usa-deck-btn,.usa-ctx-bar,.usa-ai{border:1px solid CanvasText}.usa-cluster-chip[aria-pressed=\"true\"],.usa-stage-swatch[aria-checked=\"true\"],.usa-deck-speed[aria-checked=\"true\"]{forced-color-adjust:none;background:Highlight;color:HighlightText}.usa-wire,.usa-nodes-ghost{stroke:CanvasText}.usa-trim-wave-in{fill:Highlight}}";

exports.ARM_END = ARM_END;
exports.ARM_REST = ARM_REST;
exports.ARM_START = ARM_START;
exports.JOB_STATES = JOB_STATES;
exports.MATERIALS = MATERIALS;
exports.ORB_STATES = ORB_STATES;
exports.armAngle = armAngle;
exports.armProgress = armProgress;
exports.clipPeaks = clipPeaks;
exports.clipTime = clipTime;
exports.clipWindow = clipWindow;
exports.clusterAtRest = clusterAtRest;
exports.clusterSeed = clusterSeed;
exports.clusterStep = clusterStep;
exports.coast = coast;
exports.css = css;
exports.dropIndex = dropIndex;
exports.dropStretch = dropStretch;
exports.edgeKey = edgeKey;
exports.fillText = fillText;
exports.filmStops = filmStops;
exports.fresnel = fresnel;
exports.grabWeights = grabWeights;
exports.hexRgb = hexRgb;
exports.inlineParts = inlineParts;
exports.isTap = isTap;
exports.lensSample = lensSample;
exports.levelFollow = levelFollow;
exports.makesCycle = makesCycle;
exports.materialOf = materialOf;
exports.mixMaterial = mixMaterial;
exports.mixRgb = mixRgb;
exports.moveItem = moveItem;
exports.orbMotion = orbMotion;
exports.orbNoise = orbNoise;
exports.outlinePoints = outlinePoints;
exports.parseGraph = parseGraph;
exports.pinchDelta = pinchDelta;
exports.platterSpeed = platterSpeed;
exports.platterStep = platterStep;
exports.queueSummary = queueSummary;
exports.ringStep = ringStep;
exports.safeMediaUrl = safeMediaUrl;
exports.scratchRate = scratchRate;
exports.settledText = settledText;
exports.smoothPath = smoothPath;
exports.snapGrid = snapGrid;
exports.streamWords = streamWords;
exports.thinFilm = thinFilm;
exports.toolbarSpot = toolbarSpot;
exports.trimRange = trimRange;
exports.viewOverflow = viewOverflow;
exports.viewToContent = viewToContent;
exports.wire = wire;
exports.zoomAbout = zoomAbout;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/chunks/spatial-kit-27-D4P2fgmZ.cjs.map