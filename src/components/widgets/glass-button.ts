import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { numIn, oneOf, pull } from './glass-kit-33';
import { glassIcon, glassify, keepText, labelSlot, pressLight, sheen, spinner, swapLabel, tempoOf, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A liquid glass button. Clear glass bends the page behind it (Chromium) or frosts it (elsewhere); tinted glass takes a
 * colour. A press squashes the glass, lights it where the finger lands and lets the body lean toward the pointer (up to
 * 10 px) before it springs home. Give it an `action` that returns a Promise and it shows a spinner, ignores presses and
 * tells screen readers it is busy until the Promise settles. A new `label` swaps letter by letter.
 *
 * Attributes: `label` (else the element's text), `material` (clear | tinted), `size` (sm 32 · md 40 · lg 48 · xl 64 px),
 * `icon` (a glass icon name: play, arrow, check, plus, search, more, bell, share, trash …), `icon-position` (start | end),
 * `tint` (clear glass whiteness, 0–1; 0.6), `color` (tinted glass colour), `pull` (`false` turns the lean off), `tempo`
 * (default | quick label swaps), `type` (button | submit | reset), `disabled`, `haptics`.
 * Events: `usa:press` ({ label }) on every press that is not busy. Property `action` (a function; a returned Promise keeps
 * it busy). Methods: `press()`, `setLabel(text)`.
 */
export interface UsaGlassButtonElement extends UsaElement {
  action: (() => unknown) | null;
  readonly busy: boolean;
  press(): void;
  setLabel(text: string): void;
}

export function defineGlassButton(tag = 'usa-glass-button'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassButton extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'material', 'size', 'icon', 'icon-position', 'tint', 'color', 'pull', 'tempo', 'type', 'disabled'];
    }
    action: (() => unknown) | null = null;
    private _busy = false;
    private _press: (() => void) | null = null;
    private _swap: ((t: string) => void) | null = null;
    get busy(): boolean {
      return this._busy;
    }
    press(): void {
      this._press?.();
    }
    setLabel(text: string): void {
      this._swap?.(String(text));
    }
    changed(name: string): void {
      if (name === 'label' && this._swap) return this._swap(this.str('label', keepText(this)));
      super.changed(name);
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this));
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md');
      const material = oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear');
      const disabled = this.flag('disabled');
      const btn = make('button', 'usa-lg usa-lg-glass usa-lg-btn') as HTMLButtonElement;
      btn.type = oneOf(this.getAttribute('type'), ['button', 'submit', 'reset'] as const, 'button');
      btn.dataset.size = size;
      btn.dataset.material = material;
      btn.style.setProperty('--lg-tint', String(numIn(this.getAttribute('tint'), 0, 1, 0.6)));
      const color = this.getAttribute('color');
      if (color) btn.style.setProperty('--lg-color', color);
      if (disabled) btn.disabled = true;
      const face = make('span', 'usa-lg-face');
      const ic = glassIcon(this.getAttribute('icon'), size === 'sm' ? 16 : size === 'xl' ? 24 : 18);
      const label = labelSlot(text);
      if (!text) {
        label.hidden = true;
        btn.dataset.iconOnly = '';
        if (!btn.hasAttribute('aria-label')) btn.setAttribute('aria-label', this.getAttribute('aria-label') || this.getAttribute('icon') || 'Button');
      }
      const end = this.getAttribute('icon-position') === 'end' || (this.getAttribute('icon-position') !== 'start' && this.getAttribute('icon') === 'arrow');
      if (ic && end) face.append(label, ic);
      else if (ic) face.append(ic, label);
      else face.append(label);
      const busy = spinner();
      btn.append(face, busy);
      this.append(btn);
      const glass = material === 'clear' ? glassify(btn, { strength: size === 'xl' ? 22 : 14, dispersion: 0.1 }) : null;
      sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));

      const quick = () => tempoOf(this) === 'quick';
      this._swap = (t: string) => {
        swapLabel(label, t, quick() ? 250 : 400);
        label.hidden = !t;
      };

      // the lean toward the pointer and the squash, on one spring group
      const s = hostSprings(btn, { x: 0, y: 0, k: 1 }, (v) => {
        btn.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.k.toFixed(4)})`;
      });
      const canPull = this.getAttribute('pull') !== 'false' && !this.reduced;
      let held: { id: number; ox: number; oy: number } | null = null;
      this.listen(btn, 'pointerdown', (e: PointerEvent) => {
        if (btn.disabled || this._busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const r = btn.getBoundingClientRect();
        // wide buttons lean from their centre, small ones from where the press landed
        held = r.width > 72 ? { id: e.pointerId, ox: r.left + r.width / 2, oy: r.top + r.height / 2 } : { id: e.pointerId, ox: e.clientX, oy: e.clientY };
        pressLight(btn, e);
        s.set({ k: 0.955 }, { spring: 'press' });
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic */
        }
      });
      this.listen(btn, 'pointermove', (e: PointerEvent) => {
        if (!held || e.pointerId !== held.id || !canPull) return;
        const r = btn.getBoundingClientRect();
        s.set({ x: pull(e.clientX - held.ox, r.width, 10), y: pull(e.clientY - held.oy, r.height, 6) }, { spring: 'drag' });
      });
      const up = (e: PointerEvent) => {
        if (!held || e.pointerId !== held.id) return;
        held = null;
        s.set({ x: 0, y: 0, k: 1 }, { spring: 'release' });
      };
      this.listen(btn, 'pointerup', up);
      this.listen(btn, 'pointercancel', up);
      this.listen(btn, 'keydown', (e: KeyboardEvent) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          pressLight(btn, null);
          s.set({ k: 0.955 }, { spring: 'press' });
          setTimeout(() => s.set({ k: 1 }, { spring: 'release' }), 120);
        }
      });

      const fire = () => {
        if (btn.disabled || this._busy) return;
        tick(this, 6);
        this.emit('press', { label: label.getAttribute('data-text') || '' });
        const r = this.action?.();
        if (r && typeof (r as Promise<unknown>).then === 'function') {
          this._busy = true;
          btn.setAttribute('aria-busy', 'true');
          btn.dataset.busy = '';
          const done = () => {
            this._busy = false;
            btn.removeAttribute('aria-busy');
            delete btn.dataset.busy;
          };
          (r as Promise<unknown>).then(done, done);
        }
      };
      this._press = fire;
      this.listen(btn, 'click', fire);
      this.onCleanup(() => {
        s.stop();
        glass?.dispose();
        btn.remove();
        this._press = null;
        this._swap = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
