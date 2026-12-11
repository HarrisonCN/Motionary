// GlassDialog (glass-dialog.tsx) for plain DOM: a pane of glass that rises over the whole page.
// The page dims and waits behind it; the pane comes up in the middle of the screen, a little past
// its size, then settled, in Card's glass frosted further, and bends the page it covers. Closing
// lets it sink back, faster than it came. Inside, it is laid out as Apple's alerts are.
// The classes, the glass and the motion are the original's; UI SDK's Dialog (the top layer, the
// inert page, the scroll lock, the focus trap, Escape, the outside press, ARIA) is done here by
// hand, the way its dialog and modal code do it. MIT — https://github.com/bilalgursen/liquid-glass

import { h, tw } from './dom'
import { glassCard } from './card'
import { animateIn, animateOut, uid, writeOpen } from './headless'
import type { GlassOptics } from './layer'

const DIM = 0.3
const TINT = 0.6
const BLUR = 10.25
const PANE: GlassOptics = { borderColor: '#000000', borderAlpha: 0.08, borderWidth: 0.3, frostMix: 0.89, frostEdge: 1.15, bendDepth: 0.7, bendCurve: 12 }
const PANE_DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 }
// (One literal: Tailwind reads class names from the source as they are written.)
const MOTION =
  '[transition:opacity_.2s_ease-out,scale_.6s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)] data-[starting-style]:scale-[0.92] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:[transition:opacity_.15s_cubic-bezier(0.23,1,0.32,1),scale_.15s_cubic-bezier(0.23,1,0.32,1)] motion-reduce:scale-100!'
const PANE_LAYOUT = 'flex-col gap-4 rounded-[38px] px-[22px] pt-[23px] pb-3.5'
const WIDTH = { dialog: 'w-[min(28rem,calc(100%-2rem))]', alert: 'w-[min(20rem,calc(100%-2rem))]' }
const ACTION =
  'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-40 data-[pending]:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0'
const LOOK = {
  quiet: 'bg-current/10 hover:bg-current/15',
  solid: 'bg-[#0088ff] text-white hover:brightness-95 group-data-[glass-tone=dark]/glass:bg-[#0091ff] group-data-[glass-tone=dark]/glass:hover:brightness-110',
  destructive:
    'bg-neutral-900/10 text-[#ff383c] hover:bg-neutral-900/15 group-data-[glass-tone=dark]/glass:bg-white/10 group-data-[glass-tone=dark]/glass:text-[#ff4245] group-data-[glass-tone=dark]/glass:hover:bg-white/15',
}
export type DialogVariant = keyof typeof LOOK

/** The pane's own glass, and that of every surface that opens over the page. */
export const PANE_OPTICS = PANE
export const PANE_TINT = TINT
export const PANE_BLUR = BLUR

const TABBABLE = 'a[href],button:not(:disabled),input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]'
function tabbables(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => !el.closest('[inert],[hidden]') && el.tabIndex >= 0 && el.getClientRects().length > 0)
}
const SELECTABLE = /*#__PURE__*/ new Set(['text', 'search', 'url', 'tel', 'email', 'password'])

// The page goes inert around open modal dialogs (counted, so two can share it), and its scroll stops.
const inertCount = /*#__PURE__*/ new WeakMap<Element, number>()
function inertOutside(keep: Element[]): () => void {
  const keepSet = new Set<Element>()
  for (const el of keep) for (let n: Element | null = el; n; n = n.parentElement) keepSet.add(n)
  const changed: HTMLElement[] = []
  for (const el of keep)
    for (let n: Element | null = el; n && n !== document.body; n = n.parentElement)
      for (const sib of Array.from(n.parentElement?.children ?? [])) {
        if (keepSet.has(sib) || !(sib instanceof HTMLElement) || changed.includes(sib)) continue
        const count = inertCount.get(sib) ?? (sib.inert ? Infinity : 0)
        if (count === 0) sib.inert = true
        if (count !== Infinity) inertCount.set(sib, count + 1)
        changed.push(sib)
      }
  return () => {
    for (const el of changed) {
      const count = inertCount.get(el)
      if (count === undefined) continue
      if (count <= 1) {
        el.inert = false
        inertCount.delete(el)
      } else inertCount.set(el, count - 1)
    }
  }
}
let locks = 0
let unlock: (() => void) | null = null
function lockScroll(): () => void {
  if (locks++ === 0) {
    const root = document.documentElement
    const gutter = window.innerWidth - root.clientWidth
    const before = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter, behavior: root.style.scrollBehavior }
    root.style.overflow = 'hidden'
    root.style.scrollBehavior = 'auto'
    if (gutter > 0) root.style.scrollbarGutter = 'stable'
    unlock = () => {
      root.style.overflow = before.overflow
      root.style.scrollbarGutter = before.gutter
      root.style.scrollBehavior = before.behavior
    }
  }
  let done = false
  return () => {
    if (done) return
    done = true
    if (--locks === 0) unlock?.()
  }
}

