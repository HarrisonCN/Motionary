'use strict';

/**
 * 17.33 ("Life & breath"): small, deterministic irregularity — so a row of items does not move like a machine.
 * Pure, dependency-free and SSR-safe; shared by `staggerChildren({ variance })` and `motionary/runtime/breath`.
 */
const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
/** A deterministic offset in [−amount, amount] for item `index` (same index and seed → same value; amount 0–1). */
function organicJitter(index, amount, seed = 1) {
    const a = Math.min(1, Math.max(0, fin(amount, 0)));
    if (!a)
        return 0;
    let s = (Math.imul((Math.floor(fin(index, 0)) + 1) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.floor(fin(seed, 1)) | 0, 0xc2b2ae35)) >>> 0;
    s ^= s >>> 16;
    s = Math.imul(s, 0x7feb352d) >>> 0;
    s ^= s >>> 15;
    s = Math.imul(s, 0x846ca68b) >>> 0;
    s ^= s >>> 16;
    return ((s >>> 0) / 4294967295 * 2 - 1) * a;
}
/**
 * The delay of item `i` in a stagger of `step` ms after `base` ms, with each gap varied by up to ±`variance`
 * (0 = the exact 17 stagger). Gaps are varied, not positions, so the order never changes and the total stays close.
 */
function organicDelay(i, step, base = 0, variance = 0, seed = 1) {
    const n = Math.max(0, Math.floor(fin(i, 0)));
    const st = fin(step, 0), b = fin(base, 0), v = Math.min(0.5, Math.max(0, fin(variance, 0)));
    if (!v || !n)
        return b + n * st;
    let t = b;
    for (let k = 1; k <= n; k++)
        t += st * (1 + organicJitter(k, v, seed));
    return Math.round(t * 100) / 100;
}

exports.organicDelay = organicDelay;
exports.organicJitter = organicJitter;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/organic-C2sz4-RT.cjs.map