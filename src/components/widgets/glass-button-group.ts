import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { oneOf } from './glass-kit-33';
import { glassIcon, glassify, keptElements, pressLight, rovingList, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass button group: one pane of glass holding several buttons, like a toolbar or a map's zoom control. Buttons are
 * plain `<button>` children with `data-icon`; `<hr>` draws a thin divider. With `reveal`, the buttons show only their
 * icons and a button's label slides out of the glass when it is hovered or focused (320 ms). `data-menu="#id"` on a
 * button opens a glass menu (with `trigger="none"`) from that button. Arrow keys move between the buttons.
 *
 * Attributes: `label` (the toolbar's name), `orientation` (horizontal | vertical), `size` (sm | md | lg), `material`
 * (clear | frosted | tinted), `reveal`, `color`. Event `usa:select` ({ value, label }); the original buttons' own
 * click handlers still run.
 */
export type UsaGlassButtonGroupElement = UsaElement;

export function defineGlassButtonGroup(tag = 'usa-glass-button-group'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassButtonGroup extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'orientation', 'size', 'material', 'reveal', 'color'];
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const vertical = this.getAttribute('orientation') === 'vertical';
      const reveal = this.flag('reveal');
      const bar = make('div', 'usa-lg usa-lg-glass usa-lg-group');
      bar.setAttribute('role', 'toolbar');
      const name = this.getAttribute('label');
      if (name) bar.setAttribute('aria-label', name);
      if (vertical) {
        bar.dataset.vertical = '';
        bar.setAttribute('aria-orientation', 'vertical');
      }
      bar.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      bar.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
      const color = this.getAttribute('color');
      if (color) bar.style.setProperty('--lg-color', color);
      if (reveal) bar.dataset.reveal = '';
      const pairs: [HTMLButtonElement, HTMLElement][] = [];
      for (const s of keptElements(this)) {
        if (s.tagName === 'HR') {
          const d = make('span', 'usa-lg-group-sep');
          d.setAttribute('role', 'separator');
          if (!vertical) d.setAttribute('aria-orientation', 'vertical');
          bar.append(d);
          continue;
        }
        if (s.tagName !== 'BUTTON' && s.tagName !== 'A') continue;
        const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
        const b = make('button', 'usa-lg-group-btn') as HTMLButtonElement;
        b.type = 'button';
        b.tabIndex = pairs.length ? -1 : 0;
        b.dataset.value = s.getAttribute('value') ?? text;
        b.dataset.label = text;
        if (s.hasAttribute('disabled')) b.disabled = true;
        if (s.hasAttribute('data-destructive')) b.dataset.destructive = '';
        const ic = glassIcon(s.dataset.icon, 18);
        if (ic) b.append(ic);
        const lab = make('span', 'usa-lg-group-text', text);
        if (ic && (reveal || s.hasAttribute('data-icon-only'))) {
          b.setAttribute('aria-label', s.getAttribute('aria-label') || text);
          lab.setAttribute('aria-hidden', 'true');
          b.dataset.iconOnly = '';
        }
        if (text) b.append(lab);
        const menu = s.getAttribute('data-menu');
        if (menu) {
          b.setAttribute('aria-haspopup', 'menu');
          b.setAttribute('aria-expanded', 'false');
          b.dataset.menu = menu;
        }
        bar.append(b);
        pairs.push([b, s]);
      }
      this.append(bar);
      const glass = glassify(bar, { strength: 16, dispersion: 0.1 });
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => glass.refresh()) : null;
      ro?.observe(bar);
      rovingList(bar, '.usa-lg-group-btn', (t, type, fn) => this.listen(t, type, fn), (el) => el.click(), { horizontal: !vertical });
      this.listen(bar, 'pointerdown', (e: PointerEvent) => {
        const b = (e.target as Element).closest<HTMLElement>('.usa-lg-group-btn');
        if (b) pressLight(b, e);
      });
      this.listen(bar, 'click', (e: MouseEvent) => {
        const b = (e.target as Element).closest<HTMLButtonElement>('.usa-lg-group-btn');
        if (!b || b.disabled) return;
        const pair = pairs.find(([x]) => x === b);
        tick(this, 6);
        if (b.dataset.menu) {
          let m: Element | null = null;
          try {
            m = document.querySelector(b.dataset.menu);
          } catch {
            m = null;
          }
          if (m && typeof (m as any).openFrom === 'function') (m as any).openFrom(b);
          return;
        }
        this.emit('select', { value: b.dataset.value || '', label: b.dataset.label || '' });
        pair?.[1].click();
      });
      this.onCleanup(() => {
        ro?.disconnect();
        glass.dispose();
        bar.remove();
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
