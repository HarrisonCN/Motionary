/**
 * motionary showcase — 17.32 playback speed for the library workbench.
 *
 * installTimeWarp(win) slows down or speeds up everything that moves inside one same-origin preview frame
 * (library.html → thumb.html), without touching the components themselves:
 *  - performance.now() and the timestamps requestAnimationFrame hands out run on a virtual clock, so JS-driven motion
 *    (springs, physics, damping) moves at `rate`;
 *  - Web Animations / CSS animations of the document get playbackRate = their own rate × `rate`, checked every frame
 *    so animations started later follow too.
 * A rate change never jumps: the virtual clock keeps the time it has reached and continues from there.
 */

export function installTimeWarp(win) {
  if (!win || !win.performance || !win.requestAnimationFrame) return null;
  if (win.__moTimeWarp) return win.__moTimeWarp;
  const perf = win.performance;
  const realNow = perf.now.bind(perf);
  const realRaf = win.requestAnimationFrame.bind(win);
  let rate = 1;
  let base = realNow();
  let vbase = base;
  const now = () => vbase + (realNow() - base) * rate;
  try {
    Object.defineProperty(perf, 'now', { value: now, configurable: true, writable: true });
  } catch {
    /* a locked-down performance object: animations still follow, JS clocks stay real-time */
  }
  win.requestAnimationFrame = (cb) => realRaf(() => cb(now()));

  const own = new WeakMap(); // each animation's own playbackRate before we touched it
  const sync = () => {
    const list = win.document?.getAnimations?.() || [];
    for (const a of list) {
      if (!own.has(a)) own.set(a, a.playbackRate || 1);
      const want = own.get(a) * rate;
      if (a.playbackRate !== want) {
        if (typeof a.updatePlaybackRate === 'function') a.updatePlaybackRate(want);
        else a.playbackRate = want;
      }
    }
  };
  let alive = true;
  const loop = () => {
    if (!alive) return;
    sync();
    realRaf(loop);
  };
  realRaf(loop);

  const api = {
    get rate() {
      return rate;
    },
    set(next) {
      const r = Math.min(4, Math.max(0.1, Number(next) || 1));
      vbase = now();
      base = realNow();
      rate = r;
      sync();
      return r;
    },
    now,
    stop() {
      alive = false;
    },
  };
  win.__moTimeWarp = api;
  return api;
}

/** Speed steps offered by the workbench slider. */
export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2];
export const speedLabel = (r) => `${Math.round(Number(r) * 100) / 100}×`;
