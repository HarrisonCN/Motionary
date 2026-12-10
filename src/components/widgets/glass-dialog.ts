import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { tick } from './micro-kit-16';
import { matchesShortcut, oneOf, shortcutLabel } from './glass-kit-33';
import { glassify, glassIcon, isMac, keepChildren, labelSlot, SOFT_IN, SPRING_OUT, durations, tempoOf, type GlassHandle } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass dialog. It grows out of the control that opened it — the button, or with `variant="inline"` a small glass
 * card that becomes the dialog — while the page behind dims (0.3) and blurs; closing it shrinks it back in 150 ms.
 * `variant="alert"` is for a question that needs an answer: it does not close on a press outside, and its first
 * action is the safe one. Buttons inside with `data-close` close it, and their `value` comes back.
 *
 * Attributes: `label` (the button's text, or the card's title with `inline`), `description` (the card's second line),
 * `icon`, `heading`, `text` (a line under the heading), `variant` (default | alert | inline), `shortcut` (e.g.
 * `Mod+K`: opens it from anywhere), `close` (`none`: no corner button), `width` (28rem), `size`, `material`, `tempo`.
 * Events `usa:open`, `usa:close` ({ value }). Methods `show()`, `hide(value?)`.
 */
export interface UsaGlassDialogElement extends UsaElement {
  show(): void;
  hide(value?: string): void;
}

export function defineGlassDialog(tag = 'usa-glass-dialog'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassDialog extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'description', 'icon', 'heading', 'text', 'variant', 'shortcut', 'close', 'width', 'size', 'material', 'tempo'];
    }
    private _api: { show(): void; hide(v?: string): void } | null = null;
    show(): void {
      this._api?.show();
    }
    hide(value?: string): void {
      this._api?.hide(value);
    }
    mount(): void {
      const id = uniqueId('usa-lg-dlg');
      const variant = oneOf(this.getAttribute('variant'), ['default', 'alert', 'inline'] as const, 'default');
      const label = this.str('label', 'Open');
      const kids = keepChildren(this);
      const root = make('div', 'usa-lg usa-lg-dialog-root');
      const trigger = make('button', variant === 'inline' ? 'usa-lg-glass usa-lg-inline-card' : 'usa-lg-glass usa-lg-btn') as HTMLButtonElement;
      trigger.type = 'button';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      trigger.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'] as const, 'clear');
      const face = make('span', 'usa-lg-face');
      const ic = glassIcon(this.getAttribute('icon'), variant === 'inline' ? 22 : 18);
      if (ic && variant === 'inline') face.appendChild(make('span', 'usa-lg-inline-icon')).append(ic);
      else if (ic) face.append(ic);
      if (variant === 'inline') {
        const t = make('span', 'usa-lg-inline-text');
        t.append(make('span', 'usa-lg-inline-title', label));
        const d = this.getAttribute('description');
        if (d) t.append(make('span', 'usa-lg-inline-desc', d));
        face.append(t);
      } else face.append(labelSlot(label));
      const sc = this.getAttribute('shortcut');
      if (sc) {
        const k = make('kbd', 'usa-lg-kbd', shortcutLabel(sc, isMac()));
        face.append(k);
        trigger.setAttribute('aria-keyshortcuts', sc.replace(/Mod/g, isMac() ? 'Meta' : 'Control'));
      }
      trigger.append(face);
      const dlg = make('dialog', 'usa-lg-glass usa-lg-panel usa-lg-dialog') as HTMLDialogElement;
      dlg.dataset.variant = variant;
      dlg.style.setProperty('--lg-w', this.str('width', variant === 'alert' ? '22rem' : '28rem'));
      if (variant === 'alert') dlg.setAttribute('role', 'alertdialog');
      const head = make('div', 'usa-lg-dialog-head');
      const h = make('h2', 'usa-lg-dialog-title', this.str('heading', label));
      h.id = `${id}-h`;
      dlg.setAttribute('aria-labelledby', h.id);
      head.append(h);
      if (this.getAttribute('close') !== 'none' && variant !== 'alert') {
        const x = make('button', 'usa-lg-pop-x') as HTMLButtonElement;
        x.type = 'button';
        x.dataset.close = '';
        x.setAttribute('aria-label', 'Close');
        x.append(glassIcon('x', 14)!);
        head.append(x);
      }
      dlg.append(head);
      const text = this.getAttribute('text');
      if (text) {
        const p = make('p', 'usa-lg-dialog-text', text);
        p.id = `${id}-d`;
        dlg.setAttribute('aria-describedby', p.id);
        dlg.append(p);
      }
      const body = make('div', 'usa-lg-dialog-body');
      body.append(...kids);
      dlg.append(body);
      root.append(trigger, dlg);
      this.append(root);
      const glasses: GlassHandle[] = [glassify(trigger, { strength: 14 }), glassify(dlg, { strength: 24, dispersion: 0.1 })];
      let open = false;
      let anim: Animation | null = null;
      const fromRect = () => {
        const a = trigger.getBoundingClientRect();
        const d = dlg.getBoundingClientRect();
        if (!d.width || !a.width) return 'scale(.9)';
        const sx = a.width / d.width;
        const sy = a.height / d.height;
        const dx = a.left + a.width / 2 - (d.left + d.width / 2);
        const dy = a.top + a.height / 2 - (d.top + d.height / 2);
        return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
      };
      const show = () => {
        if (open) return;
        open = true;
        trigger.setAttribute('aria-expanded', 'true');
        if (typeof dlg.showModal === 'function') {
          try {
            dlg.showModal();
          } catch {
            dlg.setAttribute('open', '');
          }
        } else dlg.setAttribute('open', '');
        root.dataset.open = '';
        glasses[1].refresh();
        tick(this, 8);
        const [d] = durations(tempoOf(this), [520, 150]);
        anim?.cancel();
        if (d && !this.reduced && typeof dlg.animate === 'function') {
          anim = dlg.animate([{ transform: fromRect(), opacity: 0.4, borderRadius: '999px' }, { transform: 'none', opacity: 1 }], { duration: d, easing: SPRING_OUT });
        }
        const first = variant === 'alert' ? body.querySelector<HTMLElement>('[data-close]') : body.querySelector<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        (first || dlg).focus({ preventScroll: true });
        this.emit('open');
      };
      const finish = (value: string) => {
        anim = null;
        if (typeof dlg.close === 'function' && dlg.open) dlg.close();
        dlg.removeAttribute('open');
        delete root.dataset.open;
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus({ preventScroll: true });
        this.emit('close', { value });
      };
      const hide = (value = '') => {
        if (!open) return;
        open = false;
        const [, d] = durations(tempoOf(this), [520, 150]);
        anim?.cancel();
        if (d && !this.reduced && typeof dlg.animate === 'function') {
          anim = dlg.animate([{ transform: 'none', opacity: 1 }, { transform: fromRect(), opacity: 0 }], { duration: d, easing: SOFT_IN, fill: 'forwards' });
          const mine = anim;
          mine.onfinish = () => {
            mine.cancel();
            finish(value);
          };
        } else finish(value);
      };
      this._api = { show, hide };
      dlg.tabIndex = -1;
      this.listen(trigger, 'click', show);
      this.listen(dlg, 'cancel', (e: Event) => {
        e.preventDefault();
        hide('');
      });
      this.listen(dlg, 'click', (e: MouseEvent) => {
        const c = (e.target as Element).closest<HTMLElement>('[data-close]');
        if (c && dlg.contains(c)) {
          hide(c.getAttribute('value') || (c.classList.contains('usa-lg-pop-x') ? '' : (c.textContent || '').trim()));
          return;
        }
        // a press on the backdrop (outside the box) closes, except for an alert
        if (e.target === dlg && variant !== 'alert') {
          const r = dlg.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide('');
        }
      });
      if (sc) {
        this.listen(document, 'keydown', (e: KeyboardEvent) => {
          if (matchesShortcut(e, sc, isMac())) {
            e.preventDefault();
            if (open) hide('');
            else show();
          }
        });
      }
      this.onCleanup(() => {
        anim?.cancel();
        if (dlg.open && typeof dlg.close === 'function') dlg.close();
        glasses.forEach((g) => g.dispose());
        this.append(...kids);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
