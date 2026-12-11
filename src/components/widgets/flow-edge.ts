import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './flow-edge-18.css?raw';

/**
 * Iridescent edge light (18.0, after 观默 @guanmo_ai's "First Cut" editor, 2026-12-06): wrap any panel and a thin
 * band of colour — violet, blue, mint, peach — runs around its edge with a soft bloom outside it, the way an app shows
 * that something is working on this panel. The band travels once around every 5.5 s and swells with the page's breath;
 * turn it off with `idle` and it fades out. Your content stays as it is, inside.
 * Under reduced motion the band stands still and only the glow shows.
 *
 * Attributes: `idle` (no light), `radius` (px, 22), `width` (band width in px, 2), `glow` (0…1, .6),
 * `colors` (`|`-separated CSS colours).
 */
export type UsaFlowEdgeElement = UsaElement;

export function defineFlowEdge(tag = 'usa-flow-edge'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FlowEdge extends Base {
    static get observedAttributes(): string[] {
      return ['idle', 'radius', 'width', 'glow', 'colors'];
    }
    private _root: HTMLElement | null = null;
    changed(name: string): void {
      if (name === 'idle' && this._root) return void this._root.toggleAttribute('data-idle', this.flag('idle'));
      super.changed(name);
    }
    mount(): void {
      const root = make('div', 'usa-fe');
      const own = Array.from(this.childNodes);
      const body = make('div', 'usa-fe-body');
      body.append(...own);
      const colors = this.str('colors', '#a78bfa|#60a5fa|#5eead4|#fdba74|#f472b6').split('|').map((c) => c.trim()).filter(Boolean);
      const stops = [...colors, colors[0]].join(', ');
      root.style.setProperty('--fe-colors', stops);
      root.style.setProperty('--fe-r', `${Math.max(0, this.num('radius', 22))}px`);
      root.style.setProperty('--fe-w', `${Math.max(1, Math.min(8, this.num('width', 2)))}px`);
      root.style.setProperty('--fe-glow', String(Math.max(0, Math.min(1, this.num('glow', 0.6)))));
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      root.toggleAttribute('data-idle', this.flag('idle'));
      if (this.reduced) root.toggleAttribute('data-still', true);
      const ring = make('span', 'usa-fe-ring');
      const bloom = make('span', 'usa-fe-bloom');
      ring.setAttribute('aria-hidden', 'true');
      bloom.setAttribute('aria-hidden', 'true');
      root.append(bloom, ring, body);
      this.append(root);
      this._root = root;
      this.onCleanup(() => {
        this._root = null;
        // hand the content back so a re-mount (attribute change) keeps it
        this.append(...Array.from(body.childNodes));
        root.remove();
      });
    }
  }, { id: 'flow-edge-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
