import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { parseLines, seeded, tossRest, tossStart, tossStep, type TossTile } from './toy-kit-24';
import css from './toy-kit-24.css?raw';

/**
 * A box that icon tiles are tossed into: they fall in from above one after another, bounce off the walls and the floor,
 * tumble and settle in a heap at whatever tilt they landed. Tap a tile to flick it back up; "Toss again" throws the
 * whole set in afresh. Tiles are `button`s named after what they show. The toss starts when the box scrolls into view
 * (or at once with `trigger="load"`). Under reduced motion the tiles simply lie in a row on the floor.
 *
 * Attributes: `items` (the tiles, split at `|`; emoji or short words), `seed` (a number for the same toss every time),
 * `trigger` (view | load; view), `label` (the box's name; Tiles), `again-label` (Toss again), `haptics`.
 * Size: `--usa-toss-height`, `--usa-tile-size`; colour: `--usa-tile-bg`.
 * Events: `usa:toss` ({ count }) when a toss starts, `usa:land` ({ count }) when every tile has settled,
 * `usa:flick` ({ index, item }). Property: `settled`. Methods: `toss()`, `flick(index)`.
 */
export interface UsaTileTossElement extends UsaElement {
  readonly settled: boolean;
  toss(): void;
  flick(index: number): void;
}

const ITEMS = '🎨|🎵|📷|✏️|🎬|💡';

export function defineTileToss(tag = 'usa-tile-toss'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TileToss extends Base {
    static get observedAttributes(): string[] {
      return ['items', 'seed', 'trigger', 'label', 'again-label', 'haptics'];
    }
    private _api: { toss: () => void; flick: (i: number) => void; settled: () => boolean } | null = null;
    get settled(): boolean {
      return this._api?.settled() ?? false;
    }
    toss(): void {
      this._api?.toss();
    }
    flick(index: number): void {
      this._api?.flick(index);
    }
    mount(): void {
      const items = parseLines(this.str('items', ITEMS));
      const seedAttr = this.getAttribute('seed');
      const seed = seedAttr !== null && Number.isFinite(Number(seedAttr)) ? Number(seedAttr) : 0;

      const root = make('div', 'usa-toy usa-toss');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Tiles'));
      const again = make('button', 'usa-toss-again', this.str('again-label', 'Toss again')) as HTMLButtonElement;
      again.type = 'button';
      const tiles = items.map((text) => {
        const b = make('button', 'usa-toss-tile', text) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('aria-label', text);
        return b;
      });
      root.append(...tiles, again);
      this.append(root);

      let W = 0;
      let H = 0;
      let S = 56;
      const measure = () => {
        W = root.clientWidth || W || 320;
        H = root.clientHeight || H || 200;
        S = tiles[0]?.offsetWidth || S;
      };
      measure();

      let state: TossTile[] = items.map((_, i) => tossRest(i, items.length, W, H, S));
      const draw = () =>
        state.forEach((t, i) => {
          tiles[i].style.transform = `translate(${t.x - S / 2}px, ${t.y - S / 2}px) rotate(${t.a}deg)`;
        });

      let stop: (() => void) | undefined;
      let landed = true;
      const run = () => {
        if (stop) return;
        let last = 0;
        stop = onFrame((t) => {
          const dt = last ? t - last : 16;
          last = t;
          state = state.map((s) => tossStep(s, dt, W, H, S));
          draw();
          if (state.every((s) => s.rest)) {
            stop?.();
            stop = undefined;
            if (!landed) {
              landed = true;
              this.emit('land', { count: items.length });
            }
          }
        }, this);
      };

      let round = 0;
      const toss = () => {
        measure();
        if (this.reduced) {
          state = items.map((_, i) => tossRest(i, items.length, W, H, S));
          draw();
          this.emit('toss', { count: items.length });
          this.emit('land', { count: items.length });
          return;
        }
        const rnd = seed ? seeded(seed + round * 7919) : Math.random;
        round++;
        state = items.map((_, i) => tossStart(i, items.length, W, S, rnd));
        landed = false;
        draw();
        run();
        tick(this, 6);
        this.emit('toss', { count: items.length });
      };
      const flick = (i: number) => {
        const t = state[i];
        if (!t) return;
        if (!this.reduced) {
          const side = t.x < W / 2 ? 1 : -1;
          state[i] = { ...t, vy: -(700 + Math.random() * 300), vx: side * (80 + Math.random() * 140), va: side * 540, rest: false };
          landed = false;
          run();
        }
        tick(this, 6);
        this.emit('flick', { index: i, item: items[i] });
      };
      this._api = { toss, flick: (i) => flick(Math.floor(Number(i))), settled: () => state.every((s) => s.rest) };

      tiles.forEach((b, i) => this.listen(b, 'click', () => flick(i)));
      this.listen(again, 'click', () => toss());

      draw();
      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        toss();
      };
      if (this.str('trigger', 'view') === 'load' || this.reduced) start();
      else this.inView((v) => v && start(), { threshold: 0.3 });

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          const was = { W, H };
          measure();
          if (was.W === W && was.H === H) return;
          // keep everything inside the new box; settled tiles drop to the new floor
          state = state.map((s, i) => (s.rest ? { ...tossRest(i, items.length, W, H, S), a: s.a, x: Math.min(W - S / 2, Math.max(S / 2, s.x)) } : s));
          draw();
        });
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }

      this.onCleanup(() => {
        stop?.();
        stop = undefined;
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
