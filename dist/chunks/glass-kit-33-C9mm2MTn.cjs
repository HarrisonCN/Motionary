'use strict';

/**
 * 17.33 liquid glass kit: the pure maths shared by the `mo-glass-*` family (no DOM). The lens map, pointer damping,
 * flick landing for the date reel, menu placement, search matching, the toast stack and the sweep's wave front all live
 * here so they can be tested on their own. The family is an original Motionary rebuild of the demos on the Liquid Glass
 * docs (liquidglass.onemorethink.dev, MIT); no code, shader or wording was copied from it.
 */
const clamp = (n, lo, hi) => (n < lo ? lo : n > hi ? hi : n);
/** A number attribute in range, or the fallback. */
function numIn(v, lo, hi, fallback) {
    const n = v != null && String(v).trim() !== '' ? Number(v) : NaN;
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
}
/** One of `allowed`, else the fallback. */
function oneOf(v, allowed, fallback) {
    const s = (v || '').trim().toLowerCase();
    return allowed.includes(s) ? s : fallback;
}
/** `"day|week:Week|month"` → options. A `value:Label` pair keeps both, a lone word is used for both; `!` before a word disables it. */
function parseOptions(text) {
    const out = [];
    for (const raw of (text || '').split('|')) {
        let s = raw.trim();
        if (!s)
            continue;
        const disabled = s.startsWith('!');
        if (disabled)
            s = s.slice(1).trim();
        const i = s.indexOf(':');
        const value = (i > 0 ? s.slice(0, i) : s).trim();
        const label = (i > 0 ? s.slice(i + 1) : s).trim() || value;
        if (!value || out.some((o) => o.value === value))
            continue;
        out.push(disabled ? { value, label, disabled } : { value, label });
    }
    return out.slice(0, 64);
}
/* ---------------------------------------------------------------- the lens ---------------------------------------- */
/**
 * Displacement of one point of a rounded-rectangle lens of size `w`×`h`, corner radius `r` and bezel `bezel` (px).
 * Inside the bezel the glass is a convex squircle rim: the backdrop is pulled inward along the rim's normal, most
 * strongly at the edge, eased to nothing where the flat face starts. Returns `{ dx, dy }` in -1…1.
 */
function lensSample(x, y, w, h, r, bezel) {
    const rr = clamp(r, 0, Math.min(w, h) / 2);
    const cx = w / 2;
    const cy = h / 2;
    // signed distance to the rounded rectangle (negative inside)
    const qx = Math.abs(x - cx) - (cx - rr);
    const qy = Math.abs(y - cy) - (cy - rr);
    const ox = Math.max(qx, 0);
    const oy = Math.max(qy, 0);
    const outside = Math.hypot(ox, oy);
    const sd = outside + Math.min(Math.max(qx, qy), 0) - rr;
    const depth = -sd; // distance in from the edge
    const b = Math.max(1, bezel);
    if (depth <= 0 || depth >= b)
        return { dx: 0, dy: 0 };
    // normal: towards the nearest edge point (outward), from the corner arc or the straight side
    let nx;
    let ny;
    if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        nx = qx / len;
        ny = qy / len;
    }
    else if (qx > qy) {
        nx = 1;
        ny = 0;
    }
    else {
        nx = 0;
        ny = 1;
    }
    nx *= Math.sign(x - cx) || 1;
    ny *= Math.sign(y - cy) || 1;
    // convex squircle rim: the slope of y = (1 - (1 - t)^4)^(1/4) — steep at the edge, flat inside
    const t = 1 - depth / b; // 1 at the edge, 0 where the face starts
    const s = Math.pow(t, 2.2);
    // a displacement map reads the source at p + d: point outward so the backdrop is magnified toward the middle
    return { dx: -nx * s, dy: -ny * s };
}
/**
 * RGBA pixels of a lens map (R = x, G = y, 128 = no shift; B = a little light along the rim for the specular layer).
 * `res` scales the map down (0.25–1) so big panes stay cheap; the filter stretches it back.
 */
