// The docs demos of GlassCard and of the controls (docs/demos/glass-card-*.tsx, range-slider*.tsx,
// switch*.tsx, checkbox*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassCard } from '../card'
import { glassCheckbox } from '../checkbox'
import { css, h, tw } from '../dom'
import { hugeicon } from '../hugeicons'
import { glassRangeSlider } from '../slider'
import { glassSwitch } from '../switch'
import { bag, type Demo } from './types'

type K = ReturnType<typeof bag>
const card = (k: K, own: string, ...kids: (Node | null)[]) => {
  const c = k.keep(glassCard({ className: tw(own) }))
  c.el.append(...kids.filter((n): n is Node => !!n))
  return c.el
}
const liveCard = (k: K, own: string, ...kids: Node[]) => {
  const c = k.keep(glassCard({ live: true, className: tw(own) }))
  c.el.append(...kids)
  return c.el
}

// Two rows of colour slide behind two cards, and the rims bend them as they pass. The rows move,
// so the cards are `live`: they repaint what is behind them every frame.
export function cardBasic(): Demo {
  const colours = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2']
  const row = (shift: number, seconds: number, reverse = false) => {
    const pills = [...colours, ...colours].map((_, i) => colours[(i + shift) % colours.length])
    // Two identical halves slide by exactly one half, on the kit's own marquee.
    const el = h(
      'div',
      { 'data-glass-marquee': '', class: 'flex w-max', style: { '--glass-marquee-duration': `${seconds}s`, animationDirection: reverse ? 'reverse' : undefined } },
      ...[0, 1].map(() => h('div', { class: 'flex gap-3 pr-3' }, ...pills.map((colour) => h('span', { class: 'h-12 w-24 shrink-0 rounded-full', style: { background: colour } })))),
    )
    return el
  }
  // The rows fade in at both sides through a mask: an SVG ramp, clear at the edges, solid from 10% in.
  const FADE = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
  )}")`
  const rows = h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden' }, row(0, 40), row(3, 48, true))
  css(rows, { maskImage: FADE, '-webkit-mask-image': FADE, maskSize: '100% 100%', '-webkit-mask-size': '100% 100%', maskRepeat: 'no-repeat', '-webkit-mask-repeat': 'no-repeat' })
  const today = new Date()
  const events = [
    { title: 'Design review', note: '10:00 · Studio', colour: '#0a84ff' },
    { title: 'Team standup', note: '14:30 · Room 4', colour: '#ff6b3d' },
  ]
  const k = bag()
  // Where the two cards do not fit side by side (a phone), only the first one shows. The rows run
  // from one side of the stage to the other (`data-bleed`: the stage drops its side padding for it).
  return k.done(
    h(
      'div',
      { 'data-bleed': '', class: '@container relative flex w-full items-center justify-center gap-5 py-14' },
      rows,
      liveCard(
        k,
        'flex size-44 flex-col justify-between p-4',
        h(
          'div',
          {},
          h('p', { class: 'flex items-center gap-1 text-[13px] font-semibold' }, 'Istanbul', hugeicon('navigation', tw('size-2.5 fill-current'))!),
          h('p', { class: 'mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]' }, '16°'),
        ),
        h(
          'div',
          { class: 'text-[12px] leading-snug font-semibold' },
          hugeicon('cloud', tw('mb-1 size-4 fill-current'))!,
          h('p', {}, 'Cloudy'),
          h('p', { class: 'opacity-60' }, 'H:19° L:15°'),
        ),
      ),
      liveCard(
        k,
        'hidden h-44 w-64 flex-col justify-between p-5 @min-[452px]:flex',
        h(
          'div',
          { class: 'flex items-baseline justify-between' },
          h('p', { class: 'text-[14px] font-semibold' }, today.toLocaleDateString(undefined, { weekday: 'long' })),
          h('p', { class: 'text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums' }, String(today.getDate())),
        ),
        h(
          'ul',
          { class: 'flex flex-col gap-2' },
          ...events.map((e) =>
            h(
              'li',
              { class: 'flex items-stretch gap-2.5' },
              h('span', { class: 'w-1 shrink-0 rounded-full', style: { background: e.colour } }),
              h('span', {}, h('span', { class: 'block text-[13px] leading-tight font-semibold' }, e.title), h('span', { class: 'block text-[11px] font-medium opacity-60' }, e.note)),
            ),
          ),
        ),
      ),
    ),
  )
}

