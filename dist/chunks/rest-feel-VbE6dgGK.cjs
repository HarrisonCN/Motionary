'use strict';

var era = require('./era-CnNTaRcw.cjs');
var registry = require('./registry-lNvWjM1V.cjs');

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
/** 18.4: the most parts that breathe at the same time on one page (Life & breath rule 3 asks for one; the cap is the hard stop). */
const REST_FEEL_MAX_ACTIVE = 6;
const ACTIVE = /*#__PURE__*/ new Set();
const WAITING = /*#__PURE__*/ new Set();
/** The attribute on a part while it breathes. */
const REST_FEEL_ATTR = 'data-mo-rest';
const PERIOD = 5500;
/** Whether the rest feel runs for this page at all: the 18 era with motion allowed. */
function restFeelActive(reduced, root) {
    return !reduced && era.motionEra(root) !== '17';
}
/** The negative delay (ms) that puts a loop of `period` ms in phase with the page breath at `nowMs`. */
function restFeelDelay(nowMs, period = PERIOD) {
    const d = -(((nowMs % period) + period) % period);
    return d === 0 ? 0 : Math.round(d);
}
/** Whether `el` may breathe now: nothing else is the page's one breathing thing. */
function restFeelMayBreathe(el) {
    const b = registry.registry().slots.breath;
    const f = b?.focused;
    return !f || f === el || f.contains(el) || el.contains(f);
}
/**
 * Let `el` (a live part of `family`) breathe at rest. `live()` says whether it is live right now.
 * Returns the function that re-reads the state; call it when the part's own state changes. Listeners are removed with the element.
 */
function restFeel(host, el, family, live = () => true, opts = {}) {
    const html = typeof document !== 'undefined' ? document.documentElement : null;
    // 18.4: a part that is off screen does not breathe (IntersectionObserver; without it the part counts as seen)
    let seen = true;
    const release = () => {
        if (ACTIVE.delete(el))
            WAITING.forEach((fn) => fn !== sync && fn());
    };
    const sync = () => {
        if (!restFeelActive(host.reduced, html) || !live() || !restFeelMayBreathe(el) || !seen || (!ACTIVE.has(el) && ACTIVE.size >= REST_FEEL_MAX_ACTIVE)) {
            const waits = restFeelActive(host.reduced, html) && live() && seen && restFeelMayBreathe(el);
            if (waits)
                WAITING.add(sync);
            else
                WAITING.delete(sync);
            release();
            el.removeAttribute(REST_FEEL_ATTR);
            el.style.removeProperty('--mo-rest-period');
            el.style.removeProperty('--mo-rest-delay');
            return;
        }
        WAITING.delete(sync);
        ACTIVE.add(el);
        const b = registry.registry().slots.breath;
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
            for (const e of entries)
                seen = e.isIntersecting;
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

exports.restFeel = restFeel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/rest-feel-VbE6dgGK.cjs.map