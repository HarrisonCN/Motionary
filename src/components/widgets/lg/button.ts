// GlassButton, ported from Liquid Glass UI (glass-button.tsx). A button made of liquid glass:
// it swells under the pointer and grows when pressed; a pointer that holds it and drags away
// pulls it after itself, stretched like gel. Clear glass bends the page behind it; tinted glass
// takes its colour from the button's own CSS background. A label or an icon that changes comes
// in out of a blur, letter by letter for plain text.
// Classes, sizes and the fallback look are the original's. MIT — https://github.com/bilalgursen/liquid-glass

import type { GlassTempo } from './engine'
import { glassLayer, type GlassLayerHandle, type GlassMaterial } from './layer'
import { h, swapInto, tw } from './dom'

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl'

export const BUTTON_SIZES: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
}

// The look before the glass draws (first paint, and the permanent look without WebGL2).
export const BUTTON_FALLBACK: Record<GlassMaterial, string> = {
  clear:
    'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export type GlassButtonOptions = {
  label?: string | Node | null
  material?: GlassMaterial
  size?: GlassButtonSize
  icon?: Node | null
  iconPosition?: 'start' | 'end'
  tint?: number
  pull?: boolean
  tempo?: GlassTempo
  /** Classes of your own (unprefixed: they come from your page), as `className` in the original. */
  className?: string
  /** `a` renders a link (the original's `asChild` on an <a>). */
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  /** Runs on press; a Promise keeps the button pending (no second press, aria-busy) until it settles. */
  onPress?: (e: MouseEvent) => unknown
  attrs?: Record<string, string>
}

export type GlassButtonHandle = {
  el: HTMLElement
  layer: GlassLayerHandle | null
  setLabel: (next: string | Node | null) => void
  setIcon: (next: Node | null) => void
  readonly pending: boolean
  destroy: () => void
}

export function glassButton(o: GlassButtonOptions = {}): GlassButtonHandle {
  const material = o.material ?? 'clear'
  const size = o.size ?? 'md'
  const own = o.className ?? ''
  const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full'
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${BUTTON_SIZES[size]} ${BUTTON_FALLBACK[material]}`
  const el: HTMLElement = o.href ? h('a', { href: o.href }) : h('button', { type: o.type ?? 'button' })
  el.setAttribute('class', `${tw(classes)} ${own}`.trim())
  el.setAttribute('data-glass-host', '')
  el.setAttribute('data-mo-lg', '')
  if (o.tempo) el.setAttribute('data-glass-tempo', o.tempo)
  if (o.disabled) el.setAttribute(o.href ? 'aria-disabled' : 'disabled', o.href ? 'true' : '')
  for (const k in o.attrs ?? {}) el.setAttribute(k, o.attrs![k])
  const pos = o.iconPosition ?? 'end'
  // GlassSwap: each slot shows what it holds as the host's own children (`display: contents`).
  const slot = () => h('span', { style: { display: 'contents' } })
  const iconSlot = slot()
  const labelSlot = slot()
  swapInto(iconSlot, o.icon ?? null, true)
  swapInto(labelSlot, o.label ?? null, true)
  if (pos === 'start') el.append(iconSlot, labelSlot)
  else el.append(labelSlot, iconSlot)
  // The glass layer must be the host's first child: glassLayer puts its canvas first.
  const layer = glassLayer(el, { material, tint: o.tint, pull: o.pull ?? true })
  let pending = false
  const onClick = (e: MouseEvent) => {
    if (pending || el.matches(':disabled,[aria-disabled=true]')) return e.preventDefault()
    const r = o.onPress?.(e)
    if (r && typeof (r as Promise<unknown>).then === 'function') {
      pending = true
      el.setAttribute('aria-busy', 'true')
      el.setAttribute('data-pending', '')
      const done = () => {
        pending = false
        el.removeAttribute('aria-busy')
        el.removeAttribute('data-pending')
      }
      ;(r as Promise<unknown>).then(done, done)
    }
  }
  el.addEventListener('click', onClick)
  let label = o.label ?? null
  let icon = o.icon ?? null
  return {
    el,
    layer,
    get pending() {
      return pending
    },
    setLabel(next) {
      if (next === label || (typeof next === 'string' && next === label)) return
      label = next
      swapInto(labelSlot, next)
    },
    setIcon(next) {
      if (next === icon) return
      icon = next
      swapInto(iconSlot, next)
    },
    destroy() {
      el.removeEventListener('click', onClick)
      layer?.destroy()
    },
  }
}
