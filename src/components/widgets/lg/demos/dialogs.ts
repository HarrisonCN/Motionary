// The docs demos of GlassDialog (docs/demos/glass-dialog-*.tsx), built with the plain-DOM ports.
// Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassButton, type GlassButtonHandle } from '../button'
import { glassCheckbox } from '../checkbox'
import { dialogClose, dialogDescription, dialogFooter, dialogIcon, dialogTitle, glassDialog } from '../dialog'
import { h } from '../dom'
import { hugeicon } from '../hugeicons'
import { demoGrid } from '../kit'
import { bag, type Demo } from './types'

const icon = (name: string) => hugeicon(name)!
const stage = () => h('div', { class: 'relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center' }, demoGrid(13, 7))

/** A large glass button with an icon before its label. */
const big = (label: string, name: string, onPress?: () => unknown) => glassButton({ label, size: 'lg', icon: icon(name), iconPosition: 'start', onPress })

/** The demo's one button, swapped for another as the answer comes in (as React renders one or the other). */
function slot(host: HTMLElement) {
  let now: GlassButtonHandle | null = null
  return {
    show(next: GlassButtonHandle) {
      if (now) {
        now.el.replaceWith(next.el)
        now.destroy()
      } else host.append(next.el)
      now = next
    },
    get el() {
      return now?.el ?? null
    },
    destroy() {
      now?.destroy()
      now = null
    },
  }
}

// Press it: the page dims and a pane of glass rises in the middle of the screen. Focus lands in
// the field with the name selected; Enter saves, and Escape, Cancel or a press outside closes it.
export function dialogBasic(): Demo {
  const k = bag()
  const el = stage()
  let name = 'Spring launch'
  const trigger = k.keep(big(name, 'pencil'))
  el.append(trigger.el)
  const d = k.keep(glassDialog())
  const input = h('input', { name: 'name', 'aria-label': 'Board name', required: true, autocomplete: 'off', class: '-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]' }) as HTMLInputElement
  // A form with method="dialog" closes the dialog when it is submitted, and only if it is valid.
  const form = h('form', { method: 'dialog', class: 'flex flex-col gap-4' }, input, dialogFooter([dialogClose({ children: 'Cancel' }), dialogClose({ type: 'submit', variant: 'solid', children: 'Save' })]))
  form.addEventListener('submit', () => {
    name = input.value.trim()
    trigger.setLabel(name)
  })
  d.pane.append(dialogTitle('Rename Board'), dialogDescription('Everyone on the team will see the new name.'), form)
  // The field shows the current name each time it opens.
  const fill = () => (input.value = name)
  trigger.el.addEventListener('click', fill, { capture: true })
  k.on(d.trigger(trigger.el))
  d.mount(trigger.el)
  return k.done(el)
}

// Three answers, so they stack: Save on top, Cancel at the bottom, and between them the one that
// throws the changes away, in red. The answer comes back as the dialog's `returnValue`.
export function dialogStack(): Demo {
  const k = bag()
  const el = stage()
  const said = { save: 'Saved and closed', discard: 'Closed without saving' } as const
  const one = slot(el)
  k.keep(one)
  const d = k.keep(glassDialog({ alert: true }))
  const ask = async () => {
    const { returnValue } = await d.open(one.el)
    if (returnValue === 'save' || returnValue === 'discard') answered(returnValue)
  }
  const asking = () => one.show(big('Close Draft', 'cancel01', () => void ask()))
  const answered = (v: keyof typeof said) => one.show(big(said[v], 'fileedit', asking))
  asking()
  d.pane.append(
    dialogTitle('Save the changes to “Spring launch”?'),
    dialogDescription('If you don’t, they will be lost.'),
    dialogFooter([dialogClose({ children: 'Cancel' }), dialogClose({ variant: 'destructive', value: 'discard', children: 'Don’t Save' }), dialogClose({ variant: 'solid', value: 'save', children: 'Save' })]),
  )
  d.mount(el, true)
  return k.done(el)
}

// A question that must be answered before anything is deleted: a press outside does not close it,
// and focus starts on Cancel. Once "Don’t ask again" is ticked, the next press empties the trash at once.
export function dialogAlert(): Demo {
  const k = bag()
  const el = stage()
  const one = slot(el)
  k.keep(one)
  const d = k.keep(glassDialog({ alert: true }))
  let suppress = false
  let asking = true
  const box = k.keep(glassCheckbox({ label: 'Don’t ask again', size: 'sm', checked: false, onChange: (v) => (suppress = v) }))
  const emptyNow = async () => {
    if (asking) {
      const { returnValue } = await d.open(one.el)
      if (returnValue !== 'confirm') return
    }
    emptied()
    if (suppress) asking = false
  }
  const full = () => one.show(big('Empty Trash', 'delete02', () => void emptyNow()))
  const emptied = () => one.show(big('Put them back', 'rotateccw', full))
  full()
  d.pane.append(
    dialogIcon(icon('delete02')),
    dialogTitle('Empty the trash?'),
    dialogDescription('Three boards will be deleted for good. You can’t undo this.'),
    // The box sits on the label's line and close to it: 2 px down, 8 px from the words.
    h('div', { class: 'flex [&>div]:gap-2 [&_[role=checkbox]]:translate-y-0.5' }, box.el),
    dialogFooter([dialogClose({ children: 'Cancel' }), dialogClose({ variant: 'solid', value: 'confirm', children: 'Empty Trash' })]),
  )
  d.mount(el, true)
  return k.done(el)
}

// An album in a frame of its own, as an app preview would be: the dialog and its dim stay inside
// the frame, and the page around it stays usable. The pane's rim bends the photos it covers.
export function dialogInline(): Demo {
  const k = bag()
  const photos = ['#0a84ff', '#ff6b3d', '#ffd60a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ff9f0a']
  const el = h(
    'div',
    { class: 'relative isolate flex h-[26rem] w-full max-w-xl items-end justify-center overflow-clip rounded-[28px] bg-white pb-8 text-neutral-900 dark:bg-neutral-900 dark:text-white' },
    h(
      'div',
      { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex flex-col p-5' },
      h('div', { class: 'flex items-baseline justify-between px-1 pb-4' }, h('span', { class: 'text-lg font-semibold tracking-tight' }, 'Lisbon, May'), h('span', { class: 'text-sm opacity-60' }, '8 photos')),
      h('div', { class: 'grid flex-1 grid-cols-4 gap-3' }, ...photos.map((colour) => h('span', { class: 'rounded-2xl', style: { background: colour } }))),
    ),
  )
  const trigger = k.keep(big('Share album', 'link02'))
  el.append(trigger.el)
  const d = k.keep(glassDialog({ modal: 'trap-focus', inline: true }))
  d.pane.append(
    dialogTitle('Share This Album'),
    dialogDescription('Anyone with the link can see all 8 photos. You can turn it off at any time.'),
    dialogFooter([dialogClose({ children: 'Not Now' }), dialogClose({ variant: 'solid', children: 'Copy Link', onClick: () => trigger.setLabel('Link copied') })]),
  )
  k.on(d.trigger(trigger.el))
  d.mount(trigger.el)
  return k.done(el)
}
