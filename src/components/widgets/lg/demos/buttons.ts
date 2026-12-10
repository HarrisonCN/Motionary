// The docs demos of GlassButton and GlassActionButton (docs/demos/glass-button-*.tsx,
// glass-action-button-*.tsx), built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassActionButton } from '../action-button'
import { glassButton, type GlassButtonOptions } from '../button'
import { h, tw } from '../dom'
import { hugeicon } from '../hugeicons'
import { demoGrid } from '../kit'
import { bag, type Demo } from './types'

const icon = (name: string) => hugeicon(name)!
/** A button with the demo's Tailwind classes (prefixed for the library's CSS). */
const button = (label: string | Node | null, o: Omit<GlassButtonOptions, 'label' | 'className'> & { class?: string } = {}) => {
  const { class: own, ...rest } = o
  return glassButton({ ...rest, label, className: own ? tw(own) : undefined })
}

// Clear glass bends whatever sits behind it: here, only a fine grid centred on the glass.
export function buttonClear(): Demo {
  const b = button('Play', { size: 'xl', tint: 0, icon: icon('play'), iconPosition: 'start' })
  return { el: h('div', { class: 'relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, demoGrid(13, 7), b.el), destroy: b.destroy }
}

// One row per prop, its values side by side. The buttons of a row sit 10 px apart.
export function buttonProps(): Demo {
  const k = bag()
  const row = (prop: string, ...kids: Node[]) =>
    h(
      'div',
      { class: 'flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6' },
      h('code', { class: 'w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400' }, prop),
      h('div', { class: 'relative isolate flex flex-wrap items-center gap-2.5' }, ...kids),
    )
  const b = (label: string | Node | null, o: Parameters<typeof button>[1] = {}) => k.keep(button(label, o)).el
  const plus = b(icon('plus'), { size: 'lg', material: 'tinted', class: 'w-12 bg-amber-500 !px-0 text-neutral-950', attrs: { 'aria-label': 'Add' } })
  const el = h(
    'div',
    { class: 'flex w-full max-w-xl flex-col gap-10' },
    row(
      'material',
      b('Clear', { size: 'lg' }),
      b('Save', { size: 'lg', material: 'tinted', class: 'bg-blue-600 text-white' }),
      b('Delete', { size: 'lg', material: 'tinted', class: 'bg-rose-600 text-white' }),
      b('Share', { size: 'lg', material: 'tinted', class: 'border border-black/15 bg-white text-neutral-900' }),
    ),
    row(
      'tint',
      ...[0, 0.25, 0.5, 0.75, 1].map((tint) =>
        h(
          'span',
          { class: 'relative isolate' },
          h('span', { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 size-16 -translate-1/2 rounded-full bg-[#ff6b35]' }),
          b(String(tint), { size: 'lg', tint, class: 'w-20 px-0' }),
        ),
      ),
    ),
    row(
      'size',
      ...(['sm', 'md', 'lg', 'xl'] as const).map((size) => b(size, { size, material: 'tinted', class: 'bg-emerald-600 text-white' })),
    ),
    row(
      'icon',
      b('Back', { size: 'lg', icon: icon('arrowleft02'), iconPosition: 'start' }),
      b('Next', { size: 'lg', material: 'tinted', class: 'bg-violet-600 text-white', icon: icon('arrowright02') }),
      plus,
    ),
    row(
      'pull',
      b('Hold and drag', { size: 'lg', material: 'tinted', class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' }),
      b('Stays put', { size: 'lg', pull: false }),
    ),
  )
  return k.done(el)
}

// Tinted glass takes the button's own background class. Top row: your colours. Bottom row: the four sizes.
export function buttonTinted(): Demo {
  const k = bag()
  const b = (label: string, o: Parameters<typeof button>[1]) => k.keep(button(label, o)).el
  return k.done(
    h(
      'div',
      { class: 'flex flex-col items-center gap-10' },
      h(
        'div',
        { class: 'flex flex-wrap items-center justify-center gap-3' },
        b('Continue', { material: 'tinted', size: 'lg', class: 'bg-blue-600 text-white' }),
        b('Publish', { material: 'tinted', size: 'lg', class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' }),
        b('Delete', { material: 'tinted', size: 'lg', class: 'bg-rose-600 text-white' }),
        b('Cancel', { material: 'tinted', size: 'lg', class: 'border border-black/15 bg-white text-neutral-900' }),
      ),
      h(
        'div',
        { class: 'flex flex-wrap items-center justify-center gap-3' },
        b('Small', { material: 'tinted', size: 'sm', class: 'bg-emerald-600 text-white' }),
        b('Medium', { material: 'tinted', size: 'md', class: 'bg-emerald-600 text-white' }),
        b('Large', { material: 'tinted', size: 'lg', class: 'bg-emerald-600 text-white' }),
        b('Extra large', { material: 'tinted', size: 'xl', class: 'bg-emerald-600 text-white' }),
      ),
    ),
  )
}

// `asChild` puts the glass on your own element: it stays a real link.
export function buttonLink(): Demo {
  const b = button('Read the docs', { material: 'tinted', size: 'lg', icon: icon('arrowright02'), class: 'bg-violet-600 text-white', href: 'https://liquidglass.onemorethink.dev/docs' })
  return {
    el: h(
      'div',
      { class: 'flex flex-col items-center gap-6 text-center' },
      h(
        'div',
        {},
        h('p', { class: 'text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white' }, 'Start building'),
        h('p', { class: 'mt-2 text-base text-neutral-600 dark:text-neutral-400' }, 'Everything you need is in the docs.'),
      ),
      b.el,
    ),
    destroy: b.destroy,
  }
}

// Clear glass over colour: flat discs of colour on a dark scene and a dark scrim over them.
export function buttonScrim(): Demo {
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative isolate flex h-96 w-full max-w-2xl flex-col items-start justify-end overflow-hidden rounded-3xl bg-[#0b1030] p-8' },
      h(
        'div',
        { 'aria-hidden': 'true', class: 'absolute inset-0 -z-20' },
        h('span', { class: 'absolute -top-24 -left-16 size-80 rounded-full bg-[#22d3ee]' }),
        h('span', { class: 'absolute -top-32 right-4 size-72 rounded-full bg-[#a855f7]' }),
        h('span', { class: 'absolute -right-20 -bottom-28 size-96 rounded-full bg-[#ec4899]' }),
        h('span', { class: 'absolute -bottom-40 left-24 size-80 rounded-full bg-[#1d4ed8]' }),
      ),
      h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 bg-black/35' }),
      h('p', { class: 'text-xs font-semibold tracking-[0.18em] text-white/70' }, 'TROMSØ · WINTER SEASON'),
      h('h3', { class: 'mt-2 max-w-sm text-4xl leading-[1.05] font-semibold tracking-tight text-white' }, 'Chase the northern lights'),
      h(
        'div',
        { class: 'mt-6 flex flex-wrap gap-3' },
        k.keep(button('Plan the trip', { size: 'lg', tint: 0.35, icon: icon('arrowright02') })).el,
        k.keep(button('Watch the film', { size: 'lg', tint: 0.15, icon: icon('play'), iconPosition: 'start' })).el,
      ),
    ),
  )
}

// The glass takes the button's own corners: fine ruled lines show the bend along the edges.
export function buttonCorners(): Demo {
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative isolate flex h-72 w-full max-w-2xl flex-wrap items-center justify-center gap-4 overflow-hidden rounded-3xl' },
      h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex flex-col justify-between' }, ...Array.from({ length: 33 }, () => h('span', { class: 'h-px bg-black/10 dark:bg-white/10' }))),
      k.keep(button('New project', { size: 'xl', tint: 0.3, class: 'rounded-2xl', icon: icon('plus'), iconPosition: 'start' })).el,
      k.keep(button('Open', { size: 'xl', material: 'tinted', class: 'rounded-2xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' })).el,
    ),
  )
}

// Hold a button and drag away (`pull`): it comes after the pointer through a rubber band. Behind
// them a ruler to read the stretch against, one thin line per tick, fainter towards the ends.
export function buttonPull(): Demo {
  const TICKS = 61
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative isolate flex h-72 w-full max-w-xl items-center justify-center gap-4 overflow-hidden' },
      h(
        'div',
        { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[7px]' },
        ...Array.from({ length: TICKS }, (_, i) =>
          h('span', {
            class: `w-px bg-black/15 dark:bg-white/15 ${i % 10 === 0 ? 'h-28' : i % 5 === 0 ? 'h-20' : 'h-10'}`,
            style: { opacity: Math.min(1, (1 - Math.abs(i - (TICKS - 1) / 2) / ((TICKS - 1) / 2)) / 0.4) },
          }),
        ),
      ),
      k.keep(button(icon('plus'), { size: 'lg', tint: 0.2, class: 'w-12 !px-0', attrs: { 'aria-label': 'Add' } })).el,
      k.keep(button('Hold and drag', { size: 'lg', tint: 0.2 })).el,
      k.keep(button(icon('mic01'), { size: 'lg', material: 'tinted', class: 'w-12 bg-neutral-900 !px-0 text-white dark:bg-white dark:text-neutral-900', attrs: { 'aria-label': 'Record' } })).el,
    ),
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Press it: the arrow droplet melts into the button and stays merged. "Start over" splits it off
// again. `sweep` opens the wave as a ring from the button, its colours turned blue.
export function actionBasic(): Demo {
  const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff']
  const b = glassActionButton({
    label: 'Deploy to production',
    size: 'lg',
    material: 'tinted',
    className: tw('bg-[#0a6cff] text-white'),
    pendingLabel: 'Deploying',
    successLabel: 'Deployed',
    onAction: () => wait(1400),
    sweep: { from: 'center', colors: BLUE },
  })
  const again = h(
    'button',
    { type: 'button', class: 'flex cursor-pointer items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white' },
    hugeicon('rotateccw', tw('size-3.5')),
    'Start over',
  )
  again.addEventListener('click', () => b.reset())
  return { el: h('div', { class: 'flex flex-col items-center gap-6' }, b.el, again), destroy: b.destroy }
}

// Left: `resetAfter` splits the droplet off again after a success. Right: a rejected action splits
// it off at once, and `errorLabel` says so until the next press.
export function actionReset(): Demo {
  const k = bag()
  const add = k.keep(
    glassActionButton({
      label: 'Add to cart',
      size: 'lg',
      material: 'tinted',
      className: tw('bg-blue-600 text-white'),
      icon: icon('plus'),
      pendingLabel: 'Adding',
      successLabel: 'Added',
      resetAfter: 2400,
      onAction: () => wait(900),
    }),
  )
  const send = k.keep(
    glassActionButton({
      label: 'Send (fails)',
      size: 'lg',
      material: 'tinted',
      className: tw('bg-rose-600 text-white'),
      pendingLabel: 'Sending',
      errorLabel: 'Not sent, retry',
      onAction: () => wait(900).then(() => Promise.reject(new Error('Offline'))),
    }),
  )
  return k.done(h('div', { class: 'flex flex-wrap items-center justify-center gap-x-8 gap-y-5' }, add.el, send.el))
}
