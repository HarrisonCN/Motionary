import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { shortcutLabel } from './glass-kit-33';
import { glassMenu, type GlassMenuHandle, type MenuNode } from './lg/menu';
import { glassIcon, injectLg, keptElements, numIn, oneOf, ownClass, tuck } from './lg/kit';

const apple = (): boolean => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
const HEADING = 'p,h1,h2,h3,h4,h5,h6,[data-label]';

/** A row's children: its `data-icon`, then its text. */
function rowLabel(s: Element): (Node | string)[] {
  const icon = glassIcon((s as HTMLElement).dataset?.icon);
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
export function fillMenu(sources: Element[]): MenuNode[] {
  const mac = apple();
  const out: MenuNode[] = [];
  for (const s of sources) {
    const tag = s.tagName;
    const disabled = s.hasAttribute('disabled') || s.getAttribute('aria-disabled') === 'true';
    const value = s.getAttribute('value') ?? undefined;
    if (tag === 'HR') out.push({ kind: 'separator' });
    else if (tag === 'DETAILS') {
      const summary = s.querySelector(':scope > summary');
      out.push({ kind: 'sub', label: summary ? rowLabel(summary) : ['More'], children: fillMenu(Array.from(s.children).filter((c) => c.tagName !== 'SUMMARY')) });
    } else if (s.hasAttribute('data-radio')) {
      const items = Array.from(s.children).filter((b) => b.tagName !== 'HR' && !b.matches(HEADING));
      const checked = items.find((b) => b.hasAttribute('data-checked') || b.hasAttribute('checked'));
      const heading = Array.from(s.children).find((b) => b.matches(HEADING));
      const radio: MenuNode = {
        kind: 'radio',
        name: s.getAttribute('data-radio') || '',
        value: checked ? (checked.getAttribute('value') ?? (checked.textContent || '').trim()) : undefined,
        items: items.map((b) => ({ label: rowLabel(b), value: b.getAttribute('value') ?? (b.textContent || '').trim(), disabled: b.hasAttribute('disabled') })),
      };
      out.push(heading ? { kind: 'group', label: (heading.textContent || '').trim(), children: [radio] } : radio);
    } else if (s.hasAttribute('data-group')) {
      out.push({ kind: 'group', label: s.getAttribute('data-group') || undefined, children: fillMenu(Array.from(s.children)) });
    } else if (s.matches(HEADING) && tag !== 'BUTTON') out.push({ kind: 'label', text: (s.textContent || '').trim() });
    else if (tag === 'BUTTON' || tag === 'A' || s.hasAttribute('value')) {
      if (s.hasAttribute('data-check')) out.push({ kind: 'checkbox', label: rowLabel(s), value, checked: s.hasAttribute('data-checked') || s.hasAttribute('checked'), disabled });
      else {
        const sc = s.getAttribute('data-shortcut');
        out.push({
          kind: 'item',
          label: rowLabel(s),
          value,
          disabled,
          destructive: s.hasAttribute('data-destructive'),
          href: tag === 'A' ? (s as HTMLAnchorElement).href || undefined : undefined,
          shortcut: sc ? sc.replace(/Mod/gi, mac ? 'Meta' : 'Control') : undefined,
          shortcutText: sc ? shortcutLabel(sc, mac) : undefined,
        });
      }
    }
  }
  return out;
}

/**
 * A glass menu: Liquid Glass UI's GlassMenu (MIT, github.com/bilalgursen/liquid-glass). The button's own glass grows
 * into the menu wherever it lies (below, above or beside the button) and shrinks back into it when it closes; a row
 * with a submenu opens a card of the same glass beside it. Rows are plain markup (see `fillMenu`): actions, check rows,
 * one-of-many groups, headings, lines, shortcuts and submenus. Keyboard: arrows, Home / End, type-ahead, → into a
 * submenu, ← back, Escape closes.
 *
 * Attributes: `label` (the button's text; More), `icon` (more), `icon-only` (a round button with the icon alone),
 * `side` (bottom | top | left | right), `align` (start | center | end; start), `offset` (8), `trigger="none"` (no
 * button of its own; open it with `openFrom(el)` — a glass button group does this), `tempo` (default | quick).
 * Classes on the element go on the button. Event `usa:select` ({ value, label, checked?, group? }); `usa:open`,
 * `usa:close`. Methods `openFrom(el)`, `close()`.
 */
export interface UsaGlassMenuElement extends UsaElement {
  openFrom(trigger: HTMLElement, anchor?: HTMLElement): void;
  close(): void;
}

export function defineGlassMenu(tag = 'usa-glass-menu'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassMenu extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'icon-only', 'side', 'align', 'offset', 'trigger', 'tempo'];
    }
    private _m: GlassMenuHandle | null = null;
    private _make: ((trigger?: HTMLElement, anchor?: HTMLElement) => GlassMenuHandle) | null = null;
    openFrom(trigger: HTMLElement, anchor?: HTMLElement): void {
      if (!this._make) return;
      if (this._m?.trigger !== trigger) {
        this._m?.destroy();
        this._m = this._make(trigger, anchor);
      }
      this._m.open();
    }
    close(): void {
      this._m?.close();
    }
    mount(): void {
      injectLg();
      this.onCleanup(tuck(this));
      const label = this.str('label', 'More');
      const iconOnly = this.flag('icon-only');
      const nodes = fillMenu(keptElements(this));
      const tempo = this.getAttribute('tempo');
      this._make = (trigger, anchor) => {
        const icon = glassIcon(this.str('icon', 'more'));
        const m = glassMenu({
          kind: 'menu',
          trigger,
          anchorHost: anchor,
          label: iconOnly ? (icon ? [icon] : [label]) : icon ? [icon, label] : [label],
          triggerClass: `${iconOnly ? 'w-12 px-0' : ''} ${ownClass(this)}`,
          triggerAttrs: iconOnly ? { 'aria-label': label } : {},
          nodes,
          side: oneOf(this.getAttribute('side'), ['bottom', 'top', 'left', 'right'] as const, 'bottom'),
          align: oneOf(this.getAttribute('align'), ['start', 'center', 'end'] as const, 'start'),
          sideOffset: numIn(this.getAttribute('offset'), -64, 64, 8),
          tempo: tempo ? oneOf(tempo, ['default', 'quick'] as const, 'default') : undefined,
          onSelect: (value, text) => {
            tick(this, 6);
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
        if (!m) return;
        const own = m.trigger.parentNode === this;
        m.destroy();
        if (own) m.trigger.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
