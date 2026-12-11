import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { glassRangeSlider, type RangeSliderHandle } from './lg/slider';
import { iconNames, type IconName } from './lg/controls/icon';
import { injectLg, numIn, oneOf, ownClass } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A glass slider: Liquid Glass UI's RangeSlider (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * At rest the thumb is a flat white pill; held, it turns into a clear glass lens that swells, bends and magnifies the
 * track beneath it, and stretches with the speed it is dragged at. Click the track to jump; arrow keys, Page Up / Down.
 *
 * Attributes: `label` (Volume), `value` (50), `min` (0), `max` (100), `step` (1), `size` (sm 8 · md 12 · lg 18 · xl 26
 * px track), `color` (fill: hex, rgb() or a name; the kit's blue), `start-icon` / `end-icon` (sun, moon, plus, minus,
 * check, close, search, arrow-right, chevron-down, settings, bell, volume, sparkle), `show-value` (`false` hides it),
 * `theme` (light | dark), `name` (submits the value), `rest-frost` (1 = white pill, 0 = clear glass at rest),
 * `lens-scale` (0.57–1), `refraction` (37), `dispersion` (0.12), `magnification` (0). Classes go on the slider's box.
 * Events: `usa:input` ({ value }) while moving, `usa:change` ({ value }). Property `value`.
 */
export interface UsaGlassSliderElement extends UsaElement {
  value: number;
}

const icon = (v: string | null): IconName | 'none' => ((iconNames as readonly string[]).includes(v || '') ? (v as IconName) : 'none');

export function defineGlassSlider(tag = 'usa-glass-slider'): CustomElementConstructor | undefined {
  // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
  const ctor = defineElement(tag, (Base) => class GlassSlider extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'min', 'max', 'step', 'size', 'color', 'start-icon', 'end-icon', 'show-value', 'theme', 'name', 'rest-frost', 'lens-scale', 'refraction', 'dispersion', 'magnification'];
    }
    private _v = NaN;
    private _s: RangeSliderHandle | null = null;
    get value(): number {
      return Number.isFinite(this._v) ? this._v : this.num('value', 50);
    }
    set value(v: number) {
      this._v = Number(v);
      this._s?.set(this._v);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const min = this.num('min', 0);
      const max = Math.max(min + 1e-9, this.num('max', 100));
      const theme = this.getAttribute('theme');
      let timer = 0;
      const s = glassRangeSlider({
        value: Math.min(max, Math.max(min, this.value)),
        min,
        max,
        step: numIn(this.getAttribute('step'), 1e-9, Infinity, 1),
        label: this.str('label', 'Volume'),
        name: this.getAttribute('name') || undefined,
        theme: theme === 'light' || theme === 'dark' ? theme : undefined,
        color: this.getAttribute('color') || undefined,
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md'),
        startIcon: icon(this.getAttribute('start-icon')),
        endIcon: icon(this.getAttribute('end-icon')),
        showValue: this.getAttribute('show-value') !== 'false',
        restFrost: numIn(this.getAttribute('rest-frost'), 0, 1, 1),
        lensScale: numIn(this.getAttribute('lens-scale'), 0.57, 1, 1),
        refraction: numIn(this.getAttribute('refraction'), 0, 80, 37),
        dispersion: numIn(this.getAttribute('dispersion'), 0, 1, 0.12),
        magnification: numIn(this.getAttribute('magnification'), 0, 1, 0),
        onChange: (value) => {
          this._v = value;
          this.emit('input', { value });
          clearTimeout(timer);
          timer = window.setTimeout(() => this.emit('change', { value }), 120);
        },
      });
      const own = ownClass(this);
      if (own) s.el.className += ` ${own}`;
      this._s = s;
      this.append(s.el);
      this.onCleanup(() => {
        clearTimeout(timer);
        s.destroy();
        s.el.remove();
        this._s = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
