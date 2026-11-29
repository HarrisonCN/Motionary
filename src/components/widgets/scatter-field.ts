import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { scatterColumns, repelOffset, shockKick, settleStep, bodyAtRest, scatterTilt, type ForceBody } from './force-kit-21';
import css from './force-kit-21.css?raw';

/**
 * A field of items (icons, emoji, images) laid out in a grid that a pointer pushes away as it passes, like iron
 * filings fleeing a magnet, and a tap scatters outward from where it lands; every item is pulled back home by its own
 * damped spring, so the field settles with a soft overshoot. Enter or Space on the focused field scatters from its
 * centre. Under reduced motion the items stay in place (`usa:scatter` still fires).
 *
 * Content: each child element is one item (its clone is laid out; the item keeps its links and buttons). Attributes:
 * `columns` (default: a near-square grid), `radius` (px the pointer reaches; 96), `strength` (0–3; 1), `plain` (no
 * tile behind each item), `label` (the field's name; Scatter field), `haptics`. Size: `--usa-scatter-size`, gap:
 * `--usa-scatter-gap`. Events: `usa:scatter` ({ x, y }: px from the field's top-left). Methods: `scatter(x, y)`
 * sends a shock wave from a point of the field (default: its centre).
 */
export interface UsaScatterFieldElement extends UsaElement {
  scatter(x?: number, y?: number): void;
}

export function defineScatterField(tag = 'usa-scatter-field'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ScatterField extends Base {
    static get observedAttributes(): string[] {
      return ['columns', 'radius', 'strength', 'plain', 'label', 'haptics'];
    }
    private _source: Element[] | null = null;
    private _api: { shock: (x: number, y: number) => void; size: () => { w: number; h: number } } | null = null;
    scatter(x?: number, y?: number): void {
      const api = this._api;
      if (!api) return;
      const { w, h } = api.size();
      api.shock(Number.isFinite(x) ? (x as number) : w / 2, Number.isFinite(y) ? (y as number) : h / 2);
    }
    mount(): void {
      if (!this._source) {
        const nodes = [...this.childNodes];
        this._source = nodes.filter((x): x is Element => x.nodeType === 1);
        nodes.forEach((x) => x.parentNode === this && this.removeChild(x));
      }
      const radius = Math.min(400, Math.max(0, this.num('radius', 96)));
      const strength = Math.min(3, Math.max(0, this.num('strength', 1)));
      const name = this.str('label', 'Scatter field');

      const root = make('div', 'usa-fckit usa-scatter');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', name);
      root.tabIndex = 0;
      root.toggleAttribute('data-plain', this.flag('plain'));
      const items = this._source.map((src) => {
        const item = make('div', 'usa-scatter-item');
        item.append(src.cloneNode(true));
        return item;
      });
      root.style.setProperty('--usa-scatter-cols', String(scatterColumns(items.length, this.num('columns', NaN))));
      root.append(...items);
      this.append(root);

      const bodies: ForceBody[] = items.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      // each item's home centre in the field (layout positions: transforms do not move offsetLeft / offsetTop)
      let homes: Array<{ x: number; y: number }> = [];
      const measure = () => {
        homes = items.map((it) => ({ x: it.offsetLeft + it.offsetWidth / 2, y: it.offsetTop + it.offsetHeight / 2 }));
      };
      let pointer: { x: number; y: number } | null = null;
      const local = (e: { clientX: number; clientY: number }) => {
        const r = root.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const draw = (i: number) => {
        const b = bodies[i]!;
        const r = (v: number) => Math.round(v * 100) / 100;
        items[i]!.style.transform = b.x === 0 && b.y === 0 ? '' : `translate(${r(b.x)}px, ${r(b.y)}px) rotate(${r(scatterTilt(b.x))}deg)`;
      };

      let visible = true;
      let stop: (() => void) | undefined;
      const rest = () => {
        stop?.();
        stop = undefined;
      };
      const run = () => {
        if (stop || this.reduced || !visible) return;
        if (homes.length !== items.length) measure();
        stop = onFrame((_t, dt) => {
          let moving = false;
          for (let i = 0; i < items.length; i++) {
            const home = homes[i] ?? { x: 0, y: 0 };
            const goal = pointer ? repelOffset(home.x - pointer.x, home.y - pointer.y, radius, strength) : { x: 0, y: 0 };
            const next = settleStep(bodies[i]!, goal.x, goal.y, dt);
            if (bodyAtRest(next, goal.x, goal.y)) {
              next.x = goal.x;
              next.y = goal.y;
              next.vx = 0;
              next.vy = 0;
            } else moving = true;
            bodies[i] = next;
            draw(i);
          }
          if (!moving && !pointer) rest();
        }, this);
      };
      this.inView((v) => {
        visible = v;
        if (!v) rest();
        else if (pointer || bodies.some((b) => !bodyAtRest(b))) run();
      });

      const shock = (x: number, y: number) => {
        this.emit('scatter', { x: Math.round(x), y: Math.round(y) });
        if (this.reduced) return;
        measure();
        // the shock wave reaches about half the field (at least the pointer radius)
        const reach = Math.max(radius * 1.6, Math.hypot(root.clientWidth, root.clientHeight) * 0.55);
        for (let i = 0; i < items.length; i++) {
          const home = homes[i]!;
          const b = bodies[i]!;
          const k = shockKick(home.x + b.x - x, home.y + b.y - y, reach, strength);
          bodies[i] = { ...b, vx: b.vx + k.x, vy: b.vy + k.y };
        }
        tick(this, 12);
        run();
      };
      this._api = { shock, size: () => ({ w: root.clientWidth, h: root.clientHeight }) };

      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (this.reduced) return;
        if (!pointer) measure();
        pointer = local(e);
        run();
      });
      const leave = () => {
        if (!pointer) return;
        pointer = null;
        run();
      };
      this.listen(root, 'pointerleave', leave);
      this.listen(root, 'pointercancel', leave);
      this.listen(root, 'pointerup', (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') leave(); // a finger lifting is no longer pushing
      });
      // a tap scatters from where it lands; the item's own click (a link, a button) still happens
      this.listen(root, 'click', (e: MouseEvent) => {
        const p = e.detail === 0 && e.clientX === 0 && e.clientY === 0 ? { x: root.clientWidth / 2, y: root.clientHeight / 2 } : local(e);
        shock(p.x, p.y);
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.target !== root || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        shock(root.clientWidth / 2, root.clientHeight / 2);
      });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => measure());
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }
      this.onCleanup(() => {
        rest();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'force-kit-21', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
