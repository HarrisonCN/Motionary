'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var widgets_glassMenu = require('./glass-menu-Dyokys8w.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var popup = require('./popup-D22Oa8DP.cjs');
var breath = require('./breath-SXEE2Aa2.cjs');

// GlassButtonGroup (glass-button-group.tsx) for plain DOM: related actions in one body of liquid
// glass. The buttons share a single lens: point at any of them and the whole body swells, press
// one and it grows. Groups in a group keep some actions together and some apart: the outer group
// only spaces them. An item that is an icon can show its word under the pointer or the keyboard's
// focus (`reveal`): the icon stays, the word comes in beside it and the body grows with it.
// The classes, sizes and the reveal are the original's; UI SDK's Toolbar (one tab stop, the arrow
// keys, Home and End, disabled items that stay reachable, ARIA) is done here by hand.
// MIT — https://github.com/bilalgursen/liquid-glass
// The body: its padding, and its corners when stacked (an item's half height plus the padding,
// so the items sit concentric in the corners). Side by side it is a pill.
const bodies = {
    sm: { pad: 'p-0.5', stacked: 'rounded-[16px]' },
    md: { pad: 'p-1', stacked: 'rounded-[20px]' },
    lg: { pad: 'p-1', stacked: 'rounded-[24px]' },
};
// A separator in a row is half an item tall. (A share of the row's height would be none at all:
// the row has no height of its own to take a share of.)
const rules = { sm: 'h-3.5', md: 'h-4', lg: 'h-5' };
const items = {
    sm: 'h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5',
    md: 'h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4',
    lg: 'h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]',
};
// An item's padding at each end (px), as `items` has it: an item with `reveal` goes between none and this.
const pads = { sm: 12, md: 14, lg: 18 };
/** The space between an item's icon and its word (px), as `items` has it. */
const gaps = { sm: 6, md: 8, lg: 8 };
/** How long a word a finger brought stays after the finger has lifted (ms). */
const TOUCH_HOLD = 1200;
// The glass sizes its shadow by its height. A stack is several items tall: bring the shadow
// back to about one item's.
const STACKED = { shadowOffset: 0.35, shadowSoftness: 0.35 };
// Tinted glass with no `bg-*` class of your own is white, in light and dark.
const WHITE = 'bg-white text-neutral-900';
// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
function item(c, ctx) {
    const { size } = ctx;
    // No fill of its own, under the pointer either: the glass answers for the whole group.
    const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`;
    const opening = c.reveal !== undefined;
    // An icon whose word comes in beside it (`reveal`): square at rest, with its padding once open
    // (or wherever the page keeps the word shown, `--glass-open`).
    const shape = opening ? `transition-[padding] ${kit.GLASS_REVEAL}` : '';
    const el = kit.h('button', { type: 'button', 'data-glass-group-item': '', class: `${classes} ${shape} ${c.class ?? ''}` });
    const disabled = ctx.disabled || !!c.disabled;
    if (disabled) {
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('data-disabled', '');
    }
    if (c.label)
        el.setAttribute('aria-label', c.label);
    el.setAttribute('data-orientation', ctx.vertical ? 'vertical' : 'horizontal');
    if (c.onClick)
        el.addEventListener('click', (e) => {
            if (el.getAttribute('aria-disabled') === 'true')
                return;
            c.onClick(e);
        });
    if (!opening) {
        el.append(...c.content);
        c.ref?.(el);
        return el;
    }
    // The body grows with it and the bodies beside it are pushed along, so their glass follows.
    if (!c.label)
        el.setAttribute('aria-label', c.reveal);
    el.style.setProperty('--glass-gap', `${gaps[size]}px`);
    let open = false;
    let closing = 0;
    const icon = c.content.length === 1 && typeof c.content[0] !== 'string' ? c.content[0] : kit.h('span', { class: 'inline-flex items-center' }, ...c.content);
    const face = kit.glassReveal(c.reveal, icon, false, true);
    el.append(face.el);
    const paint = () => (el.style.paddingInline = `calc(${pads[size]}px * max(var(--glass-open, 0), ${open ? 1 : 0}))`);
    paint();
    const turn = (next, after = 0) => {
        clearTimeout(closing);
        const go = () => {
            open = next;
            face.set(next);
            paint();
            kit.followGlass(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el);
        };
        if (after)
            closing = window.setTimeout(go, after);
        else
            go();
    };
    el.addEventListener('pointerenter', () => turn(true));
    // (A finger leaves as it lifts: the word stays a moment, long enough to be read.)
    el.addEventListener('pointerleave', (e) => turn(false, e.pointerType === 'touch' ? TOUCH_HOLD : 0));
    el.addEventListener('focus', () => el.matches(':focus-visible') && turn(true));
    el.addEventListener('blur', () => turn(false));
    ctx.cleanups.push(() => {
        clearTimeout(closing);
        face.destroy();
    });
    c.ref?.(el);
    return el;
}
/** A hairline between two items. It turns with the group. */
function separator(c, ctx) {
    return kit.h('span', {
        role: 'separator',
        'aria-orientation': ctx.vertical ? 'horizontal' : 'vertical',
        class: `shrink-0 bg-current opacity-20 ${ctx.vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[ctx.size]} w-px`} ${c.class ?? ''}`,
    });
}
/** Text that is not a button: a unit, a count, a label for the items next to it. */
function text(c, ctx) {
    return kit.h('span', { class: `inline-flex shrink-0 items-center justify-center ${items[ctx.size]} font-medium opacity-70 ${c.class ?? ''}` }, ...c.content);
}
function body(o, cleanups, nested, parentDisabled, mounts) {
    const orientation = o.orientation ?? 'horizontal';
    const vertical = orientation === 'vertical';
    const size = o.size ?? 'md';
    const material = o.material ?? 'tinted';
    const own = o.class ?? '';
    const disabled = parentDisabled || !!o.disabled;
    // A group of groups is only a row (or a stack) with space between them: each inner group
    // is its own body of glass, so some actions sit together and some apart.
    if (o.children.some((c) => c.kind === 'group')) {
        const el = kit.h('div', { class: `inline-flex shrink-0 gap-2 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${own}` });
        for (const c of o.children)
            if (c.kind === 'group')
                el.append(body(c, cleanups, true, disabled, mounts));
        if (o.tempo)
            el.setAttribute('data-glass-tempo', o.tempo);
        frame(el, nested, orientation, disabled, o);
        return el;
    }
    const white = material === 'tinted' && !/(^|\s)!?bg-/.test(own) ? WHITE : '';
    // Any `rounded-*` class of your own replaces the group's corners.
    const corners = /(^|\s)!?rounded-/.test(own) ? '' : vertical ? bodies[size].stacked : 'rounded-full';
    const el = kit.h('div', {
        'data-glass-host': '',
        class: `inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${bodies[size].pad} font-semibold whitespace-nowrap select-none ${fallback[material]} ${white} ${own}`,
    });
    if (o.className)
        el.className += ` ${o.className}`;
    if (o.tempo)
        el.setAttribute('data-glass-tempo', o.tempo);
    if (o.menu && material === 'tinted')
        el.setAttribute('data-glass-fill', '');
    frame(el, nested, orientation, disabled, o);
    const ctx = { size, vertical, disabled, cleanups };
    let opener = null;
    for (const c of o.children) {
        if (c.kind === 'item') {
            const b = item(c, ctx);
            if (c.menu)
                opener = b;
            el.append(b);
        }
        else if (c.kind === 'separator')
            el.append(separator(c, ctx));
        else if (c.kind === 'text')
            el.append(text(c, ctx));
    }
    // The glass layer must be the host's first child.
    if (o.menu && opener) {
        const m = widgets_glassMenu.glassMenu({ kind: 'menu', ...o.menu, trigger: opener, anchorHost: el });
        cleanups.push(popup.popupAnchor(m.popup, el), () => m.destroy());
        // (The menu's list goes beside the group, once the group is in its row.)
        mounts.push(() => el.parentNode && !m.content.parentNode && el.after(m.content));
    }
    else {
        const layer = kit.glassLayer(el, { material, tint: o.tint, optics: vertical ? STACKED : undefined });
        if (layer)
            cleanups.push(() => layer.destroy());
    }
    return el;
}
/** The group's element: the toolbar itself, or a group of the toolbar it is nested in. */
function frame(el, nested, orientation, disabled, o) {
    el.setAttribute('role', nested ? 'group' : 'toolbar');
    if (!nested) {
        el.setAttribute('aria-orientation', orientation);
        el.setAttribute('data-orientation', orientation);
    }
    if (disabled)
        el.setAttribute('data-disabled', '');
    if (o.label)
        el.setAttribute('aria-label', o.label);
}
/** UI SDK's Toolbar: one tab stop for all of it, the arrow keys (Home and End too) move between its items. */
function toolbar(root, vertical, loop) {
    const all = () => Array.from(root.querySelectorAll('[data-glass-group-item]'));
    let stop = null;
    const sync = () => {
        const list = all();
        if (!stop || !list.includes(stop))
            stop = list[0] ?? null;
        for (const el of list)
            el.tabIndex = el === stop ? 0 : -1;
    };
    sync();
    const onFocus = (e) => {
        const t = e.target.closest('[data-glass-group-item]');
        if (t && root.contains(t)) {
            stop = t;
            sync();
        }
    };
    const onKey = (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey)
            return;
        const list = all();
        const at = list.indexOf(document.activeElement);
        if (at < 0)
            return;
        const rtl = getComputedStyle(root).direction === 'rtl';
        const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
        const on = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
        let to = -1;
        if (e.key === on)
            to = at + 1 < list.length ? at + 1 : loop ? 0 : at;
        else if (e.key === back)
            to = at > 0 ? at - 1 : loop ? list.length - 1 : at;
        else if (e.key === 'Home')
            to = 0;
        else if (e.key === 'End')
            to = list.length - 1;
        else
            return;
        e.preventDefault();
        list[to]?.focus();
    };
    root.addEventListener('focusin', onFocus);
    root.addEventListener('keydown', onKey);
    return () => {
        root.removeEventListener('focusin', onFocus);
        root.removeEventListener('keydown', onKey);
    };
}
function glassButtonGroup(o) {
    const cleanups = [];
    const mounts = [];
    const el = body(o, cleanups, false, false, mounts);
    mounts.forEach((f) => f());
    el.setAttribute('data-mo-lg', '');
    if (o.className && !el.hasAttribute('data-glass-host'))
        el.className += ` ${o.className}`;
    cleanups.push(toolbar(el, o.orientation === 'vertical', o.loop ?? true));
    return {
        el,
        place: () => mounts.forEach((f) => f()),
        destroy() {
            cleanups.forEach((f) => f());
            el.remove();
        },
    };
}

