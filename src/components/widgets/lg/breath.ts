/**
 * 18.0 preview ("Life & breath", docs/life-and-breath.md): liquid glass that breathes at rest.
 *
 * Not part of the original kit (bilalgursen/liquid-glass): a Motionary addition, off unless the page asks for it, so
 * a page without an explicit `<html data-mo-era="18">` and without a `breath="page"` glass looks exactly like the
 * original. 18.0 makes the 18 era the default, but the glass keeps to the original until a page names the era.
 *
 * - **one at a time (rule 3):** of all the glass on a page, one host breathes: the one the page breath names with
 *   `focus(el)`, else the first with `breath="page"`, else (only in the 18 era) the first glass card. `breath="off"`
 *   keeps a host out of it.
 * - **only volume and light (rule 2):** the host swells by 0.6 % and catches about 3 % more light, on the page's
 *   breath (5.5 s, 40 % inhale): `--mo-breath-period` and `--mo-breath-delay` line its CSS loop up with the page
 *   breath (`motionary/runtime/breath`'s `align()` when it runs, the same maths here when it does not).
 * - **rest and sleep:** `<html data-mo-breath="rest">` halves the depth; `sleep` and `still` stop it.
 * - **reduced motion (rule 7):** nothing breathes.
 *
 * The loop itself is a CSS animation on the host (`BREATH_CSS`, `[data-mo-lg-breathe]`): nothing runs per frame, and
 * the WebGL glass is not redrawn for it. Components may only import the core, so the breath maths is copied here.
 */
import { registry } from '../../../runtime/registry';
import { motionEra, MOTION_ERA_ATTR } from '../../core/era';
import { prefersReducedMotion } from '../../base';

/** The page breath's defaults (motionary/runtime/breath BREATH_DEFAULTS). */
export const GLASS_BREATH = /*#__PURE__*/ Object.freeze({ period: 5500, inhale: 0.4, restDepth: 0.5, scale: 0.006, light: 0.03 });

/** The attribute that marks the host that breathes now (`BREATH_CSS` styles it). */
export const BREATHE_ATTR = 'data-mo-lg-breathe';

/** The hosts that may breathe by default in the 18 era (the calm surfaces; a button is not one). */
export const BREATH_SURFACES = /*#__PURE__*/ Object.freeze(['usa-glass-card', 'mo-glass-card']);

/**
 * The breath on the host: a 0.6 % swell and a soft light (about 3 % at the top of the inhale) on the page breath's
 * curve, 40 % inhale (a sine) and 60 % exhale (a quick release with a long tail). `transform` composes with the
 * `scale` the engine writes on the glass itself, and no `filter` goes on the host, so the frosted CSS look (a
 * `backdrop-filter` inside) keeps seeing the page.
 */
export const BREATH_CSS = `@keyframes mo-lg-breathe{0%{transform:scale(1);animation-timing-function:cubic-bezier(.37,0,.63,1)}40%{transform:scale(calc(1 + ${GLASS_BREATH.scale} * var(--mo-lg-breath-depth,1)));animation-timing-function:cubic-bezier(.25,.6,.3,1)}100%{transform:scale(1)}}
@keyframes mo-lg-breathe-light{0%{opacity:0;animation-timing-function:cubic-bezier(.37,0,.63,1)}40%{opacity:var(--mo-lg-breath-depth,1);animation-timing-function:cubic-bezier(.25,.6,.3,1)}100%{opacity:0}}
:where([${BREATHE_ATTR}]){position:relative}
[${BREATHE_ATTR}]{animation:mo-lg-breathe var(--mo-breath-period,${GLASS_BREATH.period}ms) var(--mo-breath-delay,0ms) infinite both}
[${BREATHE_ATTR}]::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(closest-side at 50% 38%,rgb(255 255 255/.072),rgb(255 255 255/0));animation:mo-lg-breathe-light var(--mo-breath-period,${GLASS_BREATH.period}ms) var(--mo-breath-delay,0ms) infinite both}
:root:is([data-mo-breath=sleep],[data-mo-breath=still]) [${BREATHE_ATTR}],:root:is([data-mo-breath=sleep],[data-mo-breath=still]) [${BREATHE_ATTR}]::after{animation:none}
@media (prefers-reduced-motion:reduce){[${BREATHE_ATTR}],[${BREATHE_ATTR}]::after{animation:none}}`

let cssDone = false
function injectBreathCss() {
  if (cssDone || typeof document === 'undefined') return
  cssDone = true
  const style = document.createElement('style')
  style.dataset.moLgBreath = ''
  style.textContent = BREATH_CSS
  document.head.append(style)
}

export type GlassBreathPref = 'auto' | 'page' | 'off';

/** A host's `breath` attribute: `page` (this one breathes), `off` (never), anything else `auto`. */
export function breathPref(v: unknown): GlassBreathPref {
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'page' || s === 'off' ? s : 'auto';
}

