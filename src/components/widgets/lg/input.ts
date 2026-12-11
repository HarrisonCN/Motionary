// GlassInput and GlassInputError (glass-input.tsx) for plain DOM: a text field of liquid glass
// whose clear button is a droplet of it, a shake for a value that fails its check, and the error
// pill that rises in under the field. The classes, the optics and Lué Studio's numbers are the
// original's; the effects are its effects, line for line. MIT — https://github.com/bilalgursen/liquid-glass

import { h, s, tw } from './dom'
import { glassLayer, type GlassMaterial, type GlassOptics } from './layer'

export type GlassInputSize = 'sm' | 'md' | 'lg'

// Text is 16 px on a phone at every size, or iOS zooms the page in on focus.
const sizes: Record<GlassInputSize, { h: number; pad: number; text: string; icon: string }> = {
  sm: { h: 32, pad: 12, text: 'text-[16px] sm:text-[13px]', icon: '[&_svg]:size-3.5' },
  md: { h: 40, pad: 16, text: 'text-[16px] sm:text-sm', icon: '[&_svg]:size-4' },
  lg: { h: 48, pad: 18, text: 'text-[16px]', icon: '[&_svg]:size-[18px]' },
}

// Apart, the body ends this far from the host's end (× its height): the droplet, as tall as the
// field, and the engine's gap (DROPLET_GAP, 0.25). The text's room closes by it.
const APART = 1.25

// Search's field glass: Button's glass with a frosted face that takes a quarter of the kit's
// light, a hairline of dark on its very edge, vivid colour through it and Card's shadow.
export const FIELD_OPTICS: GlassOptics = {
  outlineColor: '#000000',
  outlineAlpha: 0.13,
  outlineWidth: 0.85,
  inner: 0.25,
  reflection: 0.25,
  caustic: 0.25,
  rim: 0.75,
  mirror: 0.25,
  saturation: 2,
  shadow: 1.74,
  shadowSoftness: 4.17,
  shadowOffset: 1.82,
  shadowFlush: true,
}

// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback: Record<GlassMaterial, string> = {
  clear:
    'border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

const ease = 'ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none'

/** The shake of a value that fails its check (Lué Studio's numbers). */
export const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(.42,0,1,1)' }

/** GlassInputError's pill (Lué Studio's numbers). */
export const INPUT_ERROR = {
  from: { y: 20, scale: 0.9, blur: 4 },
  spring: { bounce: 0.2, visualDuration: 0.2 },
  hideAfter: 2000,
  leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0,0,.58,1)' },
}

