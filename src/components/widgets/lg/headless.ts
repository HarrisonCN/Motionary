// The behaviour under the Liquid Glass popups (select, popover, dropdown menu, menu). The original
// components leave it to UI SDK (@ui-sdk/core): the top layer, placing the surface against its
// control, the open / closing / closed states the glass reads (`data-open`, `data-starting-style`,
// `data-ending-style`, `data-side`, `--anchor-height`), dismissal, focus and the list's keyboard.
// This is the same contract written for plain DOM: presence and placement follow UI SDK's own
// code (presence.js, position.js, MIT), the rest its documented behaviour.

import { caf, onFrame, raf } from '../../base'

export type Side = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'
export type Placement = { side?: Side; align?: Align; sideOffset?: number; alignOffset?: number; collisionPadding?: number }

/* ------------------------------------------------------------ presence ------------------------------------------ */

const pendingResets = /*#__PURE__*/ new WeakMap<Element, () => void>()
const isTransition = (a: Animation) => 'transitionProperty' in a
const targetOf = (a: Animation) => (a.effect as KeyframeEffect | null)?.target
const continues = (a: Animation, b: Animation) => targetOf(a) === targetOf(b) && (a as CSSTransition).transitionProperty === (b as CSSTransition).transitionProperty

function seconds(value: string) {
  return value.split(',').map((part) => {
    const n = parseFloat(part) || 0
    return part.trim().endsWith('ms') ? n / 1e3 : n
  })
}
function durationOf(style: CSSStyleDeclaration) {
  const pairs = (durations: string, delays: string, iterations = '1') => {
    const d = seconds(durations)
    const l = seconds(delays)
    const n = iterations.split(',').map((p) => (p.trim() === 'infinite' ? 1 : parseFloat(p) || 1))
    return d.map((duration, i) => (duration * (n[i % n.length] ?? 1) + (l[i % l.length] ?? 0)) * 1e3)
  }
  return Math.max(0, ...pairs(style.transitionDuration, style.transitionDelay), ...pairs(style.animationDuration, style.animationDelay, style.animationIterationCount))
}
const longest = (el: Element) => Math.max(durationOf(getComputedStyle(el)), durationOf(getComputedStyle(el, '::backdrop')))
function remaining(animations: Animation[]) {
  let left = 0
  for (const a of animations) {
    const t = a.effect?.getComputedTiming()
    const end = Number(t?.endTime)
    if (!t || !Number.isFinite(end)) continue
    left = Math.max(left, end - (Number(t.localTime) || 0))
  }
  return left
}
function whenFinished(el: Element, done: () => void) {
  let finished = false
  const animations = el.getAnimations({ subtree: true })
  const finish = () => {
    if (finished) return
    finished = true
    clearTimeout(timer)
    done()
  }
  const timer = animations.length ? setTimeout(finish, Math.max(longest(el), remaining(animations)) + 50) : undefined
  if (!animations.length) raf(finish)
  else void Promise.allSettled(animations.map((a) => a.finished)).then(finish)
  return () => {
    finished = true
    clearTimeout(timer)
  }
}

/** Marks `el` as arriving for one frame (`data-starting-style`), then calls `done` when its transitions have run. */
export function animateIn(el: HTMLElement, done?: () => void) {
  pendingResets.get(el)?.()
  const running = el.getAnimations?.({ subtree: true }).filter(isTransition)
  const settled = running?.every((a) => targetOf(a) !== el)
  el.setAttribute('data-starting-style', '')
  if (running && settled) for (const a of el.getAnimations({ subtree: true })) if (isTransition(a) && !running.some((m) => continues(a, m))) a.finish()
  let stopWaiting: (() => void) | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const frame = raf(
    () =>
      (timer = setTimeout(() => {
        el.removeAttribute('data-starting-style')
        if (done) stopWaiting = whenFinished(el, done)
      })),
  )
  return () => {
    caf(frame)
    clearTimeout(timer)
    stopWaiting?.()
    el.removeAttribute('data-starting-style')
  }
}

export function writeOpen(el: Element, open: boolean) {
  el.toggleAttribute('data-open', open)
  el.toggleAttribute('data-closed', !open)
}

