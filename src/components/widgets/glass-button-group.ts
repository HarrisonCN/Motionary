import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { fillMenu } from './glass-menu';
import { glassButtonGroup, type GlassButtonGroupHandle, type GlassButtonGroupOptions, type GlassGroupChild } from './lg/button-group';
import { h } from './lg/dom';
import { hugeicon } from './lg/hugeicons';
import { demoGrid, glassIcon, injectLg, keptElements, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * Liquid Glass UI's GlassButtonGroup (MIT, github.com/bilalgursen/liquid-glass): related actions in one body of liquid
 * glass. The buttons share a single lens: point at any of them and the whole body swells, press one and it grows.
 * Groups in a group keep some actions together and some apart. An icon with `data-reveal` shows its word beside it under
 * the pointer or the keyboard's focus, and the body grows with it. One tab stop for the whole toolbar; the arrow keys,
 * Home and End move between its items.
 *
 * With no children it shows the docs' first demo (a message's actions over the fine grid, with a menu under the three
 * dots); `demo="split"` and `demo="vertical"` show the other two (a split button, text and the three sizes; a map's zoom
 * control).
 *
 * Children: `<button>` items (`data-icon` a Hugeicons name, `data-reveal` the word that comes in beside the icon,
 * `aria-label`, `disabled`, `value`, `data-menu="#id"` opens that glass menu), `<hr>` separators, `<span>` text that is
 * not a button, and `<div>` inner groups (`data-material`, `class` for their colour, e.g. `bg-blue-600 text-white`). A
 * `<menu>` in an inner group makes it a GlassMenu: its button with `data-menu` (no value) opens it and the list swells
 * out of the group's body; the menu's children are written as in `<usa-glass-menu>`.
 *
 * Attributes: `label`, `orientation` (horizontal | vertical), `size` (sm | md | lg), `material` (tinted | clear),
 * `color` (a CSS colour for tinted glass), `disabled`, `loop` (`false`: the arrow keys stop at the ends), `demo`
 * (basic | split | vertical). Event `usa:select` ({ value, label }); the original buttons' own click handlers still run.
 */
export type UsaGlassButtonGroupElement = UsaElement;

type Built = { el: HTMLElement; groups: GlassButtonGroupHandle[] };

/** The words of a button, without its icon. */
const words = (el: Element) => (el.textContent || '').replace(/\s+/g, ' ').trim();

function fromChildren(sources: Element[], select: (value: string, label: string, source: Element) => void): GlassGroupChild[] {
  const out: GlassGroupChild[] = [];
  for (const s of sources) {
    const tag = s.tagName;
    if (tag === 'HR') out.push({ kind: 'separator', class: s.getAttribute('class') ?? undefined });
    else if (tag === 'BUTTON' || tag === 'A') {
      const text = words(s);
      const named = s.getAttribute('data-icon');
      const icon = named ? (hugeicon(named) ?? glassIcon(named)) : null;
      const reveal = s.getAttribute('data-reveal') ?? undefined;
      const menu = s.getAttribute('data-menu');
      const label = s.getAttribute('aria-label') ?? (icon && reveal === undefined && !text ? named! : undefined);
      out.push({
        kind: 'item',
        content: reveal !== undefined ? [icon ?? h('span', {}, text)] : [...(icon ? [icon] : []), ...(text ? [text] : [])],
        reveal,
        label,
        class: s.getAttribute('class') ?? undefined,
        disabled: s.hasAttribute('disabled'),
        menu: menu === '' ? true : undefined,
        onClick: (e) => {
          if (menu === '') return;
          if (menu) {
            let m: Element | null = null;
            try {
              m = document.querySelector(menu);
            } catch {
              m = null;
            }
            if (m && typeof (m as any).openFrom === 'function') (m as any).openFrom(e.currentTarget as HTMLElement);
            return;
          }
          select(s.getAttribute('value') ?? (text || reveal || label || ''), text || reveal || label || '', s);
        },
      });
    } else if (tag === 'DIV') {
      const kids = Array.from(s.children);
      const list = kids.find((k) => k.tagName === 'MENU');
      out.push({
        kind: 'group',
        material: oneOf(s.getAttribute('data-material'), ['tinted', 'clear'] as const, 'tinted'),
        class: s.getAttribute('class') ?? undefined,
        children: fromChildren(kids.filter((k) => k !== list), select),
        menu: list ? { nodes: fillMenu(Array.from(list.children)), align: oneOf(list.getAttribute('data-align'), ['start', 'center', 'end'] as const, 'end') } : undefined,
      });
    } else if (tag !== 'MENU') out.push({ kind: 'text', content: Array.from(s.childNodes).map((n) => n.cloneNode(true)), class: s.getAttribute('class') ?? undefined });
  }
  return out;
}