/** motion's spring for `bounce` and `visualDuration`, as Web Animations take it. */
export function springCurve({ bounce, visualDuration }: { bounce: number; visualDuration: number }) {
  const omega = (2 * Math.PI) / (visualDuration * 1.2)
  const zeta = Math.min(1, Math.max(0.05, 1 - bounce))
  const damped = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const left = (t: number) => Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
  const seconds = Math.log(1000 * Math.hypot(1, (zeta * omega) / damped)) / (zeta * omega)
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : 1 - left((seconds * i) / steps)).toFixed(4))
  return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` }
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Starts an animation on the frame it was asked for, as motion does. */
export function now(animation: Animation) {
  const time = document.timeline.currentTime
  if (time !== null) animation.startTime = time
  return animation
}

const cross = () => s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.25', 'stroke-linecap': 'round', 'aria-hidden': 'true' }, s('path', { d: 'M7 7l10 10M17 7 7 17' }))

export type GlassInputOptions = {
  size?: GlassInputSize
  start?: Node | string | null
  end?: Node | string | null
  clearable?: boolean
  clearLabel?: string
  shake?: boolean
  material?: GlassMaterial
  tint?: number
  blur?: number
  optics?: GlassOptics
  /** Tailwind classes on the glass (`w-full`; 18rem by default). */
  className?: string
  inputClassName?: string
  /** Attributes of the native input (type, name, placeholder, required, autocomplete…). */
  attrs?: Record<string, string | boolean | undefined>
  value?: string
  disabled?: boolean
  readOnly?: boolean
  onValueChange?: (value: string, reason: 'input' | 'clear-press') => void
}

export type GlassInputHandle = {
  el: HTMLDivElement
  input: HTMLInputElement
  /** Sets the value (the droplet follows). */
  set(value: string): void
  /** Shakes the field (or the Field around it). */
  shake(): void
  destroy(): void
}

export function glassInput(o: GlassInputOptions = {}): GlassInputHandle {
  const size = o.size ?? 'md'
  const material = o.material ?? 'clear'
  const clearable = o.clearable ?? true
  const sz = sizes[size]
  const optics: GlassOptics = { ...FIELD_OPTICS, ...o.optics, dark: { ...FIELD_OPTICS.dark, ...o.optics?.dark } }
  const className = o.className ?? ''
  const width = /(^|\s)!?(w-|max-w-full)/.test(className) ? '' : 'w-72 max-w-full'
  const host = h('div', {
    'data-glass-host': '',
    'data-slot': 'input-group',
    'data-mo-lg': '',
    style: { height: sz.h, paddingLeft: sz.pad, paddingRight: sz.pad },
    class: `group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 ${sz.text} ${sz.icon} ${width} ${fallback[material]} ${className}`,
  })
  const input = h('input', { class: `h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed ${o.inputClassName ?? ''}` })
  for (const [k, v] of Object.entries(o.attrs ?? {})) if (v !== undefined && v !== false) input.setAttribute(k, v === true ? '' : v)
  if (o.value !== undefined) input.value = o.value
  if (o.disabled) input.disabled = true
  if (o.readOnly) input.readOnly = true
  if (o.start) host.append(h('span', { class: 'flex shrink-0 items-center whitespace-nowrap opacity-60 select-none' }, o.start))
  host.append(input)
  if (o.end) host.append(h('span', { class: 'flex shrink-0 items-center whitespace-nowrap opacity-60 select-none' }, o.end))
  // Pressing the glass beside the text puts the caret in the field.
  host.addEventListener('pointerdown', (ev) => {
    if (ev.target instanceof Element && !ev.target.closest('input,button')) {
      ev.preventDefault()
      input.focus()
    }
  })

  let room: HTMLSpanElement | null = null
  let drop: HTMLButtonElement | null = null
  let face: HTMLSpanElement | null = null
  if (clearable) {
    // The text's room closes as the body pulls back from the droplet.
    room = h('span', { 'aria-hidden': 'true', class: `-ml-2 shrink-0 transition-[width] duration-300 ${ease}`, style: { width: 0 } })
    face = h('span', { 'aria-hidden': 'true', class: `grid place-items-center transition-[opacity,scale,filter] ${ease}` }, cross())
    // The droplet: the glass draws it at the host's end while there is text. The button rides in it.
    drop = h(
      'button',
      {
        type: 'button',
        'data-glass-drop': '',
        'aria-label': o.clearLabel ?? 'Clear',
        style: { width: sz.h, height: sz.h },
        class: `absolute top-1/2 -translate-y-1/2 ${material === 'clear' ? '-right-px' : 'right-0'} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]`,
      },
      face,
    )
    drop.addEventListener('click', () => {
      input.value = ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
      o.onValueChange?.('', 'clear-press')
      paint()
      input.focus()
    })
    host.append(room, drop)
  }

  const layer = glassLayer(host, { material, tint: o.tint ?? 0.74, blur: o.blur ?? 3.5, swell: false, droplet: clearable ? 'merged' : 'none', optics })
  let wasOut: boolean | null = null
  const paint = () => {
    const out = clearable && input.value !== '' && !input.disabled && !input.readOnly
    if (out === wasOut) return
    wasOut = out
    if (room) room.style.width = `${out ? sz.h * APART - sz.pad / 2 : 0}px`
    if (drop && face) {
      if (out) drop.removeAttribute('aria-hidden')
      else drop.setAttribute('aria-hidden', 'true')
      drop.tabIndex = out ? 0 : -1
      drop.classList.toggle(tw('pointer-events-none'), !out)
      face.setAttribute('class', tw(`grid place-items-center transition-[opacity,scale,filter] ${ease} ${out ? 'scale-100 opacity-70 blur-none delay-150 duration-300' : 'scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none'}`))
    }
    layer?.set({ droplet: clearable ? (out ? 'apart' : 'merged') : 'none' })
  }
  const onInput = () => {
    o.onValueChange?.(input.value, 'input')
    paint()
  }
  input.addEventListener('input', onInput)
  paint()

  // A value that fails its check shakes the field: on a submit (`invalid`) and when it is marked invalid.
  let running: Animation | undefined
  const play = () => {
    if (o.shake === false || reduced()) return
    if (running?.playState === 'running' && Number(running.currentTime ?? 0) < 60) return
    running?.cancel()
    const el = host.closest<HTMLElement>('[data-slot="field"]') ?? host
    running = now(el.animate(INPUT_SHAKE.x.map((x) => ({ transform: `translateX(${x}px)`, easing: INPUT_SHAKE.ease })), { duration: INPUT_SHAKE.ms }))
  }
  let was = input.getAttribute('aria-invalid') === 'true'
  const watch = new MutationObserver(() => {
    const on = input.getAttribute('aria-invalid') === 'true'
    if (on && !was) play()
    was = on
  })
  watch.observe(input, { attributes: true, attributeFilter: ['aria-invalid'] })
  input.addEventListener('invalid', play)

  return {
    el: host,
    input,
    set(value) {
      input.value = value
      paint()
    },
    shake: play,
    destroy() {
      watch.disconnect()
      input.removeEventListener('invalid', play)
      input.removeEventListener('input', onInput)
      running?.cancel()
      layer?.destroy()
    },
  }
}

export type GlassInputErrorHandle = {
  el: HTMLDivElement
  /** A new pill with `text` comes in (any showing goes). */
  show(text: string | Node): void
  /** Every pill showing goes. */
  hide(): void
  destroy(): void
}

/**
 * The message of a GlassInput that failed its check, as a pill under the field. It takes no room
 * of its own: `onShownChange` says when one shows, so what is below can make room.
 */
export function glassInputError({ hideAfter = INPUT_ERROR.hideAfter, onShownChange, className = '' }: { hideAfter?: number; onShownChange?: (shown: boolean) => void; className?: string } = {}): GlassInputErrorHandle {
  const live = h('div', { class: 'sr-only', 'aria-live': 'polite' })
  const cell = h('div', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-x-0 top-1 z-10 grid justify-items-center' })
  const el = h('div', { class: 'relative h-0', 'data-mo-lg': '' }, live, cell)
  type Pill = { node: HTMLSpanElement; arrival: Animation | null; leaving: boolean; out?: Animation }
  const pills: Pill[] = []
  let told = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const tell = () => {
    const shown = pills.some((p) => !p.leaving)
    if (shown === told) return
    told = shown
    onShownChange?.(shown)
  }
  const leave = (p: Pill) => {
    if (p.leaving) return
    p.leaving = true
    const { leave } = INPUT_ERROR
    const coming = p.arrival
    if (coming && coming.playState !== 'finished') coming.commitStyles?.()
    coming?.cancel()
    p.out = reduced()
      ? p.node.animate([{ opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' })
      : now(p.node.animate([{ opacity: 0, transform: `translateY(${leave.y}px) scale(${leave.scale})`, filter: `blur(${leave.blur}px)` }], { duration: leave.ms, easing: leave.ease, fill: 'forwards' }))
    p.out.onfinish = () => {
      p.node.remove()
      pills.splice(pills.indexOf(p), 1)
    }
  }
  const hide = () => {
    clearTimeout(timer)
    pills.forEach(leave)
    live.textContent = ''
    tell()
  }
  return {
    el,
    show(text) {
      clearTimeout(timer)
      pills.forEach(leave)
      const node = h('span', { class: `[grid-area:1/1] rounded-full bg-[#CE2C3C1F] px-3.5 py-1.5 text-sm leading-5 tracking-[0.02em] whitespace-nowrap text-[#A12D39] backdrop-blur-[3px] dark:bg-[#FF5C6C29] dark:text-[#FFA3AC] ${className}` }, typeof text === 'string' ? text : text.cloneNode(true))
      cell.append(node)
      live.textContent = typeof text === 'string' ? text : (text.textContent ?? '')
      // In: from below, a little small and blurred, on the spring.
      const { from, spring } = INPUT_ERROR
      const curve = springCurve(spring)
      const arrival = reduced()
        ? node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
        : now(node.animate([{ opacity: 0, transform: `translateY(${from.y}px) scale(${from.scale})`, filter: `blur(${from.blur}px)` }, { opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' }], { duration: curve.ms, easing: curve.easing }))
      const pill: Pill = { node, arrival, leaving: false }
      pills.push(pill)
      tell()
      if (hideAfter)
        timer = setTimeout(() => {
          leave(pill)
          tell()
        }, hideAfter)
    },
    hide,
    destroy() {
      clearTimeout(timer)
      for (const p of pills) {
        p.arrival?.cancel()
        p.out?.cancel()
      }
      pills.length = 0
      el.remove()
    },
  }
}
