'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var input = require('./input-CrJUeUTh.cjs');

// GlassSearch (glass-search.tsx) for plain DOM: a search field that looks in several layers at
// once (apps, files, people: whatever you name) and opens into its results, one body of liquid
// glass throughout.
//
//   empty, waited on   [ Search          ] (A) (F) (P)   the layers bud off its end as droplets
//   typing             [ no|tes — Apps              ]    they melt back in; the best match completes the text
//   results            [ notes                      ]    the field grows down into the list, and the
//                      | Apps  Files  People        |    layers that answered line up as chips
//                      | Notes                      |
//
// The classes, the optics, SEARCH and SEARCH_QUICK and every effect are the original's; UI SDK's
// Command (the listbox, the highlight and arrow keys, Enter, pending results) is done here by hand,
// the way its command-api does it. MIT — https://github.com/bilalgursen/liquid-glass
// The field is 48 px tall and so are its droplets. The engine draws four droplets at most.
const HEIGHT = 48;
const DROPLETS = 4;
const SEARCH_QUICK = {
    opening: { mass: 1, stiffness: 545, damping: 47 },
    closing: { mass: 1, stiffness: 841, damping: 58 },
    rowMs: 250,
    rowBackMs: 200,
};
const SEARCH = {
    gap: 8,
    bodyMin: 120,
    opening: { mass: 7, stiffness: 586, damping: 132 },
    closing: { mass: 4, stiffness: 307, damping: 132 },
    meltMs: 91,
    rowMs: 500,
    rowBackMs: 248,
    iconFrom: 0.7,
    iconTo: 0.99,
    iconScale: 0.4,
    iconBlur: 7,
    flowSpeed: 44,
    flowGap: 40,
    arriveMs: 149,
    arriveScale: 1.1,
};
const FLOW_FADE = 'linear-gradient(to right,transparent,#000 14px,#000 calc(100% - 14px),transparent)';
const ARRIVE_CSS = `
@keyframes glass-search-in{from{opacity:0;scale:var(--glass-search-from,1.1);filter:blur(4px)}}
[data-glass-arrive]{animation:glass-search-in var(--glass-search-ms,149ms) cubic-bezier(.2,.9,.3,1.12)}
@keyframes glass-search-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-arrive]{animation:glass-search-fade .15s ease-out}}
`;
let arriveCss = false;
function injectArrive() {
    if (arriveCss || typeof document === 'undefined')
        return;
    arriveCss = true;
    document.head.append(kit.h('style', { 'data-liquid-glass-search': '' }, ARRIVE_CSS));
}
const fallback = {
    clear: 'border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
const lens = () => kit.s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'size-[18px] shrink-0 opacity-60' }, kit.s('circle', { cx: '11', cy: '11', r: '7' }), kit.s('path', { d: 'm20 20-3.5-3.5' }));
// Letters compare without case or accents (ç = c, İ = i), so "sik" finds "Şikâyet".
const fold = (text) => text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .toLowerCase();
/** How well a result answers what was typed: 0 = not at all. */
function rank(item, typed) {
    if (!typed)
        return 1;
    const text = fold(item.label);
    if (text.startsWith(typed))
        return 5;
    if (text.split(/[\s\-_./]+/).some((word) => word.startsWith(typed)))
        return 4;
    if (text.includes(typed))
        return 3;
    if (item.keywords?.some((word) => fold(word).includes(typed)))
        return 2;
    return 0;
}
const CHIP = 'inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pr-2.5 pl-2 text-[13px] font-medium outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0';
const ROW = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-1.5 outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-current/10 data-[pending]:opacity-60';
const EASE = 'ease-[cubic-bezier(.2,.8,.2,1)]';
const copy = (n) => (n ? n.cloneNode(true) : null);
let uid = 0;
function glassSearch(o) {
    const { gap: GAP, bodyMin: BODY_MIN, meltMs: MELT_MS } = SEARCH;
    const material = o.material ?? 'clear';
    const layersAfter = o.layersAfter ?? 2000;
    const limit = o.limit ?? 50;
    const time = () => (kit.tempoOf(o.tempo) === 'quick' ? SEARCH_QUICK : SEARCH);
    const glass = { ...input.FIELD_OPTICS, ...o.optics, dark: { ...input.FIELD_OPTICS.dark, ...o.optics?.dark } };
    let layers = o.layers;
    let placeholder = o.placeholder ?? '';
    const id = `glass-search-${++uid}`;
    // State.
    let query = '';
    let layer = o.defaultLayer ?? null;
    let remote = {};
    let waiting = 0;
    let focused = false;
    let hovered = false;
    let rested = false;
    let melting = false;
    let wasApart = false;
    let wasOpen = false;
    let leaving = false;
    let highlighted = null;
    const pending = new Set();
    let last = { rows: [], chips: [], root: true };
    let bodyHeight = 0;
    let width = 0;
    let flow = 0;
    let rows = [];
    let open = false;
    let abort = null;
    let restTimer;
    let meltTimer;
    let lastAsk = '';
    // DOM.
    if (o.arrive)
        injectArrive();
    kit.injectGlassCss();
    const root = kit.h('div', {
        'data-mo-lg': '',
        'data-glass-arrive': o.arrive ? '' : undefined,
        style: o.arrive ? { '--glass-search-from': String(SEARCH.arriveScale), '--glass-search-ms': `${SEARCH.arriveMs}ms` } : undefined,
    });
    const host = kit.h('div', { 'data-glass-host': '', 'data-state': 'closed', class: `group/glass absolute inset-x-0 top-0 h-12 cursor-text rounded-[24px] text-[16px] ${fallback[material]}` });
    const clip = kit.h('div', { class: 'absolute inset-x-0 top-0 h-12 overflow-hidden rounded-[inherit]' });
    const line = kit.h('div', { class: `flex h-12 items-center gap-2.5 pl-4 transition-[padding] ${EASE} motion-reduce:transition-none` });
    const chosenSlot = kit.h('span', { style: { display: 'contents' } });
    const room = kit.h('div', { class: 'relative h-full min-w-0 flex-1' });
    const input$1 = kit.h('input', {
        type: 'text',
        role: 'combobox',
        'aria-label': o.label,
        'aria-autocomplete': 'list',
        'aria-controls': `${id}-list`,
        'aria-expanded': 'false',
        autocomplete: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
        enterkeyhint: 'search',
        name: o.name,
        class: 'relative h-full w-full bg-transparent font-medium outline-none placeholder:text-transparent',
    });
    const ph = kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre text-current/50' });
    const sizer = kit.h('span', { class: 'invisible absolute' });
    const phText = kit.h('span', { style: { display: 'contents' } });
    ph.append(sizer, phText);
    const completionEl = kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 flex items-center overflow-hidden font-medium whitespace-pre', hidden: true });
    room.append(input$1, ph, completionEl);
    const topSlot = kit.h('span', { style: { display: 'contents' } });
    line.append(lens(), chosenSlot, room, topSlot);
    const body = kit.h('div');
    const rule = kit.h('div', { 'aria-hidden': 'true', class: 'mx-4 h-px bg-current/10' });
    const chipRow = kit.h('div', { class: 'flex gap-1.5 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none]' });
    const list = kit.h('div', { id: `${id}-list`, role: 'listbox', 'aria-label': o.label, class: 'max-h-[min(20rem,60vh)] overflow-y-auto overscroll-contain outline-none' });
    const ghost = kit.h('div', { 'aria-hidden': 'true', class: 'max-h-[min(20rem,60vh)] overflow-hidden p-1.5' });
    const emptyEl = kit.h('div', { class: 'px-4 py-6 text-center text-sm opacity-60' }, o.empty ?? 'No results');
    const status = kit.h('div', { class: 'sr-only', 'aria-live': 'polite' });
    clip.append(line, body);
    host.append(clip);
    root.append(host, status);
    const dropSlot = [];
    const layerGlass = kit.glassLayer(host, { material, tint: o.tint ?? 0.74, blur: o.blur ?? 3.5, swell: false, droplet: 'merged', restHeight: HEIGHT, optics: glass });
    const chosen = () => layers.find((l) => l.value === layer) ?? null;
    const active = () => query !== '' || chosen() !== null;
    const type = (next) => {
        query = next;
        if (input$1.value !== next)
            input$1.value = next;
        o.onQueryChange?.(next);
        ask();
        render();
    };
    const pick = (next) => {
        layer = next;
        o.onLayerChange?.(next);
        input$1.focus();
        ask();
        render();
    };
    // Layers that answer later. What one sent last stays listed until its next answer arrives.
    function ask() {
        const key = `${active()}|${query}|${layer}`;
        if (key === lastAsk)
            return;
        lastAsk = key;
        abort?.abort();
        abort = null;
        waiting = 0;
        if (!active()) {
            remote = {};
            return;
        }
        const asked = layers.filter((l) => l.search && (!layer || l.value === layer));
        if (!asked.length)
            return;
        const ctl = new AbortController();
        abort = ctl;
        waiting = asked.length;
        for (const l of asked) {
            Promise.resolve()
                .then(() => l.search(query, ctl.signal))
                .then((items) => {
                if (abort === ctl)
                    remote = { ...remote, [l.value]: items };
            }, () => { })
                .finally(() => {
                if (abort !== ctl)
                    return;
                waiting--;
                render();
            });
        }
    }
    function find() {
        if (!active())
            return { rows: [], answered: new Set() };
        const typed = fold(query.trim());
        const seen = new Set();
        const found = [];
        const only = chosen();
        for (const l of layers) {
            if (only && l !== only)
                continue;
            const own = (l.items ?? []).map((item) => ({ item, score: rank(item, typed) }));
            const sent = (remote[l.value] ?? []).map((item) => ({ item, score: Math.max(1, rank(item, typed)) }));
            for (const { item, score } of [...own, ...sent]) {
                const key = `${l.value}:${item.value}`;
                if (score <= 0 || seen.has(key))
                    continue;
                seen.add(key);
                found.push({ key, item, layer: l, score });
            }
        }
        return { rows: found.sort((a, b) => b.score - a.score).slice(0, Math.max(1, limit)), answered: new Set(found.map((row) => row.layer)) };
    }
    const rowLine = (row, rootList) => {
        const out = [
            kit.h('span', { 'aria-hidden': 'true', class: 'grid size-7 shrink-0 place-items-center [&_svg]:size-5' }, copy(row.item.icon ?? row.layer.icon)),
            kit.h('span', { class: 'min-w-0 flex-1' }, kit.h('span', { class: 'block truncate text-[15px] leading-5 font-medium' }, row.item.label), row.item.description ? kit.h('span', { class: 'block truncate text-xs leading-4 opacity-60' }, row.item.description) : null),
        ];
        if (rootList)
            out.push(kit.h('span', { class: 'shrink-0 pr-1 text-xs opacity-50' }, row.layer.label));
        return out;
    };
    const optionId = (key) => `${id}-o-${encodeURIComponent(key).replace(/%/g, '_')}`;
    function paintHighlight(scroll = false) {
        for (const el of list.children) {
            const on = el.dataset.key === highlighted;
            el.toggleAttribute('data-highlighted', on);
            el.setAttribute('aria-selected', String(on));
            if (on && scroll)
                el.scrollIntoView({ block: 'nearest' });
        }
        if (highlighted && open)
            input$1.setAttribute('aria-activedescendant', optionId(highlighted));
        else
            input$1.removeAttribute('aria-activedescendant');
    }
    function run(key) {
        const row = rows.find((r) => r.key === key);
        if (!row || row.item.disabled || pending.has(key))
            return;
        const result = o.onAction?.(row.item, row.layer);
        if (result && typeof result.then === 'function') {
            pending.add(key);
            paintRows();
            result.then(() => {
                pending.delete(key);
                type('');
            }, () => {
                pending.delete(key);
                paintRows();
            });
        }
        else
            type('');
    }
    let painted = '';
    function paintRows() {
        const sig = `${open}|${rows.map((r) => r.key).join(',')}|${[...pending].join(',')}|${!chosen()}`;
        if (sig === painted)
            return;
        painted = sig;
        list.replaceChildren();
        if (!open)
            return;
        for (const row of rows) {
            const item = kit.h('div', { id: optionId(row.key), role: 'option', 'data-key': row.key, 'data-glass-item': '', 'aria-disabled': row.item.disabled ? 'true' : undefined, 'data-disabled': row.item.disabled ? '' : undefined, 'data-pending': pending.has(row.key) ? '' : undefined, class: ROW }, ...rowLine(row, !chosen()));
            item.addEventListener('pointermove', () => {
                if (highlighted !== row.key && !row.item.disabled) {
                    highlighted = row.key;
                    paintHighlight();
                }
            });
            item.addEventListener('pointerdown', (e) => e.preventDefault());
            item.addEventListener('click', () => run(row.key));
            list.append(item);
        }
        paintHighlight();
    }
    function placeDroplets(droplets, apart) {
        const focus = `(var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}`;
        const want = droplets.map((l) => l.value).join('|');
        if (host.dataset.drops !== want) {
            host.dataset.drops = want;
            dropSlot.splice(0).forEach((b) => b.remove());
            droplets.forEach((l, i) => {
                const b = kit.h('button', {
                    type: 'button',
                    'data-glass-drop': '',
                    'aria-label': l.label,
                    title: l.label,
                    'aria-pressed': 'false',
                    style: { right: (droplets.length - 1 - i) * (HEIGHT + GAP), translate: 'var(--glass-drop-x, 0px) 0', scale: 'var(--glass-drop-size, 1)' },
                }, kit.h('span', { 'aria-hidden': 'true', 'data-glass-fallback': '', class: 'absolute inset-0 -z-10 rounded-full border border-black/10 bg-white/70 backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70' }), kit.h('span', { 'aria-hidden': 'true', class: 'grid place-items-center', style: { opacity: `clamp(0, ${focus}, 1)`, scale: `calc(${SEARCH.iconScale} + ${1 - SEARCH.iconScale} * clamp(0, ${focus}, 1))`, filter: `blur(calc((1 - clamp(0, ${focus}, 1)) * ${SEARCH.iconBlur}px))` } }, copy(l.icon)));
                b.addEventListener('click', () => pick(l.value));
                host.append(b);
                dropSlot.push(b);
            });
        }
        for (const b of dropSlot) {
            if (apart)
                b.removeAttribute('aria-hidden');
            else
                b.setAttribute('aria-hidden', 'true');
            b.tabIndex = apart ? 0 : -1;
            b.setAttribute('class', kit.tw(`absolute top-0 grid size-12 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-5 ${apart ? '' : 'pointer-events-none [[data-glass-host]:not([data-glass-ready])_&]:opacity-0'}`));
        }
    }
    let shownChips = '';
    function render() {
        const only = chosen();
        const found = find();
        rows = found.rows;
        const chips = only ? [] : layers.filter((l) => found.answered.has(l));
        const top = rows[0];
        const completion = top && query && query.length < 32 && top.item.label.length > query.length && fold(top.item.label.slice(0, query.length)) === fold(query) ? top.item.label.slice(query.length) : '';
        const loading = waiting > 0;
        open = active() && (rows.length > 0 || !loading);
        if (wasOpen !== open) {
            wasOpen = open;
            leaving = !open;
        }
        if (open)
            last = { rows, chips, root: !only };
        const shown = open ? { rows, chips, root: !only } : last;
        // The highlight: the best match, always (autoHighlight), unless the one highlighted is still listed.
        if (!highlighted || !rows.some((r) => r.key === highlighted && !r.item.disabled))
            highlighted = rows.find((r) => !r.item.disabled)?.key ?? null;
        // Droplets.
        const fit = Math.min(DROPLETS, Math.floor((width - BODY_MIN) / (HEIGHT + GAP)));
        const droplets = layers.length > 1 && fit > 1 ? layers.slice(0, fit) : [];
        const waitable = (focused || hovered) && !active() && droplets.length > 0;
        if (!waitable) {
            clearTimeout(restTimer);
            restTimer = undefined;
            rested = false;
        }
        else if (!rested && restTimer === undefined)
            restTimer = setTimeout(() => {
                restTimer = undefined;
                rested = true;
                render();
            }, Math.max(0, layersAfter));
        const apart = waitable && rested;
        if (wasApart !== apart) {
            wasApart = apart;
            melting = !apart;
            clearTimeout(meltTimer);
            if (melting)
                meltTimer = setTimeout(() => {
                    melting = false;
                    render();
                }, MELT_MS);
        }
        placeDroplets(droplets, apart);
        layerGlass?.set({ droplet: apart ? 'apart' : 'merged' });
        // The root and the host.
        root.setAttribute('class', `${kit.tw(`relative h-12 w-80 max-w-full ${open || leaving ? 'z-20' : ''}`)} ${o.className ? kit.tw(o.className) : ''}`.trim());
        host.dataset.state = open ? 'open' : 'closed';
        input$1.setAttribute('aria-expanded', String(open));
        const t = time();
        line.style.paddingRight = `${apart ? droplets.length * (HEIGHT + GAP) + 8 : 14}px`;
        line.style.transitionDuration = `${apart ? t.rowMs : t.rowBackMs}ms`;
        // The chosen layer, in the field.
        chosenSlot.replaceChildren();
        if (only) {
            const b = kit.h('button', { type: 'button', 'aria-label': only.label, 'aria-pressed': 'true', class: CHIP }, copy(only.icon), only.label);
            b.addEventListener('click', () => pick(null));
            chosenSlot.append(b);
        }
        // The placeholder: still while it fits, flowing without end while it does not.
        sizer.textContent = placeholder;
        ph.hidden = !placeholder;
        const flowing = flow && !query;
        ph.style.maskImage = ph.style.webkitMaskImage = flowing ? FLOW_FADE : '';
        const phKey = query ? '' : flow ? `flow:${flow}:${placeholder}` : `still:${placeholder}`;
        if (phText.dataset.key !== phKey) {
            phText.dataset.key = phKey;
            phText.replaceChildren();
            if (!query && flow) {
                const m = kit.h('span', { 'data-glass-marquee': '', class: 'flex w-max', style: { '--glass-marquee-duration': `${((flow + SEARCH.flowGap) / Math.max(1, SEARCH.flowSpeed)).toFixed(2)}s` } });
                for (let i = 0; i < 2; i++)
                    m.append(kit.h('span', { style: { paddingRight: SEARCH.flowGap } }, placeholder));
                phText.append(m);
            }
            else if (!query)
                phText.append(placeholder);
        }
        // The completion.
        completionEl.hidden = !completion;
        if (completion && top)
            completionEl.replaceChildren(kit.h('span', { class: 'invisible' }, query), kit.h('span', { class: 'rounded-[5px] bg-current/15' }, completion), kit.h('span', { class: 'truncate font-normal opacity-50' }, ` — ${top.layer.label}`));
        // The best match's icon, at the field's end once the field has it back.
        const topKey = open && top && !melting ? top.key : '';
        if (topSlot.dataset.key !== topKey) {
            topSlot.dataset.key = topKey;
            topSlot.replaceChildren();
            if (topKey && top)
                topSlot.append(kit.h('span', { 'aria-hidden': 'true', class: 'grid size-6 shrink-0 place-items-center [&_svg]:size-5' }, copy(top.item.icon ?? top.layer.icon)));
        }
        // The body: a rule, the chips, the list, the picture of the rows it shuts over, and the empty line.
        const parts = [];
        if (open || leaving)
            parts.push(rule);
        const chipKey = shown.chips.map((l) => l.value).join('|') + `|${open}`;
        if (chipKey !== shownChips) {
            shownChips = chipKey;
            chipRow.replaceChildren(...shown.chips.map((l) => {
                const b = kit.h('button', { type: 'button', 'data-glass-pick': '', 'aria-pressed': 'false', tabindex: open ? '0' : '-1', class: `${CHIP} whitespace-nowrap` }, copy(l.icon), l.label);
                b.addEventListener('click', () => pick(l.value));
                return b;
            }));
        }
        if ((open || leaving) && shown.chips.length > 1)
            parts.push(chipRow);
        list.setAttribute('class', kit.tw(`max-h-[min(20rem,60vh)] overflow-y-auto overscroll-contain outline-none ${open && rows.length ? 'p-1.5' : ''}`));
        parts.push(list);
        paintRows();
        if (leaving && shown.rows.length > 0) {
            ghost.replaceChildren(...shown.rows.map((row, i) => kit.h('div', { 'data-highlighted': i === 0 ? '' : undefined, class: ROW }, ...rowLine(row, shown.root))));
            parts.push(ghost);
        }
        if (open && !loading && rows.length === 0)
            parts.push(emptyEl);
        if (body.childNodes.length !== parts.length || parts.some((p, i) => body.childNodes[i] !== p))
            body.replaceChildren(...parts);
        status.textContent = open ? (rows.length ? `${rows.length} result${rows.length === 1 ? '' : 's'}` : (o.empty ?? 'No results')) : '';
        bodyHeight = body.offsetHeight;
        grow();
    }
    // The field's height rides a spring: it grows into its results once the droplets are back in,
    // and shuts over them. Written to the host on the engine's frame, before the glass draws.
    const tall = { x: HEIGHT, v: 0 };
    let goal = HEIGHT;
    let release = null;
    let frame = 0;
    let running = false;
    function grow() {
        const next = HEIGHT + (open && !melting ? bodyHeight : 0);
        if (next === goal && (running || tall.x === goal))
            return;
        goal = next;
        stop();
        const land = () => {
            tall.x = goal;
            tall.v = 0;
            host.style.height = clip.style.height = `${goal}px`;
            host.dispatchEvent(new Event('glass-measure'));
            if (!open && leaving) {
                leaving = false;
                render();
            }
        };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches)
            return land();
        const growing = Math.abs(tall.v) > 0.5;
        if (open && !growing && tall.x > HEIGHT + 0.5)
            return land();
        const shutting = !open;
        const advance = (dt) => {
            const t = time();
            const { mass, stiffness, damping } = shutting ? t.closing : t.opening;
            const m = Math.max(0.05, mass);
            const k = Math.max(1, stiffness);
            const moving = kit.stepSpring(tall, goal, { omega: Math.sqrt(k / m), zeta: Math.max(0.05, damping) / (2 * Math.sqrt(k * m)) }, Math.min(dt, 1 / 30));
            clip.style.height = host.style.height;
            host.style.height = `${Math.max(HEIGHT * 0.85, tall.x).toFixed(2)}px`;
            host.dispatchEvent(new Event('glass-measure'));
            if (!moving) {
                running = false;
                land();
            }
            return moving;
        };
        running = true;
        const engine = kit.getGlassEngine();
        if (engine) {
            let done = false;
            const off = engine.drive((dt) => !done && advance(dt));
            release = () => {
                done = true;
                off();
            };
            return;
        }
        let prev = 0;
        const tick = (now) => {
            const dt = prev ? (now - prev) / 1000 : 1 / 60;
            prev = now;
            if (advance(dt))
                frame = base.raf(tick);
        };
        frame = base.raf(tick);
    }
    function stop() {
        running = false;
        release?.();
        release = null;
        base.caf(frame);
    }
    // The results' own height and the field's width; the placeholder's room.
    const ro = new ResizeObserver(() => {
        const bh = body.offsetHeight;
        const w = host.offsetWidth;
        const f = sizer.offsetWidth > room.clientWidth + 0.5 ? sizer.offsetWidth : 0;
        if (bh === bodyHeight && w === width && f === flow)
            return;
        width = w;
        flow = f;
        render();
    });
    ro.observe(body);
    ro.observe(host);
    ro.observe(room);
    ro.observe(sizer);
    // Typing, keys, focus and the pointer.
    input$1.addEventListener('input', () => type(input$1.value));
    input$1.addEventListener('keydown', (e) => {
        const atEnd = input$1.selectionStart === query.length && input$1.selectionEnd === query.length;
        const top = rows[0];
        const completion = top && query && query.length < 32 && top.item.label.length > query.length && fold(top.item.label.slice(0, query.length)) === fold(query);
        const enabled = rows.filter((r) => !r.item.disabled);
        const at = enabled.findIndex((r) => r.key === highlighted);
        const move = (i) => {
            if (!enabled.length)
                return;
            highlighted = enabled[Math.max(0, Math.min(enabled.length - 1, i))].key;
            paintHighlight(true);
        };
        if (completion && top && ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && atEnd))) {
            e.preventDefault();
            type(top.item.label);
        }
        else if (e.key === 'ArrowDown' && open) {
            e.preventDefault();
            move(at < 0 ? 0 : at + 1 >= enabled.length ? 0 : at + 1);
        }
        else if (e.key === 'ArrowUp' && open) {
            e.preventDefault();
            move(at <= 0 ? enabled.length - 1 : at - 1);
        }
        else if ((e.key === 'Home' || e.key === 'End') && open && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            move(e.key === 'Home' ? 0 : enabled.length - 1);
        }
        else if (e.key === 'Enter' && open && highlighted) {
            e.preventDefault();
            run(highlighted);
        }
        else if (e.key === 'Backspace' && !query && chosen()) {
            e.preventDefault();
            pick(null);
        }
        else if (e.key === 'Escape' && (query || chosen())) {
            e.preventDefault();
            if (query)
                type('');
            else
                pick(null);
        }
    });
    root.addEventListener('focusin', () => {
        if (focused)
            return;
        focused = true;
        render();
    });
    root.addEventListener('focusout', (e) => {
        if (root.contains(e.relatedTarget))
            return;
        focused = false;
        render();
    });
    root.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse')
            return;
        hovered = true;
        render();
    });
    root.addEventListener('pointerleave', () => {
        hovered = false;
        render();
    });
    // A press on the field's own glass (not on a button or a result) goes to the text.
    host.addEventListener('pointerdown', (e) => {
        if (e.target instanceof Element && e.target.closest('button, input, [role="option"]'))
            return;
        e.preventDefault();
        input$1.focus();
    });
    render();
    return {
        el: root,
        input: input$1,
        query: () => query,
        setQuery: (q) => type(q),
        setPlaceholder(text) {
            placeholder = text;
            render();
        },
        setLayers(next) {
            layers = next;
            lastAsk = '';
            ask();
            render();
        },
        destroy() {
            stop();
            ro.disconnect();
            abort?.abort();
            clearTimeout(restTimer);
            clearTimeout(meltTimer);
            layerGlass?.destroy();
        },
    };
}

