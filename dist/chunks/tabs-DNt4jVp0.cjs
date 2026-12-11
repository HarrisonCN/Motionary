'use strict';

var kit = require('./kit-C_3DI3OU.cjs');

// Ported from Liquid Glass UI (glass-lens.tsx); the effect body is the original's, line for line.
// GlassLens — the sliding glass lens of a segmented control / tab bar. Bring your own
// options (Radix Tabs, a radiogroup, anything) and put the lens first in the container:
//
//   <div role="radiogroup" data-glass-host className="relative isolate …">
//     <GlassLens value={value} />
//     {options.map(o => (
//       <button role="radio" aria-checked={o === value} …>
//         {o === value && <span data-glass-highlight className="absolute inset-0 rounded-full bg-white" />}
//         <span className="relative z-20">{o}</span>
//       </button>
//     ))}
//   </div>
//
// Contract: options carry role="radio" or role="tab"; the selected option contains the
// flat highlight element marked `data-glass-highlight`. Its background colour is the
// lens colour and its corners are the lens's corners: `rounded-full` travels as a pill,
// `rounded-lg` as a rounded rectangle, and the corners grow with the lens as it swells.
// When the selection changes the lens leaves the old highlight, swells into clear glass
// that bends and magnifies the options it passes, then settles into the flat highlight
// again. A label reads in the selected colour wherever the lens covers it and in its own
// colour everywhere else: the colour is cut to the lens's shape, it does not fade. (Under
// clear glass that holds only where the selected colour reads on the track at least as well
// as the label's own; a dark label on a white pill over a dark track keeps its own.) Press and hold opens the glass where the press lands: on the selected option the
// lens opens in place; on another, glass grows out of the press while the highlight fades,
// and settles there when the press is let go (a quick click still travels). Drag it and
// release to select. While the lens is visible the container carries:
//   data-glass-moving     — hide the flat highlight:  [[data-glass-moving]_&]:opacity-0
//   data-glass-traveling  — paint the selected label as unselected, so it reads under clear glass
// Without WebGL2 or with reduced motion the highlight simply jumps. MIT — https://github.com/bilalgursen/liquid-glass
/** One option is designed 80 units tall; the optics are scaled to the slider's 120-unit lens. */
const OPTION_UNITS = 80;
const OPTICS = (OPTION_UNITS * 1.35) / 120;
/** The lens swells while it travels: width +12 %, height +35 %. */
const TRAVEL_W = 0.12;
const TRAVEL_H = 0.35;
/** A press on another option is held this long (ms) before glass appears under it; a quicker click sends the lens travelling. */
const HOLD = 100;
/** The click that chooses comes right after the press is let go: this long (ms) without one, and the glass that appeared goes out. */
const GRACE = 80;
/** The corner radius of `el` in px (`rounded-lg`, `50%`) on a w × h box. */
function cornerOf(el, w, h) {
    const v = getComputedStyle(el).borderTopLeftRadius;
    return v.endsWith('%') ? (Math.min(w, h) * parseFloat(v)) / 100 : parseFloat(v) || 0;
}
const svgCache = new WeakMap();
function drawSvg(ctx, el, color, x, y, w, h, redraw) {
    let byColor = svgCache.get(el);
    if (!byColor)
        svgCache.set(el, (byColor = new Map()));
    let img = byColor.get(color);
    if (!img) {
        const clone = el.cloneNode(true);
        clone.removeAttribute('class');
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        clone.setAttribute('width', String(w));
        clone.setAttribute('height', String(h));
        clone.style.color = color;
        img = new Image();
        img.onload = redraw;
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
        byColor.set(color, img);
    }
    if (img.complete && img.naturalWidth)
        ctx.drawImage(img, x, y, w, h);
}
const visible = (c) => !!c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c);
/**
 * Paints the container into `back` (everything beneath the lens) and the labels into `front` in
 * the selected colour. `through` is the colour a label has beneath the clear lens.
 */
