// GlassCard, ported from Liquid Glass UI (glass-card.tsx): a card made of liquid glass. Your content sits on it; its
// face frosts and tints whatever lies behind the card, so the text stays readable, and its rim pulls it towards the
// centre. The glass takes the card's corners (rounded-[28px] unless you bring a `rounded-*` class) and stays still
// under the pointer: a card holds content, it is not a button. Optics, tint, shadow and fallback are the original's.
// MIT — https://github.com/bilalgursen/liquid-glass

import { glassLayer, type GlassLayerHandle, type GlassMaterial, type GlassOptics } from './layer'
import { css, h, tw } from './dom'

export type GlassCardOptions = {
  material?: GlassMaterial
  tint?: number
  blur?: number
  live?: boolean
  optics?: GlassOptics
  className?: string
}

// The card's own glass: the rim pulls the backdrop towards the centre by 6.5% of the viewport,
// fading as (1 − d / (0.7 × half))^12, so the bend stays close to the edge; then a 3 px frost over
// the bent picture, 1.5 times as saturated, under an 85% white tint (62% of rgb(40 40 40) on a dark
// page). Light glass draws no line at its edge. Dark glass has a white line at 45% just inside its
// rim, 0.95 px wide, and a 0.1 px black outline at 17% on its very edge (DARK, below). The dark
// tint, the frost and the saturation are those of Glisse's glass (github.com/0kzh/glisse, MIT);
// the white tint is heavier than its 60%, so what is on a light card reads over any colour. No
// colour split, no light. The drop shadow is CSS (SHADOW, below), two soft layers under the card,
// so it reads the same at every card size.
const CARD_OPTICS: GlassOptics = {
  bendMode: 'radial',
  // Light glass has neither line: their colours and widths stay, so a `borderAlpha` or an
  // `outlineAlpha` of yours is all it takes to draw one.
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}
const SHADOW = '0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)'
const TINT = 0.85
/** Dark glass: its own tint colour and cover, a white line just inside the rim and a faint black outline on the very edge. */
const DARK = { tintColor: '#282828', tint: 0.62, borderColor: '#ffffff', borderAlpha: 0.45, outlineColor: '#000000', outlineAlpha: 0.17 }
const BLUR = 3

// The look before the glass draws (first paint, and the permanent look without WebGL2):
// the same tint, frost and line in CSS, through --glass-card-tint (-dark) and --glass-card-blur.
const fallback: Record<GlassMaterial, string> = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear:
    'border border-transparent bg-white/(--glass-card-tint) text-neutral-900 backdrop-blur-(--glass-card-blur) backdrop-saturate-150 dark:border-white/45 dark:bg-[#282828]/(--glass-card-tint-dark) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export type GlassCardHandle = { el: HTMLDivElement; layer: GlassLayerHandle | null; destroy: () => void }

/** Builds the card; put your content in `el` (after the glass, which must stay its first child). */
export function glassCard({ material = 'clear', tint, blur = BLUR, live = false, optics, className = '' }: GlassCardOptions = {}): GlassCardHandle {
  // Rounded unless you bring your own corners: any `rounded-*` class replaces the default.
  const corners = /(^|\s)(mo:)?!?rounded-/.test(className) ? '' : 'rounded-[28px]'
  const el = h('div', { 'data-glass-host': '', 'data-mo-lg': '' })
  el.setAttribute('class', `${tw(`${corners} ${fallback[material]}`)} ${className}`.trim())
  css(el, {
    '--glass-card-tint': `${Math.min(1, Math.max(0, tint ?? TINT)) * 100}%`,
    '--glass-card-tint-dark': `${Math.min(1, Math.max(0, tint ?? DARK.tint)) * 100}%`,
    '--glass-card-blur': `${Math.max(0, blur)}px`,
  })
  // Yours over the card's own. Dark glass has its own tint, line and outline; a `tint`, a line or
  // outline colour, or a line or outline opacity of yours applies to it too.
  const glass: GlassOptics = {
    ...CARD_OPTICS,
    ...optics,
    dark: {
      tintColor: DARK.tintColor,
      tint: tint ?? DARK.tint,
      borderColor: optics?.borderColor ?? DARK.borderColor,
      borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
      outlineColor: optics?.outlineColor ?? DARK.outlineColor,
      outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
      ...optics?.dark,
    },
  }
  // The drop shadow, under the glass: an outer box-shadow never paints inside its own box.
  el.append(h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 rounded-[inherit]', style: { zIndex: -2, boxShadow: SHADOW } }))
  const layer = glassLayer(el, { material, tint: tint ?? TINT, blur, live, swell: false, optics: glass })
  return { el, layer, destroy: () => layer?.destroy() }
}
