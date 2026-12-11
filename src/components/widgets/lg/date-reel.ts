// GlassDateReel (glass-date-reel.tsx) for plain DOM: a date and time picker of wheels that turn
// through one band across them.
//
//        Sep   24   2026    8   55   AM
//      ( Oct   25   2027    9   00   PM )      ← the band: one quiet fill across every reel
//        Nov   26   2028   10   05
//
// The constants, the classes and the motion (DATE_REEL, the Reels loop: the drum, the drag, the
// flick, the settle, the stretch, the wheel and the way in) are the original's, line for line.
// The original lays each reel over a segment of UI SDK's Date Input (Time Input in `time` mode):
// its spinbutton, its keys, its typing and its value. That part is done here by hand, to the same
// rules: the segments come in the locale's order, a typed digit fills a segment and moves on, the
// arrow keys step it, Page keys step it further, Home and End go to its ends, Backspace empties it.
// MIT — https://github.com/bilalgursen/liquid-glass

import { caf, raf } from '../../base'
import { h } from './dom'
import { rubberBand, stepSpring, type Spring } from './engine'

export type GlassDateReelMode = 'datetime' | 'date' | 'time'

/**
 * The reels' geometry and motion, in rows (one row = `row` px). Measured on Arc UI's Date reel:
 * do not tune casually.
 *   angle   — a row turns the drum this far (radians: 20°)
 *   radius  — the drum's radius, in rows
 *   depth   — how far the eye is, in radii (the perspective that narrows a row as it turns away)
 *   fade    — a row's opacity is cos(angle)^fade
 *   drag    — px the finger moves for one row (about a row of the drum's arc at the band)
 *   friction — a flick glides on with velocity × e^(−friction·t), and lands on the entry it reaches
 *   spring  — a reel let go or stepped by a key settles on this spring
 *   set     — a value set from outside (the controller, a reset) turns the reels on this softer one
 *   stretch — past its first or last entry a reel follows the finger through rubberBand(d, limit, resistance)
 *   wheel   — px of a wheel's deltaY for one row, followed on a stiffer spring (`wheelSpring`)
 *   stagger — seconds between two reels setting off together (the way in, a value set from outside)
 *   intro   — rows each reel turns on its way in (one more for each reel after the first)
 *   reveal  — the reels' fade on their way in: its length, its curve, and how long after its start the reel turns
 */
export const DATE_REEL = {
  row: 36,
  angle: (20 * Math.PI) / 180,
  radius: 3.36,
  depth: 4,
  fade: 1.5,
  drag: 42,
  friction: 3,
  spring: { omega: 17.5, zeta: 1.04 },
  set: { omega: 12.75, zeta: 1.04 },
  stretch: { limit: 3, resistance: 0.5 },
  wheel: 60,
  wheelSpring: { omega: 52.5, zeta: 1.18 },
  stagger: 0.07,
  intro: 6,
  reveal: { duration: 0.36, ease: 'cubic-bezier(.22,1,.36,1)', turn: 0.12 },
}

// Rows drawn on each side of the band: past 4, a row has turned away (its angle passes 90°).
const SIDE = 5
const NODES = SIDE * 2 + 1

/** Calls `change` whenever the page's language (`<html lang>`) changes: a site that switches language without a reload. */
const onPageLang = (change: () => void) => {
  const watch = new MutationObserver(change)
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  return () => watch.disconnect()
}
/** The fade of a reel on its way in, after the reels before it. */
const fade = (order: number) => `opacity ${DATE_REEL.reveal.duration}s ${DATE_REEL.reveal.ease} ${order * DATE_REEL.stagger}s`
const mod = (a: number, n: number) => ((a % n) + n) % n
const pad2 = (v: number) => String(v).padStart(2, '0')
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

// ——— The segments (UI SDK's Date Input model, by hand) ———

type Type = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second' | 'dayPeriod'
type Fields = Record<Type, number | null>
type Format = { kind: 'date' | 'time'; granularity: 'day' | 'minute'; hourCycle: 12 | 24; locale: string }
type Buffer = { type: Type; text: string } | null

/** One segment as the reels see it. */
export type DateReelSegment = { key: string; type: Type; text: string; value: number | null; min: number; max: number; empty: boolean; editable: boolean; label: string }

const emptyFields = (): Fields => ({ year: null, month: null, day: null, hour: null, minute: null, second: null, dayPeriod: null })
const pad = (value: number, length: number) => String(value).padStart(length, '0')

function typesOf({ kind, granularity, hourCycle }: Format): Type[] {
  const types: Type[] = kind === 'date' ? ['year', 'month', 'day'] : []
  if (kind === 'date' && granularity === 'day') return types
  types.push('hour', 'minute')
  if (hourCycle === 12) types.push('dayPeriod')
  return types
}

const hourCycles = /*#__PURE__*/ new Map<string, 12 | 24>()
function hourCycleOf(locale: string): 12 | 24 {
  let cycle = hourCycles.get(locale)
  if (!cycle) {
    let hc: string | undefined
    try {
      hc = (new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions() as { hourCycle?: string }).hourCycle
    } catch {
      hc = undefined
    }
    cycle = hc === 'h11' || hc === 'h12' ? 12 : 24
    hourCycles.set(locale, cycle)
  }
  return cycle
}

/** The segments' order in this locale (the text between them is left out: the reels stand side by side). */
function layoutOf(format: Format): Type[] {
  const types = typesOf(format)
  const has = (t: Type) => types.includes(t)
  let parts: Intl.DateTimeFormatPart[] = []
  try {
    parts = new Intl.DateTimeFormat(format.locale, {
      timeZone: 'UTC',
      calendar: 'gregory',
      numberingSystem: 'latn',
      ...(has('year') && { year: 'numeric', month: '2-digit', day: '2-digit' }),
      ...(has('hour') && { hour: '2-digit', hourCycle: format.hourCycle === 12 ? 'h12' : 'h23' }),
      ...(has('minute') && { minute: '2-digit' }),
    }).formatToParts(Date.UTC(2001, 1, 3, 16, 5, 6))
  } catch {
    return types
  }
  const out: Type[] = []
  for (const p of parts) if (has(p.type as Type) && !out.includes(p.type as Type)) out.push(p.type as Type)
  for (const t of types) if (!out.includes(t)) out.push(t)
  return out
}

