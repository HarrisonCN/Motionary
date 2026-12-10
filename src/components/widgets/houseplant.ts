import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { leafDroop, linkQuietBreath, qSvg, soilAfter, soilWord } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

/**
 * A potted plant that needs you now and then. The soil dries out over `dry-hours` (sped up by `speed`, so a demo can
 * dry in a minute); below a third the leaves start to hang and turn dull, and when it is dry they go limp. Water it
 * and drops fall, the soil darkens and the leaves lift back; too much and the pot says it is soggy and drains slowly.
 * The leaves sway gently on the page breath on an 18 page and their own lap otherwise. A meter under the pot shows the
 * moisture to everyone, and a change of state (thirsty, dry, watered) is announced once. Under reduced motion nothing
 * sways or falls; the leaves still show how the plant is.
 *
 * Attributes: `moisture` (0–1.4 at the start, 0.7), `dry-hours` (hours for a wet pot to dry, 72), `speed` (1),
 * `leaves` (3–9, 7), `name` (what the plant is called, Plant), `breath` (`auto`, `page` or `own`), `disabled`,
 * `haptics`. Colours `--usa-houseplant-leaf`, `--usa-houseplant-pot`.
 * Events: `usa:water` ({ moisture }), `usa:thirsty` ({ moisture }) when it first drops below a third.
 * Properties: `moisture`, `state` (dry, thirsty, moist, wet or soggy). Methods: `water(amount?)`.
 */
export interface UsaHouseplantElement extends UsaElement {
  readonly moisture: number;
  readonly state: string;
  water(amount?: number): void;
}

export function defineHouseplant(tag = 'usa-houseplant'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Houseplant extends Base {
    static get observedAttributes(): string[] {
      return ['moisture', 'dry-hours', 'speed', 'leaves', 'name', 'breath', 'disabled', 'haptics'];
    }
    private _api: { moisture: () => number; water: (a: number) => void } | null = null;
    get moisture(): number {
      return this._api?.moisture() ?? this.num('moisture', 0.7);
    }
    get state(): string {
      return soilWord(this.moisture);
    }
    water(amount = 0.35): void {
      this._api?.water(amount);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const dryHours = Math.max(0.001, this.num('dry-hours', 72));
      const speed = Math.max(0, this.num('speed', 1));
      const count = Math.min(9, Math.max(3, Math.round(this.num('leaves', 7))));
      const name = this.str('name', 'Plant');
      let m = Math.min(1.4, Math.max(0, this.num('moisture', 0.7)));
      let word = soilWord(m);
      let last = performance.now();

      const root = make('div', 'usa-quiet usa-plant');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const stage = make('div', 'usa-plant-stage');
      const svg = qSvg('svg', { class: 'usa-plant-svg', viewBox: '0 0 150 190', 'aria-hidden': 'true' });
      const sway = qSvg('g', { class: 'usa-plant-sway' });
      sway.append(qSvg('path', { class: 'usa-plant-stem', d: 'M75 134 C74 100 77 70 75 30' }));
      for (let i = 0; i < count; i++) {
        // leaves alternate sides up the stem, smaller toward the top
        const left = i % 2 === 0;
        const y = 122 - i * (88 / count);
        const s = 1 - i / (count * 1.6);
        const len = 38 * s, wid = 14 * s;
        const d = left
          ? `M75 ${y} q${-len * 0.5} ${-wid * 1.3} ${-len} ${-wid * 0.4} q${len * 0.45} ${wid * 0.9} ${len} ${wid * 0.4}Z`
          : `M75 ${y} q${len * 0.5} ${-wid * 1.3} ${len} ${-wid * 0.4} q${-len * 0.45} ${wid * 0.9} ${-len} ${wid * 0.4}Z`;
        sway.append(qSvg('path', { class: 'usa-plant-leaf', 'data-side': left ? 'l' : 'r', d }));
      }
      const pot = qSvg('path', { class: 'usa-plant-pot', d: 'M42 132 L108 132 L100 186 L50 186 Z' });
      const rim = qSvg('rect', { class: 'usa-plant-pot', x: 38, y: 126, width: 74, height: 12, rx: 3 });
      const soil = qSvg('ellipse', { class: 'usa-plant-soil', cx: 75, cy: 128, rx: 33, ry: 4 });
      svg.append(sway, pot, rim, soil);
      stage.append(svg);
      const meter = make('div', 'usa-plant-meter');
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-label', `${name} soil moisture`);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '100');
      meter.append(make('i'));
      const row = make('div', 'usa-quiet-row');
      const btn = make('button', 'usa-quiet-pill', 'Water') as HTMLButtonElement;
      btn.type = 'button';
      btn.setAttribute('aria-label', `Water the ${name.toLowerCase()}`);
      if (disabled) btn.disabled = true;
      const note = make('span', 'usa-quiet-note');
      row.append(btn, note);
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'polite');
      root.append(stage, meter, row, status);
      this.append(root);
      linkQuietBreath(this, root, 4500);

      const words: Record<string, string> = { dry: 'Dry, needs water', thirsty: 'Thirsty', moist: 'Happy', wet: 'Just watered', soggy: 'Soggy, let it drain' };
      const draw = () => {
        const w = soilWord(m);
        root.style.setProperty('--m', String(Math.round(m * 100) / 100));
        root.style.setProperty('--droop', String(leafDroop(m)));
        root.toggleAttribute('data-thirsty', m < 0.35);
        root.toggleAttribute('data-soggy', m > 1);
        meter.setAttribute('aria-valuenow', String(Math.round(Math.min(1, m) * 100)));
        meter.setAttribute('aria-valuetext', `${Math.round(Math.min(1, m) * 100)}%, ${w}`);
        note.textContent = words[w];
        if (w !== word) {
          const was = word;
          word = w;
          if (w === 'thirsty' && (was === 'moist' || was === 'wet')) {
            status.textContent = `${name} is thirsty`;
            this.emit('thirsty', { moisture: m });
          } else if (w === 'dry') status.textContent = `${name} is dry`;
        }
      };
      const drops = () => {
        if (this.reduced) return;
        for (let i = 0; i < 6; i++) {
          const d = make('span', 'usa-plant-drop');
          d.setAttribute('aria-hidden', 'true');
          d.style.left = `${50 + Math.round(Math.random() * 44)}px`;
          d.style.animationDelay = `${i * 70}ms`;
          stage.append(d);
          setTimeout(() => d.remove(), 900 + i * 70);
        }
      };
      const water = (amount: number) => {
        if (disabled) return;
        m = Math.min(1.4, m + Math.max(0, Number.isFinite(amount) ? amount : 0.35));
        last = performance.now();
        drops();
        draw();
        tick(this, 6);
        status.textContent = m > 1 ? `${name} watered, too much: soggy` : `${name} watered`;
        this.emit('water', { moisture: Math.round(m * 100) / 100 });
      };
      this._api = { moisture: () => m, water };
      draw();

      const dryer = window.setInterval(() => {
        const t = performance.now();
        const next = soilAfter(m, t - last, dryHours, speed);
        last = t;
        if (next !== m) {
          m = next;
          draw();
        }
      }, 1000);
      this.listen(btn, 'click', () => water(0.35));

      this.onCleanup(() => {
        clearInterval(dryer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
