'use strict';

var base = require('./base-Gf7P220y.cjs');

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
/** The pull of a pressed button toward the pointer: up to `max` px, softened so it never reaches the pointer. */
function pull(offset, size, max = 10) {
    if (!size)
        return 0;
    const f = offset / size; // -0.5…0.5 inside, more outside
    return max * Math.tanh(f * 2.2);
}
/** Where a flicked wheel comes to rest: friction (per second) slows it; the landing snaps to the nearest row. */
function flickLanding(pos, velocity, row, friction = 4.2) {
    const travel = velocity / Math.max(0.1, friction);
    return Math.round((pos + travel) / row) * row;
}
/** A rubber band past the ends: the further you pull, the less it follows. */
function rubber(over, size, k = 0.55) {
    if (!size)
        return 0;
    const s = Math.sign(over);
    const a = Math.abs(over);
    return s * (1 - 1 / ((a * k) / size + 1)) * size;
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
/** Index of the next item starting with `ch` after `from` (wraps), skipping disabled ones; -1 when none. */
function typeahead(labels, disabled, from, ch) {
    const c = ch.toLowerCase();
    const n = labels.length;
    for (let k = 1; k <= n; k++) {
        const i = (from + k + n) % n;
        if (!disabled[i] && labels[i].trim().toLowerCase().startsWith(c))
            return i;
    }
    return -1;
}
/** The next enabled index from `from` in `dir` (+1 / -1), wrapping; `from` itself when nothing else is enabled. */
function stepIndex(disabled, from, dir, wrap = true) {
    const n = disabled.length;
    if (!n)
        return -1;
    let i = from;
    for (let k = 0; k < n; k++) {
        i += dir;
        if (i < 0 || i >= n) {
            if (!wrap)
                return from;
            i = (i + n) % n;
        }
        if (!disabled[i])
            return i;
    }
    return from;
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
/** The text that completes `query` inline: the rest of the best label when it starts with the query, else ''. */
function completion(query, label) {
    if (!query || !label.toLowerCase().startsWith(query.toLowerCase()))
        return '';
    return label.slice(query.length);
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
/** Snap a minute to the nearest step (a typed 7 with step 5 → 5, 8 → 10; 60 wraps to 55). */
function snapMinute(min, step) {
    const s = [1, 5, 10, 15, 30].includes(step) ? step : 1;
    return Math.min(60 - s, Math.round(clamp(min, 0, 59) / s) * s);
}
/** Keep parts inside `min` / `max` (both optional). */
function clampReel(p, min, max) {
    const key = (q) => (((q.year * 12 + q.month) * 31 + q.day) * 24 + q.hour) * 60 + q.minute;
    if (min && key(p) < key(min))
        return { ...min };
    if (max && key(p) > key(max))
        return { ...max };
    return p;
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
/** Eased progress: a soft start and a long settle (no overshoot — the page must not flicker back). */
function sweepEase(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * 17.33 liquid glass engine: the DOM half of the `mo-glass-*` family.
 *
 * - `glassify()` turns an element into refracting glass. Where the browser can run an SVG filter as a backdrop filter
 *   (Chromium), a lens map is drawn once per size on a canvas and the backdrop is pushed through it, so the rim bends and
 *   magnifies what is behind (optionally split into a hint of colour). Elsewhere the same element is frosted glass with
 *   the same rim light. Maps are cached by size, and nothing runs per frame.
 * - `createPop()` opens a panel out of its control: it grows from the control's shape (on a neck that stretches and
 *   snaps, poured from one edge, unfolded over the control, or rising), reverses smoothly when interrupted, and closes
 *   on Escape or an outside press with focus going back.
 * - `rovingList()` is the keyboard for menus and lists: arrows, Home / End, type-ahead, Enter / Space.
 * - `glassIcon()` draws the family's small stroke icons.
 */
const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;
/* ------------------------------------------------------------- support ------------------------------------------- */
let refracts = null;
/** Can this browser refract the backdrop (an SVG filter in `backdrop-filter`)? `<html data-mo-glass="flat">` turns it off. */
function refractionOk() {
    if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mo-glass') === 'flat')
        return false;
    if (refracts !== null)
        return refracts;
    try {
        const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
        const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\//.test(ua);
        refracts = chromium && typeof CSS !== 'undefined' && !!CSS.supports?.('backdrop-filter', 'blur(1px)');
    }
    catch {
        refracts = false;
    }
    return refracts;
}
/** Apple platforms show ⌘ for the shortcut modifier. */
function isMac() {
    try {
        const p = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
        return /mac|iphone|ipad|ipod/i.test(p);
    }
    catch {
        return false;
    }
}
/* ------------------------------------------------------------- defs ---------------------------------------------- */
let defsRoot = null;
function defs() {
    if (defsRoot && defsRoot.isConnected)
        return defsRoot;
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', '0');
    s.setAttribute('height', '0');
    s.setAttribute('class', 'usa-lg-defs');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    document.body.append(s);
    defsRoot = s;
    return s;
}
const maps = /*#__PURE__*/ new Map();
/** The lens map of a size as a data URL (cached; at most 256 px on the long side). */
function lensUrl(w, h, r, bezel) {
    const key = lensKey(w, h, r, bezel);
    const hit = maps.get(key);
    if (hit)
        return hit;
    const res = Math.min(1, 256 / Math.max(w, h, 1));
    const { data, width, height } = lensPixels(w, h, r, bezel, res);
    let url = '';
    try {
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        if (ctx) {
            const img = ctx.createImageData(width, height);
            img.data.set(data);
            ctx.putImageData(img, 0, 0);
            url = c.toDataURL('image/png');
        }
    }
    catch {
        url = '';
    }
    if (maps.size > 160)
        maps.delete(maps.keys().next().value);
    maps.set(key, url);
    return url;
}
/**
 * Make `el` refracting glass. Its CSS (class `usa-lg-glass`) gives the frost, tint and rim; this adds the bend. The
 * filter follows the element's layout size (transforms do not rebuild it, so a spring that scales the glass is free).
 */
function glassify(el, opts = {}) {
    let o = { ...opts };
    if (!refractionOk() || typeof ResizeObserver === 'undefined') {
        el.setAttribute('data-lg', 'frost');
        return { refracts: false, refresh() { }, set(n) { o = { ...o, ...n }; }, dispose() { el.removeAttribute('data-lg'); } };
    }
    const id = `usa-lg-f${++uid}`;
    const filter = document.createElementNS(SVG, 'filter');
    filter.id = id;
    for (const [k, v] of Object.entries({ filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: '0', y: '0' }))
        filter.setAttribute(k, v);
    defs().append(filter);
    el.setAttribute('data-lg', 'refract');
    let w = 0;
    let h = 0;
    let r = -1;
    let frame = 0;
    const build = () => {
        frame = 0;
        const nw = Math.round(el.offsetWidth);
        const nh = Math.round(el.offsetHeight);
        if (!nw || !nh)
            return;
        const cr = o.radius ?? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
        const nr = Math.min(cr, nw / 2, nh / 2);
        if (Math.abs(nw - w) < 2 && Math.abs(nh - h) < 2 && Math.abs(nr - r) < 1 && filter.childNodes.length)
            return;
        w = nw;
        h = nh;
        r = nr;
        const bezel = o.bezel ?? clamp(Math.min(w, h) * 0.4, 6, 36);
        const strength = o.strength ?? 18;
        const disp = clamp(o.dispersion ?? 0.08, 0, 0.4);
        filter.setAttribute('width', String(w));
        filter.setAttribute('height', String(h));
        const parts = [`<feImage href="${lensUrl(w, h, r, bezel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>`];
        const dm = (scale, out) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="${out}"/>`;
        if (disp > 0.005) {
            parts.push(dm(strength * (1 - disp), 'dr'), dm(strength, 'dg'), dm(strength * (1 + disp), 'db'));
            parts.push('<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>');
            parts.push('<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>');
            parts.push('<feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>');
            parts.push('<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>');
        }
        else
            parts.push(dm(strength, 'out'));
        // innerHTML on an SVG element parses as SVG
        filter.innerHTML = parts.join('');
        el.style.setProperty('--lg-filter', `url(#${id})`);
    };
    const schedule = () => {
        if (!frame)
            frame = base.raf(build, el);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    build();
    return {
        refracts: true,
        refresh: build,
        set(n) {
            o = { ...o, ...n };
            w = h = 0;
            schedule();
        },
        dispose() {
            ro.disconnect();
            if (frame)
                base.caf(frame);
            filter.remove();
            el.style.removeProperty('--lg-filter');
            el.removeAttribute('data-lg');
        },
    };
}
/** Light the glass where a press lands (`--lg-px` / `--lg-py`, the CSS draws a glow that fades). */
function pressLight(el, e) {
    const r = el.getBoundingClientRect();
    const x = e && r.width ? ((e.clientX - r.left) / r.width) * 100 : 50;
    const y = e && r.height ? ((e.clientY - r.top) / r.height) * 100 : 50;
    el.style.setProperty('--lg-px', `${x.toFixed(1)}%`);
    el.style.setProperty('--lg-py', `${y.toFixed(1)}%`);
    el.removeAttribute('data-lit');
    void el.offsetWidth;
    el.setAttribute('data-lit', '');
}
/** The specular sheen follows the pointer over `el` (and rests in the top-left corner). */
function sheen(el, listen) {
    listen(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect();
        if (!r.width)
            return;
        el.style.setProperty('--lg-hx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty('--lg-hy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
    listen(el, 'pointerleave', () => {
        el.style.removeProperty('--lg-hx');
        el.style.removeProperty('--lg-hy');
    });
}
let pageTempo = 'default';
/** The page-wide tempo of glass openings (a component's own `tempo` wins). */
function setGlassTempo(t) {
    pageTempo = t === 'quick' ? 'quick' : 'default';
}
function tempoOf(el) {
    const t = el.getAttribute('tempo');
    return t === 'quick' || t === 'default' ? t : pageTempo;
}
/** Open / close durations in ms for a tempo (0 under reduced motion). */
function durations(t, base$1 = [520, 380]) {
    if (base.prefersReducedMotion())
        return [0, 0];
    return t === 'quick' ? [250, 200] : base$1;
}
const SPRING_OUT = 'cubic-bezier(.3,1.35,.5,1)';
const SOFT_OUT = 'cubic-bezier(.22,1,.36,1)';
const SOFT_IN = 'cubic-bezier(.5,0,.75,0)';
const topLayer = (p) => typeof p.showPopover === 'function';
/**
 * A panel that grows out of its control. The panel is shown in the top layer where the browser has one (popover API),
 * else fixed; it is placed beside the control (flipping when there is no room) or over it (`center`).
 */
function createPop(o) {
    const { panel, trigger } = o;
    const anchorOf = () => (o.anchor ? o.anchor() : trigger);
    let open = false;
    let anim = null;
    let neck = null;
    let offs = [];
    panel.hidden = true;
    if (topLayer(panel))
        panel.setAttribute('popover', 'manual');
    panel.classList.add('usa-lg-pop');
    const place = () => {
        const a = anchorOf().getBoundingClientRect();
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        if (o.matchWidth)
            panel.style.width = `${Math.round(a.width)}px`;
        const w = panel.offsetWidth;
        const h = panel.offsetHeight;
        let x;
        let y;
        let side = o.side || 'bottom';
        if (o.mode === 'center') {
            x = clamp(a.left + (a.width - w) / 2, 8, Math.max(8, vw - w - 8));
            // over the control: its centre (bottom = rises up from the control, top = drops from it)
            y = side === 'top' ? a.top + a.height - h : a.top;
            y = clamp(y, 8, Math.max(8, vh - h - 8));
        }
        else {
            const p = placePanel(a, w, h, vw, vh, side, o.align || 'center', o.gap ?? 12, true);
            x = p.x;
            y = p.y;
            side = p.side;
        }
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
        panel.setAttribute('data-side', side);
        // the control's box in the panel's own coordinates: where the glass starts
        const ax = a.left - x;
        const ay = a.top - y;
        panel.style.setProperty('--pop-ax', `${ax}px`);
        panel.style.setProperty('--pop-ay', `${ay}px`);
        return { a, x, y, w, h, side, ax, ay };
    };
    const startClip = (g) => {
        const { a, w, h, side, ax, ay } = g;
        const tr = parseFloat(getComputedStyle(anchorOf()).borderTopLeftRadius) || a.height / 2;
        const ins = (t, r, b, l, rad) => `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
        if (o.mode === 'center') {
            // exactly the control's shape, inside the panel
            return ins(ay, w - ax - a.width, h - ay - a.height, ax, tr);
        }
        if (o.mode === 'neck') {
            // a small bud at the edge that faces the control, centred on it
            const cx = clamp(ax + a.width / 2, 0, w);
            const cy = clamp(ay + a.height / 2, 0, h);
            const bud = 18;
            if (side === 'bottom')
                return ins(0, w - cx - bud, h - bud * 1.4, cx - bud, bud);
            if (side === 'top')
                return ins(h - bud * 1.4, w - cx - bud, 0, cx - bud, bud);
            if (side === 'right')
                return ins(cy - bud, w - bud * 1.4, h - cy - bud, 0, bud);
            return ins(cy - bud, 0, h - cy - bud, w - bud * 1.4, bud);
        }
        // pour / edge: a strip as wide as the control along the edge that faces it
        const l = clamp(ax, 0, w);
        const rgt = clamp(w - ax - a.width, 0, w);
        const t = clamp(ay, 0, h);
        const btm = clamp(h - ay - a.height, 0, h);
        const thin = Math.min(a.height, 40);
        if (side === 'bottom')
            return ins(0, rgt, h - thin, l, tr);
        if (side === 'top')
            return ins(h - thin, rgt, 0, l, tr);
        if (side === 'right')
            return ins(t, w - thin, btm, 0, tr);
        return ins(t, 0, btm, w - thin, tr);
    };
    const showNeck = (g, dur) => {
        if (o.mode !== 'neck' || !dur)
            return;
        const a = g.a;
        neck?.remove();
        neck = document.createElement('div');
        neck.className = 'usa-lg-neck';
        neck.setAttribute('aria-hidden', 'true');
        const vertical = g.side === 'top' || g.side === 'bottom';
        const cx = a.left + a.width / 2;
        const cy = a.top + a.height / 2;
        if (vertical) {
            const top = g.side === 'bottom' ? a.top + a.height - 6 : g.y + g.h - 6;
            const bottom = g.side === 'bottom' ? g.y + 6 : a.top + 6;
            Object.assign(neck.style, { left: `${cx - 14}px`, top: `${top}px`, width: '28px', height: `${Math.max(4, bottom - top)}px` });
        }
        else {
            const left = g.side === 'right' ? a.left + a.width - 6 : g.x + g.w - 6;
            const right = g.side === 'right' ? g.x + 6 : a.left + 6;
            Object.assign(neck.style, { left: `${left}px`, top: `${cy - 14}px`, width: `${Math.max(4, right - left)}px`, height: '28px' });
            neck.setAttribute('data-h', '');
        }
        const host = panel.parentElement || document.body;
        host.append(neck);
        if (topLayer(neck)) {
            neck.setAttribute('popover', 'manual');
            try {
                neck.showPopover();
            }
            catch {
                /* not connected */
            }
        }
        const axis = vertical ? 'scaleY' : 'scaleX';
        const cross = vertical ? 'scaleX' : 'scaleY';
        const n = neck;
        const a1 = n.animate([
            { transform: `${axis}(0) ${cross}(.6)`, opacity: 1, offset: 0 },
            { transform: `${axis}(1) ${cross}(.9)`, opacity: 1, offset: 0.45 },
            { transform: `${axis}(1) ${cross}(.18)`, opacity: 0.9, offset: 0.7 },
            { transform: `${axis}(1) ${cross}(0)`, opacity: 0, offset: 1 },
        ], { duration: dur * 1.1, easing: 'ease-out', fill: 'forwards' });
        a1.onfinish = () => n.remove();
    };
    const items = () => Array.from(panel.querySelectorAll('[role="option"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[data-glass-item]'));
    const run = (opening) => {
        const [dOpen, dClose] = o.durations || durations(o.tempo ? o.tempo() : 'default');
        const g = place();
        const from = startClip(g);
        const pr = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
        const to = `inset(0px 0px 0px 0px round ${pr}px)`;
        if (anim && anim.playState === 'running') {
            // interrupted: play the same path the other way from where it is now
            anim.reverse();
            panel.toggleAttribute('data-ending', !opening);
            return;
        }
        if (!dOpen) {
            panel.style.clipPath = '';
            if (!opening)
                hide();
            return;
        }
        const dur = opening ? dOpen : dClose;
        const lift = g.side === 'top' ? 6 : g.side === 'bottom' ? -6 : 0;
        const frames = [
            { clipPath: from, transform: `translateY(${lift}px) scale(.98)`, opacity: o.mode === 'neck' ? 0.6 : 1 },
            { clipPath: to, transform: 'translateY(0) scale(1)', opacity: 1 },
        ];
        anim = panel.animate(opening ? frames : frames.slice().reverse(), { duration: dur, easing: opening ? SPRING_OUT : SOFT_OUT, fill: 'both' });
        panel.toggleAttribute('data-ending', !opening);
        if (opening) {
            showNeck(g, dur);
            items().forEach((it, i) => {
                it.style.setProperty('--glass-i', String(i));
                it.animate([{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], {
                    duration: dur * 0.6,
                    delay: Math.min(dur * 0.5, 40 + i * 28),
                    easing: SOFT_OUT,
                    fill: 'backwards',
                });
            });
        }
        const mine = anim;
        mine.onfinish = () => {
            if (anim !== mine)
                return;
            anim = null;
            if (panel.hasAttribute('data-ending'))
                hide();
            else {
                mine.cancel();
                panel.style.clipPath = '';
            }
        };
    };
    const hide = () => {
        anim?.cancel();
        anim = null;
        panel.removeAttribute('data-ending');
        panel.removeAttribute('data-open');
        if (topLayer(panel)) {
            try {
                panel.hidePopover();
            }
            catch {
                /* already hidden */
            }
        }
        panel.hidden = true;
        o.onHidden?.();
    };
    const within = (t) => panel.contains(t) || trigger.contains(t) || (o.inside ? o.inside().some((el) => el.contains(t)) : false);
    const onDoc = (e) => {
        const t = e.target;
        if (within(t))
            return;
        api.close('outside', false);
    };
    const onKey = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            api.close('escape', true);
        }
    };
    const onFocusOut = (e) => {
        const t = e.relatedTarget;
        if (!t || within(t))
            return;
        api.close('focus-out', false);
    };
    const onScroll = () => {
        if (open && !anim)
            place();
    };
    const api = {
        get isOpen() {
            return open;
        },
        open() {
            if (open)
                return;
            open = true;
            panel.hidden = false;
            if (topLayer(panel)) {
                try {
                    panel.showPopover();
                }
                catch {
                    /* not connected */
                }
            }
            panel.setAttribute('data-open', '');
            trigger.setAttribute('aria-expanded', 'true');
            run(true);
            offs = [];
            const on = (t, type, fn, opt) => {
                t.addEventListener(type, fn, opt);
                offs.push(() => t.removeEventListener(type, fn, opt));
            };
            if (o.light !== false) {
                on(document, 'pointerdown', onDoc, true);
                on(panel, 'focusout', onFocusOut);
            }
            on(panel, 'keydown', onKey);
            on(window, 'resize', onScroll);
            on(window, 'scroll', onScroll, true);
            o.onOpen?.();
        },
        close(reason = 'close', focusBack = true) {
            if (!open)
                return;
            open = false;
            offs.splice(0).forEach((f) => f());
            trigger.setAttribute('aria-expanded', 'false');
            run(false);
            if (focusBack)
                trigger.focus({ preventScroll: true });
            o.onClose?.(reason);
        },
        toggle() {
            if (open)
                api.close('toggle', true);
            else
                api.open();
        },
        place() {
            if (open)
                place();
        },
        dispose() {
            offs.splice(0).forEach((f) => f());
            anim?.cancel();
            neck?.remove();
            open = false;
        },
    };
    return api;
}
/**
 * Roving focus over `selector` inside `root`: arrows (vertical, or horizontal with `horizontal`), Home / End and
 * type-ahead move; Enter / Space call `activate`. Disabled items (`aria-disabled="true"` or `disabled`) are skipped.
 */
function rovingList(root, selector, listen, activate, opts = {}) {
    const items = () => Array.from(root.querySelectorAll(selector)).filter((el) => !el.closest('[hidden]') || el.closest('[hidden]') === null);
    const off = (el) => opts.skipDisabled !== false && (el.getAttribute('aria-disabled') === 'true' || el.disabled);
    let cur = -1;
    const focus = (i) => {
        const list = items();
        if (!list.length)
            return;
        cur = clamp(i, 0, list.length - 1);
        list.forEach((el, k) => (el.tabIndex = k === cur ? 0 : -1));
        list[cur].focus({ preventScroll: false });
    };
    let buf = '';
    let bufT = 0;
    listen(root, 'keydown', (e) => {
        const list = items();
        if (!list.length)
            return;
        const i = Math.max(0, list.indexOf(document.activeElement));
        const dis = list.map(off);
        const next = opts.horizontal ? ['ArrowRight'] : ['ArrowDown'];
        const prev = opts.horizontal ? ['ArrowLeft'] : ['ArrowUp'];
        if (opts.both) {
            next.push('ArrowRight', 'ArrowDown');
            prev.push('ArrowLeft', 'ArrowUp');
        }
        if (next.includes(e.key)) {
            e.preventDefault();
            focus(stepIndex(dis, i, 1, opts.wrap !== false));
        }
        else if (prev.includes(e.key)) {
            e.preventDefault();
            focus(stepIndex(dis, i, -1, opts.wrap !== false));
        }
        else if (e.key === 'Home') {
            e.preventDefault();
            focus(stepIndex(dis, -1, 1, false) < 0 ? 0 : dis.indexOf(false));
        }
        else if (e.key === 'End') {
            e.preventDefault();
            focus(dis.lastIndexOf(false));
        }
        else if (e.key === 'Enter' || e.key === ' ') {
            if (list.includes(document.activeElement)) {
                e.preventDefault();
                if (!off(list[i]))
                    activate(list[i], e);
            }
        }
        else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
            const now = Date.now();
            buf = now - bufT > 700 ? e.key : buf + e.key;
            bufT = now;
            const labels = list.map((el) => el.getAttribute('data-label') || el.textContent || '');
            const j = typeahead(labels, dis, buf.length > 1 ? i - 1 : i, buf);
            if (j >= 0) {
                e.preventDefault();
                focus(j);
            }
        }
    });
    return { items, focus, current: () => cur };
}
/* ------------------------------------------------------------- icons --------------------------------------------- */
/** Stroke icons on a 24 grid (Motionary's own drawings). */
const GLASS_ICONS = {
    play: 'M8 5.5v13l10.5-6.5z',
    pause: 'M8 5v14M16 5v14',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
    'arrow-up': 'M12 19V5M6 11l6-6 6 6',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    x: 'M6 6l12 12M18 6L6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
    dot: 'M12 12h.01',
    chevron: 'M9 6l6 6-6 6',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
    moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
    volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6',
    mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z',
    archive: 'M4 6h16v4H4zM5.5 10v8.5h13V10M10 14h4',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13',
    share: 'M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12',
    folder: 'M3.5 6.5h6l2 2h9v10h-17z',
    tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8h.01',
    mail: 'M3.5 6h17v12h-17zM4 6.5l8 6 8-6',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
    grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
    list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01',
    rows: 'M4 5h16v5H4zM4 14h16v5H4z',
    cursor: 'M5 4l6.5 16 2.3-6.7L20.5 11z',
    crop: 'M6 2.5V18h15.5M2.5 6H18v15.5',
    type: 'M5 6.5V4.5h14v2M12 4.5v15M9 19.5h6',
    layers: 'M12 3.5l9 5-9 5-9-5zM3 13l9 5 9-5',
    copy: 'M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4',
    branch: 'M6 3.5v11M6 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5c0 5-12 4-12 7',
    location: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    navigate: 'M20 4L4 11l7 2 2 7z',
    calendar: 'M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
    warning: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
    error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
    success: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
    zoomin: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M10.5 8v5M8 10.5h5',
    zoomout: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M8 10.5h5',
    heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
    sparkle: 'M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
    send: 'M4 12l16-8-6 16-2.5-6.5z',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1.5-2-3.5-2.4.6-1.6-1L14.5 4h-5L9 6.6l-1.6 1L5 7 3 10.5 5 12l-2 1.5L5 17l2.4-.6 1.6 1 .5 2.6h5l.5-2.6 1.6-1 2.4.6 2-3.5z',
};
/** An icon as an inline SVG (`aria-hidden`), or null for an unknown name. */
function glassIcon(name, size = 18) {
    const d = name ? GLASS_ICONS[name.trim().toLowerCase()] : undefined;
    if (!d)
        return null;
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(size));
    s.setAttribute('height', String(size));
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'usa-lg-icon');
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', name === 'play' ? 'currentColor' : 'none');
    if (name === 'dot')
        p.setAttribute('stroke-width', '6');
    p.setAttribute('stroke', 'currentColor');
    if (!p.getAttribute('stroke-width'))
        p.setAttribute('stroke-width', '1.8');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    s.append(p);
    return s;
}
/** A spinner (CSS turns it). */
function spinner() {
    const s = document.createElement('span');
    s.className = 'usa-lg-spin';
    s.setAttribute('aria-hidden', 'true');
    return s;
}
/** A check mark that draws itself (CSS animates the stroke). */
function checkMark(size = 18) {
    const s = glassIcon('check', size);
    s.classList.add('usa-lg-check');
    return s;
}
/** Split a label into letter spans (for labels that leave or arrive letter by letter); the text stays for readers. */
function letters(text) {
    const wrap = document.createElement('span');
    wrap.className = 'usa-lg-letters';
    wrap.setAttribute('aria-hidden', 'true');
    Array.from(text).forEach((ch, i) => {
        const s = document.createElement('span');
        s.textContent = ch === ' ' ? ' ' : ch;
        s.style.setProperty('--li', String(i));
        wrap.append(s);
    });
    return wrap;
}
/** Swap a label letter by letter: the old one leaves upward with a blur while the new one rises in. */
function swapLabel(slot, text, ms = 400) {
    if (slot.getAttribute('data-text') === text)
        return;
    slot.setAttribute('data-text', text);
    const sr = slot.querySelector('.usa-sr');
    if (sr)
        sr.textContent = text;
    const old = slot.querySelector('.usa-lg-letters');
    const next = letters(text);
    if (!old || base.prefersReducedMotion() || !ms) {
        old?.remove();
        slot.append(next);
        return;
    }
    const per = Math.min(28, ms / Math.max(4, text.length * 1.4));
    old.classList.add('usa-lg-out');
    Array.from(old.children).forEach((c, i) => c.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-40%)', filter: 'blur(3px)' }], { duration: ms * 0.45, delay: i * per * 0.5, easing: SOFT_IN, fill: 'forwards' }));
    slot.append(next);
    Array.from(next.children).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(45%)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: ms * 0.6, delay: ms * 0.2 + i * per, easing: SPRING_OUT, fill: 'backwards' }));
    setTimeout(() => old.remove(), ms + 80);
}
/** A label slot: letters for the eye, a hidden copy for readers. */
function labelSlot(text, cls = 'usa-lg-label') {
    const slot = document.createElement('span');
    slot.className = cls;
    slot.setAttribute('data-text', text);
    const sr = document.createElement('span');
    sr.className = 'usa-sr';
    sr.textContent = text;
    slot.append(sr, letters(text));
    return slot;
}
/* ------------------------------------------------------------- children ------------------------------------------ */
const KIDS = /*#__PURE__*/ new WeakMap();
/** The host's own child nodes, taken once (later mounts reuse them; the component moves them where it needs them). */
function keepChildren(host) {
    let k = KIDS.get(host);
    if (!k) {
        k = Array.from(host.childNodes);
        KIDS.set(host, k);
    }
    return k;
}
/**
 * Keep the host's own children out of sight while the glass is mounted: they move into a hidden holder (still in the
 * document, so form controls and their click handlers keep working) and come back when the element unmounts. Returns
 * the function that puts them back.
 */
function tuck(host) {
    const kids = keepChildren(host).filter((n) => n.parentNode === host);
    if (!kids.length)
        return () => undefined;
    const box = document.createElement('span');
    box.hidden = true;
    box.setAttribute('data-lg-kept', '');
    box.append(...kids);
    host.prepend(box);
    return () => {
        if (box.parentNode === host)
            box.replaceWith(...kids);
        else
            host.prepend(...kids);
    };
}
/** The plain text of the host's own children (taken once), trimmed and with runs of space collapsed. */
function keepText(host) {
    return keepChildren(host)
        .map((n) => n.textContent || '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}
/** Element children of the kept nodes matching `sel`. */
function keptElements(host, sel = '*') {
    return keepChildren(host).filter((n) => n.nodeType === 1 && n.matches(sel));
}

var css = "@property --lg-lit{syntax:'<number>';inherits:false;initial-value:0}:is(usa-glass-button,mo-glass-button,usa-glass-action-button,mo-glass-action-button,usa-glass-sweep,mo-glass-sweep,usa-glass-tabs,mo-glass-tabs,usa-glass-badge,mo-glass-badge,usa-glass-switch,mo-glass-switch,usa-glass-checkbox,mo-glass-checkbox,usa-glass-select,mo-glass-select,usa-glass-button-group,mo-glass-button-group,usa-glass-dropdown,mo-glass-dropdown,usa-glass-popover,mo-glass-popover,usa-glass-menu,mo-glass-menu,usa-glass-search,mo-glass-search,usa-glass-dialog,mo-glass-dialog,usa-glass-date-reel,mo-glass-date-reel){display:inline-block;vertical-align:middle;max-width:100%}:is(usa-glass-slide-confirm,mo-glass-slide-confirm,usa-glass-card,mo-glass-card,usa-glass-slider,mo-glass-slider,usa-glass-input,mo-glass-input,usa-glass-accordion,mo-glass-accordion){display:block;max-width:100%}:is(usa-glass-slide-confirm,mo-glass-slide-confirm){width:320px}:is(usa-glass-input,mo-glass-input){width:22rem}:is(usa-glass-accordion,mo-glass-accordion){width:400px}:is(usa-glass-slider,mo-glass-slider){width:280px}:is(usa-glass-toaster,mo-glass-toaster){display:contents}.usa-lg,.usa-lg-pop,.usa-lg-neck{--lg-ink:var(--usa-glass-ink,var(--mo-kit-ink,#0b0d12));--lg-paper:var(--usa-glass-paper,var(--mo-kit-paper,#ffffff));--lg-accent:var(--lg-color,var(--usa-glass-accent,var(--mo-kit-accent,#2456e8)));--lg-mute:color-mix(in srgb,var(--lg-ink) 56%,transparent);--lg-line:color-mix(in srgb,var(--lg-ink) 9%,transparent);--lg-hover:color-mix(in srgb,var(--lg-ink) 6%,transparent);--lg-spring:cubic-bezier(.3,1.35,.5,1);--lg-soft:cubic-bezier(.22,1,.36,1);--lg-breath:cubic-bezier(.45,0,.55,1);box-sizing:border-box;font:inherit;color:var(--lg-ink);-webkit-tap-highlight-color:transparent}.usa-lg *,.usa-lg *::before,.usa-lg *::after,.usa-lg-pop *,.usa-lg-pop *::before,.usa-lg-pop *::after{box-sizing:border-box}.usa-lg button,.usa-lg-pop button{font:inherit;color:inherit;-webkit-appearance:none;appearance:none;margin:0}.usa-lg :focus-visible,.usa-lg-pop :focus-visible,.usa-lg-pop:focus-visible{outline:2px solid var(--lg-accent);outline-offset:2px}.usa-lg .usa-sr,.usa-lg-pop .usa-sr{position:absolute !important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-lg-icon{display:block;flex:none}.usa-lg-glass{--lg-t:var(--lg-tint,.5);position:relative;isolation:isolate;border:0;background:color-mix(in srgb,var(--lg-paper) calc(var(--lg-t) * 56%),transparent);-webkit-backdrop-filter:blur(var(--lg-blur,3px)) saturate(1.6);backdrop-filter:blur(var(--lg-blur,3px)) saturate(1.6);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 80%,transparent),inset 0 -1px 1px color-mix(in srgb,#fff 30%,transparent),inset 0 0 0 .5px color-mix(in srgb,var(--lg-ink) 8%,transparent),0 1px 2px color-mix(in srgb,#0a1428 9%,transparent),0 12px 30px -14px color-mix(in srgb,#0a1428 34%,transparent)}.usa-lg-glass[data-lg=\"refract\"]{-webkit-backdrop-filter:var(--lg-filter) blur(var(--lg-blur,3px)) saturate(1.6);backdrop-filter:var(--lg-filter) blur(var(--lg-blur,3px)) saturate(1.6)}.usa-lg-glass[data-lg=\"frost\"]{-webkit-backdrop-filter:blur(max(var(--lg-blur,3px),10px)) saturate(1.6);backdrop-filter:blur(max(var(--lg-blur,3px),10px)) saturate(1.6)}.usa-lg-glass::before{content:\"\";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;padding:1px;background:linear-gradient(155deg,color-mix(in srgb,#fff 95%,transparent),color-mix(in srgb,#fff 14%,transparent) 38%,color-mix(in srgb,#fff 4%,transparent) 62%,color-mix(in srgb,#fff 62%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}.usa-lg-glass::after{content:\"\";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;background:radial-gradient(circle at var(--lg-px,50%) var(--lg-py,50%),color-mix(in srgb,#fff calc(var(--lg-lit) * 55%),transparent),transparent 62%),radial-gradient(120% 90% at var(--lg-hx,24%) var(--lg-hy,0%),color-mix(in srgb,#fff 34%,transparent),transparent 55%);transition:background-position .3s}.usa-lg-glass[data-lit]::after{animation:usa-lg-lit .7s var(--lg-soft)}@keyframes usa-lg-lit{0%{--lg-lit:0}18%{--lg-lit:1}100%{--lg-lit:0}}.usa-lg-glass[data-material=\"frosted\"]{--lg-blur:14px;--lg-t:var(--lg-tint,.72)}.usa-lg-glass[data-material=\"tinted\"]{background:color-mix(in srgb,var(--lg-accent) calc(var(--lg-tint,.6) * 100% + 30%),transparent);color:#fff;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 45%,transparent),inset 0 -1px 1px color-mix(in srgb,#000 12%,transparent),0 1px 2px color-mix(in srgb,var(--lg-accent) 30%,transparent),0 12px 28px -12px color-mix(in srgb,var(--lg-accent) 60%,transparent)}.usa-lg-glass[data-material=\"tinted\"]::before{background:linear-gradient(155deg,color-mix(in srgb,#fff 60%,transparent),transparent 45%,color-mix(in srgb,#fff 26%,transparent))}.usa-lg-face{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:0}.usa-lg-label{display:inline-grid;white-space:nowrap}.usa-lg-label>.usa-lg-letters{grid-area:1/1}.usa-lg-letters{display:inline-block;white-space:pre}.usa-lg-letters>span{display:inline-block;transition:opacity .28s var(--lg-soft),transform .32s var(--lg-spring),filter .28s;transition-delay:calc(var(--li,0) * 16ms)}.usa-lg-out{pointer-events:none}.usa-lg-spin{display:block;width:1em;height:1em;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:usa-lg-turn .7s linear infinite}@keyframes usa-lg-turn{to{transform:rotate(1turn)}}.usa-lg-check path{stroke-dasharray:24;stroke-dashoffset:24;stroke-width:2.4}@keyframes usa-lg-draw{to{stroke-dashoffset:0}}@keyframes usa-lg-breath{0%,100%{transform:scale(1)}40%{transform:scale(1.06)}}@keyframes usa-lg-shake{0%,100%{translate:0}20%,60%{translate:-3px}40%,80%{translate:3px}}@keyframes usa-lg-swell{0%{scale:1}35%{scale:1.07}100%{scale:1}}.usa-lg-kbd{margin-left:auto;padding:1px 6px;border-radius:6px;font:500 12px/18px inherit;font-family:inherit;color:var(--lg-mute);background:var(--lg-hover);white-space:nowrap}.usa-lg-field-label{font-size:13px;color:var(--lg-mute);padding-left:14px}.usa-lg-btn{--h:40px;display:inline-flex;align-items:center;justify-content:center;height:var(--h);min-width:var(--h);padding:0 calc(var(--h) * .44);border-radius:999px;font-size:15px;font-weight:500;letter-spacing:-.01em;cursor:pointer;user-select:none;-webkit-user-select:none;transform-origin:50% 55%;will-change:transform;touch-action:manipulation;white-space:nowrap}.usa-lg-btn[data-size=\"sm\"]{--h:32px;font-size:13px}.usa-lg-btn[data-size=\"lg\"]{--h:48px;font-size:16px}.usa-lg-btn[data-size=\"xl\"]{--h:64px;font-size:18px}.usa-lg-btn[data-icon-only]{padding:0;width:var(--h)}.usa-lg-btn:disabled{cursor:not-allowed;opacity:.5}.usa-lg-btn .usa-lg-spin{display:none;width:16px;height:16px}.usa-lg-btn[data-busy] .usa-lg-spin{display:block;position:absolute}.usa-lg-btn[data-busy] .usa-lg-face{opacity:0}.usa-lg-act{--h:40px;position:relative;display:inline-flex;align-items:center;gap:6px;vertical-align:middle}.usa-lg-act[data-size=\"sm\"]{--h:32px}.usa-lg-act[data-size=\"lg\"]{--h:48px}.usa-lg-act-btn{gap:0;transition:background-color .3s}.usa-lg-act-status{display:inline-grid;place-items:center;width:0;margin-left:0;opacity:0;transition:width .3s var(--lg-spring),margin .3s var(--lg-spring),opacity .2s}.usa-lg-act-status>*{grid-area:1/1}.usa-lg-act-status .usa-lg-spin{width:15px;height:15px;opacity:0}.usa-lg-act-status .usa-lg-check{opacity:0}.usa-lg-act-drop{display:grid;place-items:center;width:var(--h);height:var(--h);border-radius:50%;flex:none;transition:transform .45s var(--lg-spring),opacity .3s,margin .45s var(--lg-spring)}.usa-lg-act-bridge{position:absolute;right:calc(var(--h) - 4px);top:50%;width:14px;height:calc(var(--h) * .34);translate:0 -50%;border-radius:999px;background:color-mix(in srgb,var(--lg-accent) 80%,transparent);transition:transform .3s var(--lg-soft),opacity .2s;pointer-events:none}.usa-lg-act[data-state=\"idle\"] .usa-lg-act-drop{animation:usa-lg-breath 5.5s var(--lg-breath) infinite}.usa-lg-act[data-state=\"pending\"] .usa-lg-act-drop,.usa-lg-act[data-state=\"success\"] .usa-lg-act-drop{transform:translateX(calc(var(--h) * -1)) scale(.2);opacity:0;margin-left:calc(var(--h) * -1 - 6px)}.usa-lg-act:not([data-state=\"idle\"]):not([data-state=\"error\"]) .usa-lg-act-bridge{transform:scaleX(0);opacity:0}.usa-lg-act:not([data-state=\"idle\"]) .usa-lg-act-status{width:16px;margin-left:8px;opacity:1}.usa-lg-act[data-state=\"pending\"] .usa-lg-spin{opacity:1}.usa-lg-act[data-state=\"success\"] .usa-lg-check{opacity:1}.usa-lg-act[data-state=\"success\"] .usa-lg-check path{animation:usa-lg-draw .36s .05s var(--lg-soft) forwards}.usa-lg-act[data-state=\"success\"] .usa-lg-act-btn{animation:usa-lg-swell .5s var(--lg-spring)}.usa-lg-act[data-state=\"error\"] .usa-lg-act-btn{animation:usa-lg-shake .32s linear}.usa-lg-act[data-state=\"error\"] .usa-lg-act-status{width:0;margin:0;opacity:0}.usa-lg-lean{position:fixed;inset:0;z-index:2147482999;pointer-events:none;background:radial-gradient(circle at var(--x) var(--y),transparent 0 36px,color-mix(in srgb,#0a1428 6%,transparent) 60%);animation:usa-lg-fade .4s var(--lg-soft)}.usa-lg-lean-ring{position:absolute;left:var(--x);top:var(--y);width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--lg-accent,#2456e8) 50%,transparent);animation:usa-lg-ring 1.4s var(--lg-soft,ease-out) infinite}@keyframes usa-lg-ring{from{transform:scale(.5);opacity:.9}to{transform:scale(1.6);opacity:0}}@keyframes usa-lg-fade{from{opacity:0}}.usa-lg-sweep-sky{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;view-transition-name:usa-lg-sweep}.usa-lg-tabs{--h:40px;--pad:4px;position:relative;display:inline-flex;align-items:stretch;height:var(--h);padding:var(--pad);border-radius:999px;gap:0;--lg-t:var(--lg-tint,.4)}.usa-lg-tabs[data-size=\"sm\"]{--h:32px;--pad:3px}.usa-lg-tabs[data-size=\"lg\"]{--h:48px;--pad:5px}.usa-lg-tabs[data-vertical]{flex-direction:column;height:auto;width:auto;border-radius:22px}.usa-lg-tabs-lens{position:absolute;top:var(--pad);bottom:var(--pad);left:0;border-radius:999px;pointer-events:none;z-index:0;transform-origin:50% 50%;--lg-t:calc(1.5 - var(--lens-q,0) * 1.3);--lg-tint:calc(1.5 - var(--lens-q,0) * 1.3)}.usa-lg-tabs[data-vertical] .usa-lg-tabs-lens{top:0;bottom:auto;left:var(--pad);right:var(--pad);border-radius:16px}.usa-lg-tabs-seg{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 14px;border:0;background:none;border-radius:999px;font-size:14px;font-weight:500;color:var(--lg-mute);cursor:pointer;white-space:nowrap;transition:color .25s;touch-action:none;user-select:none;-webkit-user-select:none}.usa-lg-tabs[data-size=\"sm\"] .usa-lg-tabs-seg{padding:0 11px;font-size:13px}.usa-lg-tabs[data-vertical] .usa-lg-tabs-seg{height:calc(var(--h) - var(--pad) * 2);justify-content:flex-start;border-radius:16px}.usa-lg-tabs-seg[aria-checked=\"true\"]{color:var(--lg-ink)}.usa-lg-tabs-seg:disabled{opacity:.4;cursor:not-allowed}.usa-lg-tabs-text:empty{display:none}.usa-lg-tabs[data-drag] .usa-lg-tabs-seg{cursor:grabbing}.usa-lg-badge{position:relative;display:inline-block;height:24px;border-radius:999px;overflow:hidden;vertical-align:middle;color:#f26a00;isolation:isolate}.usa-lg-badge-skin{position:absolute;inset:0;border-radius:inherit;z-index:0;background:color-mix(in srgb,currentColor 12%,color-mix(in srgb,var(--lg-paper) calc(var(--lg-tint,.82) * 100%),transparent))}.usa-lg-badge-track{position:absolute;inset:0;z-index:1;display:flex;align-items:center;white-space:nowrap;will-change:transform;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}.usa-lg-badge-unit{display:inline-flex;align-items:center;gap:6px;padding:0 4px 0 6px;font-size:12px;font-weight:650;letter-spacing:.01em}.usa-lg-badge-dot{display:block;width:4px;height:4px;border-radius:50%;font-style:normal}.usa-lg-badge-still{display:block;width:100%;text-align:center;font-size:12px;font-weight:650}.usa-lg-badge[data-still] .usa-lg-badge-track{justify-content:center;-webkit-mask:none;mask:none}.usa-lg-slide{--h:48px;--inset:4px;--thumb:calc(var(--h) - var(--inset) * 2);--tw:calc(var(--thumb) * 1.35);position:relative;display:flex;align-items:center;width:100%;height:var(--h);border-radius:999px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:color-mix(in srgb,var(--lg-ink) 7%,var(--lg-paper));box-shadow:inset 0 1px 2px color-mix(in srgb,var(--lg-ink) 10%,transparent),inset 0 0 0 .5px var(--lg-line)}.usa-lg-slide[data-size=\"sm\"]{--h:40px}.usa-lg-slide[data-size=\"lg\"]{--h:56px}.usa-lg-slide[data-size=\"xl\"]{--h:96px;--inset:6px;--tw:calc(var(--thumb) * 1.5)}.usa-lg-slide[aria-disabled=\"true\"]{opacity:.5}.usa-lg-slide-fill{position:absolute;left:0;top:0;bottom:0;border-radius:inherit;background:var(--lg-accent);width:calc(var(--inset) * 2 + var(--tw) + (100% - var(--tw) - var(--inset) * 2) * var(--p,0));opacity:calc(.25 + var(--p,0) * .75)}.usa-lg-slide[data-mirror] .usa-lg-slide-fill{left:auto;right:0}.usa-lg-slide[data-nofill] .usa-lg-slide-fill{display:none}.usa-lg-slide-label{position:absolute;inset:0;display:grid;place-items:center;padding:0 calc(var(--tw) + var(--inset) * 3);font-size:15px;font-weight:500;color:var(--lg-mute);pointer-events:none;opacity:calc(1 - var(--p,0) * 1.6)}.usa-lg-slide[data-size=\"xl\"] .usa-lg-slide-label{font-size:22px}.usa-lg-slide[data-shimmer][data-state=\"idle\"] .usa-lg-slide-label{background:linear-gradient(100deg,var(--lg-mute) 0 40%,var(--lg-ink) 50%,var(--lg-mute) 60% 100%) 100% 0 / 260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-lg-shimmer 2.75s linear infinite}@keyframes usa-lg-shimmer{to{background-position:-60% 0}}.usa-lg-slide:not([data-state=\"idle\"]):not([data-state=\"drag\"]) .usa-lg-slide-label{opacity:1;color:#fff;padding:0 var(--h)}.usa-lg-slide[data-nofill]:not([data-state=\"idle\"]):not([data-state=\"drag\"]) .usa-lg-slide-label{color:var(--lg-ink)}.usa-lg-slide-thumb{position:absolute;left:var(--inset);top:var(--inset);z-index:2;display:grid;place-items:center;width:var(--tw);height:var(--thumb);border-radius:999px;cursor:grab;--lg-tint:1.4;color:var(--lg-accent);touch-action:none}.usa-lg-slide[data-mirror] .usa-lg-slide-thumb{left:auto;right:var(--inset)}.usa-lg-slide[data-state=\"drag\"] .usa-lg-slide-thumb{cursor:grabbing;--lg-tint:.55}.usa-lg-slide-thumb>*{grid-area:1/1;transition:opacity .2s,transform .3s var(--lg-spring)}.usa-lg-slide-thumb .usa-lg-spin{width:18px;height:18px;opacity:0}.usa-lg-slide-thumb .usa-lg-check{opacity:0}.usa-lg-slide[data-state=\"pending\"] .usa-lg-slide-icon,.usa-lg-slide[data-state=\"success\"] .usa-lg-slide-icon{opacity:0;transform:scale(.4)}.usa-lg-slide[data-state=\"pending\"] .usa-lg-spin{opacity:1}.usa-lg-slide[data-state=\"success\"] .usa-lg-check{opacity:1}.usa-lg-slide[data-state=\"success\"] .usa-lg-check path{animation:usa-lg-draw .36s .05s var(--lg-soft) forwards}.usa-lg-slide[data-state=\"error\"]{animation:usa-lg-shake .32s linear}.usa-lg-slide[data-state=\"error\"] .usa-lg-slide-fill{background:#e5484d}.usa-lg-slide:focus-visible{outline:2px solid var(--lg-accent);outline-offset:2px}.usa-lg-card{display:block;border-radius:var(--lg-radius,28px);padding:var(--lg-pad,20px);--lg-t:var(--lg-tint,.62)}.usa-lg-card[data-material=\"frosted\"]{--lg-blur:max(var(--lg-blur,3px),14px)}.usa-lg-card-body{position:relative}.usa-lg-slider{--th:12px;--kh:max(24px,calc(var(--th) + 12px));display:grid;gap:10px;width:100%}.usa-lg-slider[data-size=\"sm\"]{--th:8px}.usa-lg-slider[data-size=\"lg\"]{--th:18px}.usa-lg-slider[data-size=\"xl\"]{--th:26px}.usa-lg-slider[data-disabled]{opacity:.5;pointer-events:none}.usa-lg-slider-head{display:flex;justify-content:space-between;align-items:baseline;font-size:14px}.usa-lg-slider-name{font-weight:500}.usa-lg-slider-value{color:var(--lg-mute);font-variant-numeric:tabular-nums}.usa-lg-slider-row{display:flex;align-items:center;gap:10px}.usa-lg-slider-end{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:none;color:var(--lg-mute);cursor:pointer;flex:none}.usa-lg-slider-end:hover{background:var(--lg-hover);color:var(--lg-ink)}.usa-lg-slider-track{position:relative;flex:1;height:var(--th);margin:calc((var(--kh) - var(--th)) / 2) 0;border-radius:999px;cursor:pointer;touch-action:none;background:color-mix(in srgb,var(--lg-ink) 10%,transparent);box-shadow:inset 0 1px 1px color-mix(in srgb,var(--lg-ink) 8%,transparent)}.usa-lg-slider-fill{position:absolute;left:0;top:0;bottom:0;width:calc(var(--f,0) * 100%);border-radius:inherit;background:var(--lg-accent)}.usa-lg-slider-thumb{position:absolute;top:50%;left:calc(var(--f,0) * 100%);width:calc(var(--kh) * 1.55);height:var(--kh);border-radius:999px;translate:calc(-50% + var(--over,0) * 1px) -50%;scale:calc(1 + var(--lens,0) * .32) calc(1 + var(--lens,0) * .32);--lg-tint:calc(1.4 - var(--lens,0) * 1.1);--lg-t:calc(1.4 - var(--lens,0) * 1.1);cursor:grab;touch-action:none}.usa-lg-slider[data-held] .usa-lg-slider-thumb{cursor:grabbing}.usa-lg-switch,.usa-lg-check-row{display:inline-flex;align-items:center;gap:12px;cursor:pointer;user-select:none;-webkit-user-select:none;vertical-align:middle}.usa-lg-switch{flex-direction:row-reverse;justify-content:flex-end}.usa-lg-switch[data-disabled],.usa-lg-check-row[data-disabled]{opacity:.5;cursor:not-allowed}.usa-lg-switch-text{display:grid;gap:2px;line-height:1.25}.usa-lg-switch-text:empty{display:none}.usa-lg-switch-label{font-size:15px}.usa-lg-switch-desc{font-size:13px;color:var(--lg-mute)}.usa-lg-switch-track{--s:28px;--w:calc(var(--s) * 1.8);position:relative;flex:none;width:var(--w);height:var(--s);padding:0;border:0;border-radius:999px;cursor:inherit;touch-action:none;background:color-mix(in srgb,var(--lg-ink) 14%,var(--lg-paper));box-shadow:inset 0 1px 2px color-mix(in srgb,var(--lg-ink) 12%,transparent)}.usa-lg-switch[data-size=\"sm\"] .usa-lg-switch-track{--s:22px}.usa-lg-switch[data-size=\"lg\"] .usa-lg-switch-track{--s:36px}.usa-lg-switch-fill{position:absolute;inset:0;border-radius:inherit;background:var(--lg-accent);opacity:clamp(0,var(--p,0),1)}.usa-lg-switch-knob{position:absolute;top:2px;left:2px;width:calc(var(--s) - 4px);height:calc(var(--s) - 4px);border-radius:999px;translate:calc(var(--p,0) * (var(--w) - var(--s))) 0;scale:calc(1 + var(--lens,0) * .55) calc(1 + var(--lens,0) * .4);--lg-tint:calc(1.6 - var(--lens,0) * 1.3);--lg-t:calc(1.6 - var(--lens,0) * 1.3)}.usa-lg-check-box{--s:22px;position:relative;display:grid;place-items:center;flex:none;width:var(--s);height:var(--s);padding:0;border-radius:calc(var(--s) * .3);cursor:inherit;scale:var(--k,1);--lg-tint:1.1;color:#fff}.usa-lg-check-row[data-size=\"sm\"] .usa-lg-check-box{--s:18px}.usa-lg-check-row[data-size=\"lg\"] .usa-lg-check-box{--s:28px}.usa-lg-check-row[data-shape=\"circle\"] .usa-lg-check-box{border-radius:50%}.usa-lg-check-fill{position:absolute;inset:0;border-radius:inherit;background:var(--lg-accent);opacity:0;scale:.4;transition:opacity .2s,scale .35s var(--lg-spring)}.usa-lg-check-row:is([data-on],[data-mixed]) .usa-lg-check-fill{opacity:1;scale:1}.usa-lg-check-box .usa-lg-check{position:relative;width:calc(var(--s) * .72);height:calc(var(--s) * .72)}.usa-lg-check-box .usa-lg-check path{transition:stroke-dashoffset .3s .05s var(--lg-soft)}.usa-lg-check-row[data-on] .usa-lg-check-box .usa-lg-check path{stroke-dashoffset:0}.usa-lg-check-bar{position:absolute;width:50%;height:2px;border-radius:2px;background:#fff;opacity:0}.usa-lg-check-row[data-mixed] .usa-lg-check-bar{opacity:1}.usa-lg-check-row:not([data-on]) .usa-lg-check-box .usa-lg-check{opacity:0}.usa-lg-select{--h:48px;display:inline-grid;gap:6px;width:var(--lg-w,16rem);max-width:100%}.usa-lg-select[data-size=\"sm\"]{--h:40px}.usa-lg-select[data-size=\"lg\"]{--h:56px}.usa-lg-select-field{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;height:var(--h);padding:0 14px 0 18px;border-radius:999px;font-size:15px;cursor:pointer;text-align:left;--lg-t:var(--lg-tint,.9)}.usa-lg-select-field:disabled{opacity:.5;cursor:not-allowed}.usa-lg-select-value{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usa-lg-select[data-empty] .usa-lg-select-value{color:var(--lg-mute)}.usa-lg-select-chev{display:grid;place-items:center;color:var(--lg-mute);rotate:90deg;transition:rotate .35s var(--lg-spring)}[aria-expanded=\"true\"] .usa-lg-select-chev{rotate:-90deg}.usa-lg-pop{position:fixed;inset:auto;margin:0;border:0;padding:6px;color:var(--lg-ink);overflow:auto;transform-origin:var(--pop-ax,50%) var(--pop-ay,0);--lg-tint:.82;--lg-blur:16px}.usa-lg-pop[hidden]{display:none}.usa-lg-panel{border-radius:22px;min-width:12rem;max-height:min(70vh,24rem);overflow:auto;overscroll-behavior:contain;outline:none}.usa-lg-neck{position:fixed;inset:auto;margin:0;padding:0;border:0;border-radius:999px;pointer-events:none;transform-origin:50% 0;background:color-mix(in srgb,var(--lg-paper,#fff) 72%,transparent);-webkit-backdrop-filter:blur(10px) saturate(1.6);backdrop-filter:blur(10px) saturate(1.6);box-shadow:inset 0 0 0 .5px color-mix(in srgb,#0a1428 10%,transparent)}.usa-lg-neck[data-h]{transform-origin:0 50%}.usa-lg-item{display:flex;align-items:center;gap:10px;min-height:38px;padding:7px 10px;border-radius:14px;font-size:14px;line-height:1.25;cursor:pointer;outline:none;color:inherit;text-decoration:none;user-select:none;-webkit-user-select:none;transition:background-color .15s}.usa-lg-item:focus,.usa-lg-item:focus-visible{outline:none;background:var(--lg-hover)}.usa-lg-item[aria-disabled=\"true\"]{opacity:.4;cursor:default}.usa-lg-item[data-destructive]{color:#e5484d}.usa-lg-item>.usa-lg-icon{color:var(--lg-mute)}.usa-lg-item[data-destructive]>.usa-lg-icon{color:inherit}.usa-lg-item-text{display:grid;gap:1px;flex:1;min-width:0}.usa-lg-item-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.usa-lg-item-desc{font-size:12px;color:var(--lg-mute)}.usa-lg-item-tick{display:grid;color:var(--lg-accent);opacity:0;transition:opacity .2s}.usa-lg-option[aria-selected=\"true\"] .usa-lg-item-tick{opacity:1}.usa-lg-item-lead{display:grid;place-items:center;width:18px;flex:none;color:var(--lg-mute)}.usa-lg-item-lead:empty{display:none}.usa-lg-item[aria-checked] .usa-lg-item-lead{display:grid;color:var(--lg-accent)}.usa-lg-item[aria-checked=\"false\"] .usa-lg-item-lead>*{opacity:0}.usa-lg-item-sub{display:grid;margin-left:auto;color:var(--lg-mute)}.usa-lg-sep{height:1px;margin:5px 10px;background:var(--lg-line)}.usa-lg-menu-label{padding:8px 10px 3px;font-size:12px;font-weight:500;color:var(--lg-mute)}.usa-lg-menu{min-width:13rem}.usa-lg-menu-root{display:inline-block}.usa-lg-menu-btn{gap:6px}.usa-lg-menu-btn .usa-lg-select-chev{color:inherit;opacity:.6}.usa-lg-popover{display:inline-block}.usa-lg-popover[data-open] .usa-lg-pop-btn .usa-lg-letters>span{opacity:0;transform:translateY(-35%);filter:blur(3px)}.usa-lg-pop-pane{width:var(--lg-w,18rem);max-width:calc(100vw - 16px);padding:14px;border-radius:24px}.usa-lg-pop-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}.usa-lg-pop-title{font-size:15px;font-weight:600}.usa-lg-pop-x{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:none;color:var(--lg-mute);cursor:pointer;flex:none}.usa-lg-pop-x:hover,.usa-lg-pop-x[data-kind=\"solid\"]{background:var(--lg-hover);color:var(--lg-ink)}.usa-lg-pop-body{display:grid;gap:4px;font-size:14px}.usa-lg-pop-body>:is(button,a){display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:8px 12px;border:0;border-radius:14px;background:none;color:inherit;text-align:left;text-decoration:none;cursor:pointer}.usa-lg-pop-body>:is(button,a):hover{background:var(--lg-hover)}.usa-lg-pop-body>p{margin:0 0 6px;color:var(--lg-mute)}.usa-lg-group{--h:44px;--pad:4px;display:inline-flex;align-items:center;gap:2px;padding:var(--pad);border-radius:999px;--lg-t:var(--lg-tint,.62)}.usa-lg-group[data-size=\"sm\"]{--h:36px}.usa-lg-group[data-size=\"lg\"]{--h:52px}.usa-lg-group[data-vertical]{flex-direction:column;border-radius:calc(var(--h) / 2)}.usa-lg-group-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:calc(var(--h) - var(--pad) * 2);min-width:calc(var(--h) - var(--pad) * 2);padding:0 12px;border:0;border-radius:999px;background:none;font-size:14px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color .15s,padding .32s var(--lg-spring)}.usa-lg-group-btn:hover{background:var(--lg-hover)}.usa-lg-group-btn:active{background:color-mix(in srgb,var(--lg-ink) 10%,transparent)}.usa-lg-group-btn:disabled{opacity:.4;cursor:not-allowed}.usa-lg-group-btn[data-destructive]{color:#e5484d}.usa-lg-group-btn[data-icon-only]{padding:0}.usa-lg-group-btn[data-icon-only] .usa-lg-group-text{display:inline-block;max-width:0;opacity:0;overflow:hidden;margin-left:-6px;transition:max-width .32s var(--lg-spring),opacity .22s,margin .32s var(--lg-spring)}.usa-lg-group:not([data-reveal]) .usa-lg-group-btn[data-icon-only] .usa-lg-group-text{display:none}.usa-lg-group[data-reveal] .usa-lg-group-btn[data-icon-only]:is(:hover,:focus-visible){padding:0 12px}.usa-lg-group[data-reveal] .usa-lg-group-btn[data-icon-only]:is(:hover,:focus-visible) .usa-lg-group-text{max-width:9rem;opacity:1;margin-left:0}.usa-lg-group-sep{flex:none;width:1px;height:50%;margin:0 4px;background:var(--lg-line)}.usa-lg-group[data-vertical] .usa-lg-group-sep{width:60%;height:1px;margin:4px 0}.usa-lg-search{position:relative;display:grid;gap:8px;width:var(--lg-w,20rem);max-width:100%}.usa-lg-search-field{display:flex;align-items:center;gap:8px;height:46px;padding:0 8px 0 14px;border-radius:999px;--lg-t:var(--lg-tint,.9);cursor:text}.usa-lg-search[data-focus] .usa-lg-search-field{box-shadow:0 0 0 2px color-mix(in srgb,var(--lg-accent) 50%,transparent),0 12px 30px -14px color-mix(in srgb,#0a1428 34%,transparent)}.usa-lg-search-icon{display:grid;color:var(--lg-mute)}.usa-lg-search-box{position:relative;display:grid;flex:1;min-width:0}.usa-lg-search-box>*{grid-area:1/1}.usa-lg-search-input{width:100%;min-width:0;padding:0;border:0;background:none;outline:none;font:inherit;font-size:15px;color:var(--lg-ink);-webkit-appearance:none;appearance:none}.usa-lg-search-input::-webkit-search-cancel-button{display:none}.usa-lg-search-input:focus-visible{outline:none}.usa-lg-search-ghost{font-size:15px;white-space:pre;overflow:hidden;pointer-events:none;align-self:center}.usa-lg-search-typed{color:transparent}.usa-lg-search-rest{color:var(--lg-mute);opacity:.6}.usa-lg-search-chip{height:26px;padding:0 10px;border:0;border-radius:999px;background:var(--lg-accent);color:#fff;font-size:12px;font-weight:600;cursor:pointer;flex:none}.usa-lg-search-chip[hidden]{display:none}.usa-lg-search-clear{display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:var(--lg-hover);color:var(--lg-mute);cursor:pointer;flex:none;opacity:0;scale:.4;pointer-events:none;transition:opacity .2s,scale .35s var(--lg-spring)}.usa-lg-search:is([data-filled],[data-only]) .usa-lg-search-clear{opacity:1;scale:1;pointer-events:auto}.usa-lg-search-drops{display:flex;flex-wrap:wrap;gap:6px;max-height:0;padding:0 6px;transition:max-height .35s var(--lg-soft)}.usa-lg-search[data-drops] .usa-lg-search-drops{max-height:80px}.usa-lg-search-drop{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;opacity:0;translate:0 -16px;scale:.3;pointer-events:none;--lg-t:var(--lg-tint,.7);transition:opacity .25s calc(var(--i,0) * 60ms),translate .5s var(--lg-spring) calc(var(--i,0) * 60ms),scale .5s var(--lg-spring) calc(var(--i,0) * 60ms)}.usa-lg-search[data-drops] .usa-lg-search-drop{opacity:1;translate:0;scale:1;pointer-events:auto}.usa-lg-search-drop[aria-pressed=\"true\"]{background:var(--lg-accent);color:#fff}.usa-lg-search-results{position:absolute;left:0;right:0;top:52px;z-index:20;display:none;padding:6px;max-height:min(60vh,22rem);--lg-tint:.86;--lg-blur:16px}.usa-lg-search[data-drops] .usa-lg-search-results{top:96px}.usa-lg-search[data-open] .usa-lg-search-results{display:block;animation:usa-lg-grow .42s var(--lg-spring)}@keyframes usa-lg-grow{from{clip-path:inset(0 0 100% 0 round 22px);opacity:.6;translate:0 -6px}}.usa-lg-search-results .usa-lg-item[aria-selected=\"true\"]{background:var(--lg-hover)}.usa-lg-search-results .usa-lg-item{animation:usa-lg-in .3s var(--lg-soft) backwards;animation-delay:calc(var(--glass-i,0) * 24ms)}@keyframes usa-lg-in{from{opacity:0;translate:0 -4px}}.usa-lg-input{--h:46px;position:relative;display:grid;gap:6px;width:100%}.usa-lg-input[data-size=\"sm\"]{--h:38px}.usa-lg-input[data-size=\"lg\"]{--h:54px}.usa-lg-input-row{display:flex;gap:8px;align-items:center}.usa-lg-input-field{position:relative;display:flex;align-items:center;flex:1;min-width:0;height:var(--h);padding:0 40px 0 18px;border-radius:999px;--lg-blur:12px;--lg-t:var(--lg-tint,.8)}.usa-lg-input-field:focus-within{box-shadow:0 0 0 2px color-mix(in srgb,var(--lg-accent) 50%,transparent),0 12px 30px -14px color-mix(in srgb,#0a1428 34%,transparent)}.usa-lg-input-el{width:100%;min-width:0;padding:0;border:0;background:none;outline:none;font:inherit;font-size:15px;color:var(--lg-ink)}.usa-lg-input-el::placeholder{color:var(--lg-mute)}.usa-lg-input-el:focus-visible{outline:none}.usa-lg-input-el[aria-invalid=\"true\"]{caret-color:#e5484d}.usa-lg-input-field:has([aria-invalid=\"true\"]){box-shadow:0 0 0 2px color-mix(in srgb,#e5484d 55%,transparent)}.usa-lg-input-clear{position:absolute;right:10px;top:50%;display:grid;place-items:center;width:22px;height:22px;margin-top:-11px;padding:0;border-radius:50%;color:var(--lg-mute);cursor:pointer;opacity:0;scale:.3;pointer-events:none;transition:opacity .2s,scale .4s var(--lg-spring)}.usa-lg-input[data-filled] .usa-lg-input-clear{opacity:1;scale:1;pointer-events:auto}.usa-lg-input-btn{height:var(--h)}.usa-lg-input-msg{position:absolute;left:12px;top:calc(100% + 6px);z-index:5;padding:6px 12px;border-radius:999px;font-size:13px;color:#c4282d;--lg-tint:1.2;--lg-blur:10px;opacity:0;translate:0 -6px;scale:.9;pointer-events:none;transform-origin:18px 0;transition:opacity .2s,translate .4s var(--lg-spring),scale .4s var(--lg-spring)}.usa-lg-input[data-msg] .usa-lg-input-msg{opacity:1;translate:0;scale:1}.usa-lg-input-msg:empty{display:none}.usa-lg-dialog-root{display:inline-block}.usa-lg-dialog{position:fixed;inset:0;margin:auto;width:min(var(--lg-w,28rem),calc(100vw - 32px));height:fit-content;max-height:calc(100vh - 48px);padding:22px;border:0;border-radius:30px;color:var(--lg-ink);overflow:auto;--lg-tint:.88;--lg-blur:18px}.usa-lg-dialog:not([open]){display:none}.usa-lg-dialog::backdrop{background:color-mix(in srgb,#050608 30%,transparent);-webkit-backdrop-filter:blur(10.25px);backdrop-filter:blur(10.25px);animation:usa-lg-fade .3s var(--lg-soft)}.usa-lg-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.usa-lg-dialog-title{margin:0;font-size:19px;font-weight:600;letter-spacing:-.015em}.usa-lg-dialog-text{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--lg-mute)}.usa-lg-dialog-body{display:grid;gap:10px;margin-top:16px;font-size:14px}.usa-lg-dialog-body :is(button[data-close],a[data-close]){display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border:0;border-radius:999px;background:var(--lg-hover);color:var(--lg-ink);font-weight:500;cursor:pointer;text-decoration:none}.usa-lg-dialog-body :is(button,a)[data-primary]{background:var(--lg-accent);color:#fff}.usa-lg-dialog-body :is(button,a)[data-destructive]{background:#e5484d;color:#fff}.usa-lg-dialog-body .usa-lg-actions,.usa-lg-dialog-body>[data-actions]{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.usa-lg-dialog[data-variant=\"alert\"]{text-align:center}.usa-lg-dialog[data-variant=\"alert\"] .usa-lg-dialog-head{justify-content:center}.usa-lg-dialog[data-variant=\"alert\"] :is(.usa-lg-actions,[data-actions]){display:grid;grid-auto-flow:row;justify-content:stretch}.usa-lg-inline-card{display:inline-flex;align-items:center;gap:12px;padding:10px 18px 10px 10px;border-radius:22px;cursor:pointer;text-align:left}.usa-lg-inline-card .usa-lg-face{gap:12px;justify-content:flex-start}.usa-lg-inline-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--lg-accent);color:#fff;flex:none}.usa-lg-inline-text{display:grid;gap:2px}.usa-lg-inline-title{font-size:15px;font-weight:600}.usa-lg-inline-desc{font-size:13px;color:var(--lg-mute)}.usa-lg-dialog-root[data-open] .usa-lg-inline-card{opacity:0}.usa-lg-acc{display:block;width:100%}.usa-lg-acc[data-variant=\"list\"]{padding:4px;border-radius:24px;--lg-t:var(--lg-tint,.7)}.usa-lg-acc-item + .usa-lg-acc-item{border-top:1px solid var(--lg-line)}.usa-lg-acc-h{margin:0;font:inherit}.usa-lg-acc-head{display:flex;align-items:center;gap:10px;width:100%;padding:14px 16px;border:0;border-radius:18px;background:none;font-size:15px;font-weight:500;text-align:left;cursor:pointer}.usa-lg-acc-head:hover{background:var(--lg-hover)}.usa-lg-acc-chev{display:grid;margin-left:auto;color:var(--lg-mute);rotate:90deg;transition:rotate .45s var(--lg-spring)}.usa-lg-acc-head[aria-expanded=\"true\"] .usa-lg-acc-chev{rotate:-90deg}.usa-lg-acc-title{flex:1}.usa-lg-acc-region{overflow:hidden}.usa-lg-acc-inner{padding:0 16px 16px;font-size:14px;line-height:1.5;color:var(--lg-mute)}.usa-lg-acc-inner>:first-child{margin-top:0}.usa-lg-acc-inner>:last-child{margin-bottom:0}.usa-lg-acc[data-variant=\"tiles\"]{display:grid;gap:10px}.usa-lg-acc-tile{border-radius:18px;padding:2px;transition:scale .45s var(--lg-spring);--lg-t:var(--lg-tint,.7)}.usa-lg-acc-tile[data-open]{scale:1.015}.usa-lg-acc[data-variant=\"pills\"]{display:grid;gap:10px;justify-items:start}.usa-lg-acc-pills{display:flex;flex-wrap:wrap;gap:8px}.usa-lg-acc-pill{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 16px;border-radius:999px;font-size:14px;font-weight:500;cursor:pointer;transition:background-color .25s,color .25s,scale .45s var(--lg-spring)}.usa-lg-acc-pill[data-open]{background:var(--lg-accent);color:#fff;scale:1.04}.usa-lg-acc-stage{width:100%;max-width:400px;border-radius:24px;padding:16px 2px 2px;--lg-t:var(--lg-tint,.75)}.usa-lg-acc-stage:not([data-open]){display:none}.usa-lg-acc-stage .usa-lg-acc-region{transform-origin:50% 0}.usa-lg-toaster{position:fixed;z-index:2147482000;width:min(360px,calc(100vw - 32px));pointer-events:none;outline:none}.usa-lg-toaster[data-position$=\"right\"]{right:16px}.usa-lg-toaster[data-position$=\"left\"]{left:16px}.usa-lg-toaster[data-position$=\"center\"]{left:50%;translate:-50% 0}.usa-lg-toaster[data-position^=\"bottom\"]{bottom:16px}.usa-lg-toaster[data-position^=\"top\"]{top:16px}.usa-lg-toast-list{position:relative;margin:0;padding:0;list-style:none;height:var(--stack-h,0px);transition:height .35s var(--lg-soft)}.usa-lg-toast{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;gap:10px;padding:12px 12px 12px 14px;border-radius:20px;pointer-events:auto;touch-action:pan-y;--lg-tint:.9;--lg-blur:16px;transform:translate(var(--dx,0px),var(--y,0px)) scale(var(--s,1));opacity:var(--o,1);transform-origin:50% 100%;transition:transform .5s var(--lg-spring),opacity .3s}.usa-lg-toaster[data-position^=\"top\"] .usa-lg-toast{bottom:auto;top:0;transform-origin:50% 0}.usa-lg-toaster:not([data-expanded]) .usa-lg-toast{height:var(--fit,auto);overflow:hidden}.usa-lg-toast[data-behind]{pointer-events:none}.usa-lg-toast-icon{display:grid;place-items:center;width:22px;color:var(--lg-accent)}.usa-lg-toast[data-type=\"success\"] .usa-lg-toast-icon{color:#1f9d55}.usa-lg-toast[data-type=\"warning\"] .usa-lg-toast-icon{color:#d98a00}.usa-lg-toast[data-type=\"error\"] .usa-lg-toast-icon{color:#e5484d}.usa-lg-toast[data-type=\"loading\"] .usa-lg-toast-icon .usa-lg-spin{width:16px;height:16px;color:var(--lg-mute)}.usa-lg-toast-text{display:grid;gap:2px;min-width:0}.usa-lg-toast-title{font-size:14px;font-weight:600}.usa-lg-toast-desc{font-size:13px;color:var(--lg-mute)}.usa-lg-toast-action{height:28px;padding:0 12px;border:0;border-radius:999px;background:var(--lg-accent);color:#fff;font-size:13px;font-weight:500;cursor:pointer}.usa-lg-toast-x{display:grid;place-items:center;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:var(--lg-hover);color:var(--lg-mute);cursor:pointer}.usa-lg-toast-ring{position:absolute;inset:-20px;border-radius:40px;border:1.5px solid color-mix(in srgb,var(--lg-accent) 40%,transparent);pointer-events:none}.usa-lg-reel{display:inline-grid;gap:12px;padding:16px;border-radius:28px;min-width:17rem;--lg-t:var(--lg-tint,.8)}.usa-lg-reel-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:0 4px}.usa-lg-reel-label{font-size:14px;font-weight:600}.usa-lg-reel-read{font-size:13px;color:var(--lg-mute);font-variant-numeric:tabular-nums}.usa-lg-reel-drums{position:relative;display:flex;justify-content:center;gap:2px;height:180px;perspective:520px;-webkit-mask:linear-gradient(transparent,#000 26%,#000 74%,transparent);mask:linear-gradient(transparent,#000 26%,#000 74%,transparent)}.usa-lg-reel-lens{position:absolute;left:0;right:0;top:50%;height:36px;margin-top:-18px;border-radius:12px;pointer-events:none;z-index:0;--lg-tint:.55;animation:usa-lg-breath 5.5s var(--lg-breath) infinite}.usa-lg-reel-drum{position:relative;z-index:1;flex:none;width:calc(var(--chars,2) * .62em + 22px);height:100%;outline:none;cursor:grab;touch-action:none;transform-style:preserve-3d;font-size:17px;border-radius:12px;user-select:none;-webkit-user-select:none}.usa-lg-reel-drum:active{cursor:grabbing}.usa-lg-reel-drum:focus-visible{outline:none;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--lg-accent) 55%,transparent)}.usa-lg-reel-rail{position:absolute;left:0;right:0;top:50%;height:0;transform-style:preserve-3d}.usa-lg-reel-row{position:absolute;left:0;right:0;top:-18px;height:36px;line-height:36px;text-align:center;font-variant-numeric:tabular-nums;color:var(--lg-mute);backface-visibility:hidden;white-space:nowrap;will-change:transform}.usa-lg-reel-row[data-on]{color:var(--lg-ink);font-weight:600}.usa-lg-reel-row[hidden]{display:none}.usa-lg-reel-quick{display:flex;flex-wrap:wrap;gap:6px}.usa-lg-reel-pick{height:32px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;--lg-t:var(--lg-tint,.6)}@media (prefers-reduced-motion:reduce){.usa-lg *,.usa-lg-pop,.usa-lg-pop *,.usa-lg-neck,.usa-lg-lean,.usa-lg-lean *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;transition-delay:0s !important}.usa-lg-spin{animation:none;border-right-color:currentColor;opacity:.6}.usa-lg-check path{stroke-dashoffset:0}}";

exports.GLASS_ICONS = GLASS_ICONS;
exports.SOFT_IN = SOFT_IN;
exports.SOFT_OUT = SOFT_OUT;
exports.SPRING_OUT = SPRING_OUT;
exports.SWEEP_PALETTES = SWEEP_PALETTES;
exports.checkMark = checkMark;
exports.clamp = clamp;
exports.clampReel = clampReel;
exports.completion = completion;
exports.createPop = createPop;
exports.css = css;
exports.daysInMonth = daysInMonth;
exports.durations = durations;
exports.flickLanding = flickLanding;
exports.formatReel = formatReel;
exports.glassIcon = glassIcon;
exports.glassify = glassify;
exports.isMac = isMac;
exports.keepChildren = keepChildren;
exports.keepText = keepText;
exports.keptElements = keptElements;
exports.labelSlot = labelSlot;
exports.lensSample = lensSample;
exports.letters = letters;
exports.matchScore = matchScore;
exports.matchesShortcut = matchesShortcut;
exports.numIn = numIn;
exports.oneOf = oneOf;
exports.parseOptions = parseOptions;
exports.parseReel = parseReel;
exports.placePanel = placePanel;
exports.pressLight = pressLight;
exports.pull = pull;
exports.refractionOk = refractionOk;
exports.rovingList = rovingList;
exports.rubber = rubber;
exports.searchLayers = searchLayers;
exports.setGlassTempo = setGlassTempo;
exports.sheen = sheen;
exports.shortcutLabel = shortcutLabel;
exports.snapMinute = snapMinute;
exports.spinner = spinner;
exports.stackLook = stackLook;
exports.swapLabel = swapLabel;
exports.sweepColors = sweepColors;
exports.sweepEase = sweepEase;
exports.sweepPolygon = sweepPolygon;
exports.swipeDismiss = swipeDismiss;
exports.tempoOf = tempoOf;
exports.tuck = tuck;
exports.typeahead = typeahead;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-33-DKPMgjZF.cjs.map