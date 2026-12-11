'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var lineLoops18 = require('../chunks/line-loops-18-Tf8q8dyy.cjs');
var lineLoop18 = require('../chunks/line-loop-18-Qq588RNb.cjs');

function defineLineLoop(tag = 'usa-line-loop') {
    const ctor = base.defineElement(tag, (Base) => class LineLoop extends Base {
        static get observedAttributes() {
            return ['name', 'label', 'size', 'speed', 'bare', 'paused'];
        }
        get name() {
            return lineLoops18.lineLoopName(this.getAttribute('name'));
        }
        set name(v) {
            this.setAttribute('name', String(v));
        }
        mount() {
            const name = this.name;
            const root = moments.make('div', 'usa-ll');
            root.dataset.name = name;
            const size = Math.max(40, Math.min(400, this.num('size', 112)));
            root.style.setProperty('--ll-size', `${size}px`);
            const period = lineLoops18.loopPeriod(this.num('speed', 1));
            root.style.setProperty('--p', `${period}ms`);
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0, period * 2)}ms`);
            if (this.flag('bare'))
                root.toggleAttribute('data-bare', true);
            if (this.flag('paused'))
                root.toggleAttribute('data-paused', true);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            root.innerHTML = lineLoops18.lineLoopSvg(name);
            const cap = this.hasAttribute('label') ? this.str('label', '') : lineLoops18.lineLoopCaption(name);
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', cap || lineLoops18.lineLoopCaption(name));
            if (cap) {
                const c = moments.make('span', 'usa-ll-cap', cap);
                c.setAttribute('aria-hidden', 'true');
                root.append(c);
            }
            this.append(root);
            this.onCleanup(() => root.remove());
        }
    }, { id: 'line-loop-18', text: lineLoop18.lineCss });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLineLoop = defineLineLoop;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/line-loop.cjs.map