'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var button = require('../chunks/button-kG77zm7m.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var headless = require('../chunks/headless-DnAUj626.cjs');
var breath = require('../chunks/breath-DqD1yOQB.cjs');

// GlassAccordion (glass-accordion.tsx) for plain DOM: a list of glass pills that each open into a
// card (`pills`), or a block of glass tiles that part to let one open (`tiles`). The constants,
// the classes and the motion (bindPills, bindTiles: the pills' tweens and the tiles' springs,
// on the engine's frame) are the original's, line for line; UI SDK's Accordion (the open items,
// the keyboard, headings, ARIA, the panel's presence) is done here by hand.
// MIT — https://github.com/bilalgursen/liquid-glass
const MORPH = { seconds: 0.45, closeSeconds: 0.45, ease: [0.645, 0.045, 0.355, 1] };
/**
 * The quick tempo (`tempo="quick"`, GlassTempo in engine.ts): Emil Kowalski's budget for UI, under
 * 300 ms and closing faster than opening. The card grows in 300 ms and shrinks in 250; the
 * content arrives over 200 ms, 100 ms in, and leaves in 120; the label comes back over 150 ms
 * once the card is 150 ms into shrinking (LABEL_QUICK, CONTENT_QUICK).
 */
const MORPH_QUICK = { seconds: 0.3, closeSeconds: 0.25 };
/**
 * The tiles' motion, measured on Skiper UI's "Bouncy accordion" (skiper-ui.com/v1/skiper103) from a
 * 16 ms recording of its DOM. The height is a spring of stiffness 300 and damping 20 on a mass
 * of 1 (zeta 0.58): it goes 11% past its size about 240 ms in and has settled by 650 ms, and
 * closing it sinks as far under nothing and comes back. Without the bounce the same spring is
 * critically damped (2√300 ≈ 35). The space around the open tile and the corners run on the
 * same spring.
 */
const STIFFNESS = 300;
const DAMPING = { bounce: 20, flat: 35 };
/**
 * The quick tempo: quicker, and its bounce subtler, in Emil Kowalski's budget (under 300 ms, a
 * bounce of 0.1–0.3). Stiffness 545 and damping 35 (zeta 0.75) go about 3% past the size and are
 * within 2% of it by 250 ms; without the bounce, critically damped (2√545 ≈ 47), also 250 ms.
 */
const TILES_QUICK = { stiffness: 545, bounce: 35, flat: 47 };
/** How far the open tile steps away from its neighbours, and how round a tile's free corners are (px). Both are in TILE too. */
const GAP = 10;
const CORNER = 18;
/**
 * The accordion's own glass: that of every surface that opens over the page (Dialog's pane and
 * GlassPopup's surfaces have the same values). Card's saturation under a 60% tint (white, or
 * black on a dark page), a 10.25 px frost that lets 11% of the sharp page through and is a
 * little heavier at the rim, a bend that stays close to the edge, and a 0.3 px line: black at
 * 8% on light glass, white at 79% on dark. No light of its own: a pill, a card and a tile are
 * surfaces. (The up, down and close buttons are the kit's GlassButton, with its own glass.)
 */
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
/**
 * The tiles travel over a page that stays where it is. Each takes its picture of that page this
 * many px taller than itself, above and below (a tile only goes up and down), and reads from it
 * while it moves, instead of picturing the page again on every frame of the spring; a tile that
 * goes further takes one more. The other tiles are left out of the picture: they lie beside it,
 * not behind it, and they move too.
 */
const SLACK = { y: 256 };
const TILES = '[data-glass-accordion-item]';
/**
 * A pill travels up and down as the tiles do, and grows sideways into its card as well: by up
 * to the card's 400 px less its own width. Its picture has that much room beside it too. The
 * other pills and the buttons are left out of it.
 */
const ROOM = { x: 320, y: 256 };
const PILLS = '[data-glass-accordion-item],[data-glass-accordion-control]';
/**
 * A tile at rest, in CSS, so the first paint is right before any script runs. Alone at an end of
 * the block its outer corners are round; open, all four are, it keeps 10 px to each side, and
 * the tile above and the tile below round the corners that face it. Two closed tiles overlap by
 * 1 px, so their lines do not double. (The spring writes the same values inline while it moves,
 * and lets go once it rests.)
 */
