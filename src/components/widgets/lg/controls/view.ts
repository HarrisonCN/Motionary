// useGlassCanvas (controls/glass/useGlassCanvas.ts of Liquid Glass UI), without React: registers a canvas with the
// shared glass renderer. The spec is read fresh every frame, so callers keep animation state in variables and return a
// new spec. MIT — https://github.com/bilalgursen/liquid-glass

import { getGlassRuntime, type GlassViewHandle, type GlassViewSpec } from './runtime'

export type GlassCanvas = { invalidate: () => void; dispose: () => void }

export function glassCanvas(canvas: HTMLCanvasElement, spec: () => GlassViewSpec): GlassCanvas {
  let disposed = false
  let handle: GlassViewHandle | null = null
  Promise.resolve()
    .then(() => getGlassRuntime())
    .then((runtime) => runtime.createView(canvas, spec))
    .then((view) => {
      if (disposed) view.dispose()
      else handle = view
    })
    .catch((error) => console.warn('Liquid glass renderer unavailable', error))
  return {
    invalidate: () => handle?.invalidate(),
    dispose: () => {
      disposed = true
      handle?.dispose()
      handle = null
    },
  }
}

/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark'

export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]'

let ids = 0
/** A unique id, as React's useId gives one. */
export const nextId = (prefix: string): string => `${prefix}-${++ids}`

/** UI SDK's hiddenInputStyle: the native input a form reads, out of sight and out of reach. */
export const HIDDEN_INPUT =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none'
