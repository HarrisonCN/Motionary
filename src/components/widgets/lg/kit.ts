/*! Liquid Glass UI (c) 2026 Bilal Abdullah Gürşen, MIT, github.com/bilalgursen/liquid-glass. Hugeicons (c) 2025 Hugeicons, MIT. */
// Shared pieces of the Liquid Glass custom elements: the kit's stylesheet, the host's own children,
// attribute parsing and a few icons. The glass itself is the original's (engine.ts, layer.ts).

import { injectGlassCss } from './layer'
import { h, s } from './dom'
import { hugeicon } from './hugeicons'
import lgCss from './lg.css?raw'

let done = false
/** Puts the kit's stylesheet (its Tailwind classes, behind `mo:`) and the glass's own CSS on the page once. */
export function injectLg() {
  if (done || typeof document === 'undefined') return
  done = true
  injectGlassCss()
  const style = document.createElement('style')
  style.dataset.liquidGlassKit = ''
  style.textContent = lgCss
  document.head.prepend(style)
}

const KIDS = /*#__PURE__*/ new WeakMap<Element, Node[]>()
/** The host's own child nodes, taken once (later mounts reuse them). */
export function keepChildren(host: Element): Node[] {
  let k = KIDS.get(host)
  if (!k) {
    k = Array.from(host.childNodes)
    KIDS.set(host, k)
  }
  return k
}

/** Moves the host's own children into a hidden holder while the glass is mounted; returns the function that puts them back. */
export function tuck(host: Element): () => void {
  const kids = keepChildren(host).filter((n) => n.parentNode === host)
  if (!kids.length) return () => undefined
  const box = document.createElement('span')
  box.hidden = true
  box.setAttribute('data-lg-kept', '')
  box.append(...kids)
  host.prepend(box)
  return () => {
    if (box.parentNode === host) box.replaceWith(...kids)
    else host.prepend(...kids)
  }
}

/** The plain text of the host's own children (taken once), outside any `[slot]` child, trimmed. */
export function keepText(host: Element): string {
  return keepChildren(host)
    .filter((n) => !(n.nodeType === 1 && (n as Element).hasAttribute('slot')))
    .map((n) => n.textContent || '')
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Element children of the kept nodes matching `sel`. */
export function keptElements<T extends Element = HTMLElement>(host: Element, sel = '*'): T[] {
  return keepChildren(host).filter((n): n is T => n.nodeType === 1 && (n as Element).matches(sel))
}

/** A clone of the host's `[slot=name]` child, or null. */
export function slotted(host: Element, name: string): Element | null {
  const el = keptElements(host, `[slot="${name}"]`)[0]
  if (!el) return null
  const c = el.cloneNode(true) as Element
  c.removeAttribute('slot')
  return c
}

export const clamp = (n: number, lo: number, hi: number): number => (n < lo ? lo : n > hi ? hi : n)
export function numIn(v: string | null | undefined, lo: number, hi: number, fallback: number): number {
  const n = v != null && String(v).trim() !== '' ? Number(v) : NaN
  return Number.isFinite(n) ? clamp(n, lo, hi) : fallback
}
export function oneOf<T extends string>(v: string | null | undefined, allowed: readonly T[], fallback: T): T {
  const x = (v || '').trim().toLowerCase() as T
  return allowed.includes(x) ? x : fallback
}
/** Classes of the page given on the element (`class`), for the glass host: the original's `className`. */
export function ownClass(el: Element): string {
  return (el.getAttribute('class') || '').split(/\s+/).filter((c) => c && !c.startsWith('usa-') && !c.startsWith('mo:')).join(' ')
}

/** A few line icons by name (24-unit grid, drawn with the current colour). */
export const GLASS_ICONS: Record<string, string> = {
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8 5v14M16 5v14',
  arrow: 'M4 12h14M11 5l7 7-7 7',
  'arrow-left': 'M20 12H6M13 5l-7 7 7 7',
  'arrow-up': 'M12 20V6M5 13l7-7 7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  chevron: 'M9 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  archive: 'M4 6h16v4H4zM5.5 10v8.5h13V10M10 14h4',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13',
  share: 'M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12',
  folder: 'M3.5 6.5h6l2 2h9v10h-17z',
  tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8h.01',
  mail: 'M3.5 6h17v12h-17zM4 6.5l8 6 8-6',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
  zap: 'M13 3 5 13.5h6.5L11 21l8-10.5h-6.5z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01',
  copy: 'M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4',
  calendar: 'M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  pencil: 'M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3',
}

/** An icon by name, or null: one of the kit's own, else a Hugeicons icon the docs demos use (`notification-01`). */
export function glassIcon(name: string | null | undefined): SVGElement | null {
  const d = name ? GLASS_ICONS[name.trim().toLowerCase()] : undefined
  if (!d) return hugeicon(name)
  return s(
    'svg',
    { viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none', 'aria-hidden': 'true' },
    s('path', { d, fill: name === 'play' ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  )
}

/** The icon for an element: its `[slot=icon]` child, else the `icon` attribute's name. */
export function iconOf(host: Element, attr = 'icon'): Element | null {
  return slotted(host, attr) ?? glassIcon(host.getAttribute(attr))
}

/** A visually hidden text for screen readers. */
export const srOnly = (text: string) => h('span', { class: 'sr-only' }, text)

/**
 * The docs demos' fine grid on the page's own colour, centred on what sits on it: plain DOM, every
 * cell draws its own top and left line, fainter towards the edge (as in the kit's demos).
 */
export function demoGrid(cols: number, rows: number): HTMLElement {
  const fade = (col: number, row: number) => {
    const distance = Math.hypot((col - (cols - 1) / 2) / (cols / 2), (row - (rows - 1) / 2) / (rows / 2))
    return Math.min(1, Math.max(0, (1 - distance) / 0.45))
  }
  const grid = h('div', { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2' })
  grid.style.gridTemplateColumns = `repeat(${cols},40px)`
  for (let i = 0; i < cols * rows; i++)
    grid.append(
      h('span', { class: 'relative size-10', style: { opacity: fade(i % cols, Math.floor(i / cols)) } }, h('span', { class: 'absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10' }), h('span', { class: 'absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10' })),
    )
  return grid
}
