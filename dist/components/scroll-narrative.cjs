'use strict';

var components_scrollPresets = require('./scroll-presets.cjs');
var split = require('../chunks/split-GcSd0aPt.cjs');

/**
 * motionary/scroll-presets/narrative (17.29) — 41 more scroll presets for telling a story down a page: text that
 * lights up as it is read, grids and lists that assemble in a pattern, layouts that pan, open and hand over, SVG
 * charts and paths that draw, 3D hinges and turns, and pictures that move inside their frames.
 *
 * Every preset runs on the same engine as `motionary/scroll-presets`: it follows the scroll in both directions
 * (scroll back and it plays backwards), never takes over the scroll, takes the same options (`range`, `stagger`,
 * `intensity`, `map`, `spring`, `once`, `media`, `reduced`) and is removed completely by `destroy()`. With reduced
 * motion the movement is dropped: what was a fade stays a fade, and the rest is shown as it ends (`reduced: 'full'`
 * keeps the movement). Presets that change the page (split text into words, add a progress bar) only do so while
 * the movement runs, so with reduced motion the markup is left exactly as written.
 *
 * ```ts
 * import { scrollPreset } from 'motionary/scroll-presets';
 * import { registerNarrativePresets } from 'motionary/scroll-presets/narrative';
 * registerNarrativePresets();
 * scrollPreset(document.querySelector('blockquote'), 'word-light');
 * // or in HTML: <blockquote data-mo-scroll="word-light">…</blockquote> with applyScrollPresets()
 * ```
 */