// (One literal: Tailwind reads class names from the source as they are written.)
const TILE = 'px-6 rounded-none first:rounded-t-[18px] last:rounded-b-[18px] data-[open]:my-[10px] data-[open]:rounded-[18px] [[data-open]+&]:rounded-t-[18px] has-[+[data-open]]:rounded-b-[18px] [[data-closed]+&]:data-[closed]:-mt-px';
// The look before the glass draws (first paint, and the permanent look without WebGL2).
// Text follows the glass's own tone once it draws, so it reads on any backdrop.
const FALLBACK = 'border border-black/8 bg-white/(--glass-accordion-tint) text-neutral-900 backdrop-blur-(--glass-accordion-blur) backdrop-saturate-150 dark:border-white/8 dark:bg-black/(--glass-accordion-tint) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
/** The answer clears as it comes: 0.3 s, from a 2 px blur and nothing to sharp, and back as it goes. */
const ANSWER = 'transition-[opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:blur-[2px] group-data-[starting-style]/panel:opacity-0 group-data-[starting-style]/panel:blur-[2px] motion-reduce:blur-none! motion-reduce:transition-none';
/**
 * A pill at rest, in CSS: it is as large as what it shows. Closed that is its label, a pill 56 px
 * tall; open it is its content, a card up to 400 px wide (and never wider than the accordion
 * less 80 px), and the label lies over its corner, unseen. (The line is a ring, not a border: it
 * takes no room, so the pill is exactly as large as its label.)
 */
const PILL = 'group/item w-fit rounded-[28px]';
const FROST = 'bg-white/(--glass-accordion-tint) text-neutral-900 ring-1 ring-black/8 backdrop-blur-(--glass-accordion-blur) backdrop-saturate-150 dark:bg-black/(--glass-accordion-tint) dark:text-white dark:ring-white/8 data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
const HEADING = 'flex rounded-[inherit] group-data-[open]/item:absolute group-data-[open]/item:start-0 group-data-[open]/item:top-0';
/** The label gets out of the way at once (and out of the tab order as it has gone), and returns only after the card has mostly shrunk back, so it never spills over the card. */
const LABEL = 'flex h-14 w-max origin-left cursor-pointer items-center gap-3 rounded-[inherit] ps-3.5 pe-8 text-left text-base font-medium whitespace-nowrap outline-none transition-[opacity,scale,visibility] delay-[200ms,200ms,0s] duration-[300ms,300ms,0s] ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] group-data-[open]/item:invisible group-data-[open]/item:scale-90 group-data-[open]/item:opacity-0 group-data-[open]/item:delay-[0s,0s,150ms] group-data-[open]/item:duration-[150ms,150ms,0s] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:group-data-[open]/item:scale-100 rtl:origin-right';
const LABEL_QUICK = 'flex h-14 w-max origin-left cursor-pointer items-center gap-3 rounded-[inherit] ps-3.5 pe-8 text-left text-base font-medium whitespace-nowrap outline-none transition-[opacity,scale,visibility] delay-[150ms,150ms,0s] duration-[150ms,150ms,0s] ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] group-data-[open]/item:invisible group-data-[open]/item:scale-90 group-data-[open]/item:opacity-0 group-data-[open]/item:delay-[0s,0s,150ms] group-data-[open]/item:duration-[150ms,150ms,0s] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:group-data-[open]/item:scale-100 rtl:origin-right';
/** The card's content is sized by its own text, not by the pill it grows out of. (It stays to be seen until the card has shrunk back: 450 ms, 250 when quick.) */
const CARD = 'group/panel absolute start-0 top-0 w-max max-w-[min(25rem,100cqw-5rem)] rounded-[inherit] outline-none transition-[visibility] duration-[450ms] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] data-[open]:relative data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none';
const CARD_QUICK = 'group/panel absolute start-0 top-0 w-max max-w-[min(25rem,100cqw-5rem)] rounded-[inherit] outline-none transition-[visibility] duration-[250ms] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] data-[open]:relative data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none';
/** The content leaves fast, and arrives once the card has room for it. */
const CONTENT = 'flex flex-col gap-3 p-7 text-base text-pretty transition-[opacity,translate] delay-150 duration-[400ms] ease-out group-data-[closed]/panel:translate-y-4 group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:delay-0 group-data-[closed]/panel:duration-150 group-data-[starting-style]/panel:translate-y-4 group-data-[starting-style]/panel:opacity-0 motion-reduce:group-data-[closed]/panel:translate-y-0 motion-reduce:group-data-[starting-style]/panel:translate-y-0';
const CONTENT_QUICK = 'flex flex-col gap-3 p-7 text-base text-pretty transition-[opacity,translate] delay-100 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[closed]/panel:translate-y-4 group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:delay-0 group-data-[closed]/panel:duration-[120ms] group-data-[starting-style]/panel:translate-y-4 group-data-[starting-style]/panel:opacity-0 motion-reduce:group-data-[closed]/panel:translate-y-0 motion-reduce:group-data-[starting-style]/panel:translate-y-0';
/** The span around an up, down or close button: it shows the button only while a card is open. */
const CONTROL = 'inline-flex shrink-0 scale-90 opacity-0 transition-[opacity,scale] duration-150 ease-out data-[shown]:scale-100 data-[shown]:opacity-100 data-[shown]:duration-[250ms,150ms] motion-reduce:scale-100';
const px = (value) => `${value.toFixed(2)}px`;
/**
 * Runs a motion a frame at a time until it rests (`advance` says whether it still moves), on
 * the engine's own frame, before it draws: the glass is then drawn with the size its host has
 * on that same frame. On a loop of its own the motion ran after the glass had drawn, and the
 * glass showed the host of the frame before. Without the engine (no WebGL2: plain panels) it
 * does run on frames of its own.
 */