// A home screen of widgets over a still wallpaper: bands of colour and three hard-edged discs.
export function cardWidgets(): Demo {
  const wallpaper = 'linear-gradient(155deg, #0a84ff 0 24%, #5e5ce6 24% 46%, #bf5af2 46% 66%, #ff375f 66% 84%, #ff9f0a 84%)'
  /** A progress ring in plain CSS: a conic gradient with its middle masked out. */
  const ring = (value: number, colour: string) => {
    const hole = 'radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px))'
    const el = h('span', { role: 'img', 'aria-label': `${Math.round(value * 100)}%`, class: 'block aspect-square rounded-full' })
    css(el, { background: `conic-gradient(${colour} ${value * 100}%, color-mix(in srgb, ${colour} 22%, transparent) 0)`, maskImage: hole, '-webkit-mask-image': hole })
    return el
  }
  const move = { done: 420, goal: 600 }
  const devices = [
    { name: 'Phone', level: 82, icon: 'smartphone' },
    { name: 'Earbuds', level: 64, icon: 'headphones' },
    { name: 'Watch', level: 18, icon: 'smartwatch01' },
  ]
  const track = { title: 'Slow Liquid', artist: 'Glasswork', played: 0.38, elapsed: '1:12', left: '-2:04' }
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'relative flex w-full max-w-2xl justify-center overflow-hidden rounded-3xl px-3 py-10 sm:px-5 sm:py-16', style: { background: wallpaper } },
      h(
        'div',
        { 'aria-hidden': 'true', class: 'absolute inset-0' },
        h('span', { class: 'absolute -top-10 left-[8%] size-40 rounded-full bg-[#ffd60a]' }),
        h('span', { class: 'absolute top-[38%] right-[6%] size-56 rounded-full bg-[#30d158]' }),
        h('span', { class: 'absolute -bottom-16 left-[22%] size-48 rounded-full bg-white' }),
      ),
      h(
        'div',
        { class: 'relative grid w-full max-w-[316px] grid-cols-2 gap-3 sm:max-w-[372px] sm:gap-5' },
        // Activity: one ring, one number.
        card(
          k,
          'flex aspect-square flex-col justify-between p-3 sm:p-4',
          h('span', { class: 'relative w-12 sm:w-[72px]' }, ring(move.done / move.goal, '#ff375f'), hugeicon('flame', tw('absolute inset-0 m-auto size-4 fill-current text-[#ff375f] sm:size-5'))),
          h(
            'div',
            {},
            h('p', { class: 'text-[20px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[26px]' }, String(move.done), h('span', { class: 'opacity-50' }, `/${move.goal}`)),
            h('p', { class: 'mt-1 text-[10px] font-semibold tracking-wide whitespace-nowrap text-[#ff375f] uppercase sm:text-[11px]' }, 'Move · kcal'),
          ),
        ),
        // Batteries: a level for each device.
        card(
          k,
          'flex aspect-square flex-col justify-between p-3 sm:p-4',
          ...devices.map(({ name, level, icon }) =>
            h(
              'div',
              {},
              h(
                'p',
                { class: 'flex items-center gap-1 text-[11px] leading-none font-semibold sm:gap-1.5 sm:text-[12px]' },
                hugeicon(icon, tw('size-3.5 shrink-0')),
                h('span', { class: 'flex-1' }, name),
                h('span', { class: 'tabular-nums opacity-60' }, `${level}%`),
              ),
              h('span', { class: 'mt-1.5 block h-1 overflow-hidden rounded-full bg-current/15' }, h('span', { class: 'block h-full rounded-full', style: { width: `${level}%`, background: level > 20 ? '#30d158' : '#ff375f' } })),
            ),
          ),
        ),
        // Now playing: the cover, the track, and how far in.
        card(
          k,
          'col-span-2 flex items-center gap-3.5 p-3.5 sm:gap-5 sm:p-5',
          h('span', {
            'aria-hidden': 'true',
            class: 'size-[72px] shrink-0 rounded-2xl sm:size-[104px]',
            style: { background: 'radial-gradient(circle at 30% 30%, #ffd60a 0 22%, transparent 23%), linear-gradient(135deg, #ff375f, #5e5ce6)' },
          }),
          h(
            'div',
            { class: 'min-w-0 flex-1' },
            h('p', { class: 'text-[11px] font-semibold tracking-wide uppercase opacity-60' }, 'Now playing'),
            h('p', { class: 'mt-1 truncate text-[17px] leading-tight font-semibold tracking-[-0.01em]' }, track.title),
            h('p', { class: 'truncate text-[13px] font-medium opacity-60' }, track.artist),
            h('span', { class: 'mt-3 block h-1 overflow-hidden rounded-full bg-current/15' }, h('span', { class: 'block h-full rounded-full bg-current', style: { width: `${track.played * 100}%` } })),
            h('p', { class: 'mt-1.5 flex justify-between text-[11px] font-medium tabular-nums opacity-60' }, h('span', {}, track.elapsed), h('span', {}, track.left)),
          ),
        ),
      ),
    ),
  )
}

