'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var glassKit33 = require('./glass-kit-33-C9mm2MTn.cjs');
var kit = require('./kit-DLrdJTF_.cjs');
var button = require('./button-B37vVG94.cjs');
var glassGather = require('./glass-gather-CAFyTagk.cjs');
var headless = require('./headless-DnAUj626.cjs');

// GlassToast — news that arrives on the page. The page leans in towards the place the toast
// is about to stand, the toast comes up out of it, and a ripple runs out as the page lets go
// (glass-gather.ts). Toasts pile up behind the newest one. Press the pile and it opens into a
// list under a header of two glass buttons: one shows less (the list folds back into the pile),
// one clears it. Each toast is swiped away, closed from its corner, or leaves by itself.
//
// Liquid Glass UI's GlassToast (MIT, github.com/bilalgursen/liquid-glass), without React: its
// constants, classes and glass are the original's. What UI SDK did for it (the queue and its
// timers, the top layer, the stack's measures, the swipe, F6 and Escape, the announcements) is
// done here by hand, the way UI SDK does it.
// MIT — https://github.com/bilalgursen/liquid-glass
const closers = new WeakMap();
let ids = 0;
let orders = 0;
const isOptions = (value) => !!value && typeof value === 'object' && !(value instanceof Node) && Object.getPrototypeOf(value) === Object.prototype;
/** A queue of toasts of its own, for a toaster of its own (`toaster` on `glassToaster`). */
function createToaster({ duration: defaultDuration = 5000 } = {}) {
    let toasts = [];
    const listeners = new Set();
    const notify = () => listeners.forEach((listener) => listener());
    const resolve = (input, extra) => ({ ...(isOptions(input) ? input : { title: input }), ...extra });
    const complete = (options, previous) => {
        const type = options.type ?? previous?.type ?? 'default';
        const typeChanged = !!previous && type !== previous.type;
        return {
            ...previous,
            ...options,
            id: options.id ?? previous?.id ?? `toast-${++ids}`,
            type,
            duration: options.duration ?? (typeChanged ? undefined : previous?.duration) ?? (type === 'loading' ? Infinity : defaultDuration),
            priority: options.priority ?? (typeChanged ? undefined : previous?.priority) ?? (type === 'error' ? 'assertive' : 'polite'),
            version: (previous?.version ?? 0) + 1,
            order: previous?.order ?? ++orders,
        };
    };
    const update = (id, options) => {
        const index = toasts.findIndex((t) => t.id === id);
        if (index === -1)
            return false;
        const next = [...toasts];
        next[index] = complete({ ...resolve(options), id }, toasts[index]);
        toasts = next;
        notify();
        return true;
    };
    const add = (options) => {
        const existing = options.id ? toasts.find((t) => t.id === options.id) : undefined;
        if (existing) {
            update(existing.id, options);
            return existing.id;
        }
        const t = complete(options);
        toasts = [t, ...toasts];
        notify();
        return t.id;
    };
    const close = (id, reason, event) => {
        const t = toasts.find((item) => item.id === id);
        if (!t)
            return false;
        const details = { reason, event, canceled: false, cancel: () => (details.canceled = true) };
        t.onDismiss?.(details);
        if (details.canceled)
            return false;
        toasts = toasts.filter((item) => item !== t);
        notify();
        return true;
    };
    const typed = (type) => (message, options) => add({ ...resolve(message, options), type });
    const toaster = ((message, options) => add(resolve(message, options)));
    Object.assign(toaster, {
        success: typed('success'),
        error: typed('error'),
        info: typed('info'),
        warning: typed('warning'),
        loading: typed('loading'),
        promise(promise, messages, options) {
            const id = add({ ...resolve(messages.loading, options), type: 'loading' });
            const settle = (type, message, value) => {
                if (message === undefined)
                    return close(id, 'imperative');
                const result = typeof message === 'function' ? message(value) : message;
                update(id, { ...resolve(result), type });
            };
            const running = typeof promise === 'function' ? promise() : promise;
            running.then((value) => settle('success', messages.success, value), (error) => settle('error', messages.error, error));
            return id;
        },
        update,
        dismiss(id) {
            for (const t of id === undefined ? toasts : toasts.filter((item) => item.id === id))
                close(t.id, 'imperative');
        },
        toasts: () => toasts,
        subscribe(listener) {
            listeners.add(listener);
            return () => void listeners.delete(listener);
        },
    });
    closers.set(toaster, close);
    return toaster;
}
/** The page's own queue. */
const toast = /*#__PURE__*/ createToaster();
// ── The glass (the original's) ──
const TINT = 0.6;
const BLUR = 10.25;
const OPTICS = {
    bendMode: 'radial',
    borderColor: '#000000',
    borderAlpha: 0.08,
    borderWidth: 0.3,
    frostMix: 0.89,
    frostEdge: 1.15,
    saturation: 1.5,
    refraction: 1,
    bendDepth: 0.7,
    bendCurve: 12,
    dispersion: 0,
    magnify: 0,
    light: 0,
    cursorLight: false,
    shadow: 0,
};
const DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 };
const SLACK = { x: 96, y: 240, fixedWidth: true };
/** The gap between the toasts of an open stack (px). */
const GAP = 10;
/** The header of an open list: how tall its row is, and the room it takes with the gap under it (px). */
const ROW = 44;
const HEAD = ROW + 10;
const HAZE = { x: 40, rampX: 143, rampTop: 120, rampBottom: 0, layers: 4, peak: 2 };
/** HAZE's layers for the toasts' blur of `blur` px, cut by `cut` px at the sides: how blurred each is, and its mask. */
function hazeLayers(blur, cut) {
    const n = Math.max(1, Math.round(HAZE.layers));
    // (1² + 2² + … + n²: layer k is k times as blurred as the first.)
    const squares = (n * (n + 1) * (2 * n + 1)) / 6;
    const most = Math.max(0, blur * HAZE.peak);
    return Array.from({ length: n }, (_, i) => {
        // From nothing at the edge to whole a step further in, on each side of an axis.
        const at = (length, step, less = 0) => `${((Math.max(0, length) * step) / n - less).toFixed(1)}px`;
        const across = `linear-gradient(to right, transparent ${at(HAZE.rampX, i, cut.left)}, #000 ${at(HAZE.rampX, i + 1, cut.left)}, #000 calc(100% - ${at(HAZE.rampX, i + 1, cut.right)}), transparent calc(100% - ${at(HAZE.rampX, i, cut.right)}))`;
        const down = `linear-gradient(to bottom, transparent ${at(HAZE.rampTop, i)}, #000 ${at(HAZE.rampTop, i + 1)}, #000 calc(100% - ${at(HAZE.rampBottom, i + 1)}), transparent calc(100% - ${at(HAZE.rampBottom, i)}))`;
        return { blur: `blur(${((most * (i + 1)) / Math.sqrt(squares)).toFixed(2)}px)`, mask: `${across}, ${down}` };
    });
}
const ARRIVE = { wait: 0.5, from: 0.8, mass: 1, stiffness: 256, damping: 19.2, haze: 40 };
const LEAVE = { time: 0.15, blur: 10, scale: 1.03 };
/** How long after a toast is shown the page begins to lean in for it (ms). */
const LEAD = 48;
/** A spring from 0 to 1 as a CSS `linear()` easing and the time it is sampled over (s). */
function springEasing({ mass, stiffness, damping }) {
    const omega = Math.sqrt(Math.max(1, stiffness) / Math.max(0.05, mass));
    const zeta = Math.max(0.05, damping / (2 * Math.sqrt(Math.max(1, stiffness) * Math.max(0.05, mass))));
    const time = Math.min(3, Math.max(0.15, Math.log(500) / (Math.min(zeta, 1) * omega)));
    const at = (t) => {
        if (zeta < 1) {
            const wd = omega * Math.sqrt(1 - zeta * zeta);
            return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
        }
        return 1 - Math.exp(-omega * t) * (1 + omega * t);
    };
    const steps = 24;
    const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : Number(at((time * i) / steps).toFixed(3))));
    return { time, easing: `linear(${points.join(',')})` };
}
const FALLBACK = 'border border-black/8 bg-white/(--glass-toast-tint) text-neutral-900 backdrop-blur-(--glass-toast-blur) backdrop-saturate-150 dark:border-white/8 dark:bg-black/(--glass-toast-tint) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
const PLACE = 'absolute inset-x-0 origin-bottom z-[calc(100-var(--glass-toast-index,var(--toast-index)))] h-[calc(var(--glass-toast-open)*var(--toast-height)+(1-var(--glass-toast-open))*var(--toast-front-height))] data-[front]:h-(--toast-height) [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] [scale:calc(1-(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*0.05)]';
const FROM_TOP = 'top-0 [--y:calc(var(--glass-toast-open)*(var(--glass-toast-offset,var(--toast-offset))+var(--glass-toast-index,var(--toast-index))*var(--glass-toast-gap)+var(--glass-toast-head))+(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*10px)]';
const FROM_BOTTOM = 'bottom-0 [--glass-toast-after:max(0,var(--glass-toast-count,var(--toast-count))-1-var(--glass-toast-index,var(--toast-index)))] [--y:calc(-1*(var(--glass-toast-open)*(var(--glass-toast-stack,var(--toast-stack-height))-var(--glass-toast-offset,var(--toast-offset))-var(--toast-height,0px)+var(--glass-toast-after)*var(--glass-toast-gap))+(1-var(--glass-toast-open))*var(--glass-toast-after)*10px))]';
const MOTION = '[transition:translate_.45s_cubic-bezier(.22,1,.36,1),scale_.45s_cubic-bezier(.22,1,.36,1),height_.45s_cubic-bezier(.22,1,.36,1),opacity_.25s_ease-out] data-[arriving]:[transition:opacity_.2s_ease-out_var(--glass-toast-wait),scale_var(--glass-toast-time,.6s)_var(--glass-toast-spring,linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1))_var(--glass-toast-wait),translate_.45s_cubic-bezier(.22,1,.36,1),height_.45s_cubic-bezier(.22,1,.36,1)] data-[starting-style]:opacity-0 data-[starting-style]:[transition:none] data-[starting-style]:data-[front]:[scale:var(--glass-toast-from,0.8)] data-[ending-style]:opacity-0 motion-safe:data-[ending-style]:[scale:calc((1-(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*0.05)*var(--glass-toast-leave-scale,1.03))] data-[ending-style]:[transition:opacity_var(--glass-toast-leave,.15s)_ease-out,scale_var(--glass-toast-leave,.15s)_ease-out,translate_.3s_cubic-bezier(.32,.72,0,1)] data-[ending-style]:data-[swipe-direction=left]:[translate:-110%_var(--y)] data-[ending-style]:data-[swipe-direction=right]:[translate:110%_var(--y)] data-[ending-style]:data-[swipe-direction=up]:[translate:0_calc(var(--y)-100%)] data-[ending-style]:data-[swipe-direction=down]:[translate:0_calc(var(--y)+100%)] data-[swiping]:[transition:none] motion-reduce:[transition-property:opacity]! motion-reduce:[transition-delay:0s]!';
const BUTTON = 'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale,opacity] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 data-[pending]:opacity-60';
const INNER = 'flex h-full items-center gap-3 overflow-hidden rounded-[inherit] py-3 pr-3 pl-4 transition-opacity duration-200 group-[:not([data-front])]/toast:opacity-(--glass-toast-open) group-[:not([data-front])]/toast:[transition-delay:calc((1-var(--glass-toast-open))*300ms)] motion-safe:group-data-[ending-style]/toast:[filter:blur(var(--glass-toast-leave-blur,10px))] motion-safe:group-data-[ending-style]/toast:[transition:filter_var(--glass-toast-leave,.15s)_linear(0.2,0.55,0.8,0.93,1)]';
const CORNER = 'absolute -top-1.5 -left-1.5 z-[1] grid size-5.5 cursor-pointer place-items-center rounded-full bg-white text-neutral-600 opacity-0 shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.12)] outline-none transition-[opacity,scale] duration-150 group-hover/toast:opacity-100 group-focus-visible/toast:opacity-100 group-has-[:focus-visible]/toast:opacity-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.92] motion-reduce:active:scale-100 group-[:not([data-front])]/toast:[visibility:var(--glass-toast-behind)] group-data-[ending-style]/toast:invisible! group-data-[glass-tone=dark]/toast:bg-neutral-800 group-data-[glass-tone=dark]/toast:text-neutral-300 group-data-[glass-tone=dark]/toast:shadow-[0_0_0_0.5px_rgb(255_255_255/0.2),0_2px_6px_rgb(0_0_0/0.3)] group-data-[glass-tone=dark]/toast:hover:text-white [@media(hover:none)]:opacity-100';
const REGION = 'group/toaster m-0 h-(--toast-front-height) [contain:layout] [-webkit-tap-highlight-color:transparent] [interpolate-size:numeric-only] w-[min(22.5rem,calc(100vw-2rem))] overflow-visible border-0 bg-transparent p-0 text-inherit data-[listed]:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*var(--glass-toast-gap)+var(--glass-toast-head))]';
/** UI SDK's own defaults for the region and its list (a stylesheet it adds once). */
const DEFAULTS = `@layer ui-sdk {
:where([data-slot="toast-region"]) { position: fixed; z-index: 2147483000; display: flex; flex-direction: column; max-width: 100vw }
:where([data-slot="toast-list"]) { margin: 0; padding: 0; list-style: none }
}`;
function addDefaults() {
    if (document.getElementById('mo-lg-toast-defaults'))
        return;
    document.head.append(kit.h('style', { id: 'mo-lg-toast-defaults' }, DEFAULTS));
}
/** The page's live regions (one polite, one assertive), as UI SDK keeps them. */
const live = {};
function announce(text, priority) {
    let el = live[priority];
    if (!el?.isConnected) {
        el = live[priority] = kit.h('div', { 'aria-live': priority, 'aria-atomic': 'true', role: priority === 'assertive' ? 'alert' : 'status', 'data-mo-lg': '', class: 'sr-only' });
        document.body.append(el);
    }
    const target = el;
    target.textContent = '';
    setTimeout(() => (target.textContent = text), 50);
}
// ── Following the glass (the original's useFollow) ──
function follower() {
    const hosts = new Set();
    const placed = new WeakMap();
    const state = { running: false, still: 0, release: null };
    const moved = (host) => {
        if (host)
            hosts.add(host);
        state.still = 0;
        if (state.running)
            return;
        const engine = kit.getGlassEngine();
        if (!engine)
            return;
        state.running = true;
        state.release = engine.drive((dt) => {
            let any = false;
            for (const el of hosts) {
                if (!el.isConnected) {
                    hosts.delete(el);
                    continue;
                }
                const box = el.getBoundingClientRect();
                const at = `${box.left.toFixed(2)}|${box.top.toFixed(2)}|${box.width.toFixed(2)}|${box.height.toFixed(2)}`;
                if (at === placed.get(el))
                    continue;
                placed.set(el, at);
                el.dispatchEvent(new Event('glass-measure'));
                any = true;
            }
            state.still = any ? 0 : state.still + dt;
            state.running = state.still < 0.25;
            return state.running;
        });
    };
    return { moved, stop: () => state.release?.() };
}
const stands = /*#__PURE__*/ new Set();
function oneStand(toaster, place) {
    const stand = { toaster, place };
    stands.add(stand);
    let seen = new Set(toaster.toasts().map((item) => item.id));
    const stop = toaster.subscribe(() => {
        const now = toaster.toasts().map((item) => item.id);
        const arrived = now.some((id) => !seen.has(id));
        seen = new Set(now);
        if (!arrived)
            return;
        for (const other of stands)
            if (other.place !== place && other.toaster !== toaster && other.toaster.toasts().length)
                other.toaster.dismiss();
    });
    return () => {
        stop();
        stands.delete(stand);
    };
}
function timers(expire) {
    const countdowns = new Map();
    const reasons = new Set();
    let shown = [];
    const stop = (c) => {
        if (c.startedAt === undefined)
            return;
        clearTimeout(c.timer);
        c.remaining -= Date.now() - c.startedAt;
        c.startedAt = c.timer = undefined;
    };
    const start = (id, c) => {
        if (c.startedAt !== undefined || !Number.isFinite(c.remaining))
            return;
        c.startedAt = Date.now();
        c.timer = setTimeout(() => {
            c.startedAt = c.timer = undefined;
            c.remaining = 0;
            if (expire(id) === false && countdowns.get(id) === c) {
                c.remaining = c.duration;
                apply();
            }
        }, Math.max(0, c.remaining));
    };
    function apply() {
        const shownIds = new Set(shown.map((t) => t.id));
        for (const [id, c] of countdowns)
            if (!shownIds.has(id))
                stop(c);
        for (const t of shown) {
            let c = countdowns.get(t.id);
            if (!c || c.version !== t.version) {
                if (c)
                    stop(c);
                c = { version: t.version, duration: t.duration, remaining: t.duration };
                countdowns.set(t.id, c);
            }
            if (reasons.size || t.held)
                stop(c);
            else
                start(t.id, c);
        }
    }
    return {
        update(next, queued) {
            shown = next;
            for (const [id, c] of countdowns)
                if (!queued.has(id)) {
                    stop(c);
                    countdowns.delete(id);
                }
            apply();
        },
        pause(reason) {
            if (reasons.has(reason))
                return;
            reasons.add(reason);
            apply();
        },
        resume(reason) {
            if (reasons.delete(reason))
                apply();
        },
        destroy() {
            for (const c of countdowns.values())
                stop(c);
            countdowns.clear();
        },
    };
}
/** The height a toast would have at rest (UI SDK's naturalHeight). */
function naturalHeight(el) {
    const { style } = el;
    const value = style.getPropertyValue('height');
    const priority = style.getPropertyPriority('height');
    style.setProperty('height', 'auto', 'important');
    const css = getComputedStyle(el);
    let height = parseFloat(css.height);
    if (css.boxSizing !== 'border-box')
        for (const side of ['Top', 'Bottom'])
            height += parseFloat(css[`padding${side}`]) + parseFloat(css[`border${side}Width`]);
    style.setProperty('height', value, priority);
    void getComputedStyle(el).height;
    return height;
}
const writeHeight = (el, name, height) => (Number.isNaN(height) ? el.style.removeProperty(name) : el.style.setProperty(name, `${height}px`));
/** Whether a press of the mouse landed on text (it selects, and does not swipe). */
function pressedText(event) {
    const doc = event.target?.ownerDocument;
    if (!doc)
        return false;
    const { clientX: x, clientY: y } = event;
    const d = doc;
    const caret = d.caretPositionFromPoint?.(x, y);
    const node = caret ? caret.offsetNode : doc.caretRangeFromPoint?.(x, y)?.startContainer;
    if (node?.nodeType !== Node.TEXT_NODE)
        return false;
    for (let el = node.parentElement; el; el = el.parentElement) {
        const value = getComputedStyle(el).userSelect;
        if (value === 'none')
            return false;
        if (value && value !== 'auto')
            break;
    }
    const range = doc.createRange();
    range.selectNodeContents(node);
    return Array.from(range.getClientRects()).some((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
}
// ── The parts ──
/** The icon of the toast's type: only the one that matches `data-type` shows. A plain toast has none. */
function typeIcons() {
    const show = 'hidden size-5 shrink-0';
    const stroke = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    return [
        kit.s('svg', { ...stroke, class: `${show} group-data-[type=success]/toast:block` }, kit.s('circle', { cx: '12', cy: '12', r: '9', opacity: '0.35' }), kit.s('path', { 'data-glass-draw': '', d: 'M8 12.5l2.75 2.75L16 9.5' })),
        kit.s('svg', { ...stroke, class: `${show} group-data-[type=info]/toast:block` }, kit.s('circle', { cx: '12', cy: '12', r: '9', opacity: '0.35' }), kit.s('path', { d: 'M12 11v5.5M12 7.75v.01' })),
        kit.s('svg', { ...stroke, class: `${show} group-data-[type=warning]/toast:block` }, kit.s('path', { d: 'M12 4.5l8.5 14.5h-17z', opacity: '0.35' }), kit.s('path', { d: 'M12 10.5v3.75M12 16.9v.01' })),
        kit.s('svg', { ...stroke, class: `${show} group-data-[type=error]/toast:block` }, kit.s('circle', { cx: '12', cy: '12', r: '9', opacity: '0.35' }), kit.s('path', { d: 'M9 9l6 6M15 9l-6 6' })),
        kit.s('svg', { ...stroke, 'data-glass-spin': '', class: `${show} group-data-[type=loading]/toast:block` }, kit.s('circle', { cx: '12', cy: '12', r: '9', opacity: '0.2' }), kit.s('path', { d: 'M21 12a9 9 0 0 0-9-9' })),
    ];
}
/**
 * The stack of toasts. Place it once; the toaster's `toast()` then shows a toast from anywhere.
 * It stands in the top layer, 16 px from the edges of the screen: at the end of the top edge,
 * or on the side and the end you give it.
 */
function glassToaster(o = {}) {
    addDefaults();
    const toaster = o.toaster ?? toast;
    const side = o.side ?? 'top';
    const align = o.align ?? 'end';
    const maxVisible = o.maxVisible ?? 3;
    const expanded = !!o.expanded;
    const shortcut = o.shortcut === undefined ? 'F6' : o.shortcut;
    const gather = o.gather ?? true;
    const tint = o.tint ?? TINT;
    const blur = o.blur ?? BLUR;
    const optics = o.optics;
    const glassOptics = {
        ...OPTICS,
        ...optics,
        dark: { ...DARK, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark },
    };
    const rid = headless.uid('glass-toaster');
    const { moved, stop: stopFollow } = follower();
    const cleanups = [stopFollow, oneStand(toaster, `${side} ${align}`)];
    const close = (id, reason, event) => closers.get(toaster)?.(id, reason, event) ?? false;
    // The region and its list.
    const list = kit.h('ol', { 'data-slot': 'toast-list' });
    const region = kit.h('section', { 'data-slot': 'toast-region', 'data-glass-skip': '', 'data-mo-lg': '', 'data-side': side, 'data-align': align, class: REGION }, list);
    if (o.className)
        region.className += ` ${o.className}`;
    const edge = `${Math.max(0, o.offset ?? 16)}px`;
    region.style.inset = 'auto';
    region.style.setProperty(side, side === 'top' ? `calc(env(safe-area-inset-top, 0px) + ${edge})` : `calc(var(--keyboard-inset, 0px) + env(safe-area-inset-bottom, 0px) + ${edge})`);
    if (align === 'center') {
        region.style.left = '50%';
        region.style.translate = '-50% 0';
    }
    else
        region.style.setProperty(align === 'start' ? 'inset-inline-start' : 'inset-inline-end', `calc(env(safe-area-inset-${align === 'start' ? 'left' : 'right'}, 0px) + ${edge})`);
    region.style.setProperty('--glass-toast-gap', `${GAP}px`);
    region.style.setProperty('--glass-toast-tint', `${Math.min(1, Math.max(0, tint)) * 100}%`);
    region.style.setProperty('--glass-toast-blur', `${Math.max(0, blur)}px`);
    // ── State ──
    let items = [];
    const shown = new Map();
    const heights = new Map();
    const held = new Set();
    const announced = new Map();
    const toAnnounce = new Set();
    let announceTimer;
    let waitingSince;
    let hovered = false;
    let focused = false;
    let returnTarget = null;
    let enteredByShortcut = false;
    let listed = false;
    let kept = false;
    let keptTimer;
    const heldMeasure = { stack: 0, count: 1 };
    const t = timers((id) => close(id, 'timeout'));
    const hasToasts = () => items.some((item) => !item.leaving);
    const updateTimers = () => t.update(items.filter((item) => !item.leaving).map(({ toast: x }) => ({ id: x.id, version: x.version, duration: x.duration, held: held.has(x.id) })), new Set(toaster.toasts().map((x) => x.id)));
    // ── Layout (UI SDK's stack measures) ──
    function layout() {
        let offset = 0;
        let total = 0;
        const places = new Map();
        for (const item of items) {
            if (item.leaving)
                continue;
            places.set(item.toast.id, { index: item.index, offset });
            const height = heights.get(item.toast.id) ?? 0;
            offset += height;
            total += height;
        }
        const front = items.find((item) => !item.leaving);
        const frontHeight = front ? heights.get(front.toast.id) : 0;
        if (frontHeight !== undefined)
            writeHeight(region, '--toast-front-height', frontHeight);
        writeHeight(region, '--toast-stack-height', total);
        region.style.setProperty('--toast-count', String(places.size));
        for (const [id, place] of places) {
            const el = shown.get(id)?.el;
            if (!el)
                continue;
            el.style.setProperty('--toast-index', String(place.index));
            writeHeight(el, '--toast-offset', place.offset);
            const height = heights.get(id);
            if (height !== undefined)
                writeHeight(el, '--toast-height', height);
        }
    }
    // ── The pile, the list and the header (the original's GlassToaster) ──
    let head = null;
    function paintStack() {
        const count = list.children.length;
        const staying = list.querySelectorAll(':scope > :not([data-ending-style])').length;
        const stack = parseFloat(region.style.getPropertyValue('--toast-stack-height'));
        if (staying > 1 && stack > 0 && Number(region.style.getPropertyValue('--toast-count')) === staying)
            Object.assign(heldMeasure, { stack, count: staying });
        // A list of one is a toast: it closes by itself, once the others have gone.
        if (count < 2)
            listed = false;
        // The header goes with the toasts it is about, and is kept for as long as it takes to fade.
        if (count > 1) {
            clearTimeout(keptTimer);
            kept = true;
        }
        else if (kept && keptTimer === undefined)
            keptTimer = setTimeout(() => {
                keptTimer = undefined;
                kept = false;
                paintStack();
            }, 320);
        const open = expanded || (listed && count > 1);
        region.toggleAttribute('data-listed', open);
        region.toggleAttribute('data-expanded', open || hovered || focused);
        region.style.setProperty('--glass-toast-open', open ? '1' : '0');
        const headShown = open && count > 1;
        region.style.setProperty('--glass-toast-head', headShown ? `${HEAD}px` : '0px');
        region.style.setProperty('--glass-toast-behind', open ? 'visible' : 'hidden');
        for (const { el } of shown.values())
            el.toggleAttribute('data-expanded', open || hovered || focused);
        const headed = headShown && staying > 1;
        const lift = side === 'bottom'
            ? headed
                ? `calc(-1 * (var(--toast-stack-height, 0px) + (var(--toast-count, 1) - 1) * ${GAP}px + ${HEAD - ROW}px))`
                : `${-(heldMeasure.stack + (heldMeasure.count - 1) * GAP + HEAD - ROW)}px`
            : undefined;
        if (count > 1 || kept) {
            head ?? (head = toastHead({
                side,
                title: o.title,
                less: expanded ? undefined : (o.labels?.less ?? 'Show less'),
                clear: o.labels?.clear ?? 'Clear',
                blur,
                moved,
                onLess: () => {
                    listed = false;
                    paintStack();
                },
                onClear: () => toaster.dismiss(),
            }));
            if (!head.el.isConnected)
                region.append(head.el);
            head.paint(headed, lift);
        }
        else if (head) {
            head.destroy();
            head = null;
        }
    }
    // ── Presence ──
    function finish(id) {
        const s = shown.get(id);
        if (s) {
            s.cleanup();
            s.el.remove();
            shown.delete(id);
        }
        items = items.filter((item) => !(item.leaving && item.toast.id === id));
        heights.delete(id);
        held.delete(id);
        paintStack();
    }
    function moveFocusFrom(closing) {
        const open = items.filter((item) => !item.leaving || shown.get(item.toast.id)?.el === closing).map((item) => shown.get(item.toast.id)?.el).filter((el) => !!el);
        const index = open.indexOf(closing);
        const rest = open.filter((el) => el !== closing);
        const next = rest.length ? rest[Math.min(Math.max(index, 0), rest.length - 1)] : returnTarget?.isConnected ? returnTarget : undefined;
        next?.focus({ preventScroll: true });
    }
    function refresh() {
        const previous = items;
        const queued = toaster.toasts();
        const visible = queued.slice(0, Math.max(0, maxVisible));
        const ids = new Set(visible.map((x) => x.id));
        const leaving = previous.filter((item) => !ids.has(item.toast.id)).map((item) => (item.leaving ? item : { ...item, leaving: true }));
        items = [...visible.map((x, index) => ({ toast: x, index, leaving: false })), ...leaving].sort((a, b) => b.toast.order - a.toast.order);
        updateTimers();
        for (const x of visible) {
            if (announced.get(x.id) === x.version)
                continue;
            announced.set(x.id, x.version);
            toAnnounce.add(x.id);
        }
        const all = new Set(queued.map((x) => x.id));
        for (const id of announced.keys())
            if (!all.has(id))
                announced.delete(id);
        if (toAnnounce.size)
            scheduleAnnouncement();
        render();
    }
    function render() {
        // Each toast: made as it arrives, made again when it is updated, sent off as it leaves.
        let at = list.firstElementChild;
        for (const item of items) {
            const id = item.toast.id;
            let s = shown.get(id);
            if (s && !item.leaving && s.version !== item.toast.version) {
                s.cleanup();
                const next = makeToast(item.toast, true);
                // (The new node takes the old one's place, and so its place in the walk.)
                if (at === s.el)
                    at = next.el;
                s.el.replaceWith(next.el);
                s = { ...next, version: item.toast.version };
                shown.set(id, s);
            }
            if (!s) {
                if (item.leaving)
                    continue;
                s = { ...makeToast(item.toast, false), version: item.toast.version };
                shown.set(id, s);
            }
            const el = s.el;
            // (In the queue's order: newest first. A node moves only when it has to.)
            if (el !== at)
                list.insertBefore(el, at);
            at = el.nextElementSibling;
            el.setAttribute('data-type', item.toast.type);
            // (A closing toast keeps its place at the front, so it leaves from where it was.)
            el.toggleAttribute('data-front', item.index === 0);
            if (!item.leaving) {
                s.exit?.();
                s.exit = undefined;
                continue;
            }
            if (s.exit)
                continue;
            if (el.contains(document.activeElement))
                moveFocusFrom(el);
            s.exit = headless.animateOut(el, () => finish(id));
        }
        layout();
        paintStack();
    }
    // ── Announcements ──
    function scheduleAnnouncement() {
        const now = Date.now();
        waitingSince ?? (waitingSince = now);
        clearTimeout(announceTimer);
        announceTimer = setTimeout(flushAnnouncements, Math.max(0, Math.min(100, waitingSince + 400 - now)));
    }
    function flushAnnouncements() {
        announceTimer = waitingSince = undefined;
        const texts = { polite: [], assertive: [] };
        for (const item of items) {
            if (item.leaving || !toAnnounce.has(item.toast.id))
                continue;
            const el = shown.get(item.toast.id)?.el;
            const parts = el ? [...el.querySelectorAll('[data-slot=toast-title],[data-slot=toast-description]')].filter((p) => !p.hidden) : [];
            const text = parts.length
                ? parts
                    .map((p) => p.textContent.trim())
                    .filter(Boolean)
                    .join('. ')
                : [item.toast.title, item.toast.description].filter((x) => typeof x === 'string').join('. ');
            if (text)
                texts[item.toast.priority].push(text);
        }
        toAnnounce.clear();
        for (const priority of ['assertive', 'polite'])
            if (texts[priority].length)
                announce(texts[priority].join('. '), priority);
    }
    // ── Buttons (a Promise keeps them pending, and the toast held) ──
    function press(button, id, handler, dismiss, reason, event) {
        if (button.hasAttribute('data-pending'))
            return event.preventDefault();
        const pending = (on) => {
            button.toggleAttribute('data-pending', on);
            if (on) {
                button.setAttribute('aria-busy', 'true');
                button.setAttribute('aria-disabled', 'true');
                held.add(id);
            }
            else {
                button.removeAttribute('aria-busy');
                button.removeAttribute('aria-disabled');
                held.delete(id);
            }
            updateTimers();
        };
        let result;
        try {
            result = handler?.(event);
        }
        catch {
            return;
        }
        if (result && typeof result.then === 'function') {
            pending(true);
            result.then(() => {
                pending(false);
                if (dismiss)
                    close(id, reason, event);
            }, () => pending(false));
        }
        else if (dismiss)
            close(id, reason, event);
    }
    // ── One toast (the original's GlassToast) ──
    function makeToast(x, again) {
        const id = x.id;
        const key = id.replace(/[^\w-]/g, '');
        const li = kit.h('li', { 'data-slot': 'toast', tabindex: '0', 'data-glass-host': '', 'data-glass-toast': '', 'data-type': x.type });
        if (!again)
            li.setAttribute('data-arriving', '');
        if (x.dismissible !== false)
            li.style.touchAction = 'none';
        const parts = {
            title: (className = '') => (x.title == null ? null : kit.h('div', { 'data-slot': 'toast-title', id: `${rid}-${key}-title`, class: `leading-snug font-semibold ${className}` }, x.title)),
            description: (className = '') => (x.description == null ? null : kit.h('div', { 'data-slot': 'toast-description', id: `${rid}-${key}-description`, class: `leading-snug opacity-70 ${className}` }, x.description)),
            action: (className = '') => {
                const a = x.action;
                if (!a)
                    return null;
                const el = a.href ? kit.h('a', { href: a.href }) : kit.h('button', { type: 'button' });
                el.setAttribute('data-glass-pick', '');
                el.setAttribute('data-slot', 'toast-action');
                el.className = kit.tw(`${BUTTON} bg-current/10 hover:bg-current/15 ${className}`);
                el.append(a.label);
                el.addEventListener('click', (event) => press(el, id, a.onAction, a.dismiss ?? true, 'action', event));
                return el;
            },
            close: (label, action, className = '') => {
                const el = kit.h('button', { type: 'button', 'data-glass-pick': '', 'data-slot': 'toast-close', class: `${BUTTON} -mx-1.5 px-2.5 opacity-70 hover:opacity-100 ${className}` }, label);
                el.addEventListener('click', (event) => press(el, id, action, true, 'close-press', event));
                return el;
            },
        };
        let icon;
        let children;
        let own = '';
        if (o.render) {
            const r = o.render(x, parts);
            icon = r.icon;
            children = r.children;
            own = r.className ?? '';
        }
        else {
            const column = kit.h('div', { class: 'flex min-w-0 flex-1 flex-col gap-0.5 py-0.5' }, parts.title(), parts.description());
            children = [column, ...(x.cancel ? [parts.close(x.cancel.label, x.cancel.onCancel)] : []), ...[parts.action()].filter((n) => !!n)];
        }
        const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-[22px]';
        li.className = kit.tw(`group/toast ${side === 'top' ? FROM_TOP : FROM_BOTTOM} ${PLACE} ${MOTION} ${corners} ${FALLBACK} text-sm outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]`) + (own ? ` ${own}` : '');
        const inner = kit.h('div', { class: INNER }, ...(icon === undefined ? typeIcons() : icon ? [icon] : []), ...children);
        const corner = kit.h('button', { type: 'button', 'aria-label': 'Close', 'data-slot': 'toast-close', class: CORNER }, kit.s('svg', { 'aria-hidden': 'true', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.75', 'stroke-linecap': 'round', class: 'pointer-events-none size-2.5' }, kit.s('path', { d: 'M6 6l12 12M18 6L6 18' })));
        corner.addEventListener('click', (event) => press(corner, id, undefined, true, 'close-press', event));
        li.append(kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_10px_30px_rgb(0_0_0/0.1)]', style: { zIndex: -2 } }), inner, corner);
        const titled = inner.querySelector('[data-slot=toast-title]');
        const described = inner.querySelector('[data-slot=toast-description]');
        if (titled)
            li.setAttribute('aria-labelledby', titled.id);
        if (described)
            li.setAttribute('aria-describedby', described.id);
        // The glass layer is the host's first child.
        const layer = kit.glassLayer(li, { material: 'clear', tint, blur, swell: false, slack: SLACK, optics: glassOptics });
        const offs = [() => layer?.destroy()];
        const on = (el, type, fn) => {
            el.addEventListener(type, fn);
            offs.push(() => el.removeEventListener(type, fn));
        };
        // Escape closes the toast that has focus.
        on(li, 'keydown', (event) => {
            if (event.key !== 'Escape' || x.dismissible === false)
                return;
            event.preventDefault();
            close(id, 'escape-key', event);
        });
        // Its height, measured as UI SDK does (at rest, `auto`), whenever what it holds changes.
        let box = '';
        let waiting = false;
        const measure = () => {
            const current = items.find((item) => item.toast.id === id);
            if (waiting || !current || current.leaving || !li.isConnected)
                return;
            const resizing = li.getAnimations().filter((a) => a.transitionProperty === 'height');
            if (resizing.length) {
                waiting = true;
                void Promise.allSettled(resizing.map((a) => a.finished)).then(() => {
                    waiting = false;
                    measure();
                });
                return;
            }
            const height = naturalHeight(li);
            if (heights.get(id) === height)
                return;
            heights.set(id, height);
            layout();
            paintStack();
        };
        const resizes = new ResizeObserver((entries) => {
            let changed = false;
            for (const entry of entries) {
                if (entry.target !== li)
                    changed = true;
                else {
                    const border = entry.borderBoxSize?.[0];
                    const next = `${border?.inlineSize} ${(border?.blockSize ?? 0) - (entry.contentBoxSize?.[0]?.blockSize ?? 0)}`;
                    if (next !== box)
                        changed = true;
                    box = next;
                }
            }
            if (changed)
                measure();
        });
        resizes.observe(li);
        for (const child of li.children)
            resizes.observe(child, { box: 'border-box' });
        offs.push(() => resizes.disconnect());
        const enter = again ? null : headless.animateIn(li);
        if (enter)
            offs.push(enter);
        base.raf(measure);
        // The swipe, as UI SDK has it.
        on(li, 'pointerdown', (down) => swipe(li, id, x, down));
        // ── The original's effect, once, as the toast arrives ──
        if (!again) {
            base.raf(() => {
                if (!li.isConnected)
                    return;
                moved(li);
                const follow = () => moved(li);
                on(li, 'transitionrun', follow);
                on(li, 'pointerdown', follow);
                on(li, 'pointermove', (event) => event.buttons && moved(li));
                // A toast on its way out stays where it was (see the original).
                let stood = { index: '', offset: '', count: '', stack: '' };
                let frame = 0;
                const remember = () => {
                    frame = 0;
                    if (li.hasAttribute('data-ending-style'))
                        return;
                    stood = { index: li.style.getPropertyValue('--toast-index'), offset: li.style.getPropertyValue('--toast-offset'), count: region.style.getPropertyValue('--toast-count'), stack: region.style.getPropertyValue('--toast-stack-height') };
                };
                const watch = new MutationObserver(() => {
                    if (!li.hasAttribute('data-ending-style'))
                        return void (frame || (frame = base.raf(remember)));
                    if (!stood.index || li.style.getPropertyValue('--glass-toast-index'))
                        return;
                    li.style.setProperty('--glass-toast-index', stood.index);
                    li.style.setProperty('--glass-toast-offset', stood.offset || '0px');
                    if (stood.count)
                        li.style.setProperty('--glass-toast-count', stood.count);
                    if (stood.stack)
                        li.style.setProperty('--glass-toast-stack', stood.stack);
                });
                watch.observe(li, { attributes: true, attributeFilter: ['style', 'data-ending-style'] });
                watch.observe(region, { attributes: true, attributeFilter: ['style'] });
                remember();
                const met = gather && li.hasAttribute('data-front') && !li.hasAttribute('data-ending-style') && glassGather.canGather();
                const begin = setTimeout(() => {
                    if (!met || !li.isConnected || li.hasAttribute('data-ending-style'))
                        return;
                    const box = region.getBoundingClientRect();
                    const height = li.offsetHeight;
                    const behind = Math.max(0, (Number(region.style.getPropertyValue('--toast-count')) || 1) - 1);
                    const y = side === 'top' ? box.top + height / 2 : region.hasAttribute('data-listed') ? box.top + HEAD + height / 2 : box.bottom - behind * 10 - height / 2;
                    glassGather.gatherPage({ x: box.left + box.width / 2, y }, { skip: (el) => el === region, haze: ARRIVE.haze });
                }, LEAD);
                const wait = met ? LEAD + Math.round(glassGather.GATHER.in * ARRIVE.wait) : 0;
                const spring = springEasing(ARRIVE);
                li.style.setProperty('--glass-toast-wait', `${wait}ms`);
                li.style.setProperty('--glass-toast-from', String(ARRIVE.from));
                li.style.setProperty('--glass-toast-time', `${spring.time.toFixed(3)}s`);
                li.style.setProperty('--glass-toast-spring', spring.easing);
                li.style.setProperty('--glass-toast-leave', `${LEAVE.time}s`);
                li.style.setProperty('--glass-toast-leave-blur', `${LEAVE.blur}px`);
                li.style.setProperty('--glass-toast-leave-scale', String(LEAVE.scale));
                const timer = setTimeout(() => li.removeAttribute('data-arriving'), wait + spring.time * 1000 + 50);
                offs.push(() => {
                    clearTimeout(timer);
                    clearTimeout(begin);
                    base.caf(frame);
                    watch.disconnect();
                });
            });
        }
        return { el: li, cleanup: () => offs.splice(0).forEach((off) => off()) };
    }
    // ── The swipe (UI SDK's) ──
    const SLOP = 8;
    const along = (d, x, y) => (d === 'up' ? -y : d === 'down' ? y : d === 'left' ? -x : x);
    const resist = (distance) => Math.sign(distance) * 4 * Math.log1p(Math.abs(distance) / 4);
    function swipe(li, id, x, down) {
        if (!down.isPrimary || down.button !== 0 || x.dismissible === false)
            return;
        if (down.target?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])"))
            return;
        const rtl = getComputedStyle(li).direction === 'rtl';
        const directions = [side === 'top' ? 'up' : 'down'];
        if (align === 'end')
            directions.push(rtl ? 'left' : 'right');
        if (align === 'start')
            directions.push(rtl ? 'right' : 'left');
        if (down.pointerType === 'mouse' && pressedText(down))
            return;
        const start = { x: down.clientX, y: down.clientY };
        const samples = [{ x: start.x, y: start.y, time: down.timeStamp }];
        let axis = null;
        const free = (value, negative, positive) => ((value < 0 && directions.includes(negative)) || (value > 0 && directions.includes(positive)) ? value : resist(value));
        const move = (event) => {
            if (event.pointerId !== down.pointerId)
                return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (!axis) {
                if (Math.hypot(dx, dy) < SLOP)
                    return;
                const picked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
                const allowed = picked === 'x' ? directions.some((d) => d === 'left' || d === 'right') : directions.some((d) => d === 'up' || d === 'down');
                if (!allowed)
                    return end();
                axis = picked;
                try {
                    li.setPointerCapture(down.pointerId);
                }
                catch { }
                document.getSelection()?.removeAllRanges();
                li.setAttribute('data-swiping', '');
                t.pause('swipe');
            }
            samples.push({ x: event.clientX, y: event.clientY, time: event.timeStamp });
            if (samples.length > 2)
                samples.shift();
            const offset = axis === 'x' ? { x: free(dx, 'left', 'right'), y: 0 } : { x: 0, y: free(dy, 'up', 'down') };
            li.style.setProperty('--toast-swipe-x', `${offset.x}px`);
            li.style.setProperty('--toast-swipe-y', `${offset.y}px`);
        };
        const up = (event) => {
            if (event.pointerId !== down.pointerId)
                return;
            const swiped = axis;
            end();
            if (!swiped)
                return;
            // (The press that ends a swipe is no click.)
            const swallow = (click) => {
                click.stopPropagation();
                click.preventDefault();
            };
            window.addEventListener('click', swallow, { capture: true, once: true });
            setTimeout(() => window.removeEventListener('click', swallow, { capture: true }));
            li.removeAttribute('data-swiping');
            t.resume('swipe');
            const [from, to] = samples;
            const elapsed = to ? Math.max(1, to.time - from.time) : Infinity;
            const dx = swiped === 'x' ? event.clientX - start.x : 0;
            const dy = swiped === 'y' ? event.clientY - start.y : 0;
            const vx = to ? (to.x - from.x) / elapsed : 0;
            const vy = to ? (to.y - from.y) / elapsed : 0;
            let direction = null;
            if (event.type !== 'pointercancel')
                for (const d of directions) {
                    const distance = along(d, dx, dy);
                    const speed = along(d, swiped === 'x' ? vx : 0, swiped === 'y' ? vy : 0);
                    if (distance >= 40 || (distance > SLOP && speed >= 0.3)) {
                        direction = d;
                        break;
                    }
                }
            if (direction && close(id, 'swipe', event)) {
                li.setAttribute('data-swipe-direction', direction);
                return;
            }
            li.style.removeProperty('--toast-swipe-x');
            li.style.removeProperty('--toast-swipe-y');
        };
        const end = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
    }
    // ── The region: the top layer, attention, F6, Tab ──
    const focusNewest = () => {
        const active = document.activeElement;
        if (active && region.contains(active)) {
            enteredByShortcut = false;
            if (returnTarget?.isConnected)
                returnTarget.focus({ preventScroll: true });
            return true;
        }
        const first = items.find((item) => !item.leaving);
        const el = first && shown.get(first.toast.id)?.el;
        if (!el)
            return false;
        returnTarget = active;
        enteredByShortcut = true;
        el.focus({ preventScroll: true });
        return true;
    };
    const listen = (target, type, fn, options) => {
        target.addEventListener(type, fn, options);
        cleanups.push(() => target.removeEventListener(type, fn, options));
    };
    listen(region, 'pointerenter', (event) => {
        if (event.pointerType === 'touch')
            return;
        hovered = true;
        t.pause('item-hover');
        paintStack();
    });
    listen(region, 'pointerleave', (event) => {
        if (event.pointerType === 'touch')
            return;
        hovered = false;
        t.resume('item-hover');
        paintStack();
    });
    const setFocused = (on, from) => {
        if (on && !focused && from)
            returnTarget = from;
        if (!on)
            enteredByShortcut = false;
        focused = on;
        if (on)
            t.pause('focus-in');
        else
            t.resume('focus-in');
        paintStack();
    };
    listen(region, 'focusin', (event) => {
        const from = event.relatedTarget;
        setFocused(true, from && !region.contains(from) ? from : undefined);
        // The keyboard's focus coming in opens the pile.
        if (!(expanded || listed) && list.children.length > 1 && event.target.matches(':focus-visible')) {
            listed = true;
            paintStack();
        }
    });
    listen(region, 'focusout', (event) => {
        const to = event.relatedTarget;
        if (to)
            return void (!region.contains(to) && setFocused(false));
        queueMicrotask(() => (!document.hasFocus() || !region.contains(document.activeElement)) && setFocused(false));
    });
    listen(window, 'blur', () => setTimeout(() => document.activeElement?.tagName !== 'IFRAME' && t.pause('window-blur')));
    listen(window, 'focus', () => t.resume('window-blur'));
    const visibility = () => (document.visibilityState === 'hidden' ? t.pause('page-hide') : t.resume('page-hide'));
    listen(document, 'visibilitychange', visibility);
    visibility();
    if (shortcut)
        listen(document, 'keydown', (event) => {
            if (event.defaultPrevented || event.key.toLowerCase() !== shortcut.toLowerCase() || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
                return;
            if (!/^F\d+$/i.test(shortcut) && event.target?.closest('input, textarea, select, [contenteditable]'))
                return;
            if (!hasToasts())
                return;
            if (focusNewest())
                event.preventDefault();
        });
    listen(region, 'keydown', (event) => {
        if (event.key !== 'Tab' || !enteredByShortcut)
            return;
        const stops = [...region.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((el) => !el.closest('[inert]'));
        const edgeStop = event.shiftKey ? stops[0] : stops[stops.length - 1];
        if (event.target !== edgeStop || !returnTarget?.isConnected)
            return;
        event.preventDefault();
        enteredByShortcut = false;
        returnTarget.focus({ preventScroll: true });
    });
    // A press on the pile opens it: on a toast, not on one of its buttons, and not at the end of a swipe.
    let downAt = { x: 0, y: 0 };
    listen(region, 'pointerdown', (event) => (downAt = { x: event.clientX, y: event.clientY }));
    listen(region, 'click', (event) => {
        if (expanded || listed || list.children.length < 2)
            return;
        if (event.target.closest('button, a, input, textarea, select'))
            return;
        if (Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) > 6)
            return;
        listed = true;
        paintStack();
    });
    const label = o.label;
    const paintLandmark = () => {
        const any = hasToasts();
        region.toggleAttribute('role', false);
        if (any) {
            region.setAttribute('role', 'region');
            region.setAttribute('aria-label', label ?? 'Notifications');
            if (shortcut)
                region.setAttribute('aria-keyshortcuts', shortcut);
        }
        else {
            region.removeAttribute('aria-label');
            region.removeAttribute('aria-keyshortcuts');
        }
    };
    (o.container ?? document.body).append(region);
    if (typeof region.showPopover === 'function') {
        region.setAttribute('popover', 'manual');
        try {
            region.showPopover();
        }
        catch { }
    }
    cleanups.push(toaster.subscribe(() => {
        refresh();
        paintLandmark();
    }));
    refresh();
    paintLandmark();
    return {
        el: region,
        toaster,
        focus: focusNewest,
        destroy() {
            cleanups.splice(0).forEach((c) => c());
            t.destroy();
            clearTimeout(announceTimer);
            clearTimeout(keptTimer);
            for (const s of shown.values()) {
                s.exit?.();
                s.cleanup();
            }
            shown.clear();
            head?.destroy();
            region.remove();
        },
    };
}
/**
 * The header of an open list, as a notification centre has it: the list's name, a button that
 * folds the list back into a pile, and one that clears it. The clear button is a cross until the
 * pointer or focus is on it; then it opens into its word, and the other folds into an arrow.
 */
function toastHead(o) {
    const reach = Math.max(0, HAZE.x);
    let cut = { left: 0, right: 0 };
    let shown = false;
    let clearing = false;
    const fadeOf = (on) => `transition-opacity duration-300 ease-out ${on ? 'opacity-100' : 'opacity-0'}`;
    const hazeBox = kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute', style: { top: -50, bottom: -40 } });
    const hazeLayersEls = Array.from({ length: Math.max(1, Math.round(HAZE.layers)) }, () => kit.h('span', { class: 'absolute inset-0' }));
    hazeBox.append(...hazeLayersEls);
    const iconProps = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'pointer-events-none size-3' };
    const pill = `gap-0! transition-[padding] ${kit.GLASS_REVEAL}`;
    const faces = [];
    const buttons = [];
    let lessButton = null;
    let lessFace = null;
    if (o.less !== undefined) {
        lessFace = kit.glassReveal(o.less, kit.s('svg', iconProps, kit.s('path', { d: o.side === 'top' ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6' })), true);
        lessButton = button.glassButton({ size: 'sm', tint: 1, pull: false, label: lessFace.el, className: kit.tw(pill), attrs: { 'aria-label': o.less } });
        lessButton.el.addEventListener('click', o.onLess);
        faces.push(lessFace);
        buttons.push(lessButton);
    }
    const clearFace = kit.glassReveal(o.clear, kit.s('svg', iconProps, kit.s('path', { d: 'M6 6l12 12M18 6L6 18' })), false);
    const clearButton = button.glassButton({ size: 'sm', tint: 1, pull: false, label: clearFace.el, className: kit.tw(pill), attrs: { 'aria-label': o.clear } });
    clearButton.el.addEventListener('click', o.onClear);
    faces.push(clearFace);
    buttons.push(clearButton);
    const reaching = (on) => {
        clearing = on;
        paintButtons();
    };
    clearButton.el.addEventListener('pointerenter', () => reaching(true));
    clearButton.el.addEventListener('pointerleave', () => reaching(false));
    clearButton.el.addEventListener('focus', (event) => event.target.matches(':focus-visible') && reaching(true));
    clearButton.el.addEventListener('blur', () => reaching(false));
    const name = kit.h('span', { class: 'min-w-0 flex-1 truncate text-[15px] font-semibold' }, o.title ?? '');
    const bar = kit.h('div', { class: 'relative flex h-full items-center gap-2 pr-1.5 pl-4 group-has-[[data-glass-toast][data-glass-tone=dark]]/toaster:text-white group-has-[[data-glass-toast][data-glass-tone=light]]/toaster:text-neutral-900' }, name, ...buttons.map((b) => b.el));
    const row = kit.h('div', {}, hazeBox, bar);
    const padOn = (el, wide) => {
        el.classList.toggle(kit.tw('px-3.5!'), wide);
        el.classList.toggle(kit.tw('px-2.5!'), !wide);
    };
    function paintButtons() {
        lessFace?.set(!clearing);
        clearFace.set(clearing);
        if (lessButton)
            padOn(lessButton.el, !clearing);
        padOn(clearButton.el, clearing);
    }
    const measure = () => {
        const box = row.getBoundingClientRect();
        const left = Math.max(0, Math.ceil(reach - box.left));
        const right = Math.max(0, Math.ceil(reach - (document.documentElement.clientWidth - box.right)));
        if (left === cut.left && right === cut.right && hazeBox.style.left)
            return;
        cut = { left, right };
        hazeBox.style.left = `${cut.left - reach}px`;
        hazeBox.style.right = `${cut.right - reach}px`;
        hazeLayers(o.blur, cut).forEach((layer, i) => {
            const el = hazeLayersEls[i];
            if (!el)
                return;
            el.style.backdropFilter = layer.blur;
            el.style.setProperty('-webkit-backdrop-filter', layer.blur);
            el.style.maskImage = layer.mask;
            el.style.setProperty('-webkit-mask-image', layer.mask);
            el.style.setProperty('mask-composite', 'intersect');
            el.style.setProperty('-webkit-mask-composite', 'source-in');
        });
    };
    window.addEventListener('resize', measure);
    // The buttons change width by CSS, and the row is moved by it: their glass follows as the toasts' does.
    const follow = () => row.querySelectorAll('[data-glass-host]').forEach(o.moved);
    row.addEventListener('transitionrun', follow);
    const frame = base.raf(() => {
        measure();
        follow();
    });
    paintButtons();
    return {
        el: row,
        paint(next, lift) {
            if (!next && shown)
                clearing = false;
            shown = next;
            row.inert = !shown;
            row.className = kit.tw(`absolute inset-x-0 h-11 transition-[translate] duration-300 ease-out motion-reduce:transition-none ${o.side === 'top' ? 'top-0' : 'bottom-0'} ${shown ? '' : `pointer-events-none ${lift ? '' : 'translate-y-2'}`}`);
            row.style.translate = lift ? `0 calc(${lift} + ${shown ? 0 : 8}px)` : '';
            for (const el of hazeLayersEls)
                el.className = kit.tw(`absolute inset-0 ${fadeOf(shown)}`);
            bar.classList.remove(...kit.tw(fadeOf(!shown)).split(' '));
            bar.classList.add(...kit.tw(fadeOf(shown)).split(' '));
            paintButtons();
            measure();
        },
        destroy() {
            base.caf(frame);
            window.removeEventListener('resize', measure);
            faces.forEach((f) => f.destroy());
            buttons.forEach((b) => b.destroy());
            row.remove();
        },
    };
}

/** Puts a toaster on the page for the page's own queue, when there is none. */
function ensureToaster() {
    if (typeof document === 'undefined')
        return;
    if (document.querySelector('[data-mo-page-toaster]'))
        return;
    const tag = customElements.get('usa-glass-toaster') ? 'usa-glass-toaster' : customElements.get('mo-glass-toaster') ? 'mo-glass-toaster' : null;
    if (!tag)
        return;
    const el = document.createElement(tag);
    el.setAttribute('data-mo-page-toaster', '');
    document.body.append(el);
}
/**
 * Show a glass toast in the page's glass toaster (one is added to the page when there is none):
 * `glassToast('Saved')`, `glassToast.success('Sent', { description })`, `glassToast.promise(save(), { loading, success,
 * error })`, `glassToast.update(id, {...})`, `glassToast.dismiss(id)`.
 */
const glassToast = /*#__PURE__*/ Object.assign((...a) => (ensureToaster(), toast(...a)), {
    success: (...a) => (ensureToaster(), toast.success(...a)),
    error: (...a) => (ensureToaster(), toast.error(...a)),
    info: (...a) => (ensureToaster(), toast.info(...a)),
    warning: (...a) => (ensureToaster(), toast.warning(...a)),
    loading: (...a) => (ensureToaster(), toast.loading(...a)),
    promise: ((...a) => (ensureToaster(), toast.promise(...a))),
    update: toast.update,
    dismiss: toast.dismiss,
    toasts: toast.toasts,
    subscribe: toast.subscribe,
});
const NEWS = [
    { title: 'Event created', description: 'Friday, June 12 at 10:00', action: 'Undo' },
    { title: 'Message sent', description: 'To the whole design team', action: 'Undo' },
    { title: 'Hollis joined the board', description: 'They can edit the launch plan', action: 'Open' },
    { title: 'Invoice sent', description: 'Inès Moreau · $240.00', action: 'View' },
];
const MESSAGES = [
    { title: 'Hollis Grant', description: 'Can you review the draft before noon?', data: { initials: 'HG', color: '#2563eb' } },
    { title: 'Inès Moreau', description: 'The invoice went out this morning.', data: { initials: 'IM', color: '#db2777' } },
    { title: 'Tomás Rey', description: 'Lunch at one? The usual place.', data: { initials: 'TR', color: '#059669' } },
];
function defineGlassToaster(tag = 'usa-glass-toaster') {
    const ctor = base.defineElement(tag, (Base) => class GlassToaster extends Base {
        constructor() {
            super(...arguments);
            this._q = toast;
        }
        static get observedAttributes() {
            return ['side', 'align', 'position', 'max-visible', 'title', 'label', 'expanded', 'gather', 'offset', 'less-label', 'clear-label', 'demo'];
        }
        get toast() {
            return this._q;
        }
        mount() {
            kit.injectLg();
            this.onCleanup(kit.tuck(this));
            const demo = glassKit33.oneOf(this.getAttribute('demo'), ['', 'basic', 'types', 'custom'], '');
            const pos = this.getAttribute('position');
            let side = glassKit33.oneOf(this.getAttribute('side'), ['top', 'bottom'], demo === 'types' || demo === 'custom' ? 'bottom' : 'top');
            let align = glassKit33.oneOf(this.getAttribute('align'), ['start', 'center', 'end'], demo === 'custom' ? 'center' : 'end');
            if (pos && !this.hasAttribute('side'))
                side = pos.startsWith('bottom') ? 'bottom' : 'top';
            if (pos && !this.hasAttribute('align'))
                align = /left$/.test(pos) ? 'start' : /center$/.test(pos) ? 'center' : 'end';
            const q = (this._q = demo ? createToaster(demo === 'custom' ? { duration: 8000 } : {}) : toast);
            let render;
            if (demo === 'custom')
                render = (t, parts) => {
                    const sender = t.data;
                    return {
                        icon: kit.h('span', { 'aria-hidden': 'true', class: 'grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white', style: { background: sender.color } }, sender.initials),
                        children: [kit.h('div', { class: 'flex min-w-0 flex-1 flex-col gap-0.5' }, parts.title(), parts.description()), ...[parts.action()].filter((n) => !!n)],
                    };
                };
            const t = glassToaster({
                toaster: q,
                side,
                align,
                maxVisible: glassKit33.numIn(this.getAttribute('max-visible'), 1, 20, 3),
                expanded: this.flag('expanded'),
                gather: this.getAttribute('gather') !== 'false',
                offset: glassKit33.numIn(this.getAttribute('offset'), 0, 200, 16),
                title: this.getAttribute('title') ?? (demo === 'basic' ? 'Notifications' : undefined),
                label: this.getAttribute('label') ?? (demo === 'custom' ? 'Messages' : undefined),
                labels: { less: this.getAttribute('less-label') ?? undefined, clear: this.getAttribute('clear-label') ?? undefined },
                className: demo ? '' : kit.ownClass(this),
                render,
            });
            let seen = new Set(q.toasts().map((x) => x.id));
            this.onCleanup(q.subscribe(() => {
                const now = new Set(q.toasts().map((x) => x.id));
                for (const id of now)
                    if (!seen.has(id))
                        this.emit('show', { id });
                for (const id of seen)
                    if (!now.has(id))
                        this.emit('dismiss', { id });
                seen = now;
            }));
            this.onCleanup(() => t.destroy());
            if (!demo)
                return;
            // The docs demo: the button (or buttons) on the fine grid.
            const stage = kit.h('div', { 'data-mo-lg': '', class: `relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center ${demo === 'custom' ? 'flex-col gap-4' : ''}` }, kit.demoGrid(13, 7));
            const own = kit.ownClass(this);
            if (own)
                stage.className += ` ${own}`;
            const buttons = [];
            const button$1 = (label, run, icon) => {
                const b = button.glassButton({ label, size: icon ? 'lg' : 'md', icon: icon ? kit.hugeicon(icon) : null, iconPosition: 'start' });
                b.el.addEventListener('click', run);
                buttons.push(b);
                return b.el;
            };
            if (demo === 'basic') {
                let count = 0;
                stage.append(button$1('Notify', () => {
                    const news = NEWS[count++ % NEWS.length];
                    q(news.title, { description: news.description, action: { label: news.action } });
                }, 'notification01'));
            }
            else if (demo === 'types') {
                let uploads = 0;
                const upload = () => new Promise((resolve, reject) => setTimeout(++uploads % 2 ? resolve : () => reject(new Error('Network error')), 2000));
                const send = () => {
                    q.promise(upload, {
                        loading: 'Uploading photos…',
                        success: { title: 'Photos uploaded', description: '12 photos added to Summer trip' },
                        error: { title: 'Upload failed', description: 'Check your connection and try again.', action: { label: 'Retry', onAction: send } },
                    });
                };
                stage.append(kit.h('div', { class: 'flex max-w-sm flex-wrap justify-center gap-3' }, button$1('Success', () => q.success('Changes saved')), button$1('Info', () => q.info('A new version is ready', { description: 'Reload the page to use it.' })), button$1('Warning', () => q.warning('Storage is almost full')), button$1('Error', () => q.error('Changes not saved', { description: 'You are offline. Reconnect, then try again.' })), button$1('Promise', send)));
            }
            else {
                let count = 0;
                const replied = kit.h('p', { 'aria-live': 'polite', class: 'h-5 text-sm text-neutral-500 dark:text-neutral-400' });
                stage.append(button$1('New message', () => {
                    const message = MESSAGES[count++ % MESSAGES.length];
                    q({ ...message, action: { label: 'Reply', onAction: () => void (replied.textContent = `Replying to ${message.title}`) } });
                }, 'mail01'), replied);
            }
            this.append(stage);
            this.onCleanup(() => {
                // The toasts leave with the demo.
                q.dismiss();
                buttons.forEach((b) => b.destroy());
                stage.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassToaster = defineGlassToaster;
exports.glassToast = glassToast;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-toaster-BGkthgXK.cjs.map