function onFrames(advance) {
    let running = false;
    let release = null;
    let frame = 0;
    let last = 0;
    const tick = (now) => {
        const dt = Math.min(0.064, Math.max(0, (now - last) / 1000));
        last = now;
        running = advance(dt);
        frame = running ? base.raf(tick) : 0;
    };
    return {
        run() {
            if (running)
                return;
            running = true;
            const engine = kit.getGlassEngine();
            if (engine)
                release = engine.drive((dt) => (running = advance(dt)));
            else {
                last = performance.now();
                frame = base.raf(tick);
            }
        },
        stop() {
            release?.();
            base.caf(frame);
        },
    };
}
/**
 * The glass follows its host: its size, its corners, and where it now is on the page. Only a
 * host that changed is told, one whose own motion moved it (`own`) or that another pushed
 * along: glass told to measure draws again, and a host that lies still has nothing to draw.
 * Called once every host is written, so the page is laid out once for all of them.
 */
function follow(hosts, own, placed) {
    for (const host of hosts) {
        const box = host.getBoundingClientRect();
        const at = `${box.left.toFixed(2)}|${box.top.toFixed(2)}|${box.width.toFixed(2)}|${box.height.toFixed(2)}`;
        if (!own.has(host) && at === placed.get(host))
            continue;
        placed.set(host, at);
        host.dispatchEvent(new Event('glass-measure'));
    }
}
// ── The pills ──
/** A CSS `cubic-bezier(x1, y1, x2, y2)`: how far along (0–1) it is at a share of its time (0–1). */
function bezier(x1, y1, x2, y2) {
    const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    const slope = (a, b, t) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
    return (x) => {
        if (x <= 0)
            return 0;
        if (x >= 1)
            return 1;
        let t = x;
        for (let i = 0; i < 8; i++) {
            const d = slope(x1, x2, t);
            if (Math.abs(d) < 1e-6)
                break;
            t = Math.min(1, Math.max(0, t - (at(x1, x2, t) - x) / d));
        }
        return at(y1, y2, t);
    };
}
const EASE = /*#__PURE__*/ bezier(...MORPH.ease);
const tween = () => ({ from: 0, to: 0, x: 0, t: 0, d: 0, k: 1 });
/**
 * Heads a side for a new size, from where it is. Turned back before it arrived, the way back
 * takes as much less time as the way it had come was short of the whole: what a CSS transition
 * does when it is reversed, so a pill pressed again half way does not crawl back.
 */
function head(side, from, to, time) {
    const back = side.t < side.d && Math.abs(to - side.from) < 0.5;
    const come = side.d > 0 ? EASE(Math.min(1, side.t / side.d)) : 1;
    side.k = back ? Math.min(1, Math.max(0, come * side.k + (1 - side.k))) : 1;
    side.from = side.x = from;
    side.to = to;
    side.t = 0;
    side.d = (to >= from ? time.seconds : time.closeSeconds) * side.k;
}
/** `dt` seconds on. Returns whether the side still moves. */
function walk(side, dt) {
    side.t += dt;
    if (side.t >= side.d) {
        side.x = side.to;
        return false;
    }
    side.x = side.from + (side.to - side.from) * EASE(side.t / side.d);
    return true;
}
/**
 * Drives the pills of one accordion: reads which are open from the DOM whenever that changes,
 * heads each pill that changed for its new size, and writes width and height every frame until
 * it is there. Focus follows the card. `report` is told the items, in order, when they change.
 * Returns the cleanup.
 */