/** The docs' first demo: a message's actions, nested groups, over the fine grid. */
function basic(): Built {
  const group = glassButtonGroup({
    label: 'Message',
    children: [
      { kind: 'group', class: 'bg-neutral-900 text-white', children: [{ kind: 'item', reveal: 'Back', content: [hugeicon('arrowleft02')!] }] },
      {
        kind: 'group',
        children: [
          { kind: 'item', reveal: 'Archive', class: '@min-[440px]:[--glass-open:1]', content: [hugeicon('archive')!] },
          { kind: 'item', reveal: 'Report', class: '@min-[440px]:[--glass-open:1]', content: [hugeicon('flag02')!] },
        ],
      },
      { kind: 'group', material: 'clear', children: [{ kind: 'item', reveal: 'Snooze', content: [hugeicon('clock01')!] }] },
      {
        kind: 'group',
        children: [{ kind: 'item', label: 'More', class: 'px-0', menu: true, content: [hugeicon('ellipsis')!] }],
        menu: {
          align: 'end',
          nodes: [
            { kind: 'item', label: [hugeicon('mailopen')!, 'Mark as read'] },
            { kind: 'item', label: [hugeicon('tag01')!, 'Add label'] },
            { kind: 'item', label: [hugeicon('belloff')!, 'Mute thread'] },
            { kind: 'separator' },
            { kind: 'item', destructive: true, label: [hugeicon('delete02')!, 'Delete'] },
          ],
        },
      },
    ],
  });
  const el = h('div', { 'data-mo-lg': '', class: '@container relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, demoGrid(13, 7), group.el);
  return { el, groups: [group] };
}

/** The docs' second demo: a split button, text that is not a button, and the three sizes. */
function split(): Built {
  const follow = glassButtonGroup({
    size: 'lg',
    class: 'bg-blue-600 text-white',
    children: [
      { kind: 'item', content: ['Follow'] },
      { kind: 'separator' },
      { kind: 'item', label: 'Follow options', content: [hugeicon('chevrondown')!] },
    ],
  });
  const branch = glassButtonGroup({
    size: 'lg',
    class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
    children: [
      { kind: 'text', content: [hugeicon('gitbranch')!, 'main'] },
      { kind: 'separator' },
      { kind: 'item', content: [hugeicon('copy')!, 'Copy'] },
    ],
  });
  const sizes = (['sm', 'md', 'lg'] as const).map((size) =>
    glassButtonGroup({
      size,
      class: 'bg-emerald-600 text-white',
      children: [
        { kind: 'item', content: ['Cut'] },
        { kind: 'item', content: ['Copy'] },
        { kind: 'item', content: ['Paste'] },
      ],
    }),
  );
  const el = h(
    'div',
    { 'data-mo-lg': '', class: 'flex flex-col items-center gap-10' },
    h('div', { class: 'flex flex-wrap items-center justify-center gap-4' }, follow.el, branch.el),
    h('div', { class: 'flex flex-wrap items-center justify-center gap-4' }, ...sizes.map((g) => g.el)),
  );
  return { el, groups: [follow, branch, ...sizes] };
}

/** The docs' third demo: a stacked group, the zoom control of a map drawn in flat colour. */
function vertical(): Built {
  let zoom = 3;
  const label = h('span', { class: 'absolute top-12 left-12 text-sm font-semibold text-stone-500 dark:text-stone-400' }, 'Zoom 3');
  const buttons: Record<'in' | 'out', HTMLButtonElement | null> = { in: null, out: null };
  const turn = (b: HTMLButtonElement | null, off: boolean) => {
    if (!b) return;
    if (off) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('data-disabled', '');
    } else {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('data-disabled');
    }
  };
  const set = (next: number) => {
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
      { kind: 'item', label: 'Zoom in', class: 'px-0', content: [hugeicon('plus')!], ref: (b) => (buttons.in = b), onClick: () => set(zoom + 1) },
      { kind: 'item', label: 'Zoom out', class: 'px-0', content: [hugeicon('minus')!], ref: (b) => (buttons.out = b), onClick: () => set(zoom - 1) },
      { kind: 'separator' },
      { kind: 'item', label: 'My location', class: 'px-0', content: [hugeicon('locatefixed')!] },
    ],
  });
  set(zoom);
  const map = h(
    'div',
    { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10' },
    h('span', { class: 'absolute top-0 right-0 h-28 w-56 bg-sky-400 dark:bg-sky-700' }),
    h('span', { class: 'absolute right-24 bottom-0 h-36 w-40 bg-emerald-400 dark:bg-emerald-700' }),
    h('span', { class: 'absolute top-8 left-8 h-24 w-40 rounded-xl bg-stone-300 dark:bg-stone-700' }),
    h('span', { class: 'absolute bottom-8 left-8 h-28 w-28 rounded-xl bg-stone-300 dark:bg-stone-700' }),
    h('span', { class: 'absolute bottom-8 left-44 h-28 w-24 rounded-xl bg-amber-300 dark:bg-amber-600' }),
    h('span', { class: 'absolute inset-x-0 top-36 h-5 bg-white dark:bg-stone-600' }),
    h('span', { class: 'absolute inset-y-0 right-16 w-5 bg-white dark:bg-stone-600' }),
    label,
  );
  const el = h(
    'div',
    { 'data-mo-lg': '', class: 'relative isolate flex h-80 w-full max-w-xl items-center justify-end overflow-hidden rounded-3xl bg-stone-200 pr-8 dark:bg-stone-800' },
    map,
    group.el,
  );
  return { el, groups: [group] };
}

