import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassCheckbox, type CheckboxHandle } from './lg/checkbox';
import { injectLg, keepText, numIn, oneOf, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A glass checkbox: Liquid Glass UI's Checkbox (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A glass cap sits over a recessed box; ticked, the box fills with colour and the check draws itself in beneath the
 * glass, which bends it. The cap swells while pressed. `shape="circle"` makes a round one.
 *
 * Attributes: `checked`, `label` (else the text; `Remember this device`), `description`, `shape` (rounded | circle),
 * `size` (sm 18 · md 22 · lg 28 px), `color` (hex, rgb() or a name; the kit's blue), `theme` (light | dark), `name`
 * (submits while checked), `swell` (1.18), `disabled`. Event `usa:change` ({ checked }). Property `checked`.
 */
export interface UsaGlassCheckboxElement extends UsaElement {
  checked: boolean;
}

export function defineGlassCheckbox(tag = 'usa-glass-checkbox'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassCheckbox extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'description', 'shape', 'size', 'color', 'theme', 'name', 'swell', 'disabled'];
    }
    private _on: boolean | null = null;
    private _c: CheckboxHandle | null = null;
    get checked(): boolean {
      return this._on ?? this.hasAttribute('checked');
    }
    set checked(v: boolean) {
      this._on = !!v;
      this._c?.set(!!v);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const label = this.str('label', keepText(this)) || 'Remember this device';
      this.onCleanup(tuck(this));
      const theme = this.getAttribute('theme');
      const c = glassCheckbox({
        checked: this.checked,
        label,
        description: this.getAttribute('description') || undefined,
        theme: theme === 'light' || theme === 'dark' ? theme : undefined,
        color: this.getAttribute('color') || undefined,
        shape: this.getAttribute('shape') === 'circle' ? 'circle' : 'rounded',
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md'),
        disabled: this.flag('disabled'),
        name: this.getAttribute('name') || undefined,
        swell: numIn(this.getAttribute('swell'), 1, 1.6, 1.18),
        onChange: (checked) => {
          this._on = checked;
          tick(this, 6);
          this.emit('change', { checked });
        },
      });
      this._c = c;
      this.append(c.el);
      this.onCleanup(() => {
        c.destroy();
        c.el.remove();
        this._c = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
