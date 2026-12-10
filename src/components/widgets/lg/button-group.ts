// GlassButtonGroup (glass-button-group.tsx) for plain DOM: related actions in one body of liquid
// glass. The buttons share a single lens: point at any of them and the whole body swells, press
// one and it grows. Groups in a group keep some actions together and some apart: the outer group
// only spaces them. An item that is an icon can show its word under the pointer or the keyboard's
// focus (`reveal`): the icon stays, the word comes in beside it and the body grows with it.
// The classes, sizes and the reveal are the original's; UI SDK's Toolbar (one tab stop, the arrow
// keys, Home and End, disabled items that stay reachable, ARIA) is done here by hand.
// MIT — https://github.com/bilalgursen/liquid-glass

import { h, tw } from './dom'
import type { GlassTempo } from './engine'
import { GLASS_REVEAL, followGlass, glassLayer, glassReveal, type GlassLayerHandle, type GlassMaterial, type GlassRevealHandle } from './layer'
import { glassMenu, type GlassMenuOptions } from './menu'
import { popupAnchor } from './popup'

export type GlassButtonGroupSize = 'sm' | 'md' | 'lg'
export type GlassButtonGroupOrientation = 'horizontal' | 'vertical'

// The body: its padding, and its corners when stacked (an item's half height plus the padding,
// so the items sit concentric in the corners). Side by side it is a pill.
const bodies: Record<GlassButtonGroupSize, { pad: string; stacked: string }> = {
  sm: { pad: 'p-0.5', stacked: 'rounded-[16px]' },
  md: { pad: 'p-1', stacked: 'rounded-[20px]' },
  lg: { pad: 'p-1', stacked: 'rounded-[24px]' },
}

// A separator in a row is half an item tall. (A share of the row's height would be none at all:
// the row has no height of its own to take a share of.)
const rules: Record<GlassButtonGroupSize, string> = { sm: 'h-3.5', md: 'h-4', lg: 'h-5' }

const items: Record<GlassButtonGroupSize, string> = {
  sm: 'h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5',
  md: 'h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4',
  lg: 'h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]',
}

// An item's padding at each end (px), as `items` has it: an item with `reveal` goes between none and this.
const pads: Record<GlassButtonGroupSize, number> = { sm: 12, md: 14, lg: 18 }
/** The space between an item's icon and its word (px), as `items` has it. */
const gaps: Record<GlassButtonGroupSize, number> = { sm: 6, md: 8, lg: 8 }
/** How long a word a finger brought stays after the finger has lifted (ms). */
const TOUCH_HOLD = 1200

// The glass sizes its shadow by its height. A stack is several items tall: bring the shadow
// back to about one item's.
const STACKED = { shadowOffset: 0.35, shadowSoftness: 0.35 }

// Tinted glass with no `bg-*` class of your own is white, in light and dark.
const WHITE = 'bg-white text-neutral-900'

// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback: Record<GlassMaterial, string> = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear:
    'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

/** One child of a group. Tailwind `class`es are the original's (prefixed for you). */
export type GlassGroupChild =
  | {
      kind: 'item'
      /** The item's children: an icon, a word, or both. */
      content: (Node | string)[]
      /** The item's word, for an item that is an icon: it comes in beside the icon under the pointer or the keyboard's focus. */
      reveal?: string
      label?: string
      class?: string
      disabled?: boolean
      onClick?: (e: MouseEvent) => void
      /** The element made. */
      ref?: (el: HTMLButtonElement) => void
      /** The item is the trigger of its group's `menu`. */
      menu?: true
    }
  | { kind: 'separator'; class?: string }
  | { kind: 'text'; content: (Node | string)[]; class?: string }
  | ({ kind: 'group' } & GlassButtonGroupOptions)

export type GlassButtonGroupOptions = {
  children: GlassGroupChild[]
  /** Side by side (default) or stacked. */
  orientation?: GlassButtonGroupOrientation
  /** Height of a horizontal group: 32, 40 or 48 px. Its items follow. */
  size?: GlassButtonGroupSize
  /** Glass look. Default `tinted`: white, or the colour of your own `bg-*` class. `clear` bends the page behind it. */
  material?: GlassMaterial
  /** Clear glass: how much tint covers the backdrop (0–1). */
  tint?: number
  /** Stops every item from being used. They stay reachable with the arrow keys. */
  disabled?: boolean
  /** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
  loop?: boolean
  tempo?: GlassTempo
  /** Tailwind classes, as the original's `className` (prefixed for you). */
  class?: string
  /** Plain classes of your own (unprefixed). */
  className?: string
  label?: string
  /** A GlassMenu around the group: the item with `menu` opens it, and the group is its anchor, so the list swells out of its body. */
  menu?: Omit<GlassMenuOptions, 'trigger' | 'anchorHost' | 'kind'>
}

