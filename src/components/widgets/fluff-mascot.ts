import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './fluff-mascot-18.css?raw';

/**
 * A fluffy coral mascot (18.0, after 观默 @guanmo_ai, 2026-12-08): a round puff of fur with two dot eyes that breathes on
 * the page's 5.5 s clock, its fur stirring, and blinks now and then. Give it a mood and it shows it: it bounces and
 * squints happily for a right answer, sinks and droops for a wrong one, tilts and looks up while it thinks, and throws
 * its arms up to cheer. `react(mood)` shows a mood for a moment and goes back to idle; made for quiz cards and
 * onboarding. Under reduced motion it changes face without moving.
 *
 * Attributes: `mood` (`idle`, `happy`, `sad`, `think`, `cheer`; idle), `size` (px, 180), `label` (accessible name, Mascot).
 * Events: `usa:mood` ({ mood }) whenever the mood shown changes.
 * Methods: `react(mood, ms = 1600)`.
 */
export interface UsaFluffMascotElement extends UsaElement {
  react(mood: string, ms?: number): void;
}

export const FLUFF_MOODS = /*#__PURE__*/ Object.freeze(['idle', 'happy', 'sad', 'think', 'cheer'] as const);
export type FluffMood = (typeof FLUFF_MOODS)[number];

export function fluffMood(v: unknown): FluffMood {
  const s = String(v ?? '').trim().toLowerCase();
  return (FLUFF_MOODS as readonly string[]).includes(s) ? (s as FluffMood) : s === 'right' ? 'happy' : s === 'wrong' ? 'sad' : 'idle';
}

/** The fur: `n` short strokes around a circle, each a little longer or shorter (seeded, so it is the same every time). */
export function furStrokes(n = 64, r = 44, cx = 60, cy = 62): string {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.08;
    const r0 = r - 6 - rnd() * 4;
    const r1 = r + 2 + rnd() * 6;
    const bend = (rnd() - 0.5) * 0.18;
    d += `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a + bend) * r1).toFixed(1)} ${(cy + Math.sin(a + bend) * r1).toFixed(1)}`;
  }
  return d;
}

const FUR = /*#__PURE__*/ furStrokes();

export function defineFluffMascot(tag = 'usa-fluff-mascot'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FluffMascot extends Base {
    static get observedAttributes(): string[] {
      return ['mood', 'size', 'label'];
    }
    private _show: ((m: FluffMood) => void) | null = null;
    private _back: ReturnType<typeof setTimeout> | undefined;
    react(mood: string, ms = 1600): void {
      if (!this._show) return;
      clearTimeout(this._back);
      this._show(fluffMood(mood));
      this._back = setTimeout(() => this._show?.(fluffMood(this.getAttribute('mood'))), Math.max(200, ms));
    }
    changed(name: string): void {
      if (name === 'mood' && this._show) {
        clearTimeout(this._back);
        return this._show(fluffMood(this.getAttribute('mood')));
      }
      super.changed(name);
    }
    mount(): void {
      const root = make('div', 'usa-fm');
      root.style.setProperty('--fm-size', `${Math.max(80, Math.min(420, this.num('size', 180)))}px`);
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      if (this.reduced) root.toggleAttribute('data-still', true);
      root.setAttribute('role', 'img');
      const name = this.str('label', 'Mascot');
      root.innerHTML = `<svg viewBox="0 0 120 130" aria-hidden="true">
<ellipse class="usa-fm-shadow" cx="60" cy="122" rx="30" ry="4"/>
<g class="usa-fm-body">
<g class="usa-fm-arms"><path class="l" d="M22 70c-8-2-12-8-12-14"/><path class="r" d="M98 70c8-2 12-8 12-14"/></g>
<circle class="usa-fm-puff" cx="60" cy="62" r="42"/>
<path class="usa-fm-fur" d="${FUR}"/>
<g class="usa-fm-face">
<g class="usa-fm-eyes"><ellipse cx="47" cy="58" rx="4" ry="5"/><ellipse cx="73" cy="58" rx="4" ry="5"/></g>
<path class="usa-fm-happy" d="M42 59q5-6 10 0M68 59q5-6 10 0"/>
<ellipse class="usa-fm-cheek" cx="38" cy="70" rx="6" ry="3.5"/><ellipse class="usa-fm-cheek" cx="82" cy="70" rx="6" ry="3.5"/>
<path class="usa-fm-mouth" d="M55 72q5 4 10 0"/>
</g>
<g class="usa-fm-dots"><circle cx="96" cy="22" r="2.5"/><circle cx="104" cy="12" r="3.5"/></g>
</g></svg>`;
      this.append(root);
      let shown: FluffMood | null = null;
      const show = (m: FluffMood) => {
        root.dataset.mood = m;
        root.setAttribute('aria-label', `${name}: ${m}`);
        if (shown !== null && shown !== m) this.emit('mood', { mood: m });
        shown = m;
      };
      this._show = show;
      show(fluffMood(this.getAttribute('mood')));
      this.onCleanup(() => {
        clearTimeout(this._back);
        this._show = null;
        root.remove();
      });
    }
  }, { id: 'fluff-mascot-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
