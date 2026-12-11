import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseOptions, type GlassOption } from './glass-kit-33';
import { glassTabs, type GlassTabsHandle } from './lg/tabs';
import { glassIcon, injectLg, keptElements, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A segmented control whose selection slides as a liquid glass lens: Liquid Glass UI's GlassTabs (MIT,
 * github.com/bilalgursen/liquid-glass). When the selection changes the lens leaves the old pill, swells into clear glass
 * that bends and magnifies the options it passes, then settles into the flat pill again. Press and hold opens the glass
 * where the press lands; drag it and let go to select. It is a radio group: one tab stop, arrows move the selection.
 *
 * Attributes: `options` (`value:Label|…`; or `<option value="…" data-icon="…">Label</option>` children), `icons`
 * (icon names, `|`-separated, in option order), `value`, `size` (sm | md | lg), `orientation` (horizontal | vertical),
 * `label` (the group's accessible name), `name` (submits with a form), `highlight` (classes of the selected pill, its
 * colour is the lens colour; `bg-white dark:bg-neutral-700`), `disabled`. Classes on the element go on the group.
 * Events: `usa:change` ({ value, index }). Property `value`.
 */
export interface UsaGlassTabsElement extends UsaElement {
  value: string;
}

export function defineGlassTabs(tag = 'usa-glass-tabs'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassTabs extends Base {
    static get observedAttributes(): string[] {
      return ['options', 'icons', 'value', 'size', 'orientation', 'label', 'name', 'highlight', 'disabled'];
    }
    private _value = '';
    private _seen?: string | null;
    private _t: GlassTabsHandle | null = null;
    get value(): string {
      return this._value;
    }
    set value(v: string) {
      this._value = String(v);
      this._t?.select(this._value);
    }
    changed(name: string): void {
      if (name === 'value' && this._t) {
        const v = this.getAttribute('value');
        if (v === this._seen) return;
        this._seen = v;
        this._value = v || '';
        return this._t.select(this._value);
      }
      super.changed(name);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      this.onCleanup(tuck(this));
      let opts: GlassOption[] = parseOptions(this.getAttribute('options'));
      if (!opts.length)
        opts = keptElements<HTMLOptionElement>(this, 'option').map((o) => ({ value: o.value || o.textContent!.trim(), label: o.textContent!.trim(), disabled: o.disabled, icon: o.getAttribute('data-icon') || undefined }));
      if (!opts.length) opts = parseOptions('day:Day|week:Week|month:Month');
      const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
      opts.forEach((o, i) => (o.icon = o.icon || icons[i] || undefined));
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        if (attr != null) this._value = attr;
      }
      if (!opts.some((o) => o.value === this._value)) this._value = (opts.find((o) => !o.disabled) || opts[0]).value;
      const t = glassTabs({
        options: opts.map((o) => {
          const icon = glassIcon(o.icon);
          const label = o.label && o.label.trim() ? o.label : null;
          return { value: o.value, label, icon, disabled: o.disabled, ariaLabel: icon && !label ? o.value : undefined };
        }),
        value: this._value,
        ariaLabel: this.str('label', 'Options'),
        orientation: this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal',
        name: this.getAttribute('name') || undefined,
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md'),
        highlightClassName: this.getAttribute('highlight') || undefined,
        className: ownClass(this),
        disabled: this.flag('disabled'),
        onValueChange: (v) => {
          this._value = v;
          tick(this, 6);
          this.emit('change', { value: v, index: opts.findIndex((o) => o.value === v) });
        },
      });
      this._t = t;
      this.append(t.el);
      this.onCleanup(() => {
        t.destroy();
        t.el.remove();
        this._t = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
