import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { h as peekEdge, i as peekTransform, b as blinkGap, f as lidAt } from '../chunks/toy-kit-24-BkEyDllu.js';
import { t as toyFace } from '../chunks/toy-face-C5stg9jO.js';
import { c as css } from '../chunks/toy-kit-24-jouMdglp.js';

function definePeekBuddy(tag = 'usa-peek-buddy') {
    const ctor = defineElement(tag, (Base) => class PeekBuddy extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._out = false;
            this._api = null;
        }
        static get observedAttributes() {
            return ['edge', 'at', 'trigger', 'show', 'feel', 'haptics'];
        }
        get out() {
            return this._out;
        }
        show() {
            this._api?.set(true);
        }
        hide() {
            this._api?.set(false);
        }
        mount() {
            if (!this._source) {
                this._source = [...this.childNodes];
                this._source.forEach((n) => n.parentNode === this && this.removeChild(n));
            }
            const edge = peekEdge(this.str('edge', 'top'));
            const at = Math.min(1, Math.max(0, this.num('at', 0.5)));
            const reveal = Math.min(1, Math.max(0, this.num('show', 0.6)));
            const trigger = this.str('trigger', 'hover');
            const root = make('div', 'usa-toy usa-peek');
            root.dataset.edge = edge;
            root.style.setProperty('--at', String(at));
            const slot = make('span', 'usa-peek-slot');
            slot.setAttribute('aria-hidden', 'true');
            const face = toyFace();
            slot.append(face.el);
            const card = make('div', 'usa-peek-card');
            card.append(...this._source.map((n) => n.cloneNode(true)));
            root.append(slot, card);
            this.append(root);
            const size = () => slot.offsetWidth || 56;
            const group = hostSprings(this, { o: 0 }, (v) => {
                face.el.style.transform = peekTransform(edge, v.o, size(), reveal);
            });
            face.el.style.transform = peekTransform(edge, 0, size(), reveal);
            const set = (out) => {
                if (out === this._out)
                    return;
                this._out = out;
                root.toggleAttribute('data-out', out);
                if (this.reduced)
                    group.jump({ o: out ? 1 : 0 });
                else
                    group.set({ o: out ? 1 : 0 }, { spring: out ? 'bouncy' : 'snappy' });
                if (!out)
                    face.look(0, 0);
                if (out)
                    tick(this, 6);
                this.emit('peek', { out });
            };
            this._api = { set };
            if (trigger === 'always')
                set(true);
            else if (trigger === 'view')
                this.inView((v) => v && set(true), { threshold: 0.4 });
            else {
                this.listen(root, 'pointerenter', () => set(true));
                this.listen(root, 'pointerleave', () => set(false));
                this.listen(root, 'focusin', () => set(true));
                this.listen(root, 'focusout', (e) => {
                    if (!root.contains(e.relatedTarget))
                        set(false);
                });
            }
            // eyes on the pointer while it is out
            this.listen(root, 'pointermove', (e) => {
                if (!this._out)
                    return;
                const r = slot.getBoundingClientRect();
                let dx = e.clientX - (r.left + r.width / 2);
                let dy = e.clientY - (r.top + r.height / 2);
                // the buddy is turned to face out of its edge, so turn the pointer with it
                if (edge === 'bottom')
                    [dx, dy] = [-dx, -dy];
                else if (edge === 'left')
                    [dx, dy] = [-dy, dx];
                else if (edge === 'right')
                    [dx, dy] = [dy, -dx];
                face.look(dx, dy);
            });
            // a blink now and then
            let timer = 0;
            let blinking;
            const blink = () => {
                timer = 0;
                if (this.reduced || !this.isConnected)
                    return;
                blinking?.();
                let t0 = 0;
                blinking = onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    face.lid(lidAt(t - t0));
                    if (t - t0 >= 160) {
                        face.lid(0);
                        blinking?.();
                        blinking = undefined;
                        timer = window.setTimeout(blink, blinkGap(Math.random()));
                    }
                }, this);
            };
            if (!this.reduced)
                timer = window.setTimeout(blink, blinkGap(Math.random()));
            this.onCleanup(() => {
                if (timer)
                    clearTimeout(timer);
                blinking?.();
                group.stop();
                root.remove();
                this._api = null;
                this._out = false;
            });
        }
    }, { id: 'toy-kit-24', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePeekBuddy };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/peek-buddy.js.map