function lensPixels(w, h, r, bezel, res = 1) {
    const k = clamp(res, 0.1, 1);
    const width = Math.max(2, Math.round(w * k));
    const height = Math.max(2, Math.round(h * k));
    const data = new Uint8ClampedArray(width * height * 4);
    for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
            const { dx, dy } = lensSample((i + 0.5) / k, (j + 0.5) / k, w, h, r, bezel);
            const o = (j * width + i) * 4;
            data[o] = Math.round(128 + dx * 127);
            data[o + 1] = Math.round(128 + dy * 127);
            data[o + 2] = Math.round(Math.hypot(dx, dy) * 255);
            data[o + 3] = 255;
        }
    }
    return { data, width, height };
}
/** The cache key of a lens map: sizes snap to 4 px so a resize does not rebuild it every pixel. */
function lensKey(w, h, r, bezel) {
    const q = (n) => Math.max(4, Math.round(n / 4) * 4);
    return `${q(w)}x${q(h)}r${Math.round(r)}b${Math.round(bezel)}`;
}
/**
 * Where a panel of `w`×`h` goes beside `anchor` inside the viewport `vw`×`vh`: on `side` (flipped when the other side
 * has more room), aligned `align`, `gap` px away, then nudged inside an 8 px margin.
 */
function placePanel(anchor, w, h, vw, vh, side, align, gap, flip = true) {
    const room = {
        top: anchor.top - gap,
        bottom: vh - (anchor.top + anchor.height) - gap,
        left: anchor.left - gap,
        right: vw - (anchor.left + anchor.width) - gap,
    };
    let s = side;
    const need = s === 'top' || s === 'bottom' ? h : w;
    const opp = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
    if (flip && room[s] < need && room[opp[s]] > room[s])
        s = opp[s];
    let x;
    let y;
    if (s === 'top' || s === 'bottom') {
        y = s === 'bottom' ? anchor.top + anchor.height + gap : anchor.top - gap - h;
        x = align === 'start' ? anchor.left : align === 'end' ? anchor.left + anchor.width - w : anchor.left + (anchor.width - w) / 2;
    }
    else {
        x = s === 'right' ? anchor.left + anchor.width + gap : anchor.left - gap - w;
        y = align === 'start' ? anchor.top : align === 'end' ? anchor.top + anchor.height - h : anchor.top + (anchor.height - h) / 2;
    }
    const m = 8;
    x = clamp(x, m, Math.max(m, vw - w - m));
    y = clamp(y, m, Math.max(m, vh - h - m));
    return { x: Math.round(x), y: Math.round(y), side: s };
}
/** `Mod+Shift+R` → `⌘⇧R` on Apple platforms, `Ctrl+Shift+R` elsewhere. */
function shortcutLabel(keys, mac) {
    const parts = keys.split('+').map((p) => p.trim()).filter(Boolean);
    const map = {
        mod: ['⌘', 'Ctrl'],
        cmd: ['⌘', 'Ctrl'],
        ctrl: ['⌃', 'Ctrl'],
        shift: ['⇧', 'Shift'],
        alt: ['⌥', 'Alt'],
        option: ['⌥', 'Alt'],
        enter: ['↩', 'Enter'],
        backspace: ['⌫', 'Backspace'],
    };
    const out = parts.map((p) => {
        const m = map[p.toLowerCase()];
        return m ? m[mac ? 0 : 1] : p.length === 1 ? p.toUpperCase() : p;
    });
    return mac ? out.join('') : out.join('+');
}
/** Does a keyboard event match `mod+k` (Command on Apple, Control elsewhere)? */
function matchesShortcut(e, keys, mac) {
    const parts = keys.toLowerCase().split('+').map((p) => p.trim()).filter(Boolean);
    if (!parts.length)
        return false;
    const key = parts[parts.length - 1];
    const want = new Set(parts.slice(0, -1));
    const mod = want.has('mod') || want.has('cmd');
    const meta = (mod && mac) || want.has('meta');
    const ctrl = (mod && !mac) || want.has('ctrl');
    return e.key.toLowerCase() === key && e.metaKey === meta && e.ctrlKey === ctrl && e.shiftKey === want.has('shift') && e.altKey === (want.has('alt') || want.has('option'));
}
/** How well `query` matches an item: 3 a prefix of the label, 2 a word of it, 1 anywhere (label, keywords, description), 0 none. */
function matchScore(query, item) {
    const q = query.trim().toLowerCase();
    if (!q)
        return 0;
    const label = item.label.toLowerCase();
    if (label.startsWith(q))
        return 3;
    if (label.split(/[\s\-_/]+/).some((w) => w.startsWith(q)))
        return 2;
    const rest = `${label} ${item.keywords || ''} ${item.description || ''}`.toLowerCase();
    return rest.includes(q) ? 1 : 0;
}
/** Ranked matches across layers (best score first, then layer order, then label), at most `limit`. */
function searchLayers(layers, query, only, limit = 50) {
    const out = [];
    layers.forEach((l, li) => {
        if (only && l.name !== only)
            return;
        for (const item of l.items) {
            const score = query.trim() ? matchScore(query, item) : only ? 1 : 0;
            if (score)
                out.push({ layer: l.name, item, score, li });
        }
    });
    out.sort((a, b) => b.score - a.score || a.li - b.li || a.item.label.localeCompare(b.item.label));
    return out.slice(0, Math.max(1, limit)).map(({ layer, item, score }) => ({ layer, item, score }));
}
/* ---------------------------------------------------------------- toast stack ------------------------------------- */
/** Look of the toast `depth` places behind the newest (0 = front): each one 10 px further back and a little smaller. */
function stackLook(depth, maxVisible, expanded, gap = 10) {
    if (expanded)
        return { y: 0, scale: 1, opacity: 1 };
    if (depth >= maxVisible)
        return { y: gap * maxVisible, scale: 1 - 0.05 * maxVisible, opacity: 0 };
    return { y: gap * depth, scale: 1 - 0.05 * depth, opacity: depth ? 1 - 0.18 * depth : 1 };
}
/** Did a swipe dismiss the toast? Far enough (40 % of its size) or fast enough (0.5 px/ms) toward its edge. */
function swipeDismiss(distance, velocity, size) {
    return Math.abs(distance) > size * 0.4 || Math.abs(velocity) > 0.5;
}
/* ---------------------------------------------------------------- dates ------------------------------------------- */
const daysInMonth = (year, month0) => new Date(year, month0 + 1, 0).getDate();
/** A local ISO-like string → parts (`2026-12-10T09:30`, `2026-12-10`, `09:30`); null when it does not parse. */
function parseReel(v, now = new Date()) {
    if (!v)
        return null;
    const m = /^(?:(\d{4})-(\d{2})-(\d{2}))?(?:[T ]?(\d{2}):(\d{2}))?/.exec(v.trim());
    if (!m || (!m[1] && !m[4]))
        return null;
    const p = {
        year: m[1] ? +m[1] : now.getFullYear(),
        month: m[2] ? +m[2] - 1 : now.getMonth(),
        day: m[3] ? +m[3] : now.getDate(),
        hour: m[4] ? +m[4] : 0,
        minute: m[5] ? +m[5] : 0,
    };
    if (p.month < 0 || p.month > 11 || p.day < 1 || p.hour > 23 || p.minute > 59)
        return null;
    p.day = Math.min(p.day, daysInMonth(p.year, p.month));
    return p;
}
const pad = (n) => String(n).padStart(2, '0');
/** Parts → `2026-12-10T09:30` (`date` mode drops the time, `time` mode the date). */
function formatReel(p, mode) {
    const d = `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`;
    const t = `${pad(p.hour)}:${pad(p.minute)}`;
    return mode === 'date' ? d : mode === 'time' ? t : `${d}T${t}`;
}
/** The sweep palettes, back to front: deep, vivid, light, pale. `kit` is Motionary's own ice-to-cobalt. */
const SWEEP_PALETTES = {
    kit: ['#10308f', '#2456e8', '#7cc4ff', '#e3f1ff'],
    green: ['#0b5e3c', '#1fa463', '#7ce0a8', '#e2f8ec'],
    ocean: ['#073b5c', '#0e7fb8', '#5fd0e6', '#dff6fb'],
    sunset: ['#7a1f1f', '#e2552d', '#ffae63', '#fff0dc'],
    candy: ['#8a1650', '#ea4c89', '#ffa3c8', '#ffe6f1'],
    mono: ['#141518', '#3d4048', '#a2a6b0', '#eef0f3'],
};
function sweepColors(palette, colors) {
    const list = (colors || '').split(/[\s,]+/).map((c) => c.trim()).filter(Boolean);
    if (list.length >= 4)
        return [list[0], list[1], list[2], list[3]];
    return SWEEP_PALETTES[(palette || 'kit').toLowerCase()] || SWEEP_PALETTES.kit;
}
/**
 * The wave front at progress `t` (0–1, eased by the caller) as a CSS `polygon()` that covers what the wave has passed
 * (the new page). The front is a gentle travelling sine; `center` opens a ring around (`cx`, `cy`).
 */
