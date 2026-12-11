// GlassActionButton, ported from Liquid Glass UI (glass-action-button.tsx): a button for one async action, whose
// arrow is a separate glass droplet. Press it and the droplet melts into the body (the kit's one gooey effect) and
// stays merged while the action runs and after it succeeds:
//
//   idle      [ Deploy ]  ( → )      the arrow floats apart as a droplet
//   pending   [ Deploying     ◌ ]    merged; a spinner turns where the arrow was
//   success   [ Deployed      ✓ ]    still merged; a check draws itself in, and the glass swells, stretching the label
//
// If the action throws, the droplet splits off again and `errorLabel` takes the label's place until the next press.
// `resetAfter` (ms) splits it off again after a success. `sweep` turns the whole page on a success (glass-sweep.ts).
// Sizes, timings, classes and markup are the original's. MIT — https://github.com/bilalgursen/liquid-glass

import { caf, raf as nextFrame } from '../../base'
import { glassLayer, type GlassMaterial } from './layer'
import { sweepFrom, sweepPage, type SweepFrom, type SWEEP } from './glass-sweep'
import { css, h, s, tw } from './dom'

export type GlassActionState = 'idle' | 'pending' | 'success'

export type GlassActionSweep = {
  change?: () => unknown
  from?: SweepFrom
  colors?: readonly string[] | null
  tune?: Partial<typeof SWEEP>
}

export type GlassActionButtonOptions = {
  label: string | Node
  onAction: () => unknown
  onActionError?: (error: unknown) => void
  pendingLabel?: string | Node
  successLabel?: string | Node
  errorLabel?: string | Node
  resetAfter?: number
  icon?: Node | null
  sweep?: boolean | GlassActionSweep
  material?: GlassMaterial
  size?: 'sm' | 'md' | 'lg'
  tint?: number
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
  /** Told on every change of state. */
  onState?: (state: GlassActionState) => void
}

// The droplet is as tall as the button. Apart, the body keeps 1.625 × that free at its end (droplet + gap); merged,
// just the icon's slot. The difference is a spacer that springs closed.
const sizes = {
  sm: { host: 'h-8 pl-4 text-[13px]', drop: 'size-8 [&_svg]:size-3.5', apart: 52, merged: 30, cap: 32 },
  md: { host: 'h-10 pl-5 text-sm', drop: 'size-10 [&_svg]:size-4', apart: 65, merged: 36, cap: 40 },
  lg: { host: 'h-12 pl-6 text-[15px]', drop: 'size-12 [&_svg]:size-[18px]', apart: 78, merged: 42, cap: 48 },
}
const MERGED_SHIFT = 3

