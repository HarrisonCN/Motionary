'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassCard(tag = 'usa-glass-card') {
    const ctor = base.defineElement(tag, (Base) => class GlassCard extends Base {
        static get observedAttributes() {
            return ['material', 'tint', 'blur', 'radius', 'padding', 'strength', 'color'];
        }
        mount() {
            const kids = glass33.keepChildren(this);
            const pane = moments.make('div', 'usa-lg usa-lg-glass usa-lg-card');
            pane.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            pane.style.setProperty('--lg-tint', String(glass33.numIn(this.getAttribute('tint'), 0, 1, 0.62)));
            pane.style.setProperty('--lg-blur', `${glass33.numIn(this.getAttribute('blur'), 0, 40, 3)}px`);
            pane.style.setProperty('--lg-radius', `${glass33.numIn(this.getAttribute('radius'), 0, 80, 28)}px`);
            pane.style.setProperty('--lg-pad', `${glass33.numIn(this.getAttribute('padding'), 0, 80, 20)}px`);
            const color = this.getAttribute('color');
            if (color)
                pane.style.setProperty('--lg-color', color);
            const body = moments.make('div', 'usa-lg-card-body');
            body.append(...kids);
            pane.append(body);
            this.append(pane);
            const glass = glass33.glassify(pane, { strength: glass33.numIn(this.getAttribute('strength'), 0, 40, 18), dispersion: 0.1 });
            glass33.sheen(pane, (t, type, fn) => this.listen(t, type, fn));
            const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => glass.refresh()) : null;
            ro?.observe(pane);
            this.onCleanup(() => {
                ro?.disconnect();
                glass.dispose();
                // give the children back before the pane goes, so a later mount finds them
                this.append(...kids);
                pane.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassCard = defineGlassCard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-card.cjs.map