import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassActionButton, type GlassActionButtonHandle, type GlassActionState } from './lg/action-button';
import { iconOf, injectLg, keepText, numIn, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';
import type { SweepFrom } from './lg/glass-sweep';

/**
 * A glass button for one async action: Liquid Glass UI's GlassActionButton (MIT, github.com/bilalgursen/liquid-glass).
 * Its arrow is a separate glass droplet. Press it and the droplet melts into the body and stays merged while the action
 * runs (a spinner) and after it succeeds (a check draws itself in and the glass swells). If the action fails the
 * droplet splits off again and `error-label` shows until the next press. With `sweep` a colour wave turns the whole
 * page on a success.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `reset-after` (ms; 0 keeps the
 * result), `icon` (a name or a child `<svg slot="icon">`; the arrow), `material` (clear | tinted; clear), `size`
 * (sm | md | lg), `tint` (0–1), `sweep`, `from` (top | bottom | left | right | center), `colors` (four hex colours,
 * comma separated), `duration` (the demo work in ms when there is no `action`; 1400), `fail` (the demo work fails),
 * `disabled`. Classes on the element go on the glass host.
 * Events: `usa:action` (the work starts), `usa:success`, `usa:error` ({ error }), `usa:reset`.
 * Property `action` (returns a Promise). Methods `run()`, `reset()`. Property `state` (idle | pending | success | error).
 */
export interface UsaGlassActionButtonElement extends UsaElement {
  action: (() => unknown) | null;
  readonly state: 'idle' | 'pending' | 'success' | 'error';
  run(): Promise<boolean>;
  reset(): void;
}

export function defineGlassActionButton(tag = 'usa-glass-action-button'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassActionButton extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'pending-label', 'success-label', 'error-label', 'reset-after', 'icon', 'material', 'size', 'tint', 'sweep', 'from', 'colors', 'duration', 'fail', 'disabled'];
    }
    action: (() => unknown) | null = null;
    private _b: GlassActionButtonHandle | null = null;
    private _failed = false;
    private _done: ((ok: boolean) => void) | null = null;
    get state(): 'idle' | 'pending' | 'success' | 'error' {
      const s = this._b?.state ?? 'idle';
      return s === 'idle' && this._failed ? 'error' : s;
    }
    run(): Promise<boolean> {
      if (!this._b || this._b.state !== 'idle' || this._b.el.disabled) return Promise.resolve(false);
      return new Promise((ok) => {
        this._done = ok;
        this._b!.press();
      });
    }
    reset(): void {
      if (!this._b) return;
      this._failed = false;
      this._b.reset();
      this.emit('reset');
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      const text = this.str('label', keepText(this)) || 'Continue';
      const icon = iconOf(this);
      this.onCleanup(tuck(this));
      const colors = (this.getAttribute('colors') || '').split(',').map((c) => c.trim()).filter(Boolean);
      const sweep = this.flag('sweep')
        ? { from: oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'] as const, 'top') as SweepFrom, colors: colors.length === 4 ? colors : null }
        : false;
      const finish = (ok: boolean) => {
        const done = this._done;
        this._done = null;
        done?.(ok);
      };
      const b = glassActionButton({
        label: text,
        pendingLabel: this.getAttribute('pending-label') ?? undefined,
        successLabel: this.getAttribute('success-label') ?? undefined,
        errorLabel: this.getAttribute('error-label') ?? undefined,
        resetAfter: numIn(this.getAttribute('reset-after'), 0, 600000, 0),
        icon,
        sweep,
        material: oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear'),
        size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md'),
        tint: this.hasAttribute('tint') ? numIn(this.getAttribute('tint'), 0, 1, 0.6) : undefined,
        disabled: this.flag('disabled'),
        className: ownClass(this),
        onAction: () => {
          tick(this, 8);
          this._failed = false;
          this.emit('action');
          if (this.action) return this.action();
          const d = numIn(this.getAttribute('duration'), 0, 60000, 1400);
          const fail = this.flag('fail');
          return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
        },
        onActionError: (error) => {
          if (!this.isConnected) return;
          this._failed = true;
          tick(this, [20, 40, 20]);
          this.emit('error', { error });
          finish(false);
        },
        onState: (s: GlassActionState) => {
          if (s !== 'success') return;
          tick(this, [10, 30, 10]);
          this.emit('success');
          finish(true);
        },
      });
      this._b = b;
      this.append(b.el);
      this.onCleanup(() => {
        finish(false);
        b.destroy();
        b.el.remove();
        this._b = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
