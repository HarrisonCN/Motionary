import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { lineLoopCaption, lineLoopName, lineLoopSvg, loopDelay, loopPeriod, type LineLoopName } from './line-loops-18';
import css from './line-loop-18.css?raw';

/**
 * One of 42 small looping line icons on a frosted tile, with its word underneath (Brewing, Orbiting, In flight…). Thin
 * strokes in the ink colour and one coral accent dot; the loops run on half a page breath (2.75 s) by default and every
 * tile on the page shares one clock, so a wall of them moves together. Pure CSS motion, nothing runs in script. Under
 * reduced motion the icon stands still.
 *
 * Attributes: `name` (one of `LINE_LOOPS`, default `orbiting`), `label` (the caption; defaults to the loop's word, `""`
 * hides it), `size` (tile size in px, 112), `speed` (1; 2 is twice as fast), `bare` (no tile, just the icon), `paused`.
 * Colours `--usa-line-loop-ink`, `--usa-line-loop-accent`, `--usa-line-loop-glass`.
 * Properties: `name` (the normalised loop name).
 */
export interface UsaLineLoopElement extends UsaElement {
  name: string;
}

export function defineLineLoop(tag = 'usa-line-loop'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class LineLoop extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'label', 'size', 'speed', 'bare', 'paused'];
    }
    get name(): LineLoopName {
      return lineLoopName(this.getAttribute('name'));
    }
    set name(v: string) {
      this.setAttribute('name', String(v));
    }
    mount(): void {
      const name = this.name;
      const root = make('div', 'usa-ll');
      root.dataset.name = name;
      const size = Math.max(40, Math.min(400, this.num('size', 112)));
      root.style.setProperty('--ll-size', `${size}px`);
      const period = loopPeriod(this.num('speed', 1));
      root.style.setProperty('--p', `${period}ms`);
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0, period * 2)}ms`);
      if (this.flag('bare')) root.toggleAttribute('data-bare', true);
      if (this.flag('paused')) root.toggleAttribute('data-paused', true);
      if (this.reduced) root.toggleAttribute('data-still', true);
      root.innerHTML = lineLoopSvg(name);
      const cap = this.hasAttribute('label') ? this.str('label', '') : lineLoopCaption(name);
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', cap || lineLoopCaption(name));
      if (cap) {
        const c = make('span', 'usa-ll-cap', cap);
        c.setAttribute('aria-hidden', 'true');
        root.append(c);
      }
      this.append(root);
      this.onCleanup(() => root.remove());
    }
  }, { id: 'line-loop-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
