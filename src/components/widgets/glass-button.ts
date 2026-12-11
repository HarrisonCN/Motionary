import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassButton, type GlassButtonHandle } from './lg/button';
import { iconOf, injectLg, keepText, numIn, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A liquid glass button: Liquid Glass UI's GlassButton (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL2
 * engine. It swells under the pointer and grows when pressed; hold it and drag away and it comes after the pointer a
 * little way, stretched like gel, then swings back. Clear glass bends the page behind it; tinted glass takes its colour
 * from the button's own background (`color`, or a class of yours). A label or an icon that changes comes in out of a
 * blur, letter by letter for plain text. Without WebGL2 it keeps a frosted CSS look.
 *
 * Attributes: `label` (else the element's text), `material` (clear | tinted), `size` (sm 32 · md 40 · lg 48 · xl 64 px),
 * `icon` (a name: play, arrow, arrow-left, plus, check, search, more … or a child `<svg slot="icon">`), `icon-position`
 * (start | end; end), `tint` (clear glass cover, 0–1; 0.6), `color` (tinted glass colour, any CSS colour), `ink` (text
 * colour), `pull` (`false` keeps it in place), `tempo` (default | quick), `href` (a link), `type`, `disabled`.
 * Classes on the element go on the glass host, as `className` does in the original.
 * Events: `usa:press` ({ label }). Property `action` (a function; a returned Promise keeps it pending). Methods:
 * `press()`, `setLabel(text)`.
 */
export interface UsaGlassButtonElement extends UsaElement {
  action: (() => unknown) | null;
  readonly busy: boolean;
  press(): void;
  setLabel(text: string): void;
}

export function defineGlassButton(tag = 'usa-glass-button'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassButton extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'material', 'size', 'icon', 'icon-position', 'tint', 'color', 'ink', 'pull', 'tempo', 'type', 'disabled', 'href'];
    }
    action: (() => unknown) | null = null;
    private _b: GlassButtonHandle | null = null;
    get busy(): boolean {
      return !!this._b?.pending;
    }
    press(): void {
      this._b?.el.click();
    }
    setLabel(text: string): void {
      this._b?.setLabel(String(text));
    }
    changed(name: string): void {
      if (name === 'label' && this._b) return this._b.setLabel(this.str('label', keepText(this)));
      super.changed(name);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const icon = iconOf(this);
      const text = this.str('label', keepText(this));
      this.onCleanup(tuck(this));
      const label = this.getAttribute('aria-label');
      const b = glassButton({
        label: text || null,
        material: oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear'),
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md'),
        icon,
        iconPosition: oneOf(this.getAttribute('icon-position'), ['start', 'end'] as const, 'end'),
        tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
        pull: this.getAttribute('pull') !== 'false',
        tempo: this.getAttribute('tempo') === 'quick' ? 'quick' : undefined,
        className: ownClass(this) + (icon && !text ? ' usa-lg-square' : ''),
        href: this.getAttribute('href') || undefined,
        type: oneOf(this.getAttribute('type'), ['button', 'submit', 'reset'] as const, 'button'),
        disabled: this.flag('disabled'),
        attrs: label ? { 'aria-label': label } : !text ? { 'aria-label': this.getAttribute('icon') || 'Button' } : {},
        onPress: () => {
          tick(this, 6);
          this.emit('press', { label: text });
          return this.action?.();
        },
      });
      const color = this.getAttribute('color');
      if (color) b.el.style.backgroundColor = color;
      const ink = this.getAttribute('ink');
      if (ink) b.el.style.color = ink;
      this._b = b;
      this.append(b.el);
      this.onCleanup(() => {
        b.destroy();
        b.el.remove();
        this._b = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
