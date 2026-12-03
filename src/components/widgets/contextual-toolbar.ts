import { defineElement, raf, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { toolbarSpot } from './spatial-kit-27';
import css from './spatial-kit-27.css?raw';

interface Action {
  id: string;
  label: string;
}

/** `id:Label` pairs, comma-separated; ids are cleaned, labels are only ever text. */
function readActions(src: string): Action[] {
  const out: Action[] = [];
  const seen = new Set<string>();
  for (const part of src.split(',')) {
    const [rawId, ...rest] = part.split(':');
    const id = rawId.trim().toLowerCase().replace(/[^\w-]/g, '').slice(0, 32);
    const label = (rest.join(':').trim() || rawId.trim()).slice(0, 40);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, label });
  }
  return out.slice(0, 8);
}

/**
 * A toolbar that floats up beside selected text, as in a document editor or a reader. Select some text inside the
 * element (with a mouse, a finger or Shift + arrows) and a small bar springs up centred over the selection, flipping
 * below it when there is no room above and staying inside the element's edges; it follows the selection as it grows
 * and goes away when the selection does. Copy is built in; every other action is announced as an event with the
 * selected text, so the page decides what it does.
 *
 * Keyboard: with text selected, Alt + F10 (or Shift + F10) moves into the toolbar; ← → move between its buttons,
 * Escape closes it and returns to the text. Pressing a button never loses the selection.
 *
 * Attributes: `actions` (`id:Label` pairs, comma-separated; copy:Copy,quote:Quote,ask:Ask), `label` (Text actions),
 * `copied-label` (Copied), `failed-label` (Copy failed).
 * Events: `usa:open` ({ text }), `usa:close`, `usa:action` ({ action, text }; cancel it to skip the built-in copy).
 */
export interface UsaContextualToolbarElement extends UsaElement {
  readonly selectedText: string;
  close(): void;
}

