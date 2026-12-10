import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { oneOf } from './glass-kit-33';
import { checkMark, glassify, keepText, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass checkbox. The box is a glass cap; when ticked it swells (1.18×) and fills with colour while the check draws
 * itself in, then settles. `shape="circle"` makes a round one (for lists of choices). `indeterminate` shows a bar.
 *
 * Attributes: `checked`, `indeterminate`, `label` (else the text), `description`, `shape` (rounded | circle), `size`
 * (sm 18 · md 22 · lg 28 px), `color` (#2456e8), `name` / `value`, `disabled`, `haptics`. Event `usa:change`
 * ({ checked }). Property `checked`.
 */
export interface UsaGlassCheckboxElement extends UsaElement {
  checked: boolean;
}

export function defineGlassCheckbox(tag = 'usa-glass-checkbox'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassCheckbox extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'description', 'shape', 'size', 'color', 'name', 'value', 'disabled', 'indeterminate'];
    }
    private _on: boolean | null = null;
    private _flip: ((v: boolean, emit: boolean) => void) | null = null;
    get checked(): boolean {
      return this._on ?? this.hasAttribute('checked');
    }
    set checked(v: boolean) {
      if (this._flip) this._flip(!!v, false);
      else this._on = !!v;
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const label = this.str('label', keepText(this));
      const desc = this.str('description', '');
      const disabled = this.flag('disabled');
      const root = make('label', 'usa-lg usa-lg-check-row');
      root.dataset.shape = oneOf(this.getAttribute('shape'), ['rounded', 'circle'] as const, 'rounded');
      root.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
      if (disabled) root.dataset.disabled = '';
      const box = make('button', 'usa-lg-glass usa-lg-check-box') as HTMLButtonElement;
      box.type = 'button';
      box.setAttribute('role', 'checkbox');
      if (label) box.setAttribute('aria-label', label);
      box.disabled = disabled;
      box.append(make('span', 'usa-lg-check-fill'), checkMark(16), make('span', 'usa-lg-check-bar'));
      const text = make('span', 'usa-lg-switch-text');
      if (label) text.append(make('span', 'usa-lg-switch-label', label));
      if (desc) text.append(make('span', 'usa-lg-switch-desc', desc));
      root.append(box, text);
      let input: HTMLInputElement | null = null;
      if (this.getAttribute('name')) {
        input = make('input') as HTMLInputElement;
        input.type = 'checkbox';
        input.hidden = true;
        input.name = this.getAttribute('name')!;
        input.value = this.str('value', 'on');
        root.append(input);
      }
      this.append(root);
      const glass = glassify(box, { strength: 8, dispersion: 0.1 });
      let on = this.checked;
      let mixed = this.flag('indeterminate') && !on;
      const sp = hostSprings(box, { k: 1 }, (v) => root.style.setProperty('--k', v.k.toFixed(4)));
      const paint = () => {
        box.setAttribute('aria-checked', mixed ? 'mixed' : String(on));
        root.toggleAttribute('data-on', on);
        root.toggleAttribute('data-mixed', mixed);
        if (input) input.checked = on;
      };
      paint();
      const flip = (v: boolean, emit: boolean) => {
        if (v === on && !mixed) return;
        on = v;
        mixed = false;
        this._on = v;
        paint();
        if (on && !this.reduced) {
          sp.jump({ k: 1 });
          sp.set({ k: 1.18 }, { spring: 'pop' });
          window.setTimeout(() => sp.set({ k: 1 }, { spring: 'settle' }), 140);
        }
        if (emit) {
          tick(this, 6);
          this.emit('change', { checked: on });
        }
      };
      this._flip = flip;
      this.listen(box, 'pointerdown', () => !disabled && sp.set({ k: 0.92 }, { spring: 'press' }));
      this.listen(box, 'pointerup', () => sp.set({ k: 1 }, { spring: 'release' }));
      this.listen(box, 'pointerleave', () => sp.set({ k: 1 }, { spring: 'release' }));
      this.listen(root, 'click', (e: MouseEvent) => {
        e.preventDefault();
        if (!disabled) flip(!on, true);
      });
      this.onCleanup(() => {
        sp.stop();
        glass.dispose();
        root.remove();
        this._flip = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
