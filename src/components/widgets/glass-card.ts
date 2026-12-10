import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { numIn, oneOf } from './glass-kit-33';
import { glassify, keepChildren, sheen } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass card: whatever you put inside sits on a pane of glass that bends what is behind it, with a light that
 * follows the pointer across the rim. `material` is `clear` (refracts; the default), `frosted` (more blur) or `tinted`
 * (a coloured pane, `color`). `tint` is how much white the pane holds (0–1; 0.62), `blur` the frost in px (3), `radius`
 * the corner (28), `padding` the inset (20), `strength` how far the rim bends (0–40; 18).
 */
export type UsaGlassCardElement = UsaElement;

export function defineGlassCard(tag = 'usa-glass-card'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassCard extends Base {
    static get observedAttributes(): string[] {
      return ['material', 'tint', 'blur', 'radius', 'padding', 'strength', 'color'];
    }
    mount(): void {
      const kids = keepChildren(this);
      const pane = make('div', 'usa-lg usa-lg-glass usa-lg-card');
      pane.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
      pane.style.setProperty('--lg-tint', String(numIn(this.getAttribute('tint'), 0, 1, 0.62)));
      pane.style.setProperty('--lg-blur', `${numIn(this.getAttribute('blur'), 0, 40, 3)}px`);
      pane.style.setProperty('--lg-radius', `${numIn(this.getAttribute('radius'), 0, 80, 28)}px`);
      pane.style.setProperty('--lg-pad', `${numIn(this.getAttribute('padding'), 0, 80, 20)}px`);
      const color = this.getAttribute('color');
      if (color) pane.style.setProperty('--lg-color', color);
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
