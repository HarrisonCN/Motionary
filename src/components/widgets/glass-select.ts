import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseOptions, type GlassOption } from './glass-kit-33';
import { glassSelect, type GlassSelectHandle } from './lg/select';
import { injectLg, keptElements, oneOf, ownClass, tuck } from './lg/kit';

/** Options from `<option>` children (value, text, `disabled`, `data-icon`, `data-description`), else from an attribute. */
export function readOptions(host: Element, attr: string | null): (GlassOption & { description?: string })[] {
  const kids = keptElements<HTMLOptionElement>(host, 'option');
  if (!kids.length) return parseOptions(attr);
  return kids.slice(0, 64).map((o) => {
    const label = (o.textContent || '').trim() || o.getAttribute('value') || '';
    const value = o.getAttribute('value') ?? label;
    const out: GlassOption & { description?: string } = { value, label };
    if (o.hasAttribute('disabled')) out.disabled = true;
    if (o.dataset.icon) out.icon = o.dataset.icon;
    if (o.dataset.description) out.description = o.dataset.description;
    return out;
  });
}

/**
 * A select whose list is one body of liquid glass with its field: Liquid Glass UI's GlassSelect (MIT,
 * github.com/bilalgursen/liquid-glass). Opening it, the list swells out of the whole field, holds on by a neck that thins
 * and snaps, and closing plays the same motion backwards. Arrows move, typing jumps, Enter picks, Escape closes.
 *
 * Options: `<option value="express">Express</option>` children (`disabled` greys one out), or
 * `options="standard:Standard|express:Express|!pickup:Pickup"`. Attributes: `label`, `placeholder`, `value`, `name`
 * (submits with a form), `width` (CSS length; 16rem), `tempo` (default | quick), `disabled`. Classes on the element go
 * on its root. Event `usa:change` ({ value, label }); `usa:open`, `usa:close`. Property `value`; `open()`, `close()`.
 */
export interface UsaGlassSelectElement extends UsaElement {
  value: string;
  open(): void;
  close(): void;
}

export function defineGlassSelect(tag = 'usa-glass-select'): CustomElementConstructor | undefined {
  // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
  const ctor = defineElement(tag, (Base) => class GlassSelect extends Base {
    static get observedAttributes(): string[] {
      return ['options', 'label', 'placeholder', 'name', 'width', 'tempo', 'disabled'];
    }
    private _v: string | null = null;
    private _s: GlassSelectHandle | null = null;
    get value(): string {
      return this._s?.value() ?? this._v ?? this.str('value', '');
    }
    set value(v: string) {
      this._v = String(v);
      this._s?.set(this._v);
    }
    open(): void {
      this._s?.open();
    }
    close(): void {
      this._s?.close();
    }
    mount(): void {
      injectLg();
      this.onCleanup(tuck(this));
      let opts = readOptions(this, this.getAttribute('options'));
      if (!opts.length) opts = parseOptions('admin:Admin|editor:Editor|viewer:Viewer');
      const start = this.value;
      const s = glassSelect({
        label: this.str('label', 'Role'),
        options: opts.map((o) => ({ value: o.value, label: o.label, disabled: o.disabled })),
        value: opts.some((o) => o.value === start) ? start : null,
        placeholder: this.str('placeholder', 'Pick one'),
        disabled: this.flag('disabled'),
        name: this.getAttribute('name') || undefined,
        tempo: this.getAttribute('tempo') ? oneOf(this.getAttribute('tempo'), ['default', 'quick'] as const, 'default') : undefined,
        className: ownClass(this),
        onValueChange: (v) => {
          this._v = v;
          tick(this, 6);
          this.emit('change', { value: v, label: opts.find((o) => o.value === v)?.label ?? '' });
        },
      });
      const width = this.getAttribute('width');
      if (width) s.el.style.width = width;
      const mo = new MutationObserver(() => (s.trigger.getAttribute('aria-expanded') === 'true' ? this.emit('open') : this.emit('close')));
      mo.observe(s.trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
      this._s = s;
      this.append(s.el);
      this.onCleanup(() => {
        mo.disconnect();
        s.destroy();
        s.el.remove();
        this._s = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
