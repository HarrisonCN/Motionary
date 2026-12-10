'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glassKit33 = require('./glass-kit-33-C9mm2MTn.cjs');
var card = require('./card-Cw7e7qof.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var headless = require('./headless-DnAUj626.cjs');
var popup = require('./popup-D22Oa8DP.cjs');

// GlassMenu (glass-menu.tsx) and GlassDropdownMenu (glass-dropdown-menu.tsx) for plain DOM. A
// menu's button grows into the menu (`grow`); a dropdown's list swells out of its button on a neck
// (`stretch`) or, with `over`, the button itself unfolds into it (`morph`). The classes are the
// originals'; the behaviour UI SDK's Menu gives them there is headless.ts here.
// MIT — https://github.com/bilalgursen/liquid-glass
/** One row of the menu: an action, a checkbox, a radio or the trigger of a submenu. */
const ROW = 'relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 [&_svg]:size-4 [&_svg]:shrink-0';
const DESTRUCTIVE = 'data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400';
/** The surface's own words: the menu's, and a submenu's. */
const SURFACE = 'min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
const TRIGGER = 'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0';
const SUB_CARD = 'overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-100 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! data-[glass-tone=dark]:[&_[data-destructive]]:text-red-400';
const svg = (strokeWidth, child, className) => kit.s('svg', { 'aria-hidden': 'true', ...(className ? { class: className } : {}), viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': String(strokeWidth), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, child);
const textOf = (label) => label
    .map((c) => (typeof c === 'string' ? c : c.textContent || ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
const ITEM = '[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio]';
function glassMenu(o) {
    const kind = o.kind ?? 'menu';
    const dropdown = kind === 'dropdown';
    const popup$1 = popup.glassPopup(dropdown ? { opening: o.over ? 'morph' : 'stretch', from: o.from ?? 'top', tempo: o.tempo } : { opening: 'grow', tempo: o.tempo });
    const id = headless.uid('glass-menu');
    const cleanups = [];
    // ---- the trigger
    let trigger = o.trigger;
    if (!trigger) {
        const size = dropdown ? 'h-10 text-sm font-semibold' : 'h-12 text-[15px] font-medium';
        const label = o.label ?? [];
        trigger = kit.h('button', { type: 'button', 'data-glass-host': '', 'data-mo-lg': '', class: `${TRIGGER} ${size} ${o.triggerClass ?? ''}`, ...(o.triggerAttrs ?? {}) }, 
        // One element: the label goes with the glass (dropdown `over`: and comes back letter by letter).
        kit.h('span', { class: 'inline-flex items-center gap-[inherit]' }, ...(dropdown && o.over ? popup.spellLabel(label) : label)));
        if (o.disabled)
            trigger.disabled = true;
    }
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${id}-content`);
    const anchorHost = o.anchorHost ?? trigger;
    if (!o.anchorHost)
        cleanups.push(popup.popupAnchor(popup$1, trigger));
    // ---- the content
    const centered = dropdown && o.over === 'center';
    const sideOffset = o.sideOffset ?? (dropdown ? (o.over ? 0 : 12) : 8);
    const overClass = dropdown && o.over && o.sideOffset === undefined ? (centered ? popup.OVER_CENTER : popup.OVER_EDGE) : '';
    const content = kit.h('div', {
        id: `${id}-content`,
        role: 'menu',
        tabindex: '-1',
        'aria-labelledby': trigger.id || (trigger.id = `${id}-trigger`),
        'data-glass-popup': '',
        'data-glass-skip': '',
        'data-mo-lg': '',
        class: `group/glass ${SURFACE} ${overClass} ${o.contentClass ?? ''}`,
    });
    const root = build(o.nodes, true);
    root.list.setAttribute('data-glass-list', '');
    content.append(root.list);
    cleanups.push(popup.popupSurface(popup$1, content));
    // (In the top layer; kept beside the control so the page's own font and colour reach it.)
    anchorHost.after(content);
    const pop = headless.layer(content, {
        anchor: () => anchorHost,
        placement: () => ({ side: centered ? 'bottom' : (o.side ?? 'bottom'), align: o.align ?? (dropdown ? 'center' : 'start'), sideOffset, alignOffset: o.alignOffset ?? 0 }),
        inside: () => [trigger],
        onOpenChange(open, reason) {
            trigger.setAttribute('aria-expanded', String(open));
            trigger.toggleAttribute('data-popup-open', open);
            if (!open) {
                nav.highlight(null, false);
                if (reason !== 'outside' || content.contains(document.activeElement))
                    trigger.focus({ preventScroll: true });
            }
        },
    });
    const nav = navOf(root, pop, content);
    const show = (how) => {
        pop.show(how === 'pointer' ? 'trigger' : 'key');
        if (how === 'first')
            nav.first();
        else if (how === 'last')
            nav.last();
        else
            nav.highlight(null);
    };
    cleanups.push(headless.control(trigger, (open, reason) => (open ? show(reason === 'key' ? 'first' : 'pointer') : pop.hide('trigger')), () => pop.open, (key) => (pop.open ? null : show(key === 'ArrowUp' ? 'last' : 'first'))));
    // ---- rows
    function build(nodes, top) {
        const list = kit.h('div', { class: 'flex flex-col' });
        const subs = [];
        let place = 0;
        const queue = (el) => {
            if (dropdown && top)
                el.style.setProperty('--glass-i', String(place++));
        };
        const rowOf = (node, into) => {
            switch (node.kind) {
                case 'item': {
                    const text = textOf(node.label);
                    const row = kit.h(node.href ? 'a' : 'div', {
                        role: 'menuitem',
                        tabindex: '-1',
                        'data-label': text,
                        'data-value': node.value ?? text,
                        ...(node.href ? { href: node.href } : {}),
                        ...(node.destructive ? { 'data-destructive': '' } : {}),
                        ...(node.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}),
                        ...(node.shortcut ? { 'aria-keyshortcuts': node.shortcut } : {}),
                        class: `${ROW} ${DESTRUCTIVE}`,
                    }, ...node.label, node.shortcutText ? kit.h('span', { 'aria-hidden': 'true', class: 'ml-auto pl-6 text-[13px] font-normal tracking-wide opacity-50' }, node.shortcutText) : null);
                    queue(row);
                    into.append(row);
                    return;
                }
                case 'checkbox': {
                    const text = textOf(node.label);
                    const mark = kit.h('span', { class: 'ml-auto pl-4' }, svg(2.4, kit.s('path', { d: 'M5 12.5l4.5 4.5L19 7.5' })));
                    const row = kit.h('div', { role: 'menuitemcheckbox', tabindex: '-1', 'data-glass-item': '', 'data-label': text, 'data-value': node.value ?? text, ...(node.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}), class: ROW }, ...node.label);
                    const paint = (on) => {
                        row.setAttribute('aria-checked', String(on));
                        row.toggleAttribute('data-checked', on);
                        row.toggleAttribute('data-unchecked', !on);
                        if (on)
                            row.append(mark);
                        else
                            mark.remove();
                    };
                    paint(!!node.checked);
                    row._paint = paint;
                    queue(row);
                    into.append(row);
                    return;
                }
                case 'radio': {
                    const group = kit.h('div', { role: 'group', 'data-radio': node.name, class: 'flex flex-col' });
                    for (const it of node.items) {
                        const text = textOf(it.label);
                        const row = kit.h('div', { role: 'menuitemradio', tabindex: '-1', 'data-glass-item': '', 'data-label': text, 'data-value': it.value, ...(it.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}), class: ROW }, ...it.label);
                        queue(row);
                        group.append(row);
                    }
                    paintRadio(group, node.value ?? null);
                    into.append(group);
                    return;
                }
                case 'group': {
                    const gid = headless.uid('glass-menu-group');
                    const group = kit.h('div', { role: 'group', class: 'flex flex-col', ...(node.label ? { 'aria-labelledby': gid } : {}) });
                    if (node.label)
                        group.append(kit.h('div', { id: gid, class: 'px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none' }, node.label));
                    for (const c of node.children)
                        rowOf(c, group);
                    into.append(group);
                    return;
                }
                case 'label':
                    into.append(kit.h('div', { role: 'presentation', class: 'px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none' }, node.text));
                    return;
                case 'separator': {
                    const sep = kit.h('div', { role: 'separator', ...(dropdown ? { 'data-glass-item': '' } : {}), class: 'mx-3.5 my-1 h-px shrink-0 bg-current/15' });
                    queue(sep);
                    into.append(sep);
                    return;
                }
                case 'sub': {
                    const text = textOf(node.label);
                    const row = kit.h('div', { role: 'menuitem', tabindex: '-1', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-glass-item': '', 'data-label': text, class: `${ROW} data-[open]:bg-current/10` }, ...node.label, svg(2, kit.s('path', { d: 'M9 6l6 6-6 6' }), 'ml-auto opacity-50 rtl:-scale-x-100'));
                    queue(row);
                    into.append(row);
                    const built = build(node.children, false);
                    // The submenu: a card of the same glass beside its row. It fades in where it lies, and out again.
                    const card$1 = card.glassCard({ ...popup.SURFACE_CARD, className: kit.tw(`${SURFACE} ${SUB_CARD}`) });
                    card$1.el.setAttribute('role', 'menu');
                    card$1.el.setAttribute('tabindex', '-1');
                    card$1.el.setAttribute('data-glass-skip', '');
                    card$1.el.append(built.list);
                    document.body.append(card$1.el);
                    const sub = {
                        trigger: row,
                        card: card$1,
                        built,
                        layer: headless.layer(card$1.el, {
                            anchor: () => row,
                            placement: () => ({ side: 'right', align: 'start', sideOffset: 14, alignOffset: -6 }),
                            inside: () => [row],
                            onOpenChange(open, reason) {
                                row.setAttribute('aria-expanded', String(open));
                                row.toggleAttribute('data-open', open);
                                if (!open) {
                                    sub.nav.highlight(null, false);
                                    if (reason === 'escape' || reason === 'key')
                                        row.focus({ preventScroll: true });
                                }
                            },
                        }),
                        nav: null,
                    };
                    sub.nav = navOf(built, sub.layer, card$1.el, sub);
                    subs.push(sub);
                    return;
                }
            }
        };
        for (const n of nodes)
            rowOf(n, list);
        return { list, subs };
    }
    function paintRadio(group, value) {
        for (const row of group.querySelectorAll('[role=menuitemradio]')) {
            const on = row.getAttribute('data-value') === value;
            row.setAttribute('aria-checked', String(on));
            row.toggleAttribute('data-checked', on);
            row.toggleAttribute('data-unchecked', !on);
            const mark = row.querySelector('[data-indicator]');
            if (on && !mark)
                row.append(kit.h('span', { 'data-indicator': '', class: 'ml-auto pl-4' }, kit.h('span', { 'aria-hidden': 'true', class: 'block size-2 rounded-full bg-current' })));
            if (!on)
                mark?.remove();
        }
    }
    function navOf(built, own, home, parent) {
        // (A submenu's rows are in its own card, in the top layer: never among these.)
        const items = () => Array.from(built.list.querySelectorAll(ITEM));
        const subOf = (row) => built.subs.find((s) => s.trigger === row);
        let hover;
        const openSub = (sub, focusFirst) => {
            for (const other of built.subs)
                if (other !== sub)
                    other.layer.hide('parent');
            sub.layer.show(focusFirst ? 'key' : 'hover');
            if (focusFirst)
                sub.nav.first();
        };
        const nav = headless.roving(built.list, {
            items,
            loop: true,
            focusHome: home,
            pick(item, ev) {
                const sub = subOf(item);
                if (sub)
                    return openSub(sub, true);
                const role = item.getAttribute('role');
                const value = item.getAttribute('data-value') ?? '';
                if (role === 'menuitemcheckbox') {
                    const on = item.getAttribute('aria-checked') !== 'true';
                    item._paint?.(on);
                    o.onCheckedChange?.(value, on);
                    return;
                }
                if (role === 'menuitemradio') {
                    const group = item.closest('[data-radio]');
                    paintRadio(group, value);
                    o.onRadioChange?.(group.getAttribute('data-radio') ?? '', value);
                    return;
                }
                o.onSelect?.(value, item.getAttribute('data-label') ?? '');
                pop.hide('pick');
                // (A link's own click goes where it points; a key goes there too.)
                if (item instanceof HTMLAnchorElement && item.href && ev.type === 'keydown')
                    location.assign(item.href);
            },
            keys(ev, current) {
                if (ev.key === 'Tab') {
                    pop.hide('focus');
                    return false;
                }
                if (ev.key === 'ArrowRight') {
                    const sub = subOf(current);
                    if (sub) {
                        ev.preventDefault();
                        openSub(sub, true);
                        return true;
                    }
                }
                if (ev.key === 'ArrowLeft' && parent) {
                    ev.preventDefault();
                    own.hide('key');
                    return true;
                }
                return false;
            },
        });
        // A pointer over a submenu's row opens it after a moment; over another row, the open one closes.
        built.list.addEventListener('pointermove', (ev) => {
            if (ev.pointerType === 'touch')
                return;
            const row = ev.target instanceof Element ? ev.target.closest(ITEM) : null;
            if (!row)
                return;
            const sub = subOf(row);
            clearTimeout(hover);
            if (sub && !sub.layer.open)
                hover = setTimeout(() => openSub(sub, false), 100);
            else if (!sub)
                hover = setTimeout(() => built.subs.forEach((s) => s.layer.hide('parent')), 100);
        });
        return nav;
    }
    return {
        trigger,
        content,
        popup: popup$1,
        open: () => show('pointer'),
        close: () => pop.hide('api'),
        destroy() {
            const subsOf = (b) => b.subs.flatMap((s) => [s, ...subsOf(s.built)]);
            for (const sub of subsOf(root)) {
                sub.nav.destroy();
                sub.layer.destroy();
                sub.card.destroy();
                sub.card.el.remove();
            }
            nav.destroy();
            pop.destroy();
            for (const off of cleanups)
                off();
            content.remove();
        },
    };
}

const apple = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
const HEADING = 'p,h1,h2,h3,h4,h5,h6,[data-label]';
/** A row's children: its `data-icon`, then its text. */
function rowLabel(s) {
    const icon = kit.glassIcon(s.dataset?.icon);
    const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
    return icon ? [icon, text] : [text];
}
/**
 * Menu rows from plain markup: `<button>` (or `<a href>`) items with `value`, `data-icon`, `data-shortcut="Mod+S"`,
 * `data-destructive`, `disabled`; `<button data-check data-checked>` check items; a `<div data-radio="name">` of
 * buttons for one choice (`data-checked` marks it); `<p>` or `[data-label]` headings; `<hr>` lines;
 * `<details><summary>Move to</summary>…</details>` for a submenu; and `<div data-group="Label">…</div>` for a labelled
 * group.
 */
function fillMenu(sources) {
    const mac = apple();
    const out = [];
    for (const s of sources) {
        const tag = s.tagName;
        const disabled = s.hasAttribute('disabled') || s.getAttribute('aria-disabled') === 'true';
        const value = s.getAttribute('value') ?? undefined;
        if (tag === 'HR')
            out.push({ kind: 'separator' });
        else if (tag === 'DETAILS') {
            const summary = s.querySelector(':scope > summary');
            out.push({ kind: 'sub', label: summary ? rowLabel(summary) : ['More'], children: fillMenu(Array.from(s.children).filter((c) => c.tagName !== 'SUMMARY')) });
        }
        else if (s.hasAttribute('data-radio')) {
            const items = Array.from(s.children).filter((b) => b.tagName !== 'HR' && !b.matches(HEADING));
            const checked = items.find((b) => b.hasAttribute('data-checked') || b.hasAttribute('checked'));
            const heading = Array.from(s.children).find((b) => b.matches(HEADING));
            const radio = {
                kind: 'radio',
                name: s.getAttribute('data-radio') || '',
                value: checked ? (checked.getAttribute('value') ?? (checked.textContent || '').trim()) : undefined,
                items: items.map((b) => ({ label: rowLabel(b), value: b.getAttribute('value') ?? (b.textContent || '').trim(), disabled: b.hasAttribute('disabled') })),
            };
            out.push(heading ? { kind: 'group', label: (heading.textContent || '').trim(), children: [radio] } : radio);
        }
        else if (s.hasAttribute('data-group')) {
            out.push({ kind: 'group', label: s.getAttribute('data-group') || undefined, children: fillMenu(Array.from(s.children)) });
        }
        else if (s.matches(HEADING) && tag !== 'BUTTON')
            out.push({ kind: 'label', text: (s.textContent || '').trim() });
        else if (tag === 'BUTTON' || tag === 'A' || s.hasAttribute('value')) {
            if (s.hasAttribute('data-check'))
                out.push({ kind: 'checkbox', label: rowLabel(s), value, checked: s.hasAttribute('data-checked') || s.hasAttribute('checked'), disabled });
            else {
                const sc = s.getAttribute('data-shortcut');
                out.push({
                    kind: 'item',
                    label: rowLabel(s),
                    value,
                    disabled,
                    destructive: s.hasAttribute('data-destructive'),
                    href: tag === 'A' ? s.href || undefined : undefined,
                    shortcut: sc ? sc.replace(/Mod/gi, mac ? 'Meta' : 'Control') : undefined,
                    shortcutText: sc ? glassKit33.shortcutLabel(sc, mac) : undefined,
                });
            }
        }
    }
    return out;
}
function defineGlassMenu(tag = 'usa-glass-menu') {
    const ctor = base.defineElement(tag, (Base) => class GlassMenu extends Base {
        constructor() {
            super(...arguments);
            this._m = null;
            this._make = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'icon-only', 'side', 'align', 'offset', 'trigger', 'tempo'];
        }
        openFrom(trigger, anchor) {
            if (!this._make)
                return;
            if (this._m?.trigger !== trigger) {
                this._m?.destroy();
                this._m = this._make(trigger, anchor);
            }
            this._m.open();
        }
        close() {
            this._m?.close();
        }
        mount() {
            kit.injectLg();
            this.onCleanup(kit.tuck(this));
            const label = this.str('label', 'More');
            const iconOnly = this.flag('icon-only');
            const nodes = fillMenu(kit.keptElements(this));
            const tempo = this.getAttribute('tempo');
            this._make = (trigger, anchor) => {
                const icon = kit.glassIcon(this.str('icon', 'more'));
                const m = glassMenu({
                    kind: 'menu',
                    trigger,
                    anchorHost: anchor,
                    label: iconOnly ? (icon ? [icon] : [label]) : icon ? [icon, label] : [label],
                    triggerClass: `${iconOnly ? 'w-12 px-0' : ''} ${kit.ownClass(this)}`,
                    triggerAttrs: iconOnly ? { 'aria-label': label } : {},
                    nodes,
                    side: kit.oneOf(this.getAttribute('side'), ['bottom', 'top', 'left', 'right'], 'bottom'),
                    align: kit.oneOf(this.getAttribute('align'), ['start', 'center', 'end'], 'start'),
                    sideOffset: kit.numIn(this.getAttribute('offset'), -64, 64, 8),
                    tempo: tempo ? kit.oneOf(tempo, ['default', 'quick'], 'default') : undefined,
                    onSelect: (value, text) => {
                        microKit16.tick(this, 6);
                        this.emit('select', { value, label: text });
                    },
                    onCheckedChange: (value, checked) => this.emit('select', { value, label: value, checked }),
                    onRadioChange: (group, value) => this.emit('select', { value, label: value, group }),
                });
                const mo = new MutationObserver(() => (m.trigger.getAttribute('aria-expanded') === 'true' ? this.emit('open') : this.emit('close')));
                mo.observe(m.trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
                const destroy = m.destroy;
                m.destroy = () => {
                    mo.disconnect();
                    destroy();
                };
                return m;
            };
            if (this.getAttribute('trigger') !== 'none') {
                this._m = this._make();
                this.append(this._m.trigger);
                this._m.trigger.after(this._m.content);
            }
            this.onCleanup(() => {
                const m = this._m;
                this._m = null;
                this._make = null;
                if (!m)
                    return;
                const own = m.trigger.parentNode === this;
                m.destroy();
                if (own)
                    m.trigger.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassMenu = defineGlassMenu;
exports.fillMenu = fillMenu;
exports.glassMenu = glassMenu;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-menu-Dyokys8w.cjs.map