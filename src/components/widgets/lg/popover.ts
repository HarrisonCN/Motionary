// GlassPopover (glass-popover.tsx) for plain DOM: a small surface its button unfolds into, right
// where the button is. The popover grows around the button (`over: 'edge'`: from its edge), thrown
// a little way by its own weight and coming up into place from below (`from: 'top'`: down from
// above), then settled; closing, the content fades first, the surface slides back into the button
// and the button's label comes back letter by letter (popup.ts, `opening: 'morph'`). The classes
// are the original's; the behaviour UI SDK's Popover gives it there is headless.ts here.
// MIT — https://github.com/bilalgursen/liquid-glass

import { h } from './dom'
import type { GlassTempo } from './engine'
import { control, layer, uid, type Align, type Side } from './headless'
import { OVER_CENTER, OVER_EDGE, glassPopup, popupAnchor, popupSurface, spellLabel } from './popup'

const OVER = { center: OVER_CENTER, edge: OVER_EDGE }

const TRIGGER =
  'inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0'

export type GlassPopoverOptions = {
  /** The button's children: plain text among them comes back letter by letter. */
  label: (Node | string)[]
  /** The popover's children (inside its `data-glass-list` column). */
  children?: (Node | string)[]
  /** Which way the popover comes into place (default `bottom`: up from below). */
  from?: 'top' | 'bottom'
  /** Around the button (`center`, default) or from its edge. */
  over?: 'center' | 'edge'
  side?: Side
  align?: Align
  /** Place it yourself: no centring over the button. */
  sideOffset?: number
  tempo?: GlassTempo
  triggerClass?: string
  contentClass?: string
  onOpenChange?: (open: boolean) => void
}

export type GlassPopoverHandle = {
  trigger: HTMLButtonElement
  content: HTMLElement
  /** The column the children go in. */
  body: HTMLElement
  /** Puts new children on the button (its label is spelled again). */
  setLabel(label: (Node | string)[]): void
  open(): void
  close(): void
  destroy(): void
}

export function glassPopover(o: GlassPopoverOptions): GlassPopoverHandle {
  const popup = glassPopup({ opening: 'morph', from: o.from ?? 'bottom', tempo: o.tempo })
  const id = uid('glass-popover')
  const over = o.over ?? 'center'
  // One element: the label goes as the glass leaves, and its text comes back letter by letter.
  const face = h('span', { class: 'inline-flex items-center gap-[inherit]' }, ...spellLabel(o.label))
  const trigger = h(
    'button',
    { type: 'button', id: `${id}-trigger`, 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': `${id}-content`, 'data-glass-host': '', 'data-mo-lg': '', class: `${TRIGGER} ${o.triggerClass ?? ''}` },
    face,
  )
  const body = h('div', { 'data-glass-list': '', class: 'flex flex-col gap-3' }, ...(o.children ?? []))
  const content = h(
    'div',
    {
      id: `${id}-content`,
      role: 'dialog',
      tabindex: '-1',
      'data-glass-popup': '',
      'data-glass-skip': '',
      'data-mo-lg': '',
      class: `group/glass w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${o.sideOffset === undefined ? OVER[over] : ''} ${o.contentClass ?? ''}`,
    },
    body,
  )
  // A title and a description inside name and describe it.
  const title = body.querySelector('h2')
  if (title) content.setAttribute('aria-labelledby', title.id || (title.id = `${id}-title`))
  const description = body.querySelector('p')
  if (description) content.setAttribute('aria-describedby', description.id || (description.id = `${id}-description`))

  const offAnchor = popupAnchor(popup, trigger)
  const offSurface = popupSurface(popup, content)
  const pop = layer(content, {
    anchor: () => trigger,
    placement: () => ({ side: over === 'center' ? 'bottom' : (o.side ?? 'bottom'), align: o.align ?? 'center', sideOffset: o.sideOffset ?? 0 }),
    inside: () => [trigger],
    onOpenChange(open, reason) {
      trigger.setAttribute('aria-expanded', String(open))
      trigger.toggleAttribute('data-popup-open', open)
      if (open) content.focus({ preventScroll: true })
      else if (reason !== 'outside' && reason !== 'focus') trigger.focus({ preventScroll: true })
      o.onOpenChange?.(open)
    },
  })
  const offControl = control(trigger, (open) => (open ? pop.show('trigger') : pop.hide('trigger')), () => pop.open)
  // A Close inside closes it, after its own click has run; focus leaving the popover closes it too.
  const onClick = (ev: MouseEvent) => {
    if (ev.target instanceof Element && ev.target.closest('[data-glass-close]') && !ev.defaultPrevented) queueMicrotask(() => pop.hide('pick'))
  }
  const onFocusOut = (ev: FocusEvent) => {
    const next = ev.relatedTarget
    if (pop.open && next instanceof Node && !content.contains(next) && !trigger.contains(next)) pop.hide('focus')
  }
  content.addEventListener('click', onClick)
  content.addEventListener('focusout', onFocusOut)

  return {
    trigger,
    content,
    body,
    setLabel(label) {
      face.replaceChildren(...spellLabel(label))
    },
    open: () => pop.show('api'),
    close: () => pop.hide('api'),
    destroy() {
      content.removeEventListener('click', onClick)
      content.removeEventListener('focusout', onFocusOut)
      offControl()
      pop.destroy()
      offSurface()
      offAnchor()
      content.remove()
    },
  }
}

/** Names the popover (an `h2`). */
export const popoverTitle = (text: string | Node, className = '') => h('h2', { class: `px-1 text-base font-semibold tracking-tight ${className}` }, text)

/** Says what the popover is for (a `p`). */
export const popoverDescription = (text: string | Node, className = '') => h('p', { class: `-mt-2 px-1 text-sm leading-relaxed opacity-70 ${className}` }, text)

/** A button that closes the popover; its own click runs first. */
export function popoverClose({ variant = 'quiet', className = '', children, onClick }: { variant?: 'quiet' | 'solid'; className?: string; children: (Node | string)[]; onClick?: (ev: MouseEvent) => void }) {
  const look =
    variant === 'solid'
      ? 'bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200'
      : 'bg-current/10 hover:bg-current/15'
  const button = h(
    'button',
    {
      type: 'button',
      // A press lights the surface where it lands, as a choice in a menu does.
      'data-glass-pick': '',
      'data-glass-close': '',
      class: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4 [&_svg]:shrink-0 ${look} ${className}`,
    },
    ...children,
  )
  if (onClick) button.addEventListener('click', onClick)
  return button
}