function bindPills(root, report, quick) {
    const pills = new WeakMap();
    const placed = new WeakMap();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    /** This accordion's own: not those of an accordion inside one of its cards. */
    const all = (selector) => [...root.querySelectorAll(selector)].filter((el) => el.closest('[data-glass-accordion]') === root);
    const part = (host, name) => host.querySelector(`:scope > [data-glass-accordion-clip] > [data-glass-accordion-${name}]`);
    /** A pill on its way has its size written on it; at rest it gives its size back to CSS. */
    const write = (host, pill) => {
        host.style.width = pill.moving ? px(pill.width.x) : '';
        host.style.height = pill.moving ? px(pill.height.x) : '';
    };
    const frames = onFrames((dt) => {
        const hosts = all(PILLS);
        const own = new Set();
        let moving = false;
        for (const host of hosts) {
            const pill = pills.get(host);
            if (!pill?.moving)
                continue;
            // (Both sides are stepped: `||` alone would leave the height where it is.)
            const wide = walk(pill.width, dt);
            const tall = walk(pill.height, dt);
            pill.moving = wide || tall;
            write(host, pill);
            own.add(host);
            moving || (moving = pill.moving);
        }
        follow(hosts, own, placed);
        return moving;
    });
    /** Heads every pill that opened or closed for its new size. `still`: go there at once. */
    const aim = (still) => {
        const hosts = all(TILES);
        const entries = hosts.map((host) => ({ value: host.getAttribute('data-glass-accordion-item') ?? '', disabled: host.hasAttribute('data-disabled') })).filter((entry) => entry.value);
        JSON.stringify(entries);
        const own = new Set();
        let opened = null;
        let closed = null;
        let moving = false;
        for (const host of hosts) {
            const open = host.hasAttribute('data-open');
            const pill = pills.get(host);
            if (!pill) {
                // A pill met for the first time is where it rests: nothing plays as the page loads.
                pills.set(host, { open, width: tween(), height: tween(), moving: false });
                continue;
            }
            if (open === pill.open)
                continue;
            pill.open = open;
            if (open)
                opened = host;
            else
                closed = host;
            // A pill that opens is lit softly as it grows (the engine's rule, above GLOW).
            if (open)
                kit.lightGlass(host);
            // From what it showed to what it shows now: its label, or its content.
            const heading = part(host, 'heading');
            const card = part(host, 'panel');
            const leaving = open ? heading : card;
            const arriving = open ? card : heading;
            const grows = !!arriving && !still && !reduced.matches;
            if (arriving && grows) {
                // (A pill caught half way turns where it is.)
                const was = leaving ?? arriving;
                const from = pill.moving ? { width: pill.width.x, height: pill.height.x } : { width: was.offsetWidth, height: was.offsetHeight };
                const time = quick() ? MORPH_QUICK : MORPH;
                head(pill.width, from.width, arriving.offsetWidth, time);
                head(pill.height, from.height, arriving.offsetHeight, time);
            }
            pill.moving = grows;
            // Before the next paint: an opening pill starts from the size it has, not from its card's.
            write(host, pill);
            own.add(host);
            moving || (moving = pill.moving);
        }
        follow(all(PILLS), own, placed);
        if (moving)
            frames.run();
        // Focus follows the card: into the one a pill has just opened, and back to the pill when
        // its card closes and no other opens (Escape, the close button). The up and down buttons
        // keep it, so pressing one again keeps stepping.
        const active = document.activeElement;
        if (!(active instanceof HTMLElement) || !root.contains(active))
            return;
        const onLabel = !!active.closest('[data-glass-accordion-heading]');
        if (opened && onLabel)
            part(opened, 'panel')?.focus({ preventScroll: true });
        else if (closed && !onLabel && !hosts.some((host) => host.hasAttribute('data-open')))
            part(closed, 'heading')?.querySelector('button')?.focus({ preventScroll: true });
    };
    aim(true);
    // What is open is written on the items (`data-open`); a card's content comes into the page as it opens.
    const marked = (node) => node instanceof HTMLElement && (node.matches('[data-glass-accordion-item],[data-glass-accordion-panel]') || !!node.querySelector(TILES));
    const observer = new MutationObserver((records) => {
        if (records.some((record) => record.type === 'attributes' || [...record.addedNodes, ...record.removedNodes].some(marked)))
            aim(false);
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-open', 'data-disabled'] });
    return () => {
        observer.disconnect();
        frames.stop();
    };
}
const spring = (x) => ({ x, v: 0, to: x });
/** One step of a spring on a mass of 1, in slices of a quarter of a millisecond at most (coarser ones lose some of the bounce). Returns whether it still moves. */
function step(s, stiffness, damping, dt) {
    if (s.x === s.to && s.v === 0)
        return false;
    const slices = Math.max(1, Math.ceil(dt / 0.00025));
    const h = dt / slices;
    for (let i = 0; i < slices; i++) {
        s.v += (-stiffness * (s.x - s.to) - damping * s.v) * h;
        s.x += s.v * h;
    }
    if (Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.5) {
        s.x = s.to;
        s.v = 0;
        return false;
    }
    return true;
}
/**
 * Drives the tiles of one accordion: reads which are open from the DOM whenever that changes,
 * aims each tile's springs at its new rest, and writes height, space and corners every frame
 * until they rest. Returns the cleanup.
 */
function bindTiles(root, feel) {
    const tiles = new WeakMap();
    const placed = new WeakMap();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hostsOf = () => [...root.children].filter((el) => el.hasAttribute('data-glass-accordion-item'));
    const panelOf = (host) => [...host.children].find((el) => el.hasAttribute('data-glass-accordion-panel'));
    /** Writes a tile as its springs have it. A tile at rest gives its space and corners back to CSS. */
    const write = (host, tile) => {
        const style = host.style;
        const edges = tile.marginTop.x !== tile.marginTop.to || tile.marginBottom.x !== tile.marginBottom.to || tile.top.x !== tile.top.to || tile.bottom.x !== tile.bottom.to;
        if (edges) {
            const top = px(Math.max(0, tile.top.x));
            const bottom = px(Math.max(0, tile.bottom.x));
            style.marginTop = px(tile.marginTop.x);
            style.marginBottom = px(tile.marginBottom.x);
            style.borderTopLeftRadius = style.borderTopRightRadius = top;
            style.borderBottomLeftRadius = style.borderBottomRightRadius = bottom;
        }
        else {
            style.marginTop = style.marginBottom = style.borderTopLeftRadius = style.borderTopRightRadius = style.borderBottomLeftRadius = style.borderBottomRightRadius = '';
        }
        const panel = panelOf(host);
        if (panel) {
            // A height cannot go under nothing: what is left over pulls the tile's own end up instead.
            panel.style.height = tile.settled ? '' : px(Math.max(0, tile.height.x));
            panel.style.marginBottom = tile.settled || tile.height.x >= 0 ? '' : px(tile.height.x);
        }
    };
    /** One frame of the springs, `dt` seconds on: every tile is stepped and written, and its glass told. Returns whether any still moves. */
    const frames = onFrames((dt) => {
        const { k, c } = feel();
        const hosts = hostsOf();
        const own = new Set();
        let moving = false;
        for (const host of hosts) {
            const tile = tiles.get(host);
            if (!tile)
                continue;
            const springs = [tile.height, tile.marginTop, tile.marginBottom, tile.top, tile.bottom];
            const was = springs.map((s) => s.x);
            const height = step(tile.height, k, c, dt);
            const edges = [tile.marginTop, tile.marginBottom, tile.top, tile.bottom].map((s) => step(s, k, c, dt)).some(Boolean);
            // Open and at rest: the content keeps its own height from here (it may wrap, or grow).
            const settles = !height && tile.height.to > 0 && !tile.settled;
            if (settles)
                tile.settled = true;
            write(host, tile);
            // (A spring that came to rest on this frame no longer moves, and still changed its tile.)
            if (settles || springs.some((s, i) => s.x !== was[i]))
                own.add(host);
            moving || (moving = height || edges);
        }
        follow(hosts, own, placed);
        return moving;
    });
    /** Aims every tile at its rest for what is open now. `still`: go there at once. */
    const aim = (still) => {
        const hosts = hostsOf();
        const open = hosts.map((host) => host.hasAttribute('data-open'));
        const own = new Set();
        let moving = false;
        hosts.forEach((host, i) => {
            const above = i > 0 && open[i - 1];
            const below = i < hosts.length - 1 && open[i + 1];
            const rest = {
                marginTop: open[i] ? GAP : i === 0 || above ? 0 : -1,
                marginBottom: open[i] ? GAP : 0,
                top: open[i] || i === 0 || above ? CORNER : 0,
                bottom: open[i] || i === hosts.length - 1 || below ? CORNER : 0,
            };
            const panel = panelOf(host);
            let tile = tiles.get(host);
            if (!tile) {
                // A tile met for the first time is where it rests: nothing plays as the page loads.
                tile = { height: spring(0), settled: open[i], open: open[i], marginTop: spring(rest.marginTop), marginBottom: spring(rest.marginBottom), top: spring(rest.top), bottom: spring(rest.bottom) };
                tiles.set(host, tile);
                return;
            }
            // A tile that opens is lit softly as it parts from the others (the engine's rule, above GLOW).
            if (open[i] && !tile.open && !still && !reduced.matches)
                kit.lightGlass(host);
            tile.open = open[i];
            tile.marginTop.to = rest.marginTop;
            tile.marginBottom.to = rest.marginBottom;
            tile.top.to = rest.top;
            tile.bottom.to = rest.bottom;
            if (open[i]) {
                // Up to the content's height, from wherever the panel is. (An open tile at rest keeps its own.)
                if (!tile.settled)
                    tile.height.to = panel?.firstElementChild?.offsetHeight ?? 0;
            }
            else {
                // A tile at rest comes down from the height it has; one caught half way turns where it is.
                if (tile.settled) {
                    tile.height.x = panel?.offsetHeight ?? 0;
                    tile.height.v = 0;
                    tile.settled = false;
                }
                tile.height.to = 0;
            }
            const springs = [tile.height, tile.marginTop, tile.marginBottom, tile.top, tile.bottom];
            const jumps = still || reduced.matches;
            if (jumps) {
                for (const s of springs) {
                    s.x = s.to;
                    s.v = 0;
                }
                if (open[i])
                    tile.settled = true;
            }
            const turned = springs.some((s) => s.x !== s.to || s.v !== 0);
            // Before the next paint: an opening panel starts from the height it has, not from its own.
            write(host, tile);
            if (turned || jumps)
                own.add(host);
            moving || (moving = turned);
        });
        follow(hosts, own, placed);
        if (moving)
            frames.run();
    };
    aim(true);
    // What is open is written on the items (`data-open`); a panel comes into the page as it opens.
    const observer = new MutationObserver((records) => {
        if (records.some((record) => record.type === 'attributes' || [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof HTMLElement && (node.hasAttribute('data-glass-accordion-item') || node.hasAttribute('data-glass-accordion-panel')))))
            aim(false);
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-open'] });
    return () => {
        observer.disconnect();
        frames.stop();
    };
}
const icon = (path) => kit.s('svg', { 'aria-hidden': 'true', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'pointer-events-none' }, kit.s('path', { d: path }));
function glassAccordion(o) {
    const variant = o.variant ?? 'pills';
    const tiles = variant === 'tiles';
    const quick = () => kit.tempoOf(o.tempo) === 'quick';
    const bounce = o.bounce ?? true;
    const tint = o.tint ?? TINT;
    const blur = o.blur ?? BLUR;
    const multiple = !!o.multiple;
    const collapsible = o.collapsible ?? true;
    const optics = o.optics;
    const glass = {
        ...OPTICS,
        ...optics,
        dark: { ...DARK, tint, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark },
    };
    const look = { '--glass-accordion-tint': `${Math.min(1, Math.max(0, tint)) * 100}%`, '--glass-accordion-blur': `${Math.max(0, blur)}px` };
    const id = headless.uid('glass-accordion');
    let open = [];
    for (const v of o.defaultValue ?? [])
        if (o.items.some((i) => i.value === v && !i.disabled) && (multiple || !open.length))
            open.push(v);
    const root = kit.h('div', { 'data-mo-lg': '', class: tiles ? `flex w-full flex-col ${o.className ?? ''}` : `@container relative isolate w-full ${o.className ?? ''}` });
    if (!tiles)
        root.setAttribute('data-glass-accordion', '');
    const cleanups = [];
    const parts = [];
    for (const item of o.items) {
        const tid = `${id}-t-${parts.length}`;
        const pid = `${id}-p-${parts.length}`;
        const isOpen = open.includes(item.value);
        let host;
        let trigger;
        let panel;
        if (tiles) {
            host = kit.h('div', { 'data-glass-host': '', 'data-glass-accordion-item': '', class: `${TILE} ${FALLBACK}`, style: look });
            trigger = kit.h('button', { type: 'button', id: tid, 'aria-controls': pid, class: 'group/trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-2.5 text-left text-base font-semibold outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] data-[disabled]:cursor-not-allowed data-[disabled]:no-underline data-[disabled]:opacity-40' }, item.title, kit.s('svg', { 'aria-hidden': 'true', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'pointer-events-none mt-1 size-4 shrink-0 opacity-60 transition-transform duration-200 group-aria-expanded/trigger:rotate-180 motion-reduce:transition-none' }, kit.s('path', { d: 'm6 9 6 6 6-6' })));
            panel = kit.h('div', { id: pid, role: 'region', 'aria-labelledby': tid, 'data-glass-accordion-panel': '', class: `group/panel overflow-hidden transition-[visibility] ${quick() ? 'duration-400' : 'duration-700'} data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none` }, kit.h('div', { class: `pb-2.5 text-base leading-relaxed text-current/70 ${ANSWER}` }, ...item.content));
            host.append(kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_1px_2px_rgb(0_0_0/0.05)]', style: { zIndex: -2 } }), kit.h('h3', { class: 'flex' }, trigger), panel);
            const layer = kit.glassLayer(host, { material: 'clear', tint, blur, swell: false, slack: SLACK, except: TILES, optics: glass });
            if (layer)
                cleanups.push(() => layer.destroy());
        }
        else {
            host = kit.h('div', { role: 'listitem', 'data-glass-host': '', 'data-glass-accordion-item': item.value, class: `${PILL} ${FROST}`, style: look });
            trigger = kit.h('button', { type: 'button', id: tid, 'aria-controls': pid, class: quick() ? LABEL_QUICK : LABEL }, kit.s('svg', { 'aria-hidden': 'true', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'pointer-events-none size-7 shrink-0' }, kit.s('circle', { cx: '12', cy: '12', r: '10' }), kit.s('path', { d: 'M8 12h8M12 8v8' })), item.title);
            panel = kit.h('div', { id: pid, role: 'region', 'aria-labelledby': tid, 'data-glass-accordion-panel': '', tabindex: '-1', class: quick() ? CARD_QUICK : CARD }, kit.h('div', { class: quick() ? CONTENT_QUICK : CONTENT }, ...item.content));
            const clip = kit.h('div', { 'data-glass-accordion-clip': '', class: 'relative size-full overflow-hidden rounded-[inherit]' }, kit.h('h3', { 'data-glass-accordion-heading': '', class: HEADING }, trigger), panel);
            host.append(kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_1px_2px_rgb(0_0_0/0.05)]', style: { zIndex: -2 } }), clip);
            const layer = kit.glassLayer(host, { material: 'clear', tint, blur, swell: false, slack: ROOM, except: PILLS, optics: glass });
            if (layer)
                cleanups.push(() => layer.destroy());
        }
        if (item.disabled) {
            host.setAttribute('data-disabled', '');
            trigger.setAttribute('data-disabled', '');
            trigger.setAttribute('aria-disabled', 'true');
        }
        host.toggleAttribute('data-open', isOpen);
        host.toggleAttribute('data-closed', !isOpen);
        headless.writeOpen(panel, isOpen);
        // A closed panel leaves the page, as UI SDK's does.
        const home = panel.parentElement;
        if (!isOpen)
            panel.remove();
        trigger.setAttribute('aria-expanded', String(isOpen));
        parts.push({ item, host, trigger, panel, home });
    }
    /** Writes what is open on the items, the triggers and the panels (the panel comes in and goes as UI SDK's presence does). */
    const apply = (next) => {
        for (const p of parts) {
            const on = next.includes(p.item.value);
            if (on === p.host.hasAttribute('data-open'))
                continue;
            p.stop?.();
            if (on) {
                if (!p.panel.isConnected)
                    p.home.append(p.panel);
                headless.writeOpen(p.panel, true);
                p.stop = headless.animateIn(p.panel);
            }
            else {
                headless.writeOpen(p.panel, false);
                p.stop = headless.animateOut(p.panel, () => {
                    if (!p.host.hasAttribute('data-open'))
                        p.panel.remove();
                });
            }
            p.host.toggleAttribute('data-open', on);
            p.host.toggleAttribute('data-closed', !on);
            p.trigger.setAttribute('aria-expanded', String(on));
        }
        paintControls();
    };
    const setValue = (next) => {
        if (next.length === open.length && next.every((v) => open.includes(v)))
            return;
        open = next;
        apply(open);
        o.onValueChange?.([...open]);
    };
    const toggle = (p) => {
        if (p.item.disabled)
            return;
        const isOpen = open.includes(p.item.value);
        if (isOpen) {
            if (!collapsible && open.length === 1)
                return;
            setValue(open.filter((v) => v !== p.item.value));
        }
        else
            setValue(multiple ? [...open, p.item.value] : [p.item.value]);
    };
    for (const p of parts) {
        p.trigger.addEventListener('click', () => toggle(p));
        // The arrows, Home and End move between the triggers.
        p.trigger.addEventListener('keydown', (ev) => {
            const list = parts.filter((q) => !q.item.disabled && !q.trigger.closest('[inert]') && getComputedStyle(q.trigger).visibility !== 'hidden').map((q) => q.trigger);
            const at = list.indexOf(p.trigger);
            const to = ev.key === 'ArrowDown' ? list[(at + 1) % list.length] : ev.key === 'ArrowUp' ? list[(at - 1 + list.length) % list.length] : ev.key === 'Home' ? list[0] : ev.key === 'End' ? list[list.length - 1] : null;
            if (!to)
                return;
            ev.preventDefault();
            to.focus();
        });
    }
    // The up, down and close buttons (pills).
    const entries = () => parts.map((p) => ({ value: p.item.value, disabled: !!p.item.disabled }));
    const next = (offset) => {
        const list = entries();
        let i = list.findIndex((entry) => open.includes(entry.value));
        if (i === -1)
            return undefined;
        do
            i += offset;
        while (list[i]?.disabled);
        return list[i];
    };
    const controls = [];
    const control = (label, path, run, step, className = '') => {
        const b = button.glassButton({ icon: icon(path), pull: false, className: kit.tw('size-9! px-0! after:absolute after:-inset-1 [&_svg]:size-5!'), attrs: { 'data-glass-accordion-control': '', 'aria-label': label } });
        b.el.addEventListener('click', (ev) => {
            if (b.el.getAttribute('aria-disabled') === 'true')
                return ev.preventDefault();
            if (step === undefined)
                b.el.focus({ preventScroll: true });
            run();
        });
        const wrap = kit.h('span', { class: `${CONTROL} ${className}` }, b.el);
        cleanups.push(() => b.destroy());
        controls.push({ wrap, button: b.el, step });
        return wrap;
    };
    function paintControls() {
        const shown = open.length > 0;
        for (const c of controls) {
            c.wrap.toggleAttribute('data-shown', shown);
            c.button.inert = !shown;
            if (c.step !== undefined) {
                const off = !next(c.step);
                if (off)
                    c.button.setAttribute('aria-disabled', 'true');
                else
                    c.button.removeAttribute('aria-disabled');
                c.button.toggleAttribute('data-disabled', off);
            }
        }
    }
    if (tiles)
        root.append(...parts.map((p) => p.host));
    else {
        const list = kit.h('div', { role: 'list', 'aria-label': o.listLabel, class: 'flex flex-col items-start gap-3' }, ...parts.map((p) => p.host));
        if (o.controls !== false) {
            const step = (offset) => () => {
                const to = next(offset);
                if (to)
                    setValue([to.value]);
            };
            const l = o.labels ?? {};
            if (o.backdrop)
                root.append(o.backdrop);
            root.append(kit.h('div', { class: 'flex flex-col gap-5' }, control(l.previous ?? 'Previous', 'm18 15-6-6-6 6', step(-1), -1), control(l.next ?? 'Next', 'm6 9 6 6 6-6', step(1), 1)), list, control(l.close ?? 'Close', 'M18 6 6 18M6 6l12 12', () => setValue([]), undefined, 'absolute end-4 top-4'));
        }
        else
            root.append(...(o.backdrop ? [o.backdrop] : []), list);
        // Escape hands the open card back to its pill.
        root.addEventListener('keydown', (ev) => {
            if (ev.key !== 'Escape' || ev.defaultPrevented || !open.length)
                return;
            ev.preventDefault();
            setValue([]);
        });
    }
    paintControls();
    // The motion is bound once the accordion is on the page (it measures what it shows).
    const feel = () => (quick() ? { k: TILES_QUICK.stiffness, c: bounce ? TILES_QUICK.bounce : TILES_QUICK.flat } : { k: STIFFNESS, c: bounce ? DAMPING.bounce : DAMPING.flat });
    let unbind = null;
    let frame = base.raf(function wait() {
        if (!root.isConnected) {
            frame = base.raf(wait);
            return;
        }
        unbind = tiles ? bindTiles(root, feel) : bindPills(root, () => { }, quick);
    });
    return {
        el: root,
        value: () => [...open],
        setValue: (v) => setValue(v.filter((x) => parts.some((p) => p.item.value === x)).slice(0, multiple ? undefined : 1)),
        destroy() {
            base.caf(frame);
            unbind?.();
            for (const p of parts)
                p.stop?.();
            cleanups.forEach((c) => c());
        },
    };
}

const PILLARS = [
    { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
    { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
    { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
    { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
    { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
];
const QUESTIONS = [
    { value: 'hours', title: 'When does the fast begin and end?', text: 'It begins at dawn, with the call to the fajr prayer, and ends at sunset, with the call to maghrib.' },
    { value: 'excused', title: 'Who may leave the fast?', text: 'The sick and the traveller may leave it and make up the days later. Those who cannot fast at all feed a person in need for each day.' },
    { value: 'fitr', title: 'What is zakat al-fitr?', text: 'A small charity given for every member of the household before the Eid prayer, so that no one goes without on the day of Eid.' },
    { value: 'zakat', title: 'How is zakat worked out?', text: 'One fortieth of the savings above the nisab that have been held for a lunar year.' },
];
function defineGlassAccordion(tag = 'usa-glass-accordion') {
    const ctor = base.defineElement(tag, (Base) => class GlassAccordion extends Base {
        static get observedAttributes() {
            return ['variant', 'multiple', 'collapsible', 'bounce', 'tempo', 'label', 'controls', 'backdrop'];
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            this.onCleanup(kit.tuck(this));
            const raw = this.getAttribute('variant');
            const variant = raw === 'list' ? 'tiles' : kit.oneOf(raw, ['pills', 'tiles'], 'pills');
            const tiles = variant === 'tiles';
            const sections = kit.keptElements(this, 'details');
            const demo = !sections.length;
            const open = [];
            const items = demo
                ? (tiles ? QUESTIONS : PILLARS).map((q) => ({
                    value: q.value,
                    title: q.title,
                    content: tiles ? [q.text] : [kit.h('p', {}, kit.h('span', { class: 'font-medium' }, `${q.title}.`), ` ${q.text}`)],
                }))
                : sections.map((d, i) => {
                    const summary = d.querySelector(':scope > summary');
                    const value = d.getAttribute('data-value') || `item-${i + 1}`;
                    if (d.open)
                        open.push(value);
                    return {
                        value,
                        title: (summary?.textContent || `Section ${i + 1}`).trim(),
                        content: Array.from(d.childNodes).filter((n) => n !== summary).map((n) => n.cloneNode(true)),
                        disabled: d.hasAttribute('data-disabled'),
                    };
                });
            if (demo && tiles)
                open.push('hours');
            const grid = this.getAttribute('backdrop') !== 'none';
            const own = kit.ownClass(this);
            const a = glassAccordion({
                variant,
                items,
                defaultValue: open,
                multiple: this.flag('multiple'),
                collapsible: this.getAttribute('collapsible') !== 'false',
                bounce: this.getAttribute('bounce') !== 'false',
                tempo: this.getAttribute('tempo') === 'quick' ? 'quick' : undefined,
                listLabel: this.getAttribute('label') || (demo ? 'The five pillars of Islam' : undefined),
                controls: this.getAttribute('controls') !== 'false',
                labels: demo ? { previous: 'Previous pillar', next: 'Next pillar' } : undefined,
                backdrop: grid && !tiles ? kit.demoGrid(15, 13) : undefined,
                className: tiles ? `max-w-md ${own}` : `flex h-[34rem] max-w-xl items-center gap-4 px-4 sm:gap-6 ${own}`,
                onValueChange: (value) => {
                    microKit16.tick(this, 6);
                    items.forEach((it, index) => {
                        const was = before.includes(it.value);
                        const now = value.includes(it.value);
                        if (was !== now)
                            this.emit('toggle', { index, open: now, value: it.value });
                    });
                    before = value;
                },
            });
            let before = a.value();
            // The tiles sit on the demo's grid, centred, as the docs show them.
            const out = tiles && grid ? kit.h('div', { 'data-mo-lg': '', class: 'relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center' }, kit.demoGrid(13, 11), a.el) : a.el;
            this.append(out);
            this.onCleanup(() => {
                a.destroy();
                out.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassAccordion = defineGlassAccordion;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-accordion.cjs.map