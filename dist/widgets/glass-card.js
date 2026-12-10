import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { k as css, H as keepChildren, o as oneOf, D as numIn, g as glassify, B as sheen } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassCard(tag = 'usa-glass-card') {
    const ctor = defineElement(tag, (Base) => class GlassCard extends Base {
        static get observedAttributes() {
            return ['material', 'tint', 'blur', 'radius', 'padding', 'strength', 'color'];
        }
        mount() {
            const kids = keepChildren(this);
            const pane = make('div', 'usa-lg usa-lg-glass usa-lg-card');
            pane.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            pane.style.setProperty('--lg-tint', String(numIn(this.getAttribute('tint'), 0, 1, 0.62)));
            pane.style.setProperty('--lg-blur', `${numIn(this.getAttribute('blur'), 0, 40, 3)}px`);
            pane.style.setProperty('--lg-radius', `${numIn(this.getAttribute('radius'), 0, 80, 28)}px`);
            pane.style.setProperty('--lg-pad', `${numIn(this.getAttribute('padding'), 0, 80, 20)}px`);
            const color = this.getAttribute('color');
            if (color)
                pane.style.setProperty('--lg-color', color);
            const body = make('div', 'usa-lg-card-body');
            body.append(...kids);
            pane.append(body);
            this.append(pane);
            const glass = glassify(pane, { strength: numIn(this.getAttribute('strength'), 0, 40, 18), dispersion: 0.1 });
            sheen(pane, (t, type, fn) => this.listen(t, type, fn));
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
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassCard };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-card.js.map