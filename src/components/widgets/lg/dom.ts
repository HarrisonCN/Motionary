// Small DOM helpers for the Liquid Glass port. The original components are React with
// Tailwind classes; here the same classes are kept, each behind the `mo:` prefix, so the
// kit's stylesheet (lg.css, generated from these files) styles them without touching the page.

/** Prefixes every class in `classes` with `mo:` (a class that already has it is kept). */
export function tw(classes: string): string {
  let out = ''
  for (const c of classes.split(/\s+/)) if (c) out += (out ? ' ' : '') + (c.startsWith('mo:') ? c : 'mo:' + c)
  return out
}

type Child = Node | string | number | null | undefined | false
type Props = {
  /** Tailwind classes, as in the original (prefixed for you). */
  class?: string
  /** Plain classes, left as they are. */
  className?: string
  style?: Record<string, string | number | undefined>
  [attr: string]: unknown
}

/** Sets a style property: custom properties with setProperty, the rest as camelCase keys. */
export function css(el: HTMLElement | SVGElement, style: Record<string, string | number | undefined | null>) {
  for (const k in style) {
    const v = style[k]
    if (k.startsWith('--')) {
      if (v === undefined || v === null || v === '') el.style.removeProperty(k)
      else el.style.setProperty(k, String(v))
    } else (el.style as unknown as Record<string, string>)[k] = v === undefined || v === null ? '' : typeof v === 'number' && !/^(opacity|zIndex|scale|flex|order|fontWeight|lineHeight)$/.test(k) ? `${v}px` : String(v)
  }
}

function apply(el: Element, props: Props | undefined) {
  if (!props) return
  for (const k in props) {
    const v = props[k]
    if (v === undefined || v === null || v === false) continue
    if (k === 'class') el.setAttribute('class', ((el.getAttribute('class') || '') + ' ' + tw(String(v))).trim())
    else if (k === 'className') el.setAttribute('class', ((el.getAttribute('class') || '') + ' ' + String(v)).trim())
    else if (k === 'style') css(el as HTMLElement, v as Record<string, string>)
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v as EventListener)
    else el.setAttribute(k, v === true ? '' : String(v))
  }
}

function append(el: Element, children: Child[]) {
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(typeof c === 'object' ? c : String(c))
}

/** An HTML element with Tailwind classes, attributes and children. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Props, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  apply(el, props)
  append(el, children)
  return el
}

const SVG_NS = 'http://www.w3.org/2000/svg'
/** An SVG element (attributes as written, camelCase SVG attributes given in their real case). */
export function s(tag: string, props?: Props, ...children: Child[]): SVGElement {
  const el = document.createElementNS(SVG_NS, tag) as SVGElement
  apply(el, props)
  append(el, children)
  return el
}

/** Replaces the children of `el`. */
export function put(el: Element, ...children: Child[]) {
  el.replaceChildren()
  append(el, children)
}

/** Text spelled out letter by letter, each letter rising out of a blur and the dark (`data-glass-letter`). */
export function letters(text: string, animate = true): DocumentFragment {
  const f = document.createDocumentFragment()
  const wrap = h('span', { 'aria-hidden': 'true' })
  Array.from(text).forEach((ch, i) => wrap.append(h('span', { ...(animate ? { 'data-glass-letter': '' } : {}), style: { '--glass-c': i } }, ch)))
  f.append(wrap, h('span', { class: 'sr-only' }, text))
  return f
}

/**
 * GlassSwap (glass-layer.tsx) for plain DOM: shows `next` in `slot`. Plain text comes in letter by
 * letter; anything else rises in as one piece. `first`: nothing plays (what was there from the start).
 */
export function swapInto(slot: HTMLElement, next: string | Node | null, first = false) {
  slot.replaceChildren()
  if (next === null || next === '') return
  if (first) return void slot.append(typeof next === 'string' ? next : next)
  if (typeof next === 'string') return void slot.append(letters(next))
  slot.append(h('span', { 'data-glass-in': '', style: { display: 'inline-flex' } }, next))
}
