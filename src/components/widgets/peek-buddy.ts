import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { blinkGap, lidAt, peekEdge, peekTransform } from './toy-kit-24';
import { toyFace } from './toy-face';
import css from './toy-kit-24.css?raw';

/**
 * A card with a little buddy hiding behind one of its edges: point at the card (or move focus into it) and the buddy
 * rises over that edge to have a look, eyes on the pointer, then ducks back down when you leave. With `trigger="view"`
 * it peeks once the card scrolls into view, and with `trigger="always"` it stays out. The card holds the element's own
 * content; the buddy is decorative (`aria-hidden`). Under reduced motion it just appears and disappears.
 *
 * Attributes: `edge` (top | right | bottom | left; top), `at` (where along the edge, 0–1; 0.5), `trigger` (hover | view |
 * always; hover), `show` (how much of the buddy comes out, 0–1; 0.6), `feel`, `haptics`.
 * Size: `--usa-buddy-size`; colours: `--usa-toy-color`, `--usa-toy-eye`, `--usa-peek-card`.
 * Events: `usa:peek` ({ out }). Property: `out`. Methods: `show()`, `hide()`.
 */
export interface UsaPeekBuddyElement extends UsaElement {
  readonly out: boolean;
  show(): void;
  hide(): void;
}

export function definePeekBuddy(tag = 'usa-peek-buddy'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PeekBuddy extends Base {
    static get observedAttributes(): string[] {
      return ['edge', 'at', 'trigger', 'show', 'feel', 'haptics'];
    }
    private _source: Node[] | null = null;
    private _out = false;
    private _api: { set: (out: boolean) => void } | null = null;
    get out(): boolean {
      return this._out;
    }
    show(): void {
      this._api?.set(true);
    }
    hide(): void {
      this._api?.set(false);
    }
    mount(): void {
      if (!this._source) {
        this._source = [...this.childNodes];
        this._source.forEach((n) => n.parentNode === this && this.removeChild(n));
      }
      const edge = peekEdge(this.str('edge', 'top'));
      const at = Math.min(1, Math.max(0, this.num('at', 0.5)));
      const reveal = Math.min(1, Math.max(0, this.num('show', 0.6)));
      const trigger = this.str('trigger', 'hover');

      const root = make('div', 'usa-toy usa-peek');
      root.dataset.edge = edge;
      root.style.setProperty('--at', String(at));
      const slot = make('span', 'usa-peek-slot');
      slot.setAttribute('aria-hidden', 'true');
      const face = toyFace();
      slot.append(face.el);
      const card = make('div', 'usa-peek-card');
      card.append(...this._source.map((n) => n.cloneNode(true)));
      root.append(slot, card);
      this.append(root);

      const size = () => slot.offsetWidth || 56;
      const group = hostSprings(this, { o: 0 }, (v) => {
        face.el.style.transform = peekTransform(edge, v.o, size(), reveal);
      });
      face.el.style.transform = peekTransform(edge, 0, size(), reveal);

      const set = (out: boolean) => {
        if (out === this._out) return;
        this._out = out;
        root.toggleAttribute('data-out', out);
        if (this.reduced) group.jump({ o: out ? 1 : 0 });
        else group.set({ o: out ? 1 : 0 }, { spring: out ? 'bouncy' : 'snappy' });
        if (!out) face.look(0, 0);
        if (out) tick(this, 6);
        this.emit('peek', { out });
      };
      this._api = { set };

      if (trigger === 'always') set(true);
      else if (trigger === 'view') this.inView((v) => v && set(true), { threshold: 0.4 });
      else {
        this.listen(root, 'pointerenter', () => set(true));
        this.listen(root, 'pointerleave', () => set(false));
        this.listen(root, 'focusin', () => set(true));
        this.listen(root, 'focusout', (e: FocusEvent) => {
          if (!root.contains(e.relatedTarget as Node | null)) set(false);
        });
      }

      // eyes on the pointer while it is out
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!this._out) return;
        const r = slot.getBoundingClientRect();
        let dx = e.clientX - (r.left + r.width / 2);
        let dy = e.clientY - (r.top + r.height / 2);
        // the buddy is turned to face out of its edge, so turn the pointer with it
        if (edge === 'bottom') [dx, dy] = [-dx, -dy];
        else if (edge === 'left') [dx, dy] = [-dy, dx];
        else if (edge === 'right') [dx, dy] = [dy, -dx];
        face.look(dx, dy);
      });

      // a blink now and then
      let timer = 0;
      let blinking: (() => void) | undefined;
      const blink = () => {
        timer = 0;
        if (this.reduced || !this.isConnected) return;
        blinking?.();
        let t0 = 0;
        blinking = onFrame((t) => {
          if (!t0) t0 = t;
          face.lid(lidAt(t - t0));
          if (t - t0 >= 160) {
            face.lid(0);
            blinking?.();
            blinking = undefined;
            timer = window.setTimeout(blink, blinkGap(Math.random()));
          }
        }, this);
      };
      if (!this.reduced) timer = window.setTimeout(blink, blinkGap(Math.random()));

      this.onCleanup(() => {
        if (timer) clearTimeout(timer);
        blinking?.();
        group.stop();
        root.remove();
        this._api = null;
        this._out = false;
      });
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
