import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { clockDigits, nixieCells, nixieRoll } from './gadget-kit-26';
import css from './gadget-kit-26.css?raw';

/**
 * A row of nixie tubes: each glass holds all ten digits stacked behind one another and lights one in warm neon. When the
 * number changes, every tube that changes flicks through the digits in between for a moment before it settles, a
 * little after the tube to its left. Give it a `value` (digits, with `:` and `.` as small neon dots), or `clock` to
 * show the time. It is an image whose name is the number (or the label and the number); the tubes themselves are
 * hidden from screen readers. Under reduced motion the digits change at once.
 *
 * Attributes: `value`, `clock` (shows the time, ticking every second), `hide-seconds`, `hour12`, `label` (said before
 * the number), `roll` (ms a change flicks for; 320).
 * Size: `--usa-nixie-size`, `--usa-nixie-gap`; colours `--usa-nixie-glow`, `--usa-nixie-core`.
 * Events: `usa:change` ({ value }) when the shown value changes.
 * Property: `value` (read and write; setting it rolls the digits rather than rebuilding the tubes).
 */
export interface UsaNixieTubeElement extends UsaElement {
  value: string;
}

export function defineNixieTube(tag = 'usa-nixie-tube'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class NixieTube extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'clock', 'hide-seconds', 'hour12', 'label', 'roll'];
    }
    private _api: { set: (v: string) => void; value: () => string } | null = null;
    get value(): string {
      return this._api?.value() ?? this.str('value');
    }
    set value(v: string) {
      if (this._api) this._api.set(String(v ?? ''));
      else this.setAttribute('value', String(v ?? ''));
    }
    changed(name: string): void {
      // a new value rolls the digits on the tubes there are; anything else rebuilds them
      if (name === 'value' && this._api && !this.flag('clock')) this._api.set(this.str('value'));
      else super.changed(name);
    }
    mount(): void {
      const clock = this.flag('clock');
      const secs = !this.flag('hide-seconds');
      const h12 = this.flag('hour12');
      const rollMs = Math.max(0, this.num('roll', 320));
      const label = this.str('label');

      const root = make('div', 'usa-gadget usa-nixie');
      root.setAttribute('role', 'img');
      this.append(root);

      type Cell = { kind: 'digit'; el: HTMLElement; digits: HTMLElement[]; lit: number } | { kind: 'sep'; el: HTMLElement; ch: string };
      let cells: Cell[] = [];
      let value = '';
      let layout = '\u0000';
      const build = (chars: string[]) => {
        root.replaceChildren();
        cells = chars.map((c) => {
          if (c === ':' || c === '.') {
            const el = make('span', 'usa-nixie-sep');
            if (c === '.') el.toggleAttribute('data-dot', true);
            for (let i = 0; i < (c === ':' ? 2 : 1); i++) el.append(make('i'));
            el.setAttribute('aria-hidden', 'true');
            root.append(el);
            return { kind: 'sep', el, ch: c } as Cell;
          }
          const el = make('span', 'usa-nixie-tube');
          el.setAttribute('aria-hidden', 'true');
          // the cathodes stand one behind another; 1 is at the front and 0 at the back, as in the real tubes
          const digits = Array.from({ length: 10 }, (_, d) => make('span', 'usa-nixie-digit', String(d)));
          [1, 6, 2, 7, 5, 0, 4, 9, 8, 3].reverse().forEach((d) => el.append(digits[d]));
          root.append(el);
          return { kind: 'digit', el, digits, lit: -1 } as Cell;
        });
      };
      const light = (c: Cell, d: number) => {
        if (c.kind !== 'digit' || c.lit === d) return;
        if (c.lit >= 0) c.digits[c.lit].removeAttribute('data-on');
        if (d >= 0) c.digits[d].setAttribute('data-on', '');
        c.lit = d;
      };
      const name = () => root.setAttribute('aria-label', `${label ? `${label} ` : ''}${value}`.trim());

      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const set = (next: string, quiet = false) => {
        const chars = nixieCells(next);
        const shape = chars.map((c) => (c === ':' || c === '.' ? c : 'd')).join('');
        const same = shape === layout;
        layout = shape;
        const prev = value;
        value = next;
        name();
        stopLoop();
        if (!same) build(chars);
        const targets = chars.map((c) => (/[0-9]/.test(c) ? Number(c) : -1));
        if (!same || this.reduced || rollMs === 0) {
          cells.forEach((c, i) => light(c, targets[i]));
        } else {
          // tubes that change flick through the digits between, each a little after the one to its left
          const from = cells.map((c) => (c.kind === 'digit' ? c.lit : -1));
          let t0 = 0;
          loop = onFrame((t) => {
            if (!t0) t0 = t;
            let done = true;
            let k = 0;
            cells.forEach((c, i) => {
              if (c.kind !== 'digit') return;
              const to = targets[i];
              if (to < 0 || from[i] < 0 || from[i] === to) return light(c, to);
              const s = t - t0 - k++ * 40;
              if (s < 0) return void (done = false);
              const d = nixieRoll(from[i], to, s, rollMs);
              light(c, d);
              if (s < rollMs) done = false;
            });
            if (done) stopLoop();
          }, this);
        }
        if (!quiet && prev !== next) this.emit('change', { value: next });
      };

      this._api = { set: (v: string) => set(v), value: () => value };
      let timer = 0;
      if (clock) {
        const now = () => clockDigits(new Date(), secs, h12);
        set(now(), true);
        // tick on the turn of each second
        const next = () => {
          timer = window.setTimeout(() => {
            set(now());
            next();
          }, 1000 - (Date.now() % 1000) + 5);
        };
        next();
      } else set(this.str('value'), true);

      this.onCleanup(() => {
        stopLoop();
        clearTimeout(timer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'gadget-kit-26', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
