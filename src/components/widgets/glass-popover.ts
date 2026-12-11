import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseOptions } from './glass-kit-33';
import { glassPopover, popoverClose, popoverDescription, popoverTitle, type GlassPopoverHandle } from './lg/popover';
import { glassIcon, injectLg, keepChildren, oneOf, ownClass } from './lg/kit';
import { h } from './lg/dom';

/**
 * A glass popover: Liquid Glass UI's GlassPopover (MIT, github.com/bilalgursen/liquid-glass). The button lets go of
 * its label and its glass grows, right where it is, into a small card (around the button, or from its edge with
 * `over="edge"`), thrown a little way by its own weight and coming up into place (`from="top"`: down from above). Closing,
 * the content fades first, the card slides back into the button and the label comes back letter by letter. Escape, a
 * press outside or focus leaving close it too.
 *
 * Content: `heading` (an `h2`), `description`, then the element's own children, then `options`
 * (`1h:In an hour|tomorrow:Tomorrow morning`, icons from `icons`, `|`-separated) as buttons that close it. Anything
 * inside with `data-close` closes it too (its `value` comes with the event). Attributes: `label` (the button's text),
 * `icon`, `from` (bottom | top), `over` (center | edge), `variant` (quiet | solid: the option buttons), `show-choice`
 * (the button then reads the option picked), `width` (CSS length; 18rem), `tempo` (default | quick). Classes on the
 * element go on the button. Events `usa:open`, `usa:close` ({ reason, value }). Methods `show()`, `hide()`.
 */
export interface UsaGlassPopoverElement extends UsaElement {
  show(): void;
  hide(): void;
}

export function defineGlassPopover(tag = 'usa-glass-popover'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassPopover extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'heading', 'description', 'options', 'icons', 'variant', 'show-choice', 'from', 'over', 'width', 'tempo'];
    }
    private _p: GlassPopoverHandle | null = null;
    show(): void {
      this._p?.open();
    }
    hide(): void {
      this._p?.close();
    }
    mount(): void {
      injectLg();
      const kids = keepChildren(this).filter((n) => n.parentNode === this || !n.parentNode);
      const label = this.str('label', 'Remind me');
      const iconName = this.getAttribute('icon');
      const labelOf = (text: string, icon: string | null) => {
        const svg = glassIcon(icon);
        return svg ? [svg, text] : [text];
      };
      const body: (Node | string)[] = [];
      const heading = this.getAttribute('heading');
      if (heading) body.push(popoverTitle(heading));
      const description = this.getAttribute('description');
      if (description) body.push(popoverDescription(description));
      body.push(...kids);
      let value: string | null = null;
      const opts = parseOptions(this.getAttribute('options'));
      const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
      const variant = oneOf(this.getAttribute('variant'), ['quiet', 'solid'] as const, 'quiet');
      let p: GlassPopoverHandle;
      if (opts.length)
        body.push(
          h(
            'div',
            { class: 'flex flex-col gap-1.5' },
            ...opts.map((o, i) =>
              popoverClose({
                variant,
                className: 'justify-start px-4',
                children: labelOf(o.label, icons[i] || o.icon || null),
                onClick: () => {
                  value = o.value;
                  tick(this, 6);
                  if (this.hasAttribute('show-choice')) p.setLabel(labelOf(o.label, iconName));
                },
              }),
            ),
          ),
        );
      const tempo = this.getAttribute('tempo');
      p = glassPopover({
        label: labelOf(label, iconName),
        children: body,
        from: oneOf(this.getAttribute('from'), ['bottom', 'top'] as const, 'bottom'),
        over: oneOf(this.getAttribute('over'), ['center', 'edge'] as const, 'center'),
        tempo: tempo ? oneOf(tempo, ['default', 'quick'] as const, 'default') : undefined,
        triggerClass: ownClass(this),
        onOpenChange: (open) => {
          if (open) {
            value = null;
            this.emit('open');
          } else this.emit('close', { reason: value === null ? 'dismiss' : 'pick', value });
        },
      });
      const width = this.getAttribute('width');
      if (width) p.content.style.width = width;
      // Plain markup with `data-close` closes it as the option buttons do.
      this.listen(p.content, 'click', (e: MouseEvent) => {
        const el = e.target instanceof Element ? e.target.closest('[data-close]') : null;
        if (!el || el.closest('[data-glass-close]')) return;
        value = el.getAttribute('value') ?? (el.textContent || '').trim();
        p.close();
      });
      this._p = p;
      this.append(p.trigger, p.content);
      this.onCleanup(() => {
        p.destroy();
        p.trigger.remove();
        for (const k of kids) this.append(k);
        this._p = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