const periodNames = /*#__PURE__*/ new Map<string, [string, string]>()
function dayPeriodsOf(locale: string): [string, string] {
  let names = periodNames.get(locale)
  if (!names) {
    let fmt: Intl.DateTimeFormat | null = null
    try {
      fmt = new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12', timeZone: 'UTC' })
    } catch {
      fmt = null
    }
    const name = (hour: number) => fmt?.formatToParts(Date.UTC(2001, 0, 1, hour)).find((p) => p.type === 'dayPeriod')?.value
    names = [name(0) ?? 'AM', name(12) ?? 'PM']
    periodNames.set(locale, names)
  }
  return names
}

const englishNames: Record<Type, string> = { year: 'year', month: 'month', day: 'day', hour: 'hour', minute: 'minute', second: 'second', dayPeriod: 'AM/PM' }
function labelOf(type: Type, locale: string) {
  try {
    const names = new (Intl as unknown as { DisplayNames: new (l: string, o: { type: string }) => { of(t: string): string | undefined } }).DisplayNames(locale, { type: 'dateTimeField' })
    return names.of(type) ?? englishNames[type]
  } catch {
    return englishNames[type]
  }
}

function boundsOf(type: Type, fields: Fields, hourCycle: 12 | 24): [number, number] {
  switch (type) {
    case 'year':
      return [1, 9999]
    case 'month':
      return [1, 12]
    case 'day':
      return [1, fields.month === null ? 31 : daysIn(fields.year ?? 2000, fields.month)]
    case 'hour':
      return hourCycle === 12 ? [1, 12] : [0, 23]
    case 'dayPeriod':
      return [0, 1]
    default:
      return [0, 59]
  }
}
const digitsOf = (type: Type) => (type === 'year' ? 4 : 2)
function clampDay(fields: Fields): Fields {
  if (fields.day === null || fields.month === null) return fields
  const last = daysIn(fields.year ?? 2000, fields.month)
  return fields.day > last ? { ...fields, day: last } : fields
}
const textOf = (type: Type, value: number | null, locale: string) => (value === null ? '' : type === 'dayPeriod' ? dayPeriodsOf(locale)[value] : pad(value, digitsOf(type)))

function segmentsOf(format: Format, fields: Fields, buffer: Buffer): DateReelSegment[] {
  return layoutOf(format).map((type) => {
    const value = fields[type]
    const [min, max] = boundsOf(type, fields, format.hourCycle)
    const typing = buffer?.type === type ? buffer.text : null
    return { key: type, type, text: typing ?? textOf(type, value, format.locale), value, min, max, empty: value === null && !typing, editable: true, label: labelOf(type, format.locale) }
  })
}

function typeDigit(fields: Fields, buffer: Buffer, type: Type, digit: string, hourCycle: 12 | 24) {
  const [min, max] = boundsOf(type, fields, hourCycle)
  const digits = digitsOf(type)
  let text = buffer?.type === type ? buffer.text + digit : digit
  if (text.length > digits || Number(text) > max) text = digit
  const number = Number(text)
  const done = text.length >= digits || number * 10 > max
  const value = number >= min && number <= max ? number : null
  const next = { ...fields, [type]: value }
  // 2, 20 and 202 aren't leap years, so a year still being typed keeps February 29.
  return { fields: type === 'year' && !done ? next : clampDay(next), buffer: done ? null : { type, text }, done }
}

function typePeriod(fields: Fields, letter: string, locale: string): Fields | undefined {
  const lower = letter.toLowerCase()
  const at = dayPeriodsOf(locale).findIndex((name, i) => [name, i ? 'pm' : 'am'].some((c) => c.toLowerCase().startsWith(lower)))
  return at === -1 ? undefined : { ...fields, dayPeriod: at }
}

function stepField(fields: Fields, type: Type, delta: number, hourCycle: 12 | 24, start: number): Fields {
  const [min, max] = boundsOf(type, fields, hourCycle)
  const current = fields[type]
  const span = max - min + 1
  const value = current === null ? start : min + ((((current - min + delta) % span) + span) % span)
  return clampDay({ ...fields, [type]: value })
}

const pageSteps: Record<Type, number> = { year: 5, month: 3, day: 7, hour: 3, minute: 15, second: 15, dayPeriod: 1 }

function valueOf(fields: Fields, format: Format): string | null {
  const types = typesOf(format)
  if (types.some((t) => fields[t] === null)) return null
  let date = ''
  if (format.kind === 'date') {
    const { year, month, day } = fields as Record<Type, number>
    if (day > daysIn(year, month)) return null
    date = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
    if (!types.includes('hour')) return date
  }
  const hour = format.hourCycle === 12 ? ((fields.hour as number) % 12) + (fields.dayPeriod === 1 ? 12 : 0) : (fields.hour as number)
  const time = `${pad(hour, 2)}:${pad(fields.minute ?? 0, 2)}`
  return format.kind === 'date' ? `${date}T${time}` : time
}

const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/
const timePattern = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/
type Parts = { date?: { year: number; month: number; day: number }; hour?: number; minute?: number }
function partsOf(value: unknown): Parts | undefined {
  if (typeof value !== 'string') return undefined
  const [datePart, timePart] = value.includes('T') ? value.split('T') : timePattern.test(value) ? ['', value] : [value, '']
  const parts: Parts = {}
  if (datePart) {
    const m = datePattern.exec(datePart)
    if (!m) return undefined
    const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
    if (month < 1 || month > 12 || day < 1 || day > daysIn(year, month)) return undefined
    parts.date = { year, month, day }
  }
  if (timePart) {
    const m = timePattern.exec(timePart)
    if (!m) return undefined
    const [hour, minute, second] = [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)]
    if (hour > 23 || minute > 59 || second > 59) return undefined
    Object.assign(parts, { hour, minute })
  }
  return parts.date || parts.hour !== undefined ? parts : undefined
}

function fieldsOf(value: string | null, format: Format): Fields {
  const fields = emptyFields()
  const parts = partsOf(value)
  if (!parts) return fields
  const types = typesOf(format)
  if (format.kind === 'date') {
    if (!parts.date) return fields
    Object.assign(fields, parts.date)
  }
  if (types.includes('hour')) {
    if (parts.hour === undefined) {
      if (format.kind === 'time') return fields
      Object.assign(parts, { hour: 0, minute: 0 })
    }
    const hour = parts.hour as number
    fields.hour = format.hourCycle === 12 ? hour % 12 || 12 : hour
    if (format.hourCycle === 12) fields.dayPeriod = hour >= 12 ? 1 : 0
    fields.minute = parts.minute ?? 0
  }
  return fields
}
const normalizeValue = (value: string | null, format: Format) => valueOf(fieldsOf(value, format), format)

