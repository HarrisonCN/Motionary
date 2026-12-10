'use strict';

var base = require('./base-Gf7P220y.cjs');

// Small DOM helpers for the Liquid Glass port. The original components are React with
// Tailwind classes; here the same classes are kept, each behind the `mo:` prefix, so the
// kit's stylesheet (lg.css, generated from these files) styles them without touching the page.
/** Prefixes every class in `classes` with `mo:` (a class that already has it is kept). */
function tw(classes) {
    let out = '';
    for (const c of classes.split(/\s+/))
        if (c)
            out += (out ? ' ' : '') + (c.startsWith('mo:') ? c : 'mo:' + c);
    return out;
}
/** Sets a style property: custom properties with setProperty, the rest as camelCase keys. */
function css(el, style) {
    for (const k in style) {
        const v = style[k];
        if (k.startsWith('--')) {
            if (v === undefined || v === null || v === '')
                el.style.removeProperty(k);
            else
                el.style.setProperty(k, String(v));
        }
        else
            el.style[k] = v === undefined || v === null ? '' : typeof v === 'number' && !/^(opacity|zIndex|scale|flex|order|fontWeight|lineHeight)$/.test(k) ? `${v}px` : String(v);
    }
}
function apply(el, props) {
    if (!props)
        return;
    for (const k in props) {
        const v = props[k];
        if (v === undefined || v === null || v === false)
            continue;
        if (k === 'class')
            el.setAttribute('class', ((el.getAttribute('class') || '') + ' ' + tw(String(v))).trim());
        else if (k === 'className')
            el.setAttribute('class', ((el.getAttribute('class') || '') + ' ' + String(v)).trim());
        else if (k === 'style')
            css(el, v);
        else if (k.startsWith('on') && typeof v === 'function')
            el.addEventListener(k.slice(2).toLowerCase(), v);
        else
            el.setAttribute(k, v === true ? '' : String(v));
    }
}
function append(el, children) {
    for (const c of children)
        if (c !== null && c !== undefined && c !== false)
            el.append(typeof c === 'object' ? c : String(c));
}
/** An HTML element with Tailwind classes, attributes and children. */
function h(tag, props, ...children) {
    const el = document.createElement(tag);
    apply(el, props);
    append(el, children);
    return el;
}
const SVG_NS = 'http://www.w3.org/2000/svg';
/** An SVG element (attributes as written, camelCase SVG attributes given in their real case). */
function s(tag, props, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    apply(el, props);
    append(el, children);
    return el;
}
/** Text spelled out letter by letter, each letter rising out of a blur and the dark (`data-glass-letter`). */
function letters(text, animate = true) {
    const f = document.createDocumentFragment();
    const wrap = h('span', { 'aria-hidden': 'true' });
    Array.from(text).forEach((ch, i) => wrap.append(h('span', { ...(animate ? { 'data-glass-letter': '' } : {}), style: { '--glass-c': i } }, ch)));
    f.append(wrap, h('span', { class: 'sr-only' }, text));
    return f;
}
/**
 * GlassSwap (glass-layer.tsx) for plain DOM: shows `next` in `slot`. Plain text comes in letter by
 * letter; anything else rises in as one piece. `first`: nothing plays (what was there from the start).
 */
function swapInto(slot, next, first = false) {
    slot.replaceChildren();
    if (next === null || next === '')
        return;
    if (first)
        return void slot.append(typeof next === 'string' ? next : next);
    if (typeof next === 'string')
        return void slot.append(letters(next));
    slot.append(h('span', { 'data-glass-in': '', style: { display: 'inline-flex' } }, next));
}

// dom-snapshot — paints a DOM subtree into a Canvas2D context at its on-screen position.
//
// A WebGL lens cannot read the page's pixels, so glass that bends the page needs the
// page as a texture. This paints a good-enough picture of it: backgrounds (colours,
// gradients and images, with their size, position and repeat), rounded borders, text,
// inline SVG icons, canvases, images and video (with object-fit) and backdrop blur.
// Siblings are painted in CSS order: negative z-index, content, positioned, positive z-index.
// It is not a browser renderer: no shadows, conic gradients, masks, rotation or
// ::before/::after. An image from another origin is requested again with CORS; if its
// server does not allow that it is left out, because a canvas such an image has touched
// can never become a WebGL texture. Used by `material="clear"` glass, by GlassBadge and,
// through `drawAround`, for what every rim mirrors of the page around it.
//
// COPY THIS FILE VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass
const isVisibleColor$1 = (color) => !!color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color) && !/\/\s*0\)$/.test(color);
/** Splits on a separator that is not inside parentheses: "a(1, 2), b" → ["a(1, 2)", "b"]. */
function splitTop(text, separator) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '(')
            depth++;
        else if (ch === ')')
            depth--;
        else if (ch === separator && depth === 0) {
            parts.push(text.slice(start, i));
            start = i + 1;
        }
    }
    parts.push(text.slice(start));
    return parts.map((part) => part.trim()).filter(Boolean);
}
/** "40%" or "12px" of a span. */
const lengthOf = (token, span) => (token.endsWith('%') ? (span * parseFloat(token)) / 100 : parseFloat(token) || 0);
/** One axis of a CSS position ("25%", "12px", "right", "calc(100% - 8px)") inside `free` px of room. */
function along(token, free) {
    if (!token)
        return free / 2;
    const calc = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(token);
    if (calc)
        return (free * Number(calc[1])) / 100 + (calc[2] === '-' ? -1 : 1) * Number(calc[3]);
    if (/^-?[\d.]/.test(token))
        return lengthOf(token, free);
    return token === 'left' || token === 'top' ? 0 : token === 'right' || token === 'bottom' ? free : free / 2;
}
/** `background-position`, `object-position` and a gradient's `at …` as an offset into the free room. */
function placeOf(position, freeX, freeY) {
    let [a, b, c, d] = splitTop(position, ' ');
    // "right 10px bottom 20px": offsets measured from the named edges.
    if (d)
        return [a === 'right' ? freeX - along(b, freeX) : along(b, freeX), c === 'bottom' ? freeY - along(d, freeY) : along(d, freeY)];
    if (a === 'top' || a === 'bottom' || b === 'left' || b === 'right')
        [a, b] = [b, a];
    return [along(a, freeX), along(b, freeY)];
}
// ── Sources: loading, and keeping the canvas readable ────────────────────────
const verdicts = /*#__PURE__*/ new WeakMap();
/**
 * Is this source safe to draw? One image without CORS (or an SVG, in some browsers)
 * taints the whole canvas and WebGL can then no longer read it, so each source is
 * tried once on a 1×1 canvas first. `key` is whatever makes it a different picture.
 */
function isClean(source, key = '') {
    const known = verdicts.get(source);
    if (known && known.key === key)
        return known.ok;
    let ok = false;
    try {
        const probe = document.createElement('canvas');
        probe.width = probe.height = 1;
        const ctx = probe.getContext('2d', { willReadFrequently: true });
        if (ctx) {
            ctx.drawImage(source, 0, 0, 1, 1);
            ctx.getImageData(0, 0, 1, 1);
            ok = true;
        }
    }
    catch {
        // SecurityError: another origin without CORS. InvalidStateError: a broken image.
    }
    verdicts.set(source, { key, ok });
    return ok;
}
const waiting = new WeakMap();
/** True once the image can be drawn. Until then `onStale` is called when it arrives. */
function isLoaded(image, onStale) {
    if (image.complete)
        return image.naturalWidth > 0;
    if (!onStale)
        return false;
    let callbacks = waiting.get(image);
    if (!callbacks) {
        const pending = (callbacks = new Set());
        waiting.set(image, pending);
        image.addEventListener('load', () => {
            waiting.delete(image);
            pending.forEach((notify) => notify());
        }, { once: true });
    }
    callbacks.add(onStale);
    return false;
}
const isSameOrigin = (src) => {
    try {
        const url = new URL(src, location.href);
        return url.protocol === 'data:' || url.protocol === 'blob:' || url.origin === location.origin;
    }
    catch {
        return false;
    }
};
const copies = /*#__PURE__*/ new Map();
/** Our own copy of an image by URL: a CSS background, or an <img> the page loaded without CORS. */
function imageCopy(src) {
    let image = copies.get(src);
    if (!image) {
        if (copies.size > 200)
            copies.clear();
        image = new Image();
        if (!isSameOrigin(src))
            image.crossOrigin = 'anonymous';
        image.decoding = 'async';
        image.src = src;
        copies.set(src, image);
    }
    return image;
}
/** Draws an image or a video frame into its box the way `object-fit` and `object-position` place it. */
function drawFitted(ctx, source, sw, sh, box, radius, style) {
    const fit = style.objectFit;
    let w = box.w;
    let h = box.h;
    if (fit !== 'fill') {
        const contain = Math.min(box.w / sw, box.h / sh);
        const k = fit === 'cover' ? Math.max(box.w / sw, box.h / sh) : fit === 'none' ? 1 : fit === 'scale-down' ? Math.min(1, contain) : contain;
        w = sw * k;
        h = sh * k;
    }
    const [ox, oy] = placeOf(style.objectPosition, box.w - w, box.h - h);
    const clips = radius > 0 || w > box.w + 0.5 || h > box.h + 0.5;
    if (clips) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(box.x, box.y, box.w, box.h, radius);
        ctx.clip();
    }
    ctx.drawImage(source, box.x + ox, box.y + oy, w, h);
    if (clips)
        ctx.restore();
}
const svgCache = /*#__PURE__*/ new WeakMap();
/** Set when this browser treats an SVG image as unreadable: icons are then left out. */
let svgTaints = false;
/**
 * Draws an inline SVG as an image. Colours that come from classes are inlined first.
 * Built once per element and rebuilt when the colour, the cache key or the size
 * changes, so an animated SVG keeps its first frame instead of rebuilding every call.
 */
function drawSvg(ctx, svg, color, box, onStale, cacheKey) {
    if (svgTaints)
        return;
    const key = `${color}|${cacheKey}|${Math.round(box.w)}x${Math.round(box.h)}`;
    let entry = svgCache.get(svg);
    if (!entry || entry.key !== key) {
        const clone = svg.cloneNode(true);
        const originals = [svg, ...svg.querySelectorAll('*')];
        const clones = [clone, ...clone.querySelectorAll('*')];
        originals.forEach((original, i) => {
            const style = getComputedStyle(original);
            const target = clones[i];
            target.removeAttribute('class');
            target.style.fill = style.fill;
            target.style.stroke = style.stroke;
            target.style.animation = 'none';
        });
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        clone.setAttribute('width', String(box.w));
        clone.setAttribute('height', String(box.h));
        clone.style.color = color;
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
        entry = { key, image };
        svgCache.set(svg, entry);
    }
    if (!isLoaded(entry.image, onStale))
        return;
    if (isClean(entry.image))
        ctx.drawImage(entry.image, box.x, box.y, box.w, box.h);
    else
        svgTaints = true;
}
function parseStops(args, currentColor) {
    const stops = [];
    for (const arg of args) {
        const tokens = splitTop(arg, ' ');
        const positions = [];
        while (tokens.length && /^-?[\d.]+(%|px)$/.test(tokens[tokens.length - 1]))
            positions.unshift(tokens.pop());
        if (!tokens.length)
            continue; // a colour hint (a position alone) is skipped
        const color = tokens.join(' ').replace(/currentcolor/gi, currentColor);
        if (!positions.length)
            stops.push({ color, at: null, px: false });
        for (const position of positions)
            stops.push({ color, at: parseFloat(position), px: position.endsWith('px') });
    }
    return stops.length > 1 ? stops : null;
}
/** One layer of a computed `background-image`; null for what is not supported (conic gradients, image-set…). */
function parseImage(text, currentColor) {
    const url = /^url\((['"]?)(.*)\1\)$/.exec(text);
    if (url)
        return { kind: 'url', src: url[2] };
    const gradient = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(text);
    if (!gradient)
        return null;
    const repeating = !!gradient[1];
    const args = splitTop(gradient[3], ',');
    // The first argument is the direction or the shape, unless it is already a colour.
    // "in oklab" (the interpolation space) is dropped: canvas always blends in sRGB.
    const first = args[0] ?? '';
    const head = first.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, '').trim();
    const spaceOnly = head === '' && first !== '';
    if (gradient[2] === 'linear') {
        let angle = Math.PI;
        let corner = '';
        let isDirection = spaceOnly;
        if (/^to\s/.test(head)) {
            const v = /top/.test(head) ? 't' : /bottom/.test(head) ? 'b' : '';
            const hz = /left/.test(head) ? 'l' : /right/.test(head) ? 'r' : '';
            if (v && hz)
                corner = v + hz;
            else
                angle = { t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 }[v || hz] ?? Math.PI;
            isDirection = true;
        }
        else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(head)) {
            const n = parseFloat(head);
            angle = head.endsWith('turn') ? n * Math.PI * 2 : head.endsWith('grad') ? (n * Math.PI) / 200 : head.endsWith('rad') ? n : (n * Math.PI) / 180;
            isDirection = true;
        }
        const stops = parseStops(isDirection ? args.slice(1) : args, currentColor);
        return stops && { kind: 'linear', repeating, stops, angle, corner };
    }
    const isShape = spaceOnly || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(head);
    const [shape = '', at = 'center'] = isShape ? head.split(/\s*\bat\s+/) : [];
    const size = shape.match(/-?[\d.]+(px|%)/g) ?? [];
    const stops = parseStops(isShape ? args.slice(1) : args, currentColor);
    return (stops && {
        kind: 'radial',
        repeating,
        stops,
        circle: /circle/.test(shape) || size.length === 1,
        extent: /(closest|farthest)-(side|corner)/.exec(shape)?.[0] ?? 'farthest-corner',
        size,
        at,
    });
}
const parsed = /*#__PURE__*/ new Map();
function imagesOf(style) {
    const value = style.backgroundImage;
    const key = /currentcolor/i.test(value) ? `${value}|${style.color}` : value;
    let images = parsed.get(key);
    if (!images) {
        if (parsed.size > 300)
            parsed.clear();
        images = splitTop(value, ',').map((image) => parseImage(image, style.color));
        parsed.set(key, images);
    }
    return images;
}
/** A stop's colour at zero alpha. CSS fades in premultiplied colour, canvas does not, so "transparent" has to keep the hue next to it. */
function clearOf(color) {
    const legacy = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(color);
    if (legacy)
        return `rgba(${legacy[1]}, ${legacy[2]}, ${legacy[3]}, 0)`;
    const modern = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(color);
    return modern ? `${modern[1]} / 0)` : color;
}
/**
 * Resolves stop positions along a gradient line `length` px long. Returns the part of
 * the line the stops span (`from`..`to`, as fractions of it) and each stop inside that
 * part (0..1). `reach`: how far along the line the box extends (repeats cover it).
 */
function rampOf(stops, length, repeating, reach = 1) {
    const at = stops.map((stop) => (stop.at === null ? null : stop.px ? stop.at / Math.max(length, 1e-6) : stop.at / 100));
    if (at[0] === null)
        at[0] = 0;
    if (at[at.length - 1] === null)
        at[at.length - 1] = 1;
    for (let i = 1; i < at.length; i++) {
        if (at[i] === null) {
            // Stops without a position are spread evenly between their neighbours.
            let j = i;
            while (at[j] === null)
                j++;
            const a = at[i - 1];
            const b = Math.max(at[j], a);
            for (let k = i; k < j; k++)
                at[k] = a + ((b - a) * (k - i + 1)) / (j - i + 1);
        }
        at[i] = Math.max(at[i], at[i - 1]);
    }
    let list = [];
    stops.forEach((stop, i) => {
        const p = at[i];
        const before = stops[i - 1];
        const after = stops[i + 1];
        // A transparent stop becomes its neighbours' colours at zero alpha (see clearOf).
        const fades = !isVisibleColor$1(stop.color);
        const fromBefore = fades && !!before && isVisibleColor$1(before.color);
        const toAfter = fades && !!after && isVisibleColor$1(after.color);
        if (fromBefore)
            list.push([p, clearOf(before.color)]);
        if (toAfter)
            list.push([p, clearOf(after.color)]);
        if (!fromBefore && !toAfter)
            list.push([p, stop.color]);
    });
    let from = list[0][0];
    let to = list[list.length - 1][0];
    const period = to - from;
    if (repeating && period > 1e-4) {
        const first = Math.floor(-from / period);
        const count = Math.ceil((reach - from) / period) - first;
        if (count > 200)
            return null;
        const one = list;
        list = [];
        for (let k = first; k < first + count; k++)
            for (const [p, color] of one)
                list.push([p + k * period, color]);
        from += first * period;
        to = from + count * period;
    }
    // Stops that all share one position are a hard edge: keep the line a hair long, or canvas paints nothing.
    const span = Math.max(to - from, 0.02 / Math.max(length, 1e-6));
    return { from, to: from + span, stops: list.map(([p, color]) => [Math.min(1, Math.max(0, (p - from) / span)), color]) };
}
/** Fills (0, 0, w, h) with a CSS gradient. */
function fillGradient(ctx, gradient, w, h) {
    if (gradient.kind === 'linear') {
        let angle = gradient.angle;
        if (gradient.corner) {
            // "to top right": the line that puts the two neighbouring corners on the 50 % mark.
            const base = Math.atan2(h, w);
            angle = { tr: base, br: Math.PI - base, bl: Math.PI + base, tl: -base }[gradient.corner] ?? base;
        }
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        const length = Math.abs(w * sin) + Math.abs(h * cos);
        const ramp = rampOf(gradient.stops, length, gradient.repeating);
        if (!ramp)
            return;
        // The gradient line runs through the centre of the box.
        const x = (t) => w / 2 + sin * length * (t - 0.5);
        const y = (t) => h / 2 - cos * length * (t - 0.5);
        const fill = ctx.createLinearGradient(x(ramp.from), y(ramp.from), x(ramp.to), y(ramp.to));
        for (const [p, color] of ramp.stops)
            fill.addColorStop(p, color);
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, w, h);
        return;
    }
    const [cx, cy] = placeOf(gradient.at, w, h);
    const dx = [Math.abs(cx), Math.abs(w - cx)];
    const dy = [Math.abs(cy), Math.abs(h - cy)];
    const pick = gradient.extent.startsWith('closest') ? Math.min : Math.max;
    let rx = pick(...dx);
    let ry = pick(...dy);
    if (gradient.size.length) {
        rx = lengthOf(gradient.size[0], w);
        ry = gradient.size[1] ? lengthOf(gradient.size[1], h) : rx;
    }
    else if (gradient.circle)
        rx = ry = gradient.extent.endsWith('corner') ? Math.hypot(rx, ry) : pick(rx, ry);
    else if (gradient.extent.endsWith('corner')) {
        rx *= Math.SQRT2;
        ry *= Math.SQRT2;
    }
    if (rx < 0.01 || ry < 0.01)
        return;
    const ramp = rampOf(gradient.stops, rx, gradient.repeating, Math.hypot(Math.max(...dx) / rx, Math.max(...dy) / ry));
    if (!ramp)
        return;
    const inner = Math.max(0, rx * ramp.from);
    const fill = ctx.createRadialGradient(0, 0, inner, 0, 0, Math.max(rx * ramp.to, inner + 1e-3));
    for (const [p, color] of ramp.stops)
        fill.addColorStop(p, color);
    // An ellipse is a circle squeezed along y.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = fill;
    ctx.fillRect(-cx, (-cy * rx) / ry, w, (h * rx) / ry);
    ctx.restore();
}
/**
 * Paints an element's `background-image` layers. `area` is the box they are sized and
 * positioned in, `bounds` the part of it worth painting. The caller has clipped to the box.
 */
function paintBackgrounds(ctx, style, area, bounds, onStale) {
    const images = imagesOf(style);
    const sizes = splitTop(style.backgroundSize, ',');
    const positions = splitTop(style.backgroundPosition, ',');
    const repeats = splitTop(style.backgroundRepeat, ',');
    // The first layer is the top one: paint from the last.
    for (let n = images.length - 1; n >= 0; n--) {
        const image = images[n];
        if (!image)
            continue;
        let source = null;
        let tw = area.w;
        let th = area.h;
        if (image.kind === 'url') {
            source = imageCopy(image.src);
            if (!isLoaded(source, onStale) || !isClean(source))
                continue;
            tw = source.naturalWidth;
            th = source.naturalHeight;
        }
        // Tile size: gradients have no size of their own and fill the area.
        const size = sizes[n % sizes.length] ?? 'auto';
        if (size === 'cover' || size === 'contain') {
            const k = (size === 'cover' ? Math.max : Math.min)(area.w / tw, area.h / th);
            tw *= k;
            th *= k;
        }
        else {
            const [sw = 'auto', sh = 'auto'] = splitTop(size, ' ');
            const ratio = tw / th;
            if (sw !== 'auto')
                tw = lengthOf(sw, area.w);
            if (sh !== 'auto')
                th = lengthOf(sh, area.h);
            if (source && sw !== 'auto' && sh === 'auto')
                th = tw / ratio;
            if (source && sw === 'auto' && sh !== 'auto')
                tw = th * ratio;
        }
        if (!(tw >= 0.5 && th >= 0.5))
            continue;
        const [ox, oy] = placeOf(positions[n % positions.length] ?? '0% 0%', area.w - tw, area.h - th);
        const repeat = repeats[n % repeats.length] ?? 'repeat';
        const [repeatX, repeatY = repeatX] = repeat.split(' ');
        const tilesX = repeat !== 'repeat-y' && repeatX !== 'no-repeat';
        const tilesY = repeat !== 'repeat-x' && repeatY !== 'no-repeat';
        // Only the tiles that reach the visible part.
        const x0 = area.x + ox;
        const y0 = area.y + oy;
        const i0 = tilesX ? Math.floor((bounds.x - x0) / tw) : 0;
        const i1 = tilesX ? Math.floor((bounds.x + bounds.w - x0 - 0.01) / tw) : 0;
        const j0 = tilesY ? Math.floor((bounds.y - y0) / th) : 0;
        const j1 = tilesY ? Math.floor((bounds.y + bounds.h - y0 - 0.01) / th) : 0;
        // A very fine pattern blurs to nothing under glass: not worth hundreds of tiles.
        if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400)
            continue;
        try {
            for (let j = j0; j <= j1; j++) {
                for (let i = i0; i <= i1; i++) {
                    ctx.save();
                    ctx.translate(x0 + i * tw, y0 + j * th);
                    if (source)
                        ctx.drawImage(source, 0, 0, tw, th);
                    else
                        fillGradient(ctx, image, tw, th);
                    ctx.restore();
                }
            }
        }
        catch {
            // A colour this browser's canvas cannot parse: the layer is left out
            // (the gradient is built before anything else is saved, so one restore is owed).
            ctx.restore();
        }
    }
}
// ── Text and backdrop blur ───────────────────────────────────────────────────
/** Draws one text node line by line, where the page laid it out and in its own font. */
function drawText(ctx, node, style, originX, originY, lang, isVisible, range) {
    const raw = node.textContent ?? '';
    let text = raw.replace(/\s+/g, ' ').trim();
    if (!text)
        return;
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter((rect) => rect.width > 0.5);
    // No line of it shows: its font is not set up and nothing is measured.
    if (!lines.some(isVisible))
        return;
    // The page shows the transformed text. Upper and lower case follow the page's
    // language (Turkish i → İ); browsers capitalise without it.
    const transform = style.textTransform;
    if (transform === 'uppercase')
        text = text.toLocaleUpperCase(lang);
    else if (transform === 'lowercase')
        text = text.toLocaleLowerCase(lang);
    else if (transform === 'capitalize')
        text = text.replace(/(^|\s)(\S)/g, (_, gap, letter) => gap + letter.toUpperCase());
    const rtl = style.direction === 'rtl';
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ('letterSpacing' in ctx)
        ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = style.color;
    ctx.textBaseline = 'alphabetic';
    const metrics = ctx.measureText('Hgİş');
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    const space = ctx.measureText(' ').width;
    // Fill each line with as many words as fit (a single line takes them all).
    const words = text.split(' ');
    let next = 0;
    lines.forEach((rect, i) => {
        let line = '';
        if (i === lines.length - 1)
            line = words.slice(next).join(' ');
        else {
            while (next < words.length) {
                const candidate = line ? `${line} ${words[next]}` : words[next];
                if (line && ctx.measureText(candidate).width > rect.width + 1)
                    break;
                line = candidate;
                next++;
            }
        }
        if (!line || !isVisible(rect))
            return;
        // A leading space takes room only after an inline neighbour (not at the start of a
        // block): then the line box is wider than its words, and the text starts further in.
        const lead = i === 0 && !rtl && /^\s/.test(raw) && rect.width - ctx.measureText(line).width > space * 0.5 ? space : 0;
        const baseline = rect.top - originY + (rect.height - (ascent + descent)) / 2 + ascent;
        ctx.fillText(line, rect.left - originX + lead, baseline);
    });
}
let scratch;
/**
 * Blurs a box of the canvas in place (the counterpart of `backdrop-filter: blur()`).
 * Like CSS, only what is inside the box is blurred and its edge pixels repeat outwards,
 * so content next to a frosted bar does not bleed into it.
 */
function blurBackdrop(ctx, box, radius, blurPx) {
    const matrix = ctx.getTransform();
    const scale = matrix.a;
    // (A context may be scaled a hair differently each way: the engine fits a small picture to its canvas.)
    const scaleY = matrix.d;
    const left = Math.max(0, Math.floor(box.x * scale + matrix.e));
    const top = Math.max(0, Math.floor(box.y * scaleY + matrix.f));
    const w = Math.min(ctx.canvas.width, Math.ceil((box.x + box.w) * scale + matrix.e)) - left;
    const h = Math.min(ctx.canvas.height, Math.ceil((box.y + box.h) * scaleY + matrix.f)) - top;
    if (w < 1 || h < 1)
        return;
    const pad = Math.ceil(blurPx * scale * 3);
    scratch ?? (scratch = document.createElement('canvas'));
    scratch.width = w + 2 * pad;
    scratch.height = h + 2 * pad;
    const copy = scratch.getContext('2d');
    if (!copy)
        return;
    copy.imageSmoothingEnabled = false;
    copy.drawImage(ctx.canvas, left, top, w, h, pad, pad, w, h);
    copy.drawImage(scratch, pad, pad, 1, h, 0, pad, pad, h);
    copy.drawImage(scratch, pad + w - 1, pad, 1, h, pad + w, pad, pad, h);
    copy.drawImage(scratch, 0, pad, w + 2 * pad, 1, 0, 0, w + 2 * pad, pad);
    copy.drawImage(scratch, 0, pad + h - 1, w + 2 * pad, 1, 0, pad + h, w + 2 * pad, pad);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, radius);
    ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(left, top, w, h);
    ctx.filter = `blur(${blurPx * scale}px)`;
    ctx.drawImage(scratch, left - pad, top - pad);
    ctx.restore();
}
// ── The walk ─────────────────────────────────────────────────────────────────
/**
 * Where a child paints among its siblings (CSS 2.1 appendix E, per parent):
 * 0 negative z-index, 1 content in the flow, 2 positioned and stacking boxes, 3 positive z-index.
 */
function layerOf(style, inFlexOrGrid) {
    const positioned = style.position !== 'static';
    const z = (positioned || inFlexOrGrid) && style.zIndex !== 'auto' ? parseInt(style.zIndex, 10) || 0 : 0;
    if (z)
        return [z < 0 ? 0 : 3, z];
    const stacks = positioned ||
        style.opacity !== '1' ||
        style.transform !== 'none' ||
        style.filter !== 'none' ||
        style.isolation === 'isolate' ||
        (style.backdropFilter || 'none') !== 'none';
    return [stacks ? 2 : 1, 0];
}
/**
 * Paints `root` and everything inside it into `ctx`. The context must already be
 * scaled so that one unit is one CSS px. Boxes that clip their overflow clip their
 * children; fixed and sticky elements are painted last, on top.
 */
/** A computed `clip-path` of the `inset()` or `path()` kind as a canvas path; anything else is not clipped. */
function clipShape(value, box) {
    if (!value || value === 'none')
        return null;
    const path = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(value);
    if (path) {
        const shape = new Path2D();
        shape.addPath(new Path2D(path[1]), new DOMMatrix().translate(box.x, box.y));
        return shape;
    }
    const inset = /^inset\((.*)\)$/s.exec(value);
    if (!inset)
        return null;
    const [sides, round = ''] = inset[1].split(/\s+round\s+/);
    const length = (token, of) => (token.endsWith('%') ? (parseFloat(token) / 100) * of : parseFloat(token) || 0);
    const t = sides.trim().split(/\s+/);
    const top = length(t[0], box.h);
    const right = length(t[1] ?? t[0], box.w);
    const bottom = length(t[2] ?? t[0], box.h);
    const left = length(t[3] ?? t[1] ?? t[0], box.w);
    const w = Math.max(0, box.w - left - right);
    const h = Math.max(0, box.h - top - bottom);
    const shape = new Path2D();
    shape.roundRect(box.x + left, box.y + top, w, h, Math.min(round ? length(round.trim().split(/\s+/)[0], Math.min(w, h)) : 0, w / 2, h / 2));
    return shape;
}
const SIDES = ['Top', 'Right', 'Bottom', 'Left'];
/** The point as far past `p` as `q` is before it. */
const past = (p, q) => [2 * p[0] - q[0], 2 * p[1] - q[1]];
/** Screen-reader-only text (a 1 px square) and empty boxes: never painted. */
const isEmpty = (rect) => rect.width <= 0 || rect.height <= 0 || (rect.width <= 1 && rect.height <= 1);
let locale;
/** The page's language as a locale, worked out once for each value of `lang`. */
function localeOf(lang) {
    if (locale?.of === lang)
        return locale.is;
    let is;
    try {
        is = Intl.getCanonicalLocales(lang)[0];
    }
    catch {
        // Not a language tag: the default locale's rules apply.
    }
    locale = { of: lang, is };
    return is;
}
function drawDom(ctx, root, options) {
    const { origin, region, pinnedIn, skip, onStale, cacheKey = document.documentElement.className, found } = options;
    const originX = origin.left;
    const originY = origin.top;
    const deferred = [];
    const intersects = (rect) => !region || (rect.right > region.left && rect.left < region.right && rect.bottom > region.top && rect.top < region.bottom);
    const lang = localeOf(document.documentElement.lang);
    const range = document.createRange();
    const walk = (element, parentOpacity, isDeferred = false, style = getComputedStyle(element), measured) => {
        if (skip?.(element))
            return;
        if (style.display === 'none' || style.visibility === 'hidden')
            return;
        const opacity = parentOpacity * Number(style.opacity);
        if (opacity < 0.01)
            return;
        if (!isDeferred && element !== root && (style.position === 'fixed' || style.position === 'sticky')) {
            deferred.push({ element, opacity: parentOpacity });
            found?.pinned.push(element);
            return;
        }
        const drawChildren = () => {
            const inFlexOrGrid = /flex|grid/.test(style.display);
            const children = [];
            // What `content-visibility: hidden` or a closed <details> keeps out of sight still has its boxes:
            // none of it is painted (of a closed <details>, only its summary shows).
            if (style.contentVisibility === 'hidden')
                return;
            const summary = element instanceof HTMLDetailsElement && !element.open ? element.querySelector(':scope > summary') : undefined;
            for (const node of element.childNodes) {
                if (summary !== undefined && node !== summary)
                    continue;
                if (!(node instanceof Element)) {
                    children.push({ node, childStyle: null, layer: 1, z: 0 });
                    continue;
                }
                const childStyle = getComputedStyle(node);
                // Most siblings on the way down to the region lie outside it, and nothing of such a box is
                // painted (see `walk`): it is left out here, before its place among its siblings is worked
                // out, which takes most of what is read of an element. Kept whatever its box: an element
                // pinned to the viewport (it is met again at the end, and reported in `found`) and one
                // without a box of its own (`display: contents`).
                let rect;
                if (childStyle.position !== 'fixed' && childStyle.position !== 'sticky' && childStyle.display !== 'contents') {
                    rect = node.getBoundingClientRect();
                    if (isEmpty(rect) || !intersects(rect))
                        continue;
                }
                const [layer, z] = layerOf(childStyle, inFlexOrGrid);
                children.push({ node, childStyle, layer, z, rect });
            }
            // The sort is stable: within a layer, document order.
            children.sort((a, b) => a.layer - b.layer || a.z - b.z);
            for (const { node, childStyle, rect } of children) {
                if (childStyle)
                    walk(node, opacity, false, childStyle, rect);
                else if (node.nodeType === Node.TEXT_NODE) {
                    ctx.globalAlpha = opacity;
                    drawText(ctx, node, style, originX, originY, lang, intersects, range);
                }
            }
        };
        if (style.display === 'contents') {
            drawChildren();
            return;
        }
        // (Nothing on the page moves during a walk: a box measured among its siblings is still right.)
        const rect = measured ?? element.getBoundingClientRect();
        // Screen-reader-only text (a 1 px square) and empty boxes are not painted, a hairline is;
        // nothing outside the region is visited.
        if (isEmpty(rect) || !intersects(rect))
            return;
        if (found) {
            if (isDeferred)
                found.touched = true;
            else if (!found.loose) {
                // A transform from a stylesheet stays put (a centred box); one written inline is a script's, and may follow the scroll.
                const inline = element.style;
                found.loose =
                    style.animationName !== 'none' ||
                        (style.backgroundImage !== 'none' && style.backgroundAttachment.includes('fixed')) ||
                        (!!inline && !!(inline.transform || inline.translate || inline.rotate || inline.scale));
            }
        }
        const box = { x: rect.left - originX, y: rect.top - originY, w: rect.width, h: rect.height };
        // A `clip-path` (inset or path) cuts the box and everything inside it, as on screen.
        const shape = clipShape(style.clipPath, box);
        if (shape) {
            ctx.save();
            ctx.clip(shape);
        }
        try {
            paintBox(element, style, rect, box, opacity, drawChildren);
        }
        finally {
            if (shape)
                ctx.restore();
        }
    };
    const paintBox = (element, style, rect, box, opacity, drawChildren) => {
        const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, rect.width / 2, rect.height / 2);
        // Frosted veil (backdrop-filter: blur): blur what is already painted beneath it first,
        // otherwise text behind a translucent veil shows up sharp in the glass.
        const backdropBlur = /blur\(([\d.]+)px\)/.exec(style.backdropFilter);
        if (backdropBlur)
            blurBackdrop(ctx, box, radius, Number(backdropBlur[1]));
        ctx.globalAlpha = opacity;
        // `background-clip: text` paints the background inside the letters only: no box.
        const hasBox = style.backgroundClip !== 'text';
        if (hasBox && isVisibleColor$1(style.backgroundColor)) {
            ctx.beginPath();
            ctx.roundRect(box.x, box.y, box.w, box.h, radius);
            ctx.fillStyle = style.backgroundColor;
            ctx.fill();
        }
        if (hasBox && style.backgroundImage !== 'none') {
            // The part of the box inside the region: only the tiles that reach it are painted.
            const bounds = { ...box };
            if (region) {
                bounds.x = Math.max(box.x, region.left - originX);
                bounds.y = Math.max(box.y, region.top - originY);
                bounds.w = Math.min(box.x + box.w, region.right - originX) - bounds.x;
                bounds.h = Math.min(box.y + box.h, region.bottom - originY) - bounds.y;
            }
            // A fixed background is laid out in the viewport, whatever the element's box.
            const area = style.backgroundAttachment.includes('fixed') ? { x: -originX, y: -originY, w: innerWidth, h: innerHeight } : box;
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(box.x, box.y, box.w, box.h, radius);
            ctx.clip();
            paintBackgrounds(ctx, style, area, bounds, onStale);
            ctx.restore();
        }
        // Each side has its own width, style and colour: a divider is a box with one side.
        // (Most boxes have no border: one read of the four widths together says so.)
        if (style.borderWidth !== '0px') {
            const sides = SIDES.map((side) => ({ width: parseFloat(style[`border${side}Width`]) || 0, line: style[`border${side}Style`], color: style[`border${side}Color`] }));
            const [top, right, bottom, left] = sides.map((side) => side.width);
            const even = sides.every((side) => side.width === top && side.line === sides[0].line && side.color === sides[0].color);
            // The corners of the box and of what its border surrounds, clockwise from the top left.
            const outer = [[box.x, box.y], [box.x + box.w, box.y], [box.x + box.w, box.y + box.h], [box.x, box.y + box.h]];
            const inner = [[box.x + left, box.y + top], [box.x + box.w - right, box.y + top], [box.x + box.w - right, box.y + box.h - bottom], [box.x + left, box.y + box.h - bottom]];
            sides.forEach(({ width, line, color }, i) => {
                // Sides that are all alike are one outline, drawn once.
                if (!(width > 0) || line === 'none' || !isVisibleColor$1(color) || (even && i > 0))
                    return;
                ctx.save();
                ctx.beginPath();
                if (even)
                    ctx.roundRect(box.x + width / 2, box.y + width / 2, box.w - width, box.h - width, Math.max(0, radius - width / 2));
                else {
                    // A side of its own is a line down the middle of its band, longer than the band, cut where
                    // the band ends: on a mitre where it meets a neighbour, square where it has none. The cut is
                    // the band stretched to three times its depth, so that it takes nothing off the line's long edges.
                    const [a, b, c, d] = [outer[i], outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]];
                    if (radius > 0) {
                        ctx.roundRect(box.x, box.y, box.w, box.h, radius);
                        ctx.clip();
                        ctx.beginPath();
                    }
                    for (const [x, y] of [past(a, d), past(b, c), past(c, b), past(d, a)])
                        ctx.lineTo(x, y);
                    ctx.clip();
                    ctx.beginPath();
                    const from = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
                    const to = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
                    ctx.moveTo(...past(from, to));
                    ctx.lineTo(...past(to, from));
                }
                ctx.lineWidth = width;
                ctx.strokeStyle = color;
                ctx.setLineDash(line === 'dashed' ? [4, 3] : []);
                ctx.stroke();
                ctx.restore();
            });
        }
        if (element instanceof SVGSVGElement) {
            drawSvg(ctx, element, style.color, box, onStale, cacheKey);
            return;
        }
        if (element instanceof HTMLCanvasElement) {
            if (element.width && element.height && isClean(element))
                ctx.drawImage(element, box.x, box.y, box.w, box.h);
            return;
        }
        if (element instanceof HTMLImageElement) {
            const src = element.currentSrc || element.src;
            if (!src)
                return;
            // The element itself when the canvas stays readable, otherwise our own CORS copy.
            const image = element.complete && element.naturalWidth && isClean(element, src) ? element : imageCopy(src);
            if (isLoaded(image, onStale) && isClean(image, src))
                drawFitted(ctx, image, image.naturalWidth, image.naturalHeight, box, radius, style);
            return;
        }
        if (element instanceof HTMLVideoElement) {
            // The current frame; `live` glass follows the playback.
            if (element.readyState >= 2 && element.videoWidth && isClean(element, element.currentSrc))
                drawFitted(ctx, element, element.videoWidth, element.videoHeight, box, radius, style);
            return;
        }
        const clips = element !== root && style.overflow !== 'visible' && element !== document.body && element !== document.documentElement;
        if (clips) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(box.x, box.y, box.w, box.h, radius);
            ctx.clip();
        }
        drawChildren();
        if (clips)
            ctx.restore();
    };
    walk(root, 1);
    for (let i = 0; i < deferred.length; i++) {
        if (pinnedIn) {
            const rect = deferred[i].element.getBoundingClientRect();
            if (!(rect.right > pinnedIn.left && rect.left < pinnedIn.right && rect.bottom > pinnedIn.top && rect.top < pinnedIn.bottom))
                continue;
        }
        walk(deferred[i].element, deferred[i].opacity, true);
    }
    ctx.globalAlpha = 1;
}
/**
 * Paints what surrounds a box of the viewport, `reach` px past it on every side, with the box's
 * top-left on the context's origin: what a glass rim mirrors (`GlassLens.reflection`).
 */
function drawAround(ctx, root, box, reach, options) {
    drawDom(ctx, root, {
        ...options,
        origin: box,
        region: { left: box.left - reach, top: box.top - reach, right: box.left + box.width + reach, bottom: box.top + box.height + reach },
    });
}

// Liquid Glass engine — one shared WebGL2 context that draws every glass surface on the
// page and copies each result into the surface's own 2D <canvas>, so a page full of
// glass never hits the browser's WebGL context limit.
//
// Zero dependencies. A GLSL lens with tinted glass, a 1 px border, a frosted resting
// state, an opt-in gooey droplet and an opt-in frosted blur (cards). The rim mirrors what
// surrounds the glass: a colourful neighbour shows on the side that faces it.
//
// Cost model: the loop runs only while a spring moves, a surface is dirty or the
// cursor light changes; at rest it stops completely. Off-screen surfaces are not
// drawn, and neither is a frame that would come out exactly as the one on the canvas:
// nothing is asked of the GPU for it, and a frame that is drawn sends only what changed.
// `prefers-reduced-motion` freezes every spring at its target.
// If WebGL2 is missing or the context is lost, every surface falls back to plain CSS.
//
// COPY THIS FILE VERBATIM. Do not rewrite or "simplify" the shader: the look comes
// from the exact constants below. MIT — https://github.com/bilalgursen/liquid-glass
function stepSpring(s, target, { omega, zeta }, dt) {
    const d = s.x - target;
    if (zeta > 0.9995) {
        const b = s.v + omega * d;
        const e = Math.exp(-omega * dt);
        s.x = target + (d + b * dt) * e;
        s.v = (s.v - omega * b * dt) * e;
    }
    else {
        const wd = omega * Math.sqrt(1 - zeta * zeta);
        const b = (s.v + zeta * omega * d) / wd;
        const e = Math.exp(-zeta * omega * dt);
        const cos = Math.cos(wd * dt);
        const sin = Math.sin(wd * dt);
        const x = (d * cos + b * sin) * e;
        s.x = target + x;
        s.v = e * wd * (b * cos - d * sin) - zeta * omega * x;
    }
    // Thresholds scale with the target so pixel springs do not idle on an invisible tail.
    const scale = Math.max(1, Math.abs(target));
    const settled = Math.abs(s.x - target) < 5e-4 * scale && Math.abs(s.v) < 0.005 * scale;
    if (settled) {
        s.x = target;
        s.v = 0;
    }
    return !settled;
}
/**
 * The light of a press. The rule, kept here and applied by the engine:
 *
 * - A button is lit by GLOW: a press lets light in where it lands, the light holds a moment and
 *   fades as it spreads. A view says `button: true` and the engine does the rest (Button, Action
 *   Button and Button Group, through GlassLayer). The control of a surface that opens (GlassPopup)
 *   is a button too and brings the same light itself (`glow` on its lens), because there it goes
 *   on to open the surface.
 * - A surface is lit by LIGHT alone: a soft white light where the press lands, for as long as it
 *   is held. Every glass that is not a button is a surface: a card, a menu or a list that has
 *   opened, a lens, a thumb, a badge. Nothing asks for it; `pointerLight: false` on a lens opts out.
 * - A surface that holds choices also lights up around a choice pressed in it, with GLOW's
 *   `select` values: a wide, soft light that stays inside the glass. A choice is an option, a
 *   menu item, or anything marked `data-glass-item` or `data-glass-pick`. The engine does it for
 *   every surface (a menu, a submenu, a card with rows); the lists of a Select, a Dropdown Menu
 *   and a Popover bring the same light themselves (theirs leaves with the surface) and say
 *   `choices: false`.
 * - A button takes LIGHT too, beneath its GLOW. No light follows the pointer, and a pointer that
 *   only rests on the glass lights nothing.
 * - A button that swells by itself at the end of something (GlassLayer's `pulse`: an action that
 *   has succeeded) takes the same GLOW at its centre, as if pressed there once: the swell is a
 *   press nobody made, and it is lit as one. So is the thumb of a slide that has ended in a
 *   success. A surface that lands by itself (a lens arriving on an option, an accordion's item
 *   that opens) takes the soft light of a choice at its centre. The engine does all of it
 *   (`light`); a component says when it has landed, and never draws the light.
 *
 * A new component follows the rule by saying what it is: it never draws a light of its own.
 *
 * GLOW: a press lets light into the glass where it lands. The light paints nothing: it brightens what
 * is already there, keeping its colour (luminance L becomes L^(1 / (1 + amount)) at the centre,
 * so black stays black and white stays white). These are
 * the values for wider controls; GLOW_SMALL, below, holds the same set for small ones.
 */
const GLOW = {
    /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
    amount: 3.55,
    stack: 3,
    /**
     * A choice made inside an open surface: this much of a press, and a light of its own size. It
     * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
     * fades, both × the control's height) and it leaves as the surface starts back in.
     */
    select: 0.45,
    selectReach: 1.6,
    selectSpread: 1.2,
    /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
    selectLeave: 0.5,
    /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
    reach: 1.65,
    spread: 3,
    /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
    hold: 0.2,
    riseSpeed: 60,
    fadeSpeed: 5.5,
    spreadSpeed: 5,
    /**
     * The press that opens a surface: its light grows with the surface until it covers it whole
     * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
     * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
     */
    cover: 0.9,
    coverUntil: 0.1,
    coverFadeSpeed: 10,
    /** How much of the light spills past an open surface's edge (0 = none). */
    halo: 0.35,
};
/**
 * What the rim mirrors of the page around the glass. Each point of the rim looks outwards and
 * takes the colour of what it faces, where that differs from the surface the glass sits on: an
 * orange button above a control shows as an orange edge along its top. Only clear glass
 * mirrors: glass in its own colour (tinted, or a lens frosted over at rest) shows nothing.
 * These values are the look.
 */
const MIRROR = {
    /**
     * How much of a neighbour shows on the rim's line (1 at most: the line is the rim light's own,
     * as thin as the one that leans towards the cursor), and in the band that begins inside it.
     */
    line: 1,
    band: 0.7,
    /**
     * How deep that band goes: this × the glass's shorter half (or its reach, on taller glass).
     * The rim's edge looks `reach` far; the look shortens with depth and ends here, so a
     * neighbour's picture fills the band where it is near and thins out where the rim turns
     * away from it: a crescent on a round glass.
     */
    depth: 0.58,
    /** How fast the picture fades from the rim inwards, an exponent (1 = evenly, higher = it keeps closer to the rim). */
    fall: 1,
    /** How soft the picture is: the patch each point gathers, × the reach (0 = a sharp mirror). */
    soft: 1,
    /** How much more than its plain difference from the surface a neighbour counts. */
    gain: 1.8,
    /** How much a darker neighbour dims the rim (× the above; 0 = not at all). */
    dim: 0.65,
    /**
     * Glass that lies on a picture (a photo, a coloured block) mirrors what differs from that
     * picture, not from the page: what is under it shows through and is no neighbour, so the tint
     * covers the glass to its edge. The picture counts from this much difference from the page's
     * surface (0–1; below it, it is a neighbour's colour reaching in), and in full from `underFull`.
     */
    under: 0.08,
    underFull: 0.24,
    /** How far the rim's edge looks: this × the glass's height, between `reachMin` and `reachMax` px. */
    reach: 0.55,
    reachMin: 24,
    reachMax: 96,
    /** What a point gathers along its look: shares from its near part, from further out and from its far end. */
    near: 0.25,
    mid: 0.35,
    far: 0.4,
    /** The rim light's far side: its brightness (× the lit side's), and how much of the surroundings' colour it takes (0 = always white). */
    bounce: 0.6,
    tint: 1,
};
/**
 * The same light on a small control: a single icon, or a label of about five letters (up to
 * roughly twice as wide as it is tall, as in GOOEY). In between the two sets are blended. The
 * light stays close to the press there, comes up slower and holds until the surface is half open.
 */
const GLOW_SMALL = { ...GLOW, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 };
/**
 * The light of a glass lit once by itself and briefly (`light(view, { brief: true })`): the Tabs
 * lens as it lands, a Slide to Confirm thumb that has ended in success. It peaks at once, holds
 * barely and fades fast; these replace GLOW's timing for that one light, whatever the glass's size.
 */
const GLOW_BRIEF = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 };
/** The light on a morphing control (Popover): GLOW's, staying longer and adding up a little further. */
const MORPH_GLOW = { ...GLOW, stack: 3.5, hold: 0.5 };
const MORPH_GLOW_SMALL = { ...GLOW_SMALL, stack: MORPH_GLOW.stack, hold: MORPH_GLOW.hold };
/**
 * LIGHT, the light every glass takes under a press and the only one a surface takes (the rule is
 * above GLOW): glass lit from within, beginning where the press landed. A press (any
 * pointer, or Space / Enter on the focused control) brings it up, and it stays at that point of
 * the glass for as long as the press is held, wherever the pointer goes; let go, it sinks back.
 * It follows nothing, and a pointer that only rests on the glass lights nothing. It is white laid over the
 * glass: strongest at that point, falling off evenly to nothing at its radius, and it never
 * leaves the glass. Every glass takes it: the kit's controls, and a surface that opens
 * (GlassPopup), on top of its own light (GLOW). A lens that says `pointerLight: false` does not,
 * and `on: false` turns it off everywhere. The light and its numbers are those of Glass HQ's liquid-glass 0.0.2 (MIT,
 * https://github.com/Glass-HQ/liquid-glass). Read on every frame: do not tune them casually.
 */
const LIGHT = {
    /** How white the glass is under the pointer at full light (0–1): on a light page, and on a dark one. */
    strength: 0.3,
    strengthDark: 0.16,
    /** How much of the full light a press brings. */
    press: 1,
    /** The light's radius: `size ×` the glass's longer side, between `sizeMin` and `sizeMax` px. */
    size: 0.9,
    sizeMin: 36,
    sizeMax: 180,
    /** A press comes up in about `rise` seconds, overshooting a little (`riseBounce`: 0 = none), and sinks back in `fade` seconds, without bounce. */
    rise: 0.24,
    riseBounce: 0.2,
    fade: 0.42,
};
/** Every spring the kit uses. Hover width/height bounce out of phase: the glass wobbles like a drop. */
const SPRINGS = {
    press: { omega: 16, zeta: 0.6 },
    hoverX: { omega: 17, zeta: 0.42 },
    hoverY: { omega: 12, zeta: 0.34 },
    /** A droplet separating from the body: slow, one small overshoot. */
    dropletOut: { omega: 5, zeta: 0.72 },
    /** The droplet melting back in (pointer leaves or presses). */
    dropletIn: { omega: 13, zeta: 0.7 },
    /** A row of droplets budding off (BUD): the body pulling back, a droplet on its way out, and all of it going back in. */
    budBody: { omega: 9, zeta: 0.6 },
    budOut: { omega: 10.8, zeta: 0.75 },
    budIn: { omega: 31.46, zeta: 1 },
    /** A lens sliding to the newly selected option. */
    slide: { omega: 14, zeta: 0.75 },
    /** A dragged lens following the finger. */
    drag: { omega: 40, zeta: 0.999 },
};
/**
 * Glass that a held pointer pulls after itself: press it, drag away, and it follows a little way
 * through a rubber band, stretches along the pull and thins across it, then swings back like gel
 * when let go. It is for buttons: the engine does it for glass whose view says `pull: true`
 * (GlassLayer does, so Button, Action Button and Button Group; `pull={false}` there keeps one in
 * its place), the innermost one under the press, by moving and stretching its host (CSS
 * `translate` and `scale`, content included). The control of a surface that opens (GlassPopup:
 * Select, Dropdown Menu, Popover, Menu) is a button too while it is shut, and opens when the press
 * is let go on it. No other glass is pulled, and `on: false` here turns it off everywhere. The motion and its numbers are those of Glass HQ's liquid-glass 0.0.2 (MIT,
 * https://github.com/Glass-HQ/liquid-glass). Read on every frame: do not tune them casually.
 */
const PULL = {
    /**
     * Glass whose longer side is at most this (px) is small: it follows the pointer from the point
     * it was pressed at. Larger glass moves only once the pointer is past its edge, by how far past.
     */
    smallUntil: 72,
    /** The furthest the pull moves small glass, px: `smallReach + smallReachPerPx × its longer side`. */
    smallReach: 4,
    smallReachPerPx: 0.15,
    /** The same for larger glass, `reachMax` at most. */
    reach: 3,
    reachPerPx: 0.04,
    reachMax: 10,
    /** How fast the band stiffens: 0.55 is a scroll view's. */
    resistance: 0.55,
    /** Following the pointer takes `follow + followPerPx × the longer side` seconds, without bounce (larger glass is heavier). */
    follow: 0.18,
    followPerPx: 5e-4,
    /** Let go: back to rest in about `release` seconds, overshooting like gel (`releaseBounce`: 0 = none, towards 1 = more). */
    release: 0.5,
    releaseBounce: 0.42,
    /**
     * The stretch along one axis: `stretch × the pull ÷ the glass's size that way`, plus
     * `stretchPerSpeed ×` the pull's own speed and `stretchPerDrift ×` the speed the glass's place
     * on the page moves at (px/s). Small glass stretches by `smallStretchMax` at most, larger by
     * `stretchMax`. Across, the glass thins by the square root of the stretch.
     */
    stretch: 0.5,
    stretchPerSpeed: 7e-5,
    stretchPerDrift: 5e-5,
    smallStretchMax: 0.2,
    stretchMax: 0.12,
    /** The drift speed is smoothed in at this rate while held, and dies out at `driftOut` (per second). */
    driftIn: 12,
    driftOut: 10,
};
/**
 * Cohesion: the glass of two buttons that come near each other melts into one body, as two drops
 * of liquid do. Within reach the sides that face each other lean out, nearer still a bridge forms
 * between them, and it thins and lets go as they part, whatever brings them together: a pull, a
 * swell, the layout. It is for buttons: the engine does it for glass whose view says
 * `button: true` (GlassLayer's, so Button, Action Button and Button Group). A surface (a card, a
 * menu, a lens) never melts, and a button never melts into glass it sits inside. Each canvas
 * draws its own side of the bridge, up to the line where the two glasses are as near, and across
 * the bridge they share their looks (bevel, bend, tint, shadow), so the line does not show. Joined,
 * the light of a press on one runs on into the other (`light` says how much of it), as far as it
 * reaches (GLOW and LIGHT, measured from where the press landed). The shape is a smooth union of
 * the glasses' distance fields, the fusion of Liquid Glass Studio (MIT,
 * https://github.com/iyinchao/liquid-glass-studio). `on: false` turns it off everywhere. Read on
 * every frame: do not tune them casually.
 */
const COHESION = {
    on: true,
    /**
     * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
     * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
     * until the gap is half of it), and join into one once the gap is under half of it.
     */
    reach: 1.2,
    reachMin: 2,
    reachMax: 6,
    /**
     * How much of the light of a press on one glass runs on into a glass it has melted into, once
     * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
     * one body). Short of that, the light crosses only where the two meet.
     */
    light: 0.07,
    /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
    lightFade: 1,
};
/** The bridge's softness between glass of this height (px) and glass as tall or taller (COHESION); 0 while it is off. */
function cohesionSoftness(height) {
    return Math.min(Math.max(COHESION.reach * height, COHESION.reachMin), Math.max(COHESION.reachMin, COHESION.reachMax));
}
/**
 * Budding: a row of droplets let out of a body's end as one chain (GlassLayer with more than one
 * `data-glass-drop`; GlassSearch's layers). The body pulls back, and its end leaves the first
 * droplet behind where that one belongs: it swells there and pinches off. The others come out
 * of the first one's far side as one small string, and grow as they spread to their places,
 * letting go of each other on the way. Going back in is one quick motion (SPRINGS.budIn). Each
 * droplet's own element rides with it (GlassLayer writes where it is and how far out). These
 * values are the look: do not tune them casually.
 */
const BUD = {
    /**
     * The body has pulled back for this long (seconds) before the first droplet shows. The others
     * follow it together, `lead` later, each of them `stagger` after the one before: the first is
     * out and free of the body while the rest are still a small cluster at its end.
     */
    wait: 0.117,
    lead: 0.05,
    stagger: 0.02,
    /** Where the others start from: this share of the way from the first droplet's place to their own (0 = all out of the first, 1 = each in its place). */
    from: 0.5,
    /** A droplet's size as it comes out (× its own). It is full size this far along its way (0–1), each one after the first that much later. */
    seed: 0.35,
    grown: 0.55,
    grownStep: 0.05,
    /** The furthest a droplet swings past its place (× its way there). The canvas keeps room for it. */
    overshoot: 0.06,
    /** The bridge between a droplet and what it buds from: its softness at most, × the glass's height at rest. */
    softness: 0.26,
};
/**
 * Presses the kit sends itself: GlassPopup keeps a press that would open its surface and hands it
 * on when it is let go. Such a press is no pointer holding the glass: nothing is pulled or lit by
 * it, and no release follows it. Whoever dispatches one adds it here first.
 */
const HANDED_ON = /*#__PURE__*/ new WeakSet();
/** What `quick` plays the motions at. Popups: × their pace. Menu: its spring times (seconds). */
const QUICK = {
    /** The stretch (Select, Dropdown Menu): 2.12 × as fast opening (in place by 250 ms), 1.12 × closing (gone by 200 ms). */
    stretch: { open: 2.12, close: 1.12 },
    /** The morph (Popover, Dropdown Menu `over`): the way down included, in place by 250 ms; back in by 200 ms. */
    morph: { open: 3.4, close: 2.08 },
    /** The growing menu (Menu): MENU.open and MENU.close in place of Glass HQ's 0.42 and 0.32. */
    menu: { open: 0.4, close: 0.27 },
};
let tempoNow = 'default';
/** A component's tempo: its own `tempo` prop, else the page's. */
const tempoOf = (own) => own ?? tempoNow;
/**
 * The CSS times `quick` changes, as custom properties: a label or an icon that changes (GlassSwap,
 * Action Button's letters, a popup control's label). The nearest `data-glass-tempo` decides, so a
 * component's own `tempo` wins over the page's.
 */
const TEMPO_CSS = `[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;
/** A rubber band: a short pull follows almost one to one, a long one nears `limit` and never reaches it. */
function rubberBand(offset, limit, resistance = 0.55) {
    if (!(limit > 0))
        return 0;
    return Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * resistance) / limit + 1));
}
/**
 * The gooey popup: a surface (a list, a menu, a popover) that swells out of its anchor as one
 * body of glass, holds on by a neck that thins and snaps, and plays the same motion backwards to
 * close. Used by GlassPopup (`glass-popup.tsx`). These values are the look: do not tune them casually.
 */
const GOOEY = {
    /** How heavy the two halves are. Heavier glass is thrown less by a jolt and swings back slower. */
    weight: 6,
    /** The panel opening: speed, and damping (below 1 it overshoots as it lands). */
    openSpeed: 11,
    openDamping: 1,
    /** Closing replays the opening backwards, at closeSpeed / openSpeed × its pace (equal = the same pace). */
    closeSpeed: 26,
    /** The panel lets go of the trigger once it is this far open (0–1). */
    detachAt: 0.1,
    /** How fast the neck thins once it lets go (lower = a slower snap). */
    snapSpeed: 5.6,
    /** Bridge softness in px at full strength, and how far the panel leans back towards the trigger. */
    neckSoftness: 50,
    neckPull: 11,
    /** The jolt when the neck snaps: its strength, how fast it swings, how soon it dies out (higher = sooner). */
    kick: 6,
    recoilSpeed: 4,
    recoilDamping: 1,
    /** How far each half is thrown by a jolt, and how far the trigger sags while attached (px). */
    triggerJolt: 0,
    panelJolt: 0,
    triggerSag: 6,
    /** The list: how far open the panel is when the first option appears (0–1), the delay between options and each one's fade (seconds). */
    itemsAt: 0.85,
    itemsGap: 0.06,
    itemsFade: 0.22,
    /**
     * Small controls only: a single icon, or a label of about five letters (up to roughly twice as
     * wide as they are tall). The bridge is as wide as the whole control there, so it gets its own
     * softness in px (in place of neckSoftness), a fade of that softness towards the control's far
     * edge (0–1, and how far in it recovers, × the height) and a neck no thinner than this × the
     * height, at first and once it has gathered. Wider controls keep the values above.
     */
    smallNeckSoftness: 14,
    smallEdgeFade: 1,
    smallEdgeReach: 0.5,
    smallNeck: 0.6,
    smallNeckWide: 1.2,
};
/**
 * The morphing popup: a control that becomes its surface. The surface (Card's glass, as in the
 * gooey popup) comes out over the control itself: round all the way, a little past its own box,
 * then settled, while the control lets go of its label and its glass gives way to the card. The
 * surface's content comes into focus inside it as it grows. Closing is a calmer motion of its
 * own: the content goes first and the surface slides back into the control, slowing as it lands. Used by GlassPopup with `opening: 'morph'` (`glass-popup.tsx`). These values are the
 * look: do not tune them casually.
 */
const MORPH = {
    /** The side that grows the most: its speed, and damping (below 1 it lands past the surface and comes back). */
    openSpeed: 30,
    openDamping: 1,
    /** The other side follows on a slower spring with more bounce. */
    crossSpeed: 16,
    crossDamping: 0.58,
    /**
     * While the first side runs ahead of the other, the glass is this much thinner across (× how
     * far ahead, 0–1); as the other catches up and passes it, as much wider.
     */
    pinch: 0,
    /** Corners, frost and the content's focus follow at this speed, without a bounce. */
    calmSpeed: 12,
    /** Closing replays the opening backwards, at this × its pace. */
    closePace: 1.7,
    /** The control's label is gone once the surface is this far out (0–1). */
    labelOut: 0.02,
    /** The content fades in with the calm follow, and is fully visible once that is this far (0–1). */
    contentFade: 0.75,
    /** How soft the label gets as it goes, and the content as it starts (a blur, CSS px). */
    labelBlur: 0,
    contentBlur: 5.5,
    /** How much of the surface's growth the content takes: 1 = it is as small as the glass is, 0 = full size from the start, only cut to the glass. */
    zoom: 1,
    /** How the surface starts, in the control's middle: 0 = a circle as tall as the control, 1 = the control's own box. */
    seed: 1,
    /** It stays round all the way until the calm follow is this far (0–1); its own corners come after. */
    cornersFrom: 0.3,
    /**
     * Its weight. At the press the control is thrown down (`kick`: how hard; `throw`: how far a
     * throw of 1 carries it, CSS px) and swings back at `swingSpeed`, dying out by `swingDamping`
     * (below 1 it swings to and fro). Heavier glass is thrown less and swings slower.
     */
    weight: 8,
    kick: 8,
    swingSpeed: 17.5,
    swingDamping: 0.6,
    throw: 80,
    /** The surface comes out this long after the press (seconds): the control is thrown first. */
    openDelay: 0.1,
    /**
     * The surface's way into place: as it grows it is carried up to `drop` CSS px above its place
     * (negative: below), and comes down `dropDelay` seconds after the press on a soft spring
     * (`dropSpeed`; `dropDamping` 1 = no bounce). 0 px = it grows where it is.
     */
    drop: 60,
    dropDelay: 0.2,
    dropSpeed: 9,
    dropDamping: 1,
    /** Asked to close, the surface stays as it is this long (seconds) before it goes back in. */
    closeDelay: 0,
    /**
     * `closeSoft: 1`: closing is a motion of its own (`0`: the opening played backwards). The
     * surface goes back into the control on one spring with no bounce (`closeSpeed`), slowing as it
     * lands, and the control stays still: it is not thrown, does not swell and does not light up. The content
     * does not wait for the glass: it is gone `closeFade` seconds after the close begins. A choice's
     * light comes into the control with the surface and narrows to `closeGlowReach` (× the control's
     * height) as it does, so it does not flood the control. `closeKick`:
     * with the opening played backwards, how much of the throw the control takes once the surface
     * is back in (× `kick`; 0 = it stays still).
     */
    closeSoft: 1,
    closeSpeed: 14,
    closeFade: 0.12,
    closeGlowReach: 1,
    /** The control's own glass (clear, lit) gives way to the card's between these two points of the calm follow (0–1). */
    frostFrom: 0,
    frostTo: 0.05,
};
/**
 * The growing popup: a control whose glass becomes its menu. One shape on one spring: the
 * control's own outline grows into the menu's, wherever the menu lies (below, above or beside
 * it), and shrinks back along the same path to close. The side the menu lies on runs ahead and
 * the other follows, so the glass pours towards its place instead of scaling up. The control's
 * label goes as the glass leaves it; the menu's content stays where it is and the glass opens
 * over it. A close that is interrupted carries on from where it is, at the speed it has. It takes
 * no light from a press (GLOW is not used here). Used by
 * GlassPopup with `opening: 'grow'` (`glass-popup.tsx`). The motion and its numbers are those of
 * Glass HQ's liquid-glass 0.0.2 (MIT, https://github.com/Glass-HQ/liquid-glass). These values
 * are the look: do not tune them casually.
 */
const MENU = {
    /**
     * The opening spring's period in seconds (`open`); it lands a little past the menu (`openBounce`:
     * 0 = not at all, towards 1 = more). 0.94 settles in about 0.59 s, as Popover's shape does.
     */
    open: 0.94,
    openBounce: 0.18,
    /** Closing: the same, on its own spring. 0.56 settles in about 0.42 s, as Popover's closing does. */
    close: 0.56,
    closeBounce: 0.1,
    /**
     * The side the menu lies on leads and the other follows, both as exponents: the leading side
     * goes as 1 − (1 − p)^lead, the other as p^follow (1 and 1: both sides grow evenly).
     */
    lead: 1.6,
    follow: 1.4,
    /**
     * On the way the corners stay round: no tighter than `round` × the shape's shorter side, until
     * the motion is `roundFrom` of the way (0–1), easing to the menu's own corners by `roundUntil`.
     */
    round: 0.34,
    roundFrom: 0.35,
    roundUntil: 0.8,
    /** The control's label goes between these two points of the way (0–1), softening by `labelBlur` CSS px. */
    labelFrom: 0.02,
    labelTo: 0.3,
    labelBlur: 3,
    /** The menu's content shows between these two points, coming out of a blur of `contentBlur` CSS px (0 = none: the cheapest). */
    contentFrom: 0.4,
    contentTo: 0.9,
    /** Closing, the content does not wait for the glass: it is gone this long (seconds) after the close begins. */
    closeFade: 0.12,
    contentBlur: 6,
    /** The control's glass (clear, lit) gives way to the card's between these two points. Done by `labelTo`, so the label is gone before the menu's layer takes the glass over. */
    frostFrom: 0,
    frostTo: 0.3,
};
const lerp = (a, b, t) => a + (b - a) * t;
const clamp$1 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => {
    const t = clamp$1((v - a) / (b - a));
    return t * t * (3 - 2 * t);
};
const mixRgb = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgbCss = (c) => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`;
const isVisibleColor = (c) => !!c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c);
/** The colour an element sits on: the first ancestor with a painted background. */
function surfaceColorOf(el) {
    for (let a = el; a; a = a.parentElement) {
        const c = getComputedStyle(a).backgroundColor;
        if (isVisibleColor(c))
            return c;
    }
    return getComputedStyle(document.documentElement).colorScheme.includes('dark') ? 'black' : 'white';
}
/** The lens is designed 120 units tall; every optic below is in those units. */
const DESIGN_HEIGHT = 120;
/** The shader's uniforms for a row of droplets (GlassLens.droplets): four at most. */
const DROP_NAMES = ['uDrops[0]', 'uDrops[1]', 'uDrops[2]', 'uDrops[3]'];
const VERTEX = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;
function createEngine() {
    const glCanvas = document.createElement('canvas');
    const gl = glCanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl)
        return null;
    const compile = (type, src) => {
        const s = gl.createShader(type);
        if (!s)
            return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program)
        return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    // A shader's own status is asked for only when linking fails: every such question waits for
    // the GPU, and a program that linked has answered it.
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        for (const s of [vs, fs])
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
                console.warn('[liquid-glass] shader failed to compile', gl.getShaderInfoLog(s));
        return null;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    // Shared canvases for textured lenses: what lies beneath, and what rides on top.
    // Each view keeps its own pair of textures, so a frame that only moves the light re-uses them.
    const layer = () => {
        const canvas = document.createElement('canvas');
        return { canvas, ctx: canvas.getContext('2d') };
    };
    const filters = (mipmapped) => {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    };
    const texture = (mipmapped) => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        filters(mipmapped);
        if (mipmapped)
            gl.generateMipmap(gl.TEXTURE_2D);
        return tex;
    };
    /** The part to upload, copied out of its canvas pixel for pixel (see `upload`). */
    const strip = layer();
    /**
     * Puts a canvas into a picture, on the texture unit that is active. Its storage is made once
     * for a size (with every mip level, where the picture is seen blurred) and a canvas of that size
     * is then written into it in place: asking for a new image on every upload makes the GPU give
     * the texture new storage each time.
     * With `part`, only that part of the canvas is written, once the storage is there: the part it
     * wrote is returned, null for all of it. (The part is copied into a canvas of its own size and
     * that one is uploaded: browsers do not agree on which part of a canvas a sub-rectangle upload
     * takes once it is flipped, as these are.)
     */
    const upload = (to, from, mipmapped, part) => {
        const w = from.width;
        const h = from.height;
        if (!to.tex || to.w !== w || to.h !== h) {
            if (to.tex)
                gl.deleteTexture(to.tex);
            to.tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, to.tex);
            filters(mipmapped);
            gl.texStorage2D(gl.TEXTURE_2D, mipmapped ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA8, w, h);
            to.w = w;
            to.h = h;
            part = null;
        }
        else
            gl.bindTexture(gl.TEXTURE_2D, to.tex);
        if (part && strip.ctx) {
            // The canvas it is copied into only grows (a canvas given a new size is made anew): a part
            // smaller than it is widened to its size, more of the picture and never less.
            const sw = Math.min(w, Math.max(strip.canvas.width, part.w));
            const sh = Math.min(h, Math.max(strip.canvas.height, part.h));
            if (strip.canvas.width !== sw || strip.canvas.height !== sh) {
                strip.canvas.width = sw;
                strip.canvas.height = sh;
            }
            part = { x: Math.min(part.x, w - sw), y: Math.min(part.y, h - sh), w: sw, h: sh };
            const c = strip.ctx;
            c.globalCompositeOperation = 'copy';
            c.imageSmoothingEnabled = false;
            c.drawImage(from, part.x, part.y, part.w, part.h, 0, 0, part.w, part.h);
            // Flipped, the part's bottom row lands as many rows up as there are beneath it.
            gl.texSubImage2D(gl.TEXTURE_2D, 0, part.x, h - part.y - part.h, gl.RGBA, gl.UNSIGNED_BYTE, strip.canvas);
        }
        else {
            part = null;
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, from);
        }
        if (mipmapped)
            gl.generateMipmap(gl.TEXTURE_2D);
        return part ?? null;
    };
    const back = layer();
    const front = layer();
    if (!back.ctx || !front.ctx)
        return null;
    const LAYER_SIZES = 12;
    const layersOf = new Map();
    let layerUse = 0;
    const sized = (w, h) => {
        const l = layer();
        l.canvas.width = w;
        l.canvas.height = h;
        return l;
    };
    const layersFor = (w, h, fw, fh) => {
        const key = `${w}x${h}|${fw}x${fh}`;
        let l = layersOf.get(key);
        if (!l) {
            if (layersOf.size >= LAYER_SIZES) {
                // The size drawn longest ago gives its canvases back.
                let oldest = '';
                let least = Infinity;
                for (const [k, o] of layersOf)
                    if (o.used < least)
                        [oldest, least] = [k, o.used];
                const gone = layersOf.get(oldest);
                for (const o of gone ? [gone.back, gone.front] : [])
                    if (o)
                        o.canvas.width = o.canvas.height = 0;
                layersOf.delete(oldest);
            }
            layersOf.set(key, (l = { back: sized(w, h), front: null, used: 0 }));
        }
        if (fw && !l.front)
            l.front = sized(fw, fh);
        l.used = ++layerUse;
        return l;
    };
    /**
     * Glass frosted all over shows nothing of the page sharper than its frost: every reading of the
     * page is at mip level log2(0.8 × the frost's softness in device px) − 0.5 or above (frosted in
     * FRAGMENT). The levels beneath that are never read. So the page is painted that many halvings
     * smaller to begin with, `most` at most, and the shader reads it that many levels lower
     * (uBackSkip): a quarter or a sixteenth of the pixels to paint, upload and build mipmaps from,
     * on every frame of live glass. Glass that shows the page sharp anywhere (no frost, a frost
     * mixed with the sharp bend, a blob with a glass of its own) keeps the full picture.
     */
    const BACK_SKIP = { most: 2 };
    const backSkipOf = (m, dpr) => {
        const r = m.refraction;
        if (!r || m.blob?.material || clamp$1(r.blurMix ?? 1) < 1)
            return 0;
        const soft = Math.max(0, r.blur ?? 0) * Math.min(1, Math.max(0.05, m.tune?.frostEdge ?? 1)) * dpr;
        return soft > 0 ? clamp$1(Math.floor(Math.log2(soft * 0.8) - 0.5), 0, BACK_SKIP.most) : 0;
    };
    const painted = new Map();
    // A third, small one for what surrounds a lens (its reflection), and each view's own texture of it:
    // where the picture was taken (the canvas's box then, CSS px) and how far past it it reaches.
    const around = layer();
    if (!around.ctx)
        return null;
    /** The pictures of the surroundings taken on this frame. */
    const pictured = [];
    const mirrored = new Map();
    /** Texels per CSS px of that picture: it is only ever seen blurred. */
    const AROUND_SCALE = 0.5;
    /** It is taken again this often, at most (ms). */
    const AROUND_EVERY = 400;
    /**
     * While something on the page moves or is lit, a picture already taken is kept, at most this long
     * (ms), and taken again once all is still: taken half way, it would keep a neighbour lit by a
     * press after its light has gone (until something took it again). `live` glass does not wait.
     */
    const AROUND_WAIT = 2000;
    /** Something on the page moved or was lit on the last frame, or so far on this one. */
    let busy = false;
    let ranLast = false;
    // What a lens without layers samples (and ignores): a texture unit is never left empty.
    const blank = { back: texture(true), front: texture(false) };
    // (The frost's picture has a texture unit of its own, never left empty either.)
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, blank.front);
    gl.activeTexture(gl.TEXTURE0);
    /** The page behind a still lens is read again this often while only the light moves (ms). */
    const REPAINT_EVERY = 120;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.uniform1i(gl.getUniformLocation(program, 'uBack'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'uFront'), 1);
    gl.uniform1i(gl.getUniformLocation(program, 'uAround'), 2);
    /**
     * The frost's own pass. Frost is 32 readings of the page for every pixel of the glass, most of
     * what the GPU does for a frosted card. From `area` device px of glass up, and where the frost
     * is at least `sigma` device px soft, it is first worked out into a picture a fraction of the
     * size: one texel for every (its softness ÷ `texel`) px each way, `most` at most, since a frost
     * that soft has nothing finer to show. The glass then reads that picture, except along its rim
     * (frostDeep in FRAGMENT). Smaller glass gains nothing from a second pass and keeps the one.
     * Measured on the same cards drawn both ways, the two pictures differ by 5 levels in 255 at
     * most, and by more than 1 on fewer than one pixel in a thousand. A blob with a glass of its own (a surface that opens)
     * frosts by a different amount at every point, and keeps the one pass too.
     */
    const FROST_PASS = { area: 150000, sigma: 5, texel: 2.5, most: 3 };
    gl.uniform1i(gl.getUniformLocation(program, 'uFrostPic'), 3);
    const frostPassAt = gl.getUniformLocation(program, 'uFrostPass');
    /** What uFrostPass.x holds now. */
    let frostPassHeld = 0;
    const frostPic = { tex: null, fbo: null, w: 0, h: 0, broken: false };
    /** Makes room in the frost's picture for w × h texels (it only grows). False where this GPU cannot draw into it. */
    const frostRoom = (w, h) => {
        if (frostPic.broken)
            return false;
        if (frostPic.tex && frostPic.w >= w && frostPic.h >= h)
            return true;
        const tw = Math.max(frostPic.w, w);
        const th = Math.max(frostPic.h, h);
        if (frostPic.tex)
            gl.deleteTexture(frostPic.tex);
        frostPic.tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, frostPic.tex);
        filters(false);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, tw, th);
        frostPic.fbo ?? (frostPic.fbo = gl.createFramebuffer());
        gl.bindFramebuffer(gl.FRAMEBUFFER, frostPic.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, frostPic.tex, 0);
        // Asked once for each size the picture grows to: the answer waits for the GPU.
        frostPic.broken = gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        frostPic.w = tw;
        frostPic.h = th;
        return !frostPic.broken;
    };
    const locations = new Map();
    const u = (name) => {
        if (!locations.has(name))
            locations.set(name, gl.getUniformLocation(program, name));
        return locations.get(name) ?? null;
    };
    // Every uniform of a frame goes through `set`, which keeps the values: a view whose frame
    // would come out exactly as the one already on its canvas is not drawn again, and nothing is
    // asked of the GPU for it. A frame that is drawn sends them with `send`: only those that differ
    // from what the program (one for every view) already holds.
    const sent = [];
    const names = [];
    const sizes = [];
    const set = (name, a, b, c, d) => {
        names.push(name);
        sizes.push(b === undefined ? 1 : c === undefined ? 2 : d === undefined ? 3 : 4);
        sent.push(a, b ?? 0, c ?? 0, d ?? 0);
    };
    const held = new Map();
    const send = () => {
        for (let i = 0; i < names.length; i++) {
            const at = i * 4;
            const a = sent[at];
            const b = sent[at + 1];
            const c = sent[at + 2];
            const d = sent[at + 3];
            let h = held.get(names[i]);
            if (h && h[0] === a && h[1] === b && h[2] === c && h[3] === d)
                continue;
            if (!h)
                held.set(names[i], (h = [a, b, c, d]));
            else
                [h[0], h[1], h[2], h[3]] = [a, b, c, d];
            const to = u(names[i]);
            if (sizes[i] === 1)
                gl.uniform1f(to, a);
            else if (sizes[i] === 2)
                gl.uniform2f(to, a, b);
            else if (sizes[i] === 3)
                gl.uniform3f(to, a, b, c);
            else
                gl.uniform4f(to, a, b, c, d);
        }
    };
    /** What a view's canvas shows now: its uniforms (empty = nothing usable) and its CSS box. */
    const shown = new WeakMap();
    const views = new Set();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dead = false;
    // (Motionary: the engine is shared by every glass on the page and lives only while one is there.
    // Everything it hangs on the page goes through `on`, so the last glass to leave takes it all away.)
    const offs = [];
    const on = (target, type, fn, opts) => {
        const listener = fn;
        target.addEventListener(type, listener, opts);
        offs.push(() => target.removeEventListener(type, listener, opts));
    };
    // Colour resolving: paint any CSS colour into a 1×1 canvas and read it back.
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = probeCanvas.height = 1;
    const probe = probeCanvas.getContext('2d', { willReadFrequently: true });
    // A colour that means the same on every page and in every theme is resolved once: a scroll
    // or a hover asks for the same few again and again, and asking touches the DOM.
    const ABSOLUTE = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i;
    const resolved = new Map();
    const resolveColor = (css) => {
        if (!probe)
            return [1, 1, 1, 1];
        const fixed = ABSOLUTE.test(css) && !/currentcolor/i.test(css);
        const known = fixed ? resolved.get(css) : undefined;
        if (known)
            return [known[0], known[1], known[2], known[3]];
        const span = document.createElement('span');
        span.style.color = css;
        // Measured on <body>, never inside a host whose children are observed.
        document.body.appendChild(span);
        const computed = getComputedStyle(span).color;
        span.remove();
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = computed;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
        if (fixed) {
            if (resolved.size > 400)
                resolved.clear();
            resolved.set(css, [r / 255, g / 255, b / 255, a / 255]);
        }
        return [r / 255, g / 255, b / 255, a / 255];
    };
    // Cursor light: shared, fades in on the first mouse move, out when the pointer leaves.
    const pointer = { x: 0, y: 0, active: false, moved: false, mix: 0 };
    // Pointer light (LIGHT). `beam` is the pointer that lights: where it is, what it is over
    // and which pointer is held (`id`, -1 = none).
    // Each lit view keeps its own light: how bright (a spring), where on the glass, and why.
    const beam = { x: 0, y: 0, over: null, id: -1 };
    const lights = new Map();
    let relit = false;
    const hostOf = (v) => v.canvas.parentElement;
    /** The pointer is on this glass: inside its body, and on its host (not on something lying over it). */
    const onBlob = (s) => !!s.blob && Math.abs(beam.x - (s.sx - s.bodyX + s.blob.x)) <= s.blob.hx && Math.abs(beam.y - (s.sy + s.blob.y)) <= s.blob.hy;
    const under = (v, s) => {
        if ((Math.abs(beam.x - s.sx) > s.hx || Math.abs(beam.y - s.sy) > s.hy) && !onBlob(s))
            return false;
        if (s.free)
            return true;
        const host = hostOf(v);
        return !!host && beam.over instanceof Node && host.contains(beam.over) && !host.matches(':disabled, [data-disabled], [aria-disabled="true"]');
    };
    /** A press belongs to the innermost glass under it: a button on a card lights up, the card does not. */
    const innermost = (v) => {
        const host = hostOf(v);
        for (const [other, s] of lights) {
            const inner = hostOf(other);
            if (other !== v && !s.free && other.visible && host && inner && inner !== host && host.contains(inner) && under(other, s))
                return false;
        }
        return true;
    };
    /** Advances a view's light; true while it still changes. */
    const stepLight = (v, dt, still) => {
        const s = lights.get(v);
        if (!s)
            return false;
        const held = s.press || s.key;
        const target = held ? LIGHT.press : 0;
        if (still) {
            const changed = s.glow.x !== target;
            s.glow.x = target;
            s.glow.v = 0;
            return changed;
        }
        return stepSpring(s.glow, target, held ? { omega: (2 * Math.PI) / Math.max(LIGHT.rise, 0.01), zeta: clamp$1(1 - LIGHT.riseBounce, 0.05, 1) } : { omega: (2 * Math.PI) / Math.max(LIGHT.fade, 0.01), zeta: 1 }, dt);
    };
    /** What counts as a choice inside a surface. */
    const CHOICES = ':is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])';
    const flashes = new Map();
    const flashTune = (small, brief = false) => {
        if (brief)
            return { ...flashTune(small), ...GLOW_BRIEF };
        if (small <= 0)
            return GLOW;
        if (small >= 1)
            return GLOW_SMALL;
        const mixed = { ...GLOW };
        for (const name of Object.keys(mixed))
            mixed[name] = lerp(GLOW[name], GLOW_SMALL[name], small);
        return mixed;
    };
    /**
     * Light on this glass at this point (viewport px), or at its centre. Presses that land before
     * the last has faded add up. `choice`: the element chosen inside a surface, whose light it is.
     */
    const flash = (v, x, y, choice, on, halo = false, brief = false) => {
        const host = hostOf(v);
        if (!host)
            return null;
        let f = flashes.get(v);
        if (!f)
            flashes.set(v, (f = { glow: { x: 0, v: 0 }, spread: { x: 0, v: 0 }, x: 0, y: 0, hold: 0, level: 0, small: 0, height: 0, by: -1, key: false, choice: false, halo: false, brief: false }));
        const r = host.getBoundingClientRect();
        // A light that is still bright keeps spreading from where it is: only a fresh one starts small.
        if (f.glow.x < 0.08)
            f.spread.x = f.spread.v = 0;
        f.x = x === undefined ? 0 : clamp$1(x - (r.left + r.width / 2), -r.width / 2, r.width / 2);
        f.y = y === undefined ? 0 : clamp$1(y - (r.top + r.height / 2), -r.height / 2, r.height / 2);
        f.choice = !!choice;
        f.halo = halo;
        f.brief = brief;
        // (`on`: what the light is measured on, when that is not the host: a thumb in its track.)
        f.height = (choice ?? on ?? host).offsetHeight;
        // (A surface takes the wide set of values, whatever its own shape.)
        f.small = choice ? 0 : 1 - smooth(2, 2.4, (on ?? host).offsetWidth / Math.max(f.height, 1));
        const tune = flashTune(f.small, f.brief);
        f.level = Math.min(Math.max(f.glow.x, 0) + (choice ? tune.select : 1), tune.stack);
        f.hold = tune.hold;
        wake();
        return f;
    };
    /** Advances a button's flash; true while it still changes. */
    const stepFlash = (v, dt, still) => {
        const f = flashes.get(v);
        if (!f)
            return false;
        if (still) {
            const changed = f.glow.x !== 0;
            f.glow.x = f.glow.v = f.spread.x = f.spread.v = f.hold = 0;
            return changed;
        }
        const lit = f.by !== -1 || f.key || f.hold > 0;
        const holding = f.hold > 0;
        f.hold = Math.max(0, f.hold - dt);
        const tune = flashTune(f.small, f.brief);
        const a = stepSpring(f.glow, lit ? f.level : 0, { omega: lit ? tune.riseSpeed : tune.fadeSpeed, zeta: 1 }, dt);
        const b = stepSpring(f.spread, lit || f.glow.x > 0.004 ? 1 : 0, { omega: tune.spreadSpeed, zeta: 1 }, dt);
        // A press held still changes nothing: the loop rests until the hold runs out or the press ends.
        return holding || a || (b && f.glow.x > 0.004);
    };
    /** The flash as a lens's `glow`, for a lens that brings none of its own. (The canvas is scaled with the host: the light is measured on the page, so it is divided by that scale.) */
    const flashOf = (v) => {
        const f = flashes.get(v);
        if (!f || f.glow.x <= 0.004)
            return undefined;
        const tune = flashTune(f.small, f.brief);
        const k = Math.max(0.5, v.grow ?? 1);
        const far = clamp$1(f.spread.x);
        const reach = f.choice ? tune.selectReach + tune.selectSpread * far : tune.reach + tune.spread * far;
        // (A thumb's light spills past its edge, as an open surface's does: white glass has nothing left to brighten in itself.)
        return { x: f.x / k, y: f.y / k, r: f.height * reach, amount: Math.max(0, f.glow.x) * tune.amount, blob: 1, halo: f.halo ? { around: 'body', amount: tune.halo } : undefined };
    };
    const pulls = new Map();
    const pulledOf = (v) => {
        let p = pulls.get(v);
        if (!p)
            pulls.set(v, (p = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, by: null, driftX: 0, driftY: 0, own: null, moved: '', scaled: '' }));
        return p;
    };
    /** The centre of the glass on screen where it rests, without the pull. */
    const restOf = (host, p) => {
        const r = host.getBoundingClientRect();
        return { x: r.left + r.width / 2 - p.x.x, y: r.top + r.height / 2 - p.y.x };
    };
    const letGo = (v, p) => {
        p.by = null;
        v.held = false;
    };
    /** Advances a view's pull and writes its host's `translate` and `scale`; true while it still moves. */
    const stepPull = (v, dt, still) => {
        const p = pulls.get(v);
        if (!p && v.grow === undefined)
            return false;
        const host = hostOf(v);
        if (!host)
            return false;
        const s = p ?? pulledOf(v);
        if (s.by && (v.pull !== true || false))
            letGo(v, s);
        let sx = 1;
        let sy = 1;
        let moving = false;
        if (still) {
            s.x.x = s.x.v = s.y.x = s.y.v = s.driftX = s.driftY = 0;
        }
        else if (s.by || s.x.x !== 0 || s.y.x !== 0 || s.x.v !== 0 || s.y.v !== 0 || s.driftX !== 0 || s.driftY !== 0) {
            const w = Math.max(host.offsetWidth, 1);
            const h = Math.max(host.offsetHeight, 1);
            const size = Math.max(w, h);
            const small = size <= PULL.smallUntil;
            let tx = 0;
            let ty = 0;
            const by = s.by;
            if (by) {
                const at = restOf(host, s);
                // Small glass: how far the pointer has gone since the press. Larger: how far past the edge it is.
                const dx = small ? by.nowX - by.x - (at.x - by.cx) : by.nowX - clamp$1(by.nowX, at.x - w / 2, at.x + w / 2);
                const dy = small ? by.nowY - by.y - (at.y - by.cy) : by.nowY - clamp$1(by.nowY, at.y - h / 2, at.y + h / 2);
                const limit = small ? PULL.smallReach + PULL.smallReachPerPx * size : Math.min(PULL.reachMax, PULL.reach + PULL.reachPerPx * size);
                tx = rubberBand(dx, limit, PULL.resistance);
                ty = rubberBand(dy, limit, PULL.resistance);
                if (dt > 0) {
                    s.driftX += ((at.x - by.lastX) / dt - s.driftX) * Math.min(1, dt * PULL.driftIn);
                    s.driftY += ((at.y - by.lastY) / dt - s.driftY) * Math.min(1, dt * PULL.driftIn);
                }
                by.lastX = at.x;
                by.lastY = at.y;
            }
            else {
                s.driftX = Math.abs(s.driftX) < 1 ? 0 : s.driftX * Math.exp(-dt * PULL.driftOut);
                s.driftY = Math.abs(s.driftY) < 1 ? 0 : s.driftY * Math.exp(-dt * PULL.driftOut);
            }
            const spring = by ? { omega: (2 * Math.PI) / (PULL.follow + PULL.followPerPx * by.size), zeta: 1 } : { omega: (2 * Math.PI) / PULL.release, zeta: 1 - PULL.releaseBounce };
            const mx = stepSpring(s.x, tx, spring, dt);
            const my = stepSpring(s.y, ty, spring, dt);
            const most = small ? PULL.smallStretchMax : PULL.stretchMax;
            const along = (pull, length, drift) => Math.min(most, (PULL.stretch * Math.abs(pull.x)) / length + PULL.stretchPerSpeed * Math.abs(pull.v) + PULL.stretchPerDrift * Math.abs(drift));
            const kx = along(s.x, w, s.driftX);
            const ky = along(s.y, h, s.driftY);
            sx = (1 + kx) / Math.sqrt(1 + ky);
            sy = (1 + ky) / Math.sqrt(1 + kx);
            moving = !!by || mx || my || s.driftX !== 0 || s.driftY !== 0;
        }
        const on = Math.abs(s.x.x) > 0.01 || Math.abs(s.y.x) > 0.01;
        const px = `${s.x.x.toFixed(3)}px`;
        const py = `${s.y.x.toFixed(3)}px`;
        const moved = !on ? '' : s.own ? `calc(${s.own[0]} + ${px}) calc(${s.own[1] ?? '0px'} + ${py})` : `${px} ${py}`;
        const grow = v.grow ?? 1;
        const even = Math.abs(sx - 1) < 1e-4 && Math.abs(sy - 1) < 1e-4;
        const scaled = even ? (grow === 1 ? '' : grow.toFixed(4)) : `${(grow * sx).toFixed(5)} ${(grow * sy).toFixed(5)}`;
        // The frame that brings the host to rest is still drawn: a view that draws the pull itself (see `pulled`) must see it end.
        if (moved !== s.moved || scaled !== s.scaled)
            moving = true;
        if (moved !== s.moved)
            host.style.translate = s.moved = moved;
        if (scaled !== s.scaled)
            host.style.scale = s.scaled = scaled;
        const at = v.pulled ?? (v.pulled = { x: 0, y: 0, sx: 1, sy: 1 });
        at.x = on ? s.x.x : 0;
        at.y = on ? s.y.x : 0;
        at.sx = even ? 1 : sx;
        at.sy = even ? 1 : sy;
        return moving;
    };
    /** The way the cursor light comes from for a lens (uLightDir, as an angle), and how much the rim leans to it (uLightMix). */
    const aimOf = (m) => {
        const dx = pointer.x - m.screenX;
        const dy = pointer.y - m.screenY;
        const d = Math.hypot(dx, dy);
        // The light turns in half-degree steps (one step is less than a level of rim light on an
        // 8-bit screen), and stays put while it is off: a cursor moving far away, or over glass
        // without cursor light, leaves the frame as it is.
        const mix = m.cursorLight ? pointer.mix : 0;
        const aim = mix > 0 && d > 0.5 ? (Math.round(Math.atan2(dy, dx) * (360 / Math.PI)) * Math.PI) / 360 : -Math.PI / 2;
        return { aim, mix };
    };
    /** A glass's light of a press (LIGHT) as its shader takes it (uLight): centre and radius (canvas px, from the lens centre) and how white; null while it is out. */
    const shineOf = (lit, m) => {
        const shine = m.pointerLight !== false ? clamp$1(lit.glow.x) : 0;
        if (shine <= 0)
            return null;
        const pageL = 0.2126 * m.surface[0] + 0.7152 * m.surface[1] + 0.0722 * m.surface[2];
        // (A press on a surface beside the control takes the surface's size, not the control's.)
        const side = lit.onBlob && lit.blob ? Math.max(lit.blob.hx, lit.blob.hy) : Math.max(m.hx, m.hy);
        const span = clamp$1(LIGHT.size * 2 * side, LIGHT.sizeMin, Math.max(LIGHT.sizeMin, LIGHT.sizeMax));
        return [lit.x, lit.y, span, shine * clamp$1(lerp(LIGHT.strengthDark, LIGHT.strength, smooth(0.25, 0.6, pageL)))];
    };
    const NEAR = 4;
    const NEAR_NAMES = Array.from({ length: NEAR }, (_, i) => ['uNear', 'uNearShape', 'uNearTint', 'uNearLine', 'uNearLook', 'uNearShade', 'uNearMirror', 'uNearGlow', 'uNearLight'].map((name) => `${name}[${i}]`));
    const NEAR_PAIR = Array.from({ length: NEAR }, (_, i) => `uNearPair[${i}]`);
    /** Per neighbour: its vec4s, then whether its canvas lies over this one's and how joined the two are. */
    const NEAR_VALUES = NEAR_NAMES[0].length * 4 + 2;
    /** How much a lens mirrors of its surroundings (see `mirror` in `draw`): only clear glass does. */
    const mirrorOf = (m) => (m.refraction ? m.strength * Math.max(0, m.tune?.mirror ?? 1) * clamp$1((1 - m.refraction.frost) / 0.4) : 0);
    /** How far into the glass the mirrored band goes, how far the rim looks, and how soft the picture is (CSS px; see uMirror.z, uReach and uSoft). */
    const mirrorShapeOf = (m) => {
        const reached = m.reflection ? clamp$1(m.reflection.height * MIRROR.reach, MIRROR.reachMin, Math.max(MIRROR.reachMin, MIRROR.reachMax)) : 0;
        const deep = Math.max(0.01, MIRROR.depth) * Math.max(1, Math.min(m.hx, m.hy, reached || Infinity));
        return { deep, reach: mirrorOf(m) > 0 && m.reflection ? reached : 0, soft: Math.max(0, MIRROR.soft) * reached };
    };
    const nears = new Map();
    /** The buttons that were on screen when they were last measured: one that comes or goes changes its neighbours. */
    let shownButtons = new Set();
    let meltsChanged = false;
    const measure = (v, m) => {
        const host = hostOf(v);
        if (!host || !m || m.width < 2 || m.height < 2)
            return null;
        const g = m.scale && m.scale > 0 ? m.scale : 1;
        const radius = Math.max(0, Math.min(m.radius, m.hx - 0.5, m.hy - 0.5));
        const band = m.refraction ? (m.band ?? 0) * m.unit : 0;
        return {
            v,
            m,
            host,
            g,
            sx: m.screenX,
            sy: m.screenY,
            x: m.screenX + m.bodyX * g,
            y: m.screenY,
            hx: Math.max(m.hx, 0.5 * m.unit) * g,
            hy: Math.max(m.hy, 0.5 * m.unit) * g,
            r: radius * g,
            fr: Math.min(Math.max(radius, band), Math.max(0, Math.min(m.hx, m.hy) - 0.5)) * g,
            rest: DESIGN_HEIGHT * m.unit * g,
            du: m.unit * g,
        };
    };
    /**
     * What glass `a` takes for its neighbour `b` (see uNear… in FRAGMENT), in a's design units, at
     * bridge softness `k` (screen px), the two `join`ed this much (0 = apart, 1 = one body for the light).
     */
    const nearValues = (a, b, k, join, out) => {
        const to = 1 / a.du;
        const m = b.m;
        const r = m.refraction;
        const width = m.border ? Math.max(0, m.borderWidth ?? 1) : 0;
        const line = m.border ?? m.color;
        out.push((b.x - a.sx) * to, (b.y - a.sy) * to, b.hx * to, b.hy * to);
        out.push(b.r * to, b.fr * to, Math.max(k * to, 1e-3), Math.max(m.bevel, 2) * b.du * to);
        out.push(m.color[0], m.color[1], m.color[2], r ? clamp$1(r.frost) : 0);
        out.push(line[0], line[1], line[2], width > 0 ? clamp$1(m.borderAlpha ?? 1) : 0);
        out.push((r?.refract ?? 0) * b.du * to, r ? 1 : 0, width * b.g * to, aimOf(m).aim);
        out.push(m.shadow * m.strength, m.shadowSoftness * b.du * to, m.shadowOffset * b.du * to, b.du * to);
        const shapeB = mirrorShapeOf(m);
        const mine = mirrorOf(a.m);
        out.push(shapeB.deep * b.g * to, shapeB.reach * b.g * to, shapeB.soft * b.g * to, mine > 0 ? mirrorOf(m) / mine : 0);
        // Its light of a press, where it is on screen.
        const glow = m.glow ?? flashOf(b.v);
        if (glow)
            out.push((b.sx + glow.x * b.g - a.sx) * to, (b.sy + glow.y * b.g - a.sy) * to, glow.r * b.g * to, Math.max(0, glow.amount));
        else
            out.push(0, 0, 1, 0);
        const lit = lights.get(b.v);
        const light = lit ? shineOf(lit, m) : null;
        if (light)
            out.push((b.sx + light[0] * b.g - a.sx) * to, (b.sy + light[1] * b.g - a.sy) * to, light[2] * b.g * to, light[3]);
        else
            out.push(0, 0, 1, 0);
        // Glass later on the page is painted over glass before it.
        out.push(a.host.compareDocumentPosition(b.host) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : 0, join);
    };
    /**
     * Measures every button on screen and works out each one's neighbours. `lensOf` holds the lenses
     * already read this frame; any other is read now. Returns the views whose neighbours (as their
     * shaders take them) changed, and those whose `near` changed, which must paint what lies behind again.
     */
    const cohere = (lensOf) => {
        const pool = [];
        const showing = new Set();
        for (const v of views) {
            if (v.button !== true || !v.visible)
                continue;
            showing.add(v);
            let m = lensOf.get(v);
            if (m === undefined)
                lensOf.set(v, (m = v.lens(false)));
            const at = measure(v, m);
            if (at)
                pool.push(at);
        }
        shownButtons = showing;
        const changed = new Set();
        const regrouped = new Set();
        const melted = new Set();
        for (const a of pool) {
            const found = [];
            for (const b of pool) {
                if (b === a || a.host.contains(b.host) || b.host.contains(a.host))
                    continue;
                const soft = cohesionSoftness(Math.min(a.rest, b.rest));
                if (soft <= 0)
                    continue;
                const gap = Math.max(Math.abs(b.x - a.x) - a.hx - b.hx, Math.abs(b.y - a.y) - a.hy - b.hy);
                // The bridge eases in as they near each other: none at `soft` apart, all of it at half that.
                const k = soft * (1 - smooth(0.5, 1, gap / soft));
                // Joined from the moment the bridge forms (half of `soft` apart), fully once it has some body
                // (a quarter of `soft` apart); for the light, by as much as COHESION.light lets it run on.
                if (k > 0.05)
                    found.push({ b, gap, k, join: (1 - smooth(soft / 4, soft / 2, gap)) * clamp$1(COHESION.light) });
            }
            found.sort((p, q) => p.gap - q.gap);
            const values = [];
            const hosts = [];
            for (const { b, k, join } of found.slice(0, NEAR)) {
                nearValues(a, b, k, join, values);
                hosts.push(b.host);
            }
            const was = nears.get(a.v);
            if ((was?.length ?? 0) !== values.length || values.some((x, i) => x !== was[i]))
                changed.add(a.v);
            if (values.length) {
                nears.set(a.v, values);
                melted.add(a.v);
            }
            else
                nears.delete(a.v);
            const before = a.v.near ?? [];
            if (before.length !== hosts.length || hosts.some((h) => !before.includes(h))) {
                a.v.near = hosts.length ? hosts : undefined;
                regrouped.add(a.v);
            }
        }
        // A button that has left the screen (or the page) melts into nothing any more.
        for (const v of [...nears.keys()]) {
            if (melted.has(v))
                continue;
            nears.delete(v);
            changed.add(v);
        }
        return { changed, regrouped };
    };
    /**
     * Where glass with `refraction.part` reads its picture of the page, in device px of its canvas:
     * null where that is not bounded (see `part`), or is most of the canvas anyway.
     * The shader reads the page (`bent` in FRAGMENT) only where the glass covers the pixel, within
     * under 1.5 CSS px of its edge, at `uCenter + local / (uMag·h + 1)`, pushed `refract·(1 + 0.35
     * uDisp)` design units at most, and down the mip levels to max(blurCenter, blurEdge) +
     * uBlurShift: a reading of level k and its neighbours come from within 2^(k+2) px of level 0,
     * on canvases of odd sizes too. The part is rounded out to PART.grain px, so that the canvas it
     * is copied into (which only grows) reaches its size in a few steps.
     */
    const PART = { grain: 32, most: 0.85 };
    const partOf = (v, m, dpr, devW, devH, skip) => {
        const r = m.refraction;
        if (!r?.part || skip || (r.blur ?? 0) > 0 || (r.radial ?? 0) > 0 || (r.bezel && r.bezel.depth > 0) || r.magnify <= -1)
            return null;
        if (m.blob || (m.droplet && m.droplet.r > 0) || m.droplets?.length)
            return null;
        if (v.button === true && COHESION.on && nears.get(v)?.length)
            return null;
        const unit = m.unit;
        const s = r.magnify >= 0 ? 1 : 1 / (1 + r.magnify);
        const hx = Math.max(m.hx, unit / 2) + 2;
        const hy = Math.max(m.hy, unit / 2) + 2;
        const push = Math.abs(r.refract) * (1 + 0.35 * Math.abs(r.dispersion)) * unit;
        const lod = Math.max(r.blurCenter, r.blurEdge) + Math.log2(Math.max((unit * dpr) / 2.27, 1e-3));
        const reach = 2 ** (Math.ceil(Math.max(lod, 0)) + 2) + 4;
        // (A reading past the canvas is one of its edge.)
        const span = (lo, hi, size) => {
            const from = Math.max(0, Math.floor(clamp$1(lo * dpr, 0, size) - reach));
            const to = Math.min(size, Math.ceil(clamp$1(hi * dpr, 0, size) + reach));
            const length = Math.min(size, Math.ceil((to - from) / PART.grain) * PART.grain);
            return [Math.max(0, Math.min(from, size - length)), length];
        };
        const [x, w] = span(m.cx + Math.min(0, s * (m.bodyX - hx)) - push, m.cx + Math.max(0, s * (m.bodyX + hx)) + push, devW);
        const [y, h] = span(m.cy - s * hy - push, m.cy + s * hy + push, devH);
        return w * h < PART.most * devW * devH ? { x, y, w, h } : null;
    };
    /** The texture holds all of what the glass reads (a part of the picture, or all of it). */
    const holds = (held, part) => !held || (!!part && held.x <= part.x && held.y <= part.y && held.x + held.w >= part.x + part.w && held.y + held.h >= part.y + part.h);
    /**
     * Where a frame of the glass is anything but empty, in device px of its canvas (the top row
     * first): the body and the shadow it casts. Null: all of the canvas, or most of it anyway.
     * Past the body's edge (under two device px of it, where the edge is smoothed) the shader writes
     * the shadow alone, and the shadow is nothing where the body is further off than it reaches: its
     * near part ends `shadowSoftness` design units from the body moved down by `shadowOffset`, its
     * far part 1.5 × that from the body moved down by 1.6 × that (`near` and `far` in FRAGMENT; a
     * rounded box is never nearer than the box around it). So only that much of the canvas is asked
     * of the GPU and copied out: on a canvas much larger than its glass (a thumb that travels along
     * a track) the rest was worked out pixel by pixel to come out empty.
     * Not bounded this way: a halo (light past the edge), a blob or droplets (more than the body),
     * glass melted into another.
     */
    const SHOWN = { pad: 3, most: 0.85 };
    const shownOf = (m, dpr, devW, devH, melted, halo) => {
        if (melted || halo || m.blob || (m.droplet && m.droplet.r > 0) || m.droplets?.length)
            return null;
        const unit = m.unit;
        // (Design units, as the shader has them: uHalf, uShadowSoft, uShadowOffset.)
        const hx = Math.max(m.hx / unit, 0.5);
        const hy = Math.max(m.hy / unit, 0.5);
        let side = hx;
        let up = hy;
        let down = hy;
        if (m.shadow * m.strength > 0) {
            const soft = m.shadowSoftness;
            const off = m.shadowOffset;
            if (!(soft > 0) || !Number.isFinite(off))
                return null;
            side = hx + 1.5 * soft;
            up = hy + Math.max(0, soft - off, 1.5 * soft - 1.6 * off);
            down = hy + Math.max(0, soft + off, 1.5 * soft + 1.6 * off);
        }
        const k = unit * dpr;
        const cx = (m.cx + m.bodyX) / unit;
        const cy = m.cy / unit;
        const x0 = Math.max(0, Math.floor((cx - side) * k) - SHOWN.pad);
        const x1 = Math.min(devW, Math.ceil((cx + side) * k) + SHOWN.pad);
        const y0 = Math.max(0, Math.floor((cy - up) * k) - SHOWN.pad);
        const y1 = Math.min(devH, Math.ceil((cy + down) * k) + SHOWN.pad);
        if (!(x1 > x0 && y1 > y0))
            return null;
        return (x1 - x0) * (y1 - y0) < SHOWN.most * devW * devH ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
    };
    const draw = (v, refresh, repaint, read) => {
        const m = read !== undefined ? read : v.lens(refresh);
        let on = shown.get(v);
        if (!on)
            shown.set(v, (on = { sent: [], box: '' }));
        if (!m || m.width < 2 || m.height < 2) {
            v.ctx.clearRect(0, 0, v.canvas.width, v.canvas.height);
            on.sent.length = 0;
            return;
        }
        // The canvas's box is written only when it changes.
        const box = `${m.left}|${m.top}|${m.width}|${m.height}`;
        if (box !== on.box) {
            on.box = box;
            const st = v.canvas.style;
            st.left = `${m.left}px`;
            st.top = `${m.top}px`;
            st.width = `${m.width}px`;
            st.height = `${m.height}px`;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const devW = Math.max(2, Math.round(m.width * dpr));
        const devH = Math.max(2, Math.round(m.height * dpr));
        if (v.canvas.width !== devW || v.canvas.height !== devH) {
            v.canvas.width = devW;
            v.canvas.height = devH;
            on.sent.length = 0;
        }
        // Nothing is asked of the GPU until this frame is known to differ from the one on the canvas:
        // the layers are painted here, on plain 2D canvases, and put into their textures at the end.
        const unit = m.unit;
        const r = m.refraction;
        /** The layers are the ones this view was last drawn with. */
        let fresh = true;
        let p;
        /** The layers painted on this frame, to upload. */
        let layers;
        // A painter that takes only `back` has no front layer: none is cleared or uploaded.
        const fronted = !!r && r.paint.length > 1;
        const skip = backSkipOf(m, dpr);
        /** What of the page's picture the glass reads (`refraction.part`): null = all of it. */
        const part = r?.part ? partOf(v, m, dpr, devW, devH, skip) : null;
        if (r) {
            p = painted.get(v);
            if (!p)
                painted.set(v, (p = { back: { tex: null, w: 0, h: 0 }, front: { tex: null, w: 0, h: 0 }, w: 0, h: 0, skip: 0, at: 0, held: null }));
            const now = performance.now();
            const sized = p.w === devW && p.h === devH && p.skip === skip;
            // (A texture that holds only a part of the picture is painted again once the glass reads past it.)
            const held = holds(p.held, part);
            fresh = !repaint && sized && held && now - p.at < REPAINT_EVERY;
            if (!fresh) {
                // The page's picture, smaller where the frost never reads it at full size (BACK_SKIP),
                // and fitted to its canvas, so that it covers the glass's canvas exactly as before.
                const bw = skip ? Math.max(2, Math.ceil(devW / 2 ** skip)) : devW;
                const bh = skip ? Math.max(2, Math.ceil(devH / 2 ** skip)) : devH;
                const l = layersFor(bw, bh, fronted ? devW : 0, fronted ? devH : 0);
                l.back.ctx.setTransform(1, 0, 0, 1, 0, 0);
                l.back.ctx.clearRect(0, 0, bw, bh);
                if (skip)
                    l.back.ctx.setTransform(bw / m.width, 0, 0, bh / m.height, 0, 0);
                else
                    l.back.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                if (fronted && l.front) {
                    l.front.ctx.setTransform(1, 0, 0, 1, 0, 0);
                    l.front.ctx.clearRect(0, 0, devW, devH);
                    l.front.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                }
                // A painter that says nothing changed keeps the textures it already has.
                fresh = r.paint(l.back.ctx, (l.front ?? front).ctx) === false && sized && held;
                if (!fresh) {
                    layers = l;
                    p.w = devW;
                    p.h = devH;
                    p.skip = skip;
                    p.at = now;
                }
            }
        }
        sent.length = names.length = sizes.length = 0;
        // The surroundings, for the reflection. The picture is taken when it is first needed, and
        // again when sizes and colours are re-read or the canvas changes size, AROUND_EVERY apart at
        // most (a change that comes sooner waits its turn). A scroll takes none: what surrounds the
        // glass rides along. Until then the picture stays where it was taken, even if the canvas has
        // moved since.
        // Only clear glass mirrors: in full while its own colour covers it no more than a clear
        // button's tint does (0.6), less as the cover grows, and not at all once the glass is its
        // own colour (tinted glass, a lens frosted over at rest, a control painted in its fill).
        // Unlit glass mirrors nothing either. Glass that mirrors nothing takes no picture.
        // (Unlit is a strength of 1e-4, never 0: the shadow is divided by it. A mirror that faint is
        // under a thousandth of a level on screen, and its picture was a walk of the page for nothing.)
        const clear = r ? clamp$1((1 - r.frost) / 0.4) : 0;
        const mirror = m.strength * Math.max(0, m.tune?.mirror ?? 1) * clear;
        const f = mirror > 1e-3 ? m.reflection : undefined;
        if (refresh && m.reflection && !f) {
            const idle = mirrored.get(v);
            if (idle)
                idle.due = true;
        }
        /** A picture of the surroundings taken on this frame, to upload. */
        let picture;
        if (f) {
            let a = mirrored.get(v);
            if (!a)
                mirrored.set(v, (a = { pic: { tex: null, w: 0, h: 0 }, w: 0, h: 0, at: 0, left: 0, top: 0, reach: 0, due: true, timer: 0, busy: false }));
            const taken = a;
            const reach = clamp$1(f.height * MIRROR.reach, MIRROR.reachMin, Math.max(MIRROR.reachMin, MIRROR.reachMax));
            const aw = Math.max(2, Math.ceil((m.width + 2 * reach) * AROUND_SCALE));
            const ah = Math.max(2, Math.ceil((m.height + 2 * reach) * AROUND_SCALE));
            const now = performance.now();
            if (refresh || (f.live && repaint) || a.w !== aw || a.h !== ah || a.reach !== reach)
                a.due = true;
            if (a.due && a.w && busy && !f.live && now - a.at < AROUND_WAIT) {
                // It waits for all to be still (see AROUND_WAIT): the picture it has is kept meanwhile.
                a.busy = true;
            }
            else if (a.due && a.w && now - a.at < AROUND_EVERY) {
                if (!a.timer)
                    a.timer = window.setTimeout(() => {
                        taken.timer = 0;
                        if (mirrored.get(v) !== taken)
                            return;
                        v.repaint = true;
                        wake();
                    }, AROUND_EVERY - (now - a.at));
            }
            else if (a.due) {
                a.due = false;
                if (around.canvas.width !== aw || around.canvas.height !== ah) {
                    around.canvas.width = aw;
                    around.canvas.height = ah;
                }
                const c = around.ctx;
                c.setTransform(1, 0, 0, 1, 0, 0);
                c.clearRect(0, 0, aw, ah);
                c.setTransform(AROUND_SCALE, 0, 0, AROUND_SCALE, reach * AROUND_SCALE, reach * AROUND_SCALE);
                f.paint(c, reach);
                picture = a;
                a.w = aw;
                a.h = ah;
                a.at = now;
                a.left = m.left;
                a.top = m.top;
                a.reach = reach;
                pictured.push(a);
                fresh = false;
            }
            set('uAroundBox', (a.left - m.left - a.reach) / unit, (a.top - m.top - a.reach) / unit, a.w / AROUND_SCALE / unit, a.h / AROUND_SCALE / unit);
            set('uAroundScale', AROUND_SCALE * unit);
            set('uReach', reach / unit);
        }
        else {
            set('uAroundBox', 0, 0, 1, 1);
            set('uAroundScale', 1);
            set('uReach', 0);
        }
        set('uTextured', r ? 1 : 0);
        set('uRefract', r?.refract ?? 0);
        set('uMag', r?.magnify ?? 0);
        set('uDisp', r?.dispersion ?? 0);
        set('uBlurCenter', r?.blurCenter ?? 0);
        set('uBlurEdge', r?.blurEdge ?? 0);
        // Blur level follows screen density (reference: 2.27 device px per design unit).
        set('uBlurShift', Math.log2(Math.max((unit * dpr) / 2.27, 1e-3)));
        set('uFrost', r?.frost ?? 0);
        set('uBackSkip', skip);
        set('uFrostBlur', Math.max(0, r?.blur ?? 0) / unit);
        set('uFrostMix', clamp$1(r?.blurMix ?? 1));
        // Radial bend: a share of the viewport per axis, as the SVG card's map was.
        const radial = Math.max(0, r?.radial ?? 0);
        set('uRadial', (radial * window.innerWidth) / unit, (radial * window.innerHeight) / unit);
        // Bezel bend: the bevel's width and the pull at the edge, in design units.
        const bezel = r?.bezel && r.bezel.depth > 0 ? r.bezel : undefined;
        set('uBezel', bezel ? bezel.depth / unit : 0, bezel ? bezel.bend / unit : 0, bezel ? clamp$1(bezel.zoom ?? 1, 0.25, 8) : 1, bezel ? Math.max(0, bezel.split ?? 0) : 0);
        set('uBezelShine', bezel ? clamp$1(bezel.shine ?? 0) : 0);
        set('uCssPx', 1 / unit);
        set('uSize', devW, devH);
        set('uUnit', unit * dpr);
        set('uDevicePx', 1 / (unit * dpr));
        set('uCenter', m.cx / unit, m.cy / unit);
        set('uHalf', Math.max(m.hx / unit, 0.5), Math.max(m.hy / unit, 0.5));
        const radius = Math.max(0, Math.min(m.radius, m.hx - 0.5, m.hy - 0.5) / unit);
        set('uRadius', radius);
        // (A bezel turns its way in round corners at least as round as it is wide.)
        const band = r ? (bezel ? bezel.depth / unit : (m.band ?? 0)) : 0;
        set('uBand', band);
        const field = (corner) => Math.min(Math.max(corner, band), Math.max(0, (Math.min(m.hx, m.hy) - 0.5) / unit));
        set('uFieldRadius', field(radius));
        // Each corner's own radius, where the lens gives one; the body's radius in all four otherwise.
        const [tl, tr, br, bl] = m.corners ? m.corners.map((corner) => Math.max(0, Math.min(corner, m.hx - 0.5, m.hy - 0.5) / unit)) : [radius, radius, radius, radius];
        set('uCorners', tl, tr, br, bl);
        set('uFieldCorners', field(tl), field(tr), field(br), field(bl));
        set('uBodyX', m.bodyX / unit);
        set('uDrop', (m.droplet?.x ?? 0) / unit, (m.droplet?.r ?? 0) / unit, (m.droplet?.k ?? 0) / unit);
        const drops = m.droplets;
        const dropCount = drops ? Math.min(DROP_NAMES.length, drops.length) : 0;
        set('uDropCount', dropCount);
        for (let i = 0; i < dropCount; i++)
            set(DROP_NAMES[i], drops[i].x / unit, drops[i].y / unit, drops[i].r / unit, drops[i].k / unit);
        const blob = m.blob;
        set('uBlob', (blob?.x ?? 0) / unit, (blob?.y ?? 0) / unit, (blob?.hx ?? 0) / unit, (blob?.hy ?? 0) / unit);
        set('uBlobShape', (blob?.r ?? 0) / unit, (blob?.k ?? 0) / unit);
        set('uBlobNeck', (blob?.neck?.x ?? 0) / unit, (blob?.neck?.w ?? 0) / unit);
        set('uBlobFade', blob?.fade?.amount ?? 0, blob?.fade?.reach ?? 0.5);
        const mat = blob?.material;
        set('uBlobMat', clamp$1(mat?.frost ?? 0), Math.max(0, mat?.blur ?? 0) / unit, Math.max(0.05, mat?.bendCurve ?? 1.6), 0.35 * Math.max(0.05, mat?.bendDepth ?? 1));
        set('uBlobLine', Math.max(0, mat?.borderWidth ?? 0) / unit, clamp$1(mat?.borderAlpha ?? 0), mat ? 1 : 0, clamp$1(mat?.borderShade ?? 1));
        // (Without a colour or a saturation of its own, the blob's glass has the body's.)
        const look = mat?.color ?? m.color;
        set('uBlobLook', look[0], look[1], look[2], Math.max(0, mat?.saturation ?? m.tune?.saturation ?? 1));
        set('uBevel', Math.max(m.bevel, 2));
        const k = m.tune ?? {};
        set('uRim', 0.55 * m.strength * (k.rim ?? 1));
        set('uCaustic', 0.08 * m.strength * (k.caustic ?? 1));
        set('uInner', 0.1 * m.strength * (k.inner ?? 1));
        set('uTopRefl', 0.3 * m.strength * (k.reflection ?? 1));
        set('uTopBase', 0.02 * m.strength * (k.reflection ?? 1));
        set('uRimWidth', Math.max(0.05, k.rimWidth ?? 1));
        set('uFresnel', 0.02 * (k.fresnel ?? 1));
        // The band is as deep as a share of the glass's shorter half, and of its reach on glass taller than that.
        const reached = m.reflection ? clamp$1(m.reflection.height * MIRROR.reach, MIRROR.reachMin, Math.max(MIRROR.reachMin, MIRROR.reachMax)) : 0;
        const deep = (Math.max(0.01, MIRROR.depth) * Math.max(1, Math.min(m.hx, m.hy, reached || Infinity))) / unit;
        set('uMirror', clamp$1(MIRROR.line) * mirror, MIRROR.band * mirror, deep, clamp$1(MIRROR.dim));
        set('uSoft', (Math.max(0, MIRROR.soft) * reached) / unit);
        const shares = Math.max(MIRROR.near + MIRROR.mid + MIRROR.far, 1e-3);
        set('uSeen', MIRROR.near / shares, MIRROR.mid / shares, MIRROR.far / shares, Math.max(0, MIRROR.gain));
        // The far side of the rim light takes the surroundings' colour on clear glass only.
        set('uBounce', Math.max(0, MIRROR.bounce), clamp$1(MIRROR.tint) * clear);
        set('uFall', Math.max(0.05, MIRROR.fall));
        set('uUnder', Math.max(0, MIRROR.under), Math.max(MIRROR.under + 1e-3, MIRROR.underFull));
        set('uBendCurve', Math.max(0.05, k.bendCurve ?? 1.6));
        set('uEdgeBand', 0.35 * Math.max(0.05, k.bendDepth ?? 1));
        set('uSaturation', Math.max(0, k.saturation ?? 1));
        set('uFrostEdge', Math.max(0.05, k.frostEdge ?? 1));
        set('uShadow', m.shadow * m.strength);
        set('uShadowSoft', m.shadowSoftness);
        set('uShadowOffset', m.shadowOffset);
        set('uShadowFlush', m.shadowFlush ? 1 : 0);
        set('uSurface', ...m.surface);
        set('uColor', ...m.color);
        set('uEdgeClear', m.edgeClear);
        set('uBorder', ...(m.border ?? m.color));
        // Under an outline the border line is as much wider as the outline covers of it.
        const outlined = m.outline && m.outline.alpha > 0 ? Math.max(0, m.outline.width) : 0;
        set('uBorderWidth', m.border ? (Math.max(0, m.borderWidth ?? 1) + outlined) / unit : 0);
        set('uOutline', ...(m.outline?.color ?? m.color), outlined ? clamp$1(m.outline.alpha) : 0);
        set('uOutlineWidth', outlined / unit);
        set('uBorderAlpha', clamp$1(m.borderAlpha ?? 1));
        const { aim, mix: lightMix } = aimOf(m);
        set('uLightDir', Math.cos(aim), Math.sin(aim));
        set('uLightMix', lightMix);
        const glow = m.glow ?? flashOf(v);
        set('uGlow', (glow?.x ?? 0) / unit, (glow?.y ?? 0) / unit, (glow?.r ?? 0) / unit, Math.max(0, glow?.amount ?? 0));
        set('uGlowHalo', glow?.halo ? (glow.halo.around === 'blob' && blob ? 2 : 1) : 0, clamp$1(glow?.halo?.amount ?? 0));
        set('uGlowBlob', clamp$1(glow?.blob ?? 1));
        // Pointer light: what the pointer is doing to this glass is worked out here, where the
        // glass's place on screen is fresh; the light itself is advanced once a frame (stepLight).
        let lit = lights.get(v);
        // A glass that continues another takes that one's light (see `lightOf`), measured from here.
        const shared = m.lightOf && m.lightOf !== v ? lights.get(m.lightOf) : undefined;
        if (shared) {
            lit = { ...shared, x: shared.x + shared.sx - shared.bodyX - m.screenX, y: shared.y + shared.sy - m.screenY };
        }
        else if (m.pointerLight !== false) {
            if (!lit) {
                const host = hostOf(v);
                lit = { glow: { x: 0, v: 0 }, x: 0, y: 0, press: false, key: false, free: !!host && getComputedStyle(host).pointerEvents === 'none', sx: 0, sy: 0, hx: 0, hy: 0, bodyX: 0, blob: null, onBlob: false };
                lights.set(v, lit);
            }
            lit.sx = m.screenX + m.bodyX;
            lit.sy = m.screenY;
            lit.hx = m.hx;
            lit.hy = m.hy;
            lit.bodyX = m.bodyX;
            lit.blob = blob ? { x: blob.x, y: blob.y, hx: blob.hx, hy: blob.hy } : null;
            // A held pointer lights the glass it is on, or comes onto (a lens arriving under it), until it lets go.
            // The light stays at the point of the glass it began at: it does not follow the pointer.
            const press = lit.press || (beam.id !== -1 && under(v, lit) && innermost(v));
            if (press !== lit.press) {
                relit = true;
                if (press) {
                    lit.x = beam.x - m.screenX;
                    lit.y = beam.y - m.screenY;
                    lit.onBlob = onBlob(lit) && (Math.abs(beam.x - lit.sx) > lit.hx || Math.abs(beam.y - lit.sy) > lit.hy);
                }
            }
            lit.press = press;
        }
        const light = lit ? shineOf(lit, m) : null;
        if (light)
            set('uLight', light[0] / unit, light[1] / unit, light[2] / unit, light[3]);
        else
            set('uLight', 0, 0, 1, 0);
        // The glass it melts into (COHESION), as its shader takes them (see uNear in FRAGMENT).
        const near = v.button === true && COHESION.on ? nears.get(v) : undefined;
        const count = near ? Math.min(NEAR, near.length / NEAR_VALUES) : 0;
        set('uNearCount', count);
        if (count)
            set('uNearFade', Math.max(0.01, COHESION.lightFade));
        for (let i = 0; i < count; i++) {
            const names = NEAR_NAMES[i];
            for (let j = 0; j < names.length; j++) {
                const at = i * NEAR_VALUES + j * 4;
                set(names[j], near[at], near[at + 1], near[at + 2], near[at + 3]);
            }
            set(NEAR_PAIR[i], near[i * NEAR_VALUES + NEAR_VALUES - 2], near[i * NEAR_VALUES + NEAR_VALUES - 1]);
        }
        // The same layers and the same uniforms as the frame on the canvas: nothing to draw.
        if (fresh && on.sent.length === sent.length && sent.every((value, i) => value === on.sent[i]))
            return;
        on.sent = sent.slice();
        // The shared GL canvas only grows; each view is drawn into its bottom-left corner.
        if (glCanvas.width < devW || glCanvas.height < devH) {
            glCanvas.width = Math.max(glCanvas.width, devW);
            glCanvas.height = Math.max(glCanvas.height, devH);
        }
        gl.viewport(0, 0, devW, devH);
        // What lies beneath, what rides on top and what surrounds the glass: the pictures taken on
        // this frame are uploaded, the others are the ones this view already has.
        gl.activeTexture(gl.TEXTURE0);
        if (p && layers)
            p.held = upload(p.back, layers.back.canvas, true, part);
        else
            gl.bindTexture(gl.TEXTURE_2D, p?.back.tex ?? blank.back);
        gl.activeTexture(gl.TEXTURE1);
        if (p && layers?.front && fronted)
            upload(p.front, layers.front.canvas, false);
        else
            gl.bindTexture(gl.TEXTURE_2D, (fronted && p?.front.tex) || blank.front);
        gl.activeTexture(gl.TEXTURE2);
        if (picture)
            upload(picture.pic, around.canvas, true);
        else
            gl.bindTexture(gl.TEXTURE_2D, (f && mirrored.get(v)?.pic.tex) || blank.back);
        send();
        // The frost's own pass (FROST_PASS): on large, softly frosted glass the frost is drawn first,
        // into a smaller picture that the glass then reads.
        const sigma = r && !blob?.material ? Math.max(0, r.blur ?? 0) * Math.min(1, Math.max(0.05, k.frostEdge ?? 1)) * dpr : 0;
        const texel = sigma >= FROST_PASS.sigma && 4 * m.hx * m.hy * dpr * dpr >= FROST_PASS.area ? Math.min(FROST_PASS.most, Math.floor(sigma / FROST_PASS.texel)) : 0;
        const fw = texel >= 2 ? Math.ceil(devW / texel) + 1 : 0;
        const fh = texel >= 2 ? Math.ceil(devH / texel) + 1 : 0;
        if (texel >= 2 && frostRoom(fw, fh)) {
            const sx = 1 / (texel * frostPic.w);
            const sy = 1 / (texel * frostPic.h);
            // The picture is not bound while it is drawn into.
            gl.activeTexture(gl.TEXTURE3);
            gl.bindTexture(gl.TEXTURE_2D, blank.front);
            gl.bindFramebuffer(gl.FRAMEBUFFER, frostPic.fbo);
            // Nothing of what it held is kept: a GPU that draws in tiles need not load it back.
            gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
            gl.viewport(0, 0, fw, fh);
            gl.uniform4f(frostPassAt, 1, texel, sx, sy);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, devW, devH);
            gl.bindTexture(gl.TEXTURE_2D, frostPic.tex);
            gl.uniform4f(frostPassAt, 2, texel, sx, sy);
            frostPassHeld = 2;
        }
        else if (frostPassHeld) {
            gl.uniform4f(frostPassAt, 0, 1, 0, 0);
            frostPassHeld = 0;
        }
        // Only where this frame is anything but empty (see `shownOf`): the rest of the canvas is cleared.
        const only = shownOf(m, dpr, devW, devH, count, !!glow?.halo);
        if (only) {
            gl.enable(gl.SCISSOR_TEST);
            gl.scissor(only.x, devH - only.y - only.h, only.w, only.h);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        v.ctx.clearRect(0, 0, devW, devH);
        if (only) {
            gl.disable(gl.SCISSOR_TEST);
            v.ctx.drawImage(glCanvas, only.x, glCanvas.height - devH + only.y, only.w, only.h, only.x, only.y, only.w, only.h);
        }
        else
            v.ctx.drawImage(glCanvas, 0, glCanvas.height - devH, devW, devH, 0, 0, devW, devH);
        v.drawn?.();
    };
    /** Motion handed over from outside (see `drive` on GlassEngine): stepped first on every frame, until it rests. */
    const drivers = new Set();
    const stepDrivers = (dt) => {
        let moving = false;
        for (const step of [...drivers]) {
            if (step(dt))
                moving = true;
            else
                drivers.delete(step);
        }
        return moving;
    };
    // Without the engine (its context is lost) that motion goes on, on frames of its own: nothing
    // draws, but the hosts still have to get where they were going.
    let coasting = false;
    let coastedAt = 0;
    const coast = (now) => {
        const dt = coastedAt ? Math.min((now - coastedAt) / 1000, 1 / 30) : 1 / 60;
        coastedAt = now;
        coasting = stepDrivers(dt);
        if (coasting)
            base.raf(coast);
        else
            coastedAt = 0;
    };
    const startCoast = () => {
        if (coasting || !drivers.size)
            return;
        coasting = true;
        base.raf(coast);
    };
    let raf = 0;
    let last = 0;
    const frame = (now) => {
        raf = 0;
        if (dead)
            return;
        const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
        last = now;
        const still = reduced.matches;
        const target = pointer.active && !still ? 1 : 0;
        const before = pointer.mix;
        pointer.mix += (target - pointer.mix) * Math.min(1, dt * 6);
        if (Math.abs(pointer.mix - target) < 0.002)
            pointer.mix = target;
        const relight = pointer.moved || pointer.mix !== before;
        pointer.moved = false;
        let running = pointer.mix !== target;
        busy = ranLast || running;
        // Motion from outside the engine first: the glass it moves is measured and drawn after it, on this frame.
        if (stepDrivers(dt))
            running = busy = true;
        const due = [];
        let regroup = meltsChanged;
        meltsChanged = false;
        for (const v of views) {
            const stepped = v.step(dt, still);
            // After the view's own springs: its `grow` is this frame's.
            const pulled = stepPull(v, dt, still);
            const moving = stepped || pulled;
            // (Both lights of a press: what a surface takes, and a button's flash.)
            const lit = stepLight(v, dt, still);
            const flashing = stepFlash(v, dt, still);
            const glowing = lit || flashing;
            if (moving || glowing)
                running = busy = true;
            const melts = v.button === true;
            if (melts && v.visible !== shownButtons.has(v))
                regroup = true;
            if (!v.visible)
                continue;
            const again = v.repaint === true;
            if (moving || glowing || v.dirty || again || relight) {
                const refresh = v.dirty;
                v.dirty = false;
                v.repaint = false;
                // Only the light moved: the layers are as they were, so they are not painted again.
                if (melts)
                    due.push({ v, refresh, repaint: moving || refresh || again });
                else
                    draw(v, refresh, moving || refresh || again);
            }
        }
        if ((due.length || regroup)) {
            const lensOf = new Map();
            for (const d of due)
                lensOf.set(d.v, d.v.lens(d.refresh));
            const { changed, regrouped } = cohere(lensOf);
            // A button whose neighbours moved is drawn again too; one that melts into other glass now (or
            // no longer) paints what lies behind it again, leaving that glass out (or taking it back in).
            for (const d of due)
                draw(d.v, d.refresh, d.repaint || regrouped.has(d.v), lensOf.get(d.v));
            for (const v of changed)
                if (v.visible && !due.some((d) => d.v === v))
                    draw(v, false, regrouped.has(v), lensOf.get(v));
        }
        // A view may have woken the engine during this frame (a popup that has just gone back in
        // does): the next frame is then already asked for, and asking again would start a second
        // loop beside this one, for as long as anything on the page moves.
        // A draw found the pointer on (or off) some glass: its light starts on the next frame.
        if (relit)
            running = true;
        relit = false;
        // Pictures of the surroundings that waited while something moved or was lit (or were taken
        // then, having waited as long as they may) are taken once all is still, at once: the glass
        // that takes one is drawn again on the next frame.
        if (running)
            for (const a of pictured)
                a.busy = true;
        pictured.length = 0;
        ranLast = running;
        if (running)
            wake();
        else {
            if (!raf)
                last = 0;
            let again = false;
            for (const [v, a] of mirrored) {
                if (!a.busy)
                    continue;
                a.busy = false;
                a.due = true;
                a.at = 0;
                v.repaint = true;
                again = true;
            }
            if (again)
                wake();
        }
    };
    const wake = () => {
        if (!raf && !dead)
            raf = base.raf(frame);
    };
    const invalidateAll = () => {
        for (const v of views)
            v.dirty = true;
        wake();
    };
    on(window, 'pointermove', (e) => {
        if (e.pointerType !== 'mouse')
            return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        pointer.moved = true;
        wake();
    }, { passive: true });
    on(document.documentElement, 'pointerleave', () => {
        pointer.active = false;
        pointer.moved = true;
        wake();
    });
    // Pull (PULL): a press holds the innermost glass under it that asks to be pulled, and it is
    // followed over the whole window until it lets go.
    on(window, 'pointerdown', (e) => {
        if (e.button !== 0 || reduced.matches || !(e.target instanceof Node) || HANDED_ON.has(e))
            return;
        let held = null;
        let heldHost = null;
        for (const v of views) {
            const host = hostOf(v);
            if (v.pull !== true || !host || !host.contains(e.target) || host.matches(':disabled, [data-disabled], [aria-disabled="true"]'))
                continue;
            if (pulls.get(v)?.by)
                return;
            if (!heldHost || heldHost.contains(host)) {
                held = v;
                heldHost = host;
            }
        }
        if (!held || !heldHost)
            return;
        const p = pulledOf(held);
        // The host's own translate is read while the pull's is off it.
        if (!p.moved) {
            const own = getComputedStyle(heldHost).translate;
            p.own = !own || own === 'none' ? null : own.split(' ');
        }
        const at = restOf(heldHost, p);
        p.by = { id: e.pointerId, x: e.clientX, y: e.clientY, nowX: e.clientX, nowY: e.clientY, cx: at.x, cy: at.y, lastX: at.x, lastY: at.y, size: Math.max(heldHost.offsetWidth, heldHost.offsetHeight) };
        p.driftX = p.driftY = 0;
        held.held = true;
        wake();
    }, { passive: true, capture: true });
    on(window, 'pointermove', (e) => {
        for (const p of pulls.values()) {
            if (p.by?.id !== e.pointerId)
                continue;
            p.by.nowX = e.clientX;
            p.by.nowY = e.clientY;
            wake();
        }
    }, { passive: true, capture: true });
    const unhold = (e) => {
        for (const [v, p] of pulls) {
            if (p.by?.id !== e.pointerId)
                continue;
            letGo(v, p);
            wake();
        }
    };
    on(window, 'pointerup', unhold, { passive: true, capture: true });
    on(window, 'pointercancel', unhold, { passive: true, capture: true });
    // Pointer light (LIGHT): where the lighting pointer is, what it is over and whether it is held.
    // Which glass that lights is decided when each glass is drawn, so every change asks for a frame.
    const lightMoved = () => {
        pointer.moved = true;
        wake();
    };
    on(window, 'pointermove', (e) => {
        // Only the held pointer counts (a lens may come under it): one that moves over the page without pressing asks for nothing.
        if (e.pointerId !== beam.id)
            return;
        beam.x = e.clientX;
        beam.y = e.clientY;
        beam.over = e.target;
        lightMoved();
    }, { passive: true, capture: true });
    on(window, 'pointerdown', (e) => {
        if (e.button !== 0 || HANDED_ON.has(e))
            return;
        beam.x = e.clientX;
        beam.y = e.clientY;
        beam.over = e.target;
        beam.id = e.pointerId;
        lightMoved();
    }, { passive: true, capture: true });
    const lift = (e) => {
        if (e.pointerId !== beam.id)
            return;
        beam.id = -1;
        for (const s of lights.values())
            s.press = false;
        lightMoved();
    };
    on(window, 'pointerup', lift, { passive: true, capture: true });
    on(window, 'pointercancel', lift, { passive: true, capture: true });
    // A button's flash (GLOW): a press lights the innermost button under it where it lands, and
    // holds it until that pointer lets go; Space or Enter lights the focused button's centre.
    on(window, 'pointerdown', (e) => {
        if (e.button !== 0 || HANDED_ON.has(e) || !(e.target instanceof Node))
            return;
        // A choice pressed inside a surface lights that surface around it.
        const choice = e.target instanceof Element ? e.target.closest(CHOICES) : null;
        const chosen = choice && !choice.matches('[data-disabled], [aria-disabled="true"]') ? choice : null;
        let hit = null;
        let hitHost = null;
        for (const v of views) {
            const host = hostOf(v);
            if (!host || host.matches(':disabled, [data-disabled], [aria-disabled="true"]'))
                continue;
            if (v.button === true ? !(v.pressArea ?? host).contains(e.target) : !chosen || v.choices === false || !v.visible || !host.contains(chosen))
                continue;
            if (!hitHost || hitHost.contains(host)) {
                hit = v;
                hitHost = host;
            }
        }
        const f = hit && flash(hit, e.clientX, e.clientY, hit.button === true ? undefined : (chosen ?? undefined));
        if (f)
            f.by = e.pointerId;
    }, { passive: true, capture: true });
    const unflash = (e) => {
        for (const f of flashes.values()) {
            if (f.by !== e.pointerId)
                continue;
            f.by = -1;
            wake();
        }
    };
    on(window, 'pointerup', unflash, { passive: true, capture: true });
    on(window, 'pointercancel', unflash, { passive: true, capture: true });
    const flashKey = (e) => {
        if (e.key !== ' ' && e.key !== 'Enter')
            return;
        const down = e.type === 'keydown';
        if (down && e.repeat)
            return;
        if (!down) {
            for (const f of flashes.values())
                f.key = false;
            return wake();
        }
        const focused = document.activeElement;
        if (!focused)
            return;
        // On a surface, the key chooses the focused choice: the light starts at its middle.
        const choice = focused.closest(CHOICES);
        const chosen = choice && !choice.matches('[data-disabled], [aria-disabled="true"]') ? choice : null;
        let surface = null;
        let surfaceHost = null;
        for (const v of views) {
            const host = hostOf(v);
            if (!host || host.matches(':disabled, [data-disabled], [aria-disabled="true"]'))
                continue;
            if (v.button === true) {
                if (!focused.contains(v.canvas))
                    continue;
                const f = flash(v);
                if (f)
                    f.key = true;
            }
            else if (chosen && v.choices !== false && v.visible && host.contains(chosen) && (!surfaceHost || surfaceHost.contains(host))) {
                surface = v;
                surfaceHost = host;
            }
        }
        if (surface && chosen) {
            const r = chosen.getBoundingClientRect();
            const f = flash(surface, r.left + r.width / 2, r.top + r.height / 2, chosen);
            if (f)
                f.key = true;
        }
        wake();
    };
    on(window, 'keydown', flashKey, true);
    on(window, 'keyup', flashKey, true);
    on(window, 'focusout', () => {
        for (const f of flashes.values())
            f.key = false;
        wake();
    }, true);
    // Space or Enter on the focused control lights the middle of its glass while the key is down.
    const key = (e) => {
        if (e.key !== ' ' && e.key !== 'Enter')
            return;
        const down = e.type === 'keydown';
        if (down && (e.repeat))
            return;
        const focused = document.activeElement;
        for (const [v, s] of lights) {
            const held = down && !s.free && !!focused && focused.contains(v.canvas);
            if (held && !s.key && !s.press) {
                s.x = s.bodyX;
                s.y = 0;
            }
            s.key = held;
        }
        wake();
    };
    on(window, 'keydown', key, true);
    on(window, 'keyup', key, true);
    on(window, 'focusout', () => {
        for (const s of lights.values())
            s.key = false;
        wake();
    }, true);
    // Theme switches (class="dark", data-theme, color-scheme) re-read every colour.
    const themes = [new MutationObserver(invalidateAll), new MutationObserver(invalidateAll)];
    themes[0].observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style'],
    });
    themes[1].observe(document.body, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
    offs.push(() => themes.forEach((m) => m.disconnect()));
    on(window.matchMedia('(prefers-color-scheme: dark)'), 'change', invalidateAll);
    // A radial bend scales with the viewport.
    on(window, 'resize', invalidateAll, { passive: true });
    on(glCanvas, 'webglcontextlost', () => {
        dead = true;
        for (const v of views) {
            v.lost();
            v.ctx.clearRect(0, 0, v.canvas.width, v.canvas.height);
        }
        // No frame comes after this: the hosts get back what the engine wrote on them.
        for (const [v, p] of pulls) {
            const host = hostOf(v);
            v.held = false;
            if (host && p.moved)
                host.style.translate = '';
            if (host && p.scaled)
                host.style.scale = '';
        }
        pulls.clear();
        startCoast();
        if (engine === api)
            engine = undefined;
    });
    // (Motionary) When the last glass has left and nothing it set moving still moves, the engine
    // takes its listeners and observers off the page, lets its WebGL context go and stands down; the
    // next glass makes a new one. A glass that still holds this one is handed on to that one.
    let gone = false;
    let idle;
    const standDown = () => {
        idle = undefined;
        if (gone || views.size)
            return;
        if (drivers.size || coasting || pulls.size) {
            idle = setTimeout(standDown, 100);
            return;
        }
        gone = dead = true;
        if (raf)
            base.caf(raf);
        raf = 0;
        for (const off of offs.splice(0))
            off();
        if (engine === api)
            engine = undefined;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    const settle = () => {
        clearTimeout(idle);
        idle = views.size ? undefined : setTimeout(standDown, 0);
    };
    const api = {
        add: (v) => {
            if (gone)
                return void getGlassEngine()?.add(v);
            views.add(v);
            settle();
            meltsChanged = true;
            wake();
        },
        remove: (v) => {
            if (gone)
                return void engine?.remove(v);
            views.delete(v);
            settle();
            lights.delete(v);
            flashes.delete(v);
            // The glass that melted into it lets go.
            if (v.button === true) {
                meltsChanged = true;
                wake();
            }
            nears.delete(v);
            shownButtons.delete(v);
            v.near = undefined;
            const pulled = pulls.get(v);
            if (pulled) {
                pulls.delete(v);
                v.held = false;
                const host = hostOf(v);
                if (host && pulled.moved)
                    host.style.translate = '';
                if (host && pulled.scaled)
                    host.style.scale = '';
            }
            const a = mirrored.get(v);
            if (a) {
                mirrored.delete(v);
                clearTimeout(a.timer);
                gl.deleteTexture(a.pic.tex);
            }
            const p = painted.get(v);
            if (!p)
                return;
            painted.delete(v);
            gl.deleteTexture(p.back.tex);
            gl.deleteTexture(p.front.tex);
        },
        wake: () => (gone ? engine?.wake() : wake()),
        light: (v, how) => {
            if (gone)
                return void engine?.light(v, how);
            // (Not asked whether it takes presses: a button that has just finished its action takes none, and is the one this is for.)
            if (v.button === true || how?.press)
                flash(v, undefined, undefined, undefined, how?.on, how?.press === true && v.button !== true, how?.brief);
            else
                flash(v, undefined, undefined, how?.on ?? hostOf(v) ?? undefined, undefined, false, how?.brief);
        },
        lit: (v) => (gone ? (engine?.lit(v) ?? false) : (flashes.get(v)?.glow.x ?? 0) > 0.004 || (lights.get(v)?.glow.x ?? 0) > 0.004),
        drive: (step) => {
            if (gone)
                return getGlassEngine()?.drive(step) ?? (() => { });
            drivers.add(step);
            if (dead)
                startCoast();
            else
                wake();
            return () => void drivers.delete(step);
        },
        resolveColor,
    };
    // A page that never shows a glass after asking for the engine lets it go too.
    settle();
    return api;
}
let engine;
/** The shared engine (created on first use, client only). `null` = no WebGL2: use the CSS look. */
function getGlassEngine() {
    if (typeof window === 'undefined')
        return null;
    if (engine === undefined)
        engine = createEngine();
    return engine;
}

// Ported to plain DOM for Motionary from Liquid Glass UI's GlassLayer (glass-layer.tsx).
// The React hooks are replaced by one function that owns the canvas; the body of the
// effect is kept line for line.
// GlassLayer — turns any positioned element (a button, a link, a pill) into liquid glass.
// (Original notes, React API.) Put it as the FIRST child of the host and mark the host with `data-glass-host`:
//
//   <a data-glass-host href="/start" className="… rounded-full px-6 h-12">
//     <GlassLayer material="clear" />
//     Get started <ArrowRight />
//   </a>
//
// The host keeps its own CSS look until the first glass frame is drawn, then the layer
// sets `data-glass-ready` and the host drops its background, border and shadow (the
// glass now draws them). Without WebGL2 nothing changes: the CSS look stays. Clear glass
// also sets `data-glass-tone="light" | "dark"` from the colour it ends up, for the text.
//
// Hover swells the glass with wobbly springs and press grows it (the host scales with it);
// `swell={false}` keeps it still, as a card's glass is. `blur` frosts what clear glass shows.
// The gooey droplet (used only by GlassActionButton): the host's direct child marked
// `data-glass-drop` sits at the end, and the glass separates around it (`apart`) or melts
// back into one body (`merged`). Switching between the two animates, and the glass swells
// once as it does under the pointer. With more than one such child (GlassSearch's layers) they
// bud off the body's end as a chain instead, each to the place its own element has (BUD in
// engine.ts). Each of those elements then carries `--glass-drop-x` (how far its droplet is from
// that place, px), `--glass-drop-size` (the droplet's size, × its own) and `--glass-drop-out`
// (how far out it is, 0–1): put them on its `translate`, `scale` and what fades in, and its
// content rides with the glass.
// Resize the host yourself, frame by frame (a spring on its height), and dispatch a
// `glass-measure` event on it each time: the glass measures again on its very next frame
// instead of waiting to be told the size changed.
// `pulse`: change it and the glass answers once, as if hovered and pressed for a moment
// (GlassActionButton does it when its action succeeds). While it does, the host carries `--glass-bend` (two numbers): put `scale: var(--glass-bend, 1)` on the
// content that should stretch with the glass. `pulseHold` (seconds) keeps it swollen longer
// before it lets go.
// Hold the glass and drag away, and it comes after the pointer a little way, stretched along the
// pull, then swings back like gel when let go (PULL in engine.ts): that is for buttons, which all
// stand on this layer. `pull={false}` keeps one in its place. The host is stretched with CSS, label
// included; the glass undoes that on its canvas and draws the stretch itself, so it stays a pill
// and bends what really lies behind it. COPY VERBATIM.
// MIT — https://github.com/bilalgursen/liquid-glass
/** Size of the hover/press response. Matches the kit's Button. */
const PRESS_SCALE = 1.08;
const HOVER_SCALE = 1.04;
const HOVER_GROW = 0.08;
const MAX_GROW_PX = 6;
/** Gap between the separated droplet and the body, as a share of the height. */
const DROPLET_GAP = 0.25;
const lightOf = new WeakMap();
/**
 * Lights the glass layer of this host once, at its centre, with no press behind it: for glass
 * that has landed by itself (an item that has opened). A button takes the light of a press, a
 * surface the soft light of a choice (the engine's rule, above GLOW). Nothing where there is no glass.
 */
const lightGlass = (host) => lightOf.get(host)?.();
/** A pulse: the glass swells as if hovered and pressed for this long (seconds, unless `pulseHold` says otherwise), then lets go. */
const PULSE = 0.16;
/** A droplet melting in: the glass nods once it is this far in (0–1 of the way out). */
const NOD_AT = 0.15;
/** Already hovered, its hover swell is at rest: the pulse pushes its width and height instead (per second). */
const PULSE_KICK = { x: 24, y: 20 };
/**
 * During a pulse the content stretches with the glass, each way by this much of what the pulse
 * adds to the glass's swell that way (`--glass-bend`). It comes in and fades at these rates (per second).
 * Held swollen, the content does not stay stretched: it evens out at `even`, and as the glass
 * lets go it follows at `back` (per second).
 */
const PULSE_BEND = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 };
/**
 * Glass with room in its picture of the page (`slack`) that has come to rest away from where
 * the picture was taken takes one where it now is, `after` ms after it was last drawn. A
 * picture of the page is the most a frame of glass can cost, so none is taken while any such
 * glass still moves (a tile that has come to rest waits for the others), and no two glasses
 * take theirs on the same frame: `apart` ms lie between one and the next.
 */
const SETTLE = { after: 120, apart: 50 };
/** When the next of those pictures may be taken, and when glass with room in its picture last moved. */
let settleFrom = 0;
let movedAt = 0;
/**
 * Asks for a picture of the page once things have come to rest (SETTLE): `take` runs when no
 * glass with room in its picture still moves and no other glass has just taken its own. `hold`
 * is given the timer each time one is set, and 0 once `take` has run: clear it to call the
 * picture off. (GlassPopup's surfaces ask through it too: one queue for the page.)
 */
function whenSettled(hold, take) {
    const settle = () => {
        const wait = Math.max(settleFrom, movedAt + SETTLE.after) - performance.now();
        if (wait > 0)
            return hold(window.setTimeout(settle, wait));
        settleFrom = performance.now() + SETTLE.apart;
        hold(0);
        take();
    };
    hold(window.setTimeout(settle, SETTLE.after));
}
/**
 * Glass that grows frame by frame (`slack`: an accordion's tile opening) would get a canvas of a
 * new size on every one of those frames: a new backing store, new textures, and a box for the
 * page to lay out again. Its canvas grows by this many px at a time instead, upwards: the rows
 * it has to spare lie above the glass, clear. (Room above the start of a page is never scrolled
 * to, and the glass keeps its place from the canvas's bottom, where its pictures are anchored:
 * it is drawn the same to the pixel.)
 */
const GROW = 24;
/**
 * Glass that grows sideways too (room beside it in its picture: an accordion's pill opening into
 * its card) keeps its canvas's width to steps of this many px, the same way: the columns it has
 * to spare lie past the glass's right edge, clear, and the glass keeps its place from the
 * canvas's left. Glass that never changes width has no use for them (`slack.fixedWidth`), and
 * they are in the way where it stands at the edge of a screen: iOS counts what reaches past the
 * right edge of the viewport into the page's width, even from glass that is pinned to it (a
 * toast), and the whole page can then be dragged sideways.
 */
const GROW_WIDE = 128;
/** The CSS the glass relies on. Rendered once per page by <GlassStyles /> (React 19 dedupes it). */
const GLASS_CSS = `
${TEMPO_CSS}
/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */
/* No grey flash on a tap: the glass answers the press itself. */
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
/* Swapped labels and icons rise from a soft blur; a check draws itself in. */
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`;
let cssDone = false;
/** Injects GLASS_CSS once per document. */
function injectGlassCss() {
    if (cssDone || typeof document === 'undefined')
        return;
    cssDone = true;
    const style = document.createElement('style');
    style.dataset.liquidGlass = '';
    style.textContent = GLASS_CSS;
    document.head.append(style);
}
/** The roots whose glass is being followed. */
const followed = /*#__PURE__*/ new WeakSet();
/**
 * Glass that CSS moves (a button that grows pushes the ones beside it) is told nothing: for as
 * long as anything under `root` moves, every glass host in it is measured at the start of the
 * engine's frame, before the glass draws, and one that changed is told (`glass-measure`), so it
 * is drawn where it is on that same frame. A quarter of a second after the last of them came to
 * rest, the measuring stops. Call it when the move begins.
 */
function followGlass(root) {
    const engine = getGlassEngine();
    if (!engine || followed.has(root))
        return;
    followed.add(root);
    const placed = new Map();
    let still = 0;
    engine.drive((dt) => {
        let moved = false;
        const hosts = root.querySelectorAll('[data-glass-host]');
        for (const el of root.matches('[data-glass-host]') ? [root, ...hosts] : hosts) {
            const box = el.getBoundingClientRect();
            const at = `${box.left.toFixed(2)}|${box.top.toFixed(2)}|${box.width.toFixed(2)}|${box.height.toFixed(2)}`;
            if (at === placed.get(el))
                continue;
            placed.set(el, at);
            el.dispatchEvent(new Event('glass-measure'));
            moved = true;
        }
        still = moved ? 0 : still + dt;
        if (still < 0.25 && root.isConnected)
            return true;
        followed.delete(root);
        return false;
    });
}
/**
 * Turns `host` into liquid glass: a canvas is put first in it and the engine draws the glass there.
 * Returns null where there is no WebGL2 (the host keeps its CSS look).
 */
function glassLayer(host, { material = 'clear', droplet = 'none', tint = 0.6, blur = 0, backdrop, live = false, slack = 0, except, trigger, disabled = false, swell = true, pulseHold, pull = true, restHeight, optics, } = {}) {
    const dropletRef = { current: droplet };
    const roomX = Math.max(0, typeof slack === 'number' ? slack : (slack.x ?? 0));
    const roomY = Math.max(0, typeof slack === 'number' ? slack : (slack.y ?? 0));
    const fixedWidth = typeof slack === 'object' && !!slack.fixedWidth;
    const tuneRef = { current: { tint, blur, optics, restHeight } };
    const pokeRef = { current: null };
    const pulseRef = { current: null };
    const nodRef = { current: null };
    const pulseHoldRef = { current: pulseHold };
    const engine = disabled ? null : getGlassEngine();
    if (!engine)
        return null;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-glass-canvas', '');
    canvas.style.cssText = 'position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0';
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return null;
    host.prepend(canvas);
    injectGlassCss();
    const clear = material === 'clear';
    let w = 0;
    let h = 0;
    let hasDroplet = false;
    /** The host's own corner radius in px; null = a pill. */
    let corner = null;
    /** Its four corners where they differ (top left, top right, bottom right, bottom left), in px; null = all `corner`. */
    let corners = null;
    let surface = [1, 1, 1];
    // Colours come from the host's own CSS (rest, hover, selected…) and cross-fade.
    let color = [
        [1, 1, 1],
        [1, 1, 1],
    ];
    let border = null;
    /** Clear glass: opacity of the optional rim line (GlassOptics). */
    let borderAlpha = 1;
    /** Clear glass: the optional outline on its very edge (GlassOptics). */
    let outline = null;
    /** Clear glass: the tint ended up dark (optics.dark applies). */
    let darkGlass = false;
    let colorT = 1;
    let unpaintable = false;
    let sampled = false;
    let pressed = false;
    let hovered = false;
    let ready = false;
    const page = {
        canvas: document.createElement('canvas'),
        ctx: null,
        key: '',
        at: 0,
        stale: true,
        /** The surface colour the picture was last filled with. */
        fill: '',
        // Where the glass and the page were when the picture was taken, and what the walk found:
        // elements pinned to the viewport, and whether everything else scrolls as one piece.
        size: '',
        lx: 0,
        ly: 0,
        sx: 0,
        sy: 0,
        pinned: [],
        /** Those of them the glass touched when the picture was taken, the only ones painted into it, and where, measured from the glass's place then. */
        painted: [],
        pins: [],
        rigid: false,
        // A picture with room to spare (`slack`): how much each way (device px), the scale and offset
        // it was drawn at, and the part of the page it holds, measured from where the glass was.
        ex: 0,
        ey: 0,
        a: 1,
        d: 1,
        e: 0,
        f: 0,
        box: { left: 0, top: 0, right: 0, bottom: 0 },
        /** The size of the glass's canvas and the place the picture was read from, the last time it was. */
        read: '',
        /** A scroll asked for the frame being drawn: the page went by as one piece, nothing behind the glass changed. */
        scrolled: false,
        timer: 0,
        /** The glass this one melted into when the picture was taken (COHESION): left out of it. */
        near: undefined,
    };
    const press = { x: 0, v: 0 };
    const growX = { x: 0, v: 0 };
    const growY = { x: 0, v: 0 };
    const scale = { x: 1, v: 0 };
    const drop = { x: 0, v: 0 };
    // A row of droplets (more than one `data-glass-drop`): where each one rests, from the host's
    // centre, and its radius; how far the body pulls back for them; one spring each, and the
    // seconds since they were let out (BUD).
    let buds = [];
    /** What each droplet's element was last told (see `ride`). */
    const rode = [];
    // A droplet's own element rides with it: where it is from its place, its size, how far out it is.
    const ride = (i, dx, size, out) => {
        const key = `${dx.toFixed(1)}|${size.toFixed(3)}|${out.toFixed(3)}`;
        if (rode[i] === key)
            return;
        rode[i] = key;
        const style = buds[i].el.style;
        style.setProperty('--glass-drop-x', `${dx.toFixed(1)}px`);
        style.setProperty('--glass-drop-size', size.toFixed(3));
        style.setProperty('--glass-drop-out', out.toFixed(3));
    };
    let budPull = 0;
    let budClock = 0;
    const budSprings = [];
    /** How much the droplet is on its way in (0–1), eased: the bridge is held flat then (see the lens). */
    let closing = 0;
    // A pulse: seconds of its swell left, and how much the content bends with it (0–1).
    let settle = 0;
    /** A nod: seconds left of a hover's swell alone (the droplet splitting off or melting in). */
    let nod = 0;
    /** A nod asked for while the droplet is still on its way in: it plays once the two are one body. */
    let nodDue = false;
    const playNod = () => {
        nodDue = false;
        // Hovered, the hover swell is at rest already: its springs are pushed instead (a pulse's push).
        if (hovered) {
            growX.v += PULSE_KICK.x;
            growY.v += PULSE_KICK.y;
        }
        else
            nod = PULSE;
    };
    let bend = 0;
    /** The swell the glass is settling at (0–1, eased): the content bends by what is beyond it, so it is even once the glass holds still. */
    let bendFrom = 0;
    let bent = '';
    /** What this canvas carries to undo a pull's stretch of the host: its `scale`, and the point it is taken about. */
    let unstretched = '';
    let unstretchedAt = '';
    const setBend = (next) => {
        if (bent === next)
            return;
        bent = next;
        if (next)
            host.style.setProperty('--glass-bend', next);
        else
            host.style.removeProperty('--glass-bend');
    };
    const maxScale = () => 1 + (2 * MAX_GROW_PX) / Math.max(w, 1);
    const view = {
        canvas,
        ctx,
        dirty: true,
        visible: false,
        // What this glass is, for the light of a press (see GLOW in engine.ts): one that swells is a
        // button and takes the flash of a press; one that holds still (a card) is a surface.
        button: swell,
        // A button is pulled after the pointer that holds it (PULL); glass that holds still (a card) is not.
        pull: pull && swell,
        grow: 1,
        step: (dt, still) => {
            if (still) {
                press.x = growX.x = growY.x = press.v = growX.v = growY.v = 0;
                drop.x = hasDroplet && dropletRef.current === 'apart' ? 1 : 0;
                drop.v = 0;
                for (const b of budSprings) {
                    b.x = drop.x;
                    b.v = 0;
                }
                closing = drop.x ? 0 : 1;
                bendFrom = hovered ? 1 : 0;
                settle = nod = bend = 0;
                nodDue = false;
                setBend('');
                scale.x = 1;
                view.grow = 1;
                if (colorT !== 1)
                    view.dirty = true;
                colorT = 1;
                return false;
            }
            const greeting = settle > 0;
            settle = Math.max(0, settle - dt);
            const nodding = nod > 0;
            nod = Math.max(0, nod - dt);
            const hov = hovered || greeting || nodding ? 1 : 0;
            // A pulse swells the glass as a press does, on top of the hover.
            // (A pointer that holds the glass to pull it keeps it pressed outside it too.)
            const down = pressed || (swell && view.held === true) || greeting;
            const target = down ? Math.min(PRESS_SCALE, maxScale()) : hov ? Math.min(HOVER_SCALE, maxScale()) : 1;
            const a = stepSpring(press, down ? 1 : 0, SPRINGS.press, dt);
            const b = stepSpring(growX, hov, SPRINGS.hoverX, dt);
            const c = stepSpring(growY, hov, SPRINGS.hoverY, dt);
            const d = stepSpring(scale, target, SPRINGS.press, dt);
            const apart = dropletRef.current === 'apart' && view.visible && !pressed;
            const row = buds.length > 0;
            let e = hasDroplet ? stepSpring(drop, apart ? 1 : 0, row ? (apart ? SPRINGS.budBody : SPRINGS.budIn) : apart ? SPRINGS.dropletOut : SPRINGS.dropletIn, dt) : false;
            // The row: the body pulls back first, then the droplets come out, one a moment after the other.
            budClock = row && apart ? budClock + dt : 0;
            for (let i = 0; i < buds.length; i++) {
                const out = apart && budClock >= BUD.wait + (i ? BUD.lead + (i - 1) * BUD.stagger : 0);
                if (stepSpring((budSprings[i] ?? (budSprings[i] = { x: 0, v: 0 })), out ? 1 : 0, out ? SPRINGS.budOut : SPRINGS.budIn, dt) || (apart && !out))
                    e = true;
            }
            closing = clamp$1(closing + (apart ? -1 : 1) * dt * 12);
            if (nodDue && (apart || drop.x < NOD_AT))
                playNod();
            // The content follows the glass while the pulse lasts, and lets go as it settles.
            bend = clamp$1(bend + ((greeting ? 1 : 0) - bend) * Math.min(1, dt * (greeting ? PULSE_BEND.in : PULSE_BEND.out)));
            if (!greeting && bend < 0.004)
                bend = 0;
            bendFrom = clamp$1(bendFrom + (hov - bendFrom) * Math.min(1, dt * (hov > bendFrom ? PULSE_BEND.even : PULSE_BEND.back)));
            const by = bend * PULSE_BEND.amount * 2 * HOVER_GROW;
            setBend(bend ? `${(1 + (by * (growX.x - bendFrom) * h) / Math.max(w, 1)).toFixed(4)} ${(1 + by * (growY.x - bendFrom)).toFixed(4)}` : '');
            // The engine writes the host's scale: this, times the stretch of a pull.
            view.grow = scale.x;
            const fading = 1 - colorT > 0.004;
            colorT = fading ? colorT + (1 - colorT) * Math.min(1, dt * 14) : 1;
            return a || b || c || d || e || greeting || nodding || nodDue || bend > 0 || fading || (clear && live && view.visible);
        },
        lens: (refresh) => {
            if (refresh) {
                w = host.offsetWidth;
                h = host.offsetHeight;
                // The glass takes the host's corners (`rounded-lg`); round enough is a pill.
                const style = getComputedStyle(host);
                const pxOf = (rounding) => (rounding.endsWith('%') ? (Math.min(w, h) * parseFloat(rounding)) / 100 : parseFloat(rounding) || 0);
                const px = pxOf(style.borderTopLeftRadius);
                corner = px >= Math.min(w, h) / 2 - 0.5 ? null : px;
                // A host whose corners differ (`rounded-t-2xl`) keeps each its own.
                const four = [px, pxOf(style.borderTopRightRadius), pxOf(style.borderBottomRightRadius), pxOf(style.borderBottomLeftRadius)];
                corners = corner !== null && four.some((r) => Math.abs(r - px) > 0.01) ? four : null;
                // The droplet: a direct child marked `data-glass-drop`, laid out by its owner at the end.
                const had = hasDroplet;
                const marked = dropletRef.current === 'none' ? [] : [...host.children].filter((c) => c.hasAttribute('data-glass-drop'));
                hasDroplet = marked.length > 0;
                // More than one is a row (BUD): each rests where its own element is laid out, the nearest first.
                buds =
                    marked.length > 1
                        ? marked
                            .map((el) => ({ x: el.offsetLeft + host.clientLeft + el.offsetWidth / 2 - w / 2, y: el.offsetTop + host.clientTop + el.offsetHeight / 2 - h / 2, r: el.offsetWidth / 2, el }))
                            .sort((a, b) => a.x - b.x)
                            .slice(0, 4)
                        : [];
                // The body ends as far before the first droplet as the droplets are from each other.
                rode.length = 0;
                budPull = buds.length ? Math.max(0, w / 2 - (buds[0].x - buds[0].r - Math.max(0, buds[1].x - buds[1].r - buds[0].x - buds[0].r))) : 0;
                // Springs step before shapes are read: one more frame lets the droplet start moving.
                if (hasDroplet !== had)
                    engine.wake();
                const s = engine.resolveColor(surfaceColorOf(host.parentElement));
                surface = [s[0], s[1], s[2]];
                if (clear) {
                    const o = tuneRef.current.optics;
                    const luminance = 0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2];
                    // Yours first; on a dark page, the dark glass's own colour before plain black.
                    const custom = o?.tintColor || getComputedStyle(host).getPropertyValue('--glass-tint').trim() || (luminance > 0.5 ? '' : (o?.dark?.tintColor ?? ''));
                    const t = custom ? engine.resolveColor(custom) : null;
                    const tc = t ? [t[0], t[1], t[2]] : luminance > 0.5 ? [1, 1, 1] : [0, 0, 0];
                    // Light or dark glass: lets the host pick a readable text colour (data-[glass-tone=…]:).
                    const tone = 0.2126 * tc[0] + 0.7152 * tc[1] + 0.0722 * tc[2] > 0.5 ? 'light' : 'dark';
                    if (host.dataset.glassTone !== tone)
                        host.dataset.glassTone = tone;
                    darkGlass = tone === 'dark';
                    color = [tc, tc];
                    // An optional line just inside the rim.
                    const line = darkGlass ? { ...o, ...o?.dark } : o;
                    const bc = line?.borderColor && (line.borderAlpha ?? 0) > 0 ? engine.resolveColor(line.borderColor) : null;
                    border = bc ? [[bc[0], bc[1], bc[2]], [bc[0], bc[1], bc[2]]] : null;
                    borderAlpha = bc ? clamp$1((line?.borderAlpha ?? 0) * bc[3]) : 1;
                    const oc = (line?.outlineAlpha ?? 0) > 0 ? engine.resolveColor(line?.outlineColor || '#000000') : null;
                    outline = oc ? { color: [oc[0], oc[1], oc[2]], alpha: clamp$1((line?.outlineAlpha ?? 0) * oc[3]) } : null;
                    colorT = 1;
                    sampled = true;
                }
                else {
                    // Read the host's own fill and border with the glass briefly lifted.
                    const had = 'glassReady' in host.dataset;
                    const transition = host.style.transition;
                    host.style.transition = 'none';
                    if (had)
                        delete host.dataset.glassReady;
                    const st = getComputedStyle(host);
                    const fill = engine.resolveColor(st.backgroundColor);
                    const bw = st.borderTopStyle === 'solid' ? parseFloat(st.borderTopWidth) || 0 : 0;
                    const bc = engine.resolveColor(st.borderTopColor);
                    const cannot = st.backgroundImage !== 'none' || (st.borderTopStyle !== 'solid' && st.borderTopStyle !== 'none');
                    if (had) {
                        host.dataset.glassReady = '';
                        void getComputedStyle(host).backgroundColor;
                    }
                    host.style.transition = transition;
                    const next = mixRgb(surface, [fill[0], fill[1], fill[2]], fill[3]);
                    const nextBorder = bw > 0 && bc[3] > 0.02 ? mixRgb(next, [bc[0], bc[1], bc[2]], bc[3]) : null;
                    unpaintable = cannot || (fill[3] < 0.02 && !nextBorder);
                    const now = sampled ? mixRgb(color[0], color[1], colorT) : next;
                    const nowBorder = sampled && border ? mixRgb(border[0], border[1], colorT) : (nextBorder ?? next);
                    const changed = sampled && (now.some((v, i) => Math.abs(v - next[i]) > 0.004) || !!border !== !!nextBorder);
                    color = [now, next];
                    border = nextBorder ? [nowBorder, nextBorder] : null;
                    colorT = changed ? 0 : 1;
                    sampled = true;
                    if (changed)
                        engine.wake();
                }
            }
            if (w < 2 || h < 2)
                return null;
            if (unpaintable) {
                if (ready) {
                    ready = false;
                    delete host.dataset.glassReady;
                }
                return null;
            }
            // The host itself is scaled; the glass inside the canvas is divided by that scale.
            const p = clamp$1(press.x, -0.12, 1.15);
            const s = Math.max(0.5, scale.x);
            const k = lerp(1, Math.min(PRESS_SCALE, maxScale()), p) / s;
            const grow = (h * HOVER_GROW) / s;
            const row = buds.length > 0;
            const t = hasDroplet ? clamp$1(drop.x, 0, row ? 1.2 : 1.06) : 0;
            const pull = row ? budPull * t : h * (1 + DROPLET_GAP) * t;
            // The glass is shaded for this height: its own, or the one it has at rest (`restHeight`).
            const sh = Math.max(1, tuneRef.current.restHeight ?? h);
            const hy = (h / 2) * k + grow * growY.x;
            // Swollen, the droplet's end sits a little off the body's. It joins it as the two
            // become one, or the end would jump when the droplet goes (the spring's last
            // ripple brings it back for a moment).
            const dropX = (w / 2 - h / 2) * k + grow * lerp(growX.x - growY.x, growX.x * 0.5, smooth(0, 0.15, t));
            // The canvas keeps 8px beside the glass and 10px above it, and more whenever the glass
            // swells past that (a push while it is already swollen): its end is never cut off.
            // A row's droplets rest inside the host; the canvas keeps room for the furthest one's swing past its place.
            const swing = row ? Math.ceil((buds[buds.length - 1].x - (w / 2 - budPull)) * BUD.overshoot) + 2 : 0;
            const reach = Math.max((w / 2) * k + grow * growX.x, !row && t > 0.001 ? dropX + hy : 0);
            // A pull stretches the host. That stretch is undone on this canvas and drawn by the glass
            // itself: it stays a pill with round ends, as long and as thin as the pull makes it, and
            // bends what really lies behind it (not a picture of it, pulled out of shape with the host).
            const px = view.pulled?.sx ?? 1;
            const py = view.pulled?.sy ?? 1;
            // Room for the longest a pull can make it, taken once: a canvas that changed size on
            // every frame of a pull would be painted from scratch each time.
            const most = px === 1 && py === 1 ? 0 : Math.max(w, h) <= PULL.smallUntil ? PULL.smallStretchMax : PULL.stretchMax;
            // A button also keeps room for its side of a bridge to glass it melts into (COHESION).
            const melt = swell ? Math.ceil(cohesionSoftness(h) / 4) + 3 : 0;
            // A drop shadow tuned softer or further than the kit's own (GlassOptics) needs more room
            // below and beside the glass; the kit's own keeps the room it always had.
            const tuned = tuneRef.current.optics;
            const cast = (tuned?.shadow ?? 1) > 0;
            const softly = (swell ? 34 : 34 * 0.6) * Math.max(0.05, tuned?.shadowSoftness ?? 1) * 1.5;
            const below = ((swell ? 22 : 22 * 0.5) * Math.max(0, tuned?.shadowOffset ?? 1) * 1.6 + softly) / DESIGN_HEIGHT;
            const beside = cast && (tuned?.shadowSoftness ?? 1) > 1 ? Math.ceil((sh * softly) / DESIGN_HEIGHT) + 8 : 0;
            // A bezel (see GlassOptics.bendMode): its bevel's width and the pull at the very edge, in px.
            const bevelWidth = tuned?.bendMode !== 'bezel' ? 0 : tuned.bendDepth === undefined ? Math.min(0.3 * Math.min(w, h), 36) : (clamp$1(tuned.bendDepth) * Math.min(w, h)) / 2;
            const bezel = bevelWidth > 0 ? { depth: bevelWidth, bend: (tuned?.refraction ?? 2) * 0.5 * bevelWidth, zoom: tuned?.zoom, split: 0.2 * Math.max(0, tuned?.dispersion ?? 0.6), shine: tuned?.rimShine } : undefined;
            // (One that bends the other way reads the page past its own edge: room for that.)
            const outward = bezel && bezel.bend < 0 ? Math.ceil(-bezel.bend) + 2 : 0;
            const padX = Math.max(8, Math.ceil(reach * (1 + most) - w / 2 + 2), melt, swing, beside, outward);
            const above = Math.max(10, Math.ceil(hy * (1 + most) - h / 2 + 2), melt, Math.ceil(beside / 3), outward);
            // Below the glass the canvas keeps room for its drop shadow. Glass that casts none (a card:
            // its shadow is CSS) needs no more there than above it, and a canvas that much smaller is
            // that much less to paint, upload, shade and copy on every frame.
            const padBottom = Math.max(!cast ? above : Math.round(sh * Math.max(0.8, below + 0.08) + 4) + (beside ? 8 : 0), outward);
            // Glass that grows keeps its canvas to steps of GROW: the rest of a step is spare room above it.
            const padTop = above + (roomX > 0 || roomY > 0 ? (GROW - ((Math.ceil(h) + above + padBottom) % GROW)) % GROW : 0);
            // Glass that grows sideways keeps its canvas's width to steps of GROW_WIDE: the rest of a step is spare room past its right edge.
            const spare = roomX > 0 && !fixedWidth ? (GROW_WIDE - ((Math.ceil(w) + 2 * padX) % GROW_WIDE)) % GROW_WIDE : 0;
            const origin = `${padX + w / 2}px ${padTop + h / 2}px`;
            const undo = px === 1 && py === 1 ? '' : `${(1 / px).toFixed(6)} ${(1 / py).toFixed(6)}`;
            if (undo !== unstretched || (undo && origin !== unstretchedAt)) {
                canvas.style.transformOrigin = unstretchedAt = origin;
                canvas.style.scale = unstretched = undo;
            }
            const rect = host.getBoundingClientRect();
            const pc = clamp$1(press.x);
            const unit = sh / DESIGN_HEIGHT;
            const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, pc);
            // Square corners swell with the glass.
            const radius = corner === null ? 999 : corner * (hy / (h / 2));
            const each = corners ? corners.map((r) => r * (hy / (h / 2))) : undefined;
            const { tint, blur, optics: o } = tuneRef.current;
            // The engine scales the shadow with the light too; divide it back out, so they tune apart.
            const strength = Math.max(clamp$1(o?.light ?? 1, 0, 3), 1e-4);
            // The gooey bridge opens as the droplet leaves and closes once it has snapped.
            const bridge = h * 0.34 * py * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t));
            // On its way in, the droplet ends up inside the body's end, and a bridge that soft would
            // swell that end past the body (it grew, then shrank as the droplet went). There the
            // bridge only fills the dip between the two: the end stays as tall as the rest.
            const dip = Math.hypot(hy * py, (pull * k * px) / 2) - hy * py;
            // A row: the first droplet swells where it belongs, as the body's end passes it; the others
            // leave its far side, small, and grow on the way to their own places. Their elements ride along.
            const droplets = !row
                ? undefined
                : buds.flatMap((b, i) => {
                    const d = Math.min(budSprings[i]?.x ?? 0, 1 + BUD.overshoot);
                    const size = lerp(BUD.seed, 1, smooth(0, Math.min(1, BUD.grown + i * BUD.grownStep), d));
                    const x = lerp(lerp(buds[0].x, b.x, clamp$1(BUD.from)), b.x, d);
                    ride(i, x - b.x, size, clamp$1(d));
                    if (d <= 0.001)
                        return [];
                    const soft = sh * BUD.softness * smooth(0, 0.15, d) * (1 - smooth(0.8, 1, d));
                    // On its way in a droplet is let go of sooner: its bridge would swell the body's end.
                    return [{ x, y: b.y, r: b.r * size, k: soft * (1 - 0.6 * closing) }];
                });
            return {
                // The canvas is placed against the padding box; the glass is measured on the border box.
                left: -padX - host.clientLeft,
                top: -padTop - host.clientTop,
                width: w + 2 * padX + spare,
                height: h + padTop + padBottom,
                unit,
                cx: padX + w / 2,
                cy: padTop + h / 2,
                hx: ((w / 2 - pull / 2) * k + grow * growX.x) * px,
                hy: hy * py,
                radius,
                corners: each,
                bodyX: (-pull / 2) * k * px,
                droplets,
                droplet: !row && t > 0.001
                    ? {
                        x: dropX * px,
                        r: hy * py,
                        k: lerp(bridge, Math.min(bridge, 4 * dip), closing),
                    }
                    : undefined,
                // Shading bands deeper than a square corner would meet in diagonal seams: the bevel
                // stays within the corner, and the bend keeps the depth it has on a pill.
                bevel: (corner === null ? bevel : Math.min(bevel, (radius / unit) * 1.2)) * Math.max(0.05, o?.bevel ?? 1),
                band: corner === null || hasDroplet ? undefined : bevel * 0.35 * Math.max(0.05, o?.bendDepth ?? 1),
                shadow: (0.12 * lerp(0.55, 1, pc) * Math.max(0, o?.shadow ?? 1)) / strength,
                shadowSoftness: 34 * lerp(0.6, 1, pc) * Math.max(0.05, o?.shadowSoftness ?? 1),
                shadowOffset: 22 * lerp(0.5, 1, pc) * Math.max(0, o?.shadowOffset ?? 1),
                shadowFlush: o?.shadowFlush,
                strength,
                tune: o && {
                    rim: o.rim,
                    rimWidth: o.rimWidth,
                    fresnel: o.fresnel,
                    inner: o.inner,
                    reflection: o.reflection,
                    caustic: o.caustic,
                    mirror: o.mirror,
                    bendCurve: o.bendCurve,
                    bendDepth: o.bendDepth,
                    saturation: o.saturation,
                    frostEdge: o.frostEdge,
                },
                color: mixRgb(color[0], color[1], colorT),
                border: border ? mixRgb(border[0], border[1], colorT) : undefined,
                borderAlpha: clear ? borderAlpha : undefined,
                borderWidth: clear ? o?.borderWidth : undefined,
                outline: clear && outline ? { ...outline, width: Math.max(0, o?.outlineWidth ?? 1) } : undefined,
                surface,
                edgeClear: 0.2,
                cursorLight: o?.cursorLight ?? true,
                pointerLight: true,
                // What the rim of clear glass mirrors: the page around it. Tinted glass mirrors nothing.
                reflection: !clear ? undefined : {
                    height: sh,
                    live,
                    paint: (around, reach) => {
                        const r = host.getBoundingClientRect();
                        const box = { left: r.left + (r.width - w) / 2 - padX, top: r.top + (r.height - h) / 2 - padTop, width: w + 2 * padX + spare, height: h + padTop + padBottom };
                        drawAround(around, (backdrop ? host.closest(backdrop) : null) ?? document.body, box, reach, {
                            skip: (el) => el === host || el.hasAttribute('data-glass-skip') || (!!except && el.matches(except)),
                            onStale: dirty,
                        });
                    },
                },
                refraction: clear
                    ? {
                        paint: (back) => {
                            back.translate(padX, padTop);
                            const fill = rgbCss(surface);
                            const recoloured = fill !== page.fill;
                            page.fill = fill;
                            back.fillStyle = fill;
                            back.fillRect(-padX, -padTop, w + 2 * padX + spare, h + padTop + padBottom);
                            const root = (backdrop ? host.closest(backdrop) : null) ?? document.body;
                            const r = host.getBoundingClientRect();
                            const lx = r.left + (r.width - w) / 2;
                            const ly = r.top + (r.height - h) / 2;
                            const target = back.canvas;
                            const key = `${target.width}:${target.height}:${Math.round(lx * 2)}:${Math.round(ly * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`;
                            const now = performance.now();
                            if (!page.ctx)
                                page.ctx = page.canvas.getContext('2d');
                            const region = { left: lx - padX, top: ly - padTop, right: lx + w + padX, bottom: ly + h + padBottom };
                            // How far the glass has gone over the page since the picture was taken.
                            const dx = lx - page.lx + scrollX - page.sx;
                            const dy = ly - page.ly + scrollY - page.sy;
                            // Scrolling with the page, the glass keeps the same page behind it: the picture it has
                            // is still right. Not when something in it moves by itself, or is pinned to the
                            // viewport (a sticky header) and is in what the glass reads: in the page as it is
                            // now, or in the picture, where it was painted when that was taken.
                            // Without a scroll since, what is pinned is as still as the rest of the page: the
                            // picture is only short of a pinned element the glass has come to since (it holds
                            // those the glass touched when it was taken, and no other).
                            const touching = page.pinned.filter((el) => {
                                const b = el.getBoundingClientRect();
                                return b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom;
                            });
                            const still = scrollX === page.sx && scrollY === page.sy
                                ? touching.every((el) => page.painted.includes(el))
                                : page.rigid && !touching.length && !page.pins.some((b) => b.right > dx - padX && b.left < dx + w + padX && b.bottom > dy - padTop && b.top < dy + h + padBottom);
                            const rides = !live && still && page.size === `${target.width}:${target.height}` && Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05;
                            // A picture taken with room to spare (`slack`) still holds the page behind glass that
                            // has moved or grown since, as long as all the glass reads lies inside it: the same
                            // picture is read from where the glass now is. Under the same terms as a scroll.
                            // The page is still (that is what `slack` says), so the picture's age is not held
                            // against it: glass asked to draw again where it already was reads the one it has.
                            const at = back.getTransform();
                            const moved = key !== page.key;
                            // (A twentieth of a px either way, as a scroll is given: glass with no room one way has not moved that way.)
                            const holds = !live &&
                                page.ex + page.ey > 0 &&
                                still &&
                                at.a === page.a &&
                                at.d === page.d &&
                                dx - padX > page.box.left - 0.05 &&
                                dy - padTop > page.box.top - 0.05 &&
                                dx + w + padX < page.box.right + 0.05 &&
                                dy + h + padBottom < page.box.bottom + 0.05;
                            const byScroll = page.scrolled;
                            page.scrolled = false;
                            // Glass this one melts into (COHESION) is the same body now: the picture leaves it out.
                            if (page.near !== view.near) {
                                page.near = view.near;
                                page.stale = true;
                            }
                            // The page is re-painted when the glass moves over it, and at most every 120 ms otherwise.
                            // `live` reads it again every frame at 60 Hz, and every second or third frame on a faster display.
                            // Not while the page scrolls and the glass rides along (`carried`): nothing behind it
                            // changes then, and a picture every 120 ms of a scroll is a hitch every 120 ms on a
                            // phone. It takes one once the scroll has ended instead, for what the scroll brought in.
                            // (Glass inside its picture takes the next one where it comes to rest, or at once
                            // when the colour of the page itself has changed: a theme.)
                            const aged = now - page.at > (live ? 12 : 120);
                            const carried = rides && byScroll;
                            const again = !!page.ctx && (page.stale || (holds ? recoloured : (moved && !rides) || (aged && !carried)));
                            clearTimeout(page.timer);
                            page.timer = 0;
                            if (page.ctx && again) {
                                page.stale = false;
                                page.key = key;
                                page.at = now;
                                page.size = `${target.width}:${target.height}`;
                                page.lx = lx;
                                page.ly = ly;
                                page.sx = scrollX;
                                page.sy = scrollY;
                                const rx = live ? 0 : roomX;
                                const ry = live ? 0 : roomY;
                                const ex = Math.round(rx * at.a);
                                const ey = Math.round(ry * at.d);
                                page.ex = ex;
                                page.ey = ey;
                                page.a = at.a;
                                page.d = at.d;
                                page.e = at.e;
                                page.f = at.f;
                                page.box = { left: -padX - rx, top: -padTop - ry, right: w + padX + rx, bottom: h + padBottom + ry };
                                const reach = { left: region.left - rx, top: region.top - ry, right: region.right + rx, bottom: region.bottom + ry };
                                if (page.canvas.width !== target.width + 2 * ex || page.canvas.height !== target.height + 2 * ey) {
                                    page.canvas.width = target.width + 2 * ex;
                                    page.canvas.height = target.height + 2 * ey;
                                }
                                const pc2 = page.ctx;
                                pc2.setTransform(1, 0, 0, 1, 0, 0);
                                pc2.clearRect(0, 0, page.canvas.width, page.canvas.height);
                                pc2.setTransform(at.a, at.b, at.c, at.d, at.e + ex, at.f + ey);
                                const found = { pinned: [], touched: false, loose: false };
                                drawDom(pc2, root, {
                                    origin: { left: lx, top: ly },
                                    region: reach,
                                    // (What is pinned to the viewport is pictured where the glass itself is, not in the room around it.)
                                    pinnedIn: region,
                                    skip: (el) => el === host || el.hasAttribute('data-glass-skip') || !!view.near?.includes(el) || (!!except && el.matches(except)),
                                    onStale: () => {
                                        page.stale = true;
                                        view.dirty = true;
                                        engine.wake();
                                    },
                                    found,
                                });
                                page.pinned = found.pinned;
                                page.rigid = !found.loose;
                                page.painted = [];
                                page.pins = [];
                                for (const el of found.touched ? found.pinned : []) {
                                    const b = el.getBoundingClientRect();
                                    if (!(b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom))
                                        continue;
                                    page.painted.push(el);
                                    page.pins.push({ left: b.left - lx, top: b.top - ly, right: b.right - lx, bottom: b.bottom - ly });
                                }
                            }
                            back.save();
                            back.setTransform(1, 0, 0, 1, 0, 0);
                            // Whole device pixels: the picture is not resampled on the way.
                            const kept = holds && !again;
                            const ox = kept ? -Math.round(page.ex + page.a * dx + page.e - at.e) : -page.ex;
                            const oy = kept ? -Math.round(page.ey + page.d * dy + page.f - at.f) : -page.ey;
                            back.drawImage(page.canvas, ox, oy);
                            back.restore();
                            // Away from where the picture was taken, or asked to draw again with one that has
                            // aged: once the glass has been still for a moment it takes a picture of its own,
                            // where it rests. One glass at a time (SETTLE). A scroll is no reason for glass with
                            // room in its picture (the page is still by its own word); other glass that a scroll
                            // carried along takes one picture after it.
                            if (kept ? !rides || (!byScroll && now - page.at > SETTLE.after) : carried && aged && !again) {
                                whenSettled((timer) => (page.timer = timer), () => {
                                    page.stale = true;
                                    view.repaint = true;
                                    engine.wake();
                                });
                            }
                            // The same picture of the page, read from the same place as last time: the engine keeps its texture.
                            const read = `${target.width}:${target.height}:${ox}:${oy}`;
                            const shifted = read !== page.read;
                            page.read = read;
                            if (kept && shifted)
                                movedAt = now;
                            return again || recoloured || shifted;
                        },
                        refract: lerp(44, 37, pc) * Math.max(0, o?.refraction ?? 1),
                        magnify: Math.max(0, o?.magnify ?? 0),
                        dispersion: Math.max(0, o?.dispersion ?? 0.12),
                        blurCenter: Math.max(0, o?.clearBlur ?? 0.35),
                        blurEdge: Math.max(0, o?.clearBlurEdge ?? 2.2),
                        frost: clamp$1(darkGlass ? (o?.dark?.tint ?? tint) : tint),
                        blur,
                        blurMix: o?.frostMix,
                        radial: o?.bendMode === 'radial' ? 0.065 * Math.max(0, o?.refraction ?? 1) : undefined,
                        bezel,
                    }
                    : undefined,
                screenX: rect.left + rect.width / 2,
                screenY: rect.top + rect.height / 2,
                // The host's scale on screen (its own and its ancestors'), without a pull's stretch, which the canvas undoes.
                scale: rect.width / Math.max(w * px, 1e-3),
            };
        },
        drawn: () => {
            if (ready)
                return;
            ready = true;
            host.dataset.glassReady = '';
        },
        lost: () => {
            delete host.dataset.glassReady;
            view.grow = 1;
        },
    };
    const isDisabled = () => host.matches(":disabled, [aria-disabled='true']");
    const dirty = () => {
        view.dirty = true;
        engine.wake();
    };
    pokeRef.current = dirty;
    // The nod: a hover's swell alone, for PULSE seconds. A droplet melting in swells once it is
    // in: pushed while it is still out, its end would stick out past the body's.
    nodRef.current = () => {
        if (!swell || host.matches(':disabled'))
            return;
        if (hasDroplet && dropletRef.current === 'merged' && drop.x >= NOD_AT)
            nodDue = true;
        else
            playNod();
        dirty();
    };
    // The pulse (see `pulse`): the glass swells as under a hover and a press at once, and lets
    // go. Hovered, its hover swell is at rest already: those springs are pushed, so it wobbles.
    pulseRef.current = () => {
        if (!swell || host.matches(':disabled'))
            return;
        if (hovered) {
            growX.v += PULSE_KICK.x;
            growY.v += PULSE_KICK.y;
        }
        settle = Math.max(0, pulseHoldRef.current ?? PULSE);
        // A button is lit as it swells, as by a press at its centre (the engine's rule, above GLOW).
        engine.light(view);
        dirty();
    };
    // (See `lightGlass`.)
    lightOf.set(host, () => {
        engine.light(view);
        dirty();
    });
    const unlit = () => lightOf.delete(host);
    const onDown = () => {
        if (!swell || isDisabled())
            return;
        pressed = true;
        engine.wake();
    };
    const onUp = () => {
        pressed = false;
        engine.wake();
    };
    const onEnter = (e) => {
        if (!swell || e.pointerType !== 'mouse' || isDisabled())
            return;
        hovered = true;
        dirty();
    };
    const onLeave = () => {
        pressed = false;
        hovered = false;
        dirty();
    };
    const target = (trigger ? host.closest(trigger) : null) ?? host;
    if (target !== host)
        view.pressArea = target;
    target.addEventListener('pointerdown', onDown);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
    target.addEventListener('pointerenter', onEnter);
    target.addEventListener('pointerleave', onLeave);
    const io = new IntersectionObserver(([entry]) => {
        view.visible = entry.isIntersecting;
        dirty();
    });
    io.observe(host);
    const ro = new ResizeObserver(dirty);
    ro.observe(host);
    // The host's owner resized it by hand and says so (see the top of this file).
    host.addEventListener('glass-measure', dirty);
    // Content changes (label, selected state) re-check the droplet and colours.
    const mo = new MutationObserver(dirty);
    mo.observe(host, {
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'disabled', 'aria-pressed', 'aria-checked', 'aria-selected', 'aria-expanded', 'data-state'],
    });
    // A scroll never changes the glass: sizes and colours are not read again. When it is the page
    // that scrolls, the glass and what lies behind it go by together (`scrolled`). A box that
    // scrolls with the glass inside it is another matter: the glass has moved in the window and
    // the page around that box has not, so the picture is taken again (one with room to spare,
    // read from where the glass now is, would show the page sliding the wrong way). A box that
    // scrolls under the glass is read as the page behind still glass is, and one that scrolls
    // elsewhere on the page is nothing to the glass: it draws nothing.
    const onScroll = (e) => {
        const box = e.target instanceof Element ? e.target : null;
        if (!box)
            page.scrolled = true;
        else if (box.contains(host))
            page.stale = true;
        else {
            const a = box.getBoundingClientRect();
            const b = canvas.getBoundingClientRect();
            if (!(a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom))
                return;
        }
        view.repaint = true;
        engine.wake();
    };
    if (clear)
        addEventListener('scroll', onScroll, { passive: true, capture: true });
    engine.add(view);
    const destroy = () => {
        engine.remove(view);
        clearTimeout(page.timer);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        io.disconnect();
        ro.disconnect();
        host.removeEventListener('glass-measure', dirty);
        mo.disconnect();
        removeEventListener('scroll', onScroll, { capture: true });
        target.removeEventListener('pointerdown', onDown);
        target.removeEventListener('pointerup', onUp);
        target.removeEventListener('pointercancel', onUp);
        target.removeEventListener('pointerenter', onEnter);
        target.removeEventListener('pointerleave', onLeave);
        delete host.dataset.glassReady;
        delete host.dataset.glassTone;
        host.style.removeProperty('--glass-bend');
        for (const b of buds)
            for (const name of ['--glass-drop-x', '--glass-drop-size', '--glass-drop-out'])
                b.el.style.removeProperty(name);
        canvas.style.scale = '';
        pokeRef.current = null;
        pulseRef.current = null;
        nodRef.current = null;
        unlit();
    };
    return {
        set(next) {
            if ('pulseHold' in next)
                pulseHoldRef.current = next.pulseHold;
            const tune = { ...tuneRef.current };
            let poke = false;
            for (const key of ['tint', 'blur', 'optics', 'restHeight'])
                if (key in next)
                    (tune[key] = next[key]), (poke = true);
            tuneRef.current = tune;
            if (next.droplet && next.droplet !== dropletRef.current) {
                const from = dropletRef.current;
                dropletRef.current = next.droplet;
                poke = true;
                if (from !== 'none' && next.droplet !== 'none')
                    nodRef.current?.();
            }
            if (poke)
                pokeRef.current?.();
        },
        pulse: () => pulseRef.current?.(),
        view,
        canvas,
        destroy: () => {
            destroy();
            canvas.remove();
        },
    };
}
/**
 * How a button changes between its icon and its word (GlassReveal): 320 ms that begin as gently
 * as they end, as the buttons of a notification centre do. (An ease-out of the same length is
 * four fifths over in its first 120 ms, and reads as a snap.) Put it on whatever else of the
 * button changes with it: its padding.
 */
const GLASS_REVEAL = 'duration-[320ms] ease-[cubic-bezier(0.4,0,0.6,1)] motion-reduce:transition-none';
/**
 * An icon that opens into its word, and back (GlassReveal). The button grows or shrinks to what it
 * shows (the word is measured) and its far edge cuts the word; nothing slides.
 * - `keep`: the icon stays where it is and the word comes in beside it, out of nothing.
 *   `--glass-open: 1` on anything around it keeps the word shown whatever `shown` says.
 * - Otherwise the word takes the icon's place: the two lie one over the other at the button's
 *   leading edge and fade through each other.
 */
function glassReveal(word, icon, shown, keep = false) {
    let wide;
    const text = h('span', { class: keep ? 'block w-max ps-[var(--glass-gap,0.5em)] whitespace-nowrap' : 'block w-max whitespace-nowrap' }, word);
    let root;
    let mark = null;
    let paint;
    if (keep) {
        const slot = h('span', { class: `block overflow-hidden [interpolate-size:numeric-only] transition-[width,opacity] ${GLASS_REVEAL}` }, text);
        root = h('span', { class: 'inline-flex items-center' }, icon, slot);
        paint = () => {
            const open = `max(var(--glass-open, 0), ${shown ? 1 : 0})`;
            slot.setAttribute('aria-hidden', String(!shown));
            slot.style.width = wide ? `calc(${wide.word}px * ${open})` : '';
            slot.style.maxWidth = wide ? '' : `calc(999px * ${open})`;
            slot.style.opacity = open;
        };
    }
    else {
        const fade = `col-start-1 row-start-1 transition-opacity ${GLASS_REVEAL}`;
        const wordBox = h('span', { class: `block ${fade}` }, text);
        mark = h('span', { class: `flex w-max items-center justify-self-start ${fade}` }, icon);
        root = h('span', { class: `relative grid items-center overflow-hidden [interpolate-size:numeric-only] transition-[width] ${GLASS_REVEAL}` }, wordBox, mark);
        paint = () => {
            root.style.width = wide ? `${shown ? wide.word : wide.icon}px` : '';
            wordBox.setAttribute('aria-hidden', String(!shown));
            // (Until it is measured, a word that is not shown takes no room.)
            wordBox.classList.toggle(tw('w-0'), !wide && !shown);
            wordBox.style.opacity = shown ? '1' : '0';
            mark.setAttribute('aria-hidden', String(shown));
            mark.style.opacity = shown ? '0' : '1';
        };
    }
    // (The style's width, not the box on screen: a pressed button is scaled.)
    const measure = () => {
        const w = parseFloat(getComputedStyle(text).width);
        const i = mark ? parseFloat(getComputedStyle(mark).width) : 0;
        if (w > 0 && (i > 0 || !mark) && !(wide && wide.word === w && wide.icon === i)) {
            wide = { word: w, icon: i };
            paint();
        }
    };
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    watch?.observe(text);
    if (mark)
        watch?.observe(mark);
    paint();
    return {
        el: root,
        set(next) {
            if (next === shown)
                return;
            shown = next;
            paint();
        },
        destroy: () => watch?.disconnect(),
    };
}

// The Hugeicons icons the Liquid Glass UI demos use (Hugeicons free icons, MIT,
// github.com/hugeicons/hugeicons-react), drawn as @hugeicons/react's HugeiconsIcon draws them.
// MIT — https://github.com/hugeicons/hugeicons-react
/** By name, lower case, without "Icon": `notification01`, `arrowleft02`. */
const HUGEICONS = {
    "alarmclock": [["path", { "d": "M20.5 12.5C20.5 17.1944 16.6944 21 12 21C7.30558 21 3.5 17.1944 3.5 12.5C3.5 7.80558 7.30558 4 12 4C16.6944 4 20.5 7.80558 20.5 12.5Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M5.88 18.7031L3.5 21.0031", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M18.14 18.668L20.5 20.998", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M5 3L2 6", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M22 6L19 3", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 8V12.5L14 14.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "archive": [["path", { "d": "M4.5 8H19.5C19.9647 8 20.197 8 20.3902 7.96157C21.1836 7.80376 21.8038 7.18356 21.9616 6.39018C22 6.19698 22 5.96466 22 5.5C22 5.03534 22 4.80302 21.9616 4.60982C21.8038 3.81644 21.1836 3.19624 20.3902 3.03843C20.197 3 19.9647 3 19.5 3H4.5C4.03534 3 3.80302 3 3.60982 3.03843C2.81644 3.19624 2.19624 3.81644 2.03843 4.60982C2 4.80302 2 5.03534 2 5.5C2 5.96466 2 6.19698 2.03843 6.39018C2.19624 7.18356 2.81644 7.80376 3.60982 7.96157C3.80302 8 4.03534 8 4.5 8Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M14 12H10", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M3.5 8H20.5L19.9261 15.4602C19.724 18.0883 19.6229 19.4023 18.7603 20.2012C17.8976 21 16.5797 21 13.9438 21H10.0562C7.42032 21 6.10239 21 5.23974 20.2012C4.3771 19.4023 4.27602 18.0883 4.07386 15.4602L3.5 8Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "arrowdown02": [["path", { "d": "M12 18.502V5.00195", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M18 13.002C18 13.002 13.5811 19.0019 12 19.002C10.4188 19.002 6 13.002 6 13.002", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "arrowleft02": [["path", { "d": "M5.5 12.002H19", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M10.9999 18.002C10.9999 18.002 4.99998 13.583 4.99997 12.0019C4.99996 10.4208 11 6.00195 11 6.00195", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "arrowright02": [["path", { "d": "M18.5 12L4.99997 12", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M13 18C13 18 19 13.5811 19 12C19 10.4188 13 6 13 6", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "arrowup02": [["path", { "d": "M12 5.5V19", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "belloff": [["path", { "d": "M16 18C16 20.2091 14.2091 22 12 22C9.79086 22 8 20.2091 8 18", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M8 3.12589C8.88491 2.48978 9.95074 2.08864 11.1071 2.01285C11.3031 2 11.5353 2 11.9995 2C12.4638 2 12.696 2 12.892 2.01285C15.8965 2.20977 18.2898 4.60304 18.4867 7.60758C18.4995 7.80358 18.4995 8.03572 18.4995 8.5V9.8056C18.4995 10.5353 18.4995 10.9002 18.5356 11.254C18.6477 12.354 19.0187 13.4119 19.6184 14.3409C19.8113 14.6397 20.0392 14.9246 20.4951 15.4944L20.6648 15.7066C20.7508 15.814 20.8286 15.9113 20.8986 16", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M18 18H4.43654C3.70878 18 3.3449 18 3.13431 17.8951C2.72509 17.6913 2.50621 17.2359 2.60268 16.789C2.65233 16.559 2.87964 16.2749 3.33427 15.7066L3.50401 15.4944C3.95985 14.9246 4.18779 14.6397 4.38067 14.3409C4.98035 13.4119 5.35143 12.354 5.46349 11.254C5.49954 10.9002 5.49954 10.5353 5.49954 9.8056V8.5C5.49954 8.03572 5.49954 7.80358 5.51239 7.60758C5.54913 7.04701 5.66232 6.50772 5.84168 6", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M2 2L22 22", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "cancel01": [["path", { "d": "M18.9991 19L5 5.00098", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M19 5L5.00092 18.999", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "chevrondown": [["path", { "d": "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "clock01": [["circle", { "cx": "12", "cy": "12", "r": "10", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M12 8V12L14 14", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "cloud": [["path", { "d": "M17.4776 10.0001C17.485 10 17.4925 10 17.5 10C19.9853 10 22 12.0147 22 14.5C22 16.9853 19.9853 19 17.5 19H7C4.23858 19 2 16.7614 2 14C2 11.4003 3.98398 9.26407 6.52042 9.0227M17.4776 10.0001C17.4924 9.83536 17.5 9.66856 17.5 9.5C17.5 6.46243 15.0376 4 12 4C9.12324 4 6.76233 6.20862 6.52042 9.0227M17.4776 10.0001C17.3753 11.1345 16.9286 12.1696 16.2428 13M6.52042 9.0227C6.67826 9.00768 6.83823 9 7 9C8.12582 9 9.16474 9.37209 10.0005 10", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "copy": [["path", { "d": "M7 11V9C7 5.70017 7 4.05025 8.02513 3.02513C9.05025 2 10.7002 2 14 2C17.2998 2 18.9497 2 19.9749 3.02513C21 4.05025 21 5.70017 21 9V11C21 14.2998 21 15.9497 19.9749 16.9749C18.9497 18 17.2998 18 14 18C10.7002 18 9.05025 18 8.02513 16.9749C7 15.9497 7 14.2998 7 11Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M3 6V15C3 18.2998 3 19.9497 4.02513 20.9749C5.05025 22 6.70017 22 10 22H17", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "crop": [["path", { "d": "M4 2V4M22 20H20M16.5 20H10C7.17157 20 5.75736 20 4.87868 19.1213C4 18.2426 4 16.8284 4 14V7.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M20 22L20 12C20 8.22877 20 6.34315 18.8284 5.17158C17.6569 4 15.7712 4 12 4L2 4", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "cursor01": [["path", { "d": "M5.10772 14.3857L5.58594 7.91256C5.61875 7.46854 5.64642 7.05187 5.67232 6.66186C5.85017 3.98379 5.94481 2.55876 7.04807 2.10979C8.15132 1.66082 9.2022 2.61969 11.1771 4.42168C11.4647 4.68413 11.772 4.96446 12.1018 5.26093L16.9102 9.58273C18.2626 10.7983 18.9389 11.4062 18.9934 11.9885C19.0309 12.3882 18.9067 12.7862 18.6489 13.0924C18.2733 13.5385 17.3734 13.6473 15.5737 13.8647C14.8156 13.9563 14.4365 14.0021 14.2073 14.2038C14.0479 14.344 13.9376 14.5321 13.8925 14.7404C13.8277 15.0399 13.9707 15.3964 14.2567 16.1095L15.7394 19.8058C15.9107 20.2328 15.9963 20.4464 15.995 20.6429C15.9932 20.9078 15.8865 21.1609 15.6986 21.3462C15.5591 21.4837 15.3471 21.57 14.9232 21.7425C14.4993 21.915 14.2873 22.0013 14.0921 22C13.8292 21.9982 13.5778 21.8907 13.3939 21.7015C13.2574 21.561 13.1717 21.3475 13.0004 20.9204L11.5177 17.2241C11.2317 16.5111 11.0887 16.1545 10.8355 15.9844C10.6595 15.8662 10.4503 15.8081 10.239 15.8187C9.935 15.834 9.63074 16.0663 9.02224 16.5308C7.57763 17.6337 6.85532 18.1851 6.27746 18.1269C5.88085 18.0871 5.51701 17.8877 5.26831 17.574C4.90595 17.1169 4.9732 16.2065 5.10772 14.3857Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "delete02": [["path", { "d": "M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M9.5 11V17M14.5 11V17", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "download01": [["path", { "d": "M2.99969 17.0002C2.99969 17.9302 2.99969 18.3952 3.10192 18.7767C3.37932 19.8119 4.18796 20.6206 5.22324 20.898C5.60474 21.0002 6.06972 21.0002 6.99969 21.0002L16.9997 21.0002C17.9297 21.0002 18.3947 21.0002 18.7762 20.898C19.8114 20.6206 20.6201 19.8119 20.8975 18.7767C20.9997 18.3952 20.9997 17.9302 20.9997 17.0002", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M16.4998 11.5002C16.4998 11.5002 13.1856 16.0002 11.9997 16.0002C10.8139 16.0002 7.49976 11.5002 7.49976 11.5002M11.9997 15.0002V3.00016", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "ellipsis": [["path", { "d": "M12 12H12.5M19 12H19.5M5 12H5.5M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13ZM19 13C19.5523 13 20 12.5523 20 12C20 11.4477 19.5523 11 19 11C18.4477 11 18 11.4477 18 12C18 12.5523 18.4477 13 19 13ZM5 13C5.55228 13 6 12.5523 6 12C6 11.4477 5.55228 11 5 11C4.44772 11 4 11.4477 4 12C4 12.5523 4.44772 13 5 13Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "fileedit": [["path", { "d": "M13 20.8268V22H14.1734C14.5827 22 14.7874 22 14.9715 21.9238C15.1555 21.8475 15.3003 21.7028 15.5897 21.4134L20.4133 16.5894C20.6864 16.3164 20.8229 16.1799 20.8959 16.0327C21.0347 15.7525 21.0347 15.4236 20.8959 15.1434C20.8229 14.9961 20.6864 14.8596 20.4133 14.5866C20.1403 14.3136 20.0038 14.1771 19.8565 14.1041C19.5763 13.9653 19.2473 13.9653 18.9671 14.1041C18.8198 14.1771 18.6833 14.3136 18.4103 14.5866L18.4103 14.5866L13.5867 19.4106C13.2972 19.7 13.1525 19.8447 13.0762 20.0287C13 20.2128 13 20.4174 13 20.8268Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M19 11C19 11 19 9.4306 18.8478 9.06306C18.6955 8.69552 18.4065 8.40649 17.8284 7.82843L13.0919 3.09188C12.593 2.593 12.3436 2.34355 12.0345 2.19575C11.9702 2.165 11.9044 2.13772 11.8372 2.11401C11.5141 2 11.1614 2 10.4558 2C7.21082 2 5.58831 2 4.48933 2.88607C4.26731 3.06508 4.06508 3.26731 3.88607 3.48933C3 4.58831 3 6.21082 3 9.45584V14C3 17.7712 3 19.6569 4.17157 20.8284C5.23467 21.8915 6.8857 21.99 10 21.9991M12 2.5V3C12 5.82843 12 7.24264 12.8787 8.12132C13.7574 9 15.1716 9 18 9H18.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "flag02": [["path", { "d": "M4 7L4 21", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.7576 3.90865C8.45236 2.22497 5.85125 3.21144 4.55426 4.2192C4.32048 4.40085 4.20358 4.49167 4.10179 4.69967C4 4.90767 4 5.10138 4 5.4888V14.7319C4.9697 13.6342 7.87879 11.9328 11.7576 13.9086C15.224 15.6744 18.1741 14.9424 19.5697 14.1795C19.7633 14.0737 19.8601 14.0207 19.9301 13.9028C20 13.7849 20 13.6569 20 13.4009V5.87389C20 5.04538 20 4.63113 19.8027 4.48106C19.6053 4.33099 19.1436 4.459 18.2202 4.71504C16.64 5.15319 14.3423 5.22532 11.7576 3.90865Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "flame": [["path", { "d": "M12 21.25C16.1421 21.25 19.5 17.8669 19.5 13.6935C19.5 12.8913 19.5 12.089 19.2756 11.0606C19.1017 10.2635 19.0147 9.86498 18.7651 9.64636C18.5475 9.45581 18.3598 9.38913 18.0717 9.39998C17.7412 9.41242 17.1956 9.85347 16.1046 10.7356C16.0227 10.8018 15.9817 10.8349 15.7137 10.8321C15.5671 10.8306 15.2736 10.7004 15.1735 10.5925C14.9905 10.3952 14.9807 10.2443 14.9611 9.94242C14.7677 6.95746 13.8802 5.00687 12.9275 3.77389C12.393 3.08206 12.1257 2.73615 11.6196 2.75042C11.1135 2.7647 10.7283 3.32541 9.9578 4.44682C8.04184 7.23538 4.5 8.84241 4.5 13.6935C4.5 17.8669 7.85786 21.25 12 21.25Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M16 17.432C16 19.5407 14.2091 21.2501 12 21.2501C9.79086 21.2501 8 19.5407 8 17.432C8 16.3392 9.07446 14.8337 10.1096 13.6368C10.9149 12.7058 11.3175 12.2402 12 12.2402C12.6825 12.2402 13.0851 12.7058 13.8904 13.6368C14.9255 14.8337 16 16.3392 16 17.432Z", "stroke": "currentColor", "stroke-width": "1.5" }]],
    "folder01": [["path", { "d": "M13.6656 6.49446H16C18.8284 6.49446 20.2426 6.49446 21.1213 7.37314C22 8.25182 22 9.66603 22 12.4945V14.5C22 17.3284 22 18.7426 21.1213 19.6213C20.2426 20.5 18.8284 20.5 16 20.5H8C5.17157 20.5 3.75736 20.5 2.87868 19.6213C2 18.7426 2 17.3284 2 14.5V8.99183C2 6.65409 2 5.48521 2.61604 4.67881C2.7778 4.46706 2.96706 4.2778 3.17881 4.11604C3.98521 3.5 5.15409 3.5 7.49183 3.5C8.16633 3.5 8.50358 3.5 8.81392 3.60442C8.8976 3.63257 8.97932 3.66623 9.05854 3.70518C9.35239 3.84965 9.59179 4.08719 10.0706 4.56227L10.8483 5.33389C11.4254 5.9066 11.714 6.19295 12.08 6.3437C12.446 6.49446 12.8525 6.49446 13.6656 6.49446Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "folderinput": [["path", { "d": "M8 7H12M12 7H16.75C18.8567 7 19.91 7 20.6667 7.50559C20.9943 7.72447 21.2755 8.00572 21.4944 8.33329C22 9.08996 22 10.1433 22 12.25C22 15.7612 22 17.5167 21.1573 18.7779C20.7926 19.3238 20.3238 19.7926 19.7779 20.1573C18.5167 21 16.7612 21 13.25 21H12C7.28595 21 4.92893 21 3.46447 19.5355C3.03965 19.1107 2.73806 18.6108 2.52396 18M12 7L11.3666 5.73313C10.8418 4.68358 10.3622 3.62712 9.19926 3.19101C8.6899 3 8.10802 3 6.94427 3C5.1278 3 4.21956 3 3.53806 3.38032C3.05227 3.65142 2.65142 4.05227 2.38032 4.53806C2 5.21956 2 6.1278 2 7.94427V10", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M9.00002 17C9.00002 17 12 14.7905 12 14C12 13.2094 9 11 9 11M11 14L2 14", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "gitbranch": [["path", { "d": "M7 19H13C15.8284 19 17.2426 19 18.1213 18.1213C19 17.2426 19 15.8284 19 13V10M19 10C19.7002 10 21.0085 11.9943 21.5 12.5M19 10C18.2998 10 16.9915 11.9943 16.5 12.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M5 7L5 17", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["circle", { "cx": "5", "cy": "5", "r": "2", "stroke": "currentColor", "stroke-width": "1.5" }], ["circle", { "cx": "19", "cy": "5", "r": "2", "stroke": "currentColor", "stroke-width": "1.5" }], ["circle", { "cx": "5", "cy": "19", "r": "2", "stroke": "currentColor", "stroke-width": "1.5" }]],
    "headphones": [["path", { "d": "M20.0849 17C20.5849 15.5 21 13.4368 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4368 3.41512 15.5 3.91512 17", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M8.97651 19.6043L7.23857 14.6127C7.05341 14.1466 6.4617 13.9131 5.97493 14.0297C4.46441 14.5333 3.6462 16.1718 4.14742 17.6895L4.58543 19.0158C5.08664 20.5334 6.71747 21.3555 8.22799 20.8519C8.68896 20.6556 9.10449 20.0897 8.97651 19.6043Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M15.0235 19.6043L16.7614 14.6127C16.9466 14.1466 17.5383 13.9131 18.0251 14.0297C19.5356 14.5333 20.3538 16.1718 19.8526 17.6895L19.4146 19.0158C18.9134 20.5334 17.2825 21.3555 15.772 20.8519C15.311 20.6556 14.8955 20.0897 15.0235 19.6043Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "heart": [["path", { "d": "M2 8.69444C2 13.0348 7.58942 17.858 10.4107 19.9677C11.3601 20.6776 12.6399 20.6776 13.5893 19.9677C16.4106 17.858 22 13.0348 22 8.69444C22 5.82563 19.8947 3.5 17 3.5C15.5 3.5 14 4 12 6C10 4 8.5 3.5 7 3.5C4.10526 3.5 2 5.82563 2 8.69444Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "home01": [["path", { "d": "M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "layers01": [["path", { "d": "M8.64298 3.14559L6.93816 3.93362C4.31272 5.14719 3 5.75397 3 6.75C3 7.74603 4.31272 8.35281 6.93817 9.56638L8.64298 10.3544C10.2952 11.1181 11.1214 11.5 12 11.5C12.8786 11.5 13.7048 11.1181 15.357 10.3544L17.0618 9.56638C19.6873 8.35281 21 7.74603 21 6.75C21 5.75397 19.6873 5.14719 17.0618 3.93362L15.357 3.14559C13.7048 2.38186 12.8786 2 12 2C11.1214 2 10.2952 2.38186 8.64298 3.14559Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M20.788 11.0972C20.9293 11.2959 21 11.5031 21 11.7309C21 12.7127 19.6873 13.3109 17.0618 14.5072L15.357 15.284C13.7048 16.0368 12.8786 16.4133 12 16.4133C11.1214 16.4133 10.2952 16.0368 8.64298 15.284L6.93817 14.5072C4.31272 13.3109 3 12.7127 3 11.7309C3 11.5031 3.07067 11.2959 3.212 11.0972", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M20.3767 16.2661C20.7922 16.5971 21 16.927 21 17.3176C21 18.2995 19.6873 18.8976 17.0618 20.0939L15.357 20.8707C13.7048 21.6236 12.8786 22 12 22C11.1214 22 10.2952 21.6236 8.64298 20.8707L6.93817 20.0939C4.31272 18.8976 3 18.2995 3 17.3176C3 16.927 3.20778 16.5971 3.62334 16.2661", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "layoutgrid": [["path", { "d": "M20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M21.5 12L2.5 12", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 2.5L12 21.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }]],
    "library": [["path", { "d": "M2 7C2 5.59987 2 4.8998 2.27248 4.36502C2.51217 3.89462 2.89462 3.51217 3.36502 3.27248C3.8998 3 4.59987 3 6 3C7.40013 3 8.1002 3 8.63498 3.27248C9.10538 3.51217 9.48783 3.89462 9.72752 4.36502C10 4.8998 10 5.59987 10 7V17C10 18.4001 10 19.1002 9.72752 19.635C9.48783 20.1054 9.10538 20.4878 8.63498 20.7275C8.1002 21 7.40013 21 6 21C4.59987 21 3.8998 21 3.36502 20.7275C2.89462 20.4878 2.51217 20.1054 2.27248 19.635C2 19.1002 2 18.4001 2 17V7Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M6.125 17H6M6.25 17C6.25 17.1381 6.13807 17.25 6 17.25C5.86193 17.25 5.75 17.1381 5.75 17C5.75 16.8619 5.86193 16.75 6 16.75C6.13807 16.75 6.25 16.8619 6.25 17Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M17.9062 16.6934H17.7812M18.0312 16.6934C18.0312 16.8314 17.9193 16.9434 17.7812 16.9434C17.6432 16.9434 17.5312 16.8314 17.5312 16.6934C17.5312 16.5553 17.6432 16.4434 17.7812 16.4434C17.9193 16.4434 18.0312 16.5553 18.0312 16.6934Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2 7H10", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.4486 8.26843C11.0937 6.93838 10.9163 6.27336 11.0385 5.69599C11.146 5.18812 11.4108 4.72747 11.7951 4.38005C12.2319 3.98508 12.8942 3.80689 14.2187 3.4505C15.5432 3.09412 16.2055 2.91593 16.7804 3.03865C17.2862 3.1466 17.7449 3.41256 18.0909 3.79841C18.4842 4.23706 18.6617 4.90209 19.0166 6.23213L21.5514 15.7316C21.9063 17.0616 22.0837 17.7266 21.9615 18.304C21.854 18.8119 21.5892 19.2725 21.2049 19.62C20.7681 20.0149 20.1058 20.1931 18.7813 20.5495C17.4568 20.9059 16.7945 21.0841 16.2196 20.9614C15.7138 20.8534 15.2551 20.5874 14.9091 20.2016C14.5158 19.7629 14.3383 19.0979 13.9834 17.7679L11.4486 8.26843Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 8.00019L18.5001 6", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "link02": [["path", { "d": "M14.9961 17H16.9961C19.7575 17 21.9961 14.7614 21.9961 12C21.9961 9.23858 19.7575 7 16.9961 7H14.9961M8.99609 17H6.99609C4.23467 17 1.99609 14.7614 1.99609 12C1.99609 9.23858 4.23467 7 6.99609 7H8.99609", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M8.49609 12H15.4961", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "list": [["path", { "d": "M9.12109 5H21.1211", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M9.12109 12H21.1211", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M9.12109 19H21.1211", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M3.24609 5H3.12109M3.37109 5C3.37109 5.13807 3.25916 5.25 3.12109 5.25C2.98302 5.25 2.87109 5.13807 2.87109 5C2.87109 4.86193 2.98302 4.75 3.12109 4.75C3.25916 4.75 3.37109 4.86193 3.37109 5Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M3.24609 12H3.12109M3.37109 12C3.37109 12.1381 3.25916 12.25 3.12109 12.25C2.98302 12.25 2.87109 12.1381 2.87109 12C2.87109 11.8619 2.98302 11.75 3.12109 11.75C3.25916 11.75 3.37109 11.8619 3.37109 12Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M3.24609 19H3.12109M3.37109 19C3.37109 19.1381 3.25916 19.25 3.12109 19.25C2.98302 19.25 2.87109 19.1381 2.87109 19C2.87109 18.8619 2.98302 18.75 3.12109 18.75C3.25916 18.75 3.37109 18.8619 3.37109 19Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "locatefixed": [["circle", { "cx": "11.9961", "cy": "12", "r": "7", "stroke": "currentColor", "stroke-width": "1.5" }], ["circle", { "cx": "11.9961", "cy": "12", "r": "3", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M18.9961 12H21.9961", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M1.99609 12H4.99609", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.9961 19L11.9961 22", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 2L12 5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "mail01": [["path", { "d": "M2 6L8.91302 9.91697C11.4616 11.361 12.5384 11.361 15.087 9.91697L22 6", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2.01577 13.4756C2.08114 16.5412 2.11383 18.0739 3.24496 19.2094C4.37608 20.3448 5.95033 20.3843 9.09883 20.4634C11.0393 20.5122 12.9607 20.5122 14.9012 20.4634C18.0497 20.3843 19.6239 20.3448 20.7551 19.2094C21.8862 18.0739 21.9189 16.5412 21.9842 13.4756C22.0053 12.4899 22.0053 11.5101 21.9842 10.5244C21.9189 7.45886 21.8862 5.92609 20.7551 4.79066C19.6239 3.65523 18.0497 3.61568 14.9012 3.53657C12.9607 3.48781 11.0393 3.48781 9.09882 3.53656C5.95033 3.61566 4.37608 3.65521 3.24495 4.79065C2.11382 5.92608 2.08114 7.45885 2.01576 10.5244C1.99474 11.5101 1.99475 12.4899 2.01577 13.4756Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "mailopen": [["path", { "d": "M5.00035 7L3.78154 7.81253C2.90783 8.39501 2.47097 8.68625 2.23422 9.13041C1.99747 9.57457 1.99923 10.0966 2.00273 11.1406C2.00696 12.3975 2.01864 13.6782 2.05099 14.9741C2.12773 18.0487 2.16611 19.586 3.29651 20.7164C4.42691 21.8469 5.98497 21.8858 9.10108 21.9637C11.0397 22.0121 12.9611 22.0121 14.8996 21.9637C18.0158 21.8858 19.5738 21.8469 20.7042 20.7164C21.8346 19.586 21.873 18.0487 21.9497 14.9741C21.9821 13.6782 21.9937 12.3975 21.998 11.1406C22.0015 10.0966 22.0032 9.57456 21.7665 9.13041C21.5297 8.68625 21.0929 8.39501 20.2191 7.81253L19.0003 7", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2 10L8.91302 14.1478C10.417 15.0502 11.169 15.5014 12 15.5014C12.831 15.5014 13.583 15.0502 15.087 14.1478L22 10", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M4.99998 12V6C4.99998 4.11438 4.99998 3.17157 5.58577 2.58579C6.17156 2 7.11437 2 8.99998 2H15C16.8856 2 17.8284 2 18.4142 2.58579C19 3.17157 19 4.11438 19 6V12", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M10 10H14M10 6H14", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "mic01": [["path", { "d": "M7 6.5C7 4.01472 9.01472 2 11.5 2C13.9853 2 16 4.01472 16 6.5V11.5C16 13.9853 13.9853 16 11.5 16C9.01472 16 7 13.9853 7 11.5V6.5Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.5 19H11.0828C7.57267 19 4.57706 16.4623 4 13M11.5 19H11.9172C15.4273 19 18.4229 16.4623 19 13M11.5 19V22", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "minus": [["path", { "d": "M20.9922 12L2.99219 12", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "moon": [["path", { "d": "M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 22C15.3137 22 18 17.5228 18 12C18 6.47715 15.3137 2 12 2", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M10 14.5C10 15.3284 9.32843 16 8.5 16C7.67157 16 7 15.3284 7 14.5C7 13.6716 7.67157 13 8.5 13C9.32843 13 10 13.6716 10 14.5Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.125 7H11M11.25 7C11.25 7.13807 11.1381 7.25 11 7.25C10.8619 7.25 10.75 7.13807 10.75 7C10.75 6.86193 10.8619 6.75 11 6.75C11.1381 6.75 11.25 6.86193 11.25 7Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "navigation": [["path", { "d": "M15.8353 4.29256L8.34527 7.32048C4.79302 8.75652 3.0169 9.47453 3.00021 10.459C2.99809 10.5846 3.01186 10.7098 3.04121 10.8319C3.2714 11.7893 5.16111 12.1042 8.94051 12.7341C9.85191 12.886 10.3076 12.962 10.6276 13.2454C10.6725 13.2852 10.715 13.3277 10.7548 13.3726C11.0382 13.6925 11.1141 14.1482 11.266 15.0597C11.8959 18.8389 12.2109 20.7286 13.1682 20.9588C13.2902 20.9881 13.4156 21.0019 13.5411 20.9998C14.5256 20.9831 15.2435 19.207 16.6795 15.6549L19.7074 8.16477C20.8293 5.38967 21.3902 4.00211 20.6941 3.30595C19.9979 2.60978 18.6104 3.17071 15.8353 4.29256Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "notification01": [["path", { "d": "M15.5 18C15.5 19.933 13.933 21.5 12 21.5C10.067 21.5 8.5 19.933 8.5 18", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M19.2311 18H4.76887C3.79195 18 3 17.208 3 16.2311C3 15.762 3.18636 15.3121 3.51809 14.9803L4.12132 14.3771C4.68393 13.8145 5 13.0514 5 12.2558V9.5C5 5.63401 8.13401 2.5 12 2.5C15.866 2.5 19 5.634 19 9.5V12.2558C19 13.0514 19.3161 13.8145 19.8787 14.3771L20.4819 14.9803C20.8136 15.3121 21 15.762 21 16.2311C21 17.208 20.208 18 19.2311 18Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "pencil": [["path", { "d": "M6 22V13.6944C6 12.1287 6 11.3459 6.21454 10.6077C6.42908 9.86948 6.84589 9.21812 7.6795 7.91542L10.3359 3.76419C11.0885 2.58806 11.4648 2 12 2C12.5352 2 12.9115 2.58806 13.6641 3.76419L16.3205 7.91542C17.1541 9.21812 17.5709 9.86948 17.7855 10.6077C18 11.3459 18 12.1287 18 13.6944V22", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M7 11C7.63152 11.3231 8.4887 11.9732 9.28009 11.9991C10.2988 12.0324 10.9868 11.1372 12 11.1372C13.0132 11.1372 13.7012 12.0324 14.7199 11.9991C15.5113 11.9732 16.3685 11.3231 17 11", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 12L12 22", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M10 5H14", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "play": [["path", { "d": "M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "plus": [["path", { "d": "M11.9922 4.00012V20.0001M19.9922 12.0001H3.99222", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "rotateccw": [["path", { "d": "M3.99219 2V5.13219C3.99219 5.42605 4.35943 5.55908 4.54746 5.33333C6.37759 3.2875 9.03718 2 11.9973 2C17.5173 2 21.9922 6.47715 21.9922 12C21.9922 15.9582 19.6937 19.3793 16.3592 21", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.7269 22.0003C12.1938 22.0003 12.6533 21.9691 13.1033 21.9086M2.25756 8.66699C2.14516 9.06418 2.05696 9.4656 1.99219 9.86925M2.02676 13.5383C2.09706 13.9384 2.18863 14.3345 2.30071 14.7247M3.8251 17.9966C4.06343 18.35 4.32178 18.6902 4.59928 19.0149M7.42075 21.361C7.77446 21.5634 8.14261 21.7466 8.52446 21.9086", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "rows3": [["path", { "d": "M2.49219 15.5H21.4922", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2.49219 8.5H21.4922", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2.49219 12C2.49219 7.52166 2.49219 5.28249 3.88343 3.89124C5.27467 2.5 7.51384 2.5 11.9922 2.5C16.4705 2.5 18.7097 2.5 20.1009 3.89124C21.4922 5.28249 21.4922 7.52166 21.4922 12C21.4922 16.4783 21.4922 18.7175 20.1009 20.1088C18.7097 21.5 16.4705 21.5 11.9922 21.5C7.51384 21.5 5.27467 21.5 3.88343 20.1088C2.49219 18.7175 2.49219 16.4783 2.49219 12Z", "stroke": "currentColor", "stroke-width": "1.5" }]],
    "search01": [["path", { "d": "M17 17L21 21", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "share08": [["path", { "d": "M21 6.5C21 8.15685 19.6569 9.5 18 9.5C16.3431 9.5 15 8.15685 15 6.5C15 4.84315 16.3431 3.5 18 3.5C19.6569 3.5 21 4.84315 21 6.5Z", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12Z", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M21 17.5C21 19.1569 19.6569 20.5 18 20.5C16.3431 20.5 15 19.1569 15 17.5C15 15.8431 16.3431 14.5 18 14.5C19.6569 14.5 21 15.8431 21 17.5Z", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M8.72852 10.7495L15.2285 7.75M8.72852 13.25L15.2285 16.2495", "stroke": "currentColor", "stroke-width": "1.5" }]],
    "shoppingbag01": [["path", { "d": "M3.32352 13.0113C3.6739 10.009 4.18586 7.75784 4.66063 6.15851C5.04994 4.84711 5.24459 4.19141 6.04283 3.5957C6.84107 3 7.65697 3 9.28876 3H14.7113C16.3431 3 17.159 3 17.9572 3.5957C18.7554 4.19141 18.9501 4.84711 19.3394 6.15851C19.8142 7.75784 20.3261 10.009 20.6765 13.0113C21.0895 16.5497 21.2959 18.3189 20.1027 19.6594C18.9095 21 16.9758 21 13.1084 21H10.8916C7.02422 21 5.09052 21 3.89731 19.6594C2.70411 18.3189 2.91058 16.5497 3.32352 13.0113Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M9 7C9 8.65685 10.3431 10 12 10C13.6569 10 15 8.65685 15 7", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "slidershorizontal": [["path", { "d": "M2.99982 12.0002H10.9998", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M13.9998 5.00015L20.9998 5.00015", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M11.9998 19.0002L20.9998 19.0002", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2.99982 5.00015H9.99982M9.99982 5.00015V3.00015M9.99982 5.00015V7.00015", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M2.99982 19.0002H7.99982M7.99982 19.0002V17.0002M7.99982 19.0002V21.0002", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M14.9998 12.0002L20.9998 12.0002M14.9998 12.0002V10.0002M14.9998 12.0002V14.0002", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "smartwatch01": [["circle", { "cx": "12", "cy": "12", "r": "6", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M8 7.5C8 7.5 8.89734 5.92822 9.06196 4.01957C9.13851 3.13198 9.17678 2.68819 9.42636 2.43221C9.67594 2.17623 9.97701 2.14256 10.5792 2.07523C10.9774 2.03069 11.451 2 12 2C12.549 2 13.0226 2.03069 13.4208 2.07523C14.023 2.14256 14.3241 2.17623 14.5736 2.43221C14.8232 2.68819 14.8615 3.13198 14.938 4.01957C15.1027 5.92822 16 7.5 16 7.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M16 16.5C16 16.5 15.1027 18.0718 14.938 19.9804C14.8615 20.868 14.8232 21.3118 14.5736 21.5678C14.3241 21.8238 14.023 21.8574 13.4208 21.9248C13.0226 21.9693 12.549 22 12 22C11.451 22 10.9774 21.9693 10.5792 21.9248C9.97701 21.8574 9.67594 21.8238 9.42636 21.5678C9.17678 21.3118 9.13851 20.868 9.06196 19.9804C8.89734 18.0718 8 16.5 8 16.5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "smartphone": [["path", { "d": "M13.4929 2.00049H10.4929C8.1359 2.00049 6.95739 2.00049 6.22515 2.73272C5.49292 3.46495 5.49292 4.64347 5.49292 7.00049V17.0005C5.49292 19.3575 5.49292 20.536 6.22515 21.2683C6.95739 22.0005 8.1359 22.0005 10.4929 22.0005H13.4929C15.8499 22.0005 17.0285 22.0005 17.7607 21.2683C18.4929 20.536 18.4929 19.3575 18.4929 17.0005V7.00049C18.4929 4.64347 18.4929 3.46495 17.7607 2.73272C17.0285 2.00049 15.8499 2.00049 13.4929 2.00049Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M13.9929 2.00049H9.99292L10.2165 2.4477C10.3859 2.78649 10.7322 3.00049 11.111 3.00049H12.8749C13.2537 3.00049 13.5999 2.78649 13.7693 2.4477L13.9929 2.00049Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "sunrise": [["path", { "d": "M9.5 6.5C9.99153 5.9943 11.2998 4 12 4M14.5 6.5C14.0085 5.9943 12.7002 4 12 4M12 4V10", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M18.3633 10.6357L16.9491 12.05", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M3 17H5", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M5.63657 10.6356L7.05078 12.0498", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M21 17H19", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M21 20H3", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }], ["path", { "d": "M16 17C16 14.7909 14.2091 13 12 13C9.79086 13 8 14.7909 8 17", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }]],
    "tag01": [["path", { "d": "M8 2H9.01472C10.241 2 10.8541 2 11.4054 2.22836C11.9567 2.45672 12.3903 2.89027 13.2574 3.75736L21.1262 11.6263C21.6841 12.1867 21.9982 12.9449 22 13.7357L22 13.75L22 13.7643C21.9982 14.5551 21.6841 15.3133 21.1262 15.8737L15.8737 21.1262C15.3133 21.6841 14.5551 21.9982 13.7643 22L13.75 22L13.7357 22C12.9449 21.9982 12.1867 21.6841 11.6263 21.1262L3.75736 13.2574C2.89027 12.3903 2.45672 11.9567 2.22836 11.4054C2 10.8541 2 10.241 2 9.01472V8C2 5.17157 2 3.75736 2.87868 2.87868C3.75736 2 5.17157 2 8 2Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M7.5 7.25V7.5M8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5Z", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
    "text": [["path", { "d": "M15 21.001H9", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M12 3.00001V21.0008M12 3.00001C13.3874 3.00001 15.1695 3.03055 16.5884 3.17649C17.1885 3.2382 17.4886 3.26906 17.7541 3.37791C18.3066 3.60429 18.7518 4.10063 18.9194 4.67681C19 4.95382 19 5.26992 19 5.90215M12 3.00001C10.6126 3.00001 8.83047 3.03055 7.41161 3.17649C6.8115 3.2382 6.51144 3.26906 6.24586 3.37791C5.69344 3.60429 5.24816 4.10063 5.08057 4.67681C5 4.95382 5 5.26992 5 5.90215", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }]],
    "users": [["path", { "d": "M16.5 20V16.9852C16.5 16.364 16.2184 15.7658 15.6838 15.4494C14.1574 14.546 12.1714 14 10 14C7.82863 14 5.84261 14.546 4.31618 15.4494C3.78162 15.7658 3.5 16.364 3.5 16.9852V20", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["circle", { "cx": "10", "cy": "7.5", "r": "3.5", "stroke": "currentColor", "stroke-width": "1.5" }], ["path", { "d": "M20.5 20.001V16.9862C20.5 16.365 20.2184 15.7667 19.6838 15.4504C19.171 15.1468 18.6062 14.8837 18 14.668", "stroke": "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "1.5" }], ["path", { "d": "M15 4.14453C16.4457 4.57481 17.5 5.91408 17.5 7.49959C17.5 9.0851 16.4457 10.4244 15 10.8547", "stroke": "currentColor", "stroke-linecap": "round", "stroke-width": "1.5" }]],
    "zap": [["path", { "d": "M8.62814 12.6736H8.16918C6.68545 12.6736 5.94358 12.6736 5.62736 12.1844C5.31114 11.6953 5.61244 11.0138 6.21504 9.65083L8.02668 5.55323C8.57457 4.314 8.84852 3.69438 9.37997 3.34719C9.91142 3 10.5859 3 11.935 3H14.0244C15.6632 3 16.4826 3 16.7916 3.53535C17.1007 4.0707 16.6942 4.78588 15.8811 6.21623L14.8092 8.10188C14.405 8.81295 14.2029 9.16849 14.2057 9.45952C14.2094 9.83775 14.4105 10.1862 14.7354 10.377C14.9854 10.5239 15.3927 10.5239 16.2074 10.5239C17.2373 10.5239 17.7523 10.5239 18.0205 10.7022C18.3689 10.9338 18.5513 11.3482 18.4874 11.7632C18.4382 12.0826 18.0918 12.4656 17.399 13.2317L11.8639 19.3523C10.7767 20.5545 10.2331 21.1556 9.86807 20.9654C9.50303 20.7751 9.67833 19.9822 10.0289 18.3962L10.7157 15.2896C10.9826 14.082 11.1161 13.4782 10.7951 13.0759C10.4741 12.6736 9.85877 12.6736 8.62814 12.6736Z", "stroke": "currentColor", "stroke-linejoin": "round", "stroke-width": "1.5" }]],
};
/** A Hugeicons icon as an `<svg>` (24 px, currentColor), or null when there is none of that name. */
function hugeicon(name, className = '') {
    const parts = name ? HUGEICONS[name.trim().toLowerCase().replace(/[-_\s]|icon$/g, '')] : undefined;
    if (!parts)
        return null;
    return s('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none', color: 'currentColor', 'aria-hidden': 'true', class: className }, ...parts.map(([tag, attrs]) => s(tag, attrs)));
}

var lgCss = "@layer theme,base,components,utilities;@layer base{:where([data-mo-lg],[data-mo-lg] *),:where([data-mo-lg],[data-mo-lg] *)::before,:where([data-mo-lg],[data-mo-lg] *)::after{box-sizing:border-box;margin:0;padding:0;border:0 solid}:where([data-mo-lg] :is(button,input,select,textarea,optgroup)),:where(button[data-mo-lg],input[data-mo-lg]){font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;border-radius:0;background-color:transparent;opacity:1}:where([data-mo-lg] :is(button,[role=button])),:where(button[data-mo-lg]){cursor:pointer}:where([data-mo-lg] :is(img,svg,video,canvas,audio,iframe,embed,object)),:where(svg[data-mo-lg]){display:block;vertical-align:middle}:where([data-mo-lg] :is(h1,h2,h3,h4,h5,h6)){font-size:inherit;font-weight:inherit}:where([data-mo-lg] :is(ol,ul,menu)){list-style:none}:where([data-mo-lg] a,a[data-mo-lg]){color:inherit;text-decoration:inherit}:where([data-mo-lg] :is(input,textarea))::placeholder{opacity:1;color:color-mix(in oklab,currentcolor 50%,transparent)}:where([data-mo-lg] [hidden]:not([hidden=until-found])){display:none!important}:where([data-mo-lg] :is(b,strong)){font-weight:bolder}:where([data-mo-lg] :is(code,kbd,samp,pre)){font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:1em}}@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:inline))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-scale-x:1;--tw-scale-y:1;--tw-scale-z:1;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-pan-x:initial;--tw-pan-y:initial;--tw-pinch-zoom:initial;--tw-border-style:solid;--tw-leading:initial;--tw-font-weight:initial;--tw-tracking:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-outline-style:solid;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial;--tw-ease:initial;--tw-content:\"\"}}}@layer theme{:root,:host{--mo-font-mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,\"Liberation Mono\",\"Courier New\",monospace;--mo-color-red-400:oklch(70.4% .191 22.216);--mo-color-red-600:oklch(57.7% .245 27.325);--mo-color-orange-500:oklch(70.5% .213 47.604);--mo-color-orange-600:oklch(64.6% .222 41.116);--mo-color-amber-300:oklch(87.9% .169 91.605);--mo-color-amber-400:oklch(82.8% .189 84.429);--mo-color-amber-500:oklch(76.9% .188 70.08);--mo-color-amber-600:oklch(66.6% .179 58.318);--mo-color-emerald-400:oklch(76.5% .177 163.223);--mo-color-emerald-500:oklch(69.6% .17 162.48);--mo-color-emerald-600:oklch(59.6% .145 163.225);--mo-color-emerald-700:oklch(50.8% .118 165.612);--mo-color-sky-400:oklch(74.6% .16 232.661);--mo-color-sky-500:oklch(68.5% .169 237.323);--mo-color-sky-700:oklch(50% .134 242.749);--mo-color-blue-600:oklch(54.6% .245 262.881);--mo-color-violet-600:oklch(54.1% .281 293.009);--mo-color-purple-600:oklch(55.8% .288 302.321);--mo-color-rose-600:oklch(58.6% .253 17.585);--mo-color-neutral-200:oklch(92.2% 0 none);--mo-color-neutral-300:oklch(87% 0 none);--mo-color-neutral-400:oklch(70.8% 0 none);--mo-color-neutral-500:oklch(55.6% 0 none);--mo-color-neutral-600:oklch(43.9% 0 none);--mo-color-neutral-700:oklch(37.1% 0 none);--mo-color-neutral-800:oklch(26.9% 0 none);--mo-color-neutral-900:oklch(20.5% 0 none);--mo-color-neutral-950:oklch(14.5% 0 none);--mo-color-stone-200:oklch(92.3% .003 48.717);--mo-color-stone-300:oklch(86.9% .005 56.366);--mo-color-stone-400:oklch(70.9% .01 56.259);--mo-color-stone-500:oklch(55.3% .013 58.071);--mo-color-stone-600:oklch(44.4% .011 73.639);--mo-color-stone-700:oklch(37.4% .01 67.558);--mo-color-stone-800:oklch(26.8% .007 34.298);--mo-color-black:#000;--mo-color-white:#fff;--mo-spacing:.25rem;--mo-container-xs:20rem;--mo-container-sm:24rem;--mo-container-md:28rem;--mo-container-xl:36rem;--mo-container-2xl:42rem;--mo-text-xs:.75rem;--mo-text-xs--line-height:calc(1 / .75);--mo-text-sm:.875rem;--mo-text-sm--line-height:calc(1.25 / .875);--mo-text-base:1rem;--mo-text-base--line-height:calc(1.5 / 1);--mo-text-lg:1.125rem;--mo-text-lg--line-height:calc(1.75 / 1.125);--mo-text-xl:1.25rem;--mo-text-xl--line-height:calc(1.75 / 1.25);--mo-text-2xl:1.5rem;--mo-text-2xl--line-height:calc(2 / 1.5);--mo-text-3xl:1.875rem;--mo-text-3xl--line-height:calc(2.25 / 1.875);--mo-text-4xl:2.25rem;--mo-text-4xl--line-height:calc(2.5 / 2.25);--mo-text-6xl:3.75rem;--mo-text-6xl--line-height:1;--mo-text-7xl:4.5rem;--mo-text-7xl--line-height:1;--mo-font-weight-light:300;--mo-font-weight-normal:400;--mo-font-weight-medium:500;--mo-font-weight-semibold:600;--mo-tracking-tight:-.025em;--mo-tracking-wide:.025em;--mo-leading-tight:1.25;--mo-leading-snug:1.375;--mo-leading-relaxed:1.625;--mo-radius-md:.375rem;--mo-radius-lg:.5rem;--mo-radius-xl:.75rem;--mo-radius-2xl:1rem;--mo-radius-3xl:1.5rem;--mo-ease-out:cubic-bezier(0,0,.2,1);--mo-ease-in-out:cubic-bezier(.4,0,.2,1);--mo-blur-md:12px;--mo-default-transition-duration:.15s;--mo-default-transition-timing-function:cubic-bezier(.4,0,.2,1);--mo-font-display:\"Cal Sans\",\"Geist\",ui-sans-serif,system-ui,sans-serif}}@layer base,components;@layer utilities{.mo\\:\\@container{container-type:inline-size}.mo\\:pointer-events-none{pointer-events:none}.mo\\:invisible{visibility:hidden}.mo\\:visible{visibility:visible}.mo\\:sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.mo\\:absolute{position:absolute}.mo\\:fixed{position:fixed}.mo\\:relative{position:relative}.mo\\:static{position:static}.mo\\:sticky{position:sticky}.mo\\:inset-0{inset:0}.mo\\:inset-x-0{inset-inline:0}.mo\\:inset-x-2{inset-inline:calc(var(--mo-spacing) * 2)}.mo\\:-inset-y-2{inset-block:calc(var(--mo-spacing) * -2)}.mo\\:inset-y-0{inset-block:0}.mo\\:inset-y-2{inset-block:calc(var(--mo-spacing) * 2)}.mo\\:start-0{inset-inline-start:calc(var(--mo-spacing) * 0)}.mo\\:end-4{inset-inline-end:calc(var(--mo-spacing) * 4)}.mo\\:-top-1{top:calc(var(--mo-spacing) * -1)}.mo\\:-top-1\\.5{top:calc(var(--mo-spacing) * -1.5)}.mo\\:-top-2{top:calc(var(--mo-spacing) * -2)}.mo\\:-top-2\\.5{top:calc(var(--mo-spacing) * -2.5)}.mo\\:-top-3{top:calc(var(--mo-spacing) * -3)}.mo\\:-top-10{top:calc(var(--mo-spacing) * -10)}.mo\\:-top-24{top:calc(var(--mo-spacing) * -24)}.mo\\:-top-32{top:calc(var(--mo-spacing) * -32)}.mo\\:top-0{top:0}.mo\\:top-1{top:var(--mo-spacing)}.mo\\:top-1\\/2{top:50%}.mo\\:top-4{top:calc(var(--mo-spacing) * 4)}.mo\\:top-5{top:calc(var(--mo-spacing) * 5)}.mo\\:top-8{top:calc(var(--mo-spacing) * 8)}.mo\\:top-12{top:calc(var(--mo-spacing) * 12)}.mo\\:top-36{top:calc(var(--mo-spacing) * 36)}.mo\\:top-\\[38\\%\\]{top:38%}.mo\\:top-\\[calc\\(50\\%\\+14px\\)\\]{top:calc(50% + 14px)}.mo\\:top-full{top:100%}.mo\\:-right-2{right:calc(var(--mo-spacing) * -2)}.mo\\:-right-2\\.5{right:calc(var(--mo-spacing) * -2.5)}.mo\\:-right-3{right:calc(var(--mo-spacing) * -3)}.mo\\:-right-20{right:calc(var(--mo-spacing) * -20)}.mo\\:-right-px{right:-1px}.mo\\:right-0{right:0}.mo\\:right-4{right:calc(var(--mo-spacing) * 4)}.mo\\:right-16{right:calc(var(--mo-spacing) * 16)}.mo\\:right-24{right:calc(var(--mo-spacing) * 24)}.mo\\:right-\\[6\\%\\]{right:6%}.mo\\:right-full{right:100%}.mo\\:-bottom-16{bottom:calc(var(--mo-spacing) * -16)}.mo\\:-bottom-28{bottom:calc(var(--mo-spacing) * -28)}.mo\\:-bottom-40{bottom:calc(var(--mo-spacing) * -40)}.mo\\:bottom-0{bottom:0}.mo\\:bottom-8{bottom:calc(var(--mo-spacing) * 8)}.mo\\:bottom-full{bottom:100%}.mo\\:-left-1\\.5{left:calc(var(--mo-spacing) * -1.5)}.mo\\:-left-16{left:calc(var(--mo-spacing) * -16)}.mo\\:left-0{left:0}.mo\\:left-1{left:var(--mo-spacing)}.mo\\:left-1\\/2{left:50%}.mo\\:left-5{left:calc(var(--mo-spacing) * 5)}.mo\\:left-8{left:calc(var(--mo-spacing) * 8)}.mo\\:left-9{left:calc(var(--mo-spacing) * 9)}.mo\\:left-10{left:calc(var(--mo-spacing) * 10)}.mo\\:left-11{left:calc(var(--mo-spacing) * 11)}.mo\\:left-12{left:calc(var(--mo-spacing) * 12)}.mo\\:left-14{left:calc(var(--mo-spacing) * 14)}.mo\\:left-24{left:calc(var(--mo-spacing) * 24)}.mo\\:left-44{left:calc(var(--mo-spacing) * 44)}.mo\\:left-\\[8\\%\\]{left:8%}.mo\\:left-\\[22\\%\\]{left:22%}.mo\\:left-\\[52px\\]{left:52px}.mo\\:left-\\[92px\\]{left:92px}.mo\\:isolate{isolation:isolate}.mo\\:-z-10{z-index:calc(10 * -1)}.mo\\:-z-20{z-index:calc(20 * -1)}.mo\\:-z-\\[3\\]{z-index:calc(3 * -1)}.mo\\:z-0{z-index:0}.mo\\:z-10{z-index:10}.mo\\:z-20{z-index:20}.mo\\:z-40{z-index:40}.mo\\:z-50{z-index:50}.mo\\:z-\\[1\\]{z-index:1}.mo\\:z-\\[2\\]{z-index:2}.mo\\:z-\\[3\\]{z-index:3}.mo\\:z-\\[calc\\(100-var\\(--glass-toast-index\\,var\\(--toast-index\\)\\)\\)\\]{z-index:calc(100 - var(--glass-toast-index,var(--toast-index)))}.mo\\:col-span-2{grid-column:span 2/span 2}.mo\\:col-start-1{grid-column-start:1}.mo\\:col-start-2{grid-column-start:2}.mo\\:col-start-3{grid-column-start:3}.mo\\:row-start-1{grid-row-start:1}.mo\\:row-start-2{grid-row-start:2}.mo\\:row-start-3{grid-row-start:3}.mo\\:-m-4{margin:calc(var(--mo-spacing) * -4)}.mo\\:m-0{margin:0}.mo\\:m-auto{margin:auto}.mo\\:-mx-1\\.5{margin-inline:calc(var(--mo-spacing) * -1.5)}.mo\\:-mx-2{margin-inline:calc(var(--mo-spacing) * -2)}.mo\\:mx-2\\.5{margin-inline:calc(var(--mo-spacing) * 2.5)}.mo\\:mx-3\\.5{margin-inline:calc(var(--mo-spacing) * 3.5)}.mo\\:mx-4{margin-inline:calc(var(--mo-spacing) * 4)}.mo\\:my-0\\.5{margin-block:calc(var(--mo-spacing) * .5)}.mo\\:my-1{margin-block:var(--mo-spacing)}.mo\\:-mt-2\\.5{margin-top:calc(var(--mo-spacing) * -2.5)}.mo\\:mt-0\\.5{margin-top:calc(var(--mo-spacing) * .5)}.mo\\:mt-1{margin-top:var(--mo-spacing)}.mo\\:mt-1\\.5{margin-top:calc(var(--mo-spacing) * 1.5)}.mo\\:mt-2{margin-top:calc(var(--mo-spacing) * 2)}.mo\\:mt-2\\.5{margin-top:calc(var(--mo-spacing) * 2.5)}.mo\\:mt-3{margin-top:calc(var(--mo-spacing) * 3)}.mo\\:mt-4{margin-top:calc(var(--mo-spacing) * 4)}.mo\\:mt-6{margin-top:calc(var(--mo-spacing) * 6)}.mo\\:-mb-1{margin-bottom:calc(var(--mo-spacing) * -1)}.mo\\:mb-1{margin-bottom:var(--mo-spacing)}.mo\\:mb-2{margin-bottom:calc(var(--mo-spacing) * 2)}.mo\\:-ml-2{margin-left:calc(var(--mo-spacing) * -2)}.mo\\:ml-1\\.5{margin-left:calc(var(--mo-spacing) * 1.5)}.mo\\:ml-auto{margin-left:auto}.mo\\:box-content{box-sizing:content-box}.mo\\:block{display:block}.mo\\:contents{display:contents}.mo\\:flex{display:flex}.mo\\:grid{display:grid}.mo\\:hidden{display:none}.mo\\:inline{display:inline}.mo\\:inline-block{display:inline-block}.mo\\:inline-flex{display:inline-flex}.mo\\:aspect-\\[4\\/3\\]{aspect-ratio:4/3}.mo\\:aspect-square{aspect-ratio:1}.mo\\:size-1{width:var(--mo-spacing);height:var(--mo-spacing)}.mo\\:size-2{width:calc(var(--mo-spacing) * 2);height:calc(var(--mo-spacing) * 2)}.mo\\:size-2\\.5{width:calc(var(--mo-spacing) * 2.5);height:calc(var(--mo-spacing) * 2.5)}.mo\\:size-3{width:calc(var(--mo-spacing) * 3);height:calc(var(--mo-spacing) * 3)}.mo\\:size-3\\.5{width:calc(var(--mo-spacing) * 3.5);height:calc(var(--mo-spacing) * 3.5)}.mo\\:size-4{width:calc(var(--mo-spacing) * 4);height:calc(var(--mo-spacing) * 4)}.mo\\:size-5{width:calc(var(--mo-spacing) * 5);height:calc(var(--mo-spacing) * 5)}.mo\\:size-5\\.5{width:calc(var(--mo-spacing) * 5.5);height:calc(var(--mo-spacing) * 5.5)}.mo\\:size-6{width:calc(var(--mo-spacing) * 6);height:calc(var(--mo-spacing) * 6)}.mo\\:size-7{width:calc(var(--mo-spacing) * 7);height:calc(var(--mo-spacing) * 7)}.mo\\:size-8{width:calc(var(--mo-spacing) * 8);height:calc(var(--mo-spacing) * 8)}.mo\\:size-9{width:calc(var(--mo-spacing) * 9);height:calc(var(--mo-spacing) * 9)}.mo\\:size-9\\!{width:calc(var(--mo-spacing) * 9)!important;height:calc(var(--mo-spacing) * 9)!important}.mo\\:size-10{width:calc(var(--mo-spacing) * 10);height:calc(var(--mo-spacing) * 10)}.mo\\:size-12{width:calc(var(--mo-spacing) * 12);height:calc(var(--mo-spacing) * 12)}.mo\\:size-14{width:calc(var(--mo-spacing) * 14);height:calc(var(--mo-spacing) * 14)}.mo\\:size-16{width:calc(var(--mo-spacing) * 16);height:calc(var(--mo-spacing) * 16)}.mo\\:size-28{width:calc(var(--mo-spacing) * 28);height:calc(var(--mo-spacing) * 28)}.mo\\:size-40{width:calc(var(--mo-spacing) * 40);height:calc(var(--mo-spacing) * 40)}.mo\\:size-44{width:calc(var(--mo-spacing) * 44);height:calc(var(--mo-spacing) * 44)}.mo\\:size-48{width:calc(var(--mo-spacing) * 48);height:calc(var(--mo-spacing) * 48)}.mo\\:size-56{width:calc(var(--mo-spacing) * 56);height:calc(var(--mo-spacing) * 56)}.mo\\:size-72{width:calc(var(--mo-spacing) * 72);height:calc(var(--mo-spacing) * 72)}.mo\\:size-80{width:calc(var(--mo-spacing) * 80);height:calc(var(--mo-spacing) * 80)}.mo\\:size-96{width:calc(var(--mo-spacing) * 96);height:calc(var(--mo-spacing) * 96)}.mo\\:size-\\[18px\\]{width:18px;height:18px}.mo\\:size-\\[72px\\]{width:72px;height:72px}.mo\\:size-\\[88px\\]{width:88px;height:88px}.mo\\:size-auto{width:auto;height:auto}.mo\\:size-full{width:100%;height:100%}.mo\\:size-px{width:1px;height:1px}.mo\\:h-\\(--toast-front-height\\){height:var(--toast-front-height)}.mo\\:h-0{height:0}.mo\\:h-1{height:var(--mo-spacing)}.mo\\:h-3\\.5{height:calc(var(--mo-spacing) * 3.5)}.mo\\:h-4{height:calc(var(--mo-spacing) * 4)}.mo\\:h-5{height:calc(var(--mo-spacing) * 5)}.mo\\:h-6{height:calc(var(--mo-spacing) * 6)}.mo\\:h-7{height:calc(var(--mo-spacing) * 7)}.mo\\:h-8{height:calc(var(--mo-spacing) * 8)}.mo\\:h-9{height:calc(var(--mo-spacing) * 9)}.mo\\:h-10{height:calc(var(--mo-spacing) * 10)}.mo\\:h-11{height:calc(var(--mo-spacing) * 11)}.mo\\:h-12{height:calc(var(--mo-spacing) * 12)}.mo\\:h-14{height:calc(var(--mo-spacing) * 14)}.mo\\:h-16{height:calc(var(--mo-spacing) * 16)}.mo\\:h-20{height:calc(var(--mo-spacing) * 20)}.mo\\:h-24{height:calc(var(--mo-spacing) * 24)}.mo\\:h-28{height:calc(var(--mo-spacing) * 28)}.mo\\:h-36{height:calc(var(--mo-spacing) * 36)}.mo\\:h-44{height:calc(var(--mo-spacing) * 44)}.mo\\:h-72{height:calc(var(--mo-spacing) * 72)}.mo\\:h-80{height:calc(var(--mo-spacing) * 80)}.mo\\:h-96{height:calc(var(--mo-spacing) * 96)}.mo\\:h-\\[22px\\]{height:22px}.mo\\:h-\\[22rem\\]{height:22rem}.mo\\:h-\\[24rem\\]{height:24rem}.mo\\:h-\\[26rem\\]{height:26rem}.mo\\:h-\\[27rem\\]{height:27rem}.mo\\:h-\\[30rem\\]{height:30rem}.mo\\:h-\\[32rem\\]{height:32rem}.mo\\:h-\\[34rem\\]{height:34rem}.mo\\:h-\\[104px\\]{height:104px}.mo\\:h-\\[120px\\]{height:120px}.mo\\:h-\\[calc\\(var\\(--glass-toast-open\\)\\*var\\(--toast-height\\)\\+\\(1-var\\(--glass-toast-open\\)\\)\\*var\\(--toast-front-height\\)\\)\\]{height:calc(var(--glass-toast-open) * var(--toast-height) + (1 - var(--glass-toast-open)) * var(--toast-front-height))}.mo\\:h-fit{height:fit-content}.mo\\:h-full{height:100%}.mo\\:h-px{height:1px}.mo\\:max-h-72{max-height:calc(var(--mo-spacing) * 72)}.mo\\:max-h-\\[calc\\(100\\%-2rem\\)\\]{max-height:calc(100% - 2rem)}.mo\\:max-h-\\[calc\\(100dvh-2rem\\)\\]{max-height:calc(100dvh - 2rem)}.mo\\:max-h-\\[min\\(20rem\\,60vh\\)\\]{max-height:min(20rem,60vh)}.mo\\:min-h-11{min-height:calc(var(--mo-spacing) * 11)}.mo\\:w-0{width:0}.mo\\:w-1{width:var(--mo-spacing)}.mo\\:w-5{width:calc(var(--mo-spacing) * 5)}.mo\\:w-8{width:calc(var(--mo-spacing) * 8)}.mo\\:w-10{width:calc(var(--mo-spacing) * 10)}.mo\\:w-12{width:calc(var(--mo-spacing) * 12)}.mo\\:w-16{width:calc(var(--mo-spacing) * 16)}.mo\\:w-20{width:calc(var(--mo-spacing) * 20)}.mo\\:w-24{width:calc(var(--mo-spacing) * 24)}.mo\\:w-28{width:calc(var(--mo-spacing) * 28)}.mo\\:w-40{width:calc(var(--mo-spacing) * 40)}.mo\\:w-44{width:calc(var(--mo-spacing) * 44)}.mo\\:w-56{width:calc(var(--mo-spacing) * 56)}.mo\\:w-64{width:calc(var(--mo-spacing) * 64)}.mo\\:w-72{width:calc(var(--mo-spacing) * 72)}.mo\\:w-\\[72px\\]{width:72px}.mo\\:w-\\[88px\\]{width:88px}.mo\\:w-\\[min\\(20rem\\,calc\\(100\\%-2rem\\)\\)\\]{width:min(20rem,100% - 2rem)}.mo\\:w-\\[min\\(22\\.5rem\\,calc\\(100vw-2rem\\)\\)\\]{width:min(22.5rem,100vw - 2rem)}.mo\\:w-\\[min\\(28rem\\,calc\\(100\\%-2rem\\)\\)\\]{width:min(28rem,100% - 2rem)}.mo\\:w-fit{width:fit-content}.mo\\:w-full{width:100%}.mo\\:w-max{width:max-content}.mo\\:w-px{width:1px}.mo\\:max-w-2xl{max-width:var(--mo-container-2xl)}.mo\\:max-w-64{max-width:calc(var(--mo-spacing) * 64)}.mo\\:max-w-72{max-width:calc(var(--mo-spacing) * 72)}.mo\\:max-w-\\[13rem\\]{max-width:13rem}.mo\\:max-w-\\[316px\\]{max-width:316px}.mo\\:max-w-\\[min\\(25rem\\,100cqw-5rem\\)\\]{max-width:min(25rem,100cqw - 5rem)}.mo\\:max-w-full{max-width:100%}.mo\\:max-w-md{max-width:var(--mo-container-md)}.mo\\:max-w-sm{max-width:var(--mo-container-sm)}.mo\\:max-w-xl{max-width:var(--mo-container-xl)}.mo\\:max-w-xs{max-width:var(--mo-container-xs)}.mo\\:min-w-0{min-width:0}.mo\\:min-w-7{min-width:calc(var(--mo-spacing) * 7)}.mo\\:min-w-8{min-width:calc(var(--mo-spacing) * 8)}.mo\\:min-w-10{min-width:calc(var(--mo-spacing) * 10)}.mo\\:min-w-44{min-width:calc(var(--mo-spacing) * 44)}.mo\\:min-w-56{min-width:calc(var(--mo-spacing) * 56)}.mo\\:flex-1{flex:1}.mo\\:shrink-0{flex-shrink:0}.mo\\:grow{flex-grow:1}.mo\\:origin-\\(--transform-origin\\){transform-origin:var(--transform-origin)}.mo\\:origin-bottom{transform-origin:bottom}.mo\\:origin-left{transform-origin:0}.mo\\:-translate-1\\/2{--tw-translate-x:calc(calc(1 / 2 * 100%) * -1);--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:-translate-x-1\\/2{--tw-translate-x:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:-translate-y-1\\/2{--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:translate-y-2{--tw-translate-y:calc(var(--mo-spacing) * 2);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:\\[translate\\:var\\(--toast-swipe-x\\,0px\\)_calc\\(var\\(--y\\)\\+var\\(--toast-swipe-y\\,0px\\)\\)\\]{translate:var(--toast-swipe-x,0px) calc(var(--y) + var(--toast-swipe-y,0px))}.mo\\:scale-90{--tw-scale-x:90%;--tw-scale-y:90%;--tw-scale-z:90%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:scale-100{--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:\\[scale\\:calc\\(1-\\(1-var\\(--glass-toast-open\\)\\)\\*var\\(--glass-toast-index\\,var\\(--toast-index\\)\\)\\*0\\.05\\)\\]{scale:calc(1 - (1 - var(--glass-toast-open)) * var(--glass-toast-index,var(--toast-index)) * .05)}.mo\\:scale-\\[\\.4\\]{scale:.4}.mo\\:\\[transform\\:translateX\\(-75\\%\\)\\]{transform:translate(-75%)}.mo\\:\\[transform\\:translateX\\(75\\%\\)\\]{transform:translate(75%)}.mo\\:transform{transform:var(--tw-rotate-x,) var(--tw-rotate-y,) var(--tw-rotate-z,) var(--tw-skew-x,) var(--tw-skew-y,)}.mo\\:cursor-\\[inherit\\]{cursor:inherit}.mo\\:cursor-grab{cursor:grab}.mo\\:cursor-pointer{cursor:pointer}.mo\\:cursor-text{cursor:text}.mo\\:touch-pan-y{--tw-pan-y:pan-y;touch-action:var(--tw-pan-x,) var(--tw-pan-y,) var(--tw-pinch-zoom,)}.mo\\:touch-none{touch-action:none}.mo\\:resize{resize:both}.mo\\:\\[scrollbar-width\\:none\\]{scrollbar-width:none}.mo\\:appearance-none{appearance:none}.mo\\:grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.mo\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.mo\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.mo\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.mo\\:grid-rows-3{grid-template-rows:repeat(3,minmax(0,1fr))}.mo\\:grid-rows-\\[1fr_auto_1fr\\]{grid-template-rows:1fr auto 1fr}.mo\\:flex-col{flex-direction:column}.mo\\:flex-col-reverse{flex-direction:column-reverse}.mo\\:flex-row-reverse{flex-direction:row-reverse}.mo\\:flex-wrap{flex-wrap:wrap}.mo\\:flex-wrap-reverse{flex-wrap:wrap-reverse}.mo\\:place-items-center{place-items:center}.mo\\:content-start{align-content:flex-start}.mo\\:items-baseline{align-items:baseline}.mo\\:items-center{align-items:center}.mo\\:items-end{align-items:flex-end}.mo\\:items-start{align-items:flex-start}.mo\\:items-stretch{align-items:stretch}.mo\\:justify-between{justify-content:space-between}.mo\\:justify-center{justify-content:center}.mo\\:justify-end{justify-content:flex-end}.mo\\:justify-start{justify-content:flex-start}.mo\\:justify-items-center{justify-items:center}.mo\\:gap-0\\!{gap:0!important}.mo\\:gap-0\\.5{gap:calc(var(--mo-spacing) * .5)}.mo\\:gap-1{gap:var(--mo-spacing)}.mo\\:gap-1\\.5{gap:calc(var(--mo-spacing) * 1.5)}.mo\\:gap-2{gap:calc(var(--mo-spacing) * 2)}.mo\\:gap-2\\.5{gap:calc(var(--mo-spacing) * 2.5)}.mo\\:gap-3{gap:calc(var(--mo-spacing) * 3)}.mo\\:gap-3\\.5{gap:calc(var(--mo-spacing) * 3.5)}.mo\\:gap-4{gap:calc(var(--mo-spacing) * 4)}.mo\\:gap-5{gap:calc(var(--mo-spacing) * 5)}.mo\\:gap-6{gap:calc(var(--mo-spacing) * 6)}.mo\\:gap-8{gap:calc(var(--mo-spacing) * 8)}.mo\\:gap-10{gap:calc(var(--mo-spacing) * 10)}.mo\\:gap-\\[7px\\]{gap:7px}.mo\\:gap-\\[inherit\\]{gap:inherit}.mo\\:gap-x-8{column-gap:calc(var(--mo-spacing) * 8)}.mo\\:gap-y-5{row-gap:calc(var(--mo-spacing) * 5)}.mo\\:justify-self-start{justify-self:flex-start}.mo\\:truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.mo\\:overflow-clip{overflow:clip}.mo\\:overflow-hidden{overflow:hidden}.mo\\:overflow-visible{overflow:visible}.mo\\:overflow-visible\\!{overflow:visible!important}.mo\\:overflow-x-auto{overflow-x:auto}.mo\\:overflow-y-auto{overflow-y:auto}.mo\\:overscroll-contain{overscroll-behavior:contain}.mo\\:rounded{border-radius:.25rem}.mo\\:rounded-2xl{border-radius:var(--mo-radius-2xl)}.mo\\:rounded-3xl{border-radius:var(--mo-radius-3xl)}.mo\\:rounded-\\[5px\\]{border-radius:5px}.mo\\:rounded-\\[16px\\]{border-radius:16px}.mo\\:rounded-\\[18px\\]{border-radius:18px}.mo\\:rounded-\\[20px\\]{border-radius:20px}.mo\\:rounded-\\[22px\\]{border-radius:22px}.mo\\:rounded-\\[24px\\]{border-radius:24px}.mo\\:rounded-\\[28px\\]{border-radius:28px}.mo\\:rounded-\\[30px\\]{border-radius:30px}.mo\\:rounded-\\[32px\\]{border-radius:32px}.mo\\:rounded-\\[38px\\]{border-radius:38px}.mo\\:rounded-\\[inherit\\]{border-radius:inherit}.mo\\:rounded-full{border-radius:3.40282e38px}.mo\\:rounded-lg{border-radius:var(--mo-radius-lg)}.mo\\:rounded-md{border-radius:var(--mo-radius-md)}.mo\\:rounded-none{border-radius:0}.mo\\:rounded-xl{border-radius:var(--mo-radius-xl)}.mo\\:rounded-t-2xl{border-top-left-radius:var(--mo-radius-2xl);border-top-right-radius:var(--mo-radius-2xl)}.mo\\:border{border-style:var(--tw-border-style);border-width:1px}.mo\\:border-0{border-style:var(--tw-border-style);border-width:0}.mo\\:border-black\\/8{border-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:border-black\\/8{border-color:color-mix(in oklab,var(--mo-color-black) 8%,transparent)}}.mo\\:border-black\\/10{border-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:border-black\\/10{border-color:color-mix(in oklab,var(--mo-color-black) 10%,transparent)}}.mo\\:border-black\\/15{border-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:border-black\\/15{border-color:color-mix(in oklab,var(--mo-color-black) 15%,transparent)}}.mo\\:border-neutral-950\\/15{border-color:var(--mo-color-neutral-950)}@supports (color:color-mix(in lab,red,red)){.mo\\:border-neutral-950\\/15{border-color:color-mix(in oklab,var(--mo-color-neutral-950) 15%,transparent)}}.mo\\:border-transparent{border-color:#0000}.mo\\:bg-\\[\\#0a6cff\\]{background-color:#0a6cff}.mo\\:bg-\\[\\#0a84ff\\]{background-color:#0a84ff}.mo\\:bg-\\[\\#0b1030\\]{background-color:#0b1030}.mo\\:bg-\\[\\#1d4ed8\\]{background-color:#1d4ed8}.mo\\:bg-\\[\\#007AFF\\]{background-color:#007aff}.mo\\:bg-\\[\\#22d3ee\\]{background-color:#22d3ee}.mo\\:bg-\\[\\#30d158\\]{background-color:#30d158}.mo\\:bg-\\[\\#0088ff\\]{background-color:#08f}.mo\\:bg-\\[\\#3291FF\\]{background-color:#3291ff}.mo\\:bg-\\[\\#CE2C3C1F\\]{background-color:#ce2c3c1f}.mo\\:bg-\\[\\#a855f7\\]{background-color:#a855f7}.mo\\:bg-\\[\\#ec4899\\]{background-color:#ec4899}.mo\\:bg-\\[\\#ff6b35\\]{background-color:#ff6b35}.mo\\:bg-\\[\\#ff375f\\]{background-color:#ff375f}.mo\\:bg-\\[\\#ffd60a\\]{background-color:#ffd60a}.mo\\:bg-amber-300{background-color:var(--mo-color-amber-300)}.mo\\:bg-amber-400{background-color:var(--mo-color-amber-400)}.mo\\:bg-amber-500{background-color:var(--mo-color-amber-500)}.mo\\:bg-black,.mo\\:bg-black\\/\\(--glass-dialog-dim\\){background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/\\(--glass-dialog-dim\\){background-color:color-mix(in oklab,var(--mo-color-black) var(--glass-dialog-dim),transparent)}}.mo\\:bg-black\\/10{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/10{background-color:color-mix(in oklab,var(--mo-color-black) 10%,transparent)}}.mo\\:bg-black\\/15{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/15{background-color:color-mix(in oklab,var(--mo-color-black) 15%,transparent)}}.mo\\:bg-black\\/35{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/35{background-color:color-mix(in oklab,var(--mo-color-black) 35%,transparent)}}.mo\\:bg-black\\/\\[0\\.04\\]{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/\\[0\\.04\\]{background-color:color-mix(in oklab,var(--mo-color-black) 4%,transparent)}}.mo\\:bg-black\\/\\[0\\.05\\]{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/\\[0\\.05\\]{background-color:color-mix(in oklab,var(--mo-color-black) 5%,transparent)}}.mo\\:bg-black\\/\\[0\\.06\\]{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-black\\/\\[0\\.06\\]{background-color:color-mix(in oklab,var(--mo-color-black) 6%,transparent)}}.mo\\:bg-blue-600{background-color:var(--mo-color-blue-600)}.mo\\:bg-current,.mo\\:bg-current\\/8{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-current\\/8{background-color:color-mix(in oklab,currentcolor 8%,transparent)}}.mo\\:bg-current\\/10{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-current\\/10{background-color:color-mix(in oklab,currentcolor 10%,transparent)}}.mo\\:bg-current\\/15{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-current\\/15{background-color:color-mix(in oklab,currentcolor 15%,transparent)}}.mo\\:bg-emerald-400{background-color:var(--mo-color-emerald-400)}.mo\\:bg-emerald-500{background-color:var(--mo-color-emerald-500)}.mo\\:bg-emerald-600{background-color:var(--mo-color-emerald-600)}.mo\\:bg-neutral-900,.mo\\:bg-neutral-900\\/10{background-color:var(--mo-color-neutral-900)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-neutral-900\\/10{background-color:color-mix(in oklab,var(--mo-color-neutral-900) 10%,transparent)}}.mo\\:bg-orange-500{background-color:var(--mo-color-orange-500)}.mo\\:bg-orange-600{background-color:var(--mo-color-orange-600)}.mo\\:bg-purple-600{background-color:var(--mo-color-purple-600)}.mo\\:bg-rose-600{background-color:var(--mo-color-rose-600)}.mo\\:bg-sky-400{background-color:var(--mo-color-sky-400)}.mo\\:bg-sky-500{background-color:var(--mo-color-sky-500)}.mo\\:bg-stone-200{background-color:var(--mo-color-stone-200)}.mo\\:bg-stone-300{background-color:var(--mo-color-stone-300)}.mo\\:bg-transparent{background-color:#0000}.mo\\:bg-violet-600{background-color:var(--mo-color-violet-600)}.mo\\:bg-white,.mo\\:bg-white\\/\\(--glass-accordion-tint\\){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-white\\/\\(--glass-accordion-tint\\){background-color:color-mix(in oklab,var(--mo-color-white) var(--glass-accordion-tint),transparent)}}.mo\\:bg-white\\/\\(--glass-card-tint\\){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-white\\/\\(--glass-card-tint\\){background-color:color-mix(in oklab,var(--mo-color-white) var(--glass-card-tint),transparent)}}.mo\\:bg-white\\/\\(--glass-toast-tint\\){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-white\\/\\(--glass-toast-tint\\){background-color:color-mix(in oklab,var(--mo-color-white) var(--glass-toast-tint),transparent)}}.mo\\:bg-white\\/60{background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-white\\/60{background-color:color-mix(in oklab,var(--mo-color-white) 60%,transparent)}}.mo\\:bg-white\\/70{background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:bg-white\\/70{background-color:color-mix(in oklab,var(--mo-color-white) 70%,transparent)}}.mo\\:\\[mask-image\\:linear-gradient\\(to_right\\,transparent\\,\\#000_18\\%\\,\\#000_82\\%\\,transparent\\)\\]{-webkit-mask-image:linear-gradient(90deg,#0000,#000 18% 82%,#0000);mask-image:linear-gradient(90deg,#0000,#000 18% 82%,#0000)}.mo\\:fill-current{fill:currentColor}.mo\\:p-0{padding:0}.mo\\:p-0\\.5{padding:calc(var(--mo-spacing) * .5)}.mo\\:p-1{padding:var(--mo-spacing)}.mo\\:p-1\\.5{padding:calc(var(--mo-spacing) * 1.5)}.mo\\:p-2{padding:calc(var(--mo-spacing) * 2)}.mo\\:p-3{padding:calc(var(--mo-spacing) * 3)}.mo\\:p-3\\.5{padding:calc(var(--mo-spacing) * 3.5)}.mo\\:p-4{padding:calc(var(--mo-spacing) * 4)}.mo\\:p-5{padding:calc(var(--mo-spacing) * 5)}.mo\\:p-6{padding:calc(var(--mo-spacing) * 6)}.mo\\:p-7{padding:calc(var(--mo-spacing) * 7)}.mo\\:p-8{padding:calc(var(--mo-spacing) * 8)}.mo\\:\\!px-0{padding-inline:0!important}.mo\\:px-0{padding-inline:0}.mo\\:px-0\\!{padding-inline:0!important}.mo\\:px-1{padding-inline:var(--mo-spacing)}.mo\\:px-2{padding-inline:calc(var(--mo-spacing) * 2)}.mo\\:px-2\\.5{padding-inline:calc(var(--mo-spacing) * 2.5)}.mo\\:px-2\\.5\\!{padding-inline:calc(var(--mo-spacing) * 2.5)!important}.mo\\:px-3{padding-inline:calc(var(--mo-spacing) * 3)}.mo\\:px-3\\.5{padding-inline:calc(var(--mo-spacing) * 3.5)}.mo\\:px-3\\.5\\!{padding-inline:calc(var(--mo-spacing) * 3.5)!important}.mo\\:px-4{padding-inline:calc(var(--mo-spacing) * 4)}.mo\\:px-4\\.5{padding-inline:calc(var(--mo-spacing) * 4.5)}.mo\\:px-5{padding-inline:calc(var(--mo-spacing) * 5)}.mo\\:px-6{padding-inline:calc(var(--mo-spacing) * 6)}.mo\\:px-8{padding-inline:calc(var(--mo-spacing) * 8)}.mo\\:px-\\[22px\\]{padding-inline:22px}.mo\\:py-0\\.5{padding-block:calc(var(--mo-spacing) * .5)}.mo\\:py-1\\.5{padding-block:calc(var(--mo-spacing) * 1.5)}.mo\\:py-2\\.5{padding-block:calc(var(--mo-spacing) * 2.5)}.mo\\:py-3{padding-block:calc(var(--mo-spacing) * 3)}.mo\\:py-4{padding-block:calc(var(--mo-spacing) * 4)}.mo\\:py-6{padding-block:calc(var(--mo-spacing) * 6)}.mo\\:py-7{padding-block:calc(var(--mo-spacing) * 7)}.mo\\:py-10{padding-block:calc(var(--mo-spacing) * 10)}.mo\\:py-14{padding-block:calc(var(--mo-spacing) * 14)}.mo\\:ps-3\\.5{padding-inline-start:calc(var(--mo-spacing) * 3.5)}.mo\\:ps-\\[var\\(--glass-gap\\,0\\.5em\\)\\]{padding-inline-start:var(--glass-gap,.5em)}.mo\\:pe-8{padding-inline-end:calc(var(--mo-spacing) * 8)}.mo\\:pt-2{padding-top:calc(var(--mo-spacing) * 2)}.mo\\:pt-2\\.5{padding-top:calc(var(--mo-spacing) * 2.5)}.mo\\:pt-6{padding-top:calc(var(--mo-spacing) * 6)}.mo\\:pt-36{padding-top:calc(var(--mo-spacing) * 36)}.mo\\:pt-\\[23px\\]{padding-top:23px}.mo\\:pr-1{padding-right:var(--mo-spacing)}.mo\\:pr-1\\.5{padding-right:calc(var(--mo-spacing) * 1.5)}.mo\\:pr-2\\.5{padding-right:calc(var(--mo-spacing) * 2.5)}.mo\\:pr-3{padding-right:calc(var(--mo-spacing) * 3)}.mo\\:pr-4{padding-right:calc(var(--mo-spacing) * 4)}.mo\\:pr-8{padding-right:calc(var(--mo-spacing) * 8)}.mo\\:pb-1{padding-bottom:var(--mo-spacing)}.mo\\:pb-2\\.5{padding-bottom:calc(var(--mo-spacing) * 2.5)}.mo\\:pb-3\\.5{padding-bottom:calc(var(--mo-spacing) * 3.5)}.mo\\:pb-4{padding-bottom:calc(var(--mo-spacing) * 4)}.mo\\:pb-6{padding-bottom:calc(var(--mo-spacing) * 6)}.mo\\:pb-8{padding-bottom:calc(var(--mo-spacing) * 8)}.mo\\:pl-2{padding-left:calc(var(--mo-spacing) * 2)}.mo\\:pl-4{padding-left:calc(var(--mo-spacing) * 4)}.mo\\:pl-5{padding-left:calc(var(--mo-spacing) * 5)}.mo\\:pl-6{padding-left:calc(var(--mo-spacing) * 6)}.mo\\:text-center{text-align:center}.mo\\:text-left{text-align:left}.mo\\:font-display{font-family:var(--mo-font-display)}.mo\\:font-mono{font-family:var(--mo-font-mono)}.mo\\:text-2xl{font-size:var(--mo-text-2xl);line-height:var(--tw-leading,var(--mo-text-2xl--line-height))}.mo\\:text-3xl{font-size:var(--mo-text-3xl);line-height:var(--tw-leading,var(--mo-text-3xl--line-height))}.mo\\:text-4xl{font-size:var(--mo-text-4xl);line-height:var(--tw-leading,var(--mo-text-4xl--line-height))}.mo\\:text-6xl{font-size:var(--mo-text-6xl);line-height:var(--tw-leading,var(--mo-text-6xl--line-height))}.mo\\:text-7xl{font-size:var(--mo-text-7xl);line-height:var(--tw-leading,var(--mo-text-7xl--line-height))}.mo\\:text-base{font-size:var(--mo-text-base);line-height:var(--tw-leading,var(--mo-text-base--line-height))}.mo\\:text-lg{font-size:var(--mo-text-lg);line-height:var(--tw-leading,var(--mo-text-lg--line-height))}.mo\\:text-sm{font-size:var(--mo-text-sm);line-height:var(--tw-leading,var(--mo-text-sm--line-height))}.mo\\:text-xl{font-size:var(--mo-text-xl);line-height:var(--tw-leading,var(--mo-text-xl--line-height))}.mo\\:text-xs{font-size:var(--mo-text-xs);line-height:var(--tw-leading,var(--mo-text-xs--line-height))}.mo\\:text-\\[10px\\]{font-size:10px}.mo\\:text-\\[11px\\]{font-size:11px}.mo\\:text-\\[12px\\]{font-size:12px}.mo\\:text-\\[13px\\]{font-size:13px}.mo\\:text-\\[14px\\]{font-size:14px}.mo\\:text-\\[15px\\]{font-size:15px}.mo\\:text-\\[16px\\]{font-size:16px}.mo\\:text-\\[17px\\]{font-size:17px}.mo\\:text-\\[20px\\]{font-size:20px}.mo\\:text-\\[34px\\]{font-size:34px}.mo\\:text-\\[44px\\]{font-size:44px}.mo\\:leading-4{--tw-leading:calc(var(--mo-spacing) * 4);line-height:calc(var(--mo-spacing) * 4)}.mo\\:leading-5{--tw-leading:calc(var(--mo-spacing) * 5);line-height:calc(var(--mo-spacing) * 5)}.mo\\:leading-\\[1\\.05\\]{--tw-leading:1.05;line-height:1.05}.mo\\:leading-\\[22px\\]{--tw-leading:22px;line-height:22px}.mo\\:leading-none{--tw-leading:1;line-height:1}.mo\\:leading-relaxed{--tw-leading:var(--mo-leading-relaxed);line-height:var(--mo-leading-relaxed)}.mo\\:leading-snug{--tw-leading:var(--mo-leading-snug);line-height:var(--mo-leading-snug)}.mo\\:leading-tight{--tw-leading:var(--mo-leading-tight);line-height:var(--mo-leading-tight)}.mo\\:font-light{--tw-font-weight:var(--mo-font-weight-light);font-weight:var(--mo-font-weight-light)}.mo\\:font-medium{--tw-font-weight:var(--mo-font-weight-medium);font-weight:var(--mo-font-weight-medium)}.mo\\:font-normal{--tw-font-weight:var(--mo-font-weight-normal);font-weight:var(--mo-font-weight-normal)}.mo\\:font-semibold{--tw-font-weight:var(--mo-font-weight-semibold);font-weight:var(--mo-font-weight-semibold)}.mo\\:tracking-\\[-0\\.01em\\]{--tw-tracking:-.01em;letter-spacing:-.01em}.mo\\:tracking-\\[-0\\.03em\\]{--tw-tracking:-.03em;letter-spacing:-.03em}.mo\\:tracking-\\[-0\\.04em\\]{--tw-tracking:-.04em;letter-spacing:-.04em}.mo\\:tracking-\\[-0\\.05em\\]{--tw-tracking:-.05em;letter-spacing:-.05em}.mo\\:tracking-\\[0\\.02em\\]{--tw-tracking:.02em;letter-spacing:.02em}.mo\\:tracking-\\[0\\.18em\\]{--tw-tracking:.18em;letter-spacing:.18em}.mo\\:tracking-tight{--tw-tracking:var(--mo-tracking-tight);letter-spacing:var(--mo-tracking-tight)}.mo\\:tracking-wide{--tw-tracking:var(--mo-tracking-wide);letter-spacing:var(--mo-tracking-wide)}.mo\\:text-pretty{text-wrap:pretty}.mo\\:break-words{overflow-wrap:break-word}.mo\\:whitespace-nowrap{white-space:nowrap}.mo\\:whitespace-pre{white-space:pre}.mo\\:text-\\[\\#A12D39\\]{color:#a12d39}.mo\\:text-\\[\\#ff375f\\]{color:#ff375f}.mo\\:text-\\[\\#ff383c\\]{color:#ff383c}.mo\\:text-\\[color\\:var\\(--glass-slide-ink\\)\\]{color:var(--glass-slide-ink)}.mo\\:text-black{color:var(--mo-color-black)}.mo\\:text-current\\/50{color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:text-current\\/50{color:color-mix(in oklab,currentcolor 50%,transparent)}}.mo\\:text-current\\/70{color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:text-current\\/70{color:color-mix(in oklab,currentcolor 70%,transparent)}}.mo\\:text-inherit{color:inherit}.mo\\:text-neutral-500{color:var(--mo-color-neutral-500)}.mo\\:text-neutral-600{color:var(--mo-color-neutral-600)}.mo\\:text-neutral-900{color:var(--mo-color-neutral-900)}.mo\\:text-neutral-950{color:var(--mo-color-neutral-950)}.mo\\:text-red-600{color:var(--mo-color-red-600)}.mo\\:text-stone-500{color:var(--mo-color-stone-500)}.mo\\:text-transparent{color:#0000}.mo\\:text-white,.mo\\:text-white\\/70{color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:text-white\\/70{color:color-mix(in oklab,var(--mo-color-white) 70%,transparent)}}.mo\\:text-white\\/80{color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:text-white\\/80{color:color-mix(in oklab,var(--mo-color-white) 80%,transparent)}}.mo\\:capitalize{text-transform:capitalize}.mo\\:lowercase{text-transform:lowercase}.mo\\:uppercase{text-transform:uppercase}.mo\\:tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,)}.mo\\:underline{text-decoration-line:underline}.mo\\:underline-offset-4{text-underline-offset:4px}.mo\\:caret-transparent{caret-color:#0000}.mo\\:opacity-0{opacity:0}.mo\\:opacity-20{opacity:.2}.mo\\:opacity-50{opacity:.5}.mo\\:opacity-55{opacity:.55}.mo\\:opacity-60{opacity:.6}.mo\\:opacity-70{opacity:.7}.mo\\:opacity-100{opacity:1}.mo\\:shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a),0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-\\[0_0_0_0\\.5px_rgb\\(0_0_0\\/0\\.12\\)\\,0_2px_6px_rgb\\(0_0_0\\/0\\.12\\)\\]{--tw-shadow:0 0 0 .5px var(--tw-shadow-color,#0000001f),0 2px 6px var(--tw-shadow-color,#0000001f);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-\\[0_1px_2px_rgb\\(0_0_0\\/0\\.05\\)\\]{--tw-shadow:0 1px 2px var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-\\[0_1px_2px_rgb\\(0_0_0\\/0\\.14\\)\\,0_3px_8px_rgb\\(0_0_0\\/0\\.12\\)\\]{--tw-shadow:0 1px 2px var(--tw-shadow-color,#00000024),0 3px 8px var(--tw-shadow-color,#0000001f);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-\\[0_10px_30px_rgb\\(0_0_0\\/0\\.1\\)\\]{--tw-shadow:0 10px 30px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-\\[0_28px_70px_rgb\\(0_0_0\\/0\\.16\\)\\]{--tw-shadow:0 28px 70px var(--tw-shadow-color,#00000029);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:shadow-sm{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a),0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:ring,.mo\\:ring-1{--tw-ring-shadow:var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:ring-black\\/8{--tw-ring-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:ring-black\\/8{--tw-ring-color:color-mix(in oklab,var(--mo-color-black) 8%,transparent)}}.mo\\:outline{outline-style:var(--tw-outline-style);outline-width:1px}.mo\\:blur{--tw-blur:blur(8px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:blur-\\[6px\\]{--tw-blur:blur(6px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:blur-none{--tw-blur:;filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:filter{filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:backdrop-blur-\\(--glass-accordion-blur\\){--tw-backdrop-blur:blur(var(--glass-accordion-blur));-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-blur-\\(--glass-card-blur\\){--tw-backdrop-blur:blur(var(--glass-card-blur));-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-blur-\\(--glass-toast-blur\\){--tw-backdrop-blur:blur(var(--glass-toast-blur));-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-blur-\\[3px\\]{--tw-backdrop-blur:blur(3px);-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-blur-md{--tw-backdrop-blur:blur(var(--mo-blur-md));-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-saturate-150{--tw-backdrop-saturate:saturate(150%);-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:backdrop-filter{-webkit-backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)}.mo\\:transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[background-color\\,scale\\,opacity\\]{transition-property:background-color,scale,opacity;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[background-color\\,scale\\]{transition-property:background-color,scale;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[filter\\]{transition-property:filter;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[opacity\\,filter\\]{transition-property:opacity,filter;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[opacity\\,scale\\,filter\\]{transition-property:opacity,scale,filter;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[opacity\\,scale\\,visibility\\]{transition-property:opacity,scale,visibility;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[opacity\\,scale\\]{transition-property:opacity,scale;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[opacity\\,translate\\]{transition-property:opacity,translate;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[padding\\]{transition-property:padding;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[translate\\]{transition-property:translate;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[visibility\\]{transition-property:visibility;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[width\\,opacity\\]{transition-property:width,opacity;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-\\[width\\]{transition-property:width;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-colors{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-opacity{transition-property:opacity;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--mo-default-transition-timing-function));transition-duration:var(--tw-duration,var(--mo-default-transition-duration))}.mo\\:delay-100{transition-delay:.1s}.mo\\:delay-150{transition-delay:.15s}.mo\\:delay-\\[150ms\\,150ms\\,0s\\]{transition-delay:.15s,.15s,0s}.mo\\:delay-\\[200ms\\,200ms\\,0s\\]{transition-delay:.2s,.2s,0s}.mo\\:duration-150{--tw-duration:.15s;transition-duration:.15s}.mo\\:duration-200{--tw-duration:.2s;transition-duration:.2s}.mo\\:duration-300{--tw-duration:.3s;transition-duration:.3s}.mo\\:duration-400{--tw-duration:.4s;transition-duration:.4s}.mo\\:duration-700{--tw-duration:.7s;transition-duration:.7s}.mo\\:duration-\\[150ms\\,150ms\\,0s\\]{--tw-duration:.15s,.15s,0s;transition-duration:.15s,.15s,0s}.mo\\:duration-\\[250ms\\]{--tw-duration:.25s;transition-duration:.25s}.mo\\:duration-\\[300ms\\,300ms\\,0s\\]{--tw-duration:.3s,.3s,0s;transition-duration:.3s,.3s,0s}.mo\\:duration-\\[320ms\\]{--tw-duration:.32s;transition-duration:.32s}.mo\\:duration-\\[400ms\\]{--tw-duration:.4s;transition-duration:.4s}.mo\\:duration-\\[450ms\\]{--tw-duration:.45s;transition-duration:.45s}.mo\\:ease-\\[cubic-bezier\\(\\.2\\,\\.8\\,\\.2\\,1\\)\\],.mo\\:ease-\\[cubic-bezier\\(0\\.2\\,0\\.8\\,0\\.2\\,1\\)\\]{--tw-ease:cubic-bezier(.2,.8,.2,1);transition-timing-function:cubic-bezier(.2,.8,.2,1)}.mo\\:ease-\\[cubic-bezier\\(0\\.4\\,0\\,0\\.6\\,1\\)\\]{--tw-ease:cubic-bezier(.4,0,.6,1);transition-timing-function:cubic-bezier(.4,0,.6,1)}.mo\\:ease-\\[cubic-bezier\\(0\\.22\\,1\\,0\\.36\\,1\\)\\]{--tw-ease:cubic-bezier(.22,1,.36,1);transition-timing-function:cubic-bezier(.22,1,.36,1)}.mo\\:ease-\\[cubic-bezier\\(0\\.23\\,1\\,0\\.32\\,1\\)\\]{--tw-ease:cubic-bezier(.23,1,.32,1);transition-timing-function:cubic-bezier(.23,1,.32,1)}.mo\\:ease-in-out{--tw-ease:var(--mo-ease-in-out);transition-timing-function:var(--mo-ease-in-out)}.mo\\:ease-out{--tw-ease:var(--mo-ease-out);transition-timing-function:var(--mo-ease-out)}.mo\\:will-change-transform{will-change:transform}.mo\\:\\[contain\\:layout\\]{contain:layout}.mo\\:outline-none{--tw-outline-style:none;outline-style:none}.mo\\:outline-none\\!{--tw-outline-style:none!important;outline-style:none!important}.mo\\:select-none{-webkit-user-select:none;user-select:none}.mo\\:\\[--glass-toast-after\\:max\\(0\\,var\\(--glass-toast-count\\,var\\(--toast-count\\)\\)-1-var\\(--glass-toast-index\\,var\\(--toast-index\\)\\)\\)\\]{--glass-toast-after:max(0,var(--glass-toast-count,var(--toast-count)) - 1 - var(--glass-toast-index,var(--toast-index)))}.mo\\:\\[-webkit-tap-highlight-color\\:transparent\\]{-webkit-tap-highlight-color:transparent}.mo\\:\\[grid-area\\:1\\/1\\]{grid-area:1/1}.mo\\:\\[interpolate-size\\:numeric-only\\]{interpolate-size:numeric-only}.mo\\:\\[position-try-fallbacks\\:none\\]\\!{position-try-fallbacks:none!important}:is(.mo\\:\\*\\:grow>*){flex-grow:1}:is(.mo\\:\\*\\:basis-\\[calc\\(50\\%-5px\\)\\]>*){flex-basis:calc(50% - 5px)}@media (hover:hover){.mo\\:group-hover\\/toast\\:opacity-100:is(:where(.mo\\:group\\/toast):hover *){opacity:1}}.mo\\:group-focus-visible\\/toast\\:opacity-100:is(:where(.mo\\:group\\/toast):focus-visible *),.mo\\:group-has-\\[\\:focus-visible\\]\\/toast\\:opacity-100:is(:where(.mo\\:group\\/toast):has(:focus-visible) *){opacity:1}.mo\\:group-has-\\[\\[data-glass-toast\\]\\[data-glass-tone\\=dark\\]\\]\\/toaster\\:text-white:is(:where(.mo\\:group\\/toaster):has([data-glass-toast][data-glass-tone=dark]) *){color:var(--mo-color-white)}.mo\\:group-has-\\[\\[data-glass-toast\\]\\[data-glass-tone\\=light\\]\\]\\/toaster\\:text-neutral-900:is(:where(.mo\\:group\\/toaster):has([data-glass-toast][data-glass-tone=light]) *){color:var(--mo-color-neutral-900)}.mo\\:group-aria-expanded\\/trigger\\:rotate-180:is(:where(.mo\\:group\\/trigger)[aria-expanded=true] *){rotate:180deg}.mo\\:group-data-\\[closed\\]\\/panel\\:translate-y-4:is(:where(.mo\\:group\\/panel)[data-closed] *){--tw-translate-y:calc(var(--mo-spacing) * 4);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:group-data-\\[closed\\]\\/panel\\:opacity-0:is(:where(.mo\\:group\\/panel)[data-closed] *){opacity:0}.mo\\:group-data-\\[closed\\]\\/panel\\:blur-\\[2px\\]:is(:where(.mo\\:group\\/panel)[data-closed] *){--tw-blur:blur(2px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:group-data-\\[closed\\]\\/panel\\:delay-0:is(:where(.mo\\:group\\/panel)[data-closed] *){transition-delay:0s}.mo\\:group-data-\\[closed\\]\\/panel\\:duration-150:is(:where(.mo\\:group\\/panel)[data-closed] *){--tw-duration:.15s;transition-duration:.15s}.mo\\:group-data-\\[closed\\]\\/panel\\:duration-\\[120ms\\]:is(:where(.mo\\:group\\/panel)[data-closed] *){--tw-duration:.12s;transition-duration:.12s}.mo\\:group-data-\\[ending-style\\]\\/toast\\:invisible\\!:is(:where(.mo\\:group\\/toast)[data-ending-style] *){visibility:hidden!important}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:bg-\\[\\#0091ff\\]:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *){background-color:#0091ff}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:bg-white:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *),.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:bg-white\\/10:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:bg-white\\/10:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *){background-color:color-mix(in oklab,var(--mo-color-white) 10%,transparent)}}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:text-\\[\\#ff4245\\]:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *){color:#ff4245}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:text-neutral-900:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *){color:var(--mo-color-neutral-900)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/toast\\:bg-neutral-800:is(:where(.mo\\:group\\/toast)[data-glass-tone=dark] *){background-color:var(--mo-color-neutral-800)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/toast\\:text-neutral-300:is(:where(.mo\\:group\\/toast)[data-glass-tone=dark] *){color:var(--mo-color-neutral-300)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/toast\\:shadow-\\[0_0_0_0\\.5px_rgb\\(255_255_255\\/0\\.2\\)\\,0_2px_6px_rgb\\(0_0_0\\/0\\.3\\)\\]:is(:where(.mo\\:group\\/toast)[data-glass-tone=dark] *){--tw-shadow:0 0 0 .5px var(--tw-shadow-color,#fff3),0 2px 6px var(--tw-shadow-color,#0000004d);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:group-data-\\[open\\]\\/item\\:invisible:is(:where(.mo\\:group\\/item)[data-open] *){visibility:hidden}.mo\\:group-data-\\[open\\]\\/item\\:absolute:is(:where(.mo\\:group\\/item)[data-open] *){position:absolute}.mo\\:group-data-\\[open\\]\\/item\\:start-0:is(:where(.mo\\:group\\/item)[data-open] *){inset-inline-start:calc(var(--mo-spacing) * 0)}.mo\\:group-data-\\[open\\]\\/item\\:top-0:is(:where(.mo\\:group\\/item)[data-open] *){top:0}.mo\\:group-data-\\[open\\]\\/item\\:scale-90:is(:where(.mo\\:group\\/item)[data-open] *){--tw-scale-x:90%;--tw-scale-y:90%;--tw-scale-z:90%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:group-data-\\[open\\]\\/item\\:opacity-0:is(:where(.mo\\:group\\/item)[data-open] *){opacity:0}.mo\\:group-data-\\[open\\]\\/item\\:delay-\\[0s\\,0s\\,150ms\\]:is(:where(.mo\\:group\\/item)[data-open] *){transition-delay:0s,0s,.15s}.mo\\:group-data-\\[open\\]\\/item\\:duration-\\[150ms\\,150ms\\,0s\\]:is(:where(.mo\\:group\\/item)[data-open] *){--tw-duration:.15s,.15s,0s;transition-duration:.15s,.15s,0s}.mo\\:group-data-\\[starting-style\\]\\/panel\\:translate-y-4:is(:where(.mo\\:group\\/panel)[data-starting-style] *){--tw-translate-y:calc(var(--mo-spacing) * 4);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:group-data-\\[starting-style\\]\\/panel\\:opacity-0:is(:where(.mo\\:group\\/panel)[data-starting-style] *){opacity:0}.mo\\:group-data-\\[starting-style\\]\\/panel\\:blur-\\[2px\\]:is(:where(.mo\\:group\\/panel)[data-starting-style] *){--tw-blur:blur(2px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:group-data-\\[type\\=error\\]\\/toast\\:block:is(:where(.mo\\:group\\/toast)[data-type=error] *),.mo\\:group-data-\\[type\\=info\\]\\/toast\\:block:is(:where(.mo\\:group\\/toast)[data-type=info] *),.mo\\:group-data-\\[type\\=loading\\]\\/toast\\:block:is(:where(.mo\\:group\\/toast)[data-type=loading] *),.mo\\:group-data-\\[type\\=success\\]\\/toast\\:block:is(:where(.mo\\:group\\/toast)[data-type=success] *),.mo\\:group-data-\\[type\\=warning\\]\\/toast\\:block:is(:where(.mo\\:group\\/toast)[data-type=warning] *){display:block}.mo\\:group-\\[\\:not\\(\\[data-front\\]\\)\\]\\/toast\\:\\[visibility\\:var\\(--glass-toast-behind\\)\\]:is(:where(.mo\\:group\\/toast):not([data-front]) *){visibility:var(--glass-toast-behind)}.mo\\:group-\\[\\:not\\(\\[data-front\\]\\)\\]\\/toast\\:opacity-\\(--glass-toast-open\\):is(:where(.mo\\:group\\/toast):not([data-front]) *){opacity:var(--glass-toast-open)}.mo\\:group-\\[\\:not\\(\\[data-front\\]\\)\\]\\/toast\\:\\[transition-delay\\:calc\\(\\(1-var\\(--glass-toast-open\\)\\)\\*300ms\\)\\]:is(:where(.mo\\:group\\/toast):not([data-front]) *){transition-delay:calc((1 - var(--glass-toast-open)) * .3s)}.mo\\:selection\\:bg-transparent ::selection{background-color:#0000}.mo\\:selection\\:bg-transparent::selection{background-color:#0000}.mo\\:placeholder\\:font-normal::placeholder{--tw-font-weight:var(--mo-font-weight-normal);font-weight:var(--mo-font-weight-normal)}.mo\\:placeholder\\:text-current\\/50::placeholder{color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:placeholder\\:text-current\\/50::placeholder{color:color-mix(in oklab,currentcolor 50%,transparent)}}.mo\\:placeholder\\:text-transparent::placeholder{color:#0000}.mo\\:placeholder\\:opacity-50::placeholder{opacity:.5}.mo\\:after\\:absolute:after{content:var(--tw-content);position:absolute}.mo\\:after\\:-inset-1:after{content:var(--tw-content);inset:calc(var(--mo-spacing) * -1)}.mo\\:first\\:rounded-t-\\[18px\\]:first-child{border-top-left-radius:18px;border-top-right-radius:18px}.mo\\:last\\:rounded-b-\\[18px\\]:last-child{border-bottom-right-radius:18px;border-bottom-left-radius:18px}@media (hover:hover){.mo\\:hover\\:bg-current\\/15:hover{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:hover\\:bg-current\\/15:hover{background-color:color-mix(in oklab,currentcolor 15%,transparent)}}.mo\\:hover\\:bg-neutral-800:hover{background-color:var(--mo-color-neutral-800)}.mo\\:hover\\:bg-neutral-900\\/15:hover{background-color:var(--mo-color-neutral-900)}@supports (color:color-mix(in lab,red,red)){.mo\\:hover\\:bg-neutral-900\\/15:hover{background-color:color-mix(in oklab,var(--mo-color-neutral-900) 15%,transparent)}}.mo\\:hover\\:text-neutral-900:hover{color:var(--mo-color-neutral-900)}.mo\\:hover\\:underline:hover{text-decoration-line:underline}.mo\\:hover\\:opacity-100:hover{opacity:1}.mo\\:hover\\:brightness-95:hover{--tw-brightness:brightness(95%);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:hover\\:bg-neutral-200:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *):hover{background-color:var(--mo-color-neutral-200)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:hover\\:bg-white\\/15:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *):hover{background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:hover\\:bg-white\\/15:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *):hover{background-color:color-mix(in oklab,var(--mo-color-white) 15%,transparent)}}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:hover\\:brightness-110:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *):hover{--tw-brightness:brightness(110%);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/toast\\:hover\\:text-white:is(:where(.mo\\:group\\/toast)[data-glass-tone=dark] *):hover{color:var(--mo-color-white)}}.mo\\:focus-visible\\:ring-2:focus-visible{--tw-ring-shadow:var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:focus-visible\\:ring-\\[\\#3291FF\\]:focus-visible{--tw-ring-color:#3291ff}.mo\\:focus-visible\\:ring-orange-500:focus-visible{--tw-ring-color:var(--mo-color-orange-500)}.mo\\:focus-visible\\:ring-offset-2:focus-visible{--tw-ring-offset-width:2px;--tw-ring-offset-shadow:var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)}.mo\\:focus-visible\\:outline-2:focus-visible{outline-style:var(--tw-outline-style);outline-width:2px}.mo\\:focus-visible\\:-outline-offset-2:focus-visible{outline-offset:calc(2px * -1)}.mo\\:focus-visible\\:outline-offset-2:focus-visible{outline-offset:2px}.mo\\:focus-visible\\:outline-\\[\\#3291FF\\]:focus-visible{outline-color:#3291ff}.mo\\:focus-visible\\:not-data-pressed\\:ring-2:focus-visible:not([data-pressed]){--tw-ring-shadow:var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.mo\\:focus-visible\\:not-data-pressed\\:ring-\\[\\#3291FF\\]:focus-visible:not([data-pressed]){--tw-ring-color:#3291ff}.mo\\:active\\:scale-\\[0\\.92\\]:active{scale:.92}.mo\\:active\\:scale-\\[0\\.97\\]:active{scale:.97}.mo\\:active\\:cursor-grabbing:active{cursor:grabbing}.mo\\:disabled\\:pointer-events-none:disabled{pointer-events:none}.mo\\:disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}.mo\\:disabled\\:opacity-40:disabled{opacity:.4}:where([data-disabled]) .mo\\:in-data-disabled\\:cursor-default{cursor:default}:where([data-disabled]) .mo\\:in-data-disabled\\:opacity-50{opacity:.5}:where([data-dragging]) .mo\\:in-data-dragging\\:cursor-grabbing{cursor:grabbing}:where([data-invalid]) .mo\\:in-data-invalid\\:text-\\[\\#FF3B30\\]{color:#ff3b30}:where([data-reel-intro]) .mo\\:in-data-reel-intro\\:opacity-0{opacity:0}.mo\\:has-\\[\\:focus-visible\\]\\:outline-2:has(:focus-visible){outline-style:var(--tw-outline-style);outline-width:2px}.mo\\:has-\\[\\:focus-visible\\]\\:outline-offset-4:has(:focus-visible){outline-offset:4px}.mo\\:has-\\[\\:focus-visible\\]\\:outline-\\[\\#3291FF\\]:has(:focus-visible){outline-color:#3291ff}.mo\\:has-\\[input\\:disabled\\]\\:cursor-not-allowed:has(:is(input:disabled)){cursor:not-allowed}.mo\\:has-\\[input\\:disabled\\]\\:opacity-40:has(:is(input:disabled)){opacity:.4}.mo\\:has-\\[\\+\\[data-open\\]\\]\\:rounded-b-\\[18px\\]:has(+[data-open]){border-bottom-right-radius:18px;border-bottom-left-radius:18px}.mo\\:aria-disabled\\:pointer-events-none[aria-disabled=true]{pointer-events:none}.mo\\:aria-disabled\\:cursor-default[aria-disabled=true]{cursor:default}.mo\\:aria-disabled\\:opacity-40[aria-disabled=true]{opacity:.4}.mo\\:data-pressed\\:opacity-0[data-pressed]{opacity:0}.mo\\:data-\\[closed\\]\\:not-\\[\\[hidden\\=until-found\\]\\]\\:invisible[data-closed]:not([hidden=until-found]){visibility:hidden}.mo\\:data-\\[destructive\\]\\:text-red-600[data-destructive]{color:var(--mo-color-red-600)}.mo\\:group-data-\\[glass-tone\\=dark\\]\\/glass\\:data-\\[destructive\\]\\:text-red-400:is(:where(.mo\\:group\\/glass)[data-glass-tone=dark] *)[data-destructive]{color:var(--mo-color-red-400)}.mo\\:data-\\[disabled\\]\\:cursor-not-allowed[data-disabled]{cursor:not-allowed}.mo\\:data-\\[disabled\\]\\:no-underline[data-disabled]{text-decoration-line:none}.mo\\:data-\\[disabled\\]\\:opacity-40[data-disabled]{opacity:.4}.mo\\:data-\\[ending-style\\]\\:scale-\\[0\\.97\\][data-ending-style]{scale:.97}.mo\\:data-\\[ending-style\\]\\:opacity-0[data-ending-style]{opacity:0}.mo\\:data-\\[ending-style\\]\\:duration-100[data-ending-style]{--tw-duration:.1s;transition-duration:.1s}.mo\\:data-\\[ending-style\\]\\:duration-150[data-ending-style]{--tw-duration:.15s;transition-duration:.15s}.mo\\:data-\\[ending-style\\]\\:\\[transition\\:opacity_\\.15s_cubic-bezier\\(0\\.23\\,1\\,0\\.32\\,1\\)\\,scale_\\.15s_cubic-bezier\\(0\\.23\\,1\\,0\\.32\\,1\\)\\][data-ending-style]{transition:opacity .15s cubic-bezier(.23,1,.32,1),scale .15s cubic-bezier(.23,1,.32,1)}.mo\\:data-\\[front\\]\\:h-\\(--toast-height\\)[data-front]{height:var(--toast-height)}.mo\\:data-\\[glass-tone\\=dark\\]\\:text-white[data-glass-tone=dark]{color:var(--mo-color-white)}.mo\\:data-\\[glass-tone\\=light\\]\\:text-neutral-900[data-glass-tone=light]{color:var(--mo-color-neutral-900)}.mo\\:data-\\[highlighted\\]\\:bg-black\\/8[data-highlighted]{background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:data-\\[highlighted\\]\\:bg-black\\/8[data-highlighted]{background-color:color-mix(in oklab,var(--mo-color-black) 8%,transparent)}}.mo\\:data-\\[highlighted\\]\\:bg-current\\/10[data-highlighted]{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:data-\\[highlighted\\]\\:bg-current\\/10[data-highlighted]{background-color:color-mix(in oklab,currentcolor 10%,transparent)}}.mo\\:data-\\[listed\\]\\:h-\\[calc\\(var\\(--toast-stack-height\\)\\+\\(var\\(--toast-count\\)-1\\)\\*var\\(--glass-toast-gap\\)\\+var\\(--glass-toast-head\\)\\)\\][data-listed]{height:calc(var(--toast-stack-height) + (var(--toast-count) - 1) * var(--glass-toast-gap) + var(--glass-toast-head))}.mo\\:data-\\[open\\]\\:relative[data-open]{position:relative}.mo\\:data-\\[open\\]\\:my-\\[10px\\][data-open]{margin-block:10px}.mo\\:data-\\[open\\]\\:rounded-\\[18px\\][data-open]{border-radius:18px}.mo\\:data-\\[open\\]\\:bg-current\\/10[data-open]{background-color:currentColor}@supports (color:color-mix(in lab,red,red)){.mo\\:data-\\[open\\]\\:bg-current\\/10[data-open]{background-color:color-mix(in oklab,currentcolor 10%,transparent)}}.mo\\:data-\\[pending\\]\\:opacity-60[data-pending]{opacity:.6}.mo\\:data-\\[selected\\]\\:font-semibold[data-selected]{--tw-font-weight:var(--mo-font-weight-semibold);font-weight:var(--mo-font-weight-semibold)}.mo\\:data-\\[shown\\]\\:scale-100[data-shown]{--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:data-\\[shown\\]\\:opacity-100[data-shown]{opacity:1}.mo\\:data-\\[shown\\]\\:duration-\\[250ms\\,150ms\\][data-shown]{--tw-duration:.25s,.15s;transition-duration:.25s,.15s}.mo\\:data-\\[side\\=bottom\\]\\:-translate-y-1\\/2[data-side=bottom]{--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:data-\\[side\\=bottom\\]\\:\\[transform\\:translateY\\(calc\\(var\\(--anchor-height\\)\\*-0\\.5\\)\\)\\][data-side=bottom]{transform:translateY(calc(var(--anchor-height) * -.5))}.mo\\:data-\\[side\\=bottom\\]\\:\\[transform\\:translateY\\(calc\\(var\\(--anchor-height\\)\\*-1\\)\\)\\][data-side=bottom]{transform:translateY(calc(var(--anchor-height) * -1))}.mo\\:data-\\[side\\=top\\]\\:translate-y-1\\/2[data-side=top]{--tw-translate-y:calc(1 / 2 * 100%);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:data-\\[side\\=top\\]\\:\\[transform\\:translateY\\(calc\\(var\\(--anchor-height\\)\\*0\\.5\\)\\)\\][data-side=top]{transform:translateY(calc(var(--anchor-height) * .5))}.mo\\:data-\\[side\\=top\\]\\:\\[transform\\:translateY\\(var\\(--anchor-height\\)\\)\\][data-side=top]{transform:translateY(var(--anchor-height))}.mo\\:data-\\[starting-style\\]\\:scale-\\[0\\.92\\][data-starting-style]{scale:.92}.mo\\:data-\\[starting-style\\]\\:scale-\\[0\\.97\\][data-starting-style]{scale:.97}.mo\\:data-\\[starting-style\\]\\:opacity-0[data-starting-style]{opacity:0}.mo\\:data-\\[starting-style\\]\\:\\[transition\\:none\\][data-starting-style]{transition:none}.mo\\:data-\\[starting-style\\]\\:data-\\[front\\]\\:\\[scale\\:var\\(--glass-toast-from\\,0\\.8\\)\\][data-starting-style][data-front]{scale:var(--glass-toast-from,.8)}.mo\\:data-\\[state\\=success\\]\\:bg-\\[\\#30d158\\][data-state=success]{background-color:#30d158}.mo\\:data-\\[state\\=success\\]\\:text-neutral-950[data-state=success]{color:var(--mo-color-neutral-950)}.mo\\:data-\\[ending-style\\]\\:data-\\[swipe-direction\\=down\\]\\:\\[translate\\:0_calc\\(var\\(--y\\)\\+100\\%\\)\\][data-ending-style][data-swipe-direction=down]{translate:0 calc(var(--y) + 100%)}.mo\\:data-\\[ending-style\\]\\:data-\\[swipe-direction\\=left\\]\\:\\[translate\\:-110\\%_var\\(--y\\)\\][data-ending-style][data-swipe-direction=left]{translate:-110% var(--y)}.mo\\:data-\\[ending-style\\]\\:data-\\[swipe-direction\\=right\\]\\:\\[translate\\:110\\%_var\\(--y\\)\\][data-ending-style][data-swipe-direction=right]{translate:110% var(--y)}.mo\\:data-\\[ending-style\\]\\:data-\\[swipe-direction\\=up\\]\\:\\[translate\\:0_calc\\(var\\(--y\\)-100\\%\\)\\][data-ending-style][data-swipe-direction=up]{translate:0 calc(var(--y) - 100%)}.mo\\:data-\\[swiping\\]\\:\\[transition\\:none\\][data-swiping]{transition:none}@media (prefers-reduced-motion:no-preference){.mo\\:motion-safe\\:text-neutral-400{color:var(--mo-color-neutral-400)}.mo\\:motion-safe\\:group-data-\\[ending-style\\]\\/toast\\:\\[filter\\:blur\\(var\\(--glass-toast-leave-blur\\,10px\\)\\)\\]:is(:where(.mo\\:group\\/toast)[data-ending-style] *){filter:blur(var(--glass-toast-leave-blur,10px))}.mo\\:motion-safe\\:active\\:scale-\\[0\\.97\\]:active{scale:.97}}@media (prefers-reduced-motion:reduce){.mo\\:motion-reduce\\:block{display:block}.mo\\:motion-reduce\\:hidden{display:none}.mo\\:motion-reduce\\:scale-100{--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:motion-reduce\\:scale-100\\!{--tw-scale-x:100%!important;--tw-scale-y:100%!important;--tw-scale-z:100%!important;scale:var(--tw-scale-x) var(--tw-scale-y)!important}.mo\\:motion-reduce\\:blur-none{--tw-blur:;filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.mo\\:motion-reduce\\:blur-none\\!{--tw-blur:!important;filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)!important}.mo\\:motion-reduce\\:\\[transition-property\\:opacity\\]\\!{transition-property:opacity!important}.mo\\:motion-reduce\\:transition-none{transition-property:none}.mo\\:motion-reduce\\:\\[transition-delay\\:0s\\]\\!{transition-delay:0s!important}.mo\\:motion-reduce\\:group-data-\\[closed\\]\\/panel\\:translate-y-0:is(:where(.mo\\:group\\/panel)[data-closed] *){--tw-translate-y:0px;translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:motion-reduce\\:group-data-\\[open\\]\\/item\\:scale-100:is(:where(.mo\\:group\\/item)[data-open] *){--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:motion-reduce\\:group-data-\\[starting-style\\]\\/panel\\:translate-y-0:is(:where(.mo\\:group\\/panel)[data-starting-style] *){--tw-translate-y:0px;translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:motion-reduce\\:active\\:scale-100:active{--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}}@media not all and (min-width:40rem){.mo\\:max-sm\\:translate-y-11{--tw-translate-y:calc(var(--mo-spacing) * 11);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:max-sm\\:self-center{align-self:center}}@media (min-width:40rem){.mo\\:sm\\:size-5{width:calc(var(--mo-spacing) * 5);height:calc(var(--mo-spacing) * 5)}.mo\\:sm\\:size-\\[104px\\]{width:104px;height:104px}.mo\\:sm\\:w-\\[72px\\]{width:72px}.mo\\:sm\\:max-w-\\[372px\\]{max-width:372px}.mo\\:sm\\:max-w-none{max-width:none}.mo\\:sm\\:flex-1{flex:1}.mo\\:sm\\:flex-row{flex-direction:row}.mo\\:sm\\:items-center{align-items:center}.mo\\:sm\\:gap-1\\.5{gap:calc(var(--mo-spacing) * 1.5)}.mo\\:sm\\:gap-5{gap:calc(var(--mo-spacing) * 5)}.mo\\:sm\\:gap-6{gap:calc(var(--mo-spacing) * 6)}.mo\\:sm\\:p-4{padding:calc(var(--mo-spacing) * 4)}.mo\\:sm\\:p-5{padding:calc(var(--mo-spacing) * 5)}.mo\\:sm\\:px-5{padding-inline:calc(var(--mo-spacing) * 5)}.mo\\:sm\\:py-16{padding-block:calc(var(--mo-spacing) * 16)}.mo\\:sm\\:text-sm{font-size:var(--mo-text-sm);line-height:var(--tw-leading,var(--mo-text-sm--line-height))}.mo\\:sm\\:text-\\[11px\\]{font-size:11px}.mo\\:sm\\:text-\\[12px\\]{font-size:12px}.mo\\:sm\\:text-\\[13px\\]{font-size:13px}.mo\\:sm\\:text-\\[26px\\]{font-size:26px}}@container not (min-width:440px){.mo\\:\\@max-\\[440px\\]\\:sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.mo\\:\\@max-\\[440px\\]\\:px-0{padding-inline:0}}@container (min-width:440px){.mo\\:\\@min-\\[440px\\]\\:\\[--glass-open\\:1\\]{--glass-open:1}}@container (min-width:452px){.mo\\:\\@min-\\[452px\\]\\:flex{display:flex}}@container (min-width:32rem){.mo\\:\\@lg\\:flex-row{flex-direction:row}.mo\\:\\@lg\\:items-start{align-items:flex-start}.mo\\:\\@lg\\:justify-between{justify-content:space-between}}.mo\\:rtl\\:origin-right:where(:dir(rtl),[dir=rtl],[dir=rtl] *){transform-origin:100%}.mo\\:rtl\\:-scale-x-100:where(:dir(rtl),[dir=rtl],[dir=rtl] *){--tw-scale-x:calc(100% * -1);scale:var(--tw-scale-x) var(--tw-scale-y)}.mo\\:dark\\:border-white\\/8:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:border-white\\/8:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:color-mix(in oklab,var(--mo-color-white) 8%,transparent)}}.mo\\:dark\\:border-white\\/15:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:border-white\\/15:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:color-mix(in oklab,var(--mo-color-white) 15%,transparent)}}.mo\\:dark\\:border-white\\/20:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:border-white\\/20:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:color-mix(in oklab,var(--mo-color-white) 20%,transparent)}}.mo\\:dark\\:border-white\\/45:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:border-white\\/45:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){border-color:color-mix(in oklab,var(--mo-color-white) 45%,transparent)}}.mo\\:dark\\:bg-\\[\\#0A84FF\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:#0a84ff}.mo\\:dark\\:bg-\\[\\#282828\\]\\/\\(--glass-card-tint-dark\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:#282828}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-\\[\\#282828\\]\\/\\(--glass-card-tint-dark\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,#282828 var(--glass-card-tint-dark),transparent)}}.mo\\:dark\\:bg-\\[\\#FF5C6C29\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:#ff5c6c29}.mo\\:dark\\:bg-amber-600:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-amber-600)}.mo\\:dark\\:bg-black\\/\\(--glass-accordion-tint\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-black\\/\\(--glass-accordion-tint\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-black) var(--glass-accordion-tint),transparent)}}.mo\\:dark\\:bg-black\\/\\(--glass-toast-tint\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-black)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-black\\/\\(--glass-toast-tint\\):where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-black) var(--glass-toast-tint),transparent)}}.mo\\:dark\\:bg-emerald-700:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-emerald-700)}.mo\\:dark\\:bg-neutral-700:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-neutral-700)}.mo\\:dark\\:bg-neutral-800:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-neutral-800)}.mo\\:dark\\:bg-neutral-900:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *),.mo\\:dark\\:bg-neutral-900\\/70:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-neutral-900)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-neutral-900\\/70:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-neutral-900) 70%,transparent)}}.mo\\:dark\\:bg-sky-700:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-sky-700)}.mo\\:dark\\:bg-stone-600:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-stone-600)}.mo\\:dark\\:bg-stone-700:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-stone-700)}.mo\\:dark\\:bg-stone-800:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-stone-800)}.mo\\:dark\\:bg-white:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *),.mo\\:dark\\:bg-white\\/10:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-white\\/10:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-white) 10%,transparent)}}.mo\\:dark\\:bg-white\\/15:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-white\\/15:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-white) 15%,transparent)}}.mo\\:dark\\:bg-white\\/\\[0\\.1\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-white\\/\\[0\\.1\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-white) 10%,transparent)}}.mo\\:dark\\:bg-white\\/\\[0\\.06\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-white\\/\\[0\\.06\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-white) 6%,transparent)}}.mo\\:dark\\:bg-white\\/\\[0\\.08\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:bg-white\\/\\[0\\.08\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){background-color:color-mix(in oklab,var(--mo-color-white) 8%,transparent)}}.mo\\:dark\\:text-\\[\\#FFA3AC\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:#ffa3ac}.mo\\:dark\\:text-neutral-300:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-neutral-300)}.mo\\:dark\\:text-neutral-400:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-neutral-400)}.mo\\:dark\\:text-neutral-900:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-neutral-900)}.mo\\:dark\\:text-red-400:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-red-400)}.mo\\:dark\\:text-stone-400:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-stone-400)}.mo\\:dark\\:text-white:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-white)}.mo\\:dark\\:ring-white\\/8:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){--tw-ring-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:ring-white\\/8:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){--tw-ring-color:color-mix(in oklab,var(--mo-color-white) 8%,transparent)}}@media (hover:hover){.mo\\:dark\\:hover\\:text-white:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *):hover{color:var(--mo-color-white)}}:where([data-invalid]) .mo\\:dark\\:in-data-invalid\\:text-\\[\\#FF453A\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:#ff453a}.mo\\:dark\\:data-\\[highlighted\\]\\:bg-white\\/12:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *)[data-highlighted]{background-color:var(--mo-color-white)}@supports (color:color-mix(in lab,red,red)){.mo\\:dark\\:data-\\[highlighted\\]\\:bg-white\\/12:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *)[data-highlighted]{background-color:color-mix(in oklab,var(--mo-color-white) 12%,transparent)}}.mo\\:dark\\:data-\\[state\\=success\\]\\:bg-\\[\\#30d158\\]:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *)[data-state=success]{background-color:#30d158}.mo\\:dark\\:data-\\[state\\=success\\]\\:text-neutral-950:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *)[data-state=success]{color:var(--mo-color-neutral-950)}@media (prefers-reduced-motion:no-preference){.mo\\:dark\\:motion-safe\\:text-neutral-500:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-neutral-500)}}.mo\\:data-\\[glass-tone\\=dark\\]\\:\\[\\&_\\[data-destructive\\]\\]\\:text-red-400[data-glass-tone=dark] [data-destructive]{color:var(--mo-color-red-400)}.mo\\:\\[\\&_\\[role\\=checkbox\\]\\]\\:translate-y-0\\.5 [role=checkbox]{--tw-translate-y:calc(var(--mo-spacing) * .5);translate:var(--tw-translate-x) var(--tw-translate-y)}.mo\\:\\[\\&_svg\\]\\:size-3\\.5 svg{width:calc(var(--mo-spacing) * 3.5);height:calc(var(--mo-spacing) * 3.5)}.mo\\:\\[\\&_svg\\]\\:size-4 svg{width:calc(var(--mo-spacing) * 4);height:calc(var(--mo-spacing) * 4)}.mo\\:\\[\\&_svg\\]\\:size-5 svg{width:calc(var(--mo-spacing) * 5);height:calc(var(--mo-spacing) * 5)}.mo\\:\\[\\&_svg\\]\\:size-5\\! svg{width:calc(var(--mo-spacing) * 5)!important;height:calc(var(--mo-spacing) * 5)!important}.mo\\:\\[\\&_svg\\]\\:size-6 svg{width:calc(var(--mo-spacing) * 6);height:calc(var(--mo-spacing) * 6)}.mo\\:\\[\\&_svg\\]\\:size-8 svg{width:calc(var(--mo-spacing) * 8);height:calc(var(--mo-spacing) * 8)}.mo\\:\\[\\&_svg\\]\\:size-\\[18px\\] svg{width:18px;height:18px}.mo\\:\\[\\&_svg\\]\\:shrink-0 svg{flex-shrink:0}.mo\\:\\[\\&\\:\\:-moz-color-swatch\\]\\:rounded-full::-moz-color-swatch{border-radius:3.40282e38px}.mo\\:\\[\\&\\:\\:-moz-color-swatch\\]\\:border-0::-moz-color-swatch{border-style:var(--tw-border-style);border-width:0}.mo\\:\\[\\&\\:\\:-webkit-color-swatch\\]\\:rounded-full::-webkit-color-swatch{border-radius:3.40282e38px}.mo\\:\\[\\&\\:\\:-webkit-color-swatch\\]\\:border-0::-webkit-color-swatch{border-style:var(--tw-border-style);border-width:0}.mo\\:\\[\\&\\:\\:-webkit-color-swatch-wrapper\\]\\:p-0::-webkit-color-swatch-wrapper{padding:0}.mo\\:\\[\\&\\:lang\\(tr\\)\\]\\:hidden:lang(tr){display:none}.mo\\:\\[\\&\\:lang\\(tr\\)\\]\\:inline:lang(tr){display:inline}.mo\\:\\[\\&\\>div\\]\\:gap-2>div{gap:calc(var(--mo-spacing) * 2)}:where(.mo\\:\\[\\:where\\(\\&\\)\\]\\:text-white){color:var(--mo-color-white)}@media (hover:none){.mo\\:\\[\\@media\\(hover\\:none\\)\\]\\:opacity-100{opacity:1}}[data-closed]+.mo\\:\\[\\[data-closed\\]\\+\\&\\]\\:data-\\[closed\\]\\:-mt-px[data-closed]{margin-top:-1px}[data-glass-host]:not([data-glass-ready]) .mo\\:\\[\\[data-glass-host\\]\\:not\\(\\[data-glass-ready\\]\\)_\\&\\]\\:opacity-0,[data-glass-moving] .mo\\:\\[\\[data-glass-moving\\]_\\&\\]\\:opacity-0{opacity:0}[data-glass-moving] .mo\\:\\[\\[data-glass-moving\\]_\\&\\]\\:transition-none{transition-property:none}[data-glass-traveling] .mo\\:\\[\\[data-glass-traveling\\]_\\&\\]\\:text-\\[color\\:var\\(--glass-slide-ink\\)\\]{color:var(--glass-slide-ink)}[data-glass-traveling] .mo\\:\\[\\[data-glass-traveling\\]_\\&\\]\\:text-neutral-500{color:var(--mo-color-neutral-500)}[data-glass-traveling] .mo\\:\\[\\[data-glass-traveling\\]_\\&\\]\\:\\[filter\\:drop-shadow\\(0_0_5px_rgb\\(255_255_255\\/0\\.35\\)\\)\\]{filter:drop-shadow(0 0 5px #ffffff59)}[data-glass-traveling] .mo\\:dark\\:\\[\\[data-glass-traveling\\]_\\&\\]\\:text-neutral-400:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-neutral-400)}[data-glass-traveling] .mo\\:dark\\:\\[\\[data-glass-traveling\\]_\\&\\]\\:text-white:where([data-theme=dark],[data-theme=dark] *,.dark,.dark *){color:var(--mo-color-white)}[data-open]+.mo\\:\\[\\[data-open\\]\\+\\&\\]\\:rounded-t-\\[18px\\]{border-top-left-radius:18px;border-top-right-radius:18px}}@property --tw-translate-x{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-y{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-z{syntax:\"*\";inherits:false;initial-value:0}@property --tw-scale-x{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-y{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-z{syntax:\"*\";inherits:false;initial-value:1}@property --tw-rotate-x{syntax:\"*\";inherits:false}@property --tw-rotate-y{syntax:\"*\";inherits:false}@property --tw-rotate-z{syntax:\"*\";inherits:false}@property --tw-skew-x{syntax:\"*\";inherits:false}@property --tw-skew-y{syntax:\"*\";inherits:false}@property --tw-pan-x{syntax:\"*\";inherits:false}@property --tw-pan-y{syntax:\"*\";inherits:false}@property --tw-pinch-zoom{syntax:\"*\";inherits:false}@property --tw-border-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-leading{syntax:\"*\";inherits:false}@property --tw-font-weight{syntax:\"*\";inherits:false}@property --tw-tracking{syntax:\"*\";inherits:false}@property --tw-ordinal{syntax:\"*\";inherits:false}@property --tw-slashed-zero{syntax:\"*\";inherits:false}@property --tw-numeric-figure{syntax:\"*\";inherits:false}@property --tw-numeric-spacing{syntax:\"*\";inherits:false}@property --tw-numeric-fraction{syntax:\"*\";inherits:false}@property --tw-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:\"*\";inherits:false}@property --tw-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:\"*\";inherits:false}@property --tw-inset-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:\"*\";inherits:false}@property --tw-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:\"*\";inherits:false}@property --tw-inset-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:\"*\";inherits:false}@property --tw-ring-offset-width{syntax:\"<length>\";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:\"*\";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-outline-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-blur{syntax:\"*\";inherits:false}@property --tw-brightness{syntax:\"*\";inherits:false}@property --tw-contrast{syntax:\"*\";inherits:false}@property --tw-grayscale{syntax:\"*\";inherits:false}@property --tw-hue-rotate{syntax:\"*\";inherits:false}@property --tw-invert{syntax:\"*\";inherits:false}@property --tw-opacity{syntax:\"*\";inherits:false}@property --tw-saturate{syntax:\"*\";inherits:false}@property --tw-sepia{syntax:\"*\";inherits:false}@property --tw-drop-shadow{syntax:\"*\";inherits:false}@property --tw-drop-shadow-color{syntax:\"*\";inherits:false}@property --tw-drop-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:\"*\";inherits:false}@property --tw-backdrop-blur{syntax:\"*\";inherits:false}@property --tw-backdrop-brightness{syntax:\"*\";inherits:false}@property --tw-backdrop-contrast{syntax:\"*\";inherits:false}@property --tw-backdrop-grayscale{syntax:\"*\";inherits:false}@property --tw-backdrop-hue-rotate{syntax:\"*\";inherits:false}@property --tw-backdrop-invert{syntax:\"*\";inherits:false}@property --tw-backdrop-opacity{syntax:\"*\";inherits:false}@property --tw-backdrop-saturate{syntax:\"*\";inherits:false}@property --tw-backdrop-sepia{syntax:\"*\";inherits:false}@property --tw-duration{syntax:\"*\";inherits:false}@property --tw-ease{syntax:\"*\";inherits:false}@property --tw-content{syntax:\"*\";inherits:false;initial-value:\"\"}usa-glass-button,mo-glass-button,usa-glass-action-button,mo-glass-action-button,usa-glass-badge,mo-glass-badge,usa-glass-card,mo-glass-card,usa-glass-tabs,mo-glass-tabs,usa-glass-slide-confirm,mo-glass-slide-confirm,usa-glass-slider,mo-glass-slider,usa-glass-switch,mo-glass-switch,usa-glass-checkbox,mo-glass-checkbox,usa-glass-select,mo-glass-select,usa-glass-button-group,mo-glass-button-group,usa-glass-dropdown,mo-glass-dropdown,usa-glass-popover,mo-glass-popover,usa-glass-menu,mo-glass-menu,usa-glass-search,mo-glass-search,usa-glass-input,mo-glass-input,usa-glass-dialog,mo-glass-dialog,usa-glass-accordion,mo-glass-accordion,usa-glass-toaster,mo-glass-toaster,usa-glass-date-reel,mo-glass-date-reel,usa-glass-sweep,mo-glass-sweep{display:contents}.usa-lg-square{padding-inline:0!important;aspect-ratio:1}";

/*! Liquid Glass UI (c) 2026 Bilal Abdullah Gürşen, MIT, github.com/bilalgursen/liquid-glass. Hugeicons (c) 2025 Hugeicons, MIT. */
// Shared pieces of the Liquid Glass custom elements: the kit's stylesheet, the host's own children,
// attribute parsing and a few icons. The glass itself is the original's (engine.ts, layer.ts).
let done = false;
/** Puts the kit's stylesheet (its Tailwind classes, behind `mo:`) and the glass's own CSS on the page once. */
function injectLg() {
    if (done || typeof document === 'undefined')
        return;
    done = true;
    injectGlassCss();
    const style = document.createElement('style');
    style.dataset.liquidGlassKit = '';
    style.textContent = lgCss;
    document.head.prepend(style);
}
const KIDS = /*#__PURE__*/ new WeakMap();
/** The host's own child nodes, taken once (later mounts reuse them). */
function keepChildren(host) {
    let k = KIDS.get(host);
    if (!k) {
        k = Array.from(host.childNodes);
        KIDS.set(host, k);
    }
    return k;
}
/** Moves the host's own children into a hidden holder while the glass is mounted; returns the function that puts them back. */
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
/** The plain text of the host's own children (taken once), outside any `[slot]` child, trimmed. */
function keepText(host) {
    return keepChildren(host)
        .filter((n) => !(n.nodeType === 1 && n.hasAttribute('slot')))
        .map((n) => n.textContent || '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}
/** Element children of the kept nodes matching `sel`. */
function keptElements(host, sel = '*') {
    return keepChildren(host).filter((n) => n.nodeType === 1 && n.matches(sel));
}
/** A clone of the host's `[slot=name]` child, or null. */
function slotted(host, name) {
    const el = keptElements(host, `[slot="${name}"]`)[0];
    if (!el)
        return null;
    const c = el.cloneNode(true);
    c.removeAttribute('slot');
    return c;
}
const clamp = (n, lo, hi) => (n < lo ? lo : n > hi ? hi : n);
function numIn(v, lo, hi, fallback) {
    const n = v != null && String(v).trim() !== '' ? Number(v) : NaN;
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
}
function oneOf(v, allowed, fallback) {
    const x = (v || '').trim().toLowerCase();
    return allowed.includes(x) ? x : fallback;
}
/** Classes of the page given on the element (`class`), for the glass host: the original's `className`. */
function ownClass(el) {
    return (el.getAttribute('class') || '').split(/\s+/).filter((c) => c && !c.startsWith('usa-') && !c.startsWith('mo:')).join(' ');
}
/** A few line icons by name (24-unit grid, drawn with the current colour). */
const GLASS_ICONS = {
    play: 'M8 5.5v13l10.5-6.5z',
    pause: 'M8 5v14M16 5v14',
    arrow: 'M4 12h14M11 5l7 7-7 7',
    'arrow-left': 'M20 12H6M13 5l-7 7 7 7',
    'arrow-up': 'M12 20V6M5 13l7-7 7 7',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    x: 'M6 6l12 12M18 6L6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
    chevron: 'M9 6l6 6-6 6',
    'chevron-down': 'M6 9l6 6 6-6',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
    moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
    archive: 'M4 6h16v4H4zM5.5 10v8.5h13V10M10 14h4',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13',
    share: 'M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12',
    folder: 'M3.5 6.5h6l2 2h9v10h-17z',
    tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8h.01',
    mail: 'M3.5 6h17v12h-17zM4 6.5l8 6 8-6',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
    zap: 'M13 3 5 13.5h6.5L11 21l8-10.5h-6.5z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
    grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
    list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01',
    copy: 'M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4',
    calendar: 'M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
    heart: 'M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
    mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
    pencil: 'M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3',
};
/** An icon by name, or null: one of the kit's own, else a Hugeicons icon the docs demos use (`notification-01`). */
function glassIcon(name) {
    const d = name ? GLASS_ICONS[name.trim().toLowerCase()] : undefined;
    if (!d)
        return hugeicon(name);
    return s('svg', { viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none', 'aria-hidden': 'true' }, s('path', { d, fill: name === 'play' ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
}
/** The icon for an element: its `[slot=icon]` child, else the `icon` attribute's name. */
function iconOf(host, attr = 'icon') {
    return slotted(host, attr) ?? glassIcon(host.getAttribute(attr));
}
/**
 * The docs demos' fine grid on the page's own colour, centred on what sits on it: plain DOM, every
 * cell draws its own top and left line, fainter towards the edge (as in the kit's demos).
 */
function demoGrid(cols, rows) {
    const fade = (col, row) => {
        const distance = Math.hypot((col - (cols - 1) / 2) / (cols / 2), (row - (rows - 1) / 2) / (rows / 2));
        return Math.min(1, Math.max(0, (1 - distance) / 0.45));
    };
    const grid = h('div', { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2' });
    grid.style.gridTemplateColumns = `repeat(${cols},40px)`;
    for (let i = 0; i < cols * rows; i++)
        grid.append(h('span', { class: 'relative size-10', style: { opacity: fade(i % cols, Math.floor(i / cols)) } }, h('span', { class: 'absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10' }), h('span', { class: 'absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10' })));
    return grid;
}

exports.GLASS_REVEAL = GLASS_REVEAL;
exports.GLOW = GLOW;
exports.GLOW_SMALL = GLOW_SMALL;
exports.GOOEY = GOOEY;
exports.HANDED_ON = HANDED_ON;
exports.LIGHT = LIGHT;
exports.MENU = MENU;
exports.MORPH = MORPH;
exports.MORPH_GLOW = MORPH_GLOW;
exports.MORPH_GLOW_SMALL = MORPH_GLOW_SMALL;
exports.QUICK = QUICK;
exports.SPRINGS = SPRINGS;
exports.TEMPO_CSS = TEMPO_CSS;
exports.clamp = clamp$1;
exports.css = css;
exports.demoGrid = demoGrid;
exports.drawAround = drawAround;
exports.drawDom = drawDom;
exports.followGlass = followGlass;
exports.getGlassEngine = getGlassEngine;
exports.glassIcon = glassIcon;
exports.glassLayer = glassLayer;
exports.glassReveal = glassReveal;
exports.h = h;
exports.hugeicon = hugeicon;
exports.iconOf = iconOf;
exports.injectGlassCss = injectGlassCss;
exports.injectLg = injectLg;
exports.keepChildren = keepChildren;
exports.keepText = keepText;
exports.keptElements = keptElements;
exports.lerp = lerp;
exports.lightGlass = lightGlass;
exports.mixRgb = mixRgb;
exports.numIn = numIn;
exports.oneOf = oneOf;
exports.ownClass = ownClass;
exports.rgbCss = rgbCss;
exports.rubberBand = rubberBand;
exports.s = s;
exports.smooth = smooth;
exports.stepSpring = stepSpring;
exports.surfaceColorOf = surfaceColorOf;
exports.swapInto = swapInto;
exports.tempoOf = tempoOf;
exports.tuck = tuck;
exports.tw = tw;
exports.whenSettled = whenSettled;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/kit-C_3DI3OU.cjs.map