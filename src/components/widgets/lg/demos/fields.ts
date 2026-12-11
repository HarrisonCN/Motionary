// The docs demos of GlassSearch and GlassInput (docs/demos/glass-search-basic.tsx,
// glass-input-basic.tsx), built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassButton } from '../button'
import { h, tw } from '../dom'
import { hugeicon } from '../hugeicons'
import { glassInput, glassInputError } from '../input'
import { demoGrid } from '../kit'
import { followGlass } from '../layer'
import { glassSearch, type GlassSearchLayer } from '../search'
import { bag, type Demo } from './types'

const FILES = ['Friday khutbah notes.md', 'Hajj checklist.pdf', 'Nawawi forty hadith.pdf', 'Ramadan plan.md', 'Sirah reading list.md', 'Zakat sheet.xlsx']

/** The demo's four layers; Files answers half a second later. */
export function searchLayers(): GlassSearchLayer[] {
  return [
    {
      value: 'apps',
      label: 'Apps',
      icon: hugeicon('layoutgrid'),
      items: [
        { value: 'calendar', label: 'Calendar', keywords: ['hijri'] },
        { value: 'maps', label: 'Maps' },
        { value: 'notes', label: 'Notes' },
        { value: 'prayer-times', label: 'Prayer times', keywords: ['salah', 'adhan'] },
        { value: 'qibla', label: 'Qibla', keywords: ['compass', 'kaaba'] },
        { value: 'quran', label: 'Quran', keywords: ['mushaf'] },
      ],
    },
    {
      value: 'files',
      label: 'Files',
      icon: hugeicon('folder01'),
      search: (query, signal) =>
        new Promise((resolve) => {
          const id = setTimeout(() => resolve(FILES.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => ({ value: name, label: name, description: 'Documents' }))), 500)
          signal.addEventListener('abort', () => clearTimeout(id))
        }),
    },
    {
      value: 'people',
      label: 'People',
      icon: hugeicon('users'),
      items: [
        { value: 'bilal', label: 'Bilal ibn Rabah', description: 'The first muezzin' },
        { value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' },
        { value: 'musab', label: 'Musab ibn Umayr', description: 'Envoy to Medina' },
        { value: 'umar', label: 'Umar ibn al-Khattab', description: 'Al-Faruq' },
      ],
    },
    {
      value: 'actions',
      label: 'Actions',
      icon: hugeicon('zap'),
      items: [
        { value: 'new-note', label: 'New note', keywords: ['create', 'write'] },
        { value: 'sadaqah', label: 'Give sadaqah', keywords: ['charity', 'donate'] },
        { value: 'mute', label: 'Mute for prayer', keywords: ['silence', 'quiet'] },
        { value: 'night', label: 'Night mode', keywords: ['dark'] },
      ],
    },
  ]
}

// Click the field and wait: its layers bud off the end as droplets. Type "n" and they melt back in,
// the best match completes the text and the field grows down into the results. Choose a result
// and the field empties, its placeholder saying what you opened.
export function searchBasic(): Demo {
  const k = bag()
  const s: ReturnType<typeof glassSearch> = k.keep(
    glassSearch({
      label: 'Search',
      placeholder: 'Search',
      layers: searchLayers(),
      limit: 3,
      className: 'w-full max-w-md',
      onAction: (item) => s.setPlaceholder(`Opened ${item.label}. Search again`),
    }),
  )
  return k.done(h('div', { class: 'relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center' }, demoGrid(13, 7), s.el))
}

// Press Subscribe with the field empty, or with "hollis": the Field shakes and the message rises in
// under it, then goes up and out two seconds later. On a phone the button goes under the field and
// moves down out of the message's way while it shows.
export function inputBasic(): Demo {
  const k = bag()
  const id = `lg-demo-input-${Math.random().toString(36).slice(2, 8)}`
  let subscribed = false
  const button = k.keep(glassButton({ label: 'Subscribe', type: 'submit', size: 'lg', material: 'tinted', className: tw('bg-[#007AFF] text-white dark:bg-[#0A84FF]') }))
  const field = k.keep(
    glassInput({
      size: 'lg',
      clearable: false,
      start: hugeicon('mail01'),
      className: 'w-full',
      attrs: { id, name: 'email', type: 'email', required: true, autocomplete: 'email', placeholder: 'you@example.com' },
      onValueChange: () => {
        if (!subscribed) return
        subscribed = false
        button.setLabel('Subscribe')
      },
    }),
  )
  const input = field.input
  const slot = h('div', { class: 'max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none' }, button.el)
  // Which message's pill is showing: the button makes room while either is.
  const showing = new Set<string>()
  let room = false
  const shown = (key: string) => (on: boolean) => {
    if (on) showing.add(key)
    else showing.delete(key)
    if (showing.size > 0 === room) return
    room = showing.size > 0
    slot.classList.toggle(tw('max-sm:translate-y-11'), room)
    followGlass(slot)
  }
  const missing = k.keep(glassInputError({ onShownChange: shown('missing') }))
  const mismatch = k.keep(glassInputError({ onShownChange: shown('mismatch') }))
  // UI SDK's Field: the label above and the messages below are placed off its edges.
  const box = h(
    'div',
    { 'data-slot': 'field', class: 'relative' },
    h('label', { for: id, class: 'absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white' }, 'Email'),
    field.el,
    h('div', { id: `${id}-m`, class: 'absolute inset-x-0 top-full mt-2' }, missing.el, mismatch.el),
  )
  input.setAttribute('aria-describedby', `${id}-m`)
  const form = h('form', { novalidate: '', class: 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center' }, h('div', { class: 'relative min-w-0 sm:flex-1' }, demoGrid(13, 7), box), slot)

  let born = -Infinity
  const failed = (ev?: Event) => {
    ev?.preventDefault()
    if (performance.now() - born < 100) return
    born = performance.now()
    input.setAttribute('aria-invalid', 'true')
    box.setAttribute('data-invalid', '')
    if (input.validity.valueMissing) {
      mismatch.hide()
      missing.show('Enter your email address.')
    } else {
      missing.hide()
      mismatch.show('Enter a valid email address.')
    }
  }
  const onInput = () => {
    if (input.getAttribute('aria-invalid') && input.validity.valid) {
      input.removeAttribute('aria-invalid')
      box.removeAttribute('data-invalid')
    }
  }
  const onSubmit = (e: Event) => {
    e.preventDefault()
    if (!input.checkValidity()) return input.focus()
    input.removeAttribute('aria-invalid')
    box.removeAttribute('data-invalid')
    missing.hide()
    mismatch.hide()
    subscribed = true
    button.setLabel('Subscribed')
  }
  input.addEventListener('invalid', failed)
  input.addEventListener('input', onInput)
  form.addEventListener('submit', onSubmit)
  k.on(() => {
    input.removeEventListener('invalid', failed)
    input.removeEventListener('input', onInput)
    form.removeEventListener('submit', onSubmit)
  })
  return k.done(h('div', { class: 'relative isolate flex h-[24rem] w-full max-w-xl items-center justify-center' }, form))
}
