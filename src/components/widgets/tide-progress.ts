import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, uid } from './micro-kit-16';
import { slosh, tideLevel, wavePath } from './moments-kit-22';
import css from './moments-kit-22.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A progress indicator filled with water: the level rises to the value on a spring, its surface rolls in two waves,
 * and a quick jump makes the water slosh before it calms down. A round flask by default, or a long bar with
 * `shape="bar"`. A real `progressbar` with its value read out; `value` and `max` update it in place. The waves move
 * only while it is on screen; under reduced motion the water is still and the level changes at once.
 *
 * Attributes: `value` (0), `max` (100), `shape` (circle, bar; circle), `label` (accessible name; Progress),
 * `hide-value`. Colour: `--usa-tide-color`; size: `--usa-tide-size` (circle), `--usa-tide-height` (bar).
 * Events: `usa:complete` ({ value }) when it fills up. Properties: `value`, `max`.
 */
export interface UsaTideProgressElement extends UsaElement {
  value: number;
  max: number;
}

export function defineTideProgress(tag = 'usa-tide-progress'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TideProgress extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'shape', 'label', 'hide-value'];
    }
    private _value = 0;
    private _max = 100;
    private _seen: { value?: string | null; max?: string | null } = {};
    private _api: ((user: boolean) => void) | null = null;
    get value(): number {
      return this._value;
    }
    set value(v: number) {
      this._value = Number.isFinite(Number(v)) ? Number(v) : 0;
      this._api?.(true);
    }
    get max(): number {
      return this._max;
    }
    set max(v: number) {
      this._max = Number(v) > 0 ? Number(v) : 100;
      this._api?.(true);
    }
    /** `value` and `max` move the water in place; the other attributes re-render it. */
    changed(name: string): void {
      if (this._api && (name === 'value' || name === 'max')) {
        this.readNumbers();
        return this._api(true);
      }
      super.changed(name);
    }
    private readNumbers(): void {
      const v = this.getAttribute('value');
      if (v !== this._seen.value) {
        this._seen.value = v;
        this._value = this.num('value', 0);
      }
      const m = this.getAttribute('max');
      if (m !== this._seen.max) {
        this._seen.max = m;
        const n = this.num('max', 100);
        this._max = n > 0 ? n : 100;
      }
    }
    mount(): void {
      this.readNumbers();
      const bar = this.str('shape', 'circle') === 'bar';
      const W = bar ? 300 : 100;
      const H = bar ? 40 : 100;
      const root = make('div', 'usa-umk usa-tide');
      root.dataset.shape = bar ? 'bar' : 'circle';
      root.setAttribute('role', 'progressbar');
      root.setAttribute('aria-label', this.str('label', 'Progress'));
      root.setAttribute('aria-valuemin', '0');
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const id = uid('usa-tide-clip');
      const defs = document.createElementNS(SVG, 'defs');
      const clip = document.createElementNS(SVG, 'clipPath');
      clip.id = id;
      const shapeEl = (cls: string) => {
        if (bar) {
          const r = document.createElementNS(SVG, 'rect');
          r.setAttribute('x', '1');
          r.setAttribute('y', '1');
          r.setAttribute('width', String(W - 2));
          r.setAttribute('height', String(H - 2));
          r.setAttribute('rx', String((H - 2) / 2));
          if (cls) r.setAttribute('class', cls);
          return r;
        }
        const c = document.createElementNS(SVG, 'circle');
        c.setAttribute('cx', '50');
        c.setAttribute('cy', '50');
        c.setAttribute('r', '47');
        if (cls) c.setAttribute('class', cls);
        return c;
      };
      clip.append(shapeEl(''));
      defs.append(clip);
      const g = document.createElementNS(SVG, 'g');
      g.setAttribute('clip-path', `url(#${id})`);
      const ground = shapeEl('usa-tide-ground');
      const back = document.createElementNS(SVG, 'path');
      back.setAttribute('class', 'usa-tide-back');
      const front = document.createElementNS(SVG, 'path');
      front.setAttribute('class', 'usa-tide-front');
      g.append(ground, back, front);
      svg.append(defs, g, shapeEl('usa-tide-rim'));
      root.append(svg);
      const text = make('span', 'usa-tide-value');
      text.setAttribute('aria-hidden', 'true');
      if (!this.flag('hide-value')) root.append(text);
      this.append(root);

      let level = tideLevel(this._value, this._max);
      let phase = 0;
      let extra = 0;
      let prev = level;
      const base = bar ? 2.2 : 3.2;
      const draw = () => {
        const amp = this.reduced ? 0 : base + extra;
        front.setAttribute('d', wavePath(level, amp, phase, W, H, bar ? 3 : 1.5));
        back.setAttribute('d', wavePath(level, amp * 0.8, phase * 0.7 + 2.1, W, H, bar ? 2.4 : 1.2));
      };
      const group = hostSprings(this, { l: level }, (v) => {
        level = Math.max(0, Math.min(1, v.l));
        draw();
      });
      let visible = true;
      let stop: (() => void) | undefined;
      const rest = () => {
        stop?.();
        stop = undefined;
      };
      const run = () => {
        if (stop || !visible || this.reduced) return;
        stop = onFrame((_t, dt) => {
          const s = Math.max(1, dt) / 1000;
          // the water's speed sets how much it sloshes; it calms over about a second
          extra = Math.max(slosh((level - prev) / s), extra * Math.exp(-s * 2.2));
          prev = level;
          phase += s * 2.4;
          draw();
        }, this);
      };
      this.inView((v) => {
        visible = v;
        if (v) run();
        else rest();
      });
      let full = level >= 1;
      const update = (user: boolean) => {
        const target = tideLevel(this._value, this._max);
        const pct = Math.round(target * 100);
        root.setAttribute('aria-valuemax', String(this._max));
        root.setAttribute('aria-valuenow', String(Math.min(this._max, Math.max(0, this._value))));
        root.setAttribute('aria-valuetext', `${pct}%`);
        text.textContent = `${pct}%`;
        if (this.reduced || !user) group.jump({ l: target });
        else group.set({ l: target }, { spring: 'smooth' });
        if (target >= 1 && !full) {
          full = true;
          if (user) this.emit('complete', { value: this._value });
        } else if (target < 1) full = false;
      };
      this._api = update;
      update(false);
      draw();
      run();
      this.onCleanup(() => {
        rest();
        group.stop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'moments-kit-22', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
