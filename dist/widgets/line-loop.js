import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { l as lineLoopName, f as loopPeriod, e as loopDelay, d as lineLoopSvg, b as lineLoopCaption } from '../chunks/line-loops-18-COCM0JU6.js';
import { l as lineCss } from '../chunks/line-loop-18-RWAcLyA1.js';

function defineLineLoop(tag = 'usa-line-loop') {
    const ctor = defineElement(tag, (Base) => class LineLoop extends Base {
        static get observedAttributes() {
            return ['name', 'label', 'size', 'speed', 'bare', 'paused'];
        }
        get name() {
            return lineLoopName(this.getAttribute('name'));
        }
        set name(v) {
            this.setAttribute('name', String(v));
        }
        mount() {
            const name = this.name;
            const root = make('div', 'usa-ll');
            root.dataset.name = name;
            const size = Math.max(40, Math.min(400, this.num('size', 112)));
            root.style.setProperty('--ll-size', `${size}px`);
            const period = loopPeriod(this.num('speed', 1));
            root.style.setProperty('--p', `${period}ms`);
            root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0, period * 2)}ms`);
            if (this.flag('bare'))
                root.toggleAttribute('data-bare', true);
            if (this.flag('paused'))
                root.toggleAttribute('data-paused', true);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            root.innerHTML = lineLoopSvg(name);
            const cap = this.hasAttribute('label') ? this.str('label', '') : lineLoopCaption(name);
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', cap || lineLoopCaption(name));
            if (cap) {
                const c = make('span', 'usa-ll-cap', cap);
                c.setAttribute('aria-hidden', 'true');
                root.append(c);
            }
            this.append(root);
            this.onCleanup(() => root.remove());
        }
    }, { id: 'line-loop-18', text: lineCss });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineLineLoop };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/line-loop.js.map