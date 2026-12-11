// The docs demos of GlassTabs (docs/demos/glass-tabs-*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass

import { h } from '../dom'
import { hugeicon } from '../hugeicons'
import { glassTabs } from '../tabs'
import { numberFlow } from './number-flow'
import { bag, type Demo } from './types'

const icon = (name: string) => hugeicon(name)!

/** Words in the page's language (its `lang`), chosen by CSS so the first paint is already right. */
export const say = (en: string, tr: string) => h('span', {}, h('span', { class: '[&:lang(tr)]:hidden' }, en), h('span', { class: 'hidden [&:lang(tr)]:inline' }, tr))

// Click or drag: the selection slides as a lens that bends the labels it passes. The figure rolls
// to its new value. On a phone under 360px the four large segments are wider than the screen: the
// small ones fit.
export function tabsBasic(): Demo {
  const distance = { day: 8.4, week: 52.1, month: 214, year: 2480 }
  type Range = keyof typeof distance
  const k = bag()
  let range: Range = 'week'
  const figure = numberFlow(distance[range])
  const caption = h('p', { class: 'mt-2 text-sm text-neutral-600 dark:text-neutral-400' }, `Distance this ${range}`)
  const stage = h('div', { class: 'flex flex-col items-center gap-8' })
  const head = h(
    'div',
    { class: 'text-center' },
    h('p', { class: 'text-6xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, figure.el, h('span', { class: 'ml-1.5 text-2xl font-medium text-neutral-500' }, 'km')),
    caption,
  )
  const query = matchMedia('(max-width: 359px)')
  let tabs: ReturnType<typeof glassTabs> | null = null
  const build = () => {
    tabs?.destroy()
    tabs?.el.remove()
    tabs = glassTabs({
      ariaLabel: 'Range',
      size: query.matches ? 'sm' : 'lg',
      value: range,
      onValueChange: (v) => {
        range = v as Range
        figure.set(distance[range])
        caption.textContent = `Distance this ${range}`
      },
      options: [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
      ],
    })
    stage.append(tabs.el)
  }
  stage.append(head)
  build()
  query.addEventListener('change', build)
  k.on(() => {
    query.removeEventListener('change', build)
    tabs?.destroy()
  })
  return k.done(stage)
}

// Icons next to the labels, at a larger size.
export function tabsIcons(): Demo {
  const layouts = {
    list: { blocks: 4, columns: 'grid-cols-1', block: 'h-6' },
    grid: { blocks: 6, columns: 'grid-cols-3', block: 'h-14' },
    rows: { blocks: 2, columns: 'grid-cols-1', block: 'h-14' },
  }
  type Layout = keyof typeof layouts
  const k = bag()
  const blocksOf = (layout: Layout) => {
    const { blocks, columns, block } = layouts[layout]
    return h('div', { 'aria-hidden': 'true', class: `grid h-[120px] w-72 content-start gap-2 ${columns}` }, ...Array.from({ length: blocks }, () => h('span', { class: `rounded-lg bg-black/10 dark:bg-white/10 ${block}` })))
  }
  let current = blocksOf('grid')
  const tabs = k.keep(
    glassTabs({
      ariaLabel: 'Layout',
      size: 'lg',
      value: 'grid',
      onValueChange: (v) => {
        const next = blocksOf(v as Layout)
        current.replaceWith(next)
        current = next
      },
      options: [
        { value: 'list', label: 'List', icon: icon('list') },
        { value: 'grid', label: 'Grid', icon: icon('layoutgrid') },
        { value: 'rows', label: 'Rows', icon: icon('rows3') },
      ],
    }),
  )
  return k.done(h('div', { class: 'flex flex-col items-center gap-8' }, current, tabs.el))
}

// `orientation="vertical"` stacks the options and drags the lens up and down. The labels and the
// card beside them speak the page's language.
export function tabsVertical(): Demo {
  const tools = {
    select: { title: ['Select', 'Seç'], hint: ['Move, align and resize layers', 'Katmanları taşı, hizala, boyutlandır'] },
    crop: { title: ['Crop', 'Kırp'], hint: ['Trim frame to 16:9 or 4:5', 'Kareyi 16:9 ya da 4:5 olarak kırp'] },
    text: { title: ['Type', 'Yazı'], hint: ['Add heading or caption text', 'Başlık ya da alt yazı ekle'] },
    layers: { title: ['Layers', 'Katmanlar'], hint: ['Group, mask and reorder', 'Grupla, maskele, yeniden sırala'] },
  }
  type Tool = keyof typeof tools
  const k = bag()
  const title = h('p', { class: 'text-sm font-semibold text-neutral-900 dark:text-white' })
  const hint = h('p', { class: 'mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400' })
  const show = (tool: Tool) => {
    title.replaceChildren(say(tools[tool].title[0], tools[tool].title[1]))
    hint.replaceChildren(say(tools[tool].hint[0], tools[tool].hint[1]))
  }
  show('select')
  const label = (tool: Tool) => say(tools[tool].title[0], tools[tool].title[1])
  const tabs = k.keep(
    glassTabs({
      ariaLabel: 'Tools',
      orientation: 'vertical',
      size: 'lg',
      value: 'select',
      onValueChange: (v) => show(v as Tool),
      options: [
        { value: 'select', label: label('select'), icon: icon('cursor01') },
        { value: 'crop', label: label('crop'), icon: icon('crop') },
        { value: 'text', label: label('text'), icon: icon('text') },
        { value: 'layers', label: label('layers'), icon: icon('layers01') },
      ],
    }),
  )
  return k.done(h('div', { class: 'flex items-center gap-8' }, tabs.el, h('div', { class: 'w-44 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06]' }, title, hint)))
}
