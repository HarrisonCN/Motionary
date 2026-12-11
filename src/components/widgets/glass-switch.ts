import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassSwitch, type SwitchHandle } from './lg/switch';
import { injectLg, keepText, numIn, oneOf, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';

/**
 * A glass switch: Liquid Glass UI's Switch (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * The knob is a white pill on an iOS-proportioned track; as it crosses the track (and while it is held) it swells into
 * a clear glass lens that bends the fill beneath it, then settles with a small overshoot. Drag it, flick it, or tap.
 *
 * Attributes: `checked`, `label` (else the text; `Notifications`), `description`, `size` (sm 22 · md 28 · lg 36 px),
 * `color` (on colour: hex, rgb() or a name; the kit's blue), `label-side` (left | right), `theme` (light | dark; else the
 * page), `name` (submits while on), `lens-scale` (1.55), `refraction` (26), `knob-bounce` (0.3), `disabled`.
 * Event `usa:change` ({ checked }). Property `checked`.
 */
export interface UsaGlassSwitchElement extends UsaElement {
  checked: boolean;
}

export function defineGlassSwitch(tag = 'usa-glass-switch'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSwitch extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'description', 'size', 'color', 'label-side', 'theme', 'name', 'lens-scale', 'refraction', 'knob-bounce', 'disabled'];
    }
    private _on: boolean | null = null;
    private _s: SwitchHandle | null = null;
    get checked(): boolean {
      return this._on ?? this.hasAttribute('checked');
    }
    set checked(v: boolean) {
      this._on = !!v;
      this._s?.set(!!v);
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const label = this.str('label', keepText(this)) || 'Notifications';
      this.onCleanup(tuck(this));
      const theme = this.getAttribute('theme');
      const s = glassSwitch({
        checked: this.checked,
        label,
        description: this.getAttribute('description') || undefined,
        theme: theme === 'light' || theme === 'dark' ? theme : undefined,
        color: this.getAttribute('color') || undefined,
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md'),
        labelSide: this.getAttribute('label-side') === 'left' ? 'left' : 'right',
        disabled: this.flag('disabled'),
        name: this.getAttribute('name') || undefined,
        lensScale: numIn(this.getAttribute('lens-scale'), 1, 2.5, 1.55),
        refraction: numIn(this.getAttribute('refraction'), 0, 80, 26),
        knobBounce: numIn(this.getAttribute('knob-bounce'), 0, 0.95, 0.3),
        onChange: (checked) => {
          this._on = checked;
          tick(this, 6);
          this.emit('change', { checked });
        },
      });
      this._s = s;
      this.append(s.el);
      this.onCleanup(() => {
        s.destroy();
        s.el.remove();
        this._s = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
