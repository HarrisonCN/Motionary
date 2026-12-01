import { defineElement, srText, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings } from './micro-kit-16';
import { letterDelay, splitChars, twinShift } from './toy-kit-24';
import css from './toy-kit-24.css?raw';

/**
 * A title with an outline twin behind it. When it comes into view the letters hop up into place one after another,
 * then the twin, an outline of the same words, slides out from under them to sit a few pixels down and to the right,
 * and a small spaced-out caption settles in beneath. Point at it and the twin springs back towards the letters, and out
 * again when you leave. The text is read once, whole; the letters and the twin are decorative. Under reduced motion it
 * is there from the start, twin and all.
 *
 * Attributes: `text` (the title; the element's own text when not set), `sub` (a caption under it), `level` (1–6 makes it
 * a heading of that level), `offset` (how far the twin sits apart, px; 6), `stagger` (ms between letters; 45), `from`
 * (start | end | center; start), `trigger` (view | load; view), `feel`.
 * Colours: `--usa-twin-color`, `--usa-twin-outline`, `--usa-twin-stroke`.
 * Events: `usa:reveal` ({ text }). Method: `replay()`.
 */
export interface UsaTwinTitleElement extends UsaElement {
  replay(): void;
}

export function defineTwinTitle(tag = 'usa-twin-title'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TwinTitle extends Base {
    static get observedAttributes(): string[] {
      return ['text', 'sub', 'level', 'offset', 'stagger', 'from', 'trigger', 'feel'];
    }
    private _own: string | null = null;
    private _replay: (() => void) | null = null;
    replay(): void {
      this._replay?.();
    }
    mount(): void {
      if (this._own === null) {
        this._own = (this.textContent || '').trim();
        this.textContent = '';
      }
      const text = this.str('text', this._own || 'Hello');
      const sub = this.str('sub', '');
      const offset = this.num('offset', 6);
      const stagger = Math.max(0, this.num('stagger', 45));
      const from = this.str('from', 'start');
      const level = Math.round(this.num('level', 0));

      const root = make('div', 'usa-toy usa-twin');
      if (level >= 1 && level <= 6) {
        root.setAttribute('role', 'heading');
        root.setAttribute('aria-level', String(level));
      }
      const row = make('span', 'usa-twin-row');
      row.setAttribute('aria-hidden', 'true');
      const ghost = make('span', 'usa-twin-ghost', text);
      const chars = splitChars(text);
      const letters = chars.map((c, i) => {
        const s = make('span', 'usa-twin-ch', c);
        s.style.setProperty('--d', `${letterDelay(i, chars.length, stagger, from)}ms`);
        return s;
      });
      row.append(ghost, ...letters);
      root.append(row, srText(sub ? `${text}, ${sub}` : text));
      const last = chars.length ? Math.max(...chars.map((_, i) => letterDelay(i, chars.length, stagger, from))) : 0;
      if (sub) {
        const cap = make('span', 'usa-twin-sub', sub);
        cap.setAttribute('aria-hidden', 'true');
        cap.style.setProperty('--sub-d', `${last + 300}ms`);
        root.append(cap);
      }
      this.append(root);

      const group = hostSprings(this, { p: 0 }, (v) => {
        ghost.style.setProperty('--shift', twinShift(v.p, offset));
        ghost.style.opacity = String(Math.round(Math.min(1, Math.max(0, v.p * 1.5)) * 100) / 100);
      });

      const timers = new Set<number>();
      const later = (fn: () => void, ms: number) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          fn();
        }, ms);
        timers.add(id);
      };
      let shown = false;
      const reveal = () => {
        shown = true;
        if (this.reduced) {
          root.toggleAttribute('data-still', true);
          root.toggleAttribute('data-in', true);
          group.jump({ p: 1 });
          this.emit('reveal', { text });
          return;
        }
        root.toggleAttribute('data-in', true);
        later(() => {
          group.set({ p: 1 }, { spring: 'bouncy' });
          this.emit('reveal', { text });
        }, last + 450);
      };
      this._replay = () => {
        timers.forEach((id) => clearTimeout(id));
        timers.clear();
        root.removeAttribute('data-in');
        root.removeAttribute('data-still');
        group.jump({ p: 0 });
        void root.offsetWidth; // restart the letters' transitions
        reveal();
      };

      if (this.reduced || this.str('trigger', 'view') === 'load') reveal();
      else this.inView((v) => v && !shown && reveal(), { threshold: 0.4 });

      this.listen(root, 'pointerenter', () => shown && !this.reduced && group.set({ p: 0.3 }, { spring: 'jelly' }));
      this.listen(root, 'pointerleave', () => shown && !this.reduced && group.set({ p: 1 }, { spring: 'bouncy' }));

      this.onCleanup(() => {
        timers.forEach((id) => clearTimeout(id));
        timers.clear();
        group.stop();
        root.remove();
        this._replay = null;
      });
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
