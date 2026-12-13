import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseStops, TRAIL, trailPoint, stopAt, fclamp, el, svgOf, liveNote, fieldPress, fieldFollow } from './field-kit-18';
import css from './field-kit-18.css?raw';

/**
 * A trail map that works as a stepper: the stops of a walk sit along a dotted path, and a walker moves from one to the
 * next along the path itself (by length, not in a straight line) on `spring.alive`, then stands still. Next and Back
 * step through them, any stop can be picked directly, and the arrow keys move between the stops. The walked part of the
 * path is drawn solid. Reaching the last stop says so.
 *
 * Attributes: `stops` (comma-separated names, 2–9: "Start, Bridge, Lake, Summit"), `value` (index of the current stop,
 * 0), `label` (Trail), `disabled`, `haptics`. Colours `--usa-trail-map-path`, `--usa-trail-map-walker`.
 * Events: `usa:change` ({ index, stop }), `usa:arrive` ({ stop }). Property: `value`. Methods: `next()`, `back()`.
 */
export interface UsaTrailMapElement extends UsaElement {
  value: number;
  next(): void;
  back(): void;
}

export function defineTrailMap(tag = 'usa-trail-map'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TrailMap extends Base {
    static get observedAttributes(): string[] {
      return ['stops', 'value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; go: (i: number, emit: boolean) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 0)));
    }
    set value(n: number) {
      if (this._api) this._api.go(n, false);
      else this.setAttribute('value', String(n));
    }
    next(): void {
      this._api?.go(this.value + 1, true);
    }
    back(): void {
      this._api?.go(this.value - 1, true);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Trail');
      const stops = parseStops(this.getAttribute('stops'));
      const n = stops.length;
      let i = fclamp(Math.round(this.num('value', 0)), 0, n - 1);
      const root = el('div', 'usa-field usa-trail-map');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label);
      if (disabled) root.toggleAttribute('data-disabled', true);
      const map = el('div', 'usa-trail-map-map');
      const d = 'M' + TRAIL.map((p) => p.join(' ')).join(' L');
      const art = svgOf(`<path class="ground" d="M0 140 L0 96 C40 84 70 60 110 70 S190 104 230 60 S290 20 320 18 L320 140 Z"/>` +
        `<path class="trail" d="${d}"/><path class="walked" d="${d}" pathLength="1"/><circle class="walker" r="6"/>`, 'usa-trail-map-art', '0 0 320 140');
      const walked = art.querySelector('.walked') as SVGPathElement;
      const walker = art.querySelector('.walker') as SVGCircleElement;
      const list = el('ol', 'usa-trail-map-stops');
      const buttons = stops.map((name, k) => {
        const li = el('li');
        const [x, y] = trailPoint(stopAt(k, n));
        li.style.setProperty('--x', `${(x / 320) * 100}%`);
        li.style.setProperty('--y', `${(y / 140) * 100}%`);
        const b = el('button', 'usa-trail-map-stop') as HTMLButtonElement;
        b.type = 'button';
        b.disabled = disabled;
        b.append(el('span', 'usa-trail-map-dot'), el('span', 'usa-trail-map-name', name));
        b.setAttribute('aria-label', `${k + 1} of ${n}: ${name}`);
        li.append(b);
        list.append(li);
        return b;
      });
      map.append(art, list);
      const row = el('div', 'usa-field-row');
      const back = el('button', 'usa-field-btn usa-trail-map-back', 'Back') as HTMLButtonElement;
      const fwd = el('button', 'usa-field-btn usa-trail-map-next', 'Next') as HTMLButtonElement;
      for (const b of [back, fwd]) b.type = 'button';
      const read = el('span', 'usa-field-read');
      row.append(back, read, fwd);
      const status = liveNote();
      root.append(map, row, status);
      this.append(root);

      const walk = fieldFollow(this, (f) => {
        const [x, y] = trailPoint(f);
        walker.setAttribute('cx', String(x));
        walker.setAttribute('cy', String(y));
        walked.style.strokeDasharray = `${Math.round(fclamp(f, 0, 1) * 1000) / 1000} 1`;
      }, stopAt(i, n));
      const draw = () => {
        buttons.forEach((b, k) => {
          if (k === i) b.setAttribute('aria-current', 'step');
          else b.removeAttribute('aria-current');
          b.toggleAttribute('data-passed', k < i);
          b.tabIndex = k === i ? 0 : -1;
        });
        back.disabled = disabled || i <= 0;
        fwd.disabled = disabled || i >= n - 1;
        read.textContent = `${i + 1} / ${n} · ${stops[i]}`;
      };
      const go = (k: number, emit: boolean) => {
        const next = fclamp(Math.round(k), 0, n - 1);
        if (next === i || disabled) return;
        i = next;
        walk.to(stopAt(i, n));
        draw();
        tick(this, 6);
        if (!emit) return;
        status.textContent = i === n - 1 ? `Arrived: ${stops[i]}` : `${stops[i]}, stop ${i + 1} of ${n}`;
        this.emit('change', { index: i, stop: stops[i] });
        if (i === n - 1) this.emit('arrive', { stop: stops[i] });
      };
      this._api = { v: () => i, go };
      draw();

      fieldPress(this, '.usa-field-btn, .usa-trail-map-stop');
      this.listen(back, 'click', () => go(i - 1, true));
      this.listen(fwd, 'click', () => go(i + 1, true));
      buttons.forEach((b, k) => this.listen(b, 'click', () => go(k, true)));
      this.listen(list, 'keydown', (e: KeyboardEvent) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        const to = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? i + d : null;
        if (to === null) return;
        e.preventDefault();
        go(to, true);
        buttons[i].focus();
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'field-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
