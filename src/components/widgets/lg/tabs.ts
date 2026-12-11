// GlassTabs, ported from Liquid Glass UI (glass-tabs.tsx): a segmented control whose selection slides as a liquid glass
// lens (lens.ts). Behaviour is UI SDK's segmented control, as the original uses it: a radiogroup with one tab stop,
// arrow keys that move the selection, and a hidden radio per option so `name` submits with a form. Colours come from
// the classes below: `highlightClassName` recolours the lens. Classes and sizes are the original's. MIT —
// https://github.com/bilalgursen/liquid-glass

import { glassLens, type GlassLensHandle } from './lens'
import { h, tw } from './dom'

export type GlassTabOption = { value: string; label?: string | Node | null; icon?: Node | null; ariaLabel?: string; disabled?: boolean }

export type GlassTabsOptions = {
  options: readonly GlassTabOption[]
  value: string | null
  onValueChange?: (value: string) => void
  ariaLabel: string
  /** Side by side (default) or stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** Submits the selected value under this name with the form around it. */
  name?: string
  size?: 'sm' | 'md' | 'lg'
  /** Classes of the selected (resting) pill; its background colour is the lens colour. */
  highlightClassName?: string
  className?: string
  disabled?: boolean
}

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
}

// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
  sm: 'rounded-[18px]',
  md: 'rounded-[20px]',
  lg: 'rounded-[24px]',
}

const ITEM =
  'relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0'
const SELECTED = 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
const UNSELECTED = 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'

export type GlassTabsHandle = {
  el: HTMLDivElement
  readonly value: string | null
  /** Selects a value (the lens slides to it); `notify` tells `onValueChange`. */
  select: (value: string | null, notify?: boolean) => void
  lens: GlassLensHandle
  destroy: () => void
}

/** Hidden radio of an item: the form submits, resets and validates it (UI SDK's hiddenInputStyle). */
const HIDDEN =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none'

export function glassTabs(o: GlassTabsOptions): GlassTabsHandle {
  const size = o.size ?? 'md'
  const orientation = o.orientation ?? 'horizontal'
  const vertical = orientation === 'vertical'
  const className = o.className ?? ''
  const highlight = o.highlightClassName ?? 'bg-white dark:bg-neutral-700'
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full'
  let value = o.value
  const root = h('div', {
    role: 'radiogroup',
    'aria-label': o.ariaLabel,
    'aria-orientation': orientation,
    'data-orientation': orientation,
    'data-glass-host': '',
    'data-mo-lg': '',
    ...(o.disabled ? { 'aria-disabled': 'true', 'data-disabled': '' } : {}),
  })
  root.setAttribute('class', `${tw(`relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} bg-black/[0.05] p-1 dark:bg-white/[0.08]`)} ${className}`.trim())
  const lens = glassLens(root, { orientation })
  const items = o.options.map((opt) => {
    const el = h('button', { type: 'button', role: 'radio', 'data-value': opt.value, ...(opt.ariaLabel ? { 'aria-label': opt.ariaLabel } : {}), ...(opt.disabled ? { disabled: '' } : {}) })
    if (opt.icon) el.append(h('span', { class: 'relative z-20 flex' }, opt.icon))
    if (opt.label !== undefined && opt.label !== null && opt.label !== '') el.append(h('span', { class: 'relative z-20' }, opt.label))
    const input = h('input', { type: 'radio', value: opt.value, 'aria-hidden': 'true', tabindex: '-1', ...(o.name ? { name: o.name } : {}), ...(opt.disabled || o.disabled ? { disabled: '' } : {}) })
    input.style.cssText = HIDDEN
    el.append(input)
    root.append(el)
    return { opt, el, input }
  })
  let hl: HTMLSpanElement | null = null
  const paint = () => {
    const stop = items.find((i) => i.opt.value === value && !i.opt.disabled) ?? items.find((i) => !i.opt.disabled)
    for (const i of items) {
      const selected = i.opt.value === value
      i.el.setAttribute('class', tw(`${ITEM} ${sizes[size]} ${selected ? SELECTED : UNSELECTED}`))
      i.el.setAttribute('aria-checked', String(selected))
      i.el.toggleAttribute('data-checked', selected)
      i.el.toggleAttribute('data-unchecked', !selected)
      i.el.toggleAttribute('data-disabled', !!(i.opt.disabled || o.disabled))
      if (o.disabled && !i.opt.disabled) i.el.setAttribute('aria-disabled', 'true')
      i.el.tabIndex = o.disabled ? -1 : i === stop ? 0 : -1
      i.input.checked = selected
      if (selected) {
        hl?.remove()
        hl = h('span', { 'aria-hidden': 'true', 'data-glass-highlight': '' })
        hl.setAttribute('class', tw(`absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${highlight}`))
        i.el.prepend(hl)
      }
    }
    if (!items.some((i) => i.opt.value === value)) {
      hl?.remove()
      hl = null
    }
  }
  const select = (next: string | null, notify = false) => {
    if (next === value) return
    value = next
    paint()
    lens.sync(true)
    if (notify && next !== null) o.onValueChange?.(next)
  }
  const press = (e: MouseEvent) => {
    const item = items.find((i) => i.el === (e.target as Element).closest('[role="radio"]'))
    e.preventDefault()
    if (!item || item.opt.disabled || o.disabled) return
    select(item.opt.value, true)
  }
  const keys = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const at = items.findIndex((i) => i.el === e.target)
    if (at < 0) return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) (root.closest('form') as HTMLFormElement | null)?.requestSubmit?.()
      return
    }
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step || o.disabled) return
    e.preventDefault()
    const dir = step * (!vertical && getComputedStyle(root).direction === 'rtl' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ? -1 : 1)
    for (let n = 1; n <= items.length; n++) {
      const next = items[(at + dir * n + items.length * n) % items.length]
      if (next.opt.disabled) continue
      next.el.focus()
      select(next.opt.value, true)
      break
    }
  }
  root.addEventListener('click', press)
  root.addEventListener('keydown', keys)
  paint()
  return {
    el: root,
    get value() {
      return value
    },
    select,
    lens,
    destroy() {
      root.removeEventListener('click', press)
      root.removeEventListener('keydown', keys)
      lens.destroy()
    },
  }
}
