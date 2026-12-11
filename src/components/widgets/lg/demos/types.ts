// A docs demo built with the plain-DOM ports: its element, what to run once it is in the page,
// and what to undo when it goes.
export type Demo = { el: HTMLElement; start?: () => void; destroy: () => void }

/** Collects what a demo makes, to start it once it is in the page and destroy it all at once. */
export function bag() {
  const all: { destroy: () => void }[] = []
  const starts: (() => void)[] = []
  return {
    keep<T extends { destroy: () => void }>(x: T): T {
      all.push(x)
      return x
    },
    on(fn: () => void) {
      all.push({ destroy: fn })
    },
    /** Runs once the demo is in the page (what measures itself, or starts a loop). */
    later(fn: () => void) {
      starts.push(fn)
    },
    done(el: HTMLElement): Demo {
      return { el, start: () => starts.splice(0).forEach((f) => f()), destroy: () => all.splice(0).forEach((x) => x.destroy()) }
    },
  }
}
