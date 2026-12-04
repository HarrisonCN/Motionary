import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { c as createSpring } from '../chunks/spring-COip3Tcg.js';
import { Z as css, C as parseCorners, R as squirclePath, x as nestedRadius, b as adaptiveRadius } from '../chunks/shape-kit-28-DSp0RAFN.js';

/** The squircle elements on the page share this attribute name to find each other for `nested`. */
const MARK = 'data-usa-squircle';
function defineSquircle(tag = 'usa-squircle') {
    const ctor = defineElement(tag, (Base) => class Squircle extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['radius', 'smoothing', 'ratio', 'min', 'max', 'nested', 'border', 'hover-radius', 'press-radius', 'press', 'label'];
        }
        get radius() {
            return this._api?.r() ?? 0;
        }
        get path() {
            return this._api?.path() ?? '';
        }
        morph(radius, smoothing) {
            this._api?.morph(radius, smoothing);
        }
        mount() {
            const fixed = parseCorners(this.str('radius'));
            const smoothing0 = Math.min(1, Math.max(0, this.num('smoothing', 0.6)));
            const ratio = this.num('ratio', 0.16);
            const lo = this.num('min', 4);
            const hi = this.num('max', 44);
            const borderW = Math.max(0, Math.min(8, this.num('border', 1)));
            const nested = this.flag('nested');
            const hoverR = this.getAttribute('hover-radius');
            const pressR = this.getAttribute('press-radius');
            const doPress = this.flag('press');
            this.setAttribute(MARK, '');
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('class', 'usa-sq-shape');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('focusable', 'false');
            const fill = document.createElementNS(svgNS, 'path');
            fill.setAttribute('class', 'usa-sq-fill');
            const edge = document.createElementNS(svgNS, 'path');
            edge.setAttribute('class', 'usa-sq-edge');
            svg.append(fill, edge);
            const content = make('div', 'usa-sq-content');
            content.append(...this.childNodes);
            const root = make('div', 'usa-sq');
            root.append(svg, content);
            this.append(root);
            const name = this.str('label');
            if (name) {
                root.tabIndex = 0;
                root.setAttribute('role', 'group');
                root.setAttribute('aria-label', name);
            }
            let w = 0;
            let h = 0;
            let base = [0, 0, 0, 0];
            let smoothing = smoothing0;
            let d = '';
            // the drawn radius is base × k: one spring scales all four corners together, so per-corner shapes keep their proportions
            let k = 1;
            let scale = 1;
            const draw = () => {
                if (!w || !h)
                    return;
                const rs = base.map((r) => r * k);
                d = squirclePath(w, h, rs, smoothing);
                fill.setAttribute('d', d);
                // the hairline sits inside the outline, so it is never clipped by the content path
                const inset = borderW / 2;
                edge.setAttribute('d', borderW ? squirclePath(w - borderW, h - borderW, rs.map((r) => nestedRadius(r, inset)), smoothing, inset, inset) : '');
                edge.style.strokeWidth = String(borderW);
                content.style.clipPath = `path('${d}')`;
                root.style.setProperty('--usa-sq-scale', scale.toFixed(4));
                this.dataset.radius = (rs[0] ?? 0).toFixed(1);
            };
            const announce = () => this.emit('shape', { radius: +(base[0] * k).toFixed(2), smoothing: +smoothing.toFixed(3), width: Math.round(w), height: Math.round(h) });
            const outer = () => {
                if (!nested)
                    return null;
                const p = this.parentElement?.closest(`[${MARK}]`);
                return p instanceof HTMLElement && p !== this ? p : null;
            };
            const resolveBase = () => {
                const parent = outer();
                if (parent) {
                    // nested: the outer corner minus how far this box sits inside it (the smaller of the two offsets)
                    const pr = Number(parent.radius) || 0;
                    const a = parent.getBoundingClientRect();
                    const b = this.getBoundingClientRect();
                    const gap = Math.max(0, Math.min(b.left - a.left, b.top - a.top, a.right - b.right, a.bottom - b.bottom));
                    const r = nestedRadius(pr, gap, Math.min(lo, 4));
                    base = [r, r, r, r];
                }
                else if (fixed)
                    base = fixed.slice();
                else {
                    const r = adaptiveRadius(w, h, ratio, lo, hi);
                    base = [r, r, r, r];
                }
            };
            const target = (r) => {
                const n = parseFloat(String(r ?? ''));
                return Number.isFinite(n) && n >= 0 && base[0] > 0 ? n / base[0] : 1;
            };
            const spring = createSpring({ value: 1, spring: { stiffness: 380, damping: 30 }, onUpdate: (v) => ((k = v), draw()), onRest: announce });
            const press = createSpring({ value: 1, spring: { stiffness: 520, damping: 26 }, onUpdate: (v) => ((scale = v), draw()) });
            let hover = false;
            let held = false;
            const settle = () => spring.set(held && pressR ? target(pressR) : hover && hoverR ? target(hoverR) : 1);
            if (hoverR || pressR || doPress) {
                this.listen(root, 'pointerenter', (e) => {
                    if (e.pointerType === 'mouse')
                        (hover = true), settle();
                });
                this.listen(root, 'pointerleave', () => {
                    hover = false;
                    held = false;
                    settle();
                    press.set(1);
                });
                this.listen(root, 'pointerdown', () => {
                    held = true;
                    settle();
                    if (doPress)
                        press.set(0.975);
                });
                const up = () => {
                    if (!held)
                        return;
                    held = false;
                    settle();
                    press.set(1);
                };
                this.listen(root, 'pointerup', up);
                this.listen(root, 'pointercancel', up);
                this.listen(root, 'focusin', (e) => {
                    if (e.target?.matches?.(':focus-visible'))
                        (hover = true), settle();
                });
                this.listen(root, 'focusout', () => ((hover = false), settle()));
                this.listen(window, 'blur', up);
            }
            const measure = () => {
                const r = root.getBoundingClientRect();
                const nw = r.width / (scale || 1);
                const nh = r.height / (scale || 1);
                if (Math.abs(nw - w) < 0.5 && Math.abs(nh - h) < 0.5 && base[0])
                    return;
                w = nw;
                h = nh;
                svg.setAttribute('viewBox', `0 0 ${w.toFixed(2)} ${h.toFixed(2)}`);
                resolveBase();
                draw();
                announce();
            };
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(measure);
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            // a nested squircle follows its outer one when that one changes shape
            const parent = outer();
            if (parent)
                this.listen(parent, 'usa:shape', (e) => e.target === parent && ((w = 0), measure()));
            // the API goes up before the first measure, so a nested squircle that hears this one's first usa:shape can read its radius
            this._api = {
                r: () => +(base[0] * k).toFixed(3),
                path: () => d,
                morph: (r, s) => {
                    if (s !== undefined && Number.isFinite(Number(s)))
                        smoothing = Math.min(1, Math.max(0, Number(s)));
                    if (r === undefined || !Number.isFinite(Number(r))) {
                        draw();
                        spring.set(1);
                        return;
                    }
                    spring.set(target(String(r)));
                },
            };
            measure();
            this.onCleanup(() => {
                spring.stop();
                press.stop();
                this.removeAttribute(MARK);
                delete this.dataset.radius;
                this.append(...content.childNodes);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'shape-kit-28', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSquircle };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/squircle.js.map