function paintOptions(back, front, root, selectedColor, through, redraw) {
    const o = root.getBoundingClientRect();
    let lang;
    try {
        lang = Intl.getCanonicalLocales(document.documentElement.lang)[0];
    }
    catch {
        // Not a language tag: the default locale's rules apply.
    }
    const walk = (el) => {
        if (el instanceof HTMLCanvasElement || el.hasAttribute('data-glass-highlight'))
            return;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden')
            return;
        const r = el.getBoundingClientRect();
        const x = r.left - o.left;
        const y = r.top - o.top;
        if (el instanceof SVGSVGElement) {
            if (r.width < 1 || r.height < 1)
                return;
            drawSvg(back, el, through(st.color), x, y, r.width, r.height, redraw);
            drawSvg(front, el, selectedColor, x, y, r.width, r.height, redraw);
            return;
        }
        if (st.display !== 'contents' && r.width > 1 && r.height > 1) {
            const radius = Math.min(parseFloat(st.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
            if (visible(st.backgroundColor)) {
                back.beginPath();
                back.roundRect(x, y, r.width, r.height, radius);
                back.fillStyle = st.backgroundColor;
                back.fill();
            }
            const bw = parseFloat(st.borderTopWidth) || 0;
            if (bw > 0 && st.borderTopStyle !== 'none' && visible(st.borderTopColor)) {
                back.beginPath();
                back.roundRect(x + bw / 2, y + bw / 2, r.width - bw, r.height - bw, Math.max(0, radius - bw / 2));
                back.lineWidth = bw;
                back.strokeStyle = st.borderTopColor;
                back.stroke();
            }
        }
        for (const n of el.childNodes) {
            if (n instanceof Element)
                walk(n);
            else if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
                const range = document.createRange();
                range.selectNodeContents(n);
                const m = range.getBoundingClientRect();
                if (m.width < 1)
                    continue;
                // Labels are drawn as the page shows them (`uppercase` tabs).
                const raw = n.textContent.trim();
                const text = st.textTransform === 'uppercase' ? raw.toLocaleUpperCase(lang) : st.textTransform === 'lowercase' ? raw.toLocaleLowerCase(lang) : raw;
                for (const [ctx, color] of [
                    [back, through(st.color)],
                    [front, selectedColor],
                ]) {
                    ctx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
                    ctx.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'alphabetic';
                    const mt = ctx.measureText(text);
                    ctx.fillStyle = color;
                    ctx.fillText(text, m.left - o.left, m.top - o.top + (m.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent);
                }
            }
        }
    };
    walk(root);
}
/** Puts the lens first in `root` (the options' container) and starts it once `root` is in the page. */
function glassLens(root, { orientation, disabled = false } = {}) {
    kit.injectGlassCss();
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0';
    root.prepend(canvas);
    let destroy = () => { };
    let resync = () => { };
    const ctx = canvas.getContext('2d');
    const engine = disabled ? null : kit.getGlassEngine();
    if (ctx && engine) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        let target = null;
        let active = false;
        let vertical = false;
        let pressed = false;
        /** The one pointer a press follows: a second finger on the options changes nothing. */
        let finger = -1;
        /** Whether the selection last changed by a key (an arrow): the lens is there at once then, as a key is pressed often. */
        let byKey = false;
        /** Drag coordinates along the container; after `appear()`, the cross-axis coordinate stays where the press landed. */
        let dragX = null;
        let dragY = null;
        /** Glass that appeared under a press on another option, apart from the selection: nothing is chosen yet. */
        let apart = false;
        /** That glass going out again: the press ended and chose nothing. */
        let leaving = false;
        let holdTimer = 0;
        let graceTimer = 0;
        /** The selected highlight, faded out while the glass is apart from it. */
        let fade = null;
        let color = [0, 0, 0];
        let surface = [1, 1, 1];
        let selectedColor = 'white';
        /** The track the options sit on, as the clear lens shows it. */
        let track = [1, 1, 1];
        const luminance = (c) => {
            const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        /** How well a colour reads on the track: its contrast with it, 1 to 21. */
        const reads = (css) => {
            const c = engine.resolveColor(css);
            const a = luminance([0, 1, 2].map((i) => kit.lerp(track[i], c[i], c[3])));
            const b = luminance(track);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        };
        // Beneath the clear lens a label takes the selected colour too, so the colour changes at the
        // lens's edge. Not where the label would be lost on the track: there it keeps its own.
        const through = (own) => (reads(selectedColor) >= reads(own) ? selectedColor : own);
        const mx = { x: 0, v: 0 };
        const my = { x: 0, v: 0 };
        const mw = { x: 0, v: 0 };
        const mh = { x: 0, v: 0 };
        /** Corner radius (px) of a rounded-rectangle lens; it travels with the size. */
        const mr = { x: 0, v: 0 };
        const press = { x: 0, v: 0 };
        /** The size of glass that appears apart from the selection: it grows out of the press, 0 to 1. */
        const bud = { x: 1, v: 0 };
        const place = (b) => {
            mx.x = b.x;
            my.x = b.y;
            mw.x = b.w;
            mh.x = b.h;
            mr.x = b.r ?? Math.min(b.w, b.h) / 2;
            mx.v = my.v = mw.v = mh.v = mr.v = 0;
        };
        const options = () => [...root.querySelectorAll('[role="radio"], [role="tab"]')].map((el) => {
            const a = root.getBoundingClientRect();
            const b = el.getBoundingClientRect();
            return { el, x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height };
        });
        const isColumn = (list) => list.length >= 2 &&
            Math.min(...list.map((o) => o.x + o.w / 2)) > Math.max(...list.map((o) => o.x - o.w / 2)) &&
            Math.max(...list.map((o) => o.y)) - Math.min(...list.map((o) => o.y)) > 0.5;
        const syncOrientation = () => {
            if (orientation === 'vertical' || orientation === 'horizontal')
                vertical = orientation === 'vertical';
            else {
                const attr = root.getAttribute('aria-orientation') ?? root.getAttribute('data-orientation');
                vertical = attr === 'vertical' || attr === 'horizontal' ? attr === 'vertical' : isColumn(options());
            }
            root.style.touchAction = vertical ? 'pan-x' : 'pan-y';
        };
        const clampGoal = (x, y, all, near, r) => {
            if (vertical) {
                const ys = all.map((o) => o.y);
                return { x: near.x, y: kit.clamp(y, Math.min(...ys), Math.max(...ys)), w: near.w, h: near.h, r };
            }
            const xs = all.map((o) => o.x);
            return { x: kit.clamp(x, Math.min(...xs), Math.max(...xs)), y: near.y, w: near.w, h: near.h, r };
        };
        const nearest = (x, y, list = options()) => {
            const col = vertical && isColumn(list);
            let best = null;
            let d = Infinity;
            for (const o of list) {
                const dd = vertical
                    ? Math.abs(o.y - y) + (col ? 0 : Math.max(0, Math.abs(o.x - x) - o.w / 2) * 4)
                    : Math.abs(o.x - x) + Math.abs(o.y - y) * 4;
                if (dd < d) {
                    d = dd;
                    best = o;
                }
            }
            return best;
        };
        const stop = () => {
            active = false;
            press.x = press.v = 0;
            apart = leaving = false;
            bud.x = 1;
            bud.v = 0;
            fade?.cancel();
            fade = null;
            if (target)
                place(target);
            delete root.dataset.glassMoving;
            delete root.dataset.glassTraveling;
            view.dirty = true;
            setTimeout(() => {
                const el = root.querySelector('[data-glass-highlight]')?.parentElement;
                if (!active && el)
                    selectedColor = getComputedStyle(el).color;
            }, 400);
        };
        let wasTraveling = false;
        const start = () => {
            if (active || !target)
                return;
            place(target);
            active = true;
        };
        const view = {
            canvas,
            ctx,
            dirty: false,
            visible: false,
            step: (dt, still) => {
                if (!active || !target)
                    return false;
                if (still) {
                    stop();
                    return false;
                }
                let goal = target;
                const dragging = dragX !== null || dragY !== null;
                if (dragging) {
                    const all = options();
                    const px = dragX ?? mx.x;
                    const py = dragY ?? my.x;
                    const near = nearest(px, py, all);
                    if (near && all.length)
                        goal = clampGoal(px, py, all, near, target.r);
                }
                else if (apart)
                    goal = { x: mx.x, y: my.x, w: mw.x, h: mh.x, r: target.r }; // Let go, it stays where it appeared.
                const spring = dragging ? kit.SPRINGS.drag : kit.SPRINGS.slide;
                const a = kit.stepSpring(mx, goal.x, spring, dt);
                const b = kit.stepSpring(my, goal.y, spring, dt);
                const c = kit.stepSpring(mw, goal.w, spring, dt);
                const d = kit.stepSpring(mh, goal.h, spring, dt);
                const f = goal.r !== null && kit.stepSpring(mr, goal.r, spring, dt);
                // The lens stays clear until it is within 6 % of an option's size along its axis from its target.
                const traveling = !dragging && Math.hypot(mx.x - goal.x, my.x - goal.y) > (vertical ? target.h : target.w) * 0.06;
                // A lens that arrives by itself is lit softly as it lands (the engine's rule, above GLOW).
                if (wasTraveling && !traveling && !pressed && !apart && !leaving)
                    engine.light(view, { brief: true });
                wasTraveling = traveling;
                // Glass apart from the selection stays clear, on its way out too.
                const open = pressed || traveling || apart;
                if (!open || leaving)
                    delete root.dataset.glassTraveling;
                else if ('glassMoving' in root.dataset)
                    root.dataset.glassTraveling = '';
                const e = kit.stepSpring(press, open ? 1 : 0, kit.SPRINGS.press, dt);
                const g = kit.stepSpring(bud, leaving ? 0 : 1, kit.SPRINGS.press, dt);
                if (leaving && bud.x < 0.02) {
                    stop();
                    return false;
                }
                const moving = a || b || c || d || e || f || g;
                // The lens has landed, and stays for as long as its light does: handed back to the flat
                // highlight sooner, the rest of the light would go out in one frame.
                if (!moving && !pressed && !apart && !engine.lit(view))
                    stop();
                return moving;
            },
            lens: () => {
                if (!active || !target)
                    return null;
                // Glass that appears apart from the selection grows out of the press, whole and already
                // clear: the open lens, scaled about its centre.
                const s = kit.clamp(bud.x, 0, 1.15);
                if (s < 0.02)
                    return null;
                const p = kit.clamp(press.x, -0.12, 1.15);
                const pc = kit.clamp(press.x);
                const frost = 1 - pc;
                const padX = 16;
                // Room for the larger of the lens and its target: it may travel between sizes.
                const tall = Math.max(target.h, mh.x);
                const padTop = Math.round(tall * 0.3 + 6);
                const padBottom = Math.round(tall * 1.1 + 8);
                const box = root.getBoundingClientRect();
                // The optics follow the lens's own height, so they scale as it changes size.
                const unit = (mh.x / OPTION_UNITS) * s;
                const swell = 1 + TRAVEL_H * p;
                const hx = (mw.x / 2) * (1 + TRAVEL_W * p) * s;
                const hy = (mh.x / 2) * swell * s;
                const bevel = kit.lerp(OPTION_UNITS * 0.42, 62 * OPTICS, pc);
                const pill = target.r === null;
                // The highlight's corners, growing with the glass; a pill stays a pill.
                const radius = pill ? 999 : Math.min(mr.x * swell * s, hx, hy);
                return {
                    left: -padX,
                    top: -padTop,
                    width: root.offsetWidth + 2 * padX,
                    height: root.offsetHeight + padTop + padBottom,
                    unit,
                    cx: padX + mx.x,
                    cy: padTop + my.x,
                    hx,
                    hy,
                    radius,
                    bodyX: 0,
                    // Shading deeper than a square corner would meet in diagonal seams: the bevel stays
                    // within the corner, and the bend keeps the depth it has on a pill.
                    bevel: pill ? bevel : Math.min(bevel, (radius / unit) * 1.2),
                    band: pill ? undefined : bevel * 0.35,
                    shadow: 0.12 * kit.lerp(0.55, 1, pc),
                    shadowSoftness: 34 * OPTICS * kit.lerp(0.6, 1, pc),
                    shadowOffset: 22 * OPTICS * kit.lerp(0.5, 1, pc),
                    strength: pc,
                    color,
                    surface,
                    edgeClear: 0,
                    refraction: {
                        paint: (back, front) => {
                            back.translate(padX, padTop);
                            front.translate(padX, padTop);
                            paintOptions(back, front, root, selectedColor, through, () => {
                                view.dirty = true;
                                engine.wake();
                            });
                        },
                        refract: kit.lerp(6, 37, pc) * OPTICS * kit.lerp(0.06, 1, pc),
                        magnify: 0.12 * pc,
                        dispersion: 0.12 * pc,
                        blurCenter: kit.lerp(0.35, 4, frost),
                        blurEdge: kit.lerp(2.2, 4, frost),
                        frost,
                    },
                    cursorLight: true,
                    pointerLight: true,
                    // What the lens's rim mirrors while it travels (clear): the page around the options.
                    reflection: {
                        height: tall,
                        paint: (around, reach) => {
                            kit.drawAround(around, document.body, { left: box.left - padX, top: box.top - padTop, width: root.offsetWidth + 2 * padX, height: root.offsetHeight + padTop + padBottom }, reach, {
                                skip: (el) => el === canvas || el.hasAttribute('data-glass-skip'),
                                onStale: () => {
                                    view.dirty = true;
                                    engine.wake();
                                },
                            });
                        },
                    },
                    screenX: box.left + mx.x,
                    screenY: box.top + my.x,
                };
            },
            // The flat highlight hides only once the lens has drawn its first frame.
            drawn: () => {
                if (!active || 'glassMoving' in root.dataset)
                    return;
                root.dataset.glassMoving = '';
                root.dataset.glassTraveling = '';
            },
            lost: () => {
                clearTimeout(holdTimer);
                clearTimeout(graceTimer);
                pressed = false;
                finger = -1;
                dragX = dragY = null;
                stop();
            },
        };
        const measure = () => {
            const hl = root.querySelector('[data-glass-highlight]');
            const el = hl?.parentElement;
            if (!hl || !el)
                return null;
            const a = root.getBoundingClientRect();
            const b = el.getBoundingClientRect();
            if (b.width < 2 || b.height < 2)
                return null;
            const c = engine.resolveColor(getComputedStyle(hl).backgroundColor);
            color = [c[0], c[1], c[2]];
            const s = engine.resolveColor(kit.surfaceColorOf(root.parentElement));
            surface = [s[0], s[1], s[2]];
            const t = engine.resolveColor(getComputedStyle(root).backgroundColor);
            track = [kit.lerp(s[0], t[0], t[3]), kit.lerp(s[1], t[1], t[3]), kit.lerp(s[2], t[2], t[3])];
            const st = getComputedStyle(el);
            if (!active)
                selectedColor = st.color;
            // The corners the highlight shows: its own, or its option's when the option clips it.
            let r = cornerOf(hl, b.width, b.height);
            if (st.overflowX !== 'visible' || st.overflowY !== 'visible')
                r = Math.max(r, cornerOf(el, b.width, b.height));
            const w = b.width;
            const h = b.height;
            return { x: b.left - a.left + w / 2, y: b.top - a.top + h / 2, w, h, r: r >= Math.min(w, h) / 2 - 0.5 ? null : r };
        };
        const sync = (slide) => {
            const keepColor = selectedColor;
            const old = target;
            const next = measure();
            const same = !!next &&
                !!old &&
                Math.abs(next.x - old.x) < 0.5 &&
                Math.abs(next.y - old.y) < 0.5 &&
                Math.abs(next.w - old.w) < 0.5 &&
                Math.abs(next.h - old.h) < 0.5 &&
                next.r === old.r;
            if (same)
                return;
            // Glass that appeared under the press is the selection's lens from here on: it settles.
            if (apart) {
                apart = leaving = false;
                clearTimeout(graceTimer);
                fade?.cancel();
                fade = null;
            }
            if (!slide || byKey || !next || !old || !view.visible || reduced.matches) {
                target = next;
                if (active && !pressed)
                    stop();
                return;
            }
            selectedColor = keepColor;
            start();
            target = next;
            engine.wake();
        };
        sync(false);
        // Press, drag, release. The pointer is not captured: a tap still clicks the option.
        let downX = 0;
        let downY = 0;
        let moved = false;
        const localX = (e) => e.clientX - root.getBoundingClientRect().left;
        const localY = (e) => e.clientY - root.getBoundingClientRect().top;
        // Glass appears under a press held on another option: it grows out of the press, already
        // clear, while the selected highlight fades. Nothing is chosen until the press is let go.
        const appear = () => {
            holdTimer = 0;
            if (!pressed || active || !target || !view.visible)
                return;
            const all = options();
            if (!all.length)
                return;
            const x = dragX ?? downX;
            const y = dragY ?? downY;
            const near = nearest(x, y, all);
            if (!near)
                return;
            place(clampGoal(x, y, all, near, target.r));
            bud.x = bud.v = 0;
            press.x = 1;
            press.v = 0;
            apart = active = true;
            dragX = x;
            dragY = y;
            // 140 ms: the highlight is gone, and on the way out back, before the glass has grown or gone.
            const hl = root.querySelector('[data-glass-highlight]');
            fade = hl?.animate([{ opacity: getComputedStyle(hl).opacity }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'both' }) ?? null;
            engine.wake();
        };
        // The press chose nothing: the glass goes back into the point it grew from, and the highlight returns.
        const leave = () => {
            graceTimer = 0;
            if (!apart || pressed)
                return;
            leaving = true;
            fade?.reverse();
            engine.wake();
        };
        const onMove = (e) => {
            if (e.pointerId !== finger)
                return;
            const x = localX(e);
            const y = localY(e);
            if (!moved && Math.abs(vertical ? y - downY : x - downX) < 4)
                return;
            moved = true;
            if (vertical)
                dragY = y;
            else
                dragX = x;
            // Dragged before it was held long enough: the glass appears now.
            if (holdTimer) {
                clearTimeout(holdTimer);
                appear();
            }
            engine.wake();
        };
        const onUp = (e) => {
            if (e.pointerId !== finger)
                return;
            finger = -1;
            removeEventListener('pointermove', onMove);
            removeEventListener('pointerup', onUp);
            removeEventListener('pointercancel', onUp);
            clearTimeout(holdTimer);
            holdTimer = 0;
            pressed = false;
            if (moved && (dragX !== null || dragY !== null) && e.type === 'pointerup') {
                const near = nearest(dragX ?? mx.x, dragY ?? my.x);
                if (near && !near.el.querySelector('[data-glass-highlight]')) {
                    near.el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
                    near.el.click();
                }
                else
                    apart = false; // Dragged back over the selected option, the glass settles on it like any dragged lens.
            }
            // Let go where it appeared: the click that follows chooses the option. A press that is
            // cancelled, or one no click follows, chooses nothing.
            if (apart) {
                if (e.type === 'pointercancel')
                    leave();
                else
                    graceTimer = window.setTimeout(leave, GRACE);
            }
            dragX = dragY = null;
            engine.wake();
        };
        const onDown = (e) => {
            byKey = false;
            if (e.button !== 0 || finger !== -1 || reduced.matches || !target || !view.visible)
                return;
            const option = e.target instanceof Element ? e.target.closest('[role="radio"], [role="tab"]') : null;
            if (!option)
                return;
            clearTimeout(holdTimer);
            clearTimeout(graceTimer);
            // A new press ends glass that was on its way out.
            if (leaving)
                stop();
            syncOrientation();
            pressed = true;
            finger = e.pointerId;
            moved = false;
            downX = localX(e);
            downY = localY(e);
            // The glass opens where the press lands. On the selected option the lens opens in place,
            // at once. On another, a quick click sends the lens travelling as ever; held (HOLD) or
            // dragged, the press has glass appear under it.
            const other = !active && !option.querySelector('[data-glass-highlight]') && !option.matches(':disabled, [aria-disabled="true"], [data-disabled]');
            if (other)
                holdTimer = window.setTimeout(appear, HOLD);
            else
                start();
            addEventListener('pointermove', onMove);
            addEventListener('pointerup', onUp);
            addEventListener('pointercancel', onUp);
            engine.wake();
        };
        const onKey = () => {
            byKey = true;
        };
        const onDragStart = (e) => {
            if (finger !== -1)
                e.preventDefault();
        };
        root.addEventListener('pointerdown', onDown);
        root.addEventListener('keydown', onKey, { capture: true });
        root.addEventListener('dragstart', onDragStart);
        const touchAction = root.style.touchAction;
        syncOrientation();
        const mo = new MutationObserver(() => syncOrientation());
        mo.observe(root, { attributes: true, attributeFilter: ['aria-orientation', 'data-orientation'] });
        const io = new IntersectionObserver(([entry]) => {
            view.visible = entry.isIntersecting;
        });
        io.observe(root);
        const ro = new ResizeObserver(() => {
            syncOrientation();
            if (!active)
                sync(false);
        });
        ro.observe(root);
        engine.add(view);
        resync = sync;
        destroy = () => {
            engine.remove(view);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            io.disconnect();
            ro.disconnect();
            mo.disconnect();
            root.removeEventListener('pointerdown', onDown);
            root.removeEventListener('keydown', onKey, { capture: true });
            root.removeEventListener('dragstart', onDragStart);
            removeEventListener('pointermove', onMove);
            removeEventListener('pointerup', onUp);
            removeEventListener('pointercancel', onUp);
            clearTimeout(holdTimer);
            clearTimeout(graceTimer);
            fade?.cancel();
            root.style.touchAction = touchAction;
            delete root.dataset.glassMoving;
            delete root.dataset.glassTraveling;
        };
    }
    return {
        canvas,
        sync: (slide) => resync(slide),
        destroy: () => {
            destroy();
            canvas.remove();
        },
    };
}

// GlassTabs, ported from Liquid Glass UI (glass-tabs.tsx): a segmented control whose selection slides as a liquid glass
// lens (lens.ts). Behaviour is UI SDK's segmented control, as the original uses it: a radiogroup with one tab stop,
// arrow keys that move the selection, and a hidden radio per option so `name` submits with a form. Colours come from
// the classes below: `highlightClassName` recolours the lens. Classes and sizes are the original's. MIT —
// https://github.com/bilalgursen/liquid-glass
const sizes = {
    sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
    md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
    lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
};
// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
    sm: 'rounded-[18px]',
    md: 'rounded-[20px]',
    lg: 'rounded-[24px]',
};
const ITEM = 'relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0';
const SELECTED = 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400';
const UNSELECTED = 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white';
/** Hidden radio of an item: the form submits, resets and validates it (UI SDK's hiddenInputStyle). */
const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none';
function glassTabs(o) {
    const size = o.size ?? 'md';
    const orientation = o.orientation ?? 'horizontal';
    const vertical = orientation === 'vertical';
    const className = o.className ?? '';
    const highlight = o.highlightClassName ?? 'bg-white dark:bg-neutral-700';
    const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full';
    let value = o.value;
    const root = kit.h('div', {
        role: 'radiogroup',
        'aria-label': o.ariaLabel,
        'aria-orientation': orientation,
        'data-orientation': orientation,
        'data-glass-host': '',
        'data-mo-lg': '',
        ...(o.disabled ? { 'aria-disabled': 'true', 'data-disabled': '' } : {}),
    });
    root.setAttribute('class', `${kit.tw(`relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} bg-black/[0.05] p-1 dark:bg-white/[0.08]`)} ${className}`.trim());
    const lens = glassLens(root, { orientation });
    const items = o.options.map((opt) => {
        const el = kit.h('button', { type: 'button', role: 'radio', 'data-value': opt.value, ...(opt.ariaLabel ? { 'aria-label': opt.ariaLabel } : {}), ...(opt.disabled ? { disabled: '' } : {}) });
        if (opt.icon)
            el.append(kit.h('span', { class: 'relative z-20 flex' }, opt.icon));
        if (opt.label !== undefined && opt.label !== null && opt.label !== '')
            el.append(kit.h('span', { class: 'relative z-20' }, opt.label));
        const input = kit.h('input', { type: 'radio', value: opt.value, 'aria-hidden': 'true', tabindex: '-1', ...(o.name ? { name: o.name } : {}), ...(opt.disabled || o.disabled ? { disabled: '' } : {}) });
        input.style.cssText = HIDDEN;
        el.append(input);
        root.append(el);
        return { opt, el, input };
    });
    let hl = null;
    const paint = () => {
        const stop = items.find((i) => i.opt.value === value && !i.opt.disabled) ?? items.find((i) => !i.opt.disabled);
        for (const i of items) {
            const selected = i.opt.value === value;
            i.el.setAttribute('class', kit.tw(`${ITEM} ${sizes[size]} ${selected ? SELECTED : UNSELECTED}`));
            i.el.setAttribute('aria-checked', String(selected));
            i.el.toggleAttribute('data-checked', selected);
            i.el.toggleAttribute('data-unchecked', !selected);
            i.el.toggleAttribute('data-disabled', !!(i.opt.disabled || o.disabled));
            if (o.disabled && !i.opt.disabled)
                i.el.setAttribute('aria-disabled', 'true');
            i.el.tabIndex = o.disabled ? -1 : i === stop ? 0 : -1;
            i.input.checked = selected;
            if (selected) {
                hl?.remove();
                hl = kit.h('span', { 'aria-hidden': 'true', 'data-glass-highlight': '' });
                hl.setAttribute('class', kit.tw(`absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${highlight}`));
                i.el.prepend(hl);
            }
        }
        if (!items.some((i) => i.opt.value === value)) {
            hl?.remove();
            hl = null;
        }
    };
    const select = (next, notify = false) => {
        if (next === value)
            return;
        value = next;
        paint();
        lens.sync(true);
        if (notify && next !== null)
            o.onValueChange?.(next);
    };
    const press = (e) => {
        const item = items.find((i) => i.el === e.target.closest('[role="radio"]'));
        e.preventDefault();
        if (!item || item.opt.disabled || o.disabled)
            return;
        select(item.opt.value, true);
    };
    const keys = (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey)
            return;
        const at = items.findIndex((i) => i.el === e.target);
        if (at < 0)
            return;
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat)
                root.closest('form')?.requestSubmit?.();
            return;
        }
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step || o.disabled)
            return;
        e.preventDefault();
        const dir = step * (!vertical && getComputedStyle(root).direction === 'rtl' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ? -1 : 1);
        for (let n = 1; n <= items.length; n++) {
            const next = items[(at + dir * n + items.length * n) % items.length];
            if (next.opt.disabled)
                continue;
            next.el.focus();
            select(next.opt.value, true);
            break;
        }
    };
    root.addEventListener('click', press);
    root.addEventListener('keydown', keys);
    paint();
    return {
        el: root,
        get value() {
            return value;
        },
        select,
        lens,
        destroy() {
            root.removeEventListener('click', press);
            root.removeEventListener('keydown', keys);
            lens.destroy();
        },
    };
}

exports.glassTabs = glassTabs;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/tabs-DNt4jVp0.cjs.map