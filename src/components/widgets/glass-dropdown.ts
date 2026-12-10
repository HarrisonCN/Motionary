import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { numIn, oneOf } from './glass-kit-33';
import { glassIcon, glassify, keptElements, labelSlot, tuck } from './glass-engine-33';
import { fillMenu, menuController, type MenuController } from './glass-menu';
import css from './glass-33.css?raw';

/**
 * A glass dropdown menu. The button itself becomes the menu: the glass grows out of the button's own shape — over it
 * (`over="center"`, the default) or from the edge that faces the list (`over="edge"`) — rising from the bottom or
 * dropping from the top (`from`). Rows are the same plain markup as the glass menu: buttons with `data-icon`,
 * `data-shortcut`, `data-destructive`, `disabled`; check rows; `<hr>`; submenus.
 *
 * Attributes: `label` (Options), `icon`, `over` (center | edge), `from` (bottom | top), `offset` (12), `size`,
 * `material`, `tempo`. Event `usa:select` ({ value, label }).
 */
export interface UsaGlassDropdownElement extends UsaElement {
  close(): void;
}

export function defineGlassDropdown(tag = 'usa-glass-dropdown'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassDropdown extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'over', 'from', 'offset', 'size', 'material', 'tempo'];
    }
    private _ctl: MenuController | null = null;
    close(): void {
      this._ctl?.close();
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const id = uniqueId('usa-lg-dd');
      const label = this.str('label', 'Options');
      const root = make('div', 'usa-lg usa-lg-menu-root');
      const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-menu-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      btn.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
      btn.setAttribute('aria-haspopup', 'menu');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', id);
      const face = make('span', 'usa-lg-face');
      const ic = glassIcon(this.getAttribute('icon'), 18);
      if (ic) face.append(ic);
      face.append(labelSlot(label));
      const chev = glassIcon('chevron', 14);
      if (chev) face.appendChild(make('span', 'usa-lg-select-chev')).append(chev);
      btn.append(face);
      const panel = make('div', 'usa-lg-glass usa-lg-panel usa-lg-menu');
      panel.id = id;
      panel.setAttribute('role', 'menu');
      panel.setAttribute('aria-label', label);
      const subs = fillMenu(panel, keptElements(this), id);
      root.append(btn, panel);
      this.append(root);
      const glass = glassify(btn, { strength: 14 });
      const over = oneOf(this.getAttribute('over'), ['center', 'edge'] as const, 'center');
      const from = oneOf(this.getAttribute('from'), ['bottom', 'top'] as const, 'bottom');
      const ctl = menuController(this as any, root, panel, subs, {
        mode: over,
        side: from === 'top' ? 'top' : 'bottom',
        align: 'center',
        gap: numIn(this.getAttribute('offset'), 0, 64, 12),
      });
      this._ctl = ctl;
      this.listen(btn, 'click', () => ctl.openFrom(btn));
      this.listen(btn, 'keydown', (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!ctl.isOpen()) ctl.openFrom(btn);
        }
      });
      this.onCleanup(() => {
        ctl.dispose();
        glass.dispose();
        root.remove();
        this._ctl = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
