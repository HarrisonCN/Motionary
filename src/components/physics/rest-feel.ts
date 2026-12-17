/**
 * 18.3 "Rest states I: data and status" — one rest feel for the progress, badge, toast, chart and live-activity families.
 *
 * Rules 2, 3, 6 and 7 of Life & breath, for the things that stay on screen while nobody touches them: a *live* part
 * (a bar that is still filling, a badge that pulses, the newest toast, the latest bar of a chart, a running activity)
 * breathes with the page: only volume, light and shadow change, never position, and only by the amounts the family
 * names (`REST_FEEL_AMOUNT`). The motion is a CSS loop lined up with the page breath, so nothing is written per frame.
 *
 * - After 45 s without input the page breath gets shallower (`html[data-mo-breath="rest"]`: half the depth), after
 *   3 minutes it stops and a hidden tab sleeps at once (`"sleep"`; `"still"` is reduced motion): the loop pauses.
 * - One thing at a time: when the page names the element that breathes (`getBreath().focus(el)`), the others in these
 *   families stay still.
 * - `data-mo-era="17"` and `prefers-reduced-motion: reduce` add nothing at all.
 * - `data-mo-rest="<family>"` sits on the part while it breathes; the CSS of each component reads it.
 */
import { motionEra } from '../core/era';
import { registry } from '../../runtime/registry';

export type RestFamily = 'progress' | 'badge' | 'toast' | 'chart' | 'activity' | 'background' | 'gallery' | 'glass' | 'card' | 'glow';

/** How much each family changes at full depth (Life & breath rule 2): scale (surfaces 0.6 %, small marks 1.5 %), light ±3 %, shadow ±8 %. */
export const REST_FEEL_AMOUNT: Record<RestFamily, { scale?: number; light?: number; shadow?: number }> = {
  progress: { light: 0.03 },
  badge: { scale: 0.015 },
  toast: { scale: 0.006, shadow: 0.08 },
  chart: { light: 0.03 },
  activity: { scale: 0.006, shadow: 0.08 },
  // 18.4 surfaces
  background: { light: 0.03 },
  gallery: { scale: 0.006 },
  glass: { scale: 0.006 },
  card: { scale: 0.006 },
  // 18.6 field kit: a part that gives off light (a lantern flame, embers, a luminous needle, stars, fireflies)
  glow: { light: 0.03 },
};
/** 18.4: the most parts that breathe at the same time on one page (Life & breath rule 3 asks for one; the cap is the hard stop). */
export const REST_FEEL_MAX_ACTIVE = 6;
const ACTIVE = /*#__PURE__*/ new Set<Element>();
const WAITING = /*#__PURE__*/ new Set<() => void>();
/** The attribute on a part while it breathes. */
export const REST_FEEL_ATTR = 'data-mo-rest';
const PERIOD = 5500;

/** How many parts breathe on this page right now (18.4; for tests and `mo doctor`). */
export const restFeelCount = (): number => ACTIVE.size;

/** The depth (1 awake, 0.5 resting, 0 asleep or still) the CSS reads from `<html data-mo-breath>`. */
export function restFeelDepth(state: string | null | undefined): number {
  return state === 'rest' ? 0.5 : state === 'sleep' || state === 'still' ? 0 : 1;
}

/** Whether the rest feel runs for this page at all: the 18 era with motion allowed. */
export function restFeelActive(reduced: boolean, root?: Element | null): boolean {
  return !reduced && motionEra(root) !== '17';
}

/** The negative delay (ms) that puts a loop of `period` ms in phase with the page breath at `nowMs`. */
export function restFeelDelay(nowMs: number, period = PERIOD): number {
  const d = -(((nowMs % period) + period) % period);
  return d === 0 ? 0 : Math.round(d);
}

export interface RestFeelHost {
  readonly reduced: boolean;
  onCleanup(fn: () => void): void;
}

interface BreathSlot { focused?: Element | null; period?: number }

/** Whether `el` may breathe now: nothing else is the page's one breathing thing. */
export function restFeelMayBreathe(el: Element): boolean {
  const b = registry().slots.breath as BreathSlot | undefined;
  const f = b?.focused;
  return !f || f === el || f.contains(el) || el.contains(f);
}

/**
 * Let `el` (a live part of `family`) breathe at rest. `live()` says whether it is live right now.
 * Returns the function that re-reads the state; call it when the part's own state changes. Listeners are removed with the element.
 */
export function restFeel(host: RestFeelHost, el: HTMLElement, family: RestFamily, live: () => boolean = () => true, opts: { offscreen?: boolean } = {}): () => void {
  const html = typeof document !== 'undefined' ? document.documentElement : null;
  // 18.4: a part that is off screen does not breathe (IntersectionObserver; without it the part counts as seen)
  let seen = true;
  const release = () => {
    if (ACTIVE.delete(el)) WAITING.forEach((fn) => fn !== sync && fn());
  };
  const sync = (): void => {
    if (!restFeelActive(host.reduced, html) || !live() || !restFeelMayBreathe(el) || !seen || (!ACTIVE.has(el) && ACTIVE.size >= REST_FEEL_MAX_ACTIVE)) {
      const waits = restFeelActive(host.reduced, html) && live() && seen && restFeelMayBreathe(el);
      if (waits) WAITING.add(sync); else WAITING.delete(sync);
      release();
      el.removeAttribute(REST_FEEL_ATTR);
      el.style.removeProperty('--mo-rest-period');
      el.style.removeProperty('--mo-rest-delay');
      return;
    }
    WAITING.delete(sync);
    ACTIVE.add(el);
    const b = registry().slots.breath as BreathSlot | undefined;
    const period = b?.period && b.period > 0 ? b.period : PERIOD;
    el.setAttribute(REST_FEEL_ATTR, family);
    el.style.setProperty('--mo-rest-period', `${period}ms`);
    el.style.setProperty('--mo-rest-delay', `${restFeelDelay(typeof performance !== 'undefined' ? performance.now() : 0, period)}ms`);
  };
  if (html && typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ['data-mo-era'] });
    host.onCleanup(() => mo.disconnect());
  }
  // 18.5: the page hands the breath focus over (`getBreath().focus(el)`): re-read whether this part may breathe now
  if (typeof document !== 'undefined') {
    document.addEventListener('mo-breath-focus', sync);
    host.onCleanup(() => document.removeEventListener('mo-breath-focus', sync));
  }
  if (opts.offscreen && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    seen = false;
    host.onCleanup(() => io.disconnect());
  }
  host.onCleanup(() => {
    el.removeAttribute(REST_FEEL_ATTR);
    WAITING.delete(sync);
    release();
  });
  sync();
  return sync;
}
