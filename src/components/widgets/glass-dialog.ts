import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { matchesShortcut, parseOptions } from './glass-kit-33';
import { glassButton } from './lg/button';
import { dialogClose, dialogDescription, dialogFooter, dialogIcon, dialogTitle, glassDialog, type DialogVariant, type GlassDialogHandle } from './lg/dialog';
import { glassIcon, injectLg, keepChildren, oneOf, ownClass } from './lg/kit';
import { h } from './lg/dom';

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * A glass dialog: Liquid Glass UI's GlassDialog (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A pane of glass rises in the middle of the screen, a little past its size, then settles, while the page dims and
 * waits behind it; closing lets it sink back, faster than it came. Laid out as Apple's alerts are: the title and the
 * message lead, the answers are capsules side by side (three stack, the main one on top, Cancel at the bottom).
 * `variant="alert"` makes it an alert dialog: a press outside does not close it and focus starts on Cancel.
 * `variant="inline"` keeps it and its dim inside the positioned box around the element (an app preview).
 *
 * Content: the element's children go in the pane between the message and the answers (a child with `data-close`
 * closes it, reporting its `value`). Attributes: `label` (the button's text; Spring launch), `icon` (the button's;
 * pencil), `heading` (Rename Board), `text` (the message), `dialog-icon` (an icon over the title), `field` (a field
 * in the pane, named so; its text becomes the button's on Save), `actions` (`cancel:Cancel|save:Save`, Cancel first),
 * `primary` (the value of the main answer; the last), `destructive` (the value of an answer in red words), `stack`,
 * `variant` (default | alert | inline), `trigger` (none: no button), `shortcut` (`Mod+K` opens it from anywhere),
 * `dim` (0.3), `width`. Events `usa:open`, `usa:close` ({ value }). Methods `show()`, `hide(value?)`; `ask()` resolves
 * with the value it closed with.
 */
export interface UsaGlassDialogElement extends UsaElement {
  show(): void;
  hide(value?: string): void;
  ask(): Promise<string | undefined>;
}

export function defineGlassDialog(tag = 'usa-glass-dialog'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassDialog extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'icon', 'heading', 'text', 'dialog-icon', 'field', 'actions', 'primary', 'destructive', 'stack', 'variant', 'trigger', 'shortcut', 'dim', 'width'];
    }
    private _d: GlassDialogHandle | null = null;
    private _from: HTMLElement | null = null;
    show(): void {
      void this._d?.open(this._from);
    }
    hide(value?: string): void {
      this._d?.close(value);
    }
    async ask(): Promise<string | undefined> {
      if (!this._d) return undefined;
      return (await this._d.open(this._from)).returnValue;
    }
    mount(): void {
      injectLg();
      const kids = keepChildren(this).filter((n) => n.parentNode === this || !n.parentNode);
      const variant = oneOf(this.getAttribute('variant'), ['default', 'alert', 'inline'] as const, 'default');
      const bare = !this.hasAttribute('heading') && !this.hasAttribute('text') && !kids.length && !this.hasAttribute('actions');
      // With nothing of its own, the kit's demo: rename a board.
      const field = this.getAttribute('field') ?? (bare ? 'Board name' : null);
      let label = this.str('label', bare ? 'Spring launch' : 'Open');
      const dimAttr = Number(this.getAttribute('dim'));
      const d = glassDialog({
        alert: variant === 'alert',
        modal: variant === 'inline' ? 'trap-focus' : true,
        inline: variant === 'inline',
        dim: Number.isFinite(dimAttr) && this.hasAttribute('dim') ? Math.max(0, Math.min(1, dimAttr)) : undefined,
        onOpenChange: (open, value) => {
          if (open) {
            tick(this, 6);
            this.emit('open');
          } else this.emit('close', { value });
        },
      });
      this._d = d;
      const width = this.getAttribute('width');
      if (width) d.pane.style.width = `min(${width}, calc(100% - 2rem))`;
      const icon = glassIcon(this.getAttribute('dialog-icon'));
      if (icon) d.pane.append(dialogIcon(icon));
      d.pane.append(dialogTitle(this.str('heading', bare ? 'Rename Board' : label)));
      const text = this.getAttribute('text') ?? (bare ? 'Everyone on the team will see the new name.' : null);
      if (text) d.pane.append(dialogDescription(text));
      for (const k of kids) {
        if (k instanceof HTMLElement) for (const c of [k, ...k.querySelectorAll<HTMLElement>('[data-close]')]) if (c.hasAttribute('data-close')) c.setAttribute('data-dialog-close', '');
        d.pane.append(k);
      }
      const actions = parseOptions(this.getAttribute('actions') || (variant === 'alert' ? 'cancel:Cancel|confirm:OK' : field ? 'cancel:Cancel|save:Save' : 'cancel:Cancel|ok:OK'));
      const primary = this.getAttribute('primary') ?? actions[actions.length - 1]?.value;
      const destructive = this.getAttribute('destructive');
      const buttons = actions.map((a, i) => {
        const look: DialogVariant = a.value === primary && i > 0 ? 'solid' : a.value === destructive ? 'destructive' : 'quiet';
        return dialogClose({ variant: look, value: a.value, type: field && a.value === primary ? 'submit' : 'button', children: a.label });
      });
      const footer = dialogFooter(buttons, { stack: this.hasAttribute('stack') ? this.getAttribute('stack') !== 'false' : undefined });
      let input: HTMLInputElement | null = null;
      if (field) {
        // A form with method="dialog" closes the dialog when it is submitted, and only if it is valid.
        input = h('input', { name: 'name', 'aria-label': field, required: true, autocomplete: 'off', class: '-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]' });
        const form = h('form', { method: 'dialog', class: 'flex flex-col gap-4' }, input, footer);
        form.addEventListener('submit', () => {
          const next = input!.value.trim();
          if (next && trigger) {
            label = next;
            trigger.setLabel(next);
          }
        });
        d.pane.append(form);
      } else d.pane.append(footer);

      const trigger = this.getAttribute('trigger') === 'none' ? null : glassButton({ label, size: 'lg', icon: glassIcon(this.getAttribute('icon') ?? (bare ? 'pencil' : null)) ?? undefined, iconPosition: 'start', className: ownClass(this) });
      if (trigger) {
        this.append(trigger.el);
        this._from = trigger.el;
        this.onCleanup(d.trigger(trigger.el));
        // The field shows the current name each time it opens.
        if (input) this.listen(trigger.el, 'click', () => (input!.value = label), { capture: true });
        d.mount(trigger.el);
      } else d.mount(this, true);
      const sc = this.getAttribute('shortcut');
      if (sc) {
        this.listen(document, 'keydown', (e: KeyboardEvent) => {
          if (!matchesShortcut(e, sc, isMac())) return;
          e.preventDefault();
          if (!d.isOpen()) void d.open(this._from);
        });
      }
      this.onCleanup(() => {
        d.destroy();
        trigger?.destroy();
        trigger?.el.remove();
        this._d = null;
        this._from = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