export type GlassDialogOptions = {
  /** An alert dialog: always modal, a press outside does not close it, narrower, focus starts on its first Close part. */
  alert?: boolean
  /** `true` (dims, the page inert), `'trap-focus'` (focus stays in, the page usable) or `false`. */
  modal?: boolean | 'trap-focus'
  /** Keep the dialog and its dim inside the positioned box around it. */
  inline?: boolean
  dim?: number
  tint?: number
  blur?: number
  optics?: GlassOptics
  /** Tailwind classes on the pane. */
  className?: string
  onOpenChange?: (open: boolean, returnValue?: string) => void
}

export type GlassDialogHandle = {
  /** The pane: put the title, description, body and footer in it (after the glass). */
  pane: HTMLDivElement
  /** The dim, when there is one (put it right before the pane). */
  backdrop: HTMLDivElement | null
  /** Puts the backdrop and the pane after `node` (or in it, with `inside`). */
  mount(node: Element, inside?: boolean): void
  /** Opens it; resolves with the Close part's `value` once it closes (undefined for Escape, Cancel, outside). */
  open(from?: HTMLElement | null): Promise<{ returnValue?: string }>
  close(returnValue?: string): void
  isOpen(): boolean
  /** Opens it from `trigger` on a press; returns a function that unwires it. */
  trigger(el: HTMLElement): () => void
  destroy(): void
}

