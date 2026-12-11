import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './light-study-18.css?raw';

export const LIGHT_STUDIES = /*#__PURE__*/ Object.freeze(['capsules', 'toolbar', 'route', 'scan-type', 'waveform'] as const);
export type LightStudyName = (typeof LIGHT_STUDIES)[number];

const ICONS = [
  ['Select', 'M5 3l13 8-6 1.5L9 19z'],
  ['Pen', 'M4 20l4-1 10-10-3-3L5 16zM14 6l3 3'],
  ['Shapes', 'M4 4h7v7H4zM17.5 7.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M7.5 14l4 6h-8z'],
  ['Text', 'M5 6V4h14v2M12 4v16M9 20h6'],
  ['Comment', 'M4 5h16v11H9l-5 4z'],
];

/**
 * Five small studies of light moving on black, one per `name`: `capsules` (three neon pills with a light running
 * round each rim), `toolbar` (a dark toolbar whose edge catches a light that circles it; its buttons are real toggles),
 * `route` (a path between stops with a light travelling along it), `scan-type` (a word that a scanning line lights as
 * it passes) and `waveform` (bars that brighten as a light sweeps across). Everything moves on the page breath (5.5 s)
 * and shares the page clock. Under reduced motion the lights hold still.
 *
 * Attributes: `name` (one of `LIGHT_STUDIES`, default `capsules`), `text` (the pill words, `|`-separated, or the
 * scanned word), `caption` (the small label; defaults to the study's name, `""` hides it).
 * Colours `--usa-light-study-hot`, `--usa-light-study-ink`, `--usa-light-study-bg`.
 * Events: `usa:change` ({ tool }) when a toolbar button is chosen.
 */
export interface UsaLightStudyElement extends UsaElement {}

export function defineLightStudy(tag = 'usa-light-study'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class LightStudy extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'text', 'caption'];
    }
    mount(): void {
      const raw = String(this.getAttribute('name') ?? '').toLowerCase();
      const name: LightStudyName = (LIGHT_STUDIES as readonly string[]).includes(raw) ? (raw as LightStudyName) : 'capsules';
      const root = make('div', 'usa-ls');
      root.dataset.name = name;
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      let stop: (() => void) | null = null;
      let tickFn: ((t: number) => void) | null = null;
      if (name === 'capsules') {
        const box = make('div', 'usa-ls-caps');
        for (const w of this.str('text', 'Thinking|Listening|Ready').split('|').slice(0, 5)) box.append(make('span', 'usa-ls-pill usa-ls-rim', w));
        root.append(box);
      } else if (name === 'toolbar') {
        const bar = make('div', 'usa-ls-bar usa-ls-rim');
        bar.setAttribute('role', 'toolbar');
        bar.setAttribute('aria-label', 'Tools');
        const btns = ICONS.map(([label, d], i) => {
          const b = make('button', '') as HTMLButtonElement;
          b.type = 'button';
          b.setAttribute('aria-label', label);
          b.setAttribute('aria-pressed', String(i === 0));
          b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
          this.listen(b, 'click', () => {
            btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            this.emit('change', { tool: label });
          });
          bar.append(b);
          return b;
        });
        root.append(bar);
      } else if (name === 'route') {
        const d = 'M20 120 C 70 120, 70 40, 130 50 S 200 130, 250 90 S 300 30, 300 30';
        root.insertAdjacentHTML('beforeend', `<svg class="usa-ls-route" viewBox="0 0 320 150" fill="none" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path class="bg" d="${d}"/><path class="go" d="${d}" pathLength="1"/><circle cx="20" cy="120" r="5"/><circle cx="130" cy="50" r="4"/><circle cx="250" cy="90" r="4"/><circle class="end" cx="300" cy="30" r="5"/></svg>`);
      } else if (name === 'scan-type') {
        const word = this.str('text', 'Motion');
        const t = make('div', 'usa-ls-type', word);
        const lit = make('span', '', word);
        lit.setAttribute('aria-hidden', 'true');
        t.append(lit, make('i', ''));
        root.append(t);
        tickFn = (ms) => t.style.setProperty('--x', `${(((ms % 5500) / 5500) * 136 - 18).toFixed(1)}%`);
        tickFn(1800);
      } else {
        const wave = make('div', 'usa-ls-wave');
        const bars = Array.from({ length: 36 }, (_, i) => {
          const b = make('b', '');
          b.style.setProperty('--h', (0.25 + 0.75 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.19))).toFixed(2));
          wave.append(b);
          return b;
        });
        root.append(wave);
        tickFn = (ms) => {
          const x = ((ms % 5500) / 5500) * 46 - 5;
          bars.forEach((b, i) => {
            const l = Math.max(0, 1 - Math.abs(i - x) / 5);
            b.style.setProperty('--l', l.toFixed(2));
            b.toggleAttribute('data-hot', l > 0.9);
          });
        };
        tickFn(2000);
      }
      const cap = this.hasAttribute('caption') ? this.str('caption', '') : name.replace('-', ' ');
      if (cap) root.append(make('span', 'usa-ls-cap', cap));
      root.setAttribute('role', name === 'toolbar' ? 'group' : 'img');
      root.setAttribute('aria-label', name === 'scan-type' ? this.str('text', 'Motion') : cap || name);
      this.append(root);
      if (tickFn && !this.reduced) {
        const fn = tickFn;
        this.inView((on) => {
          stop?.();
          stop = on ? onFrame((t: number) => fn(t), root) : null;
        });
      }
      this.onCleanup(() => {
        stop?.();
        root.remove();
      });
    }
  }, { id: 'light-study-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