/** Marks `el` as leaving (`data-ending-style`, inert) and calls `done` once everything in it has finished moving. */
export function animateOut(el: HTMLElement, done: () => void) {
  pendingResets.get(el)?.()
  el.removeAttribute('data-starting-style')
  el.setAttribute('data-ending-style', '')
  const wasInert = el.hasAttribute('inert')
  el.setAttribute('inert', '')
  let frame = 0
  const reset = () => {
    caf(frame)
    pendingResets.delete(el)
    el.removeAttribute('data-ending-style')
    el.toggleAttribute('inert', wasInert)
  }
  let animating = false
  const stop = whenFinished(el, () => {
    if (!animating) {
      reset()
      return done()
    }
    pendingResets.set(el, reset)
    frame = raf(() => (frame = raf(reset)))
    done()
  })
  animating = true
  return () => {
    stop()
    reset()
  }
}

/* ------------------------------------------------------------ placement ----------------------------------------- */

type Rect = { x: number; y: number; width: number; height: number }
const opposite: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const vertical = (side: Side) => side === 'top' || side === 'bottom'
const clampTo = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi))
type Resolved = Required<Placement>

function place(a: Rect, size: { width: number; height: number }, side: Side, align: Align, o: Resolved) {
  let x = 0
  let y = 0
  if (side === 'bottom') y = a.y + a.height + o.sideOffset
  if (side === 'top') y = a.y - size.height - o.sideOffset
  if (side === 'right') x = a.x + a.width + o.sideOffset
  if (side === 'left') x = a.x - size.width - o.sideOffset
  if (vertical(side)) x = align === 'start' ? a.x + o.alignOffset : align === 'center' ? a.x + a.width / 2 - size.width / 2 + o.alignOffset : a.x + a.width - size.width - o.alignOffset
  else y = align === 'start' ? a.y + o.alignOffset : align === 'center' ? a.y + a.height / 2 - size.height / 2 + o.alignOffset : a.y + a.height - size.height - o.alignOffset
  return { x, y }
}
function overflow(side: Side, p: { x: number; y: number }, size: { width: number; height: number }, v: Rect, padding: number) {
  if (side === 'bottom') return p.y + size.height - (v.y + v.height - padding)
  if (side === 'top') return v.y + padding - p.y
  if (side === 'right') return p.x + size.width - (v.x + v.width - padding)
  return v.x + padding - p.x
}
function available(side: Side, a: Rect, v: Rect, o: Resolved) {
  const pad = o.collisionPadding
  const height = side === 'bottom' ? v.y + v.height - pad - (a.y + a.height + o.sideOffset) : side === 'top' ? a.y - o.sideOffset - pad - v.y : v.height - pad * 2
  const width = side === 'right' ? v.x + v.width - pad - (a.x + a.width + o.sideOffset) : side === 'left' ? a.x - o.sideOffset - pad - v.x : v.width - pad * 2
  return { width: Math.max(0, width), height: Math.max(0, height) }
}
/** UI SDK's computePlacement: the side asked for, flipped when the other has more room, then kept on screen. */
export function computePlacement(a: Rect, size: { width: number; height: number }, v: Rect, o: Resolved) {
  let side = o.side
  let point = place(a, size, side, o.align, o)
  const over = overflow(side, point, size, v, o.collisionPadding)
  if (over > 0) {
    const other = opposite[side]
    const otherPoint = place(a, size, other, o.align, o)
    if (overflow(other, otherPoint, size, v, o.collisionPadding) < over) {
      side = other
      point = otherPoint
    }
  }
  const pad = o.collisionPadding
  const room = available(side, a, v, o)
  if (overflow(side, point, size, v, pad) > 0) {
    if (vertical(side) && size.height && a.height >= size.height) {
      point.y = clampTo(clampTo(point.y, v.y + pad, v.y + v.height - size.height - pad), a.y, a.y + a.height - size.height)
      room.height = Math.max(0, v.height - pad * 2)
    } else if (!vertical(side) && size.width && a.width >= size.width) {
      point.x = clampTo(clampTo(point.x, v.x + pad, v.x + v.width - size.width - pad), a.x, a.x + a.width - size.width)
      room.width = Math.max(0, v.width - pad * 2)
    }
  }
  if (vertical(side)) {
    const x = clampTo(point.x, v.x + pad, v.x + v.width - size.width - pad)
    point.x = x === point.x ? x : clampTo(x, a.x - size.width, a.x + a.width)
  } else {
    const y = clampTo(point.y, v.y + pad, v.y + v.height - size.height - pad)
    point.y = y === point.y ? y : clampTo(y, a.y - size.height, a.y + a.height)
  }
  return { ...point, side, align: o.align, available: room }
}
function transformOrigin(side: Side, align: Align, a: Rect, size: { width: number; height: number }, p: { x: number; y: number }) {
  if (vertical(side)) {
    const x = align === 'center' ? a.x + a.width / 2 - p.x : align === 'start' ? a.x - p.x : a.x + a.width - p.x
    return [x, side === 'bottom' ? 0 : size.height]
  }
  const y = align === 'center' ? a.y + a.height / 2 - p.y : align === 'start' ? a.y - p.y : a.y + a.height - p.y
  return [side === 'right' ? 0 : size.width, y]
}
const resolve = (o: Placement): Resolved => ({ side: o.side ?? 'bottom', align: o.align ?? 'start', sideOffset: Number(o.sideOffset ?? 4), alignOffset: Number(o.alignOffset ?? 0), collisionPadding: Number(o.collisionPadding ?? 8) })