export function glassDialog(o: GlassDialogOptions = {}): GlassDialogHandle {
  const alert = !!o.alert
  const modal = alert ? true : (o.modal ?? true)
  const inline = !!o.inline
  const dim = o.dim ?? DIM
  const place = inline ? 'absolute z-50' : 'fixed'
  const within = inline ? 'max-h-[calc(100%-2rem)]' : 'max-h-[calc(100dvh-2rem)]'
  const optics = o.optics
  const glass: GlassOptics = { ...PANE, ...optics, dark: { ...PANE_DARK, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark } }
  const id = uid('glass-dialog')

  const backdrop =
    modal !== false && dim > 0
      ? h('div', {
          'data-glass-skip': '',
          'data-mo-lg': '',
          'aria-hidden': 'true',
          class: `${place} inset-0 m-0 size-auto border-0 bg-black/(--glass-dialog-dim) p-0 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0`,
          style: { '--glass-dialog-dim': `${Math.min(1, dim) * 100}%` },
        })
      : null
  const card = glassCard({
    tint: o.tint ?? TINT,
    blur: o.blur ?? BLUR,
    optics: glass,
    className: tw(`group/glass ${place} inset-0 m-auto flex h-fit ${within} ${WIDTH[alert ? 'alert' : 'dialog']} ${PANE_LAYOUT} overflow-visible! text-[15px] outline-none ${MOTION} ${o.className ?? ''}`),
  })
  const pane = card.el
  pane.id = id
  pane.setAttribute('role', alert ? 'alertdialog' : 'dialog')
  if (modal === true) pane.setAttribute('aria-modal', 'true')
  pane.setAttribute('data-glass-skip', '')
  pane.tabIndex = -1
  pane.hidden = true
  writeOpen(pane, false)
  // A deeper shadow than a card's, under it: the pane stands off the page.
  pane.append(h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 -z-[3] rounded-[inherit] shadow-[0_28px_70px_rgb(0_0_0/0.16)]' }))
  const top = !inline
  for (const el of [backdrop, pane]) if (el && top) el.setAttribute('popover', 'manual')
  if (backdrop) {
    backdrop.hidden = true
    writeOpen(backdrop, false)
  }

  let open = false
  let pendingClose = false
  let returnTo: HTMLElement | null = null
  let resolve: ((r: { returnValue?: string }) => void) | null = null
  let releaseInert: (() => void) | null = null
  let releaseScroll: (() => void) | null = null
  const stops: (() => void)[] = []
  const triggers = new Set<HTMLElement>()

  const label = () => {
    const title = pane.querySelector('h2,[data-dialog-title]')
    if (title) {
      if (!title.id) title.id = `${id}-t`
      pane.setAttribute('aria-labelledby', title.id)
    }
    const text = pane.querySelector('[data-dialog-description]')
    if (text) {
      if (!text.id) text.id = `${id}-d`
      pane.setAttribute('aria-describedby', text.id)
    }
  }

  const show = (el: HTMLElement) => {
    el.hidden = false
    if (top)
      try {
        if (!el.matches(':popover-open')) el.showPopover()
      } catch {
        /* no top layer */
      }
    writeOpen(el, true)
    stops.push(animateIn(el))
  }
  const hide = (el: HTMLElement) => {
    writeOpen(el, false)
    stops.push(
      animateOut(el, () => {
        if (open) return
        if (top)
          try {
            el.hidePopover()
          } catch {
            /* not shown */
          }
        el.hidden = true
      }),
    )
  }

  const focusIn = () => {
    const auto = pane.querySelector<HTMLElement>('[autofocus],[data-autofocus]')
    const list = tabbables(pane)
    const close = alert ? list.find((el) => el.hasAttribute('data-dialog-close')) : undefined
    const first: HTMLElement = auto && list.includes(auto) ? auto : (close ?? list[0] ?? pane)
    first.focus({ preventScroll: true })
    if (first instanceof HTMLInputElement && SELECTABLE.has(first.type) && first.value) first.select()
  }

  const onKey = (ev: KeyboardEvent) => {
    if (!open) return
    // Command-Period cancels, as it does an alert on Apple platforms: it is Escape.
    if ((ev.key === 'Escape' || (ev.metaKey && ev.key === '.')) && !ev.defaultPrevented) {
      ev.preventDefault()
      ev.stopPropagation()
      api.close()
      return
    }
    if (ev.key === 'Tab' && modal !== false) {
      const list = tabbables(pane)
      if (!list.length) {
        ev.preventDefault()
        return
      }
      const at = list.indexOf(document.activeElement as HTMLElement)
      if (ev.shiftKey && at <= 0) {
        ev.preventDefault()
        list[list.length - 1].focus()
      } else if (!ev.shiftKey && at === list.length - 1) {
        ev.preventDefault()
        list[0].focus()
      }
    }
  }
  pane.addEventListener('keydown', onKey)
  // Focus that leaves a trapping dialog (a press on the page beside it) comes back.
  const onFocusIn = (ev: FocusEvent) => {
    if (!open || modal === false || !(ev.target instanceof Node) || pane.contains(ev.target)) return
    if (ev.target instanceof Element && ev.target.closest('[popover]:popover-open')) return
    focusIn()
  }
  const onDown = (ev: PointerEvent) => {
    if (!open || alert || pendingClose) return
    const path = ev.composedPath()
    if (path.includes(pane) || [...triggers].some((t) => path.includes(t))) return
    // A press in a popup opened from the dialog (a select, a menu) is not outside it.
    if (path.some((n) => n instanceof Element && n !== backdrop && n.matches('[popover]:popover-open') && n !== pane)) return
    api.close()
  }

  // Close parts: a press closes with their value; a promise from their action keeps it open until it settles.
  pane.addEventListener('click', (ev) => {
    const close = (ev.target as Element | null)?.closest<HTMLElement>('[data-dialog-close]')
    if (!close || !pane.contains(close) || close.getAttribute('type') === 'submit' || close.matches(':disabled')) return
    const action = (close as HTMLElement & { glassAction?: () => unknown }).glassAction
    const result = action?.()
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      pendingClose = true
      close.setAttribute('data-pending', '')
      ;(result as Promise<unknown>).then(
        () => {
          pendingClose = false
          close.removeAttribute('data-pending')
          api.close(close.getAttribute('value') ?? undefined)
        },
        () => {
          pendingClose = false
          close.removeAttribute('data-pending')
        },
      )
      return
    }
    api.close(close.getAttribute('value') ?? undefined)
  })
  // A `<form method="dialog">` closes it once it is valid and submitted.
  pane.addEventListener('submit', (ev) => {
    const form = ev.target as HTMLFormElement
    if (form.getAttribute('method') !== 'dialog') return
    ev.preventDefault()
    const by = (ev as SubmitEvent).submitter
    api.close(by?.getAttribute('value') ?? undefined)
  })

  const api: GlassDialogHandle = {
    pane,
    backdrop,
    mount(node, inside = false) {
      const parts = backdrop ? [backdrop, pane] : [pane]
      if (inside) node.append(...parts)
      else node.after(...parts)
    },
    open(from) {
      if (open) return new Promise((r) => (resolve = r))
      open = true
      stops.splice(0).forEach((s) => s())
      returnTo = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      label()
      if (backdrop) show(backdrop)
      show(pane)
      if (modal === true && !inline) {
        releaseInert = inertOutside(backdrop ? [backdrop, pane] : [pane])
        releaseScroll = lockScroll()
      }
      document.addEventListener('pointerdown', onDown, true)
      document.addEventListener('focusin', onFocusIn)
      for (const t of triggers) t.setAttribute('aria-expanded', 'true')
      focusIn()
      o.onOpenChange?.(true)
      return new Promise((r) => (resolve = r))
    },
    close(returnValue) {
      if (!open || pendingClose) return
      open = false
      stops.splice(0).forEach((s) => s())
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('focusin', onFocusIn)
      releaseInert?.()
      releaseInert = null
      releaseScroll?.()
      releaseScroll = null
      hide(pane)
      if (backdrop) hide(backdrop)
      for (const t of triggers) t.setAttribute('aria-expanded', 'false')
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true })
      returnTo = null
      o.onOpenChange?.(false, returnValue)
      const r = resolve
      resolve = null
      r?.({ returnValue })
    },
    isOpen: () => open,
    trigger(el) {
      triggers.add(el)
      el.setAttribute('aria-haspopup', 'dialog')
      el.setAttribute('aria-controls', id)
      el.setAttribute('aria-expanded', String(open))
      const onClick = () => {
        if (!open) void api.open(el)
      }
      el.addEventListener('click', onClick)
      return () => {
        triggers.delete(el)
        el.removeEventListener('click', onClick)
      }
    },
    destroy() {
      if (open) api.close()
      stops.splice(0).forEach((s) => s())
      pane.removeEventListener('keydown', onKey)
      card.destroy()
      backdrop?.remove()
      pane.remove()
    },
  }
  return api
}