/** Compares two ISO values (only their dates when one of them has no time). */
function compareTo(value: string, bound: string) {
  let a = value
  let b = bound
  if (a.length !== b.length && a.includes('-') && b.includes('-')) {
    a = a.slice(0, 10)
    b = b.slice(0, 10)
  }
  return a < b ? -1 : a > b ? 1 : 0
}

// ——— The reels (the original's) ———

/** What a reel shows: its entries (min + i × step, i < count), whether it goes round, and their names. */
type Spec = { type: Type; min: number; count: number; step: number; cyclic: boolean; label: (value: number) => string }

type Reel = {
  spec: Spec
  /** Position in entries (fractional while it turns; a cyclic reel's may leave 0…count, its names go round). */
  pos: number
  /** The entry the reel was last sent to (an index), and the value UI SDK holds for it. */
  target: number
  value: number | null
  motion: 'rest' | 'drag' | 'glide' | 'spring' | 'wheel'
  spring: Spring
  /** The spring it settles on (DATE_REEL.spring, or DATE_REEL.set for a value set from outside). */
  pace: { omega: number; zeta: number }
  /** Glide: the rate the remaining distance falls at (per second). */
  rate: number
  /** Seconds before its motion starts (a stagger). */
  wait: number
  /** The motion is the user's: commit the entry it lands on. */
  commit: boolean
  wheelTarget: number
  wheelIdle: number
  drag: { y0: number; pos0: number; samples: { t: number; y: number }[]; moved: number; pointer: number } | null
  el: HTMLElement | null
  drum: HTMLElement[]
  lens: HTMLElement[]
  shown: string[]
}

const index = (spec: Spec, value: number) => Math.round((value - spec.min) / spec.step)
const valueAt = (spec: Spec, i: number) => spec.min + (spec.cyclic ? mod(i, spec.count) : Math.max(0, Math.min(spec.count - 1, i))) * spec.step

/** The ISO value for these segments with one of them changed (empty ones take now). */
function compose(segments: DateReelSegment[], mode: GlassDateReelMode, change: Partial<Record<Type, number>>) {
  const now = new Date()
  const f: Partial<Record<Type, number>> = {}
  for (const s of segments) if (s.editable) f[s.type] = change[s.type] ?? s.value ?? undefined
  const has = (t: Type) => segments.some((s) => s.type === t)
  const twelve = has('dayPeriod')
  const hour24 = !has('hour')
    ? 0
    : twelve
      ? ((f.hour ?? (now.getHours() % 12 || 12)) % 12) + ((f.dayPeriod ?? (now.getHours() >= 12 ? 1 : 0)) === 1 ? 12 : 0)
      : (f.hour ?? now.getHours())
  let time = `${pad2(hour24)}:${pad2(f.minute ?? 0)}`
  if (has('second')) time += `:${pad2(f.second ?? 0)}`
  if (mode === 'time') return time
  const year = f.year ?? now.getFullYear()
  const month = f.month ?? now.getMonth() + 1
  const day = Math.min(f.day ?? now.getDate(), daysIn(year, month))
  const date = `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`
  return mode === 'date' ? date : `${date}T${time}`
}

/** Now, as the value of this mode, on the minute step. */
function nowValue(mode: GlassDateReelMode, step: number) {
  const d = new Date()
  d.setMinutes(Math.round(d.getMinutes() / step) * step, 0, 0)
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  const date = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
  return mode === 'time' ? time : mode === 'date' ? date : `${date}T${time}`
}

/** All the reels of one picker, and the one loop that turns them. */
class Reels {
  reels = new Map<Type, Reel>()
  raf = 0
  last = 0
  reduced = false
  commit: (type: Type, value: number) => void = () => {}
  /** When a key last went down in a reel: a value that changes just after it is the key's. */
  keyAt = -Infinity

  wake() {
    if (this.raf || typeof window === 'undefined') return
    this.last = performance.now()
    this.raf = raf(this.frame)
  }

  stop() {
    caf(this.raf)
    this.raf = 0
  }

  frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000))
    this.last = now
    let moving = false
    for (const reel of this.reels.values()) {
      if (this.step(reel, dt)) moving = true
      this.draw(reel)
    }
    if (moving) this.wake()
  }

  /** Sends a reel to an entry on the spring, from where it is and as fast as it goes. */
  settle(reel: Reel, target: number, { commit = false, wait = 0, pace = DATE_REEL.spring } = {}) {
    reel.target = target
    reel.pace = pace
    reel.commit = commit
    reel.wait = wait
    reel.motion = 'spring'
    reel.spring.x = reel.pos
    if (this.reduced) reel.wait = 0
    this.wake()
  }

  /** The entry a reel would land on from where it is, going `delta` entries on (clamped when it ends). */
  land(reel: Reel, at: number) {
    const i = Math.round(at)
    return reel.spec.cyclic ? i : Math.max(0, Math.min(reel.spec.count - 1, i))
  }

  step(reel: Reel, dt: number): boolean {
    if (reel.motion === 'rest' || reel.motion === 'drag') return false
    if (reel.wait > 0) {
      reel.wait -= dt
      return true
    }
    if (this.reduced) {
      reel.pos = reel.target
      return this.rest(reel)
    }
    if (reel.motion === 'glide') {
      const left = (reel.target - reel.pos) * Math.exp(-reel.rate * dt)
      reel.pos = reel.target - left
      reel.spring.v = reel.rate * left
      if (Math.abs(left) < 0.002) {
        reel.pos = reel.target
        return this.rest(reel)
      }
      return true
    }
    if (reel.motion === 'wheel') {
      reel.wheelIdle += dt
      if (reel.wheelIdle > 0.15) reel.wheelTarget = this.land(reel, reel.wheelTarget)
      const moving = stepSpring(reel.spring, reel.wheelTarget, DATE_REEL.wheelSpring, dt)
      reel.pos = reel.spring.x
      if (!moving && reel.wheelIdle > 0.15) {
        reel.target = reel.wheelTarget
        return this.rest(reel)
      }
      return true
    }
    const moving = stepSpring(reel.spring, reel.target, reel.pace, dt)
    reel.pos = reel.spring.x
    return moving || !this.rest(reel)
  }

  /** The reel has landed: keep its position small, and hand UI SDK the entry if the user turned it there. */
  rest(reel: Reel) {
    const { spec } = reel
    reel.motion = 'rest'
    reel.spring.v = 0
    if (spec.cyclic) {
      const wrapped = mod(reel.target, spec.count)
      reel.pos += wrapped - reel.target
      reel.target = wrapped
    }
    reel.spring.x = reel.pos
    if (reel.commit) {
      reel.commit = false
      const value = valueAt(spec, reel.target)
      if (value !== reel.value) {
        reel.value = value
        this.commit(spec.type, value)
      }
    }
    return false
  }

  /** Lays the reel's rows on the drum: up and down a circle, narrowed by perspective, faded as they turn away. */
  draw(reel: Reel) {
    const { row, angle, radius, depth, fade } = DATE_REEL
    const R = radius * row
    const D = depth * R
    const base = Math.round(reel.pos)
    for (let k = -SIDE; k <= SIDE; k++) {
      const i = base + k
      const slot = mod(i, NODES)
      const off = i - reel.pos
      const theta = off * angle
      const inside = reel.spec.cyclic || (i >= 0 && i < reel.spec.count)
      const text = inside ? reel.spec.label(valueAt(reel.spec, i)) : ''
      const visible = Math.abs(theta) < Math.PI / 2 - 1e-3
      const cos = Math.cos(theta)
      const p = D / (D + R * (1 - cos))
      const transform = visible ? `translate3d(0px, ${(R * Math.sin(theta)).toFixed(2)}px, 0px) scale(${p.toFixed(4)}, ${(p * cos).toFixed(4)})` : 'scale(0)'
      const opacity = visible ? Math.pow(cos, fade).toFixed(3) : '0'
      for (const [nodes, lens] of [
        [reel.drum, false],
        [reel.lens, true],
      ] as const) {
        const node = nodes[slot]
        if (!node) continue
        if (reel.shown[slot + (lens ? NODES : 0)] !== text) {
          node.textContent = text
          reel.shown[slot + (lens ? NODES : 0)] = text
        }
        node.style.transform = transform
        node.style.opacity = lens ? (visible ? '1' : '0') : opacity
      }
    }
  }
}

/** The names of a type's entries in this locale. */
function specOf(segment: DateReelSegment, locale: string | undefined, step: number, years: [number, number]): Spec {
  const { type } = segment
  if (type === 'month') {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
    const names = Array.from({ length: 12 }, (_, m) => fmt.format(Date.UTC(2001, m, 1)))
    return { type, min: 1, count: 12, step: 1, cyclic: true, label: (v) => names[v - 1] ?? '' }
  }
  if (type === 'year') return { type, min: years[0], count: years[1] - years[0] + 1, step: 1, cyclic: false, label: String }
  if (type === 'dayPeriod') {
    const fmt = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, timeZone: 'UTC' })
    const name = (h: number) => fmt.formatToParts(Date.UTC(2001, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM')
    const names = [name(9), name(21)]
    return { type, min: 0, count: 2, step: 1, cyclic: false, label: (v) => names[v] ?? '' }
  }
  const s = type === 'minute' ? step : 1
  const twoDigits = type === 'minute' || type === 'second' || (type === 'hour' && segment.min === 0)
  return {
    type,
    min: segment.min,
    count: Math.floor((segment.max - segment.min) / s) + 1,
    step: s,
    cyclic: true,
    label: (v) => (twoDigits ? pad2(v) : String(v)),
  }
}

// ——— The picker ———

export type GlassDateReelOptions = {
  /** Which reels: date and time (default), the date alone, or the time alone. */
  mode?: GlassDateReelMode
  /** The value it starts with: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. Left out, the reels start at now. */
  defaultValue?: string | null
  /** Runs once a reel has come to rest on a new entry, and on every change from the keyboard. */
  onValueChange?: (value: string | null) => void
  /** The earliest value (ISO). Also where the year reel begins (default: 100 years back). */
  min?: string
  /** The latest value (ISO). Also where the year reel ends (default: 20 years ahead). */
  max?: string
  /** A 12 or 24 hour clock. Defaults to the locale's. */
  hourCycle?: 12 | 24
  /** The language for the reels' order, month names and AM/PM. Defaults to the page's. */
  locale?: string
  /** Minutes between two entries of the minute reel: 1 (default), 5, 10, 15 or 30. */
  minuteStep?: number
  /** The reels turn in, one after another, the first time the picker is seen. Default `true`. */
  intro?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Submits the ISO value under this name. */
  name?: string
  label?: string
  labelledBy?: string
  /** On the picker: its width (it is as wide as its reels by default). Unprefixed classes. */
  className?: string
}

export type GlassDateReelHandle = {
  el: HTMLElement
  getValue: () => string | null
  /** Sets the value (the controller's setValue): the reels turn to it. False when it isn't a value the picker can show. */
  setValue: (value: string | null) => boolean
  destroy: () => void
}

type Column = {
  segment: DateReelSegment
  spec: Spec
  el: HTMLElement
  sizer: HTMLElement
  drum: HTMLElement
  lens: HTMLElement
  input: HTMLInputElement
}

const ITEM = 'absolute inset-x-0 top-1/2 text-center whitespace-nowrap will-change-transform'