/* ------------------------------------------------------------------ helpers */
const kids = (el) => Array.from(el.children).filter((c) => !(c instanceof HTMLScriptElement || c instanceof HTMLTemplateElement || c.hasAttribute?.('data-mo-scroll-added')));
const px = (v) => `${v.toFixed(2)}px`;
const n2 = (v) => v.toFixed(2);
const n3 = (v) => v.toFixed(3);
const centre = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
};
/** Rank values, equal (to the pixel) values sharing a rank: the stagger order for wave-like presets. */
function rankOrder(values, step = 1) {
    const keys = values.map((v) => Math.round(v / Math.max(1e-6, step)));
    const sorted = [...new Set(keys)].sort((a, b) => a - b);
    return keys.map((k) => sorted.indexOf(k));
}
/** A small deterministic hash in [0, 1): the same element index always lands in the same scattered spot. */
function scatter(i, salt = 0) {
    let h = (i + 1) * 374761393 + salt * 668265263;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Set some inline styles and give back a function that restores exactly what was there. */
function styled(el, css) {
    const s = el.style;
    const had = el.hasAttribute('style');
    const prev = Object.keys(css).map((k) => [k, s.getPropertyValue(k), s.getPropertyPriority(k)]);
    for (const [k, v] of Object.entries(css))
        s.setProperty(k, v);
    return () => {
        prev.forEach(([k, v, p]) => (v ? s.setProperty(k, v, p) : s.removeProperty(k)));
        // leave no empty style="" behind on an element that had none
        if (!had && !s.length)
            el.removeAttribute('style');
    };
}
/** Set attributes and give back a function that puts the old values (or their absence) back. */
function attrs(el, values) {
    const prev = Object.keys(values).map((k) => [k, el.getAttribute(k)]);
    for (const [k, v] of Object.entries(values))
        el.setAttribute(k, v);
    return () => prev.forEach(([k, v]) => (v === null ? el.removeAttribute(k) : el.setAttribute(k, v)));
}
/** Give every stroke a path length of 1 and a dash of the same length, so a dash offset of 1 hides it and 0 draws it. */
const dashSetup = (el) => all(svgShapes(el).flatMap((p) => [p.getAttribute('pathLength') ? () => undefined : attrs(p, { pathLength: '1' }), styled(p, { 'stroke-dasharray': '1' })]));
/** Group `n` items into at most `max` stagger steps, so long texts still finish inside the range. */
const bucket = (i, n, max) => (n <= max ? i : Math.floor((i * max) / n));
/** Elements whose preset setup ran (it does not with reduced motion): presets that stack children check this. */
const ready = /*#__PURE__*/ new WeakSet();
const all = (fns) => () => fns.splice(0).reverse().forEach((f) => f());
const svgShapes = (el) => Array.from(el.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect'));
/* ------------------------------------------------------------------ text */
let countRefs = 0;
let countSheet = null;
/** The one rule `count-up` needs (a pseudo-element cannot be styled inline), shared and removed with its last user. */
function countStyle() {
    if (!countRefs++) {
        countSheet = document.createElement('style');
        countSheet.setAttribute('data-mo-scroll-added', 'count-up');
        countSheet.textContent = '[data-mo-scroll-added="count-up"]::after{content:attr(data-prefix) counter(mo-count) attr(data-suffix)}';
        document.head.append(countSheet);
    }
    let done = false;
    return () => {
        if (done)
            return;
        done = true;
        if (!--countRefs)
            countSheet?.remove(), (countSheet = null);
    };
}
const splits = /*#__PURE__*/ new WeakMap();
const splitSetup = (by) => (el) => {
    if (!(el instanceof HTMLElement))
        return () => undefined;
    const s = split.splitText(el, { by });
    splits.set(el, s);
    return () => {
        splits.delete(el);
        s.revert();
    };
};
/** The split units, or the element itself when it was not split (reduced motion, no DOM). */
const units = (el, kind) => {
    const s = splits.get(el);
    const u = s?.[kind];
    return u && u.length ? u : [el];
};
const TEXT = [
    {
        name: 'word-light',
        description: 'Reading highlight: every word starts dim and lights up in reading order as the passage scrolls through the middle of the screen.',
        range: ['entry 40%', 'contain 60%'],
        stagger: 0.02,
        setup: splitSetup('word'),
        targets: (el, k) => {
            const ws = units(el, 'words');
            return ws.map((w, i) => ({ el: w, order: bucket(i, ws.length, 40), keyframes: [{ opacity: Math.max(0.08, 1 - 0.8 * k) }, { opacity: 1 }] }));
        },
    },
    {
        name: 'letter-cascade',
        description: 'Letters drop in one after another from just above the line, each with a slight turn, and settle on the baseline.',
        range: ['entry 10%', 'cover 45%'],
        stagger: 0.012,
        setup: splitSetup('char'),
        targets: (el, k) => units(el, 'chars').map((c, i, a) => ({ el: c, order: bucket(i, a.length, 60), keyframes: [{ opacity: 0, transform: `translateY(${n2(-0.6 * k)}em) rotate(${n2(-12 * k)}deg)` }, { opacity: 1, transform: 'none' }] })),
    },
    {
        name: 'line-unmask',
        description: 'Each line of the paragraph slides up out of its own mask, line by line, the way titles are set in film.',
        range: ['entry 0%', 'cover 40%'],
        stagger: 0.12,
        setup: (el) => {
            const undo = splitSetup('line')(el);
            const lines = splits.get(el)?.lines ?? [];
            // the line box is the mask (it stays put); the words inside it move up through it
            const restore = lines.map((l) => styled(l, { display: 'block', 'clip-path': 'inset(-0.1em -0.3em -0.28em -0.3em)' }));
            return all([undo, ...restore]);
        },
        targets: (el, k) => {
            const lines = splits.get(el)?.lines ?? [];
            if (!lines.length)
                return [{ el, keyframes: [{ opacity: 0 }, { opacity: 1 }] }];
            const out = [];
            lines.forEach((l, i) => {
                const ws = Array.from(l.querySelectorAll('.usa-split-word'));
                for (const w of ws.length ? ws : [l])
                    out.push({ el: w, order: i, keyframes: [{ transform: `translateY(${n2(115 * Math.max(0.3, Math.min(1, k)))}%)` }, { transform: 'none' }] });
            });
            return out;
        },
    },
    {
        name: 'word-focus',
        description: 'Words come out of a blur one at a time, as if the camera were pulling focus across the sentence.',
        range: ['entry 20%', 'cover 50%'],
        stagger: 0.03,
        setup: splitSetup('word'),
        targets: (el, k) => units(el, 'words').map((w, i, a) => ({ el: w, order: bucket(i, a.length, 30), keyframes: [{ filter: `blur(${px(8 * k)})`, opacity: 0.2 }, { filter: 'blur(0px)', opacity: 1 }] })),
    },
    {
        name: 'marker-sweep',
        description: 'The emphasised phrases (`mark`, `em`, `strong`) get a highlighter stroke drawn under them from left to right.',
        range: ['entry 30%', 'cover 55%'],
        stagger: 0.15,
        setup: (el, o) => {
            const color = String(o.color ?? 'rgba(255, 214, 10, .45)');
            const ok = typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', color);
            const ink = ok ? color : 'rgba(255, 214, 10, .45)';
            return all(Array.from(el.querySelectorAll('mark, em, strong')).map((m) => styled(m, { 'background-image': `linear-gradient(${ink}, ${ink})`, 'background-repeat': 'no-repeat', 'background-position': '0 88%', 'background-color': 'transparent', 'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone' })));
        },
        targets: (el) => Array.from(el.querySelectorAll('mark, em, strong')).map((m) => ({ el: m, keyframes: [{ backgroundSize: '0% 42%' }, { backgroundSize: '100% 42%' }] })),
    },
    {
        name: 'tracking-settle',
        description: 'A headline arrives widely spaced and tightens to its set letter-spacing as it reaches its place.',
        range: ['entry 0%', 'cover 40%'],
        targets: (el, k) => [{ el, keyframes: [{ letterSpacing: `${n3(0.35 * k)}em`, opacity: 0.3 }, { letterSpacing: getComputedStyle(el).letterSpacing === 'normal' ? '0em' : getComputedStyle(el).letterSpacing, opacity: 1 }] }],
    },
    {
        name: 'weight-ramp',
        description: 'With a variable font, the text grows from hairline to bold with the scroll (`from`, `to`: weights; default 100 → 800).',
        range: ['entry 10%', 'contain 30%'],
        targets: (el, k, o) => {
            const to = Math.max(1, Math.min(1000, Number(o.to ?? 800) || 800));
            const base = Math.max(1, Math.min(1000, Number(o.from ?? 100) || 100));
            // intensity pulls the start weight toward the end weight (0 = no change)
            const from = Math.round(to - (to - base) * Math.min(1, k));
            return [{ el, keyframes: [{ fontVariationSettings: `"wght" ${from}`, fontWeight: String(Math.round(from)) }, { fontVariationSettings: `"wght" ${to}`, fontWeight: String(Math.round(to)) }] }];
        },
    },
    {
        name: 'outline-fill',
        description: 'Large type starts as an outline and fills with colour from left to right as you scroll.',
        range: ['entry 20%', 'contain 40%'],
        setup: (el) => {
            const color = getComputedStyle(el).color || 'currentColor';
            return styled(el, { color: 'transparent', '-webkit-text-stroke': `1px ${color}`, 'background-image': `linear-gradient(${color}, ${color})`, 'background-repeat': 'no-repeat', '-webkit-background-clip': 'text', 'background-clip': 'text', 'background-size': '0% 100%' });
        },
        targets: (el) => [{ el, keyframes: [{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }] }],
    },
];
/* ------------------------------------------------------------------ grids and lists */
const GRID = [
    {
        name: 'zigzag-in',
        description: 'Items come in from alternate sides, left, right, left, like a timeline being laid down.',
        range: ['entry 0%', 'cover 45%'],
        stagger: 0.08,
        targets: (el, k) => kids(el).map((c, i) => ({ el: c, keyframes: [{ opacity: 0, transform: `translateX(${n2((i % 2 ? 14 : -14) * k)}%)` }, { opacity: 1, transform: 'none' }] })),
    },
    {
        name: 'column-wave',
        description: 'A grid fills column by column from the left: every tile in a column rises together.',
        range: ['entry 0%', 'cover 50%'],
        stagger: 0.09,
        targets: (el, k) => {
            const cs = kids(el);
            const order = rankOrder(cs.map((c) => centre(c).x), 8);
            return cs.map((c, i) => ({ el: c, order: order[i], keyframes: [{ opacity: 0, transform: `translateY(${px(40 * k)})` }, { opacity: 1, transform: 'none' }] }));
        },
    },
    {
        name: 'row-sweep',
        description: 'A grid fills row by row from the top, each row sliding in from the side as one.',
        range: ['entry 0%', 'cover 50%'],
        stagger: 0.1,
        targets: (el, k) => {
            const cs = kids(el);
            const order = rankOrder(cs.map((c) => centre(c).y), 8);
            return cs.map((c, i) => ({ el: c, order: order[i], keyframes: [{ opacity: 0, transform: `translateX(${px(-48 * k)})` }, { opacity: 1, transform: 'none' }] }));
        },
    },
    {
        name: 'diagonal-wave',
        description: 'Tiles appear in a diagonal wave from the top-left corner to the bottom-right.',
        range: ['entry 0%', 'cover 50%'],
        stagger: 0.07,
        targets: (el, k) => {
            const cs = kids(el);
            const order = rankOrder(cs.map((c) => centre(c).x + centre(c).y), 24);
            return cs.map((c, i) => ({ el: c, order: order[i], keyframes: [{ opacity: 0, transform: `scale(${n3(1 - 0.25 * k)}) translate(${px(-12 * k)}, ${px(-12 * k)})` }, { opacity: 1, transform: 'none' }] }));
        },
    },
    {
        name: 'orbit-gather',
        description: 'Items start spread around a circle outside the group and gather into their places.',
        range: ['entry 10%', 'contain 30%'],
        stagger: 0.03,
        targets: (el, k) => {
            const cs = kids(el);
            const g = centre(el);
            const R = Math.max(g.w, g.h) * 0.55 * k;
            return cs.map((c, i) => {
                const p = centre(c);
                const a = (i / Math.max(1, cs.length)) * Math.PI * 2;
                const dx = g.x + Math.cos(a) * R - p.x;
                const dy = g.y + Math.sin(a) * R - p.y;
                return { el: c, keyframes: [{ opacity: 0, transform: `translate(${px(dx * Math.min(1, k))}, ${px(dy * Math.min(1, k))}) rotate(${n2(30 * k)}deg)` }, { opacity: 1, transform: 'none' }] };
            });
        },
    },
    {
        name: 'center-burst',
        description: 'Every item starts collapsed at the middle of the group and bursts out to its own place.',
        range: ['entry 10%', 'contain 25%'],
        stagger: 0.02,
        targets: (el, k) => {
            const g = centre(el);
            return kids(el).map((c) => {
                const p = centre(c);
                return { el: c, keyframes: [{ opacity: 0, transform: `translate(${px((g.x - p.x) * Math.min(1, k))}, ${px((g.y - p.y) * Math.min(1, k))}) scale(${n3(Math.max(0, 1 - k))})` }, { opacity: 1, transform: 'none' }] };
            });
        },
    },
    {
        name: 'scatter-gather',
        description: 'Items begin scattered and turned at random (the same spots every time) and gather into the layout.',
        range: ['entry 0%', 'contain 30%'],
        stagger: 0.015,
        targets: (el, k) => kids(el).map((c, i) => ({
            el: c,
            order: Math.floor(scatter(i, 3) * 8),
            keyframes: [{ opacity: 0, transform: `translate(${n2((scatter(i, 1) - 0.5) * 160 * k)}px, ${n2((scatter(i, 2) - 0.5) * 120 * k)}px) rotate(${n2((scatter(i, 4) - 0.5) * 50 * k)}deg)` }, { opacity: 1, transform: 'none' }],
        })),
    },
    {
        name: 'domino-fall',
        description: 'Items stand up from lying flat, hinged on their bottom edge, one knocking up the next.',
        range: ['entry 0%', 'cover 50%'],
        stagger: 0.07,
        setup: (el) => styled(el, { perspective: '900px' }),
        targets: (el, k) => kids(el).map((c) => ({ el: c, keyframes: [{ transform: `rotateX(${n2(-88 * Math.min(1, k))}deg)`, transformOrigin: '50% 100%', opacity: 0.2 }, { transform: 'none', transformOrigin: '50% 100%', opacity: 1 }] })),
    },
];
/* ------------------------------------------------------------------ layout */
const LAYOUT = [
    {
        name: 'horizontal-pan',
        description: 'Vertical scroll moves a wide row sideways: the first child (the track) slides left by exactly its overflow while the section is pinned on screen. Give the section enough height (e.g. 300vh) and a sticky inner frame.',
        range: ['contain 0%', 'contain 100%'],
        targets: (el) => {
            const track = el.querySelector('[data-mo-track]') ?? el.firstElementChild;
            if (!track)
                return [];
            const frame = track.parentElement ?? el;
            const over = Math.max(0, track.scrollWidth - frame.clientWidth);
            return [{ el: track, keyframes: [{ transform: 'translateX(0px)' }, { transform: `translateX(${px(-over)})` }] }];
        },
    },
    {
        name: 'rounded-expand',
        description: 'A rounded, inset card opens out to the full width of the screen, its corners straightening as it does.',
        range: ['entry 20%', 'contain 20%'],
        targets: (el, k) => [{ el, keyframes: [{ clipPath: `inset(${n2(6 * k)}% ${n2(10 * k)}% round ${px(36 * Math.min(1, k) + 4)})` }, { clipPath: 'inset(0% 0% round 0px)' }] }],
    },
    {
        name: 'split-columns',
        description: 'Columns drift past each other in opposite directions for as long as the section is in view.',
        range: ['cover 0%', 'cover 100%'],
        stagger: 0,
        targets: (el, k) => kids(el).map((c, i) => {
            const d = (i % 2 ? 1 : -1) * 10 * k;
            return { el: c, keyframes: [{ transform: `translateY(${n2(-d)}%)` }, { transform: `translateY(${n2(d)}%)` }] };
        }),
    },
    {
        name: 'progress-rule',
        description: 'A thin bar across the top of an article fills from left to right as you read through it.',
        range: ['contain 0%', 'contain 100%'],
        setup: (el, o) => {
            const bar = document.createElement('div');
            bar.setAttribute('aria-hidden', 'true');
            bar.setAttribute('data-mo-scroll-added', 'progress-rule');
            bar.style.cssText = 'position:sticky;top:0;left:0;height:3px;margin-bottom:-3px;z-index:2;background:currentColor;transform-origin:0 50%;transform:scaleX(0);border-radius:3px;pointer-events:none;';
            // the style setters ignore anything that is not a valid value, so options cannot add other declarations
            if (o.color != null)
                bar.style.background = String(o.color);
            if (o.top != null)
                bar.style.top = String(o.top);
            el.prepend(bar);
            return () => bar.remove();
        },
        targets: (el) => {
            const bar = el.querySelector(':scope > [data-mo-scroll-added="progress-rule"]');
            return bar ? [{ el: bar, keyframes: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }] }] : [];
        },
    },
    {
        name: 'count-up',
        description: 'Numbers marked `data-mo-count="1280"` count up from zero as they scroll into view, and back down on the way up (`data-mo-count-prefix` / `-suffix` for units).',
        range: ['entry 30%', 'cover 50%'],
        stagger: 0.1,
        setup: (el) => {
            const ns = Array.from(el.querySelectorAll('[data-mo-count]'));
            const reg = typeof CSS !== 'undefined' ? CSS.registerProperty : undefined;
            if (!ns.length || typeof reg !== 'function')
                return () => undefined;
            try {
                reg({ name: '--mo-count', syntax: '<integer>', inherits: false, initialValue: '0' });
            }
            catch {
                /* registered already */
            }
            const css = countStyle();
            return all([
                css,
                ...ns.map((n) => {
                    // the written number stays in the page for assistive tech (visually hidden); the counter is drawn beside it
                    const keep = document.createElement('span');
                    keep.setAttribute('data-mo-scroll-added', 'count-keep');
                    keep.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
                    keep.append(...Array.from(n.childNodes));
                    const show = document.createElement('span');
                    show.setAttribute('aria-hidden', 'true');
                    show.setAttribute('data-mo-scroll-added', 'count-up');
                    show.setAttribute('data-prefix', n.getAttribute('data-mo-count-prefix') ?? '');
                    show.setAttribute('data-suffix', n.getAttribute('data-mo-count-suffix') ?? '');
                    n.append(keep, show);
                    const undo = styled(n, { 'counter-reset': 'mo-count var(--mo-count)', 'font-variant-numeric': 'tabular-nums' });
                    return () => {
                        keep.replaceWith(...Array.from(keep.childNodes));
                        show.remove();
                        undo();
                    };
                }),
            ]);
        },
        targets: (el) => Array.from(el.querySelectorAll('[data-mo-count]')).map((n) => {
            const to = Math.round(Number(n.getAttribute('data-mo-count')) || 0);
            // not set up (reduced motion, no @property): the number as written just fades in
            if (!n.querySelector(':scope > [data-mo-scroll-added="count-up"]'))
                return { el: n, keyframes: [{ opacity: 0 }, { opacity: 1 }] };
            return { el: n, keyframes: [{ '--mo-count': '0' }, { '--mo-count': String(to) }] };
        }),
    },
    {
        name: 'fly-through',
        description: 'On the way out the section grows past you and fades, as if you flew through it into the next one.',
        range: ['exit 0%', 'exit 100%'],
        targets: (el, k) => [{ el, keyframes: [{ transform: 'none', opacity: 1 }, { transform: `scale(${n3(1 + 0.35 * k)})`, opacity: 0 }] }],
    },
    {
        name: 'curtain-lift',
        description: 'A cover (the first child) lifts away upward and uncovers what lies beneath it.',
        range: ['entry 30%', 'contain 30%'],
        targets: (el) => {
            const cover = el.firstElementChild;
            return cover ? [{ el: cover, keyframes: [{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }] }] : [];
        },
    },
    {
        name: 'crossfade-sequence',
        description: 'Children stacked on top of each other hand over one to the next as you scroll through a pinned section: a slideshow driven by the scroll.',
        range: ['contain 0%', 'contain 100%'],
        stagger: 0,
        setup: (el) => {
            const cs = kids(el);
            ready.add(el);
            return all([() => ready.delete(el), styled(el, { display: 'grid' }), ...cs.map((c) => styled(c, { 'grid-area': '1 / 1' }))]);
        },
        targets: (el) => {
            const cs = kids(el);
            const n = cs.length;
            // not stacked (reduced motion): leave every child showing, one under another
            if (n < 2 || !ready.has(el))
                return [];
            // each child owns one slice of the range: in during its first fifth, out during the next child's first fifth
            return cs.map((c, i) => {
                const a = i / n;
                const b = (i + 1) / n;
                const fade = 0.2 / n;
                const f = [];
                f.push({ opacity: i === 0 ? 1 : 0, offset: 0 });
                if (i > 0)
                    f.push({ opacity: 0, offset: a }, { opacity: 1, offset: Math.min(1, a + fade) });
                if (i < n - 1)
                    f.push({ opacity: 1, offset: Math.max(a + fade, b - fade) }, { opacity: 0, offset: b });
                f.push({ opacity: i === n - 1 ? 1 : 0, offset: 1 });
                return { el: c, keyframes: f };
            });
        },
    },
];
/* ------------------------------------------------------------------ SVG and data */
const SVG = [
    {
        name: 'draw-then-fill',
        description: 'An SVG drawing is traced in outline first, then its shapes fill with colour once the lines are done.',
        range: ['entry 10%', 'contain 40%'],
        stagger: 0.04,
        setup: dashSetup,
        targets: (el) => svgShapes(el).map((p) => ({ el: p, keyframes: [{ strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 0, offset: 0.7 }, { strokeDashoffset: 0, fillOpacity: 1 }] })),
    },
    {
        name: 'path-follow',
        description: 'A marker (`[data-follow]`) travels along the first path of the drawing as you scroll: a route, a journey, a process line.',
        range: ['entry 20%', 'exit 20%'],
        setup: (el) => {
            const dot = el.querySelector('[data-follow]');
            const path = el.querySelector('path');
            const d = path?.getAttribute('d');
            if (!dot || !d || typeof CSS === 'undefined' || !CSS.supports?.('offset-path', `path("${d}")`))
                return () => undefined;
            return styled(dot, { 'offset-path': `path("${d}")`, 'offset-rotate': 'auto', 'offset-distance': '0%' });
        },
        targets: (el) => {
            const dot = el.querySelector('[data-follow]');
            if (!dot)
                return [];
            return dot.style.getPropertyValue('offset-path') ? [{ el: dot, keyframes: [{ offsetDistance: '0%' }, { offsetDistance: '100%' }] }] : [{ el: dot, keyframes: [{ opacity: 0 }, { opacity: 1 }] }];
        },
    },
    {
        name: 'dash-flow',
        description: 'Dashed lines (flows, connections) march along their length while in view, faster when you scroll faster.',
        range: ['cover 0%', 'cover 100%'],
        stagger: 0,
        setup: (el) => all(Array.from(el.querySelectorAll('path, line, polyline')).map((p) => (p.style.strokeDasharray || p.getAttribute('stroke-dasharray') ? () => undefined : styled(p, { 'stroke-dasharray': '6 6' })))),
        targets: (el, k) => Array.from(el.querySelectorAll('path, line, polyline')).map((p) => ({ el: p, keyframes: [{ strokeDashoffset: 0 }, { strokeDashoffset: Math.round(-240 * k) }] })),
    },
    {
        name: 'bars-grow',
        description: 'Bars of a chart (`rect`, or children marked `[data-bar]`) grow up from the baseline, left to right.',
        range: ['entry 20%', 'cover 50%'],
        stagger: 0.05,
        setup: (el) => all(Array.from(el.querySelectorAll('rect, [data-bar]')).map((b) => styled(b, { 'transform-box': 'fill-box', 'transform-origin': '50% 100%' }))),
        targets: (el) => {
            const bars = Array.from(el.querySelectorAll('rect, [data-bar]'));
            const order = rankOrder(bars.map((b) => b.getBoundingClientRect().left), 2);
            return bars.map((b, i) => ({ el: b, order: order[i], keyframes: [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }] }));
        },
    },
    {
        name: 'donut-sweep',
        description: 'The segments of a donut or ring chart (`circle` with a stroke) sweep round to their share, one after another.',
        range: ['entry 20%', 'cover 50%'],
        stagger: 0.12,
        targets: (el) => Array.from(el.querySelectorAll('circle')).filter((c) => (c.getAttribute('stroke') ?? getComputedStyle(c).stroke) !== 'none').map((c) => {
            const ln = c.getAttribute('pathLength') ? Number(c.getAttribute('pathLength')) : c.getTotalLength?.() || 100;
            const dash = (c.getAttribute('stroke-dasharray') ?? '').split(/[\s,]+/).map(Number);
            const share = Number.isFinite(dash[0]) && dash[0] > 0 ? dash[0] : ln;
            return { el: c, keyframes: [{ strokeDasharray: `0 ${ln}` }, { strokeDasharray: `${share} ${ln}` }] };
        }),
    },
    {
        name: 'points-pop',
        description: 'The points of a scatter or line chart (`circle` without a stroke, or `[data-point]`) pop up from left to right.',
        range: ['entry 20%', 'cover 50%'],
        stagger: 0.025,
        setup: (el) => all(Array.from(el.querySelectorAll('circle, [data-point]')).map((p) => styled(p, { 'transform-box': 'fill-box', 'transform-origin': '50% 50%' }))),
        targets: (el) => {
            const pts = Array.from(el.querySelectorAll('[data-point]')).concat(Array.from(el.querySelectorAll('circle:not([data-point])')).filter((c) => (c.getAttribute('stroke') ?? 'none') === 'none'));
            const order = rankOrder(pts.map((p) => p.getBoundingClientRect().left), 2);
            return pts.map((p, i) => ({ el: p, order: order[i], keyframes: [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }] }));
        },
    },
    {
        name: 'rotate-assemble',
        description: 'The parts of a logo or diagram turn into place around their own centres and come together into the whole.',
        range: ['entry 10%', 'contain 30%'],
        stagger: 0.05,
        setup: (el) => all(svgShapes(el).map((p) => styled(p, { 'transform-box': 'fill-box', 'transform-origin': '50% 50%' }))),
        targets: (el, k) => svgShapes(el).map((p, i) => ({ el: p, keyframes: [{ transform: `rotate(${n2((i % 2 ? 1 : -1) * 90 * k)}deg) scale(${n3(1 - 0.5 * Math.min(1, k))})`, opacity: 0 }, { transform: 'none', opacity: 1 }] })),
    },
];
/* ------------------------------------------------------------------ 3D */
const persp = (v = '1200px') => (el) => styled(el, { perspective: v });
const D3 = [
    {
        name: 'layer-explode',
        description: 'Stacked layers of a picture (its children) separate in depth as you scroll, showing how it is built, then settle back.',
        range: ['cover 10%', 'cover 90%'],
        stagger: 0,
        setup: (el) => all([styled(el, { perspective: '1400px', 'transform-style': 'preserve-3d' }), styled(el, { display: 'grid' }), ...kids(el).map((c) => styled(c, { 'grid-area': '1 / 1' }))]),
        targets: (el, k) => {
            const cs = kids(el);
            const mid = (cs.length - 1) / 2;
            return cs.map((c, i) => ({ el: c, keyframes: [{ transform: 'rotateX(0deg) translateZ(0px)' }, { transform: `rotateX(${n2(28 * k)}deg) rotateZ(${n2(-12 * k)}deg) translateZ(${px((i - mid) * 70 * k)})`, offset: 0.5 }, { transform: 'rotateX(0deg) translateZ(0px)' }] }));
        },
    },
    {
        name: 'cube-roll',
        description: 'Two faces (the first two children) turn like the sides of a cube: the first rolls away up as the second rolls in from below.',
        range: ['contain 20%', 'contain 80%'],
        stagger: 0,
        setup: (el) => all([styled(el, { perspective: '1600px', display: 'grid' }), ...kids(el).slice(0, 2).map((c) => styled(c, { 'grid-area': '1 / 1', 'backface-visibility': 'hidden' }))]),
        targets: (el) => {
            const [a, b] = kids(el);
            if (!a || !b)
                return a ? [{ el: a, keyframes: [{ opacity: 0 }, { opacity: 1 }] }] : [];
            const half = px(a.getBoundingClientRect().height / 2);
            return [
                { el: a, order: 0, keyframes: [{ transform: `translateZ(-${half}) rotateX(0deg) translateZ(${half})` }, { transform: `translateZ(-${half}) rotateX(90deg) translateZ(${half})` }] },
                { el: b, order: 0, keyframes: [{ transform: `translateZ(-${half}) rotateX(-90deg) translateZ(${half})` }, { transform: `translateZ(-${half}) rotateX(0deg) translateZ(${half})` }] },
            ];
        },
    },
    {
        name: 'page-turn',
        description: 'Pages (children) turn over from right to left on their left edge, shading as they turn, like a book read by scrolling.',
        range: ['contain 0%', 'contain 100%'],
        stagger: 0,
        setup: (el) => all([styled(el, { perspective: '2000px', display: 'grid' }), ...kids(el).map((c, i, a) => styled(c, { 'grid-area': '1 / 1', 'transform-origin': '0% 50%', 'backface-visibility': 'hidden', 'z-index': String(a.length - i) }))]),
        targets: (el) => {
            const cs = kids(el);
            const n = Math.max(1, cs.length - 1);
            // every page but the last turns, each in its own slice of the range
            return cs.slice(0, -1).map((c, i) => {
                const a = i / n;
                const b = (i + 1) / n;
                return { el: c, keyframes: [{ transform: 'rotateY(0deg)', filter: 'brightness(1)', offset: 0 }, { transform: 'rotateY(0deg)', filter: 'brightness(1)', offset: a }, { transform: 'rotateY(-90deg)', filter: 'brightness(.7)', offset: (a + b) / 2 }, { transform: 'rotateY(-180deg)', filter: 'brightness(1)', offset: b }, { transform: 'rotateY(-180deg)', filter: 'brightness(1)', offset: 1 }] };
            });
        },
    },
    {
        name: 'pass-tilt',
        description: 'The element turns slowly on its vertical axis the whole time it passes through the screen, like a sign seen from a moving car.',
        range: ['cover 0%', 'cover 100%'],
        setup: (el) => persp('1000px')(el.parentElement ?? el),
        targets: (el, k) => [{ el, keyframes: [{ transform: `rotateY(${n2(18 * k)}deg)` }, { transform: `rotateY(${n2(-18 * k)}deg)` }] }],
    },
    {
        name: 'carousel-ring',
        description: 'Cards stand around a ring and the ring turns with the scroll, bringing each card to the front in turn.',
        range: ['contain 0%', 'contain 100%'],
        setup: (el) => {
            const ring = el.firstElementChild;
            const cards = ring ? kids(ring) : [];
            if (!ring || !cards.length)
                return () => undefined;
            const w = cards[0].getBoundingClientRect().width || 240;
            const r = Math.round(w / 2 / Math.tan(Math.PI / Math.max(3, cards.length)) + 24);
            return all([
                styled(el, { perspective: '1800px' }),
                styled(ring, { 'transform-style': 'preserve-3d', display: 'grid' }),
                ...cards.map((c, i) => styled(c, { 'grid-area': '1 / 1', transform: `rotateY(${n2((360 / cards.length) * i)}deg) translateZ(${r}px)`, 'backface-visibility': 'hidden' })),
            ]);
        },
        targets: (el) => {
            const ring = el.firstElementChild;
            const n = ring ? kids(ring).length : 0;
            if (!ring || !n)
                return [];
            const r = Math.round((kids(ring)[0].getBoundingClientRect().width || 240) / 2 / Math.tan(Math.PI / Math.max(3, n)) + 24);
            return [{ el: ring, keyframes: [{ transform: `translateZ(${-r}px) rotateY(0deg)` }, { transform: `translateZ(${-r}px) rotateY(${n2((-360 * (n - 1)) / n)}deg)` }] }];
        },
    },
    {
        name: 'two-face-flip',
        description: 'A card shows its front, then flips over to its back (the second child) halfway through the scroll.',
        range: ['entry 50%', 'contain 50%'],
        setup: (el) => {
            const [front, back] = kids(el);
            if (!front || !back)
                return () => undefined;
            ready.add(el);
            return all([() => ready.delete(el), styled(el, { 'transform-style': 'preserve-3d', display: 'grid' }), styled(el.parentElement ?? el, { perspective: '1400px' }), styled(front, { 'grid-area': '1 / 1', 'backface-visibility': 'hidden' }), styled(back, { 'grid-area': '1 / 1', 'backface-visibility': 'hidden', transform: 'rotateY(180deg)' })]);
        },
        targets: (el) => {
            const [front, back] = kids(el);
            if (!front || !back)
                return [];
            // with reduced motion there is no flip and no stacking: the back, below the front, fades in
            return ready.has(el) ? [{ el, keyframes: [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }] }] : [{ el: back, keyframes: [{ opacity: 0 }, { opacity: 1 }] }];
        },
    },
];
/* ------------------------------------------------------------------ pictures */
const IMG = [
    {
        name: 'inner-parallax',
        description: 'The picture moves more slowly than its frame, so it seems to slide inside it while the frame scrolls normally.',
        range: ['cover 0%', 'cover 100%'],
        setup: (el) => {
            const pic = el.firstElementChild;
            return all([styled(el, { overflow: 'hidden' }), pic ? styled(pic, { scale: '1.2' }) : () => undefined]);
        },
        targets: (el, k) => {
            const pic = el.firstElementChild;
            return pic ? [{ el: pic, keyframes: [{ transform: `translateY(${n2(-8 * k)}%)` }, { transform: `translateY(${n2(8 * k)}%)` }] }] : [];
        },
    },
    {
        name: 'frame-zoom',
        description: 'The frame opens from a narrow window while the picture inside settles from close up: a reveal with a slow push out.',
        range: ['entry 0%', 'contain 30%'],
        setup: (el) => styled(el, { overflow: 'hidden' }),
        targets: (el, k) => {
            const out = [{ el, keyframes: [{ clipPath: `inset(${n2(18 * k)}% ${n2(30 * k)}%)` }, { clipPath: 'inset(0% 0%)' }] }];
            const pic = el.firstElementChild;
            if (pic)
                out.push({ el: pic, order: 0, keyframes: [{ transform: `scale(${n3(1 + 0.4 * k)})` }, { transform: 'none' }] });
            return out;
        },
    },
    {
        name: 'before-after',
        description: 'Two pictures on top of each other: the second wipes across the first with the scroll, for a before/after comparison.',
        range: ['contain 10%', 'contain 90%'],
        setup: (el) => {
            const cs = kids(el);
            return all([styled(el, { display: 'grid' }), ...cs.slice(0, 2).map((c) => styled(c, { 'grid-area': '1 / 1' }))]);
        },
        targets: (el) => {
            const after = kids(el)[1];
            return after ? [{ el: after, keyframes: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }] }] : [];
        },
    },
    {
        name: 'mosaic-assemble',
        description: 'A picture is cut into tiles (`cols` × `rows`, default 4 × 3) that fly in from scattered spots and assemble the image.',
        range: ['entry 0%', 'contain 30%'],
        stagger: 0.01,
        setup: (el, o) => {
            const img = el.querySelector('img');
            if (!img)
                return () => undefined;
            const cols = Math.max(2, Math.min(12, Math.round(Number(o.cols ?? 4))));
            const rows = Math.max(2, Math.min(12, Math.round(Number(o.rows ?? 3))));
            const grid = document.createElement('div');
            grid.setAttribute('aria-hidden', 'true');
            grid.setAttribute('data-mo-scroll-added', 'mosaic');
            grid.style.cssText = `position:absolute;inset:0;display:grid;grid-template:repeat(${rows},1fr)/repeat(${cols},1fr);pointer-events:none;`;
            const src = img.currentSrc || img.src;
            for (let r = 0; r < rows; r++)
                for (let c = 0; c < cols; c++) {
                    const t = document.createElement('div');
                    t.style.cssText = `background-image:url("${src.replace(/"/g, '%22')}");background-size:${cols * 100}% ${rows * 100}%;background-position:${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%;`;
                    grid.append(t);
                }
            el.append(grid);
            return all([styled(el, { position: getComputedStyle(el).position === 'static' ? 'relative' : getComputedStyle(el).position }), styled(img, { visibility: 'hidden' }), () => grid.remove()]);
        },
        targets: (el, k) => {
            const grid = el.querySelector(':scope > [data-mo-scroll-added="mosaic"]');
            if (!grid)
                return el.querySelector('img') ? [{ el: el.querySelector('img'), keyframes: [{ opacity: 0 }, { opacity: 1 }] }] : [];
            return Array.from(grid.children).map((t, i) => ({
                el: t,
                order: Math.floor(scatter(i, 7) * 10),
                keyframes: [{ opacity: 0, transform: `translate(${n2((scatter(i, 5) - 0.5) * 220 * k)}%, ${n2((scatter(i, 6) - 0.5) * 220 * k)}%) rotate(${n2((scatter(i, 8) - 0.5) * 90 * k)}deg)` }, { opacity: 1, transform: 'none' }],
            }));
        },
    },
];
/* ------------------------------------------------------------------ registry */
/** Every narrative preset definition, in the order the docs list them. */
const NARRATIVE_PRESETS = [...TEXT, ...GRID, ...LAYOUT, ...SVG, ...D3, ...IMG];
/** The presets grouped the way the docs and the demo group them. */
const NARRATIVE_GROUPS = {
    text: TEXT.map((d) => d.name),
    grid: GRID.map((d) => d.name),
    layout: LAYOUT.map((d) => d.name),
    svg: SVG.map((d) => d.name),
    '3d': D3.map((d) => d.name),
    image: IMG.map((d) => d.name),
};
/** Add the narrative presets to the preset registry (once), so `scrollPreset(el, 'word-light')`, the
 *  `data-mo-scroll` attribute and every framework binding know them by name. Returns their names. */
function registerNarrativePresets() {
    for (const d of NARRATIVE_PRESETS)
        if (!components_scrollPresets.SCROLL_PRESETS[d.name])
            components_scrollPresets.registerScrollPreset(d);
    return NARRATIVE_PRESETS.map((d) => d.name);
}

exports.NARRATIVE_GROUPS = NARRATIVE_GROUPS;
exports.NARRATIVE_PRESETS = NARRATIVE_PRESETS;
exports.bucket = bucket;
exports.rankOrder = rankOrder;
exports.registerNarrativePresets = registerNarrativePresets;
exports.scatter = scatter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/components/scroll-narrative.cjs.map