/**
 * Keeps `el` (fixed, in the top layer) against `anchor` on every frame until the returned function
 * is called, writing `data-side`, `data-align` and UI SDK's custom properties. The box is placed as
 * if it had no transform: the glass's own classes move it from there (OVER_CENTER, OVER_EDGE).
 */
export function follow(anchor: () => Element | null, el: HTMLElement, options: () => Placement): () => void {
  Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', left: '0', top: '0' })
  let last = ''
  let placed = false
  const set = (name: string, value: string) => {
    if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value)
  }
  const update = () => {
    const node = anchor()
    if (!node || !node.isConnected) return
    const r = node.getBoundingClientRect()
    if (!r.width && !r.height && placed) return
    const a = { x: r.x, y: r.y, width: r.width, height: r.height }
    const size = { width: el.offsetWidth, height: el.offsetHeight }
    const vv = window.visualViewport
    const v = { x: vv?.offsetLeft ?? 0, y: vv?.offsetTop ?? 0, width: vv?.width ?? document.documentElement.clientWidth, height: vv?.height ?? document.documentElement.clientHeight }
    const o = resolve(options())
    const key = [a.x, a.y, a.width, a.height, size.width, size.height, v.x, v.y, v.width, v.height, o.side, o.align, o.sideOffset, o.alignOffset, o.collisionPadding].join()
    if (key === last) return
    last = key
    const first = !placed
    const transition = el.style.transition
    if (first) el.style.transition = 'none'
    const res = computePlacement(a, size, v, o)
    const ratio = devicePixelRatio || 1
    const snap = (n: number) => Math.round(n * ratio) / ratio
    set('left', `${snap(res.x)}px`)
    set('top', `${snap(res.y)}px`)
    if (first) {
      placed = true
      void getComputedStyle(el).left
      el.style.transition = transition
    }
    if (el.getAttribute('data-side') !== res.side) el.setAttribute('data-side', res.side)
    if (el.getAttribute('data-align') !== res.align) el.setAttribute('data-align', res.align)
    set('--available-height', `${res.available.height}px`)
    set('--available-width', `${res.available.width}px`)
    set('--anchor-width', `${a.width}px`)
    set('--anchor-height', `${a.height}px`)
    const [ox, oy] = transformOrigin(res.side, res.align, a, size, res)
    set('--transform-origin', `${Math.round(ox)}px ${Math.round(oy)}px`)
  }
  update()
  const stop = onFrame(update)
  return () => stop()
}

/* ------------------------------------------------------------ the layer ----------------------------------------- */

export type OpenReason = 'trigger' | 'key' | 'api' | 'hover'
export type CloseReason = 'trigger' | 'outside' | 'escape' | 'pick' | 'focus' | 'api' | 'parent' | 'key'

export type Layer = {
  readonly open: boolean
  show(reason?: OpenReason): void
  hide(reason?: CloseReason): void
  destroy(): void
}

const layers: Layer[] = []
const contents = /*#__PURE__*/ new WeakMap<Layer, HTMLElement>()
/** The open layers, oldest first (a submenu after its menu). */
export const openLayers = (): readonly Layer[] => layers

/**
 * A popup surface in the top layer: `content` gets `popover="manual"` and is shown, placed against
 * `anchor` and marked open; hidden, it is marked closing and taken out once everything in it
 * (the glass's own hold included) has finished. A press outside `content` and the `inside`
 * elements, and Escape, close it.
 */