export type GlassButtonGroupHandle = {
  el: HTMLElement
  /** Puts a menu's list beside its group: call it once the group is in the page, when the outermost group has the menu. */
  place: () => void
  destroy: () => void
}

type Ctx = { size: GlassButtonGroupSize; vertical: boolean; disabled: boolean; cleanups: (() => void)[] }

function item(c: Extract<GlassGroupChild, { kind: 'item' }>, ctx: Ctx): HTMLButtonElement {
  const { size } = ctx
  // No fill of its own, under the pointer either: the glass answers for the whole group.
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`
  const opening = c.reveal !== undefined
  // An icon whose word comes in beside it (`reveal`): square at rest, with its padding once open
  // (or wherever the page keeps the word shown, `--glass-open`).
  const shape = opening ? `transition-[padding] ${GLASS_REVEAL}` : ''
  const el = h('button', { type: 'button', 'data-glass-group-item': '', class: `${classes} ${shape} ${c.class ?? ''}` })
  const disabled = ctx.disabled || !!c.disabled
  if (disabled) {
    el.setAttribute('aria-disabled', 'true')
    el.setAttribute('data-disabled', '')
  }
  if (c.label) el.setAttribute('aria-label', c.label)
  el.setAttribute('data-orientation', ctx.vertical ? 'vertical' : 'horizontal')
  if (c.onClick)
    el.addEventListener('click', (e) => {
      if (el.getAttribute('aria-disabled') === 'true') return
      c.onClick!(e)
    })
  if (!opening) {
    el.append(...c.content)
    c.ref?.(el)
    return el
  }
  // The body grows with it and the bodies beside it are pushed along, so their glass follows.
  if (!c.label) el.setAttribute('aria-label', c.reveal!)
  el.style.setProperty('--glass-gap', `${gaps[size]}px`)
  let open = false
  let closing = 0
  const icon = c.content.length === 1 && typeof c.content[0] !== 'string' ? (c.content[0] as Node) : h('span', { class: 'inline-flex items-center' }, ...c.content)
  const face: GlassRevealHandle = glassReveal(c.reveal!, icon, false, true)
  el.append(face.el)
  const paint = () => (el.style.paddingInline = `calc(${pads[size]}px * max(var(--glass-open, 0), ${open ? 1 : 0}))`)
  paint()
  const turn = (next: boolean, after = 0) => {
    clearTimeout(closing)
    const go = () => {
      open = next
      face.set(next)
      paint()
      followGlass(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el)
    }
    if (after) closing = window.setTimeout(go, after)
    else go()
  }
  el.addEventListener('pointerenter', () => turn(true))
  // (A finger leaves as it lifts: the word stays a moment, long enough to be read.)
  el.addEventListener('pointerleave', (e) => turn(false, e.pointerType === 'touch' ? TOUCH_HOLD : 0))
  el.addEventListener('focus', () => el.matches(':focus-visible') && turn(true))
  el.addEventListener('blur', () => turn(false))
  ctx.cleanups.push(() => {
    clearTimeout(closing)
    face.destroy()
  })
  c.ref?.(el)
  return el
}

/** A hairline between two items. It turns with the group. */
function separator(c: Extract<GlassGroupChild, { kind: 'separator' }>, ctx: Ctx) {
  return h('span', {
    role: 'separator',
    'aria-orientation': ctx.vertical ? 'horizontal' : 'vertical',
    class: `shrink-0 bg-current opacity-20 ${ctx.vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[ctx.size]} w-px`} ${c.class ?? ''}`,
  })
}

/** Text that is not a button: a unit, a count, a label for the items next to it. */
function text(c: Extract<GlassGroupChild, { kind: 'text' }>, ctx: Ctx) {
  return h('span', { class: `inline-flex shrink-0 items-center justify-center ${items[ctx.size]} font-medium opacity-70 ${c.class ?? ''}` }, ...c.content)
}