/** An icon over the title, at its leading edge. */
export function dialogIcon(icon: Node, className = '') {
  return h('div', { 'aria-hidden': 'true', class: `-mb-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-current/8 [&_svg]:size-6 [&_svg]:shrink-0 ${className}` }, icon)
}
/** Names the dialog (an `h2`). */
export function dialogTitle(text: string | Node, className = '') {
  return h('h2', { 'data-dialog-title': '', class: `text-[17px] leading-[22px] font-semibold text-pretty ${className}` }, text)
}
/** Says what the title cannot (a `p`). */
export function dialogDescription(text: string | Node, className = '') {
  return h('p', { 'data-dialog-description': '', class: `-mt-2.5 text-[15px] leading-5 text-pretty opacity-70 ${className}` }, text)
}
/** The answers, Cancel first, the main action last; three (or `stack`) stack, the main one on top. */
export function dialogFooter(children: Node[], { stack, className = '' }: { stack?: boolean; className?: string } = {}) {
  const stacked = stack ?? children.length > 2
  const layout = stacked ? 'flex-col-reverse' : 'flex-wrap-reverse *:grow *:basis-[calc(50%-5px)]'
  return h('div', { class: `-mx-2 mt-2.5 flex gap-2.5 ${layout} ${className}` }, ...children)
}
/** A button that closes the dialog, reporting its `value`; `action` returning a promise keeps it open until it settles. */
export function dialogClose({ variant = 'quiet', value, type, action, onClick, className = '', children }: { variant?: DialogVariant; value?: string; type?: 'button' | 'submit'; action?: () => unknown; onClick?: (ev: MouseEvent) => void; className?: string; children: (Node | string)[] | Node | string }) {
  const b = h('button', { type: type ?? 'button', 'data-glass-pick': '', 'data-dialog-close': '', value, class: `${ACTION} ${LOOK[variant]} ${className}` }, ...(Array.isArray(children) ? children : [children]))
  if (action) (b as HTMLButtonElement & { glassAction?: () => unknown }).glassAction = action
  if (onClick) b.addEventListener('click', onClick)
  return b
}