export function layer(
  content: HTMLElement,
  {
    anchor,
    placement,
    inside = () => [],
    onOpenChange,
    escape = true,
  }: {
    anchor: () => Element | null
    placement: () => Placement
    inside?: () => (Element | null | undefined)[]
    onOpenChange?: (open: boolean, reason: OpenReason | CloseReason) => void
    escape?: boolean
  },
): Layer {
  content.setAttribute('popover', 'manual')
  content.hidden = true
  writeOpen(content, false)
  let isOpen = false
  let stopFollow: (() => void) | null = null
  let stopAnim: (() => void) | null = null
  const unmount = () => {
    stopFollow?.()
    stopFollow = null
    try {
      content.hidePopover()
    } catch {
      /* not shown */
    }
    content.hidden = true
  }
  const onDown = (ev: PointerEvent) => {
    if (!isOpen) return
    const path = ev.composedPath()
    // (A press in a submenu opened from this one is not outside it.)
    const later = layers.slice(layers.indexOf(api) + 1).map((l) => contents.get(l))
    if (path.includes(content) || [...inside(), ...later].some((el) => el && path.includes(el))) return
    api.hide('outside')
  }
  const onKey = (ev: KeyboardEvent) => {
    if (!escape || ev.defaultPrevented || ev.key !== 'Escape' || !isOpen || layers[layers.length - 1] !== api) return
    ev.preventDefault()
    ev.stopPropagation()
    api.hide('escape')
  }
  const api: Layer = {
    get open() {
      return isOpen
    },
    show(reason = 'api') {
      if (isOpen) return
      isOpen = true
      stopAnim?.()
      stopAnim = null
      content.hidden = false
      try {
        if (!content.matches(':popover-open')) content.showPopover()
      } catch {
        /* no top layer: it stays where it is */
      }
      if (!stopFollow) stopFollow = follow(anchor, content, placement)
      writeOpen(content, true)
      layers.push(api)
      stopAnim = animateIn(content)
      onOpenChange?.(true, reason)
    },
    hide(reason = 'api') {
      if (!isOpen) return
      isOpen = false
      const at = layers.indexOf(api)
      // Whatever opened from this one goes with it.
      for (const child of layers.splice(at < 0 ? layers.length : at)) if (child !== api) child.hide('parent')
      stopAnim?.()
      writeOpen(content, false)
      stopAnim = animateOut(content, () => {
        stopAnim = null
        if (!isOpen) unmount()
      })
      onOpenChange?.(false, reason)
    },
    destroy() {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey, true)
      const at = layers.indexOf(api)
      if (at >= 0) layers.splice(at, 1)
      isOpen = false
      stopAnim?.()
      stopAnim = null
      unmount()
    },
  }
  contents.set(api, content)
  document.addEventListener('pointerdown', onDown, true)
  document.addEventListener('keydown', onKey, true)
  return api
}

/* ------------------------------------------------------------ the control --------------------------------------- */

/**
 * Wires the control that opens a layer the way UI SDK does: a mouse press opens it on the way down
 * (and the glass's gate on the control may hold that press until it is let go, then hand it on), a
 * touch on its tap, Enter and Space through the click; the arrows open it too (`onArrow`).
 * Listens on the document, below the control, so the glass's gate can stop a press on its way.
 */
export function control(trigger: HTMLElement, toggle: (open: boolean, reason: OpenReason | CloseReason) => void, isOpen: () => boolean, onArrow?: (key: 'ArrowDown' | 'ArrowUp') => void): () => void {
  let pressed = false
  const disabled = () => trigger.matches(":disabled, [data-disabled], [aria-disabled='true']")
  const onDown = (ev: PointerEvent) => {
    if (ev.button !== 0 || ev.pointerType === 'touch' || disabled() || !(ev.target instanceof Node) || !trigger.contains(ev.target)) return
    pressed = true
    // (The press would take the focus off the list it opens.)
    ev.preventDefault()
    trigger.focus({ preventScroll: true })
    toggle(!isOpen(), 'trigger')
  }
  const onClick = (ev: MouseEvent) => {
    if (pressed) {
      pressed = false
      return
    }
    if (disabled()) return
    toggle(!isOpen(), ev.detail === 0 ? 'key' : 'trigger')
  }
  const onKey = (ev: KeyboardEvent) => {
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && onArrow && !disabled()) {
      ev.preventDefault()
      onArrow(ev.key)
    }
  }
  document.addEventListener('pointerdown', onDown)
  trigger.addEventListener('click', onClick)
  trigger.addEventListener('keydown', onKey)
  return () => {
    document.removeEventListener('pointerdown', onDown)
    trigger.removeEventListener('click', onClick)
    trigger.removeEventListener('keydown', onKey)
  }
}

/* ------------------------------------------------------------ the list ------------------------------------------ */

const isDisabled = (el: Element) => el.matches("[data-disabled], [aria-disabled='true']")

export type Roving = {
  highlight(item: HTMLElement | null, focus?: boolean): void
  highlighted(): HTMLElement | null
  first(): void
  last(): void
  destroy(): void
}

