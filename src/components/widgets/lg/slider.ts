// RangeSlider, ported from Liquid Glass UI (controls/RangeSlider.tsx): the hero slider. At rest the thumb is a flat
// white pill; held, it turns into a clear glass lens that swells, bends and magnifies the track beneath it, and
// stretches with the speed it is dragged at. Behaviour (keyboard steps, the label, screen-reader gestures, the hidden
// input a form reads) is UI SDK's slider, as the original uses it: a native range input carries focus and keys; the
// drag is the glass's own. Units, springs and optics are the original's. MIT — https://github.com/bilalgursen/liquid-glass

import { drawTrack, scaleOptics } from './controls/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './controls/physics'
import { controlIcon, type IconName } from './controls/icon'
import { glassCanvas, nextId, HIDDEN_INPUT, type Theme } from './controls/view'
import { css, h } from './dom'

export type RangeSliderOptions = {
  value?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  /** Submits the value with the form around it under this name. */
  name?: string
  theme?: Theme
  /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showValue?: boolean
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
  lensScale?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}

// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 80, top: 80, bottom: 220 }
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }

export type RangeSliderHandle = { el: HTMLElement; readonly value: number; set: (value: number) => void; destroy: () => void }

export function glassRangeSlider({
  value = 50,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label = 'Volume',
  name,
  theme,
  color,
  size = 'md',
  startIcon = 'none',
  endIcon = 'none',
  showValue = true,
  restFrost = 1,
  lensScale = 1,
  refraction = 37,
  dispersion = 0.12,
  rimIntensity = 0.55,
  magnification = 0,
  motionStretch = 3,
  motionSmoothing = 30,
  pressSpeed = PRESS.omega,
  pressBounce = 1 - PRESS.zeta,
}: RangeSliderOptions = {}): RangeSliderHandle {
  const id = nextId('glass-slider')
  let current = value
  let areaW = 0

  const unit = trackHeights[size] / TRACK
  const length = () => Math.max(areaW / unit, 1)
  const areaH = REST.h * unit + 8
  const fractionOf = () => (max > min ? saturate((current - min) / (max - min)) : 0)

  const sim = { value: { x: fractionOf(), v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false }
  // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
  let drag: { id: number; startX: number; startFraction: number; before: number; moved: boolean } | null = null
  const scale = Math.min(1, Math.max(MIN_LENS, lensScale)) || 1
  const full = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }
  // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
  const optics = scale === 1 ? full : scaleOptics(full, scale)
  const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale }

  const glassCenter = () => {
    const s = sim
    const lens = pressedLens(s.press.x, REST, held, restFrost, optics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    return { lens, x: Math.min(length() - inset, Math.max(inset, s.value.x * length() - PRESS_LEAD * scale * pc)) }
  }

  const canvas = h('canvas', { 'aria-hidden': 'true', class: 'pointer-events-none absolute' })
  const place = () =>
    css(canvas, { left: -MARGIN.x * unit, top: areaH / 2 - MARGIN.top * unit, width: areaW + MARGIN.x * 2 * unit, height: (MARGIN.top + MARGIN.bottom) * unit })
  place()
  const view = glassCanvas(canvas, () => {
    const fraction = fractionOf()
    const length_ = length()
    return {
      width: areaW + MARGIN.x * 2 * unit,
      height: (MARGIN.top + MARGIN.bottom) * unit,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = sim
        const pressTarget = s.pressed ? 1 : 0
        if (reduced) {
          s.value = { x: fraction, v: 0 }
          s.press = { x: pressTarget, v: 0 }
          s.stretch = 0
          return false
        }
        const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt)
        // Velocity-driven squash & stretch
        const speed = s.value.v * length_
        const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
        s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
        const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
        const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
        return moving || pressing || Math.abs(s.stretch) > 1e-4
      },
      draw(bg, _fg, tokens) {
        const s = sim
        drawTrack(bg, {
          x: MARGIN.x * unit,
          y: MARGIN.top * unit,
          length: areaW,
          height: TRACK * unit,
          fillEnd: (MARGIN.x + s.value.x * length_) * unit,
          track: tokens.track,
          accent: color ?? tokens.accent,
        })
        const { lens, x } = glassCenter()
        return {
          ...lens,
          x: MARGIN.x + x,
          y: MARGIN.top,
          stretchX: 1 + Math.abs(s.stretch),
          stretchY: 1 - Math.abs(s.stretch) * 0.45,
          shiftX: s.stretch * -60,
          // The resting thumb is a white pill in both themes; it turns to glass only while held.
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }
  })

  // The thumb carries the input that takes focus; the canvas draws the glass.
  const input = h('input', { type: 'range', id, min, max, step, value: current, ...(name ? { name } : {}) })
  input.style.cssText = HIDDEN_INPUT
  const thumb = h('span', { class: 'pointer-events-none size-px', style: { position: 'absolute', top: '50%' } }, input)
  const area = h(
    'div',
    {
      class:
        'relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]',
      style: { height: areaH },
    },
    canvas,
    thumb,
  )
  const readout = h('span', { class: 'text-neutral-500 tabular-nums' })
  const iconSize = Math.max(14, trackHeights[size] + 4)
  const el = h(
    'div',
    { class: 'flex w-full max-w-md flex-col gap-2', 'data-mo-lg': '', ...(theme ? { 'data-theme': theme } : {}) },
    label || showValue
      ? h('div', { class: 'flex items-center justify-between px-1 text-[13px] font-medium' }, h('label', { for: id, class: 'text-neutral-900 dark:text-white' }, label), showValue ? readout : null)
      : null,
    h(
      'div',
      { class: 'flex items-center gap-4 text-neutral-500' },
      startIcon !== 'none' ? controlIcon(startIcon, iconSize, 2, 'relative z-10') : null,
      area,
      endIcon !== 'none' ? controlIcon(endIcon, iconSize, 2, 'relative z-10') : null,
    ),
  )

  const paint = () => {
    readout.textContent = String(Math.round(current))
    input.value = String(current)
    input.setAttribute('aria-valuetext', String(current))
    thumb.style.left = `${fractionOf() * 100}%`
    view.invalidate()
  }
  const setCurrent = (next: number, notify = true) => {
    if (next === current) return
    current = next
    paint()
    if (notify) onChange?.(next)
  }
  const setFraction = (f: number) => {
    const raw = min + saturate(f) * (max - min)
    setCurrent(Math.min(max, Math.max(min, Math.round(raw / step) * step)))
  }
  const localX = (e: PointerEvent) => e.clientX - area.getBoundingClientRect().left

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || drag) return
    area.setPointerCapture(e.pointerId)
    sim.pressed = true
    const x = localX(e)
    const { lens, x: gx } = glassCenter()
    let start = fractionOf()
    // Clicked the track rather than the glass: jump there, then drag relative to it.
    if (Math.abs(x / unit - gx) > lens.hx + 8) {
      start = x / areaW
      setFraction(start)
    }
    drag = { id: e.pointerId, startX: x, startFraction: start, before: current, moved: false }
    e.preventDefault()
    view.invalidate()
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag
    if (!d || e.pointerId !== d.id) return
    const dx = localX(e) - d.startX
    if (Math.abs(dx) > 3) d.moved = true
    setFraction(d.startFraction + dx / areaW)
  }
  const onPointerUp = (e: PointerEvent) => {
    const d = drag
    if (d && e.pointerId !== d.id) return
    // A touch the page took for a scroll leaves the value as it found it.
    if (d && e.type === 'pointercancel' && !d.moved) setCurrent(d.before)
    drag = null
    sim.pressed = false
    view.invalidate()
  }
  const onInput = () => setCurrent(Number(input.value))
  // UI SDK's largeStep: a tenth of the range for Page Up / Page Down.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'PageUp' && e.key !== 'PageDown') return
    e.preventDefault()
    const big = (max - min) / 10
    setCurrent(Math.min(max, Math.max(min, current + (e.key === 'PageUp' ? big : -big))))
  }
  area.addEventListener('pointerdown', onPointerDown)
  area.addEventListener('pointermove', onPointerMove)
  area.addEventListener('pointerup', onPointerUp)
  area.addEventListener('pointercancel', onPointerUp)
  input.addEventListener('input', onInput)
  input.addEventListener('keydown', onKey)
  // Tracks the area's border-box size, as useElementSize does.
  const ro = new ResizeObserver(() => {
    areaW = area.offsetWidth
    place()
    view.invalidate()
  })
  ro.observe(area)
  paint()

  return {
    el,
    get value() {
      return current
    },
    set: (next) => setCurrent(next, false),
    destroy() {
      ro.disconnect()
      view.dispose()
      area.removeEventListener('pointerdown', onPointerDown)
      area.removeEventListener('pointermove', onPointerMove)
      area.removeEventListener('pointerup', onPointerUp)
      area.removeEventListener('pointercancel', onPointerUp)
      input.removeEventListener('input', onInput)
      input.removeEventListener('keydown', onKey)
    },
  }
}