/** The words of a button, without its icon. */
const words = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
function fromChildren(sources, select) {
    const out = [];
    for (const s of sources) {
        const tag = s.tagName;
        if (tag === 'HR')
            out.push({ kind: 'separator', class: s.getAttribute('class') ?? undefined });
        else if (tag === 'BUTTON' || tag === 'A') {
            const text = words(s);
            const named = s.getAttribute('data-icon');
            const icon = named ? (kit.hugeicon(named) ?? kit.glassIcon(named)) : null;
            const reveal = s.getAttribute('data-reveal') ?? undefined;
            const menu = s.getAttribute('data-menu');
            const label = s.getAttribute('aria-label') ?? (icon && reveal === undefined && !text ? named : undefined);
            out.push({
                kind: 'item',
                content: reveal !== undefined ? [icon ?? kit.h('span', {}, text)] : [...(icon ? [icon] : []), ...(text ? [text] : [])],
                reveal,
                label,
                class: s.getAttribute('class') ?? undefined,
                disabled: s.hasAttribute('disabled'),
                menu: menu === '' ? true : undefined,
                onClick: (e) => {
                    if (menu === '')
                        return;
                    if (menu) {
                        let m = null;
                        try {
                            m = document.querySelector(menu);
                        }
                        catch {
                            m = null;
                        }
                        if (m && typeof m.openFrom === 'function')
                            m.openFrom(e.currentTarget);
                        return;
                    }
                    select(s.getAttribute('value') ?? (text || reveal || label || ''), text || reveal || label || '', s);
                },
            });
        }
        else if (tag === 'DIV') {
            const kids = Array.from(s.children);
            const list = kids.find((k) => k.tagName === 'MENU');
            out.push({
                kind: 'group',
                material: kit.oneOf(s.getAttribute('data-material'), ['tinted', 'clear'], 'tinted'),
                class: s.getAttribute('class') ?? undefined,
                children: fromChildren(kids.filter((k) => k !== list), select),
                menu: list ? { nodes: widgets_glassMenu.fillMenu(Array.from(list.children)), align: kit.oneOf(list.getAttribute('data-align'), ['start', 'center', 'end'], 'end') } : undefined,
            });
        }
        else if (tag !== 'MENU')
            out.push({ kind: 'text', content: Array.from(s.childNodes).map((n) => n.cloneNode(true)), class: s.getAttribute('class') ?? undefined });
    }
    return out;
}
/** The docs' first demo: a message's actions, nested groups, over the fine grid. */
function basic() {
    const group = glassButtonGroup({
        label: 'Message',
        children: [
            { kind: 'group', class: 'bg-neutral-900 text-white', children: [{ kind: 'item', reveal: 'Back', content: [kit.hugeicon('arrowleft02')] }] },
            {
                kind: 'group',
                children: [
                    { kind: 'item', reveal: 'Archive', class: '@min-[440px]:[--glass-open:1]', content: [kit.hugeicon('archive')] },
                    { kind: 'item', reveal: 'Report', class: '@min-[440px]:[--glass-open:1]', content: [kit.hugeicon('flag02')] },
                ],
            },
            { kind: 'group', material: 'clear', children: [{ kind: 'item', reveal: 'Snooze', content: [kit.hugeicon('clock01')] }] },
            {
                kind: 'group',
                children: [{ kind: 'item', label: 'More', class: 'px-0', menu: true, content: [kit.hugeicon('ellipsis')] }],
                menu: {
                    align: 'end',
                    nodes: [
                        { kind: 'item', label: [kit.hugeicon('mailopen'), 'Mark as read'] },
                        { kind: 'item', label: [kit.hugeicon('tag01'), 'Add label'] },
                        { kind: 'item', label: [kit.hugeicon('belloff'), 'Mute thread'] },
                        { kind: 'separator' },
                        { kind: 'item', destructive: true, label: [kit.hugeicon('delete02'), 'Delete'] },
                    ],
                },
            },
        ],
    });
    const el = kit.h('div', { 'data-mo-lg': '', class: '@container relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, kit.demoGrid(13, 7), group.el);
    return { el, groups: [group] };
}
/** The docs' second demo: a split button, text that is not a button, and the three sizes. */
function split() {
    const follow = glassButtonGroup({
        size: 'lg',
        class: 'bg-blue-600 text-white',
        children: [
            { kind: 'item', content: ['Follow'] },
            { kind: 'separator' },
            { kind: 'item', label: 'Follow options', content: [kit.hugeicon('chevrondown')] },
        ],
    });
    const branch = glassButtonGroup({
        size: 'lg',
        class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
        children: [
            { kind: 'text', content: [kit.hugeicon('gitbranch'), 'main'] },
            { kind: 'separator' },
            { kind: 'item', content: [kit.hugeicon('copy'), 'Copy'] },
        ],
    });
    const sizes = ['sm', 'md', 'lg'].map((size) => glassButtonGroup({
        size,
        class: 'bg-emerald-600 text-white',
        children: [
            { kind: 'item', content: ['Cut'] },
            { kind: 'item', content: ['Copy'] },
            { kind: 'item', content: ['Paste'] },
        ],
    }));
    const el = kit.h('div', { 'data-mo-lg': '', class: 'flex flex-col items-center gap-10' }, kit.h('div', { class: 'flex flex-wrap items-center justify-center gap-4' }, follow.el, branch.el), kit.h('div', { class: 'flex flex-wrap items-center justify-center gap-4' }, ...sizes.map((g) => g.el)));
    return { el, groups: [follow, branch, ...sizes] };
}
/** The docs' third demo: a stacked group, the zoom control of a map drawn in flat colour. */
function vertical() {
    let zoom = 3;
    const label = kit.h('span', { class: 'absolute top-12 left-12 text-sm font-semibold text-stone-500 dark:text-stone-400' }, 'Zoom 3');
    const buttons = { in: null, out: null };
    const turn = (b, off) => {
        if (!b)
            return;
        if (off) {
            b.setAttribute('aria-disabled', 'true');
            b.setAttribute('data-disabled', '');
        }
        else {
            b.removeAttribute('aria-disabled');
            b.removeAttribute('data-disabled');
        }
    };
    const set = (next) => {
        zoom = next;
        label.textContent = `Zoom ${zoom}`;
        turn(buttons.in, zoom === 5);
        turn(buttons.out, zoom === 1);
    };
    const group = glassButtonGroup({
        label: 'Map',
        orientation: 'vertical',
        size: 'lg',
        children: [
            { kind: 'item', label: 'Zoom in', class: 'px-0', content: [kit.hugeicon('plus')], ref: (b) => (buttons.in = b), onClick: () => set(zoom + 1) },
            { kind: 'item', label: 'Zoom out', class: 'px-0', content: [kit.hugeicon('minus')], ref: (b) => (buttons.out = b), onClick: () => set(zoom - 1) },
            { kind: 'separator' },
            { kind: 'item', label: 'My location', class: 'px-0', content: [kit.hugeicon('locatefixed')] },
        ],
    });
    set(zoom);
    const map = kit.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10' }, kit.h('span', { class: 'absolute top-0 right-0 h-28 w-56 bg-sky-400 dark:bg-sky-700' }), kit.h('span', { class: 'absolute right-24 bottom-0 h-36 w-40 bg-emerald-400 dark:bg-emerald-700' }), kit.h('span', { class: 'absolute top-8 left-8 h-24 w-40 rounded-xl bg-stone-300 dark:bg-stone-700' }), kit.h('span', { class: 'absolute bottom-8 left-8 h-28 w-28 rounded-xl bg-stone-300 dark:bg-stone-700' }), kit.h('span', { class: 'absolute bottom-8 left-44 h-28 w-24 rounded-xl bg-amber-300 dark:bg-amber-600' }), kit.h('span', { class: 'absolute inset-x-0 top-36 h-5 bg-white dark:bg-stone-600' }), kit.h('span', { class: 'absolute inset-y-0 right-16 w-5 bg-white dark:bg-stone-600' }), label);
    const el = kit.h('div', { 'data-mo-lg': '', class: 'relative isolate flex h-80 w-full max-w-xl items-center justify-end overflow-hidden rounded-3xl bg-stone-200 pr-8 dark:bg-stone-800' }, map, group.el);
    return { el, groups: [group] };
}
function defineGlassButtonGroup(tag = 'usa-glass-button-group') {
    const ctor = base.defineElement(tag, (Base) => class GlassButtonGroup extends Base {
        static get observedAttributes() {
            return ['label', 'orientation', 'size', 'material', 'color', 'disabled', 'loop', 'demo'];
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const sources = kit.keptElements(this);
            this.onCleanup(kit.tuck(this));
            const demo = kit.oneOf(this.getAttribute('demo'), ['basic', 'split', 'vertical', 'none'], sources.length ? 'none' : 'basic');
            let built;
            if (demo === 'basic')
                built = basic();
            else if (demo === 'split')
                built = split();
            else if (demo === 'vertical')
                built = vertical();
            else {
                const select = (value, label, source) => {
                    microKit16.tick(this, 6);
                    this.emit('select', { value, label });
                    source.click?.();
                };
                const o = {
                    label: this.getAttribute('label') ?? undefined,
                    orientation: kit.oneOf(this.getAttribute('orientation'), ['horizontal', 'vertical'], 'horizontal'),
                    size: kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                    material: kit.oneOf(this.getAttribute('material'), ['tinted', 'clear'], 'tinted'),
                    disabled: this.flag('disabled'),
                    loop: this.getAttribute('loop') !== 'false',
                    className: kit.ownClass(this),
                    children: fromChildren(sources, select),
                };
                const group = glassButtonGroup(o);
                built = { el: group.el, groups: [group] };
            }
            this.append(built.el);
            for (const g of built.groups)
                g.place();
            const color = this.getAttribute('color');
            if (color && demo === 'none') {
                for (const body of [built.el, ...built.el.querySelectorAll('[data-glass-host]')]) {
                    if (!body.hasAttribute('data-glass-host'))
                        continue;
                    body.style.backgroundColor = color;
                    body.style.color = '#fff';
                }
            }
            this.onCleanup(() => {
                for (const g of built.groups)
                    g.destroy();
                built.el.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassButtonGroup = defineGlassButtonGroup;
exports.glassButtonGroup = glassButtonGroup;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/glass-button-group-B5v3YioM.cjs.map