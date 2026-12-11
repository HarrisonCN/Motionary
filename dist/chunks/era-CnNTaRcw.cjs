'use strict';

/**
 * 17.33 (18.0 "Life & breath"): the motion era of a page.
 *
 * Since 18.0 a page gets the 18 defaults (motion tokens, organic stagger, idle loops on the page breath, the alive
 * press); `<html data-mo-era="17">` pins the 17.x defaults so a page keeps its feel after upgrading to 18.0, and
 * `<html data-mo-era="18">` names the 18 era explicitly (in 17.33 to 17.34 it previewed 18.0).
 * Reading the attribute is all this module does: no `window` access at import, SSR-safe.
 */
/** The attribute that sets the era (on `<html>`, or on any root passed to `motionEra()`). */
const MOTION_ERA_ATTR = 'data-mo-era';
/** The era a page gets without the attribute: `'18'` since 18.0 (it was `'17'` through 17.x). */
const DEFAULT_MOTION_ERA = '18';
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
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/era-CnNTaRcw.cjs.map