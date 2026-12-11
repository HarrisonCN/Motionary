import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { glassCard } from './lg/card';
import { injectLg, keepChildren, numIn, oneOf, ownClass } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A card made of liquid glass: Liquid Glass UI's GlassCard (MIT, github.com/bilalgursen/liquid-glass). Your content
 * sits on it; its face frosts and tints whatever lies behind the card, so the text stays readable, and its rim pulls the
 * backdrop towards the centre. It stays still under the pointer: a card holds content, it is not a button.
 *
 * Attributes: `material` (clear | tinted; clear), `tint` (clear glass cover 0–1; 0.85 light, 0.62 dark), `blur` (frost
 * in px; 3), `live` (repaint the backdrop every frame, for something that moves behind the card), `color` (tinted
 * glass colour), `radius` (px; 28), `padding` (px). Classes on the element go on the card, as `className` does in the
 * original (`w-64 p-5`, `rounded-3xl` …).
 */
export type UsaGlassCardElement = UsaElement;

export function defineGlassCard(tag = 'usa-glass-card'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassCard extends Base {
    static get observedAttributes(): string[] {
      return ['material', 'tint', 'blur', 'live', 'color', 'radius', 'padding'];
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const kids = keepChildren(this).filter((n) => n.parentNode === this);
      const c = glassCard({
        material: oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear'),
        tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.85) : undefined,
        blur: numIn(this.getAttribute('blur'), 0, 60, 3),
        live: this.flag('live'),
        className: ownClass(this),
      });
      const color = this.getAttribute('color');
      if (color) c.el.style.backgroundColor = color;
      if (this.hasAttribute('radius')) c.el.style.borderRadius = `${numIn(this.getAttribute('radius'), 0, 200, 28)}px`;
      if (this.hasAttribute('padding')) c.el.style.padding = `${numIn(this.getAttribute('padding'), 0, 200, 20)}px`;
      c.el.append(...kids);
      this.append(c.el);
      this.onCleanup(() => {
        c.destroy();
        this.append(...kids);
        c.el.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