export function slider(): Demo {
  const k = bag()
  const s = k.keep(glassRangeSlider({ label: 'Brightness', value: 40, startIcon: 'moon', endIcon: 'sun' }))
  return k.done(h('div', { class: 'w-full max-w-sm' }, s.el))
}

// `color` is the filled part of the track. Without it the slider is the kit's blue.
export function sliderColors(): Demo {
  const k = bag()
  const rows: [string, string | undefined, number][] = [
    ['Blue', undefined, 30],
    ['Green', '#34c759', 45],
    ['Orange', '#ff9500', 60],
    ['Pink', '#ff2d55', 75],
  ]
  return k.done(h('div', { class: 'flex w-full max-w-sm flex-col gap-8' }, ...rows.map(([label, color, value]) => k.keep(glassRangeSlider({ label, color, value })).el)))
}

export function switchBasic(): Demo {
  const k = bag()
  return k.done(k.keep(glassSwitch({ label: 'Notifications', description: 'Banners and sounds', checked: true })).el)
}

// `color` is the track while on. Without it the switch is the kit's blue.
export function switchColors(): Demo {
  const k = bag()
  const rows: [string, string | undefined][] = [
    ['Blue', undefined],
    ['Green', '#34c759'],
    ['Orange', '#ff9500'],
    ['Pink', '#ff2d55'],
  ]
  return k.done(h('div', { class: 'flex flex-col gap-5' }, ...rows.map(([label, color]) => k.keep(glassSwitch({ label, color, checked: true })).el)))
}

export function checkboxBasic(): Demo {
  const k = bag()
  return k.done(
    h(
      'div',
      { class: 'flex flex-col gap-4' },
      k.keep(glassCheckbox({ label: 'Remember this device', checked: true })).el,
      k.keep(glassCheckbox({ label: 'Circle', shape: 'circle', checked: false })).el,
    ),
  )
}

// `color` is the box while checked. Without it the checkbox is the kit's blue.
export function checkboxColors(): Demo {
  const k = bag()
  const rows: [string, string | undefined][] = [
    ['Blue', undefined],
    ['Green', '#34c759'],
    ['Orange', '#ff9500'],
    ['Pink', '#ff2d55'],
  ]
  return k.done(h('div', { class: 'flex flex-col gap-5' }, ...rows.map(([label, color]) => k.keep(glassCheckbox({ label, color })).el)))
}
