'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');

const TAU = Math.PI * 2;
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const pop = (h) => Math.sin(Math.min(1, h) * Math.PI) * h;
const W = (c, color, w = 1.6) => {
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = w;
};
const ln = (c, x1, y1, x2, y2) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
};
const ring = (c, x, y, r, a0 = 0, a1 = TAU) => {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), a0, a1);
    c.stroke();
};
const dot = (c, x, y, r) => {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    c.fill();
};
const P = (c, d, fill = false) => {
    if (typeof Path2D === 'undefined')
        return;
    const p = new Path2D(d);
    if (fill)
        c.fill(p);
    else
        c.stroke(p);
};
const at = (c, x, y, rot, sc, fn) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(sc, sc);
    c.translate(-x, -y);
    fn();
    c.restore();
};
const poly = (c, pts, close = true) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close)
        c.closePath();
    c.stroke();
};
const curve = (c, n, f, close = false) => {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
        const [x, y] = f(i / n);
        if (i)
            c.lineTo(x, y);
        else
            c.moveTo(x, y);
    }
    if (close)
        c.closePath();
    c.stroke();
};
const rot3 = (x, y, z, ax, ay) => {
    const x1 = x * Math.cos(ay) + z * Math.sin(ay);
    const z1 = -x * Math.sin(ay) + z * Math.cos(ay);
    return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)];
};
const M = {
    /* ---------------- light set ---------------- */
    'arc-pair': { set: 'light', kind: 'loop', label: 'Arc Pair', draw: (c, s) => {
            const a = s.t * 2.2 + s.hit * 3;
            W(c, s.ink);
            ring(c, 12, 12, 8, a, a + 2.2);
            W(c, s.accent);
            ring(c, 12, 12, 5, -a * 1.4, -a * 1.4 + 2.6);
        } },
    radio: { set: 'light', kind: 'toggle', label: 'Radio', draw: (c, s) => {
            W(c, s.ink);
            ring(c, 12, 12, 7);
            c.fillStyle = s.accent;
            dot(c, 12, 12, 4 * ease(s.on) + pop(s.hit) * 1.2);
        } },
    'wire-globe': { set: 'light', kind: 'loop', label: 'Wire Globe', draw: (c, s) => {
            W(c, s.ink, 1.2);
            ring(c, 12, 12, 8);
            for (let k = 0; k < 4; k++) {
                const ph = (s.t * 0.8 + k / 4 + s.hit) % 1;
                const rx = Math.abs(Math.cos(ph * Math.PI)) * 8;
                c.beginPath();
                c.ellipse(12, 12, rx, 8, 0, 0, TAU);
                c.stroke();
            }
            for (const y of [-4, 0, 4]) {
                const r = Math.sqrt(64 - y * y);
                ln(c, 12 - r, 12 + y, 12 + r, 12 + y);
            }
        } },
    shuffle: { set: 'light', kind: 'toggle', label: 'Shuffle', draw: (c, s) => {
            const k = ease(s.on);
            W(c, k > 0.5 ? s.accent : s.ink);
            c.beginPath();
            c.moveTo(4, 8);
            c.bezierCurveTo(10, 8, 12, 16, 19, 16);
            c.stroke();
            c.beginPath();
            c.moveTo(4, 16);
            c.bezierCurveTo(10, 16 - 8 * k, 12, 8 + 8 * (1 - k) * 0, 19, 8);
            c.stroke();
            P(c, 'M17 6l2.2 2-2.2 2M17 14l2.2 2-2.2 2');
        } },
    orbits: { set: 'light', kind: 'loop', label: 'Orbits', draw: (c, s) => {
            W(c, s.ink, 1.1);
            for (const [r, sp] of [[4, 2.6], [7, 1.6], [10, 1]]) {
                ring(c, 12, 12, r);
                c.fillStyle = r === 7 ? s.accent : s.ink;
                const a = s.t * sp * (1 + s.hit * 2);
                dot(c, 12 + Math.cos(a) * r, 12 + Math.sin(a) * r, 1.4);
            }
        } },
    'bar-pulse': { set: 'light', kind: 'loop', label: 'Bar Pulse', draw: (c, s) => {
            c.lineCap = 'round';
            for (let i = 0; i < 5; i++) {
                const h = 3 + 6 * Math.abs(Math.sin(s.t * 3 + i * 0.7)) * (1 + s.hit * 0.6);
                W(c, i === 2 ? s.accent : s.ink, 2);
                ln(c, 6 + i * 3, 12 - h, 6 + i * 3, 12 + h);
            }
        } },
    upload: { set: 'light', kind: 'press', label: 'Upload', draw: (c, s) => {
            const y = -pop(s.hit) * 4;
            W(c, s.ink);
            P(c, 'M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3');
            W(c, s.hit > 0 ? s.accent : s.ink);
            c.save();
            c.translate(0, y);
            P(c, 'M12 15V5M8 9l4-4 4 4');
            c.restore();
        } },
    'dot-wave': { set: 'light', kind: 'loop', label: 'Dot Wave', draw: (c, s) => {
            for (let i = 0; i < 7; i++) {
                const y = 12 + Math.sin(s.t * 3.2 - i * 0.8) * (4 + s.hit * 3);
                c.fillStyle = i === 3 ? s.accent : s.ink;
                dot(c, 3 + i * 3, y, 1.3);
            }
        } },
    delete: { set: 'light', kind: 'press', label: 'Delete', draw: (c, s) => {
            const lid = pop(s.hit);
            W(c, s.ink);
            P(c, 'M7 8l1 12h8l1-12M10 11v6M14 11v6');
            W(c, s.hit > 0 ? s.accent : s.ink);
            at(c, 6, 7, -lid * 0.5, 1, () => { ln(c, 5, 7, 19, 7); P(c, 'M10 7V5h4v2'); });
        } },
    share: { set: 'light', kind: 'press', label: 'Share', draw: (c, s) => {
            const k = pop(s.hit) * 2;
            W(c, s.ink);
            ln(c, 7, 12, 17 + k, 6 - k);
            ln(c, 7, 12, 17 + k, 18 + k);
            c.fillStyle = s.accent;
            dot(c, 7, 12, 2.3);
            c.fillStyle = s.ink;
            dot(c, 17 + k, 6 - k, 2.3);
            dot(c, 17 + k, 18 + k, 2.3);
        } },
    spirograph: { set: 'light', kind: 'loop', label: 'Spirograph', draw: (c, s) => {
            const R = 7;
            const r = 2.6;
            const d = 3.4;
            const span = 6 + 20 * ((s.t * 0.25) % 1);
            W(c, s.ink, 1);
            curve(c, 240, (u) => { const a = u * span; return [12 + (R - r) * Math.cos(a) + d * Math.cos(((R - r) / r) * a), 12 + (R - r) * Math.sin(a) - d * Math.sin(((R - r) / r) * a)]; });
            c.fillStyle = s.accent;
            const a = span;
            dot(c, 12 + (R - r) * Math.cos(a) + d * Math.cos(((R - r) / r) * a), 12 + (R - r) * Math.sin(a) - d * Math.sin(((R - r) / r) * a), 1.5);
        } },
    expand: { set: 'light', kind: 'toggle', label: 'Expand', draw: (c, s) => {
            const k = ease(s.on) * 3;
            W(c, s.ink);
            P(c, `M${8 - k} ${4 + 0}H${4 - 0}V${8 - k}`.replace('H4V', `H${4 + k * 0}V`));
            poly(c, [[4 + k, 8 + k], [4 + k, 4 + k], [8 + k, 4 + k]], false);
            poly(c, [[16 - k, 4 + k], [20 - k, 4 + k], [20 - k, 8 + k]], false);
            poly(c, [[4 + k, 16 - k], [4 + k, 20 - k], [8 + k, 20 - k]], false);
            W(c, s.accent);
            poly(c, [[16 - k, 20 - k], [20 - k, 20 - k], [20 - k, 16 - k]], false);
        } },
    mic: { set: 'light', kind: 'toggle', label: 'Mic', draw: (c, s) => {
            W(c, s.ink);
            P(c, 'M9 7a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v3');
            if (s.on > 0.02) {
                W(c, s.accent, 1.2);
                c.globalAlpha = s.on;
                for (let i = 0; i < 2; i++) {
                    const r = 8 + i * 2.5 + Math.sin(s.t * 6 + i) * 0.6;
                    ring(c, 12, 10, r, -0.6, 0.6);
                    ring(c, 12, 10, r, Math.PI - 0.6, Math.PI + 0.6);
                }
                c.globalAlpha = 1;
            }
        } },
    repost: { set: 'light', kind: 'toggle', label: 'Repost', draw: (c, s) => {
            W(c, s.on > 0.5 ? s.accent : s.ink);
            at(c, 12, 12, ease(s.on) * Math.PI, 1, () => P(c, 'M7 10V8h10l-3-3M17 14v2H7l3 3'));
        } },
    mail: { set: 'light', kind: 'press', label: 'Mail', draw: (c, s) => {
            const f = pop(s.hit);
            W(c, s.ink);
            P(c, 'M4 8h16v10H4z');
            W(c, s.hit > 0 ? s.accent : s.ink);
            P(c, `M4 8l8 ${6 - f * 10}l8 ${ -6 + f * 10}`);
        } },
    helix: { set: 'light', kind: 'loop', label: 'Helix', draw: (c, s) => {
            for (let i = 0; i < 9; i++) {
                const y = 4 + i * 2;
                const a = s.t * 2.4 + i * 0.7;
                const x = Math.sin(a) * 6;
                W(c, s.ink, 1);
                ln(c, 12 - x, y, 12 + x, y);
                c.fillStyle = s.ink;
                dot(c, 12 - x, y, 1.1);
                c.fillStyle = s.accent;
                dot(c, 12 + x, y, 1.1);
            }
        } },
    sort: { set: 'light', kind: 'toggle', label: 'Sort', draw: (c, s) => {
            const k = ease(s.on);
            c.lineCap = 'round';
            const L = [14, 10, 6].map((w, i) => (1 - k) * w + k * [6, 10, 14][i]);
            L.forEach((w, i) => { W(c, i === 0 ? s.accent : s.ink, 1.8); ln(c, 5, 7 + i * 5, 5 + w, 7 + i * 5); });
        } },
    torus: { set: 'light', kind: 'loop', label: 'Torus', draw: (c, s) => {
            W(c, s.ink, 0.8);
            for (let i = 0; i < 12; i++) {
                const u = (i / 12) * TAU + s.t * 0.8;
                c.beginPath();
                for (let j = 0; j <= 20; j++) {
                    const v = (j / 20) * TAU;
                    const [x, y] = rot3((7 + 2.6 * Math.cos(v)) * Math.cos(u), 2.6 * Math.sin(v), (7 + 2.6 * Math.cos(v)) * Math.sin(u), 1.1, 0);
                    if (j)
                        c.lineTo(12 + x * 0.95, 12 + y * 0.95);
                    else
                        c.moveTo(12 + x * 0.95, 12 + y * 0.95);
                }
                c.strokeStyle = i === 0 ? s.accent : s.ink;
                c.stroke();
            }
        } },
    ripple: { set: 'light', kind: 'loop', label: 'Ripple', draw: (c, s) => {
            for (let i = 0; i < 3; i++) {
                const p = (s.t * 0.6 + i / 3) % 1;
                W(c, i === 0 ? s.accent : s.ink, 1.3);
                c.globalAlpha = 1 - p;
                ring(c, 12, 12, 2 + p * 8);
            }
            c.globalAlpha = 1;
            c.fillStyle = s.ink;
            dot(c, 12, 12, 1.6 + pop(s.hit));
        } },
    comment: { set: 'light', kind: 'press', label: 'Comment', draw: (c, s) => {
            W(c, s.ink);
            at(c, 12, 18, -pop(s.hit) * 0.15, 1 + pop(s.hit) * 0.1, () => P(c, 'M5 6h14v9H10l-4 3v-3H5z'));
            c.fillStyle = s.accent;
            for (let i = 0; i < 3; i++)
                dot(c, 9 + i * 3, 10.5 - Math.max(0, Math.sin(s.t * 8 - i)) * s.hit * 2, 0.9);
        } },
    lissajous: { set: 'light', kind: 'loop', label: 'Lissajous', draw: (c, s) => {
            const ph = s.t * 0.7;
            W(c, s.ink, 1);
            curve(c, 160, (u) => [12 + 8 * Math.sin(3 * u * TAU + ph), 12 + 8 * Math.sin(2 * u * TAU)]);
            const u = (s.t * 0.3) % 1;
            c.fillStyle = s.accent;
            dot(c, 12 + 8 * Math.sin(3 * u * TAU + ph), 12 + 8 * Math.sin(2 * u * TAU), 1.5);
        } },
    skip: { set: 'light', kind: 'press', label: 'Skip', draw: (c, s) => {
            const x = pop(s.hit) * 3;
            W(c, s.ink);
            c.save();
            c.translate(x, 0);
            P(c, 'M5 6l7 6-7 6zM12 6l7 6-7 6z');
            c.restore();
            W(c, s.accent);
            ln(c, 20 + x * 0.3, 6, 20 + x * 0.3, 18);
        } },
    'wave-lines': { set: 'light', kind: 'loop', label: 'Wave Lines', draw: (c, s) => {
            for (let k = 0; k < 4; k++) {
                W(c, k === 1 ? s.accent : s.ink, 1.1);
                curve(c, 40, (u) => [3 + u * 18, 7 + k * 3.4 + Math.sin(u * TAU + s.t * 2.5 + k * 0.6) * (1.6 + s.hit * 1.5)]);
            }
        } },
    battery: { set: 'light', kind: 'toggle', label: 'Battery', draw: (c, s) => {
            W(c, s.ink);
            P(c, 'M4 8h14v8H4zM20 11v2');
            const f = 0.2 + 0.8 * ((s.on > 0.5 ? (s.t * 0.4) % 1 : 0.15));
            c.fillStyle = s.on > 0.5 ? s.accent : s.ink;
            c.fillRect(5.5, 9.5, 11 * f, 5);
        } },
    adjust: { set: 'light', kind: 'toggle', label: 'Adjust', draw: (c, s) => {
            const k = ease(s.on);
            W(c, s.ink, 1.4);
            [[7, 0.3, 0.7], [12, 0.7, 0.25], [17, 0.45, 0.8]].forEach(([x, a, b], i) => { ln(c, x, 5, x, 19); const y = 5 + 14 * (a + (b - a) * k); c.fillStyle = i === 1 ? s.accent : s.ink; dot(c, x, y, 2); });
        } },
    edit: { set: 'light', kind: 'press', label: 'Edit', draw: (c, s) => {
            const k = Math.min(1, (1 - s.hit) * 1.2);
            W(c, s.ink);
            at(c, 12, 12, Math.sin(s.hit * 12) * 0.08 * s.hit, 1, () => P(c, 'M15 5l4 4-9 9H6v-4z'));
            W(c, s.accent);
            if (s.hit > 0)
                ln(c, 5, 20, 5 + 14 * k, 20);
        } },
    prism: { set: 'light', kind: 'loop', label: 'Prism', draw: (c, s) => {
            W(c, s.ink, 1.2);
            poly(c, [[12, 5], [18, 17], [6, 17]]);
            ln(c, 2, 13, 9, 11.5);
            ['#ff6b6b', '#ffb84d', '#7bd88f', '#6aa8ff'].forEach((col, i) => { const a = 0.12 + i * 0.09 + Math.sin(s.t * 1.5) * 0.04; c.strokeStyle = i === 0 ? s.accent : col; ln(c, 15, 11.5, 22, 11.5 + Math.tan(a) * 7 + i); });
        } },
    undo: { set: 'light', kind: 'press', label: 'Undo', draw: (c, s) => {
            W(c, s.hit > 0 ? s.accent : s.ink);
            at(c, 12, 12, -pop(s.hit) * 0.9, 1, () => P(c, 'M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2'));
        } },
    timer: { set: 'light', kind: 'press', label: 'Timer', draw: (c, s) => {
            W(c, s.ink);
            ring(c, 12, 13, 7);
            ln(c, 10, 4, 14, 4);
            const a = -Math.PI / 2 + (s.hit > 0 ? (1 - s.hit) * TAU : 0);
            W(c, s.accent);
            ln(c, 12, 13, 12 + Math.cos(a) * 5, 13 + Math.sin(a) * 5);
            if (s.hit > 0)
                ring(c, 12, 13, 9, -Math.PI / 2, a);
        } },
    phyllotaxis: { set: 'light', kind: 'loop', label: 'Phyllotaxis', draw: (c, s) => {
            const n = 40 + Math.floor(40 * (0.5 + 0.5 * Math.sin(s.t * 0.9)));
            const g = 2.39996;
            for (let i = 0; i < n; i++) {
                const r = Math.sqrt(i / 80) * 9;
                const a = i * g + s.t * 0.4;
                c.fillStyle = i % 13 === 0 ? s.accent : s.ink;
                dot(c, 12 + Math.cos(a) * r, 12 + Math.sin(a) * r, 0.7);
            }
        } },
    'dot-chase': { set: 'light', kind: 'loop', label: 'Dot Chase', draw: (c, s) => {
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * TAU;
                const lead = (s.t * 1.6 * (1 + s.hit)) % 1;
                const d = ((i / 8 - lead + 1) % 1);
                c.fillStyle = d < 0.13 ? s.accent : s.ink;
                c.globalAlpha = 0.25 + 0.75 * (1 - d);
                dot(c, 12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, 1.3 + (1 - d) * 0.7);
            }
            c.globalAlpha = 1;
        } },
    shutter: { set: 'light', kind: 'press', label: 'Shutter', draw: (c, s) => {
            const k = 1 - pop(s.hit);
            W(c, s.ink, 1.2);
            ring(c, 12, 12, 8);
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * TAU + (1 - k) * 0.6;
                const r0 = 2 + k * 2.5;
                ln(c, 12 + Math.cos(a) * r0, 12 + Math.sin(a) * r0, 12 + Math.cos(a + 1.1) * 8, 12 + Math.sin(a + 1.1) * 8);
            }
            if (s.hit > 0.6) {
                c.fillStyle = s.accent;
                c.globalAlpha = (s.hit - 0.6) * 2;
                dot(c, 12, 12, 8);
                c.globalAlpha = 1;
            }
        } },
    'poly-morph': { set: 'light', kind: 'loop', label: 'Poly Morph', draw: (c, s) => {
            const f = (s.t * 0.5) % 1;
            const n0 = 3 + (Math.floor(s.t * 0.5) % 4);
            const k = ease(Math.min(1, f * 1.6));
            const pts = [];
            for (let i = 0; i < 60; i++) {
                const a = (i / 60) * TAU - Math.PI / 2;
                const rp = (n) => Math.cos(Math.PI / n) / Math.cos(((a + Math.PI / 2) % (TAU / n)) - Math.PI / n);
                const r = 8 * ((1 - k) * rp(n0) + k * rp(n0 + 1));
                pts.push([12 + Math.cos(a) * r, 12 + Math.sin(a) * r]);
            }
            W(c, s.ink, 1.3);
            poly(c, pts);
            c.fillStyle = s.accent;
            dot(c, pts[0][0], pts[0][1], 1.4);
        } },
    next: { set: 'light', kind: 'press', label: 'Next', draw: (c, s) => {
            const x = pop(s.hit) * 4;
            W(c, s.ink);
            ln(c, 5, 12, 18 + x * 0.5, 12);
            W(c, s.accent);
            c.save();
            c.translate(x, 0);
            P(c, 'M13 7l5 5-5 5');
            c.restore();
        } },
    moire: { set: 'light', kind: 'loop', label: 'Moiré', draw: (c, s) => {
            W(c, s.ink, 0.6);
            for (let r = 1.5; r < 10; r += 1.5)
                ring(c, 10, 12, r);
            W(c, s.accent, 0.6);
            const dx = 14 + Math.sin(s.t * 1.2) * 3;
            for (let r = 1.5; r < 10; r += 1.5)
                ring(c, dx, 12, r);
        } },
    'hex-trace': { set: 'light', kind: 'loop', label: 'Hex Trace', draw: (c, s) => {
            const pts = [];
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * TAU - Math.PI / 2;
                pts.push([12 + Math.cos(a) * 8, 12 + Math.sin(a) * 8]);
            }
            W(c, s.ink, 1);
            c.globalAlpha = 0.3;
            poly(c, pts);
            c.globalAlpha = 1;
            const f = (s.t * 0.5) % 1 * 6;
            const i = Math.floor(f);
            const u = f - i;
            const [x0, y0] = pts[i];
            const [x1, y1] = pts[(i + 1) % 6];
            const tail = Math.max(0, i - 1);
            W(c, s.ink, 1.5);
            poly(c, [...pts.slice(tail, i + 1), [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]], false);
            c.fillStyle = s.accent;
            dot(c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1.6);
        } },
    /* ---------------- dark set ---------------- */
    'orbit-pair': { set: 'dark', kind: 'loop', label: 'Orbit Pair', draw: (c, s) => {
            const a = s.t * 2 * (1 + s.hit);
            W(c, s.dim, 1);
            ring(c, 12, 12, 7);
            c.fillStyle = s.ink;
            dot(c, 12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, 1.8);
            c.fillStyle = s.accent;
            dot(c, 12 - Math.cos(a) * 7, 12 - Math.sin(a) * 7, 1.8);
        } },
    switch: { set: 'dark', kind: 'toggle', label: 'Switch', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.4;
            c.strokeStyle = k > 0.5 ? s.accent : s.dim;
            c.beginPath();
            c.roundRect?.(3, 7, 18, 10, 5);
            c.stroke();
            c.fillStyle = k > 0.5 ? s.accent : s.ink;
            dot(c, 8 + 8 * k, 12, 3.4 - pop(s.hit) * 0.6);
        } },
    like: { set: 'dark', kind: 'toggle', label: 'Like', n: 129, draw: (c, s) => {
            const sc = 1 + pop(s.hit) * 0.3;
            c.lineWidth = 1.4;
            c.strokeStyle = s.on > 0.5 ? s.accent : s.ink;
            c.fillStyle = s.accent;
            at(c, 8, 12, 0, sc, () => { if (typeof Path2D !== 'undefined') {
                const p = new Path2D('M8 16.5s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z');
                c.globalAlpha = s.on;
                c.fill(p);
                c.globalAlpha = 1;
                c.stroke(p);
            } });
            c.fillStyle = s.ink;
            c.font = '600 5px Inter, system-ui, sans-serif';
            c.textBaseline = 'middle';
            c.fillText(String(s.n + (s.on > 0.5 ? 1 : 0)), 14.5, 12.4);
        } },
    'play-pause': { set: 'dark', kind: 'toggle', label: 'Play / Pause', draw: (c, s) => {
            const k = ease(s.on);
            c.fillStyle = s.on > 0.5 ? s.accent : s.ink;
            c.beginPath();
            c.moveTo(8, 6);
            c.lineTo(8 + 3 * k, 6);
            c.lineTo(8 + 3 * k + (1 - k) * 0, 18);
            c.lineTo(8, 18);
            c.closePath();
            c.fill();
            c.beginPath();
            c.moveTo(8 + (1 - k) * 0 + 5 * k, 6 + 6 * (1 - k));
            c.lineTo(18 - 2 * k, 12 - 6 * k);
            c.lineTo(18 - 2 * k, 12 + 6 * k);
            c.lineTo(8 + 5 * k, 18 - 6 * (1 - k));
            c.closePath();
            c.fill();
        } },
    checkbox: { set: 'dark', kind: 'toggle', label: 'Checkbox', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.5;
            c.strokeStyle = k > 0.5 ? s.accent : s.dim;
            c.beginPath();
            c.roundRect?.(5, 5, 14, 14, 3.5);
            c.stroke();
            if (k > 0) {
                c.strokeStyle = s.accent;
                c.lineWidth = 1.8;
                c.setLineDash([16]);
                c.lineDashOffset = 16 * (1 - k);
                P(c, 'M8 12.3l2.8 2.8L16 9.5');
                c.setLineDash([]);
            }
        } },
    'dash-ring': { set: 'dark', kind: 'loop', label: 'Dash Ring', draw: (c, s) => {
            c.lineWidth = 1.6;
            c.lineCap = 'round';
            c.strokeStyle = s.ink;
            c.setLineDash([2, 3]);
            c.lineDashOffset = -s.t * 10;
            ring(c, 12, 12, 8);
            c.setLineDash([]);
            c.strokeStyle = s.accent;
            const a = s.t * 3;
            ring(c, 12, 12, 8, a, a + 0.9);
        } },
    send: { set: 'dark', kind: 'press', label: 'Send', draw: (c, s) => {
            const f = s.hit > 0 ? 1 - s.hit : 0;
            const x = f < 0.5 ? f * 16 : (f - 1) * 16;
            c.lineWidth = 1.5;
            c.strokeStyle = s.hit > 0 ? s.accent : s.ink;
            c.save();
            c.translate(x, -x);
            P(c, 'M4 12l16-7-6 16-3-6zM11 15l9-10');
            c.restore();
        } },
    segmented: { set: 'dark', kind: 'toggle', label: 'Segmented', states: 3, draw: (c, s) => {
            c.lineWidth = 1.2;
            c.strokeStyle = s.dim;
            c.beginPath();
            c.roundRect?.(2, 8, 20, 8, 4);
            c.stroke();
            const i = s.n % 3;
            const x = 2.6 + ((i + (s.on - Math.round(s.on)) * 0) * 6.3);
            c.fillStyle = s.accent;
            c.beginPath();
            c.roundRect?.(x, 8.6, 6.3, 6.8, 3.4);
            c.fill();
        } },
    bookmark: { set: 'dark', kind: 'toggle', label: 'Bookmark', draw: (c, s) => {
            c.lineWidth = 1.5;
            c.strokeStyle = s.on > 0.5 ? s.accent : s.ink;
            c.fillStyle = s.accent;
            at(c, 12, 4, 0, 1, () => { if (typeof Path2D !== 'undefined') {
                const p = new Path2D(`M7 4h10v${16 - pop(s.hit) * 2}l-5-${3.5 + pop(s.hit)}-5 ${3.5 + pop(s.hit)}z`);
                c.globalAlpha = ease(s.on);
                c.fill(p);
                c.globalAlpha = 1;
                c.stroke(p);
            } });
        } },
    search: { set: 'dark', kind: 'press', label: 'Search', draw: (c, s) => {
            const a = s.hit > 0 ? (1 - s.hit) * TAU : 0;
            const cx = 11 + Math.cos(a) * 2 * (s.hit > 0 ? 1 : 0) - 2 * (s.hit > 0 ? 1 : 0) + 0;
            const cy = 11 + Math.sin(a) * 2 * (s.hit > 0 ? 1 : 0);
            c.lineWidth = 1.6;
            c.strokeStyle = s.ink;
            ring(c, cx, cy, 5);
            c.strokeStyle = s.accent;
            ln(c, cx + 3.6, cy + 3.6, cx + 7.5, cy + 7.5);
        } },
    submit: { set: 'dark', kind: 'press', label: 'Submit', draw: (c, s) => {
            const k = s.hit;
            c.lineWidth = 1.4;
            c.strokeStyle = k > 0 ? s.accent : s.dim;
            c.beginPath();
            c.roundRect?.(12 - 9 * (1 - k * 0.5), 8, 18 * (1 - k * 0.5), 8, 4);
            c.stroke();
            if (k > 0) {
                c.strokeStyle = s.accent;
                const a = s.t * 8;
                ring(c, 12, 12, 2.4, a, a + 4);
            }
            else {
                c.fillStyle = s.ink;
                c.font = '600 4.4px Inter, system-ui, sans-serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('Submit', 12, 12.3);
                c.textAlign = 'start';
            }
        } },
    menu: { set: 'dark', kind: 'toggle', label: 'Menu', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.6;
            c.lineCap = 'round';
            c.strokeStyle = k > 0.5 ? s.accent : s.ink;
            at(c, 12, 12, (Math.PI / 4) * k, 1, () => ln(c, 6, 8 + 4 * k, 18, 8 + 4 * k));
            c.globalAlpha = 1 - k;
            ln(c, 6, 12, 18, 12);
            c.globalAlpha = 1;
            at(c, 12, 12, (-Math.PI / 4) * k, 1, () => ln(c, 6, 16 - 4 * k, 18, 16 - 4 * k));
        } },
    copy: { set: 'dark', kind: 'press', label: 'Copy', draw: (c, s) => {
            const d = pop(s.hit) * 2;
            c.lineWidth = 1.4;
            c.strokeStyle = s.dim;
            c.beginPath();
            c.roundRect?.(5, 5, 10, 11, 2);
            c.stroke();
            c.strokeStyle = s.hit > 0 ? s.accent : s.ink;
            c.beginPath();
            c.roundRect?.(9 + d, 9 + d, 10, 11, 2);
            c.stroke();
            if (s.hit > 0.2) {
                c.strokeStyle = s.accent;
                P(c, `M${11.5 + d} ${14.5 + d}l2 2 3.5-4`);
            }
        } },
    slider: { set: 'dark', kind: 'toggle', label: 'Slider', draw: (c, s) => {
            const k = 0.2 + ease(s.on) * 0.6;
            c.lineCap = 'round';
            c.lineWidth = 2;
            c.strokeStyle = s.dim;
            ln(c, 4, 12, 20, 12);
            c.strokeStyle = s.accent;
            ln(c, 4, 12, 4 + 16 * k, 12);
            c.fillStyle = s.ink;
            dot(c, 4 + 16 * k, 12, 2.6 + pop(s.hit) * 0.6);
        } },
    'dark-mode': { set: 'dark', kind: 'toggle', label: 'Dark Mode', draw: (c, s) => {
            const k = ease(s.on);
            c.fillStyle = k > 0.5 ? s.accent : s.ink;
            c.strokeStyle = s.ink;
            c.lineWidth = 1.4;
            dot(c, 12, 12, 4.5);
            c.save();
            c.globalCompositeOperation = 'destination-out';
            dot(c, 12 + 7 - 4 * k, 12 - 6 + 3 * k, 4.2 * k);
            c.restore();
            c.globalAlpha = 1 - k;
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * TAU;
                ln(c, 12 + Math.cos(a) * 6.5, 12 + Math.sin(a) * 6.5, 12 + Math.cos(a) * 8.5, 12 + Math.sin(a) * 8.5);
            }
            c.globalAlpha = 1;
        } },
    'wire-cube': { set: 'dark', kind: 'loop', label: 'Wire Cube', draw: (c, s) => {
            const v = [];
            for (const x of [-1, 1])
                for (const y of [-1, 1])
                    for (const z of [-1, 1])
                        v.push([x, y, z]);
            const p = v.map(([x, y, z]) => { const [a, b, d] = rot3(x, y, z, 0.6, s.t * 0.9 * (1 + s.hit)); const k = 4 / (5 - d); return [12 + a * 5 * k, 12 + b * 5 * k, d]; });
            [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]].forEach(([i, j], e) => { c.lineWidth = 1.2; c.strokeStyle = e === 0 ? s.accent : s.ink; c.globalAlpha = 0.45 + 0.3 * ((p[i][2] + p[j][2]) / 2 + 1) / 2 * 2; ln(c, p[i][0], p[i][1], p[j][0], p[j][1]); });
            c.globalAlpha = 1;
        } },
    'add-to-cart': { set: 'dark', kind: 'press', label: 'Add to Cart', draw: (c, s) => {
            const k = s.hit;
            c.lineWidth = 1.4;
            c.strokeStyle = s.ink;
            P(c, 'M3 5h3l2 10h10l2-7H7');
            c.fillStyle = s.ink;
            dot(c, 9, 19, 1.3);
            dot(c, 17, 19, 1.3);
            if (k > 0) {
                c.fillStyle = s.accent;
                dot(c, 13, 3 + (1 - k) * 8, 1.8 * Math.min(1, k * 3));
            }
        } },
    follow: { set: 'dark', kind: 'toggle', label: 'Follow', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.4;
            c.strokeStyle = s.ink;
            ring(c, 10, 9, 3.2);
            P(c, 'M4 19a6 6 0 0 1 12 0');
            c.strokeStyle = s.accent;
            if (k < 0.5) {
                ln(c, 19, 8, 19, 14);
                ln(c, 16, 11, 22, 11);
            }
            else
                P(c, 'M16.5 11l2 2 3.5-4');
        } },
    pendulum: { set: 'dark', kind: 'loop', label: 'Pendulum', draw: (c, s) => {
            const a = Math.sin(s.t * 2.2) * (0.6 + s.hit * 0.3);
            const x = 12 + Math.sin(a) * 12;
            const y = 3 + Math.cos(a) * 12;
            c.lineWidth = 1.1;
            c.strokeStyle = s.dim;
            ln(c, 6, 3, 18, 3);
            c.strokeStyle = s.ink;
            ln(c, 12, 3, x, y);
            c.fillStyle = s.accent;
            dot(c, x, y, 2.4);
        } },
    download: { set: 'dark', kind: 'press', label: 'Download', draw: (c, s) => {
            const y = pop(s.hit) * 4;
            c.lineWidth = 1.6;
            c.strokeStyle = s.ink;
            ln(c, 5, 19, 19, 19);
            c.strokeStyle = s.hit > 0 ? s.accent : s.ink;
            c.save();
            c.translate(0, y);
            P(c, 'M12 4v11M8 11l4 4 4-4');
            c.restore();
        } },
    'twist-lines': { set: 'dark', kind: 'loop', label: 'Twist Lines', draw: (c, s) => {
            for (let i = 0; i < 9; i++) {
                const y = 4 + i * 2;
                const w = Math.cos(s.t * 2 + i * 0.45) * 8;
                c.lineWidth = 1.1;
                c.strokeStyle = i === 4 ? s.accent : s.ink;
                c.globalAlpha = 0.4 + 0.6 * Math.abs(w) / 8;
                ln(c, 12 - w, y, 12 + w, y);
            }
            c.globalAlpha = 1;
        } },
    favorite: { set: 'dark', kind: 'toggle', label: 'Favorite', draw: (c, s) => {
            const pts = [];
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * TAU - Math.PI / 2;
                const r = i % 2 ? 3.4 : 8;
                pts.push([12 + Math.cos(a) * r, 12.5 + Math.sin(a) * r]);
            }
            at(c, 12, 12, s.on * TAU * 0.2, 1 + pop(s.hit) * 0.25, () => { c.lineWidth = 1.4; c.strokeStyle = s.on > 0.5 ? s.accent : s.ink; c.fillStyle = s.accent; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.globalAlpha = ease(s.on); c.fill(); c.globalAlpha = 1; c.stroke(); });
        } },
    'dot-ring': { set: 'dark', kind: 'loop', label: 'Dot Ring', draw: (c, s) => {
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * TAU;
                const b = 0.5 + 0.5 * Math.sin(s.t * 3 - i * 0.55);
                c.fillStyle = b > 0.85 ? s.accent : s.ink;
                c.globalAlpha = 0.25 + b * 0.75;
                dot(c, 12 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, 0.8 + b * 0.9);
            }
            c.globalAlpha = 1;
        } },
    mute: { set: 'dark', kind: 'toggle', label: 'Mute', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.5;
            c.strokeStyle = s.ink;
            P(c, 'M4 10h3l5-4v12l-5-4H4z');
            c.globalAlpha = 1 - k;
            ring(c, 13, 12, 4, -0.8, 0.8);
            ring(c, 13, 12, 7, -0.8, 0.8);
            c.globalAlpha = 1;
            if (k > 0) {
                c.strokeStyle = s.accent;
                ln(c, 15, 9, 15 + 5 * k, 9 + 6 * k);
                ln(c, 20, 9, 20 - 5 * k, 9 + 6 * k);
            }
        } },
    stepper: { set: 'dark', kind: 'toggle', label: 'Stepper', states: 10, draw: (c, s) => {
            c.lineWidth = 1.2;
            c.strokeStyle = s.dim;
            c.beginPath();
            c.roundRect?.(2, 7, 20, 10, 5);
            c.stroke();
            c.strokeStyle = s.ink;
            ln(c, 4.5, 12, 7.5, 12);
            ln(c, 16.5, 12, 19.5, 12);
            ln(c, 18, 10.5, 18, 13.5);
            c.fillStyle = s.accent;
            c.font = '600 6px Inter, system-ui, sans-serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(String(s.n % 10), 12, 12.4 - pop(s.hit) * 1.5);
            c.textAlign = 'start';
        } },
    'page-dots': { set: 'dark', kind: 'toggle', label: 'Page Dots', states: 4, draw: (c, s) => {
            const i = s.n % 4;
            for (let k = 0; k < 4; k++) {
                c.fillStyle = k === i ? s.accent : s.dim;
                if (k === i) {
                    c.beginPath();
                    c.roundRect?.(3 + k * 5, 10.5, 6, 3, 1.5);
                    c.fill();
                }
                else
                    dot(c, 4.5 + k * 5 + (k > i ? 1.5 : 0), 12, 1.3);
            }
        } },
    'star-trace': { set: 'dark', kind: 'loop', label: 'Star Trace', draw: (c, s) => {
            const pts = [];
            for (let i = 0; i < 5; i++) {
                const a = (i * 2 * TAU) / 5 - Math.PI / 2;
                pts.push([12 + Math.cos(a) * 8, 12.5 + Math.sin(a) * 8]);
            }
            c.lineWidth = 1;
            c.strokeStyle = s.dim;
            poly(c, pts);
            const f = ((s.t * 0.5) % 1) * 5;
            const i = Math.floor(f);
            const u = f - i;
            const [x0, y0] = pts[i];
            const [x1, y1] = pts[(i + 1) % 5];
            c.lineWidth = 1.6;
            c.strokeStyle = s.ink;
            ln(c, x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
            c.fillStyle = s.accent;
            dot(c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1.6);
        } },
    notify: { set: 'dark', kind: 'toggle', label: 'Notify', draw: (c, s) => {
            const sw = s.on > 0.5 ? Math.sin(s.t * 14) * 0.25 * Math.max(0, Math.sin(s.t * 2)) : 0;
            c.lineWidth = 1.5;
            c.strokeStyle = s.ink;
            at(c, 12, 4, sw, 1, () => P(c, 'M7 16V11a5 5 0 0 1 10 0v5l1.5 2h-13zM10.5 20a1.6 1.6 0 0 0 3 0'));
            if (s.on > 0.02) {
                c.fillStyle = s.accent;
                dot(c, 17, 6, 2.4 * ease(s.on));
            }
        } },
    refresh: { set: 'dark', kind: 'press', label: 'Refresh', draw: (c, s) => {
            const a = s.hit > 0 ? (1 - s.hit) * TAU * 1.5 : 0;
            c.lineWidth = 1.6;
            c.strokeStyle = s.hit > 0 ? s.accent : s.ink;
            at(c, 12, 12, a, 1, () => { ring(c, 12, 12, 7, -Math.PI / 2 + 0.5, Math.PI * 1.5 - 0.2); P(c, 'M12 2.5l3 2.5-3 2.5'); });
        } },
    lock: { set: 'dark', kind: 'toggle', label: 'Lock', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.5;
            c.strokeStyle = k > 0.5 ? s.accent : s.ink;
            c.beginPath();
            c.roundRect?.(6, 11, 12, 9, 2);
            c.stroke();
            c.save();
            c.translate(k > 0 ? 0 : 0, -3 * (1 - k));
            P(c, 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3');
            c.restore();
            c.fillStyle = s.ink;
            dot(c, 12, 15.5, 1.1);
        } },
    'dot-grid': { set: 'dark', kind: 'loop', label: 'Dot Grid', draw: (c, s) => {
            for (let y = 0; y < 5; y++)
                for (let x = 0; x < 5; x++) {
                    const d = Math.hypot(x - 2, y - 2);
                    const b = 0.5 + 0.5 * Math.sin(s.t * 3 - d * 1.2);
                    c.fillStyle = d < 0.5 ? s.accent : s.ink;
                    c.globalAlpha = 0.25 + b * 0.75;
                    dot(c, 4 + x * 4, 4 + y * 4, 0.7 + b * 0.8);
                }
            c.globalAlpha = 1;
        } },
    add: { set: 'dark', kind: 'press', label: 'Add', draw: (c, s) => {
            c.lineWidth = 1.8;
            c.lineCap = 'round';
            c.strokeStyle = s.hit > 0 ? s.accent : s.ink;
            at(c, 12, 12, pop(s.hit) * Math.PI / 2, 1 + pop(s.hit) * 0.2, () => { ln(c, 12, 6, 12, 18); ln(c, 6, 12, 18, 12); });
        } },
    constellation: { set: 'dark', kind: 'loop', label: 'Constellation', draw: (c, s) => {
            const pts = [[5, 8], [9, 5], [14, 7], [19, 5], [17, 11], [12, 13], [7, 15], [11, 19], [17, 18]];
            const n = 1 + Math.floor((s.t * 1.6) % pts.length);
            c.lineWidth = 0.9;
            c.strokeStyle = s.dim;
            poly(c, pts.slice(0, n), false);
            pts.forEach(([x, y], i) => { const tw = 0.5 + 0.5 * Math.sin(s.t * 4 + i * 1.7); c.fillStyle = i === n - 1 ? s.accent : s.ink; c.globalAlpha = i < n ? 0.5 + tw * 0.5 : 0.25; dot(c, x, y, i === n - 1 ? 1.5 : 0.9); });
            c.globalAlpha = 1;
        } },
    pin: { set: 'dark', kind: 'toggle', label: 'Pin', draw: (c, s) => {
            const k = ease(s.on);
            c.lineWidth = 1.5;
            c.strokeStyle = k > 0.5 ? s.accent : s.ink;
            at(c, 12, 12, (-Math.PI / 4) * (1 - k), 1, () => P(c, 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7'));
        } },
    'thumbs-up': { set: 'dark', kind: 'toggle', label: 'Thumbs Up', draw: (c, s) => {
            c.lineWidth = 1.4;
            c.strokeStyle = s.on > 0.5 ? s.accent : s.ink;
            c.fillStyle = s.accent;
            at(c, 8, 19, -pop(s.hit) * 0.35, 1, () => { if (typeof Path2D !== 'undefined') {
                const p = new Path2D('M8 11l3-6c1.5 0 2 1 2 2.5V10h5a1.5 1.5 0 0 1 1.5 1.8l-1.3 6.2A2 2 0 0 1 16.2 19H8zM4 11h4v8H4z');
                c.globalAlpha = ease(s.on) * 0.9;
                c.fill(p);
                c.globalAlpha = 1;
                c.stroke(p);
            } });
        } },
    'square-trace': { set: 'dark', kind: 'loop', label: 'Square Trace', draw: (c, s) => {
            const L = 64;
            const head = ((s.t * 24) % L);
            c.lineWidth = 1;
            c.strokeStyle = s.dim;
            c.strokeRect(4, 4, 16, 16);
            c.lineWidth = 1.8;
            c.strokeStyle = s.accent;
            c.setLineDash([12, L - 12]);
            c.lineDashOffset = -head;
            c.strokeRect(4, 4, 16, 16);
            c.setLineDash([]);
        } },
};
/** Every tile name: the 36 of the light wall, then the 36 of the dark wall. */
const MOMENT_TILES = /*#__PURE__*/ Object.freeze(Object.keys(M));
const MOMENT_LIGHT = /*#__PURE__*/ Object.freeze(Object.keys(M).filter((k) => M[k].set === 'light'));
const MOMENT_DARK = /*#__PURE__*/ Object.freeze(Object.keys(M).filter((k) => M[k].set === 'dark'));
function momentName(v, fallback = 'arc-pair') {
    const s = String(v ?? '').trim().toLowerCase().replace(/[\s_/]+/g, '-').replace(/-+/g, '-').replace('moiré', 'moire');
    if (s in M)
        return s;
    const alias = { 'play-pause': 'play-pause', play: 'play-pause', pause: 'play-pause', heart: 'like', 'like-129': 'like', cart: 'add-to-cart', star: 'favorite', thumb: 'thumbs-up', moiré: 'moire', dark: 'dark-mode', theme: 'dark-mode', bell: 'notify' };
    return alias[s] ?? fallback;
}
/** `{ set, kind, label, states, n }` for a tile (no drawing). */
function momentInfo(name) {
    const m = M[momentName(name)];
    return { set: m.set, kind: m.kind, label: m.label, states: m.states ?? 2, n: m.n ?? 0 };
}
/** Draw a tile into a context already scaled to a 24-unit box. */
function drawMoment(c, name, s) {
    const m = M[momentName(name)];
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 1;
    try {
        m.draw(c, s);
    }
    finally {
        c.restore();
    }
}

var css = ":is(usa-moment-tile,mo-moment-tile){display:inline-block;vertical-align:top}:is(usa-moment-grid,mo-moment-grid){display:block}.usa-mt{--mt-ink:#18171a;--mt-accent:var(--usa-moment-accent,#ff6a3d);--mt-dim:rgba(24,23,26,.28);--mt-size:120px;box-sizing:border-box;position:relative;display:grid;justify-items:center;align-content:center;gap:8px;width:var(--mt-size);aspect-ratio:1;padding:12px 8px 10px;border:0;border-radius:20px;cursor:pointer;color:var(--mt-ink);font:500 11.5px/1.2 Inter,'SF Pro Text',system-ui,sans-serif;background:var(--usa-moment-light-bg,#f6f5f2);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);transition:transform .25s cubic-bezier(.3,1.5,.5,1),box-shadow .3s;-webkit-tap-highlight-color:transparent}.usa-mt[data-theme=\"dark\"]{--mt-ink:#f3f0ea;--mt-dim:rgba(243,240,234,.25);background:var(--usa-moment-dark-bg,#0e0d10);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}.usa-mt[data-theme=\"dark\"] canvas{filter:drop-shadow(0 0 4px color-mix(in srgb,var(--mt-accent) 55%,transparent))}.usa-mt:hover{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mt-accent) 35%,transparent)}.usa-mt:active{transform:scale(.96)}.usa-mt:focus-visible{outline:2px solid var(--mt-accent);outline-offset:3px}.usa-mt canvas{width:52%;aspect-ratio:1;display:block}.usa-mt-cap{opacity:.6;white-space:nowrap}.usa-mt[data-bare]{background:none;box-shadow:none}.usa-mg{--mg-cols:6;position:relative;display:grid;grid-template-columns:repeat(var(--mg-cols),minmax(0,1fr));gap:10px;padding:14px;border-radius:28px;background:var(--usa-moment-light-bg,#ecebe7);overflow:hidden}.usa-mg[data-theme=\"dark\"]{background:#060507}.usa-mg::before{content:'';position:absolute;width:46%;aspect-ratio:1;left:var(--mx,50%);top:var(--my,50%);translate:-50% -50%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--usa-moment-accent,#ff6a3d) 26%,transparent),transparent);filter:blur(10px);z-index:0;transition:left .9s,top .9s}.usa-mg[data-theme=\"light\"]::before{background:radial-gradient(closest-side,rgba(255,255,255,.95),transparent)}.usa-mg>*{position:relative;z-index:1}.usa-mg .usa-mt{width:100%;--mt-size:auto}@media (max-width:640px){.usa-mg{--mg-cols:3}}@media (prefers-reduced-motion:reduce){.usa-mt{transition:none}.usa-mg::before{transition:none}}";

function defineMomentTile(tag = 'usa-moment-tile') {
    const ctor = base.defineElement(tag, (Base) => class MomentTile extends Base {
        constructor() {
            super(...arguments);
            this._on = false;
            this._n = 0;
            this._flip = null;
        }
        static get observedAttributes() {
            return ['name', 'theme', 'pressed', 'label', 'size', 'bare', 'haptics'];
        }
        get pressed() {
            return this._on;
        }
        set pressed(v) {
            if (this._flip)
                this._flip(!!v, false);
            else
                this._on = !!v;
        }
        get count() {
            return this._n;
        }
        changed(name) {
            if (name === 'pressed' && this._flip) {
                const v = this.getAttribute('pressed');
                if (v === this._seen)
                    return;
                this._seen = v;
                return this._flip(v !== null && v !== 'false', false);
            }
            super.changed(name);
        }
        mount() {
            const name = momentName(this.getAttribute('name'));
            const info = momentInfo(name);
            const theme = this.getAttribute('theme') === 'dark' || (this.getAttribute('theme') !== 'light' && info.set === 'dark') ? 'dark' : 'light';
            if (this.getAttribute('pressed') !== this._seen) {
                this._seen = this.getAttribute('pressed');
                this._on = this._seen !== null && this._seen !== 'false';
            }
            if (!this._n)
                this._n = info.n;
            const root = moments.make('button', 'usa-mt');
            root.type = 'button';
            root.dataset.theme = theme;
            root.dataset.name = name;
            root.style.setProperty('--mt-size', `${Math.max(48, Math.min(400, this.num('size', 120)))}px`);
            if (this.flag('bare'))
                root.toggleAttribute('data-bare', true);
            const cap = this.hasAttribute('label') ? this.str('label', '') : info.label;
            root.setAttribute('aria-label', cap || info.label);
            if (info.kind === 'toggle')
                root.setAttribute('aria-pressed', String(this._on));
            const canvas = document.createElement('canvas');
            canvas.setAttribute('aria-hidden', 'true');
            root.append(canvas);
            if (cap) {
                const c = moments.make('span', 'usa-mt-cap', cap);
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
            const cs = typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
            const color = (v, f) => (cs?.getPropertyValue(v).trim() || f);
            const ink = color('--mt-ink', theme === 'dark' ? '#f3f0ea' : '#18171a');
            const accent = color('--mt-accent', '#ff6a3d');
            const dim = color('--mt-dim', theme === 'dark' ? 'rgba(243,240,234,.25)' : 'rgba(24,23,26,.28)');
            let onK = this._on ? 1 : 0;
            let hitAt = -1e9;
            let clock = 0;
            const draw = (t) => {
                if (!ctx)
                    return;
                const box = canvas.getBoundingClientRect?.();
                const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
                const px = Math.max(24, Math.round((box?.width || 60) * dpr));
                if (canvas.width !== px)
                    canvas.width = canvas.height = px;
                ctx.setTransform(px / 24, 0, 0, px / 24, 0, 0);
                ctx.clearRect(0, 0, 24, 24);
                const hit = Math.max(0, 1 - (t - hitAt) / 700);
                drawMoment(ctx, name, { t: t / 1000, on: onK, hit, n: this._n, ink, accent, dim });
            };
            const flip = (v, user) => {
                if (v === this._on)
                    return;
                this._on = v;
                if (info.kind === 'toggle')
                    root.setAttribute('aria-pressed', String(v));
                if (user)
                    this.emit('change', { name, pressed: v, count: this._n });
                if (this.reduced)
                    draw((onK = v ? 1 : 0, clock));
            };
            this._flip = flip;
            const press = () => {
                hitAt = clock;
                if (info.kind === 'toggle') {
                    if (info.states > 2)
                        this._n = (this._n + 1) % 1000;
                    flip(info.states > 2 ? !this._on : !this._on, true);
                }
                microKit16.tick(this, info.kind === 'press' ? 12 : 8);
                this.emit('press', { name });
                if (this.reduced)
                    draw(clock);
            };
            this.listen(root, 'click', press);
            let stop = null;
            clock = typeof performance !== 'undefined' ? performance.now() : 0;
            draw(this.reduced ? 1200 : clock);
            if (!this.reduced)
                this.inView((v) => {
                    stop?.();
                    stop = v
                        ? base.onFrame((t, dt) => {
                            clock = t;
                            const goal = this._on ? 1 : 0;
                            onK += (goal - onK) * Math.min(1, (dt || 16) / 90);
                            if (Math.abs(goal - onK) < 0.002)
                                onK = goal;
                            draw(t);
                        }, root)
                        : null;
                });
            this.onCleanup(() => {
                stop?.();
                this._flip = null;
                root.remove();
            });
        }
    }, { id: 'moment-tile-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}
function defineMomentGrid(tag = 'usa-moment-grid') {
    const ctor = base.defineElement(tag, (Base) => class MomentGrid extends Base {
        static get observedAttributes() {
            return ['set', 'columns', 'haptics'];
        }
        mount() {
            const set = this.getAttribute('set') === 'dark' ? 'dark' : 'light';
            const root = moments.make('div', 'usa-mg');
            root.dataset.theme = set;
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', set === 'dark' ? 'Interactions, dark' : 'Interactions, light');
            const cols = Math.max(1, Math.min(12, Math.round(this.num('columns', 6))));
            root.style.setProperty('--mg-cols', String(cols));
            const own = Array.from(this.children).filter((el) => el !== root);
            if (own.length)
                root.append(...own);
            else {
                const tileTag = this.localName.startsWith('mo-') ? 'mo-moment-tile' : 'usa-moment-tile';
                for (const n of set === 'dark' ? MOMENT_DARK : MOMENT_LIGHT) {
                    const t = document.createElement(tileTag);
                    t.setAttribute('name', n);
                    t.setAttribute('theme', set);
                    if (this.flag('haptics'))
                        t.setAttribute('haptics', '');
                    root.append(t);
                }
            }
            this.append(root);
            const moveTo = (x, y) => {
                root.style.setProperty('--mx', `${x}%`);
                root.style.setProperty('--my', `${y}%`);
            };
            this.listen(root, 'pointermove', (e) => {
                const r = root.getBoundingClientRect();
                if (r.width)
                    moveTo(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
            });
            let wander;
            if (!this.reduced) {
                let k = 0;
                wander = setInterval(() => {
                    if (root.matches(':hover'))
                        return;
                    k++;
                    moveTo(50 + Math.cos(k * 0.9) * 32, 50 + Math.sin(k * 1.3) * 30);
                }, 2750);
            }
            this.onCleanup(() => {
                clearInterval(wander);
                const kids = Array.from(root.children);
                if (own.length)
                    this.append(...kids);
                root.remove();
            });
        }
    }, { id: 'moment-tile-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.MOMENT_DARK = MOMENT_DARK;
exports.MOMENT_LIGHT = MOMENT_LIGHT;
exports.MOMENT_TILES = MOMENT_TILES;
exports.defineMomentGrid = defineMomentGrid;
exports.defineMomentTile = defineMomentTile;
exports.drawMoment = drawMoment;
exports.momentInfo = momentInfo;
exports.momentName = momentName;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/moment-tile-CFRStp5N.cjs.map