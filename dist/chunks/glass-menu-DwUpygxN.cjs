'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('./glass-33-DKPMgjZF.cjs');

/* ------------------------------------------------------------- items ------------------------------------------- */
const ITEM = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';
/**
 * Menu rows from plain markup: `<button>` (or `<a href>`) items with `value`, `data-icon`, `data-shortcut="Mod+S"`,
 * `data-destructive`, `disabled`; `<button data-check data-checked>` check items; a `<div data-radio="name">` of
 * buttons for one choice (`data-checked` marks it); `<p>` or `[data-label]` headings; `<hr>` lines; and
 * `<details><summary>Move to</summary>…</details>` for a submenu. Returns the submenus it made.
 */
function fillMenu(panel, sources, id, depth = 0) {
    const subs = [];
    const mac = glass33.isMac();
    const row = (s, role) => {
        const isLink = s.tagName === 'A' && s.hasAttribute('href');
        const el = moments.make(isLink ? 'a' : 'div', 'usa-lg-item usa-lg-menu-item');
        if (isLink)
            el.href = s.href;
        el.setAttribute('role', role);
        el.tabIndex = -1;
        const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
        el.dataset.label = text;
        el.dataset.value = s.getAttribute('value') ?? text;
        if (s.hasAttribute('disabled') || s.getAttribute('aria-disabled') === 'true')
            el.setAttribute('aria-disabled', 'true');
        if (s.hasAttribute('data-destructive'))
            el.dataset.destructive = '';
        const lead = moments.make('span', 'usa-lg-item-lead');
        if (role !== 'menuitem') {
            const t = glass33.glassIcon(role === 'menuitemradio' ? 'dot' : 'check', 16);
            if (t)
                lead.append(t);
            el.setAttribute('aria-checked', String(s.hasAttribute('data-checked') || s.hasAttribute('checked')));
        }
        else {
            const ic = glass33.glassIcon(s.dataset?.icon, 18);
            if (ic)
                lead.append(ic);
        }
        el.append(lead, moments.make('span', 'usa-lg-item-label', text));
        const sc = s.getAttribute('data-shortcut');
        if (sc) {
            const k = moments.make('kbd', 'usa-lg-kbd', glass33.shortcutLabel(sc, mac));
            el.append(k);
            el.setAttribute('aria-keyshortcuts', sc.replace(/Mod/g, mac ? 'Meta' : 'Control'));
        }
        return el;
    };
    for (const s of sources) {
        const tag = s.tagName;
        if (tag === 'HR') {
            const hr = moments.make('div', 'usa-lg-sep');
            hr.setAttribute('role', 'separator');
            panel.append(hr);
        }
        else if (tag === 'DETAILS') {
            const summary = s.querySelector(':scope > summary');
            const label = (summary?.textContent || 'More').trim();
            const fake = document.createElement('button');
            fake.textContent = label;
            if (summary instanceof HTMLElement && summary.dataset.icon)
                fake.dataset.icon = summary.dataset.icon;
            const it = row(fake, 'menuitem');
            it.setAttribute('aria-haspopup', 'menu');
            it.setAttribute('aria-expanded', 'false');
            const chev = glass33.glassIcon('chevron', 14);
            if (chev)
                it.appendChild(moments.make('span', 'usa-lg-item-sub')).append(chev);
            const sp = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
            sp.setAttribute('role', 'menu');
            sp.id = `${id}-s${depth}-${subs.length}`;
            it.setAttribute('aria-controls', sp.id);
            sp.setAttribute('aria-label', label);
            subs.push({ item: it, panel: sp });
            subs.push(...fillMenu(sp, Array.from(s.children).filter((c) => c.tagName !== 'SUMMARY'), sp.id, depth + 1));
            panel.append(it);
        }
        else if (s.hasAttribute('data-radio')) {
            const g = moments.make('div', 'usa-lg-menu-group');
            g.setAttribute('role', 'group');
            g.dataset.radio = s.getAttribute('data-radio') || '';
            const gl = s.getAttribute('aria-label') || s.getAttribute('data-radio');
            if (gl)
                g.setAttribute('aria-label', gl);
            for (const b of Array.from(s.children)) {
                if (b.tagName === 'HR')
                    continue;
                if (b.matches('p,h1,h2,h3,h4,h5,h6,[data-label]'))
                    g.append(moments.make('div', 'usa-lg-menu-label', (b.textContent || '').trim()));
                else
                    g.append(row(b, 'menuitemradio'));
            }
            panel.append(g);
        }
        else if (s.matches('p,h1,h2,h3,h4,h5,h6,[data-label]') && tag !== 'BUTTON') {
            panel.append(moments.make('div', 'usa-lg-menu-label', (s.textContent || '').trim()));
        }
        else if (tag === 'BUTTON' || tag === 'A' || s.hasAttribute('value')) {
            panel.append(row(s, s.hasAttribute('data-check') ? 'menuitemcheckbox' : 'menuitem'));
        }
    }
    return subs;
}
/** Wire a filled menu panel: opening from any trigger, submenus, check and radio rows, `usa:select`. */
function menuController(host, root, panel, subs, o) {
    const glasses = [glass33.glassify(panel, { strength: 20, dispersion: 0.1 })];
    for (const s of subs) {
        root.append(s.panel);
        glasses.push(glass33.glassify(s.panel, { strength: 18, dispersion: 0.1 }));
    }
    const listen = (t, type, fn) => host.listen(t, type, fn);
    const subPops = new Map();
    const closeSubs = (except) => {
        for (const [item, p] of subPops)
            if (item !== except && p.isOpen)
                p.close('parent', false);
    };
    let current = null;
    const pops = new Map();
    const closeAll = (focusBack) => {
        closeSubs();
        current?.close('select', focusBack);
    };
    const activate = (el) => {
        if (el.getAttribute('aria-disabled') === 'true')
            return;
        if (el.getAttribute('aria-haspopup') === 'menu') {
            openSub(el, true);
            return;
        }
        const role = el.getAttribute('role');
        const value = el.dataset.value || '';
        const label = el.dataset.label || '';
        microKit16.tick(host, 6);
        if (role === 'menuitemcheckbox') {
            const on = el.getAttribute('aria-checked') !== 'true';
            el.setAttribute('aria-checked', String(on));
            host.emit('select', { value, label, checked: on });
            return;
        }
        if (role === 'menuitemradio') {
            const g = el.closest('[role="group"]');
            g?.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute('aria-checked', String(r === el)));
            host.emit('select', { value, label, group: g?.dataset.radio || '', checked: true });
            return;
        }
        host.emit('select', { value, label });
        if (el.tagName === 'A')
            el.click();
        closeAll(true);
    };
    const wirePanel = (p, isSub, parentItem) => {
        const rv = glass33.rovingList(p, ITEM, listen, (el) => activate(el));
        listen(p, 'click', (e) => {
            const el = e.target.closest(ITEM);
            if (!el || !p.contains(el))
                return;
            if (el.tagName === 'A' && el.getAttribute('aria-disabled') !== 'true') {
                host.emit('select', { value: el.dataset.value || '', label: el.dataset.label || '' });
                closeAll(false);
                return;
            }
            e.preventDefault();
            activate(el);
        });
        let hoverT = 0;
        listen(p, 'pointermove', (e) => {
            const el = e.target.closest(ITEM);
            if (!el || !p.contains(el) || el === document.activeElement)
                return;
            const list = rv.items();
            rv.focus(list.indexOf(el));
            clearTimeout(hoverT);
            hoverT = window.setTimeout(() => {
                if (el.getAttribute('aria-haspopup') === 'menu')
                    openSub(el, false);
                else
                    for (const [item, sp] of subPops)
                        if (item.parentElement === p && sp.isOpen)
                            sp.close('hover', false);
            }, 120);
        });
        listen(p, 'keydown', (e) => {
            const el = document.activeElement;
            if (e.key === 'ArrowRight' && el?.getAttribute('aria-haspopup') === 'menu' && p.contains(el)) {
                e.preventDefault();
                openSub(el, true);
            }
            else if (e.key === 'ArrowLeft' && isSub && parentItem) {
                e.preventDefault();
                subPops.get(parentItem)?.close('back', true);
            }
            else if (e.key === 'Tab')
                closeAll(false);
        });
        return rv;
    };
    const rovers = new Map();
    rovers.set(panel, wirePanel(panel, false, null));
    for (const s of subs)
        rovers.set(s.panel, wirePanel(s.panel, true, s.item));
    const openSub = (item, focusFirst) => {
        const s = subs.find((x) => x.item === item);
        if (!s)
            return;
        let p = subPops.get(item);
        if (!p) {
            p = glass33.createPop({
                trigger: item,
                panel: s.panel,
                mode: 'pour',
                side: 'right',
                align: 'start',
                gap: 4,
                tempo: () => glass33.tempoOf(host),
                inside: () => subs.filter((x) => s.panel.contains(x.item)).map((x) => x.panel),
                onOpen: () => glasses.forEach((g) => g.refresh()),
                onClose: () => {
                    for (const x of subs)
                        if (s.panel.contains(x.item))
                            subPops.get(x.item)?.close('parent', false);
                },
            });
            subPops.set(item, p);
        }
        const parentPanel = item.closest('[role="menu"]');
        for (const [it, sp] of subPops)
            if (it !== item && it.closest('[role="menu"]') === parentPanel && sp.isOpen)
                sp.close('sibling', false);
        if (!p.isOpen)
            p.open();
        if (focusFirst) {
            const r = rovers.get(s.panel);
            const list = r.items();
            const k = list.findIndex((x) => x.getAttribute('aria-disabled') !== 'true');
            if (k >= 0)
                r.focus(k);
        }
    };
    const popFor = (trigger) => {
        let p = pops.get(trigger);
        if (!p) {
            p = glass33.createPop({
                trigger,
                panel,
                mode: o.mode,
                side: o.side,
                align: o.align,
                gap: o.gap,
                tempo: () => glass33.tempoOf(host),
                inside: () => subs.map((s) => s.panel),
                onOpen: () => {
                    glasses[0].refresh();
                    const r = rovers.get(panel);
                    const list = r.items();
                    const k = list.findIndex((x) => x.getAttribute('aria-disabled') !== 'true');
                    if (k >= 0)
                        r.focus(k);
                    host.emit('open');
                },
                onClose: (reason) => {
                    closeSubs();
                    host.emit('close', { reason });
                },
            });
            pops.set(trigger, p);
        }
        return p;
    };
    return {
        openFrom(trigger) {
            const p = popFor(trigger);
            if (current && current !== p && current.isOpen)
                current.close('switch', false);
            current = p;
            p.toggle();
        },
        close() {
            closeAll(false);
        },
        isOpen: () => !!current?.isOpen,
        dispose() {
            for (const p of subPops.values())
                p.dispose();
            for (const p of pops.values())
                p.dispose();
            glasses.forEach((g) => g.dispose());
        },
    };
}
function defineGlassMenu(tag = 'usa-glass-menu') {
    const ctor = base.defineElement(tag, (Base) => class GlassMenu extends Base {
        constructor() {
            super(...arguments);
            this._ctl = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'icon-only', 'side', 'align', 'offset', 'material', 'size', 'trigger', 'tempo'];
        }
        openFrom(trigger) {
            this._ctl?.openFrom(trigger);
        }
        close() {
            this._ctl?.close();
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const id = moments.uniqueId('usa-lg-menu');
            const root = moments.make('div', 'usa-lg usa-lg-menu-root');
            const panel = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
            panel.id = id;
            panel.setAttribute('role', 'menu');
            const label = this.str('label', 'More');
            panel.setAttribute('aria-label', label);
            const subs = fillMenu(panel, glass33.keptElements(this), id);
            let btn = null;
            let bglass = null;
            if (this.getAttribute('trigger') !== 'none') {
                btn = moments.make('button', 'usa-lg-glass usa-lg-btn usa-lg-menu-btn');
                btn.type = 'button';
                btn.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
                btn.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
                btn.setAttribute('aria-haspopup', 'menu');
                btn.setAttribute('aria-expanded', 'false');
                btn.setAttribute('aria-controls', id);
                const face = moments.make('span', 'usa-lg-face');
                const ic = glass33.glassIcon(this.str('icon', 'more'), 18);
                if (ic)
                    face.append(ic);
                if (this.flag('icon-only')) {
                    btn.dataset.iconOnly = '';
                    btn.setAttribute('aria-label', label);
                }
                else
                    face.append(glass33.labelSlot(label));
                btn.append(face);
                root.append(btn);
            }
            root.append(panel);
            this.append(root);
            if (btn)
                bglass = glass33.glassify(btn, { strength: 14 });
            const side = glass33.oneOf(this.getAttribute('side'), ['bottom', 'top', 'left', 'right'], 'bottom');
            const ctl = menuController(this, root, panel, subs, {
                mode: 'pour',
                side,
                align: glass33.oneOf(this.getAttribute('align'), ['start', 'center', 'end'], 'start'),
                gap: glass33.numIn(this.getAttribute('offset'), 0, 64, 8),
            });
            this._ctl = ctl;
            if (btn) {
                const b = btn;
                this.listen(b, 'click', () => ctl.openFrom(b));
                this.listen(b, 'keydown', (e) => {
                    if ((e.key === 'ArrowDown' && side === 'bottom') || (e.key === 'ArrowUp' && side === 'top')) {
                        e.preventDefault();
                        if (!ctl.isOpen())
                            ctl.openFrom(b);
                    }
                });
            }
            this.onCleanup(() => {
                ctl.dispose();
                bglass?.dispose();
                root.remove();
                this._ctl = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassMenu = defineGlassMenu;
exports.fillMenu = fillMenu;
exports.menuController = menuController;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-menu-DwUpygxN.cjs.map