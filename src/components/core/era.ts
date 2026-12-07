/**
 * 17.33 (18.0 preparation, "Life & breath"): the motion era of a page.
 *
 * `<html data-mo-era="18">` previews the 18.0 defaults in 17.x (motion tokens, organic stagger, the shared breath);
 * `<html data-mo-era="17">` pins the 17.x defaults so a page keeps its feel after upgrading to 18.0. Without the
 * attribute the page gets the package's own default: `'17'` in 17.x, `'18'` from 18.0.
 * Reading the attribute is all this module does: no `window` access at import, SSR-safe.
 */

export type MotionEra = '17' | '18';
/** The attribute that sets the era (on `<html>`, or on any root passed to `motionEra()`). */
export const MOTION_ERA_ATTR = 'data-mo-era';
/** The era a page gets without the attribute (17.x: `'17'`; 18.0 flips it to `'18'`). */
export const DEFAULT_MOTION_ERA: MotionEra = '17';

/** `'17'` / `'18'` from a raw attribute value; anything else is the default era. */
export function parseMotionEra(v: unknown): MotionEra {
  const s = String(v ?? '').trim();
  return s === '17' || s === '18' ? s : DEFAULT_MOTION_ERA;
}

/** The era of `root` (default `<html>`); the default era without a DOM. */
export function motionEra(root?: Element | null): MotionEra {
  const el = root || (typeof document !== 'undefined' ? document.documentElement : null);
  return parseMotionEra(el?.getAttribute?.(MOTION_ERA_ATTR));
}
