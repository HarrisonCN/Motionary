/**
 * 17.9 "Moments" loaders: shared mount for the small CSS-only activity indicators (`mo-six-dot-orbit`, `mo-center-bars`,
 * `mo-quarter-ring`, `mo-triple-pulse`, `mo-breath-orb`, `mo-three-dot-bounce`, `mo-infinity-loop`, `mo-sweep-lines`).
 * Each observes `label`, `paused` and `duration`. Each one is a `role="status"` region whose label is read once; the drawing is `aria-hidden`. The animation is pure CSS,
 * pauses while the element is off screen or `paused`, and stands still under reduced motion.
 *
 * 18.0 (`idle-sync`, docs/deprecations-v18.md): a loader without a `duration` attribute follows the page breath: its
 * lap becomes a whole fraction of the 5.5 s breath and it lines up once with a negative delay (`--shift`), so every
 * loader on the page moves in step; it pauses while the page breath sleeps (`<html data-mo-breath="sleep|still">`).
 * `duration="…"`, a page pinned to `<html data-mo-era="17">`, or `getBreath().configure({ sync: false })` keeps the
 * loader's own lap.
 */
import type { UsaBase } from '../base';
import { bound, make } from './moments';
import { motionEra } from '../core/era';
import { registry } from '../../runtime/registry';

/** One page breath in ms (motionary/runtime/breath's default period). */
export const LOADER_BREATH = 5500;

/** The lap a loader takes on the page breath: the whole fraction of `breath` nearest to its own lap. */
export function breathLap(lap: number, breath = LOADER_BREATH): number {
  const n = Math.max(1, Math.round(breath / Math.max(1, lap)));
  return Math.round(breath / n);
}

/** The negative delay (ms) that puts a `lap`-long loop in phase with the breath clock at `nowMs`. */
export function breathShift(nowMs: number, lap: number): number {
  const len = Math.max(1, lap);
  const d = -(((nowMs % len) + len) % len);
  return d === 0 ? 0 : Math.round(d);
}

/** Whether loaders follow the page breath: the 18 era, motion allowed, and no page breath with `sync: false`. */
export function loaderFollowsBreath(era: '17' | '18', reduced: boolean): boolean {
  if (era !== '18' || reduced) return false;
  const b = registry().slots.breath as { sync?: boolean } | undefined;
  return !(b && b.sync === false);
}

export interface LoaderParts {
  /** Class of the drawing (`usa-loader-<kind>`). */
  kind: string;
  /** Number of `<i>` parts inside the drawing, each with `--i`. */
  parts: number;
  /** Default lap length in ms. */
  lap: number;
  /** Optional extra markup for the drawing (an SVG), added after the parts. */
  extra?: () => Element;
}

/** Build the loader inside `host`; returns the function that re-reads its attributes. */
export function mountLoader(host: UsaBase, spec: LoaderParts): () => void {
  const root = make('span', `usa-moment usa-loader usa-loader-${spec.kind}`);
  root.setAttribute('role', 'status');
  const art = make('span', 'usa-loader-art');
  art.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < spec.parts; i++) {
    const part = make('i', 'usa-loader-part');
    part.style.setProperty('--i', String(i));
    art.append(part);
  }
  if (spec.extra) art.append(spec.extra());
  art.style.setProperty('--count', String(spec.parts));
  const label = make('span', 'usa-sr');
  root.append(art, label);
  host.append(root);
  const html = typeof document !== 'undefined' ? document.documentElement : null;
  const sync = () => {
    label.textContent = host.str('label', 'Loading');
    const page = !host.hasAttribute('duration') && loaderFollowsBreath(motionEra(html), host.reduced);
    const lap = page ? breathLap(spec.lap) : bound(host.num('duration', spec.lap), 300, 8000, spec.lap);
    root.style.setProperty('--lap', `${lap}ms`);
    root.style.setProperty('--shift', `${page ? breathShift(typeof performance !== 'undefined' ? performance.now() : 0, lap) : 0}ms`);
    root.dataset.breath = page ? 'page' : 'own';
    root.toggleAttribute('data-paused', host.flag('paused'));
    root.toggleAttribute('data-static', host.reduced);
  };
  host.inView((visible) => root.toggleAttribute('data-offscreen', !visible));
  host.onCleanup(() => root.remove());
  if (html && typeof MutationObserver !== 'undefined') {
    // a page switched between eras, or a page breath that wakes, lines the loop up again
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ['data-mo-era', 'data-mo-breath'] });
    host.onCleanup(() => mo.disconnect());
  }
  sync();
  return sync;
}