const fallback: Record<GlassMaterial, string> = {
  clear:
    'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

const LETTER = { duration: 0.25, gap: 0.01 }
const RISE = 0.25
const CHECK = 0.54
const SUCCESS_WAIT = 0.6

const fade = (to: string) => `linear-gradient(${to},transparent,#000 8px,#000 calc(100% - 8px),transparent)`

const ease = 'duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none'

const svg = (width: string, ...paths: SVGElement[]) =>
  s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', 'stroke-width': width }, ...paths)
/** Optically centred: the head carries the weight, so the arrow sits one unit left of the box centre. */
export const Arrow = () => svg('2', s('path', { d: 'M4 12h14' }), s('path', { d: 'm11 5 7 7-7 7' }))
export const Spinner = () => {
  const el = svg('2.5', s('path', { d: 'M21 12a9 9 0 1 1-6.22-8.56' }))
  el.setAttribute('data-glass-spin', '')
  return el
}
export const Check = () => svg('2.5', s('path', { 'data-glass-draw': '', d: 'M4.5 12.75l6 6 9-13.5' }))

export type GlassActionButtonHandle = {
  el: HTMLButtonElement
  readonly state: GlassActionState
  press: () => void
  /** Back to idle from wherever the button is: the droplet springs out again (the original's `resetKey`). */
  reset: () => void
  destroy: () => void
}

export function glassActionButton(o: GlassActionButtonOptions): GlassActionButtonHandle {
  const size = o.size ?? 'md'
  const sz = sizes[size]
  const material = o.material ?? 'clear'
  let state: GlassActionState = 'idle'
  let failed = false
  let touched = false
  let alive = true
  let runId = 0
  let resetTimer = 0

  const el = h('button', {
    type: o.type ?? 'button',
    'data-glass-host': '',
    'data-mo-lg': '',
    // Always the quick tempo: the label and the check come in over 250 ms on a strong ease-out.
    'data-glass-tempo': 'quick',
    'data-state': 'idle',
    'aria-busy': 'false',
    style: { paddingRight: `${sz.merged}px` },
  })
  el.setAttribute(
    'class',
    `${tw(`inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default ${sz.host} ${fallback[material]}`)} ${o.className ?? ''}`.trim(),
  )
  if (o.disabled) el.disabled = true

  const sizer = h('span', { class: 'invisible absolute' })
  const face = h('span')
  // The label's box is 16px larger than the text on every side and fades out over its outer 8px.
  const labelBox = h(
    'span',
    { 'aria-hidden': 'true', class: `relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${ease}`, style: { scale: 'var(--glass-bend, 1)' } },
    sizer,
    face,
  )
  css(labelBox, { maskImage: `${fade('to right')},${fade('to bottom')}`, webkitMaskImage: `${fade('to right')},${fade('to bottom')}` })
  labelBox.style.setProperty('mask-composite', 'intersect')
  labelBox.style.setProperty('-webkit-mask-composite', 'source-in')
  const spacer = h('span', { 'aria-hidden': 'true', class: `shrink-0 transition-[width] ${ease}` })
  const divider = h('span', { 'aria-hidden': 'true', 'data-glass-fallback': '', class: 'pointer-events-none absolute inset-y-2 w-px bg-current opacity-20', style: { right: `${sz.cap}px` } })
  const iconBox = h('span', { class: 'flex' })
  const drop = h('span', { 'aria-hidden': 'true', 'data-glass-drop': '', class: `pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${ease} ${sz.drop}`, style: { scale: 'var(--glass-bend, 1)' } }, iconBox)
  const sr = h('span', { class: 'sr-only' }, typeof o.label === 'string' ? o.label : (o.label.textContent ?? ''))
  const status = h('span', { role: 'status', class: 'sr-only' })
  el.append(labelBox, spacer, divider, drop, sr, status)
  const layer = glassLayer(el, { material, tint: o.tint, droplet: 'apart' })

  // The label's width springs to fit the new text (the sizer holds it, unclipped).
  // (Motionary: written on the next frame, not inside the observer: the width it writes resizes
  // what is observed, and a browser that measures again within the same frame reports a loop.)
  let fit = 0
  const ro = new ResizeObserver(() => {
    if (!fit) fit = nextFrame(() => {
      fit = 0
      labelBox.style.width = `${sizer.offsetWidth}px`
    })
  })
  ro.observe(sizer)

  const text = (n?: string | Node) => (n === undefined ? '' : typeof n === 'string' ? n : (n.textContent ?? ''))
  const clone = (n: string | Node) => (typeof n === 'string' ? n : n.cloneNode(true))
  const labelOf = (): string | Node => (state === 'pending' ? (o.pendingLabel ?? o.label) : state === 'success' ? (o.successLabel ?? o.label) : failed ? (o.errorLabel ?? o.label) : o.label)
  let faceNow: HTMLElement = face
  let iconNow: HTMLElement = iconBox
  const render = () => {
    const label = labelOf()
    sizer.replaceChildren(clone(label))
    // Plain text changes letter by letter: each letter is its own element, in a queue (a new element per state).
    const spelled = typeof label === 'string'
    const next = h('span', !spelled && touched ? { 'data-glass-in': '' } : {})
    if (spelled) Array.from(label).forEach((ch, i) => next.append(h('span', { ...(touched ? { 'data-glass-letter': '' } : {}), style: { '--glass-c': i } }, ch)))
    else next.append(clone(label))
    faceNow.replaceWith(next)
    faceNow = next
    spacer.style.width = `${state === 'idle' ? sz.apart - sz.merged : 0}px`
    // Divider for the plain CSS look; hidden once the glass draws the droplet itself.
    divider.style.display = state === 'idle' ? '' : 'none'
    drop.style.translate = state === 'idle' ? '' : `${-MERGED_SHIFT}px`
    const icon = h('span', { class: 'flex', ...(touched ? { 'data-glass-in': '' } : {}) }, state === 'pending' ? Spinner() : state === 'success' ? Check() : o.icon ? o.icon.cloneNode(true) : Arrow())
    iconNow.replaceWith(icon)
    iconNow = icon
    status.textContent = state === 'pending' ? text(o.pendingLabel) : state === 'success' ? text(o.successLabel) : failed ? text(o.errorLabel) : ''
    el.dataset.state = state
    el.setAttribute('aria-busy', String(state === 'pending'))
    if (state !== 'idle') el.setAttribute('aria-disabled', 'true')
    else el.removeAttribute('aria-disabled')
    // How long the success swell holds: the label's own entrance (the check's, if longer), then the wait.
    const entrance = !touched ? 0 : spelled ? LETTER.duration + LETTER.gap * Math.max(0, Array.from(label as string).length - 1) : RISE
    const swollen = Math.max(entrance, touched ? CHECK : 0) + SUCCESS_WAIT
    layer?.set({ droplet: state === 'idle' ? 'apart' : 'merged', pulseHold: swollen })
    o.onState?.(state)
  }

  const setState = (next: GlassActionState) => {
    state = next
    clearTimeout(resetTimer)
    if (state === 'success' && o.resetAfter) resetTimer = window.setTimeout(() => setState('idle'), o.resetAfter)
    render()
  }

  const run = () => {
    if (state !== 'idle' || el.disabled) return
    const id = ++runId
    const current = () => alive && id === runId
    touched = true
    failed = false
    setState('pending')
    // (An action that throws at once fails as one whose promise rejects does.)
    const work = new Promise<unknown>((done) => done(o.onAction()))
    const land = () => {
      if (!current()) return
      setState('success')
      layer?.pulse()
    }
    const fail = (error: unknown) => {
      if (current()) {
        failed = true
        setState('idle')
      }
      o.onActionError?.(error)
    }
    const turn = o.sweep === true ? {} : o.sweep || null
    if (!turn) return void work.then(land, fail)
    const change = () => {
      land()
      return turn.change?.()
    }
    const from = sweepFrom(el, turn.from)
    if (material === 'clear') from.under = null
    if (sweepPage({ ...from, colors: turn.colors, tune: turn.tune, work, change })) work.catch(fail)
    else work.then(change, fail)
  }
  el.addEventListener('click', run)
  render()

  return {
    el,
    get state() {
      return state
    },
    press: run,
    reset() {
      runId++
      failed = false
      setState('idle')
    },
    destroy() {
      alive = false
      clearTimeout(resetTimer)
      ro.disconnect()
      caf(fit)
      el.removeEventListener('click', run)
      layer?.destroy()
    },
  }
}
