import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { numIn, oneOf, type SweepFrom } from './glass-kit-33';
import { checkMark, glassIcon, glassify, keepText, labelSlot, pressLight, sheen, spinner, SPRING_OUT, swapLabel, tempoOf, tuck } from './glass-engine-33';
import { sweepFrom, sweepPage } from './glass-sweep';
import { liquidTrace } from './glass-liquid-33';
import css from './glass-33.css?raw';

/**
 * A glass button for one async action. At rest its arrow floats beside it as a droplet, held on by a thin neck of glass.
 * Press it and the droplet melts into the body, a spinner turns while the work runs, then a check draws and the glass
 * swells and settles (success) — or the droplet splits off again, the body shakes and the error label shows until the
 * next press. With `sweep` the page leans in while the work runs and a colour wave crosses it when it lands.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `reset-after` (ms; 0 keeps the
 * result), `icon` (arrow), `material` (tinted | clear; tinted), `color` (#2456e8), `size` (sm | md | lg), `sweep`, `from`
 * (top | bottom | left | right | center), `palette` (kit | green | ocean | sunset | candy | mono), `duration` (the demo
 * work in ms when there is no `action`; 1400), `fail` (the demo work fails), `disabled`, `haptics`.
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
      return ['label', 'pending-label', 'success-label', 'error-label', 'reset-after', 'icon', 'material', 'color', 'size', 'sweep', 'from', 'palette', 'duration', 'fail', 'disabled'];
    }
    action: (() => unknown) | null = null;
    private _state: 'idle' | 'pending' | 'success' | 'error' = 'idle';
    private _run: (() => Promise<boolean>) | null = null;
    private _reset: (() => void) | null = null;
    get state(): 'idle' | 'pending' | 'success' | 'error' {
      return this._state;
    }
    run(): Promise<boolean> {
      return this._run ? this._run() : Promise.resolve(false);
    }
    reset(): void {
      this._reset?.();
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this)) || 'Continue';
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      const material = oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'tinted');
      const disabled = this.flag('disabled');
      const root = make('span', 'usa-lg usa-lg-act');
      root.dataset.size = size;
      root.dataset.state = 'idle';
      root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
      const btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-act-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.dataset.size = size;
      btn.dataset.material = material;
      if (disabled) btn.disabled = true;
      const label = labelSlot(text);
      const status = make('span', 'usa-lg-act-status');
      status.append(spinner(), checkMark(size === 'sm' ? 15 : 18));
      btn.append(label, status);
      const bridge = make('span', 'usa-lg-act-bridge');
      bridge.setAttribute('aria-hidden', 'true');
      const drop = make('span', 'usa-lg-glass usa-lg-act-drop');
      drop.dataset.material = material;
      drop.setAttribute('aria-hidden', 'true');
      const ic = glassIcon(this.str('icon', 'arrow'), size === 'sm' ? 14 : 16);
      if (ic) drop.append(ic);
      const live = make('span', 'usa-sr');
      live.setAttribute('role', 'status');
      root.append(bridge, btn, drop, live);
      this.append(root);
      const glass = material === 'clear' ? glassify(btn, { strength: 14 }) : null;
      sheen(btn, (t, ty, fn) => this.listen(t, ty, fn));
      // the droplet hangs on a neck of liquid glass and melts into the body when pressed
      const liquid = liquidTrace(root, () => [btn, drop], () => 20, { look: () => drop });

      const ms = () => (tempoOf(this) === 'quick' ? 250 : 400);
      /** Swap the label and let the glass take its new width on a spring. */
      const say = (t: string) => {
        const w0 = btn.offsetWidth;
        swapLabel(label, t, ms());
        live.textContent = t;
        const w1 = btn.offsetWidth;
        if (w0 && w1 && w0 !== w1 && !this.reduced) btn.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: 460, easing: SPRING_OUT });
        liquid.kick(700);
      };
      const setState = (s: 'idle' | 'pending' | 'success' | 'error') => {
        this._state = s;
        root.dataset.state = s;
        if (s === 'pending') btn.setAttribute('aria-busy', 'true');
        else btn.removeAttribute('aria-busy');
      };
      let timer = 0;
      const reset = () => {
        clearTimeout(timer);
        if (this._state === 'pending') return;
        setState('idle');
        say(text);
        this.emit('reset');
      };
      this._reset = reset;

      const work = (): Promise<unknown> => {
        if (this.action) return Promise.resolve().then(() => this.action!());
        const d = numIn(this.getAttribute('duration'), 0, 60000, 1400);
        const fail = this.flag('fail');
        return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
      };

      const run = async (): Promise<boolean> => {
        if (btn.disabled || this._state === 'pending') return false;
        clearTimeout(timer);
        tick(this, 8);
        setState('pending');
        say(this.str('pending-label', text));
        this.emit('action');
        const p = work();
        if (this.flag('sweep')) {
          sweepPage({ ...sweepFrom(btn, oneOf(this.getAttribute('from'), ['top', 'bottom', 'left', 'right', 'center'] as const, 'center') as SweepFrom), work: p, change: () => {}, palette: this.getAttribute('palette') || 'kit' });
        }
        try {
          await p;
          if (!this.isConnected) return true;
          setState('success');
          say(this.str('success-label', text));
          if (!this.reduced) btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 520, easing: SPRING_OUT });
          tick(this, [10, 30, 10]);
          this.emit('success');
          const after = numIn(this.getAttribute('reset-after'), 0, 600000, 0);
          if (after) timer = window.setTimeout(reset, after);
          return true;
        } catch (error) {
          if (!this.isConnected) return false;
          setState('error');
          say(this.str('error-label', 'Try again'));
          if (!this.reduced) root.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320 });
          tick(this, [20, 40, 20]);
          this.emit('error', { error });
          return false;
        }
      };
      this._run = run;
      this.listen(btn, 'pointerdown', (e: PointerEvent) => pressLight(btn, e));
      this.listen(btn, 'click', () => {
        if (this._state === 'success') return;
        void run();
      });
      this.onCleanup(() => {
        clearTimeout(timer);
        liquid.dispose();
        glass?.dispose();
        root.remove();
        this._run = null;
        this._reset = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