function readLayers(host) {
    const item = (o, icon) => {
        const label = (o.textContent || '').trim();
        const it = { value: o.getAttribute('value') ?? label, label };
        if (o.dataset.description)
            it.description = o.dataset.description;
        if (o.dataset.keywords)
            it.keywords = o.dataset.keywords.split(/[\s,]+/).filter(Boolean);
        const own = o.dataset.icon ?? icon;
        if (o.dataset.icon && own)
            it.icon = kit.glassIcon(own);
        if (o.hasAttribute('disabled'))
            it.disabled = true;
        return it;
    };
    const layers = [];
    const loose = [];
    for (const el of kit.keptElements(host)) {
        if (el.tagName === 'OPTGROUP') {
            const label = el.getAttribute('label') || 'Results';
            const icon = el.dataset.icon;
            layers.push({ value: el.dataset.value || label.toLowerCase(), label, icon: kit.glassIcon(icon || 'search'), items: Array.from(el.querySelectorAll('option')).map((o) => item(o)) });
        }
        else if (el.tagName === 'OPTION')
            loose.push(item(el));
    }
    if (loose.length)
        layers.push({ value: 'results', label: 'Results', icon: kit.glassIcon('search'), items: loose });
    return layers;
}
// The kit's demo: four layers, Files answering half a second later.
const FILES = ['Friday khutbah notes.md', 'Hajj checklist.pdf', 'Nawawi forty hadith.pdf', 'Ramadan plan.md', 'Sirah reading list.md', 'Zakat sheet.xlsx'];
function demoLayers() {
    return [
        {
            value: 'apps',
            label: 'Apps',
            icon: kit.glassIcon('grid'),
            items: [
                { value: 'calendar', label: 'Calendar', keywords: ['hijri'] },
                { value: 'maps', label: 'Maps' },
                { value: 'notes', label: 'Notes' },
                { value: 'prayer-times', label: 'Prayer times', keywords: ['salah', 'adhan'] },
                { value: 'qibla', label: 'Qibla', keywords: ['compass', 'kaaba'] },
                { value: 'quran', label: 'Quran', keywords: ['mushaf'] },
            ],
        },
        {
            value: 'files',
            label: 'Files',
            icon: kit.glassIcon('folder'),
            search: (query, signal) => new Promise((resolve) => {
                const id = setTimeout(() => resolve(FILES.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => ({ value: name, label: name, description: 'Documents' }))), 500);
                signal.addEventListener('abort', () => clearTimeout(id));
            }),
        },
        {
            value: 'people',
            label: 'People',
            icon: kit.glassIcon('users'),
            items: [
                { value: 'bilal', label: 'Bilal ibn Rabah', description: 'The first muezzin' },
                { value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' },
                { value: 'musab', label: 'Musab ibn Umayr', description: 'Envoy to Medina' },
                { value: 'umar', label: 'Umar ibn al-Khattab', description: 'Al-Faruq' },
            ],
        },
        {
            value: 'actions',
            label: 'Actions',
            icon: kit.glassIcon('zap'),
            items: [
                { value: 'new-note', label: 'New note', keywords: ['create', 'write'] },
                { value: 'sadaqah', label: 'Give sadaqah', keywords: ['charity', 'donate'] },
                { value: 'mute', label: 'Mute for prayer', keywords: ['silence', 'quiet'] },
                { value: 'night', label: 'Night mode', keywords: ['dark'] },
            ],
        },
    ];
}
function defineGlassSearch(tag = 'usa-glass-search') {
    const ctor = base.defineElement(tag, (Base) => class GlassSearch extends Base {
        constructor() {
            super(...arguments);
            this._s = null;
            this._pending = '';
        }
        static get observedAttributes() {
            return ['placeholder', 'label', 'layers-after', 'limit', 'width', 'name', 'arrive', 'tempo', 'empty'];
        }
        get value() {
            return this._s ? this._s.query() : this._pending;
        }
        set value(v) {
            if (this._s)
                this._s.setQuery(String(v));
            else
                this._pending = String(v);
        }
        mount() {
            kit.injectLg();
            const layers = readLayers(this);
            this.onCleanup(kit.tuck(this));
            const placeholder = this.str('placeholder', 'Search');
            const tempo = this.getAttribute('tempo');
            const s = glassSearch({
                layers: layers.length ? layers : demoLayers(),
                label: this.str('label', placeholder),
                placeholder,
                layersAfter: kit.numIn(this.getAttribute('layers-after'), 0, 60000, 2000),
                limit: kit.numIn(this.getAttribute('limit'), 1, 200, 50),
                arrive: this.flag('arrive'),
                empty: this.str('empty', 'No results'),
                name: this.getAttribute('name') || undefined,
                tempo: tempo ? kit.oneOf(tempo, ['default', 'quick'], 'default') : undefined,
                className: kit.ownClass(this),
                onQueryChange: (query) => this.emit('input', { query }),
                onLayerChange: (layer) => this.emit('layer', { layer }),
                onAction: (item, layer) => {
                    microKit16.tick(this, 6);
                    this.emit('select', { value: item.value, label: item.label, layer: layer.value });
                },
            });
            const width = this.getAttribute('width');
            if (width)
                s.el.style.width = width;
            if (this._pending)
                s.setQuery(this._pending);
            this._s = s;
            this.append(s.el);
            this.onCleanup(() => {
                this._pending = s.query();
                s.destroy();
                s.el.remove();
                this._s = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSearch = defineGlassSearch;
exports.glassSearch = glassSearch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-search-G8c3HIE3.cjs.map