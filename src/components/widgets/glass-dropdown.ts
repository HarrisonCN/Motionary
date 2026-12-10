import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { fillMenu } from './glass-menu';
import { glassMenu, type GlassMenuHandle } from './lg/menu';
import { glassIcon, injectLg, keptElements, oneOf, ownClass, tuck } from './lg/kit';

/**
 * A glass dropdown menu: Liquid Glass UI's GlassDropdownMenu (MIT, github.com/bilalgursen/liquid-glass). Without `over`
 * the list swells out of the whole button, a neck stretches between them and snaps, and the actions arrive one by one;
 * with `over` the button itself unfolds into the list, over its centre (`over="center"`) or from its edge (`"edge"`),
 * and its label comes back letter by letter when it folds up again. Rows are the same plain markup as the glass menu
 * (see `fillMenu`).
 *
 * Attributes: `label` (Options), `icon` (before the label), `chevron` (a chevron after it), `over` (center | edge),
 * `from` (top | bottom: the way the unfolding list comes in), `align` (start | center | end; center), `offset`,
 * `tempo` (default | quick). Classes on the element go on the button. Event `usa:select` ({ value, label, checked?,
 * group? }); `usa:open`, `usa:close`. Method `close()`.
 */
export interface UsaGlassDropdownElement extends UsaElement {
  close(): void;
}

export function defineGlassDropdown(tag = 'usa-glass-dropdown'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassDropdown extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'chevron', 'over', 'from', 'align', 'offset', 'tempo'];
    }
    private _m: GlassMenuHandle | null = null;
    close(): void {
      this._m?.close();
    }
    mount(): void {
      injectLg();
      this.onCleanup(tuck(this));
      const label = this.str('label', 'Options');
      const icon = glassIcon(this.getAttribute('icon'));
      const chevron = this.hasAttribute('chevron') ? glassIcon('chevron-down') : null;
      chevron?.setAttribute('class', 'mo:opacity-60');
      const overAttr = this.getAttribute('over');
      const offset = this.getAttribute('offset');
      const tempo = this.getAttribute('tempo');
      const m = glassMenu({
        kind: 'dropdown',
        label: [...(icon ? [icon] : []), label, ...(chevron ? [chevron] : [])],
        triggerClass: ownClass(this),
        nodes: fillMenu(keptElements(this)),
        over: overAttr === null ? undefined : oneOf(overAttr, ['center', 'edge'] as const, 'center'),
        from: oneOf(this.getAttribute('from'), ['top', 'bottom'] as const, 'top'),
        align: oneOf(this.getAttribute('align'), ['start', 'center', 'end'] as const, 'center'),
        sideOffset: offset === null || offset === '' || isNaN(Number(offset)) ? undefined : Number(offset),
        tempo: tempo ? oneOf(tempo, ['default', 'quick'] as const, 'default') : undefined,
        onSelect: (value, text) => {
          tick(this, 6);
          this.emit('select', { value, label: text });
        },
        onCheckedChange: (value, checked) => this.emit('select', { value, label: value, checked }),
        onRadioChange: (group, value) => this.emit('select', { value, label: value, group }),
      });
      this.append(m.trigger);
      m.trigger.after(m.content);
      const mo = new MutationObserver(() => (m.trigger.getAttribute('aria-expanded') === 'true' ? this.emit('open') : this.emit('close')));
      mo.observe(m.trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
      this._m = m;
      this.onCleanup(() => {
        mo.disconnect();
        m.destroy();
        m.trigger.remove();
        this._m = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