/**
 * A list's keyboard and pointer (listbox or menu): the arrows, Home and End move the highlight
 * (`data-highlighted`, and the focus) over the items that are not disabled, typing jumps to the
 * item that starts with it, Enter and Space pick, a pointer over an item highlights it and a
 * press picks it.
 */
export function roving(
  list: HTMLElement,
  {
    items,
    pick,
    loop = false,
    focusHome = list,
    keys,
  }: {
    items: () => HTMLElement[]
    pick: (item: HTMLElement, ev: Event) => void
    loop?: boolean
    focusHome?: HTMLElement
    keys?: (ev: KeyboardEvent, item: HTMLElement | null) => boolean
  },
): Roving {
  let current: HTMLElement | null = null
  let typed = ''
  let typedAt = 0
  const enabled = () => items().filter((el) => !isDisabled(el))
  const highlight = (item: HTMLElement | null, focus = true) => {
    if (current && current !== item) current.removeAttribute('data-highlighted')
    current = item
    if (item) {
      item.setAttribute('data-highlighted', '')
      if (focus) item.focus({ preventScroll: true })
      item.scrollIntoView?.({ block: 'nearest' })
    } else if (focus && focusHome.isConnected) focusHome.focus({ preventScroll: true })
  }
  const move = (by: number) => {
    const all = enabled()
    if (!all.length) return
    const at = current ? all.indexOf(current) : -1
    let next = at < 0 ? (by > 0 ? 0 : all.length - 1) : at + by
    if (next < 0) next = loop ? all.length - 1 : 0
    if (next >= all.length) next = loop ? 0 : all.length - 1
    highlight(all[next])
  }
  const onKey = (ev: KeyboardEvent) => {
    if (ev.defaultPrevented) return
    if (keys?.(ev, current)) return
    switch (ev.key) {
      case 'ArrowDown':
        ev.preventDefault()
        return move(1)
      case 'ArrowUp':
        ev.preventDefault()
        return move(-1)
      case 'Home':
      case 'PageUp':
        ev.preventDefault()
        return highlight(enabled()[0] ?? null)
      case 'End':
      case 'PageDown': {
        ev.preventDefault()
        const all = enabled()
        return highlight(all[all.length - 1] ?? null)
      }
      case 'Enter':
      case ' ':
        if (ev.key === ' ' && typed && performance.now() - typedAt < 700) break
        if (current && !isDisabled(current)) {
          ev.preventDefault()
          pick(current, ev)
        }
        return
      case 'Tab':
        return
    }
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      const t = performance.now()
      typed = t - typedAt > 700 ? ev.key.toLowerCase() : typed + ev.key.toLowerCase()
      typedAt = t
      const all = enabled()
      const from = current ? all.indexOf(current) : -1
      const order = typed.length === 1 ? [...all.slice(from + 1), ...all.slice(0, from + 1)] : [...all.slice(Math.max(from, 0)), ...all.slice(0, Math.max(from, 0))]
      const hit = order.find((el) => (el.getAttribute('data-label') ?? el.textContent ?? '').trim().toLowerCase().startsWith(typed))
      if (hit) highlight(hit)
    }
  }
  const itemOf = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return null
    const all = items()
    return all.find((el) => el === target || el.contains(target)) ?? null
  }
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType === 'touch') return
    const item = itemOf(ev.target)
    if (item && item !== current && !isDisabled(item)) highlight(item)
  }
  const onLeave = (ev: PointerEvent) => {
    if (ev.pointerType === 'touch') return
    const item = itemOf(ev.target)
    if (item && item === current && !(ev.relatedTarget instanceof Node && item.contains(ev.relatedTarget))) highlight(null)
  }
  const onClick = (ev: MouseEvent) => {
    const item = itemOf(ev.target)
    if (!item || isDisabled(item)) return
    pick(item, ev)
  }
  list.addEventListener('keydown', onKey)
  list.addEventListener('pointermove', onMove)
  list.addEventListener('pointerout', onLeave)
  list.addEventListener('click', onClick)
  return {
    highlight,
    highlighted: () => current,
    first: () => highlight(enabled()[0] ?? null),
    last: () => {
      const all = enabled()
      highlight(all[all.length - 1] ?? null)
    },
    destroy() {
      list.removeEventListener('keydown', onKey)
      list.removeEventListener('pointermove', onMove)
      list.removeEventListener('pointerout', onLeave)
      list.removeEventListener('click', onClick)
    },
  }
}

let seq = 0
/** A page-unique id. */
export const uid = (prefix: string) => `${prefix}-${++seq}`
