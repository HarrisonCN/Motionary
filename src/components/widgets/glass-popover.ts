import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { oneOf } from './glass-kit-33';
import { createPop, glassify, glassIcon, keepChildren, letters, tempoOf } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass popover. The button's letters drift out and its glass grows, in place, into a pane that holds your content
 * (rising from the button with `from="bottom"`, dropping with `from="top"`). Anything inside with `data-close` closes it
 * (its `value` comes with the event); a close button sits in the corner (`close="quiet"`, `"solid"` or `"none"`).
 * Escape, a press outside or Tab away close it too, and it shrinks back into the button.
 *
 * Attributes: `label` (the button's text), `icon`, `heading`, `from` (bottom | top), `close` (quiet | solid | none),
 * `width` (CSS length; 18rem), `size`, `material`, `tempo`. Events `usa:open`, `usa:close` ({ reason, value }).
 * Methods `show()`, `hide()`.
 */
export interface UsaGlassPopoverElement extends UsaElement {
  show(): void;
  hide(): void;
}

export function defineGlassPopover(tag = 'usa-glass-popover'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassPopover extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'heading', 'from', 'close', 'width', 'size', 'material', 'tempo'];
    }
    private _api: { show(): void; hide(): void } | null = null;
    show(): void {
      this._api?.show();
    }
    hide(): void {
      this._api?.hide();
    }
    mount(): void {
      const id = uniqueId('usa-lg-pop');
      const label = this.str('label', 'Open');
      const kids = keepChildren(this);
      const root = make('div', 'usa-lg usa-lg-popover');
      const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-pop-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      btn.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', id);
      const face = make('span', 'usa-lg-face');
      const ic = glassIcon(this.getAttribute('icon'), 18);
      if (ic) face.append(ic);
      const word = make('span', 'usa-lg-label');
      word.append(letters(label));
      face.append(word);
      btn.append(face);
      const panel = make('div', 'usa-lg-glass usa-lg-panel usa-lg-pop-pane');
      panel.id = id;
      panel.setAttribute('role', 'dialog');
      panel.style.setProperty('--lg-w', this.str('width', '18rem'));
      const heading = this.str('heading', label);
      const h = make('div', 'usa-lg-pop-head');
      const ht = make('span', 'usa-lg-pop-title', heading);
      ht.id = `${id}-h`;
      panel.setAttribute('aria-labelledby', ht.id);
      h.append(ht);
      const closeKind = oneOf(this.getAttribute('close'), ['quiet', 'solid', 'none'] as const, 'quiet');
      if (closeKind !== 'none') {
        const x = make('button', 'usa-lg-pop-x') as HTMLButtonElement;
        x.type = 'button';
        x.dataset.close = '';
        x.dataset.kind = closeKind;
        x.setAttribute('aria-label', 'Close');
        x.append(glassIcon('x', 14)!);
        h.append(x);
      }
      const body = make('div', 'usa-lg-pop-body');
      body.append(...kids);
      panel.append(h, body);
      root.append(btn, panel);
      this.append(root);
      const glass = glassify(btn, { strength: 14 });
      const pglass = glassify(panel, { strength: 20, dispersion: 0.1 });
      let value = '';
      const pop = createPop({
        trigger: btn,
        panel,
        mode: 'center',
        side: this.getAttribute('from') === 'top' ? 'top' : 'bottom',
        tempo: () => tempoOf(this),
        onOpen: () => {
          root.dataset.open = '';
          pglass.refresh();
          value = '';
          const first = body.querySelector<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
          (first || panel).focus({ preventScroll: true });
          this.emit('open');
        },
        onClose: (reason) => {
          delete root.dataset.open;
          this.emit('close', { reason, value });
        },
      });
      panel.tabIndex = -1;
      this._api = { show: () => pop.open(), hide: () => pop.close('api', false) };
      this.listen(btn, 'click', () => pop.toggle());
      this.listen(panel, 'click', (e: MouseEvent) => {
        const c = (e.target as Element).closest<HTMLElement>('[data-close]');
        if (!c || !panel.contains(c)) return;
        value = c.getAttribute('value') || (c.classList.contains('usa-lg-pop-x') ? '' : (c.textContent || '').trim());
        pop.close('close', true);
      });
      this.onCleanup(() => {
        pop.dispose();
        glass.dispose();
        pglass.dispose();
        this.append(...kids);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
