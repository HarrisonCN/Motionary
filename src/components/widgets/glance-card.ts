import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { loopDelay } from './line-loops-18';
import css from './glance-card-18.css?raw';

/**
 * Watch glance cards (18.0, after 观默 @guanmo_ai, 2026-12-07): 20 small rounded-square cards in black and orange, each
 * one glance of a watch: a label, one big number and one small moving figure (a filling ring, a heartbeat line, bars, a
 * dial, a wave or a pulsing dot), all on the page's 5.5 s breath. Set `value` (and `label`, `unit`) to show your own.
 * Under reduced motion the figures hold still.
 *
 * Attributes: `name` (one of `GLANCE_CARDS`, heart), `value`, `label`, `unit`, `progress` (0…1, for ring / bars / dial),
 * `size` (px, 168).
 */
export type UsaGlanceCardElement = UsaElement;

type Kind = 'ring' | 'line' | 'bars' | 'dial' | 'wave' | 'dot';
interface Glance { label: string; value: string; unit: string; kind: Kind; p: number }

const G: Record<string, Glance> = {
  heart: { label: 'Heart', value: '72', unit: 'BPM', kind: 'line', p: 0.6 },
  steps: { label: 'Steps', value: '8,432', unit: 'of 10,000', kind: 'ring', p: 0.84 },
  timer: { label: 'Timer', value: '04:30', unit: 'left', kind: 'dial', p: 0.62 },
  weather: { label: 'Rotterdam', value: '7°', unit: 'Light rain', kind: 'wave', p: 0.4 },
  battery: { label: 'Battery', value: '68%', unit: '1 day left', kind: 'bars', p: 0.68 },
  alarm: { label: 'Alarm', value: '7:15', unit: 'tomorrow', kind: 'dot', p: 0.3 },
  workout: { label: 'Run', value: '5.2', unit: 'km', kind: 'ring', p: 0.52 },
  sleep: { label: 'Sleep', value: '7h 40', unit: 'last night', kind: 'bars', p: 0.77 },
  water: { label: 'Water', value: '6', unit: 'of 8 glasses', kind: 'wave', p: 0.75 },
  focus: { label: 'Focus', value: '25:00', unit: 'session', kind: 'dial', p: 0.25 },
  breathe: { label: 'Breathe', value: '1 min', unit: 'in, out', kind: 'dot', p: 0.5 },
  compass: { label: 'Heading', value: '214°', unit: 'SW', kind: 'dial', p: 0.59 },
  stocks: { label: 'Index', value: '+1.8%', unit: 'today', kind: 'line', p: 0.7 },
  music: { label: 'Now playing', value: '2:14', unit: 'of 3:46', kind: 'bars', p: 0.59 },
  calendar: { label: 'Next', value: '14:00', unit: 'Design review', kind: 'dot', p: 0.2 },
  sunrise: { label: 'Sunrise', value: '8:31', unit: 'in 9h', kind: 'wave', p: 0.35 },
  uv: { label: 'UV', value: '3', unit: 'Moderate', kind: 'ring', p: 0.3 },
  noise: { label: 'Noise', value: '54', unit: 'dB', kind: 'line', p: 0.54 },
  stand: { label: 'Stand', value: '9', unit: 'of 12 h', kind: 'bars', p: 0.75 },
  moon: { label: 'Moon', value: '61%', unit: 'Waxing', kind: 'ring', p: 0.61 },
};

export const GLANCE_CARDS: readonly string[] = /*#__PURE__*/ Object.freeze(Object.keys(G));

export function glanceName(v: unknown): string {
  const s = String(v ?? '').trim().toLowerCase().replace(/[^a-z]/g, '');
  return s in G ? s : s === 'breath' ? 'breathe' : 'heart';
}

export function glanceInfo(name: string): Glance {
  return { ...G[glanceName(name)] };
}

function figure(kind: Kind, p: number): string {
  const q = Math.max(0, Math.min(1, p));
  if (kind === 'ring') return `<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle class="fg" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${(q * 100).toFixed(1)} 100" transform="rotate(-90 20 20)"/></svg>`;
  if (kind === 'line') return '<svg viewBox="0 0 80 24"><path class="bg" d="M0 12h80"/><path class="fg mv" d="M0 12h18l4-8 5 16 4-12 3 4h46" pathLength="100"/></svg>';
  if (kind === 'bars') {
    const h = [0.45, 0.7, 0.55, 0.9, 0.6, 0.8, q];
    return `<svg viewBox="0 0 70 28">${h.map((v, i) => `<rect class="${i === 6 ? 'fg mv' : 'bg'}" style="--i:${i}" x="${i * 10 + 2}" y="${(28 - v * 26).toFixed(1)}" width="6" height="${(v * 26).toFixed(1)}" rx="3"/>`).join('')}</svg>`;
  }
  if (kind === 'dial') {
    const a = -120 + 240 * q;
    return `<svg viewBox="0 0 40 40"><path class="bg" d="M8.4 31.6a16 16 0 1 1 23.2 0" pathLength="100"/><path class="fg" d="M8.4 31.6a16 16 0 1 1 23.2 0" pathLength="100" stroke-dasharray="${(q * 100).toFixed(1)} 100"/><path class="hand mv" d="M20 20 20 8" style="--a:${a}deg"/></svg>`;
  }
  if (kind === 'wave') return '<svg viewBox="0 0 80 24"><path class="fg mv" d="M0 14c10-8 20-8 30 0s20 8 30 0 20-8 30 0"/><path class="bg mv2" d="M0 18c10-6 20-6 30 0s20 6 30 0 20-6 30 0"/></svg>';
  return '<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="14"/><circle class="fg dot mv" cx="20" cy="20" r="6"/></svg>';
}

export function defineGlanceCard(tag = 'usa-glance-card'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlanceCard extends Base {
    static get observedAttributes(): string[] {
      return ['name', 'value', 'label', 'unit', 'progress', 'size'];
    }
    mount(): void {
      const name = glanceName(this.getAttribute('name'));
      const g = G[name];
      const value = this.str('value', g.value);
      const label = this.str('label', g.label);
      const unit = this.str('unit', g.unit);
      const p = this.hasAttribute('progress') ? this.num('progress', g.p) : g.p;
      const root = make('div', 'usa-gc');
      root.dataset.name = name;
      root.dataset.kind = g.kind;
      root.style.setProperty('--gc-size', `${Math.max(120, Math.min(360, this.num('size', 168)))}px`);
      root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
      if (this.reduced) root.toggleAttribute('data-still', true);
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', `${label}: ${value} ${unit}`.trim());
      const top = make('span', 'usa-gc-label', label);
      const fig = make('span', 'usa-gc-fig');
      fig.innerHTML = figure(g.kind, p);
      const big = make('b', 'usa-gc-value', value);
      const small = make('span', 'usa-gc-unit', unit);
      for (const el of [top, fig, big, small]) el.setAttribute('aria-hidden', 'true');
      root.append(top, fig, big, small);
      this.append(root);
      this.onCleanup(() => root.remove());
    }
  }, { id: 'glance-card-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