export function defineGlassButtonGroup(tag = 'usa-glass-button-group'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassButtonGroup extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'orientation', 'size', 'material', 'color', 'disabled', 'loop', 'demo'];
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const sources = keptElements(this);
      this.onCleanup(tuck(this));
      const demo = oneOf(this.getAttribute('demo'), ['basic', 'split', 'vertical', 'none'] as const, sources.length ? 'none' : 'basic');
      let built: Built;
      if (demo === 'basic') built = basic();
      else if (demo === 'split') built = split();
      else if (demo === 'vertical') built = vertical();
      else {
        const select = (value: string, label: string, source: Element) => {
          tick(this, 6);
          this.emit('select', { value, label });
          (source as HTMLElement).click?.();
        };
        const o: GlassButtonGroupOptions = {
          label: this.getAttribute('label') ?? undefined,
          orientation: oneOf(this.getAttribute('orientation'), ['horizontal', 'vertical'] as const, 'horizontal'),
          size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md'),
          material: oneOf(this.getAttribute('material'), ['tinted', 'clear'] as const, 'tinted'),
          disabled: this.flag('disabled'),
          loop: this.getAttribute('loop') !== 'false',
          className: ownClass(this),
          children: fromChildren(sources, select),
        };
        const group = glassButtonGroup(o);
        built = { el: group.el, groups: [group] };
      }
      this.append(built.el);
      for (const g of built.groups) g.place();
      const color = this.getAttribute('color');
      if (color && demo === 'none') {
        for (const body of [built.el, ...built.el.querySelectorAll<HTMLElement>('[data-glass-host]')]) {
          if (!body.hasAttribute('data-glass-host')) continue;
          body.style.backgroundColor = color;
          body.style.color = '#fff';
        }
      }
      this.onCleanup(() => {
        for (const g of built.groups) g.destroy();
        built.el.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
