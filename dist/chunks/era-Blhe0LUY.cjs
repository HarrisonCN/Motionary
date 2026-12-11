'use strict';

/**
 * 17.33 (18.0 preparation, "Life & breath"): the motion era of a page.
 *
 * `<html data-mo-era="18">` previews the 18.0 defaults in 17.x (motion tokens, organic stagger, the shared breath);
 * `<html data-mo-era="17">` pins the 17.x defaults so a page keeps its feel after upgrading to 18.0. Without the
 * attribute the page gets the package's own default: `'17'` in 17.x, `'18'` from 18.0.
 * Reading the attribute is all this module does: no `window` access at import, SSR-safe.
 */
/** The attribute that sets the era (on `<html>`, or on any root passed to `motionEra()`). */
const MOTION_ERA_ATTR = 'data-mo-era';
/** The era a page gets without the attribute (17.x: `'17'`; 18.0 flips it to `'18'`). */
const DEFAULT_MOTION_ERA = '17';
/** `'17'` / `'18'` from a raw attribute value; anything else is the default era. */
function parseMotionEra(v) {
    const s = String(v ?? '').trim();
    return s === '17' || s === '18' ? s : DEFAULT_MOTION_ERA;
}
/** The era of `root` (default `<html>`); the default era without a DOM. */
function motionEra(root) {
    const el = root || (typeof document !== 'undefined' ? document.documentElement : null);
    return parseMotionEra(el?.getAttribute?.(MOTION_ERA_ATTR));
}

exports.DEFAULT_MOTION_ERA = DEFAULT_MOTION_ERA;
exports.MOTION_ERA_ATTR = MOTION_ERA_ATTR;
exports.motionEra = motionEra;
exports.parseMotionEra = parseMotionEra;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/era-Blhe0LUY.cjs.map