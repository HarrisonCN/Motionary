// The docs demos of GlassBadge (docs/demos/glass-badge-*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassBadge, type GlassBadgeOptions } from '../badge'
import { h, tw } from '../dom'
import { hugeicon } from '../hugeicons'
import { bag, type Demo } from './types'

type K = ReturnType<typeof bag>
/** A badge with the demo's Tailwind classes; it starts once the demo is in the page. */
const badge = (k: K, text: string, o: Omit<GlassBadgeOptions, 'text' | 'className'> & { class?: string } = {}) => {
  const { class: own, ...rest } = o
  const b = k.keep(glassBadge({ ...rest, text, className: own ? tw(own) : undefined }))
  k.later(b.start)
  return b.el
}

// A plain card with one orange badge on its corner. Hover the card: the text flows faster.
export function badgeBasic(): Demo {
  const k = bag()
  // The month we are in, in Turkish.
  const month = new Intl.DateTimeFormat('tr-TR', { month: 'long' }).format(new Date())
  return k.done(
    h(
      'div',
      { class: 'relative w-full max-w-xs rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20' },
      h('p', { class: 'font-display text-2xl text-neutral-950 dark:text-white' }, month),
      h('p', { class: 'mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400' }, 'Sliders, switches and checkboxes, now in liquid glass.'),
      badge(k, 'New', { class: 'absolute -top-2.5 -right-2.5 bg-orange-600' }),
    ),
  )
}

// `bg-*` is the glass colour, `text-*` the flowing text, `dotColor` the separator.
export function badgeColors(): Demo {
  const apps = [
    { name: 'Notes', tile: 'bg-[#ffd60a]', badge: 'bg-neutral-900 text-white', dot: '#ffd60a', label: 'Beta' },
    { name: 'Radio', tile: 'bg-[#ff375f]', badge: 'bg-white text-neutral-900', dot: '#ff375f', label: 'Live' },
    { name: 'Studio', tile: 'bg-[#0a84ff]', badge: 'bg-amber-400 text-neutral-900', dot: '#ffffff', label: 'Pro' },
  ]
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'flex flex-wrap items-start justify-center gap-10' },
      ...apps.map((app) =>
        h(
          'div',
          { class: 'flex flex-col items-center gap-3' },
          h('div', { class: `relative size-28 rounded-[30px] ${app.tile}` }, badge(k, app.label, { class: `absolute -top-2 -right-3 ${app.badge}`, dotColor: app.dot })),
          h('p', { class: 'text-sm font-medium text-neutral-900 dark:text-white' }, app.name),
        ),
      ),
    ),
  )
}

// One badge, six colours: any `bg-*` with a `text-*` that reads on it, and a `dotColor` a shade away.
export function badgePalette(): Demo {
  const swatches = [
    { label: 'Open', badge: 'bg-emerald-600 text-white', dot: '#a7f3d0' },
    { label: 'Sale', badge: 'bg-rose-600 text-white', dot: '#fecdd3' },
    { label: 'Soon', badge: 'bg-amber-400 text-neutral-900', dot: '#78350f' },
    { label: 'Beta', badge: 'bg-sky-500 text-white', dot: '#e0f2fe' },
    { label: 'Pro', badge: 'bg-violet-600 text-white', dot: '#ddd6fe' },
    { label: 'New', badge: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900', dot: '#f97316' },
  ]
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'grid w-full max-w-md grid-cols-3 gap-2' },
      ...swatches.map((swatch) =>
        h(
          'div',
          { class: 'relative flex flex-col items-center gap-4 rounded-3xl bg-white px-4 py-7 dark:bg-neutral-800' },
          badge(k, swatch.label, { class: swatch.badge, dotColor: swatch.dot }),
          h('code', { class: 'text-xs text-neutral-600 dark:text-neutral-400' }, swatch.badge.split(' ')[0]),
        ),
      ),
    ),
  )
}

