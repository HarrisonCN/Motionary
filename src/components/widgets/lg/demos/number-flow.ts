// A number that rolls to its new value, digit by digit, as NumberFlow (@number-flow/react, MIT,
// github.com/barvian/number-flow) does in the tabs demo: each digit is a wheel of 0–9 that
// spins to its place, digits that come or go fade in or out and the width follows. A small
// stand-in written for the demo, not NumberFlow itself.

import { h } from '../dom'

/** NumberFlow's default spin: 900 ms on a spring-like curve. */
const SPIN =
  '900ms linear(0,.005,.019,.039,.066,.096,.129,.165,.202,.24,.278,.316,.354,.39,.426,.461,.494,.526,.557,.586,.614,.64,.665,.689,.711,.731,.751,.769,.786,.802,.817,.831,.844,.856,.867,.877,.887,.896,.904,.912,.919,.925,.931,.937,.942,.947,.951,.955,.959,.962,.965,.968,.971,.973,.976,.978,.98,.981,.983,.984,.986,.987,.988,.989,.99,.991,.992,.992,.993,.994,.994,.995,.995,.996,.996,.997,.997,.998,.998,.998,.999,.999,1)'

type Slot = { key: string; el: HTMLSpanElement; wheel?: HTMLSpanElement; char: string }

export function numberFlow(value: number, locales = 'en-US') {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const root = h('span', { style: { display: 'inline-flex', alignItems: 'baseline', whiteSpace: 'nowrap' } })
  const sr = h('span', { class: 'sr-only' })
  const row = h('span', { 'aria-hidden': 'true', style: { display: 'inline-flex', alignItems: 'baseline', transition: reduce ? '' : `width ${SPIN}` } })
  root.append(sr, row)
  let slots: Slot[] = []

  /** The characters of a value, each with a key that stays with its place (counted from the point). */
  const keyed = (text: string) => {
    const point = text.indexOf('.') < 0 ? text.length : text.indexOf('.')
    return [...text].map((char, i) => ({ char, key: i < point ? `i${point - i}` : i === point ? 'p' : `f${i - point}` }))
  }
  const place = (wheel: HTMLSpanElement, digit: number) => (wheel.style.transform = `translateY(${-digit * 10}%)`)
  const make = (char: string, key: string): Slot => {
    const el = h('span', { style: { display: 'inline-block', position: 'relative', overflow: 'hidden', height: '1lh', verticalAlign: 'bottom' } })
    if (!/\d/.test(char)) {
      el.textContent = char
      return { key, el, char }
    }
    const wheel = h('span', { style: { display: 'flex', flexDirection: 'column', transition: reduce ? '' : `transform ${SPIN}` } })
    for (let d = 0; d < 10; d++) wheel.append(h('span', { style: { display: 'block', height: '1lh', textAlign: 'center' } }, String(d)))
    el.append(wheel)
    el.style.width = '1ch'
    place(wheel, Number(char))
    return { key, el, wheel, char }
  }

  const set = (next: number, first = false) => {
    const text = new Intl.NumberFormat(locales).format(next)
    sr.textContent = text
    const want = keyed(text)
    const old = new Map(slots.map((s) => [s.key, s]))
    const out: Slot[] = []
    for (const { char, key } of want) {
      const was = old.get(key)
      if (was && (was.wheel ? /\d/.test(char) : was.char === char)) {
        old.delete(key)
        if (was.wheel) place(was.wheel, Number(char))
        was.char = char
        out.push(was)
      } else out.push(make(char, key))
    }
    // What goes fades and narrows away; what comes fades in.
    for (const gone of old.values()) {
      if (first || reduce) gone.el.remove()
      else {
        const w = gone.el.getBoundingClientRect().width
        gone.el.animate([{ opacity: 1, width: `${w}px` }, { opacity: 0, width: '0px' }], { duration: 450, easing: 'ease-out' }).finished.then(() => gone.el.remove(), () => gone.el.remove())
      }
    }
    let before: Node | null = null
    for (let i = out.length - 1; i >= 0; i--) {
      const s = out[i]
      if (!s.el.isConnected || s.el.parentNode !== row || s.el.nextSibling !== before) row.insertBefore(s.el, before)
      if (!first && !reduce && !slots.includes(s)) {
        if (s.wheel) {
          // A new digit rolls up into place from 0.
          s.wheel.style.transition = 'none'
          place(s.wheel, 0)
          void s.wheel.offsetHeight
          s.wheel.style.transition = `transform ${SPIN}`
          place(s.wheel, Number(s.char))
        }
        s.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' })
      }
      before = s.el
    }
    slots = out
  }
  set(value, true)
  return { el: root, set: (v: number) => set(v) }
}
