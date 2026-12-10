// GlassMenu (glass-menu.tsx) and GlassDropdownMenu (glass-dropdown-menu.tsx) for plain DOM. A
// menu's button grows into the menu (`grow`); a dropdown's list swells out of its button on a neck
// (`stretch`) or, with `over`, the button itself unfolds into it (`morph`). The classes are the
// originals'; the behaviour UI SDK's Menu gives them there is headless.ts here.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassCard, type GlassCardHandle } from './card'
import { h, s, tw } from './dom'
import type { GlassTempo } from './engine'
import { control, layer, roving, uid, type Align, type Layer, type Roving, type Side } from './headless'
import { OVER_CENTER, OVER_EDGE, SURFACE_CARD, glassPopup, popupAnchor, popupSurface, spellLabel, type GlassPopup } from './popup'

export type MenuNode =
  | { kind: 'item'; label: (Node | string)[]; value?: string; destructive?: boolean; disabled?: boolean; shortcut?: string; shortcutText?: string; href?: string }
  | { kind: 'checkbox'; label: (Node | string)[]; value?: string; checked?: boolean; disabled?: boolean }
  | { kind: 'radio'; name: string; value?: string; items: { label: (Node | string)[]; value: string; disabled?: boolean }[] }
  | { kind: 'group'; label?: string; children: MenuNode[] }
  | { kind: 'label'; text: string }
  | { kind: 'separator' }
  | { kind: 'sub'; label: (Node | string)[]; children: MenuNode[] }

export type MenuEvents = {
  onSelect?: (value: string, label: string) => void
  onCheckedChange?: (value: string, checked: boolean) => void
  onRadioChange?: (name: string, value: string) => void
}

/** One row of the menu: an action, a checkbox, a radio or the trigger of a submenu. */
const ROW =
  'relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 [&_svg]:size-4 [&_svg]:shrink-0'
const DESTRUCTIVE = 'data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400'
/** The surface's own words: the menu's, and a submenu's. */
const SURFACE = 'min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900'
const TRIGGER =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0'
const SUB_CARD =
  'overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-100 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! data-[glass-tone=dark]:[&_[data-destructive]]:text-red-400'

