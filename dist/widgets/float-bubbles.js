import { f as defineElement, C as srText, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { p as parseLines, c as bubbleDrift, d as dropFall } from '../chunks/toy-kit-24-BkEyDllu.js';
import { c as css } from '../chunks/toy-kit-24-jouMdglp.js';

const ITEMS = '🍓|🧁|⭐|🎈|🍙';
function defineFloatBubbles(tag = 'usa-float-bubbles') {
    const ctor = defineElement(tag, (Base) => class FloatBubbles extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['items', 'reform', 'label', 'pop-label', 'haptics'];
        }
        get popped() {
            return this._api?.popped() ?? 0;
        }
        pop(index) {
            this._api?.pop(index);
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const items = parseLines(this.str('items', ITEMS));
            const reform = Math.max(0, this.num('reform', 2400));
            const popLabel = this.str('pop-label', 'Pop {item}');
            const root = make('div', 'usa-toy usa-bubbles');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Bubbles'));
            const live = srText('');
            live.setAttribute('role', 'status');
            live.setAttribute('aria-live', 'polite');
            // a popped bubble keeps its button (and focus); tapping it again does nothing until it has formed again
            const bubbles = items.map((text, i) => {
                const btn = make('button', 'usa-bubble');
                btn.type = 'button';
                btn.setAttribute('aria-label', popLabel.replace('{item}', text));
                const skin = make('span', 'usa-bubble-skin');
                const item = make('span', 'usa-bubble-item', text);
                item.setAttribute('aria-hidden', 'true');
                const ring = make('span', 'usa-bubble-ring');
                btn.append(skin, item, ring);
                btn.addEventListener('click', () => this._api?.pop(i));
                return { btn, skin, item, ring, popAt: 0, burst: 0, fall: 0, home: { x: 0, y: 0 } };
            });
            root.append(...bubbles.map((b) => b.btn), live);
            this.append(root);
            // spread the bubbles across the box, alternating high and low
            const layout = () => {
                const W = root.clientWidth || 320;
                const H = root.clientHeight || 200;
                const S = bubbles[0]?.btn.offsetWidth || 72;
                const n = bubbles.length;
                bubbles.forEach((b, i) => {
                    const x = n > 1 ? (W - S) * (0.06 + (0.88 * i) / (n - 1)) : (W - S) / 2;
                    const y = (H - S) * (i % 2 ? 0.58 : 0.22);
                    b.home = { x: Math.round(x), y: Math.round(y) };
                    b.fall = Math.max(0, H - S - y + S * 0.12);
                });
            };
            layout();
            const place = (b, i, now) => {
                const d = this.reduced ? { x: 0, y: 0, sx: 1, sy: 1 } : bubbleDrift(now, i);
                b.btn.style.transform = `translate(${b.home.x + d.x}px, ${b.home.y + d.y}px)`;
                if (!b.popAt)
                    b.skin.style.transform = `scale(${d.sx}, ${d.sy})`;
            };
            let start = 0;
            let lastNow = 0;
            const timers = new Set();
            const reformAfter = (b, i) => {
                if (!reform)
                    return;
                const id = window.setTimeout(() => {
                    timers.delete(id);
                    refill(b, i);
                }, reform);
                timers.add(id);
            };
            const refill = (b, i) => {
                b.popAt = 0;
                b.burst = 0;
                b.btn.removeAttribute('data-popped');
                b.skin.style.removeProperty('--skin');
                b.item.style.removeProperty('--fall');
                b.item.style.removeProperty('--tilt');
                b.ring.style.removeProperty('--ring');
                place(b, i, lastNow);
            };
            const frame = (now) => {
                if (!start)
                    start = now;
                lastNow = now - start;
                bubbles.forEach((b, i) => {
                    if (!b.popAt)
                        return place(b, i, lastNow);
                    const t = now - b.popAt;
                    // skin bursts in the first 120 ms, the ring spreads and fades, the content drops
                    const skin = Math.max(0, 1 - t / 120);
                    b.skin.style.setProperty('--skin', String(Math.round(skin * 1000) / 1000));
                    b.ring.style.setProperty('--ring', String(Math.round(Math.max(0, 1 - t / 380) * 1000) / 1000));
                    const f = dropFall(t, b.fall);
                    b.item.style.setProperty('--fall', `${f.y}px`);
                    b.item.style.setProperty('--tilt', `${Math.round(Math.min(1, t / 500) * (i % 2 ? 16 : -14))}deg`);
                });
            };
            const stop = this.reduced ? undefined : onFrame(frame, this);
            if (this.reduced)
                bubbles.forEach((b, i) => place(b, i, 0));
            const pop = (i) => {
                const b = bubbles[i];
                if (!b || b.popAt)
                    return;
                b.btn.setAttribute('data-popped', '');
                if (this.reduced) {
                    b.popAt = -1;
                    b.skin.style.setProperty('--skin', '0');
                    b.item.style.setProperty('--fall', `${b.fall}px`);
                }
                else
                    b.popAt = performance.now();
                live.textContent = `${items[i]} popped`;
                tick(this, [6, 30, 6]);
                this.emit('pop', { index: i, item: items[i] });
                reformAfter(b, i);
            };
            this._api = {
                pop: (i) => pop(Math.floor(Number(i))),
                reset: () => {
                    timers.forEach((id) => clearTimeout(id));
                    timers.clear();
                    bubbles.forEach((b, i) => refill(b, i));
                },
                popped: () => bubbles.filter((b) => b.popAt).length,
            };
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    layout();
                    if (this.reduced)
                        bubbles.forEach((b, i) => !b.popAt && place(b, i, 0));
                });
                ro.observe(root);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                stop?.();
                timers.forEach((id) => clearTimeout(id));
                timers.clear();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'toy-kit-24', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFloatBubbles };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/float-bubbles.js.map