import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './bunny-state-18.css?raw';

/**
 * A small grey line-art bunny for the in-between states of an app (18.0, after 观默 @guanmo_ai, 2026-12-04): it hops in
 * place with its ears flopping while something loads, its ears droop and a small grey cloud rains on it when something
 * failed, it sits and looks around on an empty list, and it jumps once with a sparkle when it worked. The line work
 * breathes on the page's 5.5 s clock. Under reduced motion it holds the pose of each state without moving.
 *
 * Attributes: `state` (`loading`, `failed`, `empty`, `success`; loading), `label` (the line under it; each state has
 * one), `size` (px, 160).
 * Events: `usa:change` ({ state }) when `state` changes after the first render.
 * Properties: `state`.
 */
export interface UsaBunnyStateElement extends UsaElement {
  state: string;
}

export const BUNNY_STATES = /*#__PURE__*/ Object.freeze(['loading', 'failed', 'empty', 'success'] as const);
export type BunnyState = (typeof BUNNY_STATES)[number];
const WORDS: Record<BunnyState, string> = { loading: 'Loading…', failed: 'Something went wrong', empty: 'Nothing here yet', success: 'All done' };

export function bunnyState(v: unknown): BunnyState {
  const s = String(v ?? '').trim().toLowerCase();
  return (BUNNY_STATES as readonly string[]).includes(s) ? (s as BunnyState) : s === 'error' ? 'failed' : s === 'done' ? 'success' : 'loading';
}

const SVG = `<svg viewBox="0 0 120 120" aria-hidden="true">
<g class="usa-bn-cloud"><path d="M36 22a9 9 0 0 1 17-4 8 8 0 0 1 13 6 7 7 0 0 1-1 14H40a8 8 0 0 1-4-16z"/><path class="usa-bn-rain" d="M44 44v6M54 46v6M64 44v6"/></g>
<g class="usa-bn-body">
<g class="usa-bn-ear usa-bn-ear-l"><path d="M50 52c-6-14-6-30 0-34 6 3 7 20 4 33"/><path class="t" d="M51 46c-3-8-3-17 0-21"/></g>
<g class="usa-bn-ear usa-bn-ear-r"><path d="M66 51c2-14 7-29 14-30 4 5-2 21-9 32"/><path class="t" d="M69 46c2-8 5-15 9-18"/></g>
<path d="M40 84c-6-22 6-34 20-34s25 10 21 30"/>
<path d="M36 96c-4-6 0-14 8-14h34c9 0 13 8 9 14z"/>
<g class="usa-bn-eyes"><circle cx="52" cy="66" r="2.3"/><circle cx="68" cy="66" r="2.3"/></g>
<g class="usa-bn-x"><path d="M49 63l6 6M55 63l-6 6M65 63l6 6M71 63l-6 6"/></g>
<path class="usa-bn-mouth" d="M57 73q3 3 6 0"/>
<path d="M80 88c6 0 9 4 7 8"/>
</g>
<path class="usa-bn-shadow" d="M38 102h48"/>
<g class="usa-bn-spark"><path d="M92 30v10M87 35h10M28 40v8M24 44h8"/></g>
</svg>`;

export function defineBunnyState(tag = 'usa-bunny-state'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BunnyStateEl extends Base {
    static get observedAttributes(): string[] {
      return ['state', 'label', 'size'];
    }
    private _last: BunnyState | null = null;
    get state(): BunnyState {
      return bunnyState(this.getAttribute('state'));
    }
    set state(v: string) {
      this.setAttribute('state', String(v));
    }
    mount(): void {
      const state = this.state;
      if (this._last && this._last !== state) this.emit('change', { state });
      this._last = state;
      const root = make('div', 'usa-bn');
      root.dataset.state = state;
      root.style.setProperty('--bn-size', `${Math.max(64, Math.min(400, this.num('size', 160)))}px`);
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      if (this.reduced) root.toggleAttribute('data-still', true);
      const word = this.hasAttribute('label') ? this.str('label', '') : WORDS[state];
      root.setAttribute('role', 'status');
      root.setAttribute('aria-label', word || WORDS[state]);
      root.innerHTML = SVG;
      if (word) {
        const w = make('span', 'usa-bn-word', word);
        w.setAttribute('aria-hidden', 'true');
        root.append(w);
      }
      this.append(root);
      this.onCleanup(() => root.remove());
    }
  }, { id: 'bunny-state-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
