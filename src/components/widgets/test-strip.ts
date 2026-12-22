import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { stripTimes, bandShade, secText, radioKey, el, liveNote, fieldPress, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A test strip: one strip of paper given a run of exposures, each band longer than the one before, so you can pick the
 * time that prints best. The bands go half a stop apart (`mode="stops"`, each 1.41 × the last) or by the same step each
 * time (`mode="linear"`), and each prints darker by the light it got. Pick a band (click, or the arrow keys: it is a
 * radio group) and it tells you that band's time. Nothing moves; the press sinks and lands on the spring.
 *
 * Attributes: `base` (seconds for the first band, 2), `count` (bands, 6), `mode` (stops | linear), `value` (the picked
 * band, none), `label` (Test strip), `disabled`, `haptics`. Event: `usa:change` ({ index, seconds }). Properties:
 * `value` (−1 before a pick), `seconds` (null before a pick), `times`.
 */
export interface UsaTestStripElement extends UsaElement {
  value: number;
  readonly seconds: number | null;
  readonly times: number[];
}

export function defineTestStrip(tag = 'usa-test-strip'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TestStrip extends Base {
    static get observedAttributes(): string[] {
      return ['base', 'count', 'mode', 'value', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (i: number, why: boolean) => void } | null = null;
    get times(): number[] {
      return stripTimes(this.num('base', 2), this.num('count', 6), this.str('mode', 'stops'));
    }
    get value(): number {
      return this._api?.v() ?? -1;
    }
    set value(i: number) {
      if (this._api) this._api.set(i, false);
      else this.setAttribute('value', String(i));
    }
    get seconds(): number | null {
      const i = this.value;
      return i >= 0 ? this.times[i] ?? null : null;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Test strip');
      const times = this.times;
      const longest = times[times.length - 1];
      const has = this.hasAttribute('value');
      let v = has ? Math.round(fclamp(this.num('value', 0), 0, times.length - 1)) : -1;
      const root = el('div', 'usa-dark usa-test-strip');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const paper = el('div', 'usa-test-strip-paper');
      paper.setAttribute('role', 'radiogroup');
      paper.setAttribute('aria-label', label);
      const bands = times.map((t) => {
        const b = el('button', 'usa-test-strip-band', `${t}s`) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', secText(t));
        b.disabled = disabled;
        b.style.setProperty('--d', String(bandShade(t, longest)));
        paper.append(b);
        return b;
      });
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(paper, read, status);
      this.append(root);

      const draw = () => {
        bands.forEach((b, i) => {
          b.setAttribute('aria-checked', String(i === v));
          b.tabIndex = !disabled && (i === v || (v < 0 && i === 0)) ? 0 : -1;
        });
        read.textContent = v < 0 ? `${times.length} bands, ${secText(times[0])} to ${secText(longest)}` : `Band ${v + 1}: ${secText(times[v])}`;
      };
      const set = (i: number, why: boolean) => {
        if (disabled && why) return;
        const n = Math.round(fclamp(i, 0, times.length - 1));
        if (n === v) return;
        v = n;
        draw();
        if (why) tick(this, 6);
        status.textContent = `Band ${v + 1}, ${secText(times[v])}`;
        this.emit('change', { index: v, seconds: times[v] });
      };
      this._api = { v: () => v, set };
      draw();

      fieldPress(this, '.usa-test-strip-band');
      bands.forEach((b, i) => {
        this.listen(b, 'click', () => set(i, true));
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          const n = radioKey(i, e.key, bands.length);
          if (n === null || disabled) return;
          e.preventDefault();
          set(n, true);
          bands[n].focus();
        });
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
