import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { glassBadge } from './lg/badge';
import { injectLg, keepText, numIn, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A small tinted glass drop with its word flowing through it: Liquid Glass UI's GlassBadge (MIT,
 * github.com/bilalgursen/liquid-glass). The text is drawn beneath the glass, so the rim bends each letter as it passes,
 * and what sits behind the badge shows through, softly blurred. Hovering the badge's positioned parent (a card it sits
 * on) speeds the flow up. Reduced motion: still, centred text. Without WebGL2 a CSS marquee runs instead.
 *
 * Attributes: `text` (else the element's text; one short word reads best), `dot-color` (the dot between repeats;
 * the text colour), `speed` (loops per second; 0.4), `tint` (0–1; 0.82), `color` (the badge's colour; #3291FF), `ink`
 * (text colour). Classes on the element go on the badge, as `className` does in the original (`absolute -top-2
 * -right-2`, `w-20`, `bg-emerald-500` …).
 */
export type UsaGlassBadgeElement = UsaElement;

export function defineGlassBadge(tag = 'usa-glass-badge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassBadge extends Base {
    static get observedAttributes(): string[] {
      return ['text', 'dot-color', 'speed', 'tint', 'color', 'ink'];
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const text = this.str('text', keepText(this)) || 'New';
      this.onCleanup(tuck(this));
      const b = glassBadge({
        text,
        dotColor: this.getAttribute('dot-color') || undefined,
        speed: numIn(this.getAttribute('speed'), 0, 10, 0.4),
        tint: numIn(this.getAttribute('tint'), 0, 1, 0.82),
        className: ownClass(this),
      });
      const color = this.getAttribute('color');
      if (color) b.el.style.backgroundColor = color;
      const ink = this.getAttribute('ink');
      if (ink) b.el.style.color = ink;
      this.append(b.el);
      b.start();
      this.onCleanup(() => {
        b.destroy();
        b.el.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
