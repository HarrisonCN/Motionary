import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { peelCorner, peelDrag, peelShapes } from './toy-kit-24';
import css from './toy-kit-24.css?raw';

/**
 * A card like a sticker whose corner lifts a little when you point at it. Drag that corner (or press it) and the card
 * peels back along a 45° crease, the folded flap lying over the face and the card's back showing through the gap; let
 * go past the middle and it stays peeled, short of it and it springs flat again. The first child is the face, the
 * second the back. The corner is a toggle `button` (`aria-pressed`), and the back can't be reached until it is peeled.
 * Under reduced motion it peels and flattens without springing.
 *
 * Attributes: `corner` (tl | tr | bl | br; br), `depth` (how far it peels, as a share of the shorter side; 0.55),
 * `peeled` (start peeled), `label` (the corner button's name; Peel back), `feel`, `haptics`.
 * Colours: `--usa-peel-front`, `--usa-peel-back`, `--usa-peel-back-ink`, `--usa-peel-flap`.
 * Events: `usa:change` ({ peeled }). Property: `peeled`. Method: `toggle(force?)`.
 */
export interface UsaPeelCardElement extends UsaElement {
  readonly peeled: boolean;
  toggle(force?: boolean): void;
}

const FOLD_DIR: Record<string, string> = { br: '315deg', bl: '45deg', tr: '225deg', tl: '135deg' };

export function definePeelCard(tag = 'usa-peel-card'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PeelCard extends Base {
    static get observedAttributes(): string[] {
      return ['corner', 'depth', 'peeled', 'label', 'feel', 'haptics'];
    }
    private _source: Element[] | null = null;
    private _peeled: boolean | null = null;
    private _toggle: ((force?: boolean) => void) | null = null;
    get peeled(): boolean {
      return this._peeled ?? this.flag('peeled');
    }
    toggle(force?: boolean): void {
      this._toggle?.(force);
    }
    mount(): void {
      if (!this._source) {
        this._source = [...this.children];
        [...this.childNodes].forEach((n) => this.removeChild(n));
      }
      if (this._peeled === null) this._peeled = this.flag('peeled');
      const corner = peelCorner(this.str('corner', 'br'));
      const depth = Math.min(1, Math.max(0.1, this.num('depth', 0.55)));

      const root = make('div', 'usa-toy usa-peel');
      root.dataset.corner = corner;
      const back = make('div', 'usa-peel-back');
      const front = make('div', 'usa-peel-front');
      const [face, rear] = this._source;
      if (face) front.append(face.cloneNode(true));
      if (rear) back.append(rear.cloneNode(true));
      const fold = make('span', 'usa-peel-fold');
      fold.setAttribute('aria-hidden', 'true');
      const flap = make('span', 'usa-peel-flap');
      flap.style.setProperty('--fold-dir', FOLD_DIR[corner]);
      fold.append(flap);
      const tab = make('button', 'usa-peel-tab') as HTMLButtonElement;
      tab.type = 'button';
      tab.setAttribute('aria-label', this.str('label', 'Peel back'));
      root.append(back, front, fold, tab);
      this.append(root);

      let w = 0;
      let h = 0;
      const measure = () => {
        w = front.offsetWidth || w || 280;
        h = front.offsetHeight || h || 160;
      };
      measure();
      const full = () => Math.min(w, h) * depth;
      const draw = (d: number) => {
        const s = peelShapes(corner, w, h, d);
        front.style.clipPath = d > 0.5 ? s.front : '';
        flap.style.clipPath = s.flap;
        fold.style.visibility = d > 0.5 ? '' : 'hidden';
      };

      let hover = false;
      let dragging = false;
      const rest = () => (this._peeled ? full() : this.reduced ? 0 : hover ? 14 : 6);
      const group = hostSprings(this, { d: 0 }, (v) => draw(Math.max(0, v.d)));
      group.jump({ d: rest() });
      draw(rest());

      const sync = () => {
        tab.setAttribute('aria-pressed', String(!!this._peeled));
        root.toggleAttribute('data-peeled', !!this._peeled);
        back.toggleAttribute('inert', !this._peeled);
        if (this._peeled) back.removeAttribute('aria-hidden');
        else back.setAttribute('aria-hidden', 'true');
      };
      sync();
      const settle = () => {
        if (this.reduced) group.jump({ d: rest() });
        else group.set({ d: rest() }, { spring: this._peeled ? 'bouncy' : 'jelly' });
      };
      const setPeeled = (on: boolean) => {
        const was = !!this._peeled;
        this._peeled = on;
        sync();
        settle();
        if (was !== on) {
          tick(this, 8);
          this.emit('change', { peeled: on });
        }
      };
      this._toggle = (force?: boolean) => setPeeled(typeof force === 'boolean' ? force : !this._peeled);

      this.listen(root, 'pointerenter', () => {
        hover = true;
        if (!dragging && !this.reduced) settle();
      });
      this.listen(root, 'pointerleave', () => {
        hover = false;
        if (!dragging && !this.reduced) settle();
      });

      // drag the corner; a press without a real drag toggles
      let from: { x: number; y: number; d: number } | null = null;
      let moved = false;
      this.listen(tab, 'pointerdown', (e: PointerEvent) => {
        if (e.button !== 0) return;
        measure();
        from = { x: e.clientX, y: e.clientY, d: this._peeled ? full() : 0 };
        moved = false;
        dragging = true;
        tab.setPointerCapture?.(e.pointerId);
      });
      this.listen(tab, 'pointermove', (e: PointerEvent) => {
        if (!from) return;
        const dx = e.clientX - from.x;
        const dy = e.clientY - from.y;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        moved = true;
        const pull = peelDrag(corner, dx, dy) - peelDrag(corner, -dx, -dy);
        const d = Math.min(full() * 1.15, Math.max(0, from.d + pull));
        group.jump({ d });
      });
      const end = () => {
        if (!from) return;
        dragging = false;
        from = null;
        if (!moved) return; // the click that follows toggles
        const v = group.get('d');
        setPeeled(v > full() / 2);
      };
      this.listen(tab, 'pointerup', end);
      this.listen(tab, 'pointercancel', end);
      this.listen(tab, 'click', (e: MouseEvent) => {
        if (moved) {
          moved = false;
          e.preventDefault();
          return;
        }
        setPeeled(!this._peeled);
      });

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          measure();
          group.jump({ d: rest() });
          draw(rest());
        });
        ro.observe(front);
        this.onCleanup(() => ro.disconnect());
      }

      this.onCleanup(() => {
        group.stop();
        root.remove();
        this._toggle = null;
      });
    }
    changed(name: string): void {
      if (name === 'peeled') this._peeled = this.flag('peeled');
      super.changed(name);
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