export function glassDateReel(o: GlassDateReelOptions = {}): GlassDateReelHandle {
  const mode = o.mode ?? 'datetime'
  const step = o.minuteStep ?? 1
  const disabled = !!o.disabled
  const readOnly = !!o.readOnly
  const reels = new Reels()
  const height = 2 * DATE_REEL.radius * DATE_REEL.row
  const pageLocale = () => o.locale ?? (document.documentElement.lang || navigator.language)
  let names = pageLocale()
  const formatOf = (): Format => ({
    kind: mode === 'time' ? 'time' : 'date',
    granularity: mode === 'date' ? 'day' : 'minute',
    hourCycle: o.hourCycle ?? hourCycleOf(names),
    locale: names,
  })
  const thisYear = new Date().getFullYear()
  const years: [number, number] = [o.min ? Number(o.min.slice(0, 4)) || thisYear - 100 : thisYear - 100, o.max ? Number(o.max.slice(0, 4)) || thisYear + 20 : thisYear + 20]
  const bound = (b: string | undefined) => {
    if (typeof b !== 'string') return null
    if (mode === 'time') return normalizeValue(b, { ...formatOf(), hourCycle: 24 })
    return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : normalizeValue(b, { ...formatOf(), granularity: 'minute', hourCycle: 24 })
  }
  const min = bound(o.min)
  const max = bound(o.max)

  // UI SDK's state: the value, and the fields while a segment is being typed in.
  const start = o.defaultValue === undefined ? nowValue(mode, step) : o.defaultValue
  let value: string | null = normalizeValue(start, { ...formatOf(), hourCycle: 24 })
  let fields = emptyFields()
  let fieldsFor = ''
  let buffer: Buffer = null
  let advancedTo: HTMLInputElement | null = null
  const editing = () => fieldsFor === String(value)
  const shownFields = () => (editing() ? fields : fieldsOf(value, formatOf()))
  const segments = () => segmentsOf(formatOf(), shownFields(), editing() ? buffer : null)
  const invalid = () => !!value && ((!!min && compareTo(value, min) < 0) || (!!max && compareTo(value, max) > 0))
  const editable = () => !disabled && !readOnly

  const root = h('div', { class: 'relative inline-flex select-none', 'data-mo-lg': '' })
  if (o.className) root.className += ` ${o.className}`
  let introState: 'wait' | 'play' | 'done' = o.intro === false ? 'done' : 'wait'
  if (introState === 'wait') root.setAttribute('data-reel-intro', '')
  const group = h('div', { class: 'relative isolate flex', role: 'group', 'data-slot': 'date-input' })
  if (o.labelledBy) group.setAttribute('aria-labelledby', o.labelledBy)
  else if (o.label) group.setAttribute('aria-label', o.label)
  // The band: one flat fill across every reel, behind the entry each one holds.
  const band = h('div', {
    'aria-hidden': 'true',
    class: 'pointer-events-none absolute inset-x-0 z-[1] rounded-xl bg-black/[0.05] dark:bg-white/[0.1]',
    style: { top: `${height / 2 - DATE_REEL.row / 2}px`, height: `${DATE_REEL.row}px` },
  })
  const hidden = o.name ? h('input', { type: 'hidden', name: o.name }) : null
  root.append(group)

  let columns: Column[] = []
  const cleanups: (() => void)[] = []

  const change = (next: string | null) => {
    value = next
    if (hidden) hidden.value = next ?? ''
    o.onValueChange?.(next)
  }
  function edit(nextFields: Fields, nextBuffer: Buffer) {
    if (nextBuffer) {
      fields = nextFields
      buffer = nextBuffer
      fieldsFor = String(value)
      return render()
    }
    const next = valueOf(nextFields, formatOf())
    if (next !== value) change(next)
    fields = nextFields
    buffer = null
    fieldsFor = String(next)
    render()
  }
  function finish() {
    if (!buffer) return
    if (!editing()) {
      buffer = null
      return render()
    }
    edit(clampDay(fields), null)
  }
  function setValue(v: string | null) {
    const next = v === null ? null : normalizeValue(v, { ...formatOf(), hourCycle: 24 }) ?? normalizeValue(v, formatOf())
    if (v !== null && next === null) return false
    if (next !== value) change(next)
    fields = emptyFields()
    fieldsFor = ''
    buffer = null
    render()
    return true
  }
  reels.commit = (type, v) => setValue(compose(segments(), mode, { [type]: v }))

  const inputs = () => columns.map((c) => c.input)
  function moveFocus(from: HTMLInputElement, offset: number) {
    const list = inputs()
    const target = list[list.indexOf(from) + offset]
    target?.focus({ preventScroll: true })
    return !!target
  }
  function startOf(type: Type, direction: number, f: Fields) {
    const now = new Date()
    if (type === 'year') return now.getFullYear()
    if (type === 'month') return now.getMonth() + 1
    const [lo, hi] = boundsOf(type, f, formatOf().hourCycle)
    if (type === 'day') return Math.min(now.getDate(), hi)
    return direction === 1 ? lo : hi
  }
  function stepKey(type: Type, key: string) {
    const f = shownFields()
    const { hourCycle } = formatOf()
    let next: Fields
    if (key === 'Home' || key === 'End') {
      const [lo, hi] = boundsOf(type, f, hourCycle)
      next = clampDay({ ...f, [type]: key === 'Home' ? lo : hi })
    } else {
      const direction = key === 'ArrowUp' || key === 'PageUp' ? 1 : -1
      const size = key.startsWith('Page') ? pageSteps[type] : 1
      next = stepField(f, type, direction * size, hourCycle, startOf(type, direction, f))
    }
    edit(next, null)
  }
  function insert(type: Type, el: HTMLInputElement, text: string) {
    const { hourCycle, locale } = formatOf()
    let target = el
    let current = type
    const advance = () => {
      const list = columns
      const at = list.findIndex((c) => c.input === target)
      const following = list[at + 1]
      if (!following) {
        finish()
        return false
      }
      following.input.focus({ preventScroll: true })
      target = following.input
      current = following.segment.type
      return true
    }
    for (const char of text) {
      const f = shownFields()
      const buf = editing() ? buffer : null
      const advanced = advancedTo === target
      advancedTo = null
      if (/\d/.test(char) && current !== 'dayPeriod') {
        const typed = typeDigit(f, buf, current, char, hourCycle)
        edit(typed.fields, typed.buffer)
        if (typed.done && advance()) advancedTo = target
        else if (typed.done) break
      } else if (/[\s/.,:\-–]/.test(char)) {
        if (advanced || (buf?.type !== current && f[current] === null)) continue
        finish()
        if (!advance()) break
      } else if (/\p{L}/u.test(char)) {
        const period = typePeriod(f, char, locale)
        if (period && (current === 'dayPeriod' || hourCycle === 12)) {
          edit(period, null)
          if (current === 'dayPeriod' && !advance()) break
        }
      }
    }
  }
  function remove(type: Type, el: HTMLInputElement, backward: boolean) {
    const f = shownFields()
    const buf = editing() ? buffer : null
    if (backward && buf?.type === type && buf.text.length > 1) {
      const text = buf.text.slice(0, -1)
      const typed = typeDigit({ ...f, [type]: null }, null, type, text, formatOf().hourCycle)
      return edit(typed.fields, { type, text })
    }
    if (f[type] !== null || buf?.type === type) return edit({ ...f, [type]: null }, null)
    if (backward) moveFocus(el, -1)
  }

  /** Writes the segments onto their inputs, and turns the reels to a value set from outside them. */
  function render() {
    const list = segments().filter((s) => s.editable)
    if (list.length !== columns.length || list.some((s, i) => s.type !== columns[i].segment.type)) return build()
    group.toggleAttribute('data-invalid', invalid())
    group.toggleAttribute('data-empty', value === null)
    if (hidden) hidden.value = value ?? ''
    list.forEach((s, i) => updateColumn(columns[i], s))
    // A value that changed from outside the reels (a key, a typed digit, the controller, a month that
    // shortens the day) turns the reels to it on the spring, the shorter way round, one after another.
    // A key or a typed digit turns them on the spring a release lands on; the controller, on a softer one.
    const pace = performance.now() - reels.keyAt < 250 ? DATE_REEL.spring : DATE_REEL.set
    let order = 0
    for (const s of list) {
      const reel = reels.reels.get(s.type)
      if (!reel || s.value === null) continue
      // A value past a reel that ends (a year typed outside its wheel) holds the reel at its end.
      const want = reel.spec.cyclic ? index(reel.spec, s.value) : Math.max(0, Math.min(reel.spec.count - 1, index(reel.spec, s.value)))
      const current = reel.spec.cyclic ? mod(reel.target, reel.spec.count) : reel.target
      reel.value = s.value
      if (want === current) continue
      if (reel.motion === 'drag') continue
      let to = want
      if (reel.spec.cyclic) {
        const n = reel.spec.count
        let d = mod(want - current, n)
        if (d > n / 2) d -= n
        to = reel.target + d
      }
      reels.settle(reel, to, { wait: order * DATE_REEL.stagger, pace })
      order++
    }
  }

  function updateColumn(c: Column, segment: DateReelSegment) {
    const before = c.segment
    c.segment = segment
    const input = c.input
    if (input.value !== segment.text) input.value = segment.text
    if (input.matches(':focus')) select(input)
    if (segment.value === null) input.removeAttribute('aria-valuenow')
    else input.setAttribute('aria-valuenow', String(segment.value))
    input.setAttribute('aria-valuemin', String(segment.min))
    input.setAttribute('aria-valuemax', String(segment.max))
    input.setAttribute('aria-valuetext', segment.empty ? 'Empty' : segment.text)
    input.toggleAttribute('data-empty', segment.empty)
    if (invalid()) input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')
    if (before.min === segment.min && before.max === segment.max) return
    // The reel's entries kept up to date (a month changes the days).
    const spec = specOf(segment, names, step, years)
    c.spec = spec
    fill(c)
    const reel = reels.reels.get(segment.type)
    if (!reel) return
    const raw = segment.value === null ? 0 : index(spec, segment.value)
    const at = spec.cyclic ? raw : Math.max(0, Math.min(spec.count - 1, raw))
    const resting = reel.motion === 'rest'
    reel.spec = spec
    if (resting) reel.pos = reel.target = reel.spring.x = at
    reel.shown = []
    reels.draw(reel)
  }

  /** The sizer: as wide as its widest entry. */
  function fill(c: Column) {
    const labels = Array.from({ length: Math.min(c.spec.count, 400) }, (_, i) => c.spec.label(c.spec.min + i * c.spec.step))
    c.sizer.replaceChildren(...labels.map((l) => h('span', { class: 'col-start-1 row-start-1 whitespace-nowrap' }, l)))
  }

  let frame = 0
  const select = (input: HTMLInputElement) => {
    caf(frame)
    frame = raf(() => input.matches(':focus') && input.select())
  }

  function makeColumn(segment: DateReelSegment, order: number): Column {
    const type = segment.type
    const spec = specOf(segment, names, step, years)
    const itemStyle = { height: `${DATE_REEL.row}px`, marginTop: `${-DATE_REEL.row / 2}px`, lineHeight: `${DATE_REEL.row}px`, opacity: '0' }
    const playing = introState === 'play'
    const el = h('div', {
      'data-reel': type,
      class: 'relative cursor-grab touch-none px-2 text-lg tabular-nums in-data-dragging:cursor-grabbing in-data-disabled:cursor-default in-data-disabled:opacity-50',
      style: { height: `${height}px`, '--reel-i': order },
    })
    const sizer = h('span', {
      'aria-hidden': 'true',
      class: 'invisible grid font-medium',
      style: { height: `${DATE_REEL.row}px`, lineHeight: `${DATE_REEL.row}px`, marginTop: `${height / 2 - DATE_REEL.row / 2}px` },
    })
    // The drum: every row, faint, under the band.
    const drum = h('span', {
      'aria-hidden': 'true',
      'data-reel-drum': '',
      class: 'pointer-events-none absolute inset-x-2 inset-y-0 z-0 text-neutral-500 in-data-reel-intro:opacity-0 dark:text-neutral-400',
      style: { transition: fade(playing ? order : 0) },
    })
    for (let i = 0; i < NODES; i++) drum.append(h('span', { 'data-reel-item': '', class: ITEM, style: itemStyle }))
    // What the band holds, sharp, over it.
    const lens = h('span', {
      'aria-hidden': 'true',
      'data-reel-drum': '',
      'data-reel-window': '',
      class: 'pointer-events-none absolute inset-x-2 z-[2] overflow-hidden font-medium text-neutral-900 in-data-reel-intro:opacity-0 in-data-invalid:text-[#FF3B30] dark:text-white dark:in-data-invalid:text-[#FF453A]',
      style: { top: `${height / 2 - DATE_REEL.row / 2}px`, height: `${DATE_REEL.row}px`, transition: fade(playing ? order : 0) },
    })
    for (let i = 0; i < NODES; i++) lens.append(h('span', { 'data-reel-item': '', class: ITEM, style: { ...itemStyle, top: `${DATE_REEL.row / 2}px` } }))
    // The segment: the spinbutton the keyboard, the form and assistive technology use, over the
    // whole reel, its text out of sight. No on-screen keyboard: on a phone the reel is turned.
    // A field focused by a press is fully transparent (`data-pressed`), so iOS draws no selection.
    const input = h('input', {
      type: 'text',
      role: 'spinbutton',
      inputmode: 'none',
      'aria-label': segment.label,
      placeholder: type === 'year' ? '––––' : '––',
      size: type === 'year' ? 4 : 2,
      autocomplete: 'off',
      autocorrect: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      'data-type': type,
      'data-slot': 'date-input-segment',
      class: 'absolute inset-0 z-[3] size-full cursor-[inherit] appearance-none rounded-xl bg-transparent text-transparent caret-transparent outline-none! selection:bg-transparent data-pressed:opacity-0 focus-visible:not-data-pressed:ring-2 focus-visible:not-data-pressed:ring-[#3291FF]',
    }) as HTMLInputElement
    if (o.required) input.required = true
    if (disabled) input.disabled = true
    if (readOnly) input.readOnly = true
    el.append(sizer, drum, lens, input)
    const c: Column = { segment, spec, el, sizer, drum, lens, input }
    fill(c)

    // The reel's model.
    const raw = segment.value === null ? 0 : index(spec, segment.value)
    const at = spec.cyclic ? raw : Math.max(0, Math.min(spec.count - 1, raw))
    const reel: Reel = {
      spec,
      pos: at,
      target: at,
      value: segment.value,
      motion: 'rest',
      spring: { x: at, v: 0 },
      pace: DATE_REEL.spring,
      rate: DATE_REEL.friction,
      wait: 0,
      commit: false,
      wheelTarget: at,
      wheelIdle: 0,
      drag: null,
      el,
      drum: Array.from(drum.children) as HTMLElement[],
      lens: Array.from(lens.children) as HTMLElement[],
      shown: [],
    }
    reels.reels.set(type, reel)

    // The wheel turns the reel too (not the page); it lands on the nearest entry once the wheel stops.
    el.addEventListener(
      'wheel',
      (e) => {
        const r = reels.reels.get(type)
        if (!r || disabled || readOnly) return
        e.preventDefault()
        const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY
        if (r.motion !== 'wheel') {
          r.wheelTarget = r.motion === 'rest' ? r.target : r.pos
          r.spring.x = r.pos
        }
        r.motion = 'wheel'
        r.commit = true
        r.wait = 0
        r.wheelIdle = 0
        r.wheelTarget += dy / DATE_REEL.wheel
        if (!r.spec.cyclic) r.wheelTarget = Math.max(0, Math.min(r.spec.count - 1, r.wheelTarget))
        reels.wake()
      },
      { passive: false },
    )

    const rowPx = DATE_REEL.drag
    el.addEventListener('pointerdown', (e) => {
      const r = reels.reels.get(type)
      if (!r || disabled || e.button !== 0) return
      // The press focuses the reel's input (for the keyboard) without placing a caret or selecting,
      // and without the focus ring: the ring waits for a key.
      e.preventDefault()
      input.dataset.pressed = ''
      input.focus({ preventScroll: true })
      if (readOnly) return
      el.setPointerCapture(e.pointerId)
      // A reel caught while it turns stops where it is.
      r.motion = 'drag'
      r.wait = 0
      r.drag = { y0: e.clientY, pos0: r.pos, samples: [{ t: performance.now(), y: e.clientY }], moved: 0, pointer: e.pointerId }
      el.closest('[data-slot]')?.setAttribute('data-dragging', '')
    })
    el.addEventListener('pointermove', (e) => {
      const r = reels.reels.get(type)
      const drag = r?.drag
      if (!r || !drag || drag.pointer !== e.pointerId) return
      drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y0))
      drag.samples.push({ t: performance.now(), y: e.clientY })
      if (drag.samples.length > 8) drag.samples.shift()
      // One row per row of arc at the band: the drum's face moves with the finger.
      const rawPos = drag.pos0 - (e.clientY - drag.y0) / rowPx
      const { limit, resistance } = DATE_REEL.stretch
      const last = r.spec.count - 1
      r.pos = r.spec.cyclic ? rawPos : rawPos < 0 ? -rubberBand(-rawPos, limit, resistance) : rawPos > last ? last + rubberBand(rawPos - last, limit, resistance) : rawPos
      reels.draw(r)
    })
    const up = (e: PointerEvent) => {
      const r = reels.reels.get(type)
      const drag = r?.drag
      if (!r || !drag || drag.pointer !== e.pointerId) return
      r.drag = null
      el.closest('[data-slot]')?.removeAttribute('data-dragging')
      const sp = r.spec
      // A tap off the band turns the entry that was tapped in.
      if (drag.moved < 4 && e.type === 'pointerup') {
        const box = el.getBoundingClientRect()
        const R = DATE_REEL.radius * DATE_REEL.row
        const y = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / R))
        const rows = Math.asin(y) / DATE_REEL.angle
        reels.settle(r, reels.land(r, r.pos + rows), { commit: true })
        return
      }
      // The finger's speed over its last moves (60 ms), in entries a second: none if it had stopped.
      const now = performance.now()
      const recent = drag.samples.filter((s) => now - s.t < 60)
      const first = recent[0]
      const end = recent[recent.length - 1]
      const span = first && end ? (end.t - first.t) / 1000 : 0
      const v = span > 0.004 ? -((end.y - first.y) / rowPx) / span : 0
      r.spring.v = v
      const past = !sp.cyclic && (r.pos < 0 || r.pos > sp.count - 1)
      if (!past && Math.abs(v) > 0.5) {
        // A flick glides on and slows by friction; it lands on the entry it reaches, and the glide is
        // reshaped a little so that it ends there exactly.
        const target = reels.land(r, r.pos + v / DATE_REEL.friction)
        const rate = v / (target - r.pos)
        if (rate > 1 && rate < 8) {
          r.target = target
          r.rate = rate
          r.motion = 'glide'
          r.commit = true
          r.wait = 0
          reels.wake()
          return
        }
        reels.settle(r, target, { commit: true })
        r.spring.v = v
        return
      }
      reels.settle(r, reels.land(r, r.pos), { commit: true })
    }
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    // Keys the reel takes over: with a minute step, the arrow keys go from entry to entry, and a
    // typed minute between two entries is taken to the nearer one when the reel is left. The year
    // reel ends where its wheel ends: Home and End go to its first and last year, and the arrows stop there.
    el.addEventListener(
      'keydown',
      (e) => {
        reels.keyAt = performance.now()
        if (e.key !== 'Shift' && e.target instanceof HTMLElement) delete e.target.dataset.pressed
        const s = c.segment
        if (readOnly || disabled || s.value === null) return
        const sp = c.spec
        const atNow = index(sp, s.value)
        let to: number | null = null
        if (sp.type === 'year') {
          const by = ({ ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 } as Record<string, number>)[e.key]
          if (e.key === 'Home') to = 0
          else if (e.key === 'End') to = sp.count - 1
          else if (by) to = Math.max(0, Math.min(sp.count - 1, atNow + by))
        } else if (sp.step > 1) {
          const by = ({ ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 } as Record<string, number>)[e.key]
          if (by) to = atNow + by
        }
        if (to === null) return
        e.preventDefault()
        e.stopPropagation()
        setValue(compose(segments(), mode, { [sp.type]: valueAt(sp, to) }))
      },
      true,
    )

    // The segment's own keys.
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
      const { key } = e
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        e.preventDefault()
        const rtl = getComputedStyle(input).direction === 'rtl'
        moveFocus(input, (key === 'ArrowRight') !== rtl ? 1 : -1)
      } else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(key)) {
        e.preventDefault()
        if (editable()) stepKey(c.segment.type, key)
      } else if (key === 'Backspace' || key === 'Delete') {
        e.preventDefault()
        if (editable()) remove(c.segment.type, input, key === 'Backspace')
      } else if (key === 'Enter') finish()
    })
    input.addEventListener('beforeinput', (e) => {
      if (e.defaultPrevented) return
      if (e.isComposing && !e.cancelable) return
      if (e.inputType === 'insertLineBreak') return finish()
      e.preventDefault()
      if (!editable()) return
      const kind = e.inputType
      if (kind.startsWith('insert') && kind !== 'insertFromPaste' && kind !== 'insertFromDrop' && e.data) insert(c.segment.type, input, e.data)
      else if (kind.startsWith('delete')) remove(c.segment.type, input, kind.includes('Backward'))
    })
    // A browser that changed the field anyway (no cancelable beforeinput): take what was typed.
    input.addEventListener('input', (e) => {
      if ((e as InputEvent).isComposing) return
      const shown = c.segment.text
      const typed = input.value
      if (typed === shown || !editable()) return
      const text = typed.normalize('NFKC')
      const digits = text.replace(/\D/g, '')
      if (c.segment.type === 'dayPeriod' || digits === '') {
        const letter = text.replace(/[^\p{L}]/gu, '').slice(-1)
        if (letter) insert(c.segment.type, input, letter)
        else edit({ ...shownFields(), [c.segment.type]: null }, null)
      } else {
        const added = shown && text.startsWith(shown) ? digits.slice(shown.replace(/\D/g, '').length) : digits
        insert(c.segment.type, input, added || digits.slice(-1))
      }
      if (input.value !== c.segment.text) input.value = c.segment.text
    })
    input.addEventListener('paste', (e) => {
      const text = e.clipboardData?.getData('text/plain')?.trim()
      e.preventDefault()
      if (text && editable()) setValue(text)
    })
    input.addEventListener('focus', () => select(input))
    input.addEventListener('blur', () => {
      delete input.dataset.pressed
      advancedTo = null
      finish()
      const s = c.segment
      if (c.spec.step === 1 || s.value === null || s.value % c.spec.step === 0) return
      setValue(compose(segments(), mode, { minute: valueAt(c.spec, index(c.spec, s.value)) }))
    })
    return c
  }

  /** Lays out the reels (again when the language changes the segments). */
  function build() {
    for (const c of columns) c.el.remove()
    reels.reels.clear()
    const list = segments().filter((s) => s.editable)
    columns = list.map((s, i) => makeColumn(s, i))
    group.replaceChildren(band, ...columns.map((c) => c.el))
    if (hidden) group.append(hidden)
    for (const c of columns) updateColumn(c, c.segment)
    for (const r of reels.reels.values()) reels.draw(r)
    group.toggleAttribute('data-invalid', invalid())
    group.toggleAttribute('data-empty', value === null)
    group.toggleAttribute('data-disabled', disabled)
    group.toggleAttribute('data-readonly', readOnly)
    if (hidden) hidden.value = value ?? ''
  }
  build()

  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  const readMotion = () => (reels.reduced = !!media?.matches)
  readMotion()
  media?.addEventListener('change', readMotion)
  cleanups.push(() => media?.removeEventListener('change', readMotion))

  // Month names and AM/PM follow the page's language while the picker is on the page.
  if (!o.locale && typeof MutationObserver !== 'undefined') {
    cleanups.push(
      onPageLang(() => {
        const next = pageLocale()
        if (next === names) return
        names = next
        build()
      }),
    )
  }

  // The way in: the first time half of it is on screen, each reel turns in from DATE_REEL.intro rows
  // back (a reel that ends comes from its other end), one after another, as it fades in.
  if (introState === 'wait' && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        let order = 0
        for (const reel of reels.reels.values()) {
          const { spec } = reel
          const to = reel.target
          let from = to - DATE_REEL.intro - order
          if (!spec.cyclic && from < 0) from = to + DATE_REEL.intro + order < spec.count ? to + DATE_REEL.intro + order : to === 0 ? Math.min(spec.count - 1, 1) : 0
          reel.pos = from
          reel.motion = 'glide'
          reel.rate = DATE_REEL.friction
          reel.wait = order * DATE_REEL.stagger + DATE_REEL.reveal.turn
          reel.commit = false
          reels.draw(reel)
          order++
        }
        introState = 'play'
        columns.forEach((c, i) => {
          c.drum.style.transition = fade(i)
          c.lens.style.transition = fade(i)
        })
        root.removeAttribute('data-reel-intro')
        reels.wake()
      },
      { threshold: 0.5 },
    )
    io.observe(root)
    cleanups.push(() => io.disconnect())
  } else if (introState === 'wait') {
    introState = 'done'
    root.removeAttribute('data-reel-intro')
  }

  return {
    el: root,
    getValue: () => value,
    setValue,
    destroy() {
      reels.stop()
      caf(frame)
      cleanups.forEach((f) => f())
      root.remove()
    },
  }
}