// A rose badge on the corner of a product: half over the yellow cover, half over the page.
export function badgeProduct(): Demo {
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative w-full max-w-xs' },
      h(
        'div',
        { class: 'flex aspect-[4/3] items-center justify-center rounded-[28px] bg-[#ffd60a]' },
        h(
          'span',
          { class: 'flex size-40 items-center justify-center rounded-full bg-neutral-900' },
          h('span', { class: 'flex size-14 items-center justify-center rounded-full bg-[#ff375f]' }, h('span', { class: 'size-2 rounded-full bg-[#ffd60a]' })),
        ),
      ),
      h(
        'div',
        { class: 'mt-4 flex items-baseline justify-between gap-4 px-1' },
        h('p', { class: 'text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white' }, 'Night Drive LP'),
        h('p', { class: 'text-[15px] text-neutral-600 tabular-nums dark:text-neutral-400' }, h('s', {}, '$26'), ' ', h('span', { class: 'font-semibold text-neutral-900 dark:text-white' }, '$18')),
      ),
      badge(k, 'Sale', { class: 'absolute -top-2.5 -right-2.5 bg-rose-600', dotColor: '#ffd60a' }),
    ),
  )
}

// An orange badge on one item of a dock: it hangs off its button's corner.
export function badgeDock(): Demo {
  const items = [
    { label: 'Home', icon: 'home01', active: true },
    { label: 'Search', icon: 'search01' },
    { label: 'Library', icon: 'library' },
    { label: 'Store', icon: 'shoppingbag01', badge: 'New' },
  ]
  const k = bag()
  return k.done(
    h(
      'nav',
      { 'aria-label': 'Dock', class: 'flex items-center gap-1.5 rounded-full bg-white p-2 dark:bg-neutral-800' },
      ...items.map((item) =>
        h(
          'button',
          {
            type: 'button',
            'aria-label': item.label,
            class: `relative flex size-14 items-center justify-center rounded-full ${item.active ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'text-neutral-500 dark:text-neutral-400'}`,
          },
          hugeicon(item.icon, tw('size-6')),
          item.badge ? badge(k, item.badge, { class: 'absolute -top-3 left-8 bg-orange-500', dotColor: '#fff7ed' }) : null,
        ),
      ),
    ),
  )
}

// A lower `tint` lets more of the backdrop through: the bands of the cover show in the glass.
export function badgeTint(): Demo {
  const bands = ['bg-[#0a84ff]', 'bg-[#ff375f]', 'bg-[#ffd60a]', 'bg-[#30d158]']
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative isolate w-full max-w-sm overflow-hidden rounded-[32px] p-7 pt-36' },
      h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex' }, ...bands.map((band) => h('span', { class: `flex-1 ${band}` }))),
      h('p', { class: 'text-2xl font-semibold tracking-tight text-white' }, 'Colour Fields'),
      h('p', { class: 'mt-1 text-[15px] text-white/80' }, 'Tonight, 21:00 · Hall B'),
      badge(k, 'Sold out', { class: 'absolute top-5 left-5 w-24 bg-black text-white', tint: 0.35, speed: 0.25, dotColor: '#ffd60a' }),
    ),
  )
}

// Without a position class the badge flows inline, next to a label.
export function badgeInline(): Demo {
  const plans = [
    { name: 'Starter', price: '$0', note: 'One project, community support' },
    { name: 'Team', price: '$24', note: 'Unlimited projects, shared library', badge: 'Popular' },
    { name: 'Scale', price: '$96', note: 'Audit log, SSO and priority support' },
  ]
  const k = bag()
  return k.done(
    h(
      'ul',
      { class: 'flex w-full max-w-md flex-col gap-2' },
      ...plans.map((plan) =>
        h(
          'li',
          { class: 'relative flex items-center gap-4 rounded-2xl bg-white px-5 py-4 dark:bg-neutral-800' },
          h(
            'span',
            { class: 'min-w-0 flex-1' },
            h(
              'span',
              { class: 'flex items-center gap-2.5' },
              h('span', { class: 'text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white' }, plan.name),
              plan.badge ? badge(k, plan.badge, { class: 'w-[72px] bg-violet-600', dotColor: '#c4b5fd' }) : null,
            ),
            h('span', { class: 'mt-0.5 block text-sm text-neutral-500 dark:text-neutral-400' }, plan.note),
          ),
          h('span', { class: 'text-xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, plan.price),
        ),
      ),
    ),
  )
}