/** Depth from `<html data-mo-breath>`: 1 awake (or no page breath), `restDepth` resting, 0 asleep or still. */
export function glassBreathDepth(state: unknown): number {
  return state === 'rest' ? GLASS_BREATH.restDepth : state === 'sleep' || state === 'still' ? 0 : 1;
}

/** A negative CSS animation delay that puts a loop of `period` ms at the shared phase at `nowMs` (breath.ts alignDelay). */
export function glassAlignDelay(nowMs: number, period: number = GLASS_BREATH.period): number {
  const T = Math.max(1, Number.isFinite(period) ? period : GLASS_BREATH.period);
  const t = Number.isFinite(nowMs) ? nowMs : 0;
  const d = -(((t % T) + T) % T);
  return d === 0 ? 0 : d;
}

export interface BreathCandidate {
  el: Element;
  pref: GlassBreathPref;
  surface: boolean;
}

/**
 * The one host that breathes, from candidates in document order: the page breath's focus if it is one of them, else the
 * first `page`, else (18 era) the first `auto` surface. Null when motion is reduced, the page sleeps, or none qualifies.
 */
export function pickBreather(list: readonly BreathCandidate[], o: { era: '17' | '18'; reduced: boolean; depth: number; focused?: Element | null }): Element | null {
  if (o.reduced || o.depth <= 0) return null;
  const open = list.filter((c) => c.pref !== 'off');
  if (o.focused) {
    const f = open.find((c) => c.el === o.focused);
    if (f) return f.el;
  }
  const named = open.find((c) => c.pref === 'page');
  if (named) return named.el;
  if (o.era !== '18') return null;
  return open.find((c) => c.pref === 'auto' && c.surface)?.el ?? null;
}

interface PageBreath {
  readonly focused?: Element | null;
  readonly sync?: boolean;
  readonly period?: number;
  align(el: Element | null | undefined, multiple?: number): void;
}

/** The page breath if `motionary/runtime/breath` runs one and lets components follow it. */
function pageBreath(): PageBreath | null {
  const b = registry().slots.breath as PageBreath | undefined;
  return b && typeof b.align === 'function' && b.sync !== false ? b : null;
}

const hosts = /*#__PURE__*/ new Set<HTMLElement>();
let watch: MutationObserver | null = null;
let current: HTMLElement | null = null;
let queued = false;

const order = (a: Element, b: Element) => (a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1);

function setBreather(next: HTMLElement | null, depth: number) {
  if (current && current !== next) {
    current.removeAttribute(BREATHE_ATTR);
    current.style.removeProperty('--mo-breath-period');
    current.style.removeProperty('--mo-breath-delay');
    current.style.removeProperty('--mo-lg-breath-depth');
  }
  if (next) {
    if (next !== current) {
      const b = pageBreath();
      if (b) b.align(next);
      else {
        next.style.setProperty('--mo-breath-period', `${GLASS_BREATH.period}ms`);
        next.style.setProperty('--mo-breath-delay', `${Math.round(glassAlignDelay(typeof performance !== 'undefined' ? performance.now() : 0))}ms`);
      }
      next.setAttribute(BREATHE_ATTR, '');
    }
    next.style.setProperty('--mo-lg-breath-depth', String(depth));
  }
  current = next;
}

/** Choose again which host breathes (hosts came or went, the era or the page breath changed). */
function refresh() {
  queued = false;
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  const list = [...hosts].filter((h) => h.isConnected).sort(order).map((el) => ({
    el,
    pref: breathPref(el.getAttribute('breath')),
    surface: BREATH_SURFACES.includes(el.localName),
  }));
  const depth = glassBreathDepth(html.getAttribute('data-mo-breath'));
  // the glass breathes only on a page that names the 18 era itself (the default era is not enough: see above)
  const era = html.getAttribute(MOTION_ERA_ATTR) === '18' ? motionEra(html) : '17';
  const pick = pickBreather(list, { era, reduced: prefersReducedMotion(), depth, focused: pageBreath()?.focused ?? null });
  setBreather(pick as HTMLElement | null, depth);
}

function schedule() {
  if (queued) return;
  queued = true;
  queueMicrotask(refresh);
}

/**
 * Let a glass host take part in the page's breath. Returns its cleanup (for `onCleanup`). Watches `<html>`'s era and
 * breath attributes, and the host's own `breath`, only while some glass is on the page.
 */
export function glassBreath(host: HTMLElement): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
  injectBreathCss();
  hosts.add(host);
  if (!watch) {
    watch = new MutationObserver(schedule);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mo-era', 'data-mo-breath'] });
  }
  const own = new MutationObserver(schedule);
  own.observe(host, { attributes: true, attributeFilter: ['breath'] });
  schedule();
  return () => {
    own.disconnect();
    hosts.delete(host);
    if (current === host) setBreather(null, 0);
    if (!hosts.size) {
      watch?.disconnect();
      watch = null;
    } else schedule();
  };
}

/** For tests: the host that breathes now. */
export const glassBreather = (): Element | null => current;