export function defineContextualToolbar(tag = 'usa-contextual-toolbar'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ContextualToolbar extends Base {
    static get observedAttributes(): string[] {
      return ['actions', 'label', 'copied-label', 'failed-label'];
    }
    private _api: { text: () => string; close: () => void } | null = null;
    get selectedText(): string {
      return this._api?.text() ?? '';
    }
    close(): void {
      this._api?.close();
    }
    mount(): void {
      const actions = readActions(this.str('actions', 'copy:Copy,quote:Quote,ask:Ask'));
      const root = make('div', 'usa-sp usa-ctx');
      const content = make('div', 'usa-ctx-content');
      content.append(...this.childNodes);
      const bar = make('div', 'usa-ctx-bar');
      bar.setAttribute('role', 'toolbar');
      bar.setAttribute('aria-label', this.str('label', 'Text actions'));
      bar.hidden = true;
      const arrow = make('span', 'usa-ctx-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      const buttons = actions.map((a, i) => {
        const b = make('button', 'usa-ctx-btn', a.label) as HTMLButtonElement;
        b.type = 'button';
        b.dataset.action = a.id;
        b.tabIndex = i === 0 ? 0 : -1;
        bar.append(b);
        return b;
      });
      bar.append(arrow);
      const live = make('p', 'usa-sp-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(content, bar, live);
      this.append(root);

      let open = false;
      let text = '';
      let saved: Range | null = null;
      const say = (t: string) => {
        live.textContent = '';
        live.textContent = t;
      };
      const selection = () => (typeof getSelection === 'function' ? getSelection() : null);
      const inside = (n: Node | null) => !!n && content.contains(n);
      const current = (): Range | null => {
        const s = selection();
        if (!s || s.isCollapsed || !s.rangeCount) return null;
        const r = s.getRangeAt(0);
        if (!inside(r.commonAncestorContainer)) return null;
        return r;
      };
      const place = (r: Range) => {
        const box = root.getBoundingClientRect();
        const rects = r.getClientRects();
        const first = rects[0] ?? r.getBoundingClientRect();
        const all = r.getBoundingClientRect();
        // anchor to the first line of a long selection, like a native callout
        const sel = { x: (rects.length > 1 ? first.left : all.left) - box.left, y: all.top - box.top, w: rects.length > 1 ? first.width : all.width, h: all.height };
        const spot = toolbarSpot(sel, bar.offsetWidth || 180, bar.offsetHeight || 40, box.width || 320, Math.max(box.height, sel.y + sel.h + 60), 10, 4);
        // above the element's top is fine when there is room on the page
        const y = spot.below ? spot.y : sel.y - 10 - (bar.offsetHeight || 40);
        bar.style.transform = `translate(${spot.x}px, ${y}px)`;
        bar.style.setProperty('--arrow', `${spot.arrow}px`);
        bar.toggleAttribute('data-below', spot.below);
      };
      const show = (r: Range) => {
        text = r.toString();
        saved = r.cloneRange();
        bar.hidden = false;
        place(r);
        if (!open) {
          open = true;
          root.toggleAttribute('data-open', true);
          if (!this.reduced) {
            bar.removeAttribute('data-in');
            void bar.offsetWidth;
            bar.toggleAttribute('data-in', true);
          }
          this.emit('open', { text });
        }
      };
      const hide = (refocus = false) => {
        if (!open) return;
        open = false;
        bar.hidden = true;
        bar.removeAttribute('data-in');
        root.removeAttribute('data-open');
        this.emit('close', {});
        if (refocus) {
          const s = selection();
          if (saved && s) {
            s.removeAllRanges();
            s.addRange(saved);
          }
          (content.querySelector('[contenteditable="true"], [contenteditable=""]') as HTMLElement | null)?.focus?.();
        }
      };
      this._api = { text: () => (open ? text : ''), close: () => hide() };

      // selectionchange fires a lot: settle on one update per frame
      let pending = 0;
      const update = () => {
        pending = 0;
        if (bar.contains(document.activeElement)) return;
        const r = current();
        if (r && r.toString().trim()) show(r);
        else hide();
      };
      const queue = () => {
        if (!pending) pending = raf(update, root);
      };
      this.listen(document, 'selectionchange', queue);
      this.listen(window, 'resize', () => open && saved && place(saved));
      this.listen(window, 'scroll', () => open && saved && place(saved), { passive: true, capture: true });
      this.listen(window, 'blur', () => hide());

      // pressing a button must not clear the selection
      this.listen(bar, 'pointerdown', (e: Event) => e.preventDefault());
      this.listen(bar, 'mousedown', (e: Event) => e.preventDefault());
      this.listen(bar, 'click', async (e: Event) => {
        const b = (e.target as Element).closest?.('.usa-ctx-btn') as HTMLElement | null;
        if (!b?.dataset.action) return;
        const action = b.dataset.action;
        tick(this, 6);
        if (!this.emit('action', { action, text })) return;
        if (action === 'copy') {
          let ok = false;
          try {
            await navigator.clipboard?.writeText(text);
            ok = !!navigator.clipboard;
          } catch {
            ok = false;
          }
          const word = ok ? this.str('copied-label', 'Copied') : this.str('failed-label', 'Copy failed');
          say(word);
          b.textContent = word;
          setTimeout(() => (b.textContent = actions.find((a) => a.id === 'copy')?.label ?? 'Copy'), 1200);
        }
      });
      this.listen(bar, 'keydown', (e: KeyboardEvent) => {
        const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const rtl = getComputedStyle(root).direction === 'rtl';
        let j = -1;
        if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) j = (i + 1) % buttons.length;
        else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) j = (i - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = buttons.length - 1;
        else if (e.key === 'Escape' || e.key === 'Tab') {
          if (e.key === 'Escape') e.preventDefault();
          hide(e.key === 'Escape');
          return;
        }
        if (j < 0 || !buttons.length) return;
        e.preventDefault();
        buttons.forEach((b, k) => (b.tabIndex = k === j ? 0 : -1));
        buttons[j].focus();
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (bar.contains(e.target as Node)) return;
        if (open && e.key === 'F10' && (e.altKey || e.shiftKey)) {
          e.preventDefault();
          (buttons.find((b) => b.tabIndex === 0) ?? buttons[0])?.focus();
        } else if (open && e.key === 'Escape') {
          e.preventDefault();
          selection()?.removeAllRanges();
          hide();
        }
      });
      this.listen(bar, 'focusout', (e: FocusEvent) => {
        if (!bar.contains(e.relatedTarget as Node) && !current()) hide();
      });

      this.onCleanup(() => {
        if (pending) caf(pending);
        root.remove();
        this.append(...content.childNodes);
        this._api = null;
      });
    }
  }, { id: 'spatial-kit-27', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