const svg = (strokeWidth: number, child: SVGElement, className?: string) =>
  s('svg', { 'aria-hidden': 'true', ...(className ? { class: className } : {}), viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': String(strokeWidth), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, child)

const textOf = (label: (Node | string)[]) =>
  label
    .map((c) => (typeof c === 'string' ? c : c.textContent || ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()

const ITEM = '[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio]'

type Built = { list: HTMLElement; subs: Sub[] }
type Sub = { trigger: HTMLElement; card: GlassCardHandle; layer: Layer; nav: Roving; built: Built }

export type GlassMenuOptions = MenuEvents & {
  /** `menu`: GlassMenu (the button grows into it). `dropdown`: GlassDropdownMenu. */
  kind?: 'menu' | 'dropdown'
  /** The trigger's children (plain text is spelled letter by letter when the dropdown unfolds `over` it). */
  label?: (Node | string)[]
  /** Your own trigger (the original's `asChild`). */
  trigger?: HTMLElement
  /** The element whose glass becomes the menu (a button group): its own glass is not drawn here, only its popup's. */
  anchorHost?: HTMLElement
  triggerClass?: string
  triggerAttrs?: Record<string, string>
  nodes: MenuNode[]
  /** Dropdown: the button unfolds into the list, over its centre or from its edge. */
  over?: 'center' | 'edge'
  from?: 'top' | 'bottom'
  side?: Side
  align?: Align
  sideOffset?: number
  alignOffset?: number
  contentClass?: string
  tempo?: GlassTempo
  disabled?: boolean
}

export type GlassMenuHandle = {
  trigger: HTMLElement
  content: HTMLElement
  popup: GlassPopup
  open(): void
  close(): void
  destroy(): void
}

export function glassMenu(o: GlassMenuOptions): GlassMenuHandle {
  const kind = o.kind ?? 'menu'
  const dropdown = kind === 'dropdown'
  const popup = glassPopup(dropdown ? { opening: o.over ? 'morph' : 'stretch', from: o.from ?? 'top', tempo: o.tempo } : { opening: 'grow', tempo: o.tempo })
  const id = uid('glass-menu')
  const cleanups: (() => void)[] = []

  // ---- the trigger
  let trigger = o.trigger
  if (!trigger) {
    const size = dropdown ? 'h-10 text-sm font-semibold' : 'h-12 text-[15px] font-medium'
    const label = o.label ?? []
    trigger = h(
      'button',
      { type: 'button', 'data-glass-host': '', 'data-mo-lg': '', class: `${TRIGGER} ${size} ${o.triggerClass ?? ''}`, ...(o.triggerAttrs ?? {}) },
      // One element: the label goes with the glass (dropdown `over`: and comes back letter by letter).
      h('span', { class: 'inline-flex items-center gap-[inherit]' }, ...(dropdown && o.over ? spellLabel(label) : label)),
    )
    if (o.disabled) (trigger as HTMLButtonElement).disabled = true
  }
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'false')
  trigger.setAttribute('aria-controls', `${id}-content`)
  const anchorHost = o.anchorHost ?? trigger
  if (!o.anchorHost) cleanups.push(popupAnchor(popup, trigger))

  // ---- the content
  const centered = dropdown && o.over === 'center'
  const sideOffset = o.sideOffset ?? (dropdown ? (o.over ? 0 : 12) : 8)
  const overClass = dropdown && o.over && o.sideOffset === undefined ? (centered ? OVER_CENTER : OVER_EDGE) : ''
  const content = h('div', {
    id: `${id}-content`,
    role: 'menu',
    tabindex: '-1',
    'aria-labelledby': trigger.id || (trigger.id = `${id}-trigger`),
    'data-glass-popup': '',
    'data-glass-skip': '',
    'data-mo-lg': '',
    class: `group/glass ${SURFACE} ${overClass} ${o.contentClass ?? ''}`,
  })
  const root = build(o.nodes, true)
  root.list.setAttribute('data-glass-list', '')
  content.append(root.list)
  cleanups.push(popupSurface(popup, content))
  // (In the top layer; kept beside the control so the page's own font and colour reach it.)
  anchorHost.after(content)

  const pop = layer(content, {
    anchor: () => anchorHost,
    placement: () => ({ side: centered ? 'bottom' : (o.side ?? 'bottom'), align: o.align ?? (dropdown ? 'center' : 'start'), sideOffset, alignOffset: o.alignOffset ?? 0 }),
    inside: () => [trigger],
    onOpenChange(open, reason) {
      trigger!.setAttribute('aria-expanded', String(open))
      trigger!.toggleAttribute('data-popup-open', open)
      if (!open) {
        nav.highlight(null, false)
        if (reason !== 'outside' || content.contains(document.activeElement)) trigger!.focus({ preventScroll: true })
      }
    },
  })
  const nav = navOf(root, pop, content)
  const show = (how: 'pointer' | 'first' | 'last') => {
    pop.show(how === 'pointer' ? 'trigger' : 'key')
    if (how === 'first') nav.first()
    else if (how === 'last') nav.last()
    else nav.highlight(null)
  }
  cleanups.push(
    control(
      trigger,
      (open, reason) => (open ? show(reason === 'key' ? 'first' : 'pointer') : pop.hide('trigger')),
      () => pop.open,
      (key) => (pop.open ? null : show(key === 'ArrowUp' ? 'last' : 'first')),
    ),
  )

  // ---- rows
  function build(nodes: MenuNode[], top: boolean): Built {
    const list = h('div', { class: 'flex flex-col' })
    const subs: Sub[] = []
    let place = 0
    const queue = (el: HTMLElement) => {
      if (dropdown && top) el.style.setProperty('--glass-i', String(place++))
    }
    const rowOf = (node: MenuNode, into: HTMLElement) => {
      switch (node.kind) {
        case 'item': {
          const text = textOf(node.label)
          const row = h(
            node.href ? 'a' : 'div',
            {
              role: 'menuitem',
              tabindex: '-1',
              'data-label': text,
              'data-value': node.value ?? text,
              ...(node.href ? { href: node.href } : {}),
              ...(node.destructive ? { 'data-destructive': '' } : {}),
              ...(node.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}),
              ...(node.shortcut ? { 'aria-keyshortcuts': node.shortcut } : {}),
              class: `${ROW} ${DESTRUCTIVE}`,
            },
            ...node.label,
            node.shortcutText ? h('span', { 'aria-hidden': 'true', class: 'ml-auto pl-6 text-[13px] font-normal tracking-wide opacity-50' }, node.shortcutText) : null,
          )
          queue(row)
          into.append(row)
          return
        }
        case 'checkbox': {
          const text = textOf(node.label)
          const mark = h('span', { class: 'ml-auto pl-4' }, svg(2.4, s('path', { d: 'M5 12.5l4.5 4.5L19 7.5' })))
          const row = h(
            'div',
            { role: 'menuitemcheckbox', tabindex: '-1', 'data-glass-item': '', 'data-label': text, 'data-value': node.value ?? text, ...(node.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}), class: ROW },
            ...node.label,
          )
          const paint = (on: boolean) => {
            row.setAttribute('aria-checked', String(on))
            row.toggleAttribute('data-checked', on)
            row.toggleAttribute('data-unchecked', !on)
            if (on) row.append(mark)
            else mark.remove()
          }
          paint(!!node.checked)
          ;(row as HTMLElement & { _paint?: (on: boolean) => void })._paint = paint
          queue(row)
          into.append(row)
          return
        }
        case 'radio': {
          const group = h('div', { role: 'group', 'data-radio': node.name, class: 'flex flex-col' })
          for (const it of node.items) {
            const text = textOf(it.label)
            const row = h(
              'div',
              { role: 'menuitemradio', tabindex: '-1', 'data-glass-item': '', 'data-label': text, 'data-value': it.value, ...(it.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}), class: ROW },
              ...it.label,
            )
            queue(row)
            group.append(row)
          }
          paintRadio(group, node.value ?? null)
          into.append(group)
          return
        }
        case 'group': {
          const gid = uid('glass-menu-group')
          const group = h('div', { role: 'group', class: 'flex flex-col', ...(node.label ? { 'aria-labelledby': gid } : {}) })
          if (node.label) group.append(h('div', { id: gid, class: 'px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none' }, node.label))
          for (const c of node.children) rowOf(c, group)
          into.append(group)
          return
        }
        case 'label':
          into.append(h('div', { role: 'presentation', class: 'px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none' }, node.text))
          return
        case 'separator': {
          const sep = h('div', { role: 'separator', ...(dropdown ? { 'data-glass-item': '' } : {}), class: 'mx-3.5 my-1 h-px shrink-0 bg-current/15' })
          queue(sep)
          into.append(sep)
          return
        }
        case 'sub': {
          const text = textOf(node.label)
          const row = h(
            'div',
            { role: 'menuitem', tabindex: '-1', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-glass-item': '', 'data-label': text, class: `${ROW} data-[open]:bg-current/10` },
            ...node.label,
            svg(2, s('path', { d: 'M9 6l6 6-6 6' }), 'ml-auto opacity-50 rtl:-scale-x-100'),
          )
          queue(row)
          into.append(row)
          const built = build(node.children, false)
          // The submenu: a card of the same glass beside its row. It fades in where it lies, and out again.
          const card = glassCard({ ...SURFACE_CARD, className: tw(`${SURFACE} ${SUB_CARD}`) })
          card.el.setAttribute('role', 'menu')
          card.el.setAttribute('tabindex', '-1')
          card.el.setAttribute('data-glass-skip', '')
          card.el.append(built.list)
          document.body.append(card.el)
          const sub: Sub = {
            trigger: row,
            card,
            built,
            layer: layer(card.el, {
              anchor: () => row,
              placement: () => ({ side: 'right', align: 'start', sideOffset: 14, alignOffset: -6 }),
              inside: () => [row],
              onOpenChange(open, reason) {
                row.setAttribute('aria-expanded', String(open))
                row.toggleAttribute('data-open', open)
                if (!open) {
                  sub.nav.highlight(null, false)
                  if (reason === 'escape' || reason === 'key') row.focus({ preventScroll: true })
                }
              },
            }),
            nav: null as unknown as Roving,
          }
          sub.nav = navOf(built, sub.layer, card.el, sub)
          subs.push(sub)
          return
        }
      }
    }
    for (const n of nodes) rowOf(n, list)
    return { list, subs }
  }

  function paintRadio(group: Element, value: string | null) {
    for (const row of group.querySelectorAll<HTMLElement>('[role=menuitemradio]')) {
      const on = row.getAttribute('data-value') === value
      row.setAttribute('aria-checked', String(on))
      row.toggleAttribute('data-checked', on)
      row.toggleAttribute('data-unchecked', !on)
      const mark = row.querySelector('[data-indicator]')
      if (on && !mark) row.append(h('span', { 'data-indicator': '', class: 'ml-auto pl-4' }, h('span', { 'aria-hidden': 'true', class: 'block size-2 rounded-full bg-current' })))
      if (!on) mark?.remove()
    }
  }

  function navOf(built: Built, own: Layer, home: HTMLElement, parent?: Sub): Roving {
    // (A submenu's rows are in its own card, in the top layer: never among these.)
    const items = () => Array.from(built.list.querySelectorAll<HTMLElement>(ITEM))
    const subOf = (row: HTMLElement | null) => built.subs.find((s) => s.trigger === row)
    let hover: ReturnType<typeof setTimeout> | undefined
    const openSub = (sub: Sub, focusFirst: boolean) => {
      for (const other of built.subs) if (other !== sub) other.layer.hide('parent')
      sub.layer.show(focusFirst ? 'key' : 'hover')
      if (focusFirst) sub.nav.first()
    }
    const nav = roving(built.list, {
      items,
      loop: true,
      focusHome: home,
      pick(item, ev) {
        const sub = subOf(item)
        if (sub) return openSub(sub, true)
        const role = item.getAttribute('role')
        const value = item.getAttribute('data-value') ?? ''
        if (role === 'menuitemcheckbox') {
          const on = item.getAttribute('aria-checked') !== 'true'
          ;(item as HTMLElement & { _paint?: (on: boolean) => void })._paint?.(on)
          o.onCheckedChange?.(value, on)
          return
        }
        if (role === 'menuitemradio') {
          const group = item.closest('[data-radio]')!
          paintRadio(group, value)
          o.onRadioChange?.(group.getAttribute('data-radio') ?? '', value)
          return
        }
        o.onSelect?.(value, item.getAttribute('data-label') ?? '')
        pop.hide('pick')
        // (A link's own click goes where it points; a key goes there too.)
        if (item instanceof HTMLAnchorElement && item.href && ev.type === 'keydown') location.assign(item.href)
      },
      keys(ev, current) {
        if (ev.key === 'Tab') {
          pop.hide('focus')
          return false
        }
        if (ev.key === 'ArrowRight') {
          const sub = subOf(current)
          if (sub) {
            ev.preventDefault()
            openSub(sub, true)
            return true
          }
        }
        if (ev.key === 'ArrowLeft' && parent) {
          ev.preventDefault()
          own.hide('key')
          return true
        }
        return false
      },
    })
    // A pointer over a submenu's row opens it after a moment; over another row, the open one closes.
    built.list.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'touch') return
      const row = ev.target instanceof Element ? ev.target.closest<HTMLElement>(ITEM) : null
      if (!row) return
      const sub = subOf(row)
      clearTimeout(hover)
      if (sub && !sub.layer.open) hover = setTimeout(() => openSub(sub, false), 100)
      else if (!sub) hover = setTimeout(() => built.subs.forEach((s) => s.layer.hide('parent')), 100)
    })
    return nav
  }

  return {
    trigger,
    content,
    popup,
    open: () => show('pointer'),
    close: () => pop.hide('api'),
    destroy() {
      const subsOf = (b: Built): Sub[] => b.subs.flatMap((s) => [s, ...subsOf(s.built)])
      for (const sub of subsOf(root)) {
        sub.nav.destroy()
        sub.layer.destroy()
        sub.card.destroy()
        sub.card.el.remove()
      }
      nav.destroy()
      pop.destroy()
      for (const off of cleanups) off()
      content.remove()
    },
  }
}
