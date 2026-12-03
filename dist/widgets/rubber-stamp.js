import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { w as css, t as stampSpot, q as stampPress, u as stampTilt } from '../chunks/desk-kit-25-DSxl0c8P.js';

function defineRubberStamp(tag = 'usa-rubber-stamp') {
    const ctor = defineElement(tag, (Base) => class RubberStamp extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['text', 'shape', 'max', 'label', 'disabled', 'haptics'];
        }
        get count() {
            return this._api?.count() ?? 0;
        }
        stamp(x, y) {
            this._api?.stamp(x, y);
        }
        clear() {
            this._api?.clear();
        }
        mount() {
            const text = this.str('text', 'Approved').trim() || 'Approved';
            const max = Math.min(40, Math.max(1, Math.round(this.num('max', 12))));
            const disabled = this.flag('disabled');
            const root = make('div', 'usa-desk usa-stamp');
            root.dataset.shape = this.str('shape') === 'round' ? 'round' : 'rect';
            const paper = make('button', 'usa-stamp-paper');
            paper.type = 'button';
            paper.setAttribute('aria-label', this.str('label', 'Stamp the paper'));
            if (disabled)
                paper.disabled = true;
            const marks = make('span', 'usa-stamp-marks');
            marks.setAttribute('aria-hidden', 'true');
            const tool = make('span', 'usa-stamp-tool');
            tool.setAttribute('aria-hidden', 'true');
            paper.append(marks, tool);
            const live = make('span', 'usa-desk-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(paper, live);
            this.append(root);
            let total = 0;
            const size = () => {
                const v = parseFloat(getComputedStyle(root).getPropertyValue('--usa-stamp-size'));
                return Number.isFinite(v) && v > 0 ? v : 96;
            };
            const leave = (x, y) => {
                const m = make('span', 'usa-stamp-mark', text);
                m.style.left = `${x}px`;
                m.style.top = `${y}px`;
                m.style.setProperty('--tilt', `${stampTilt(Math.random())}deg`);
                // a blot or two where the ink didn't take
                m.style.setProperty('--gx', `${Math.round(10 + Math.random() * 80)}%`);
                m.style.setProperty('--gy', `${Math.round(10 + Math.random() * 80)}%`);
                m.style.setProperty('--hx', `${Math.round(10 + Math.random() * 80)}%`);
                m.style.setProperty('--hy', `${Math.round(10 + Math.random() * 80)}%`);
                if (!this.reduced)
                    m.toggleAttribute('data-new', true);
                marks.append(m);
                while (marks.children.length > max)
                    marks.firstElementChild?.remove();
                total++;
                live.textContent = `${text} (${total})`;
                tick(this, [4, 20, 10]);
                this.emit('stamp', { x, y, count: marks.children.length });
            };
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const press = (x, y) => {
                if (disabled)
                    return;
                const w = paper.clientWidth || 320;
                const h = paper.clientHeight || 220;
                const jitter = () => (Math.random() - 0.5) * 40;
                const at = stampSpot(x ?? w / 2 + jitter(), y ?? h / 2 + jitter(), w, h, size());
                if (this.reduced)
                    return leave(at.x, at.y);
                stopLoop();
                tool.style.left = `${at.x}px`;
                tool.style.top = `${at.y}px`;
                tool.toggleAttribute('data-on', true);
                let t0 = 0;
                let inked = false;
                loop = onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const s = stampPress(t - t0);
                    tool.style.transform = `translateY(${s.y}px) scaleY(${s.sy})`;
                    if (s.ink && !inked) {
                        inked = true;
                        leave(at.x, at.y);
                    }
                    if (s.done) {
                        stopLoop();
                        tool.removeAttribute('data-on');
                    }
                }, this);
            };
            this._api = {
                stamp: (x, y) => press(Number.isFinite(x) ? x : undefined, Number.isFinite(y) ? y : undefined),
                clear: () => {
                    marks.replaceChildren();
                    live.textContent = '';
                },
                count: () => marks.children.length,
            };
            // a click stamps where it lands; Enter / Space (a click with no pointer behind it) near the middle
            this.listen(paper, 'click', (e) => {
                if (e.detail === 0)
                    return press();
                const r = paper.getBoundingClientRect();
                press(e.clientX - r.left, e.clientY - r.top);
            });
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineRubberStamp };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/rubber-stamp.js.map