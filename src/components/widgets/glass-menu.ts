import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { tick } from './micro-kit-16';
import { numIn, oneOf, shortcutLabel, type Align, type Side } from './glass-kit-33';
import { createPop, glassIcon, glassify, isMac, keptElements, labelSlot, rovingList, tempoOf, tuck, type GlassHandle, type Pop, type PopMode } from './glass-engine-33';
import css from './glass-33.css?raw';

/* ------------------------------------------------------------- items ------------------------------------------- */

const ITEM = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

interface SubMenu {
  item: HTMLElement;
  panel: HTMLElement;
}

/**
 * Menu rows from plain markup: `<button>` (or `<a href>`) items with `value`, `data-icon`, `data-shortcut="Mod+S"`,
 * `data-destructive`, `disabled`; `<button data-check data-checked>` check items; a `<div data-radio="name">` of
 * buttons for one choice (`data-checked` marks it); `<p>` or `[data-label]` headings; `<hr>` lines; and
 * `<details><summary>Move to</summary>…</details>` for a submenu. Returns the submenus it made.
 */
export function fillMenu(panel: HTMLElement, sources: Element[], id: string, depth = 0): SubMenu[] {
  const subs: SubMenu[] = [];
  const mac = isMac();
  const row = (s: Element, role: string): HTMLElement => {
    const isLink = s.tagName === 'A' && s.hasAttribute('href');
    const el = make(isLink ? 'a' : 'div', 'usa-lg-item usa-lg-menu-item') as HTMLElement;
    if (isLink) (el as HTMLAnchorElement).href = (s as HTMLAnchorElement).href;
    el.setAttribute('role', role);
    el.tabIndex = -1;
    const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
    el.dataset.label = text;
    el.dataset.value = s.getAttribute('value') ?? text;
    if (s.hasAttribute('disabled') || s.getAttribute('aria-disabled') === 'true') el.setAttribute('aria-disabled', 'true');
    if (s.hasAttribute('data-destructive')) el.dataset.destructive = '';
    const lead = make('span', 'usa-lg-item-lead');
    if (role !== 'menuitem') {
      const t = glassIcon(role === 'menuitemradio' ? 'dot' : 'check', 16);
      if (t) lead.append(t);
      el.setAttribute('aria-checked', String(s.hasAttribute('data-checked') || s.hasAttribute('checked')));
    } else {
      const ic = glassIcon((s as HTMLElement).dataset?.icon, 18);
      if (ic) lead.append(ic);
    }
    el.append(lead, make('span', 'usa-lg-item-label', text));
    const sc = s.getAttribute('data-shortcut');
    if (sc) {
      const k = make('kbd', 'usa-lg-kbd', shortcutLabel(sc, mac));
      el.append(k);
      el.setAttribute('aria-keyshortcuts', sc.replace(/Mod/g, mac ? 'Meta' : 'Control'));
    }
    return el;
  };
  for (const s of sources) {
    const tag = s.tagName;
    if (tag === 'HR') {
      const hr = make('div', 'usa-lg-sep');
      hr.setAttribute('role', 'separator');
      panel.append(hr);
    } else if (tag === 'DETAILS') {
      const summary = s.querySelector(':scope > summary');
      const label = (summary?.textContent || 'More').trim();
      const fake = document.createElement('button');
      fake.textContent = label;
      if (summary instanceof HTMLElement && summary.dataset.icon) fake.dataset.icon = summary.dataset.icon;
      const it = row(fake, 'menuitem');
      it.setAttribute('aria-haspopup', 'menu');
      it.setAttribute('aria-expanded', 'false');
      const chev = glassIcon('chevron', 14);
      if (chev) it.appendChild(make('span', 'usa-lg-item-sub')).append(chev);
      const sp = make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
      sp.setAttribute('role', 'menu');
      sp.id = `${id}-s${depth}-${subs.length}`;
      it.setAttribute('aria-controls', sp.id);
      sp.setAttribute('aria-label', label);
      subs.push({ item: it, panel: sp });
      subs.push(...fillMenu(sp, Array.from(s.children).filter((c) => c.tagName !== 'SUMMARY'), sp.id, depth + 1));
      panel.append(it);
    } else if (s.hasAttribute('data-radio')) {
      const g = make('div', 'usa-lg-menu-group');
      g.setAttribute('role', 'group');
      g.dataset.radio = s.getAttribute('data-radio') || '';
      const gl = s.getAttribute('aria-label') || s.getAttribute('data-radio');
      if (gl) g.setAttribute('aria-label', gl);
      for (const b of Array.from(s.children)) {
        if (b.tagName === 'HR') continue;
        if (b.matches('p,h1,h2,h3,h4,h5,h6,[data-label]')) g.append(make('div', 'usa-lg-menu-label', (b.textContent || '').trim()));
        else g.append(row(b, 'menuitemradio'));
      }
      panel.append(g);
    } else if (s.matches('p,h1,h2,h3,h4,h5,h6,[data-label]') && tag !== 'BUTTON') {
      panel.append(make('div', 'usa-lg-menu-label', (s.textContent || '').trim()));
    } else if (tag === 'BUTTON' || tag === 'A' || s.hasAttribute('value')) {
      panel.append(row(s, s.hasAttribute('data-check') ? 'menuitemcheckbox' : 'menuitem'));
    }
  }
  return subs;
}

/* ------------------------------------------------------------- controller -------------------------------------- */

export interface MenuHostLike {
  listen(t: EventTarget, type: string, fn: (e: any) => void): void;
  emit(name: string, detail?: unknown): void;
}

export interface MenuController {
  openFrom(trigger: HTMLElement): void;
  close(): void;
  isOpen(): boolean;
  dispose(): void;
}

/** Wire a filled menu panel: opening from any trigger, submenus, check and radio rows, `usa:select`. */
export function menuController(host: HTMLElement & MenuHostLike, root: HTMLElement, panel: HTMLElement, subs: SubMenu[], o: { mode: PopMode; side: Side; align: Align; gap: number }): MenuController {
  const glasses: GlassHandle[] = [glassify(panel, { strength: 20, dispersion: 0.1 })];
  for (const s of subs) {
    root.append(s.panel);
    glasses.push(glassify(s.panel, { strength: 18, dispersion: 0.1 }));
  }
  const listen = (t: EventTarget, type: string, fn: (e: any) => void) => host.listen(t, type, fn);
  const subPops = new Map<HTMLElement, Pop>();
  const closeSubs = (except?: HTMLElement) => {
    for (const [item, p] of subPops) if (item !== except && p.isOpen) p.close('parent', false);
  };
  let current: Pop | null = null;
  const pops = new Map<HTMLElement, Pop>();
  const closeAll = (focusBack: boolean) => {
    closeSubs();
    current?.close('select', focusBack);
  };

  const activate = (el: HTMLElement) => {
    if (el.getAttribute('aria-disabled') === 'true') return;
    if (el.getAttribute('aria-haspopup') === 'menu') {
      openSub(el, true);
      return;
    }
    const role = el.getAttribute('role');
    const value = el.dataset.value || '';
    const label = el.dataset.label || '';
    tick(host, 6);
    if (role === 'menuitemcheckbox') {
      const on = el.getAttribute('aria-checked') !== 'true';
      el.setAttribute('aria-checked', String(on));
      host.emit('select', { value, label, checked: on });
      return;
    }
    if (role === 'menuitemradio') {
      const g = el.closest('[role="group"]');
      g?.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute('aria-checked', String(r === el)));
      host.emit('select', { value, label, group: (g as HTMLElement | null)?.dataset.radio || '', checked: true });
      return;
    }
    host.emit('select', { value, label });
    if (el.tagName === 'A') (el as HTMLAnchorElement).click();
    closeAll(true);
  };

  const wirePanel = (p: HTMLElement, isSub: boolean, parentItem: HTMLElement | null) => {
    const rv = rovingList(p, ITEM, listen, (el) => activate(el));
    listen(p, 'click', (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(ITEM);
      if (!el || !p.contains(el)) return;
      if (el.tagName === 'A' && el.getAttribute('aria-disabled') !== 'true') {
        host.emit('select', { value: el.dataset.value || '', label: el.dataset.label || '' });
        closeAll(false);
        return;
      }
      e.preventDefault();
      activate(el);
    });
    let hoverT = 0;
    listen(p, 'pointermove', (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(ITEM);
      if (!el || !p.contains(el) || el === document.activeElement) return;
      const list = rv.items();
      rv.focus(list.indexOf(el));
      clearTimeout(hoverT);
      hoverT = window.setTimeout(() => {
        if (el.getAttribute('aria-haspopup') === 'menu') openSub(el, false);
        else for (const [item, sp] of subPops) if (item.parentElement === p && sp.isOpen) sp.close('hover', false);
      }, 120);
    });
    listen(p, 'keydown', (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (e.key === 'ArrowRight' && el?.getAttribute('aria-haspopup') === 'menu' && p.contains(el)) {
        e.preventDefault();
        openSub(el, true);
      } else if (e.key === 'ArrowLeft' && isSub && parentItem) {
        e.preventDefault();
        subPops.get(parentItem)?.close('back', true);
      } else if (e.key === 'Tab') closeAll(false);
    });
    return rv;
  };

  const rovers = new Map<HTMLElement, ReturnType<typeof rovingList>>();
  rovers.set(panel, wirePanel(panel, false, null));
  for (const s of subs) rovers.set(s.panel, wirePanel(s.panel, true, s.item));

  const openSub = (item: HTMLElement, focusFirst: boolean) => {
    const s = subs.find((x) => x.item === item);
    if (!s) return;
    let p = subPops.get(item);
    if (!p) {
      p = createPop({
        trigger: item,
        panel: s.panel,
        mode: 'pour',
        side: 'right',
        align: 'start',
        gap: 4,
        tempo: () => tempoOf(host),
        inside: () => subs.filter((x) => s.panel.contains(x.item)).map((x) => x.panel),
        onOpen: () => glasses.forEach((g) => g.refresh()),
        onClose: () => {
          for (const x of subs) if (s.panel.contains(x.item)) subPops.get(x.item)?.close('parent', false);
        },
      });
      subPops.set(item, p);
    }
    const parentPanel = item.closest<HTMLElement>('[role="menu"]');
    for (const [it, sp] of subPops) if (it !== item && it.closest('[role="menu"]') === parentPanel && sp.isOpen) sp.close('sibling', false);
    if (!p.isOpen) p.open();
    if (focusFirst) {
      const r = rovers.get(s.panel)!;
      const list = r.items();
      const k = list.findIndex((x) => x.getAttribute('aria-disabled') !== 'true');
      if (k >= 0) r.focus(k);
    }
  };

  const popFor = (trigger: HTMLElement): Pop => {
    let p = pops.get(trigger);
    if (!p) {
      p = createPop({
        trigger,
        panel,
        mode: o.mode,
        side: o.side,
        align: o.align,
        gap: o.gap,
        tempo: () => tempoOf(host),
        inside: () => subs.map((s) => s.panel),
        onOpen: () => {
          glasses[0].refresh();
          const r = rovers.get(panel)!;
          const list = r.items();
          const k = list.findIndex((x) => x.getAttribute('aria-disabled') !== 'true');
          if (k >= 0) r.focus(k);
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
      if (current && current !== p && current.isOpen) current.close('switch', false);
      current = p;
      p.toggle();
    },
    close() {
      closeAll(false);
    },
    isOpen: () => !!current?.isOpen,
    dispose() {
      for (const p of subPops.values()) p.dispose();
      for (const p of pops.values()) p.dispose();
      glasses.forEach((g) => g.dispose());
    },
  };
}

/* ------------------------------------------------------------- the element ------------------------------------- */

/**
 * A glass menu. The glass pours out of its button along the side you choose and the rows arrive one after another;
 * a row with a submenu pours a second pane beside it. Rows are plain markup (see `fillMenu`): actions, check rows,
 * one-of-many groups, headings, lines, shortcuts and submenus. Keyboard: arrows, Home / End, type-ahead, → into a
 * submenu, ← back, Escape closes.
 *
 * Attributes: `label` (the button's text; More), `icon` (more), `icon-only`, `side` (bottom | top | left | right),
 * `align` (start | center | end; start), `offset` (8), `material` (clear | frosted | tinted for the button), `size`,
 * `trigger="none"` (no button of its own; open it with `openFrom(el)` — a glass button group does this), `tempo`.
 * Event `usa:select` ({ value, label, checked?, group? }); `usa:open`, `usa:close`. Methods `openFrom(el)`, `close()`.
 */
export interface UsaGlassMenuElement extends UsaElement {
  openFrom(trigger: HTMLElement): void;
  close(): void;
}

export function defineGlassMenu(tag = 'usa-glass-menu'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassMenu extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'icon-only', 'side', 'align', 'offset', 'material', 'size', 'trigger', 'tempo'];
    }
    private _ctl: MenuController | null = null;
    openFrom(trigger: HTMLElement): void {
      this._ctl?.openFrom(trigger);
    }
    close(): void {
      this._ctl?.close();
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const id = uniqueId('usa-lg-menu');
      const root = make('div', 'usa-lg usa-lg-menu-root');
      const panel = make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
      panel.id = id;
      panel.setAttribute('role', 'menu');
      const label = this.str('label', 'More');
      panel.setAttribute('aria-label', label);
      const subs = fillMenu(panel, keptElements(this), id);
      let btn: HTMLButtonElement | null = null;
      let bglass: GlassHandle | null = null;
      if (this.getAttribute('trigger') !== 'none') {
        btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-menu-btn') as HTMLButtonElement;
        btn.type = 'button';
        btn.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
        btn.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
        btn.setAttribute('aria-haspopup', 'menu');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', id);
        const face = make('span', 'usa-lg-face');
        const ic = glassIcon(this.str('icon', 'more'), 18);
        if (ic) face.append(ic);
        if (this.flag('icon-only')) {
          btn.dataset.iconOnly = '';
          btn.setAttribute('aria-label', label);
        } else face.append(labelSlot(label));
        btn.append(face);
        root.append(btn);
      }
      root.append(panel);
      this.append(root);
      if (btn) bglass = glassify(btn, { strength: 14 });
      const side = oneOf(this.getAttribute('side'), ['bottom', 'top', 'left', 'right'] as const, 'bottom');
      const ctl = menuController(this as any, root, panel, subs, {
        mode: 'pour',
        side,
        align: oneOf(this.getAttribute('align'), ['start', 'center', 'end'] as const, 'start'),
        gap: numIn(this.getAttribute('offset'), 0, 64, 8),
      });
      this._ctl = ctl;
      if (btn) {
        const b = btn;
        this.listen(b, 'click', () => ctl.openFrom(b));
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          if ((e.key === 'ArrowDown' && side === 'bottom') || (e.key === 'ArrowUp' && side === 'top')) {
            e.preventDefault();
            if (!ctl.isOpen()) ctl.openFrom(b);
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
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
