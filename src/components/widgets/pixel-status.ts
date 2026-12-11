import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import { pixelFrame, pixelState, pixelWord, type PixelState } from './pixel-status-kit-18';
import css from './pixel-status-18.css?raw';

/**
 * An agent status label: a 7 × 7 pixel glyph that animates for the state (a spinning ring for Thinking, a lens going
 * round for Searching, bars for Analyzing, a check drawing itself for Done…), the word with a light running across it,
 * and three blinking dots. 12 states. Change `state` and the glyph swaps in place. Under reduced motion the glyph and the
 * word hold still.
 *
 * Attributes: `state` (one of `PIXEL_STATES`, default `thinking`), `label` (the word; defaults to the state's),
 * `pixel` (pixel size in px, 3), `bare` (no pill).
 * Colours `--usa-pixel-status-ink`, `--usa-pixel-status-accent`, `--usa-pixel-status-done`, `--usa-pixel-status-bg`.
 * Events: `usa:change` ({ state }) when `state` changes after the first render.
 * Properties: `state`.
 */
export interface UsaPixelStatusElement extends UsaElement {
  state: string;
}

export function definePixelStatus(tag = 'usa-pixel-status'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PixelStatus extends Base {
    static get observedAttributes(): string[] {
      return ['state', 'label', 'pixel', 'bare'];
    }
    private _last: PixelState | null = null;
    get state(): PixelState {
      return pixelState(this.getAttribute('state'));
    }
    set state(v: string) {
      this.setAttribute('state', String(v));
    }
    mount(): void {
      const state = this.state;
      if (this._last && this._last !== state) this.emit('change', { state });
      this._last = state;
      const root = make('div', 'usa-px');
      root.dataset.state = state;
      root.style.setProperty('--px-dot', `${Math.max(1, Math.min(12, this.num('pixel', 3)))}px`);
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0, 2750)}ms`);
      if (this.flag('bare')) root.toggleAttribute('data-bare', true);
      const word = this.str('label', pixelWord(state));
      root.setAttribute('role', 'status');
      root.setAttribute('aria-label', word);
      const grid = make('span', 'usa-px-grid');
      grid.setAttribute('aria-hidden', 'true');
      const cells = Array.from({ length: 49 }, () => grid.appendChild(document.createElement('i')));
      const w = make('span', 'usa-px-word', word);
      w.setAttribute('aria-hidden', 'true');
      const dots = make('span', 'usa-px-dots');
      dots.setAttribute('aria-hidden', 'true');
      dots.append(document.createElement('b'), document.createElement('b'), document.createElement('b'));
      root.append(grid, w, dots);
      this.append(root);
      let shown = -1;
      const paint = (f: number) => {
        if (f === shown) return;
        shown = f;
        const v = pixelFrame(state, f);
        for (let i = 0; i < 49; i++) cells[i].style.setProperty('--v', v[i].toFixed(2));
      };
      const start = typeof performance !== 'undefined' ? performance.now() : 0;
      paint(state === 'done' && this.reduced ? 99 : 0);
      let stop: (() => void) | null = null;
      if (!this.reduced)
        this.inView((on) => {
          stop?.();
          stop = on ? onFrame((t: number) => paint(Math.floor((t - start) / 100)), root) : null;
        });
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'pixel-status-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