function body(o: GlassButtonGroupOptions, cleanups: (() => void)[], nested: boolean, parentDisabled: boolean, mounts: (() => void)[]): HTMLElement {
  const orientation = o.orientation ?? 'horizontal'
  const vertical = orientation === 'vertical'
  const size = o.size ?? 'md'
  const material = o.material ?? 'tinted'
  const own = o.class ?? ''
  const disabled = parentDisabled || !!o.disabled
  // A group of groups is only a row (or a stack) with space between them: each inner group
  // is its own body of glass, so some actions sit together and some apart.
  if (o.children.some((c) => c.kind === 'group')) {
    const el = h('div', { class: `inline-flex shrink-0 gap-2 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${own}` })
    for (const c of o.children) if (c.kind === 'group') el.append(body(c, cleanups, true, disabled, mounts))
    if (o.tempo) el.setAttribute('data-glass-tempo', o.tempo)
    frame(el, nested, orientation, disabled, o)
    return el
  }
  const white = material === 'tinted' && !/(^|\s)!?bg-/.test(own) ? WHITE : ''
  // Any `rounded-*` class of your own replaces the group's corners.
  const corners = /(^|\s)!?rounded-/.test(own) ? '' : vertical ? bodies[size].stacked : 'rounded-full'
  const el = h('div', {
    'data-glass-host': '',
    class: `inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${bodies[size].pad} font-semibold whitespace-nowrap select-none ${fallback[material]} ${white} ${own}`,
  })
  if (o.className) el.className += ` ${o.className}`
  if (o.tempo) el.setAttribute('data-glass-tempo', o.tempo)
  if (o.menu && material === 'tinted') el.setAttribute('data-glass-fill', '')
  frame(el, nested, orientation, disabled, o)
  const ctx: Ctx = { size, vertical, disabled, cleanups }
  let opener: HTMLButtonElement | null = null
  for (const c of o.children) {
    if (c.kind === 'item') {
      const b = item(c, ctx)
      if (c.menu) opener = b
      el.append(b)
    }
    else if (c.kind === 'separator') el.append(separator(c, ctx))
    else if (c.kind === 'text') el.append(text(c, ctx))
  }
  // The glass layer must be the host's first child.
  if (o.menu && opener) {
    const m = glassMenu({ ...o.menu, kind: 'menu', trigger: opener, anchorHost: el })
    cleanups.push(popupAnchor(m.popup, el), () => m.destroy())
    // (The menu's list goes beside the group, once the group is in its row.)
    mounts.push(() => el.parentNode && !m.content.parentNode && el.after(m.content))
  } else {
    const layer: GlassLayerHandle | null = glassLayer(el, { material, tint: o.tint, optics: vertical ? STACKED : undefined })
    if (layer) cleanups.push(() => layer.destroy())
  }
  return el
}

/** The group's element: the toolbar itself, or a group of the toolbar it is nested in. */
function frame(el: HTMLElement, nested: boolean, orientation: GlassButtonGroupOrientation, disabled: boolean, o: GlassButtonGroupOptions) {
  el.setAttribute('role', nested ? 'group' : 'toolbar')
  if (!nested) {
    el.setAttribute('aria-orientation', orientation)
    el.setAttribute('data-orientation', orientation)
  }
  if (disabled) el.setAttribute('data-disabled', '')
  if (o.label) el.setAttribute('aria-label', o.label)
}

/** UI SDK's Toolbar: one tab stop for all of it, the arrow keys (Home and End too) move between its items. */
function toolbar(root: HTMLElement, vertical: boolean, loop: boolean): () => void {
  const all = () => Array.from(root.querySelectorAll<HTMLElement>('[data-glass-group-item]'))
  let stop: HTMLElement | null = null
  const sync = () => {
    const list = all()
    if (!stop || !list.includes(stop)) stop = list[0] ?? null
    for (const el of list) el.tabIndex = el === stop ? 0 : -1
  }
  sync()
  const onFocus = (e: FocusEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-glass-group-item]')
    if (t && root.contains(t)) {
      stop = t
      sync()
    }
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const list = all()
    const at = list.indexOf(document.activeElement as HTMLElement)
    if (at < 0) return
    const rtl = getComputedStyle(root).direction === 'rtl'
    const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
    const on = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    let to = -1
    if (e.key === on) to = at + 1 < list.length ? at + 1 : loop ? 0 : at
    else if (e.key === back) to = at > 0 ? at - 1 : loop ? list.length - 1 : at
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = list.length - 1
    else return
    e.preventDefault()
    list[to]?.focus()
  }
  root.addEventListener('focusin', onFocus)
  root.addEventListener('keydown', onKey)
  return () => {
    root.removeEventListener('focusin', onFocus)
    root.removeEventListener('keydown', onKey)
  }
}

export function glassButtonGroup(o: GlassButtonGroupOptions): GlassButtonGroupHandle {
  const cleanups: (() => void)[] = []
  const mounts: (() => void)[] = []
  const el = body(o, cleanups, false, false, mounts)
  mounts.forEach((f) => f())
  el.setAttribute('data-mo-lg', '')
  if (o.className && !el.hasAttribute('data-glass-host')) el.className += ` ${o.className}`
  cleanups.push(toolbar(el, o.orientation === 'vertical', o.loop ?? true))
  return {
    el,
    place: () => mounts.forEach((f) => f()),
    destroy() {
      cleanups.forEach((f) => f())
      el.remove()
    },
  }
}

/** The classes an item uses (for a trigger made elsewhere). */
export const groupItemClass = (size: GlassButtonGroupSize) => tw(items[size])