function sweepPolygon(from, t, w, h, cx = w / 2, cy = h / 2, points = 24) {
    const p = clamp(t, 0, 1);
    const pts = [];
    const f = (n) => `${Math.round(n * 10) / 10}px`;
    if (from === 'center') {
        const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.15;
        const r = reach * p;
        for (let i = 0; i < points * 2; i++) {
            const a = (i / (points * 2)) * Math.PI * 2;
            const wob = 1 + 0.05 * Math.sin(a * 5 + p * 9) * (1 - p);
            pts.push(`${f(cx + Math.cos(a) * r * wob)} ${f(cy + Math.sin(a) * r * wob)}`);
        }
        return `polygon(${pts.join(',')})`;
    }
    const vertical = from === 'top' || from === 'bottom';
    const span = vertical ? h : w;
    const across = vertical ? w : h;
    const amp = span * 0.06 * Math.sin(Math.PI * p);
    const front = -span * 0.08 + p * span * 1.16;
    const line = [];
    for (let i = 0; i <= points; i++) {
        const u = i / points;
        const d = front + amp * Math.sin(u * Math.PI * 2 + p * 6);
        line.push([u * across, clamp(d, -span * 0.2, span * 1.2)]);
    }
    const toXY = ([a, d]) => from === 'top' ? [a, d] : from === 'bottom' ? [a, h - d] : from === 'left' ? [d, a] : [w - d, a];
    const start = from === 'top' ? [w, -1] : from === 'bottom' ? [w, h + 1] : from === 'left' ? [-1, h] : [w + 1, h];
    const startB = from === 'top' ? [0, -1] : from === 'bottom' ? [0, h + 1] : from === 'left' ? [-1, 0] : [w + 1, 0];
    pts.push(`${f(startB[0])} ${f(startB[1])}`);
    for (const q of line) {
        const [x, y] = toXY(q);
        pts.push(`${f(x)} ${f(y)}`);
    }
    pts.push(`${f(start[0])} ${f(start[1])}`);
    return `polygon(${pts.join(',')})`;
}

exports.SWEEP_PALETTES = SWEEP_PALETTES;
exports.clamp = clamp;
exports.formatReel = formatReel;
exports.lensKey = lensKey;
exports.lensPixels = lensPixels;
exports.lensSample = lensSample;
exports.matchScore = matchScore;
exports.matchesShortcut = matchesShortcut;
exports.numIn = numIn;
exports.oneOf = oneOf;
exports.parseOptions = parseOptions;
exports.parseReel = parseReel;
exports.placePanel = placePanel;
exports.searchLayers = searchLayers;
exports.shortcutLabel = shortcutLabel;
exports.stackLook = stackLook;
exports.sweepColors = sweepColors;
exports.sweepPolygon = sweepPolygon;
exports.swipeDismiss = swipeDismiss;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-kit-33-C9mm2MTn.cjs.map