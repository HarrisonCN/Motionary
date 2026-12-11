// The docs demos of GlassSelect, GlassDropdownMenu, GlassMenu and GlassPopover
// (docs/demos/glass-select-*.tsx, glass-dropdown-menu-*.tsx, glass-menu-*.tsx, glass-popover-*.tsx),
// built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassButtonGroup } from '../button-group'
import { h } from '../dom'
import { hugeicon } from '../hugeicons'
import { demoGrid } from '../kit'
import { glassMenu, type GlassMenuOptions, type MenuNode } from '../menu'
import { glassPopover, popoverClose, popoverDescription, popoverTitle } from '../popover'
import { glassSelect } from '../select'
import { bag, type Demo } from './types'

const icon = (name: string) => hugeicon(name)!
const stage = (height: string, ...kids: Node[]) => h('div', { class: `relative isolate flex ${height} w-full max-w-xl items-center justify-center` }, ...kids)

/** A menu whose list waits beside its trigger, put there once the trigger is in the page. */
function menu(k: ReturnType<typeof bag>, o: GlassMenuOptions) {
  const m = k.keep(glassMenu(o))
  k.later(() => {
    if (m.trigger.parentNode && !m.content.parentNode) m.trigger.after(m.content)
  })
  k.on(() => m.content.remove())
  return m
}

// Open it: the list swells out of the whole button, a neck stretches between them and snaps,
// and the options arrive one by one. The grid sits 14px below the middle, under the button.
export function selectBasic(): Demo {
  const k = bag()
  const s = k.keep(
    glassSelect({
      label: 'Delivery',
      placeholder: 'Choose a speed',
      options: [
        { value: 'standard', label: 'Standard' },
        { value: 'express', label: 'Express' },
        { value: 'same-day', label: 'Same day' },
        { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
      ],
    }),
  )
  const grid = demoGrid(13, 7)
  grid.classList.remove('mo:top-1/2')
  grid.classList.add('mo:top-[calc(50%+14px)]')
  return k.done(stage('h-96', grid, s.el))
}

const FILE_ACTIONS: MenuNode[] = [
  { kind: 'item', label: [icon('pencil'), 'Rename'] },
  { kind: 'item', label: [icon('copy'), 'Duplicate'] },
  { kind: 'item', label: [icon('share08'), 'Share'] },
  { kind: 'separator' },
  { kind: 'item', destructive: true, label: [icon('delete02'), 'Delete'] },
]

const chevron = () => {
  const c = icon('chevrondown')
  c.classList.add('mo:opacity-60')
  return c
}

// Open it: the button itself unfolds into the menu, which settles around it.
export function dropdownBasic(): Demo {
  const k = bag()
  const m = menu(k, { kind: 'dropdown', over: 'center', label: ['Options', chevron()], triggerClass: 'h-12 px-6 text-[15px]', nodes: FILE_ACTIONS })
  return k.done(stage('h-96', demoGrid(13, 7), m.trigger))
}

// Without `over`: the list swells out of the whole button, a neck stretches between them and snaps.
export function dropdownStretch(): Demo {
  const k = bag()
  const m = menu(k, { kind: 'dropdown', label: ['Actions', chevron()], triggerClass: 'h-12 px-6 text-[15px]', nodes: FILE_ACTIONS })
  return k.done(stage('h-96', demoGrid(13, 7), m.trigger))
}

// The actions of a message: nested groups, the outer one only spacing them. The three dots stand
// apart and unfold into a menu that settles around them. On a phone the labels step aside.
export function dropdownGroup(): Demo {
  const k = bag()
  const labelled = (name: string, word: string) => ({ kind: 'item' as const, class: '@max-[440px]:px-0', content: [icon(name), h('span', { class: '@max-[440px]:sr-only' }, word)] })
  const g = k.keep(
    glassButtonGroup({
      label: 'Message',
      children: [
        { kind: 'group', class: 'bg-neutral-900 text-white', children: [{ kind: 'item', label: 'Back', class: 'px-0', content: [icon('arrowleft02')] }] },
        { kind: 'group', children: [labelled('archive', 'Archive'), labelled('flag02', 'Report')] },
        { kind: 'group', material: 'clear', children: [labelled('clock01', 'Snooze')] },
        {
          kind: 'group',
          children: [{ kind: 'item', label: 'More', class: 'px-0', menu: true, content: [icon('ellipsis')] }],
          menu: {
            kind: 'dropdown',
            over: 'center',
            nodes: [
              { kind: 'item', label: [icon('mailopen'), 'Mark as read'] },
              { kind: 'item', label: [icon('tag01'), 'Add label'] },
              { kind: 'item', label: [icon('belloff'), 'Mute thread'] },
              { kind: 'separator' },
              { kind: 'item', destructive: true, label: [icon('delete02'), 'Delete'] },
            ],
          },
        },
      ],
    }),
  )
  k.later(g.place)
  return k.done(h('div', { class: '@container relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, demoGrid(13, 7), g.el))
}

// Press the three dots: the round button's own glass pours down into the menu and the dots go.
export function menuBasic(): Demo {
  const k = bag()
  const m = menu(k, {
    label: [icon('ellipsis')],
    triggerAttrs: { 'aria-label': 'More' },
    triggerClass: 'w-12 px-0',
    align: 'center',
    nodes: [
      { kind: 'item', label: [icon('heart'), 'Save to library'] },
      { kind: 'item', label: [icon('share08'), 'Share'] },
      { kind: 'item', label: [icon('download01'), 'Download'] },
      { kind: 'sub', label: [icon('folderinput'), 'Move to'], children: [{ kind: 'item', label: ['Favourites'] }, { kind: 'item', label: ['Archive'] }, { kind: 'item', label: ['New folder…'] }] },
      { kind: 'separator' },
      { kind: 'item', destructive: true, label: [icon('delete02'), 'Delete'] },
    ],
  })
  return k.done(stage('h-[26rem]', demoGrid(13, 9), m.trigger))
}

// Four buttons, four sides: the edge that faces the menu runs ahead, the rest of the outline follows.
export function menuSides(): Demo {
  const k = bag()
  const sides = [
    { side: 'top', label: 'Open above', icon: 'arrowup02', place: 'col-start-2 row-start-1' },
    { side: 'left', label: 'Open to the left', icon: 'arrowleft02', place: 'col-start-1 row-start-2' },
    { side: 'right', label: 'Open to the right', icon: 'arrowright02', place: 'col-start-3 row-start-2' },
    { side: 'bottom', label: 'Open below', icon: 'arrowdown02', place: 'col-start-2 row-start-3' },
  ] as const
  const cells = sides.map(({ side, label, icon: name, place }) => {
    const m = menu(k, {
      label: [icon(name)],
      triggerAttrs: { 'aria-label': label },
      triggerClass: 'w-12 px-0',
      side,
      align: 'center',
      nodes: [{ kind: 'item', label: ['Rename'] }, { kind: 'item', label: ['Duplicate'] }, { kind: 'item', label: ['Archive'] }],
    })
    return h('div', { class: place }, m.trigger)
  })
  return k.done(stage('h-[34rem]', demoGrid(13, 11), h('div', { class: 'grid grid-cols-3 grid-rows-3 gap-2' }, ...cells)))
}

// A view menu: options that stay on, one choice among a few, a label over each group and a
// shortcut at the end of an action. Checking an option keeps the menu open; the action closes it.
export function menuOptions(): Demo {
  const k = bag()
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)
  const m = menu(k, {
    label: [icon('slidershorizontal'), 'View'],
    align: 'center',
    contentClass: 'mo:min-w-56',
    nodes: [
      { kind: 'group', label: 'Show', children: [{ kind: 'checkbox', value: 'sidebar', checked: true, label: ['Sidebar'] }, { kind: 'checkbox', value: 'preview', checked: false, label: ['Preview'] }] },
      { kind: 'separator' },
      {
        kind: 'group',
        label: 'Sort by',
        children: [
          {
            kind: 'radio',
            name: 'sort',
            value: 'name',
            items: [
              { value: 'name', label: ['Name'] },
              { value: 'date', label: ['Date modified'] },
              { value: 'size', label: ['Size'] },
            ],
          },
        ],
      },
      { kind: 'separator' },
      { kind: 'item', label: ['Refresh'], shortcut: mac ? 'Meta+R' : 'Control+R', shortcutText: mac ? '⌘R' : 'Ctrl+R' },
    ],
  })
  return k.done(stage('h-[32rem]', demoGrid(13, 11), m.trigger))
}

// Press it: the button lets go of its label and unfolds, right where it is, into the popover.
// Pick a time and it folds back into the button, which now says the time.
export function popoverBasic(): Demo {
  const k = bag()
  const times = [
    { label: 'In an hour', icon: 'alarmclock' },
    { label: 'Tonight at 8', icon: 'moon' },
    { label: 'Tomorrow morning', icon: 'sunrise' },
  ]
  const picks = times.map((t) => popoverClose({ className: 'mo:justify-start mo:px-4', children: [icon(t.icon), t.label], onClick: () => p.setLabel([icon('alarmclock'), t.label]) }))
  const p = k.keep(
    glassPopover({
      label: [icon('alarmclock'), 'Remind me'],
      children: [popoverTitle('Remind me'), popoverDescription('We will send one notification, then leave you alone.'), h('div', { class: 'flex flex-col gap-1.5' }, ...picks)],
    }),
  )
  k.later(() => {
    if (p.trigger.parentNode && !p.content.parentNode) p.trigger.after(p.content)
  })
  k.on(() => p.content.remove())
  return k.done(stage('h-[30rem]', demoGrid(13, 7), p.trigger))
}
