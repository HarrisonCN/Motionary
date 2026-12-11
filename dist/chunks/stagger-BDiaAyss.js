import { h as hasDOM, s as supportsObserver, c as createScrollAnimate, p as prepareElement, a as stopAnimation } from './core-C7MOcLav.js';
import { m as motionEra } from './era-t_cTkT6d.js';
import { o as organicJitter, a as organicDelay } from './organic-DTFh3zL1.js';

/**
 * motionary - Staggered children
 * Reveal a container's children one after another when the container scrolls
 * into view, optionally also animating children that are added later.
 */
let fallback = null;
/**
 * Animate the children of `container` with a stagger once it enters the
 * viewport. Returns a cleanup function. SSR-safe (no-op without a DOM).
 *
 * @example
 * const stop = staggerChildren(document.querySelector('ul'), { stagger: 60, observeChildren: true });
 */
function staggerChildren(container, options = {}, instance) {
    if (!container || !hasDOM() || !supportsObserver())
        return () => undefined; // leave content visible
    const sa = instance || fallback || (fallback = createScrollAnimate());
    const { stagger = 80, delay = 0, threshold = 0.1, rootMargin = '0px', observeChildren = false, variance, seed = 1, ...rest } = options;
    const v = Math.min(0.5, Math.max(0, typeof variance === 'number' && isFinite(variance) ? variance : motionEra() === '18' ? 0.12 : 0));
    let items = Array.from(container.children);
    let revealed = false;
    const late = [];
    items.forEach((child) => prepareElement(child));
    const io = new IntersectionObserver((entries) => {
        if (revealed || !entries.some((entry) => entry.isIntersecting))
            return;
        revealed = true;
        io.disconnect();
        items.forEach((child, i) => {
            if (child.parentNode !== container)
                return;
            if (!v)
                return void sa.animate(child, { ...rest, delay: delay + i * stagger });
            const d = typeof rest.duration === 'number' ? { duration: Math.round(rest.duration * (1 + organicJitter(i + 101, v / 2, seed))) } : {};
            sa.animate(child, { ...rest, ...d, delay: organicDelay(i, stagger, delay, v, seed) });
        });
        items = [];
    }, { threshold, rootMargin });
    io.observe(container);
    let mo;
    if (observeChildren && typeof MutationObserver !== 'undefined') {
        mo = new MutationObserver((records) => {
            records.forEach((record) => {
                record.addedNodes.forEach((node) => {
                    if (!(node instanceof Element) || node.parentNode !== container)
                        return;
                    if (!revealed) {
                        prepareElement(node);
                        items.push(node);
                    }
                    else {
                        // The core engine staggers siblings relative to the batch that
                        // enters the viewport together.
                        late.push(node);
                        sa.observe(node, { ...rest, delay, stagger, threshold, rootMargin });
                    }
                });
                record.removedNodes.forEach((node) => {
                    if (!(node instanceof Element))
                        return;
                    items = items.filter((el) => el !== node);
                    const i = late.indexOf(node);
                    if (i >= 0) {
                        late.splice(i, 1);
                        sa.unobserve(node);
                    }
                });
            });
        });
        mo.observe(container, { childList: true });
    }
    return () => {
        io.disconnect();
        mo?.disconnect();
        // Stopped before the container was revealed: never leave the children hidden.
        if (!revealed) {
            revealed = true;
            items.forEach((child) => stopAnimation(child));
            items = [];
        }
        late.forEach((el) => sa.unobserve(el));
        late.length = 0;
    };
}

export { staggerChildren as s };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/stagger-BDiaAyss.js.map