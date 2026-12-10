import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { clamp, numIn, oneOf, rubber } from './glass-kit-33';
import { checkMark, glassIcon, glassify, keepText, labelSlot, spinner, swapLabel, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * Slide to confirm, in glass. Drag the glass thumb to the end of the track: let go early and it springs back, reach the
 * threshold and it confirms — a spinner while the work runs, then a check and the success label. The track fills behind
 * the thumb, the label shimmers, and at rest the thumb nudges once per breath (5.5 s) as a hint. `mirror` slides from
 * the right. It is a slider: arrows move a tenth, Page keys a quarter, Home resets, End confirms, and holding Space or
 * Enter glides the thumb to the end.
 *
 * Attributes: `label` (else the text), `pending-label`, `success-label`, `error-label`, `threshold` (0.5–1; 0.9),
 * `reset-after` (ms; 0), `hint` (`false` turns the nudge off), `shimmer` (`false` turns it off), `icon` (arrow), `size`
 * (sm 40 · md 48 · lg 56 · xl 96 px), `fill` (`false`: no fill), `color` (fill colour; #2456e8), `mirror`, `duration`
 * (demo work in ms when there is no `action`; 900), `fail`, `disabled`, `haptics`.
 * Events: `usa:input` ({ progress }), `usa:confirm` (the work starts), `usa:success`, `usa:error` ({ error }), `usa:reset`.
 * Property `action`; methods `confirm()`, `reset()`.
 */
export interface UsaGlassSlideConfirmElement extends UsaElement {
  action: (() => unknown) | null;
  confirm(): Promise<boolean>;
  reset(): void;
}

export function defineGlassSlideConfirm(tag = 'usa-glass-slide-confirm'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSlideConfirm extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'pending-label', 'success-label', 'error-label', 'threshold', 'reset-after', 'hint', 'shimmer', 'icon', 'size', 'fill', 'color', 'mirror', 'duration', 'fail', 'disabled'];
    }
    action: (() => unknown) | null = null;
    private _confirm: (() => Promise<boolean>) | null = null;
    private _reset: (() => void) | null = null;
    confirm(): Promise<boolean> {
      return this._confirm ? this._confirm() : Promise.resolve(false);
    }
    reset(): void {
      this._reset?.();
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this)) || 'Slide to confirm';
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'md');
      const mirror = this.flag('mirror');
      const disabled = this.flag('disabled');
      const threshold = numIn(this.getAttribute('threshold'), 0.5, 1, 0.9);
      const root = make('div', 'usa-lg usa-lg-slide');
      root.dataset.size = size;
      root.dataset.state = 'idle';
      if (mirror) root.dataset.mirror = '';
      if (this.getAttribute('fill') === 'false') root.dataset.nofill = '';
      if (this.getAttribute('shimmer') !== 'false') root.dataset.shimmer = '';
      root.style.setProperty('--lg-color', this.str('color', '#2456e8'));
      root.setAttribute('role', 'slider');
      root.setAttribute('aria-label', text);
      root.setAttribute('aria-valuemin', '0');
      root.setAttribute('aria-valuemax', '100');
      root.setAttribute('aria-valuenow', '0');
      if (disabled) root.setAttribute('aria-disabled', 'true');
      else root.tabIndex = 0;
      const fill = make('span', 'usa-lg-slide-fill');
      const label = labelSlot(text, 'usa-lg-label usa-lg-slide-label');
      const thumb = make('span', 'usa-lg-glass usa-lg-slide-thumb');
      const ic = glassIcon(this.str('icon', mirror ? 'arrow-left' : 'arrow'), size === 'xl' ? 30 : size === 'sm' ? 16 : 20);
      const icWrap = make('span', 'usa-lg-slide-icon');
      if (ic) icWrap.append(ic);
      thumb.append(icWrap, spinner(), checkMark(size === 'xl' ? 30 : 20));
      const live = make('span', 'usa-sr');
      live.setAttribute('role', 'status');
      root.append(fill, label, thumb, live);
      this.append(root);
      const glass = glassify(thumb, { strength: 16, dispersion: 0.12 });

      let state: 'idle' | 'drag' | 'pending' | 'success' | 'error' = 'idle';
      const room = () => Math.max(1, root.clientWidth - thumb.offsetWidth - 2 * thumbInset());
      const thumbInset = () => parseFloat(getComputedStyle(thumb).getPropertyValue('--inset')) || 4;
      const s = hostSprings(thumb, { x: 0 }, (v) => {
        const r = room();
        const x = clamp(v.x, -24, r + 24);
        thumb.style.transform = `translateX(${(mirror ? -x : x).toFixed(2)}px)`;
        const f = clamp(v.x / r, 0, 1);
        root.style.setProperty('--p', f.toFixed(4));
        root.setAttribute('aria-valuenow', String(Math.round(f * 100)));
      });
      const say = (t: string) => {
        swapLabel(label, t, 380);
        live.textContent = t;
      };
      const setState = (st: typeof state) => {
        state = st;
        root.dataset.state = st;
        if (st === 'pending') root.setAttribute('aria-busy', 'true');
        else root.removeAttribute('aria-busy');
      };
      let timer = 0;
      const reset = () => {
        clearTimeout(timer);
        if (state === 'pending') return;
        setState('idle');
        say(text);
        s.set({ x: 0 }, { spring: 'release' });
        this.emit('reset');
      };
      this._reset = reset;
      const work = (): Promise<unknown> => {
        if (this.action) return Promise.resolve().then(() => this.action!());
        const d = numIn(this.getAttribute('duration'), 0, 60000, 900);
        const fail = this.flag('fail');
        return new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('failed')) : ok(true)), d));
      };
      const confirm = async (): Promise<boolean> => {
        if (disabled || state === 'pending' || state === 'success') return false;
        clearTimeout(timer);
        s.set({ x: room() }, { spring: 'snappy' });
        setState('pending');
        say(this.str('pending-label', text));
        tick(this, [10, 30, 10]);
        this.emit('confirm');
        try {
          await work();
          if (!this.isConnected) return true;
          setState('success');
          say(this.str('success-label', 'Done'));
          this.emit('success');
          const after = numIn(this.getAttribute('reset-after'), 0, 600000, 0);
          if (after) timer = window.setTimeout(reset, after);
          return true;
        } catch (error) {
          if (!this.isConnected) return false;
          setState('error');
          say(this.str('error-label', 'Try again'));
          this.emit('error', { error });
          timer = window.setTimeout(() => {
            setState('idle');
            say(text);
            s.set({ x: 0 }, { spring: 'release' });
          }, 1800);
          return false;
        }
      };
      this._confirm = confirm;
      const progress = () => clamp(s.get('x') / room(), 0, 1);

      // drag
      let drag: { id: number; x0: number; s0: number } | null = null;
      this.listen(thumb, 'pointerdown', (e: PointerEvent) => {
        if (disabled || state !== 'idle' || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { id: e.pointerId, x0: e.clientX, s0: s.get('x') };
        setState('drag');
        try {
          thumb.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic */
        }
        e.preventDefault();
      });
      this.listen(thumb, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const r = room();
        let x = drag.s0 + (e.clientX - drag.x0) * (mirror ? -1 : 1);
        if (x < 0) x = rubber(x, r * 0.3);
        if (x > r) x = r + rubber(x - r, r * 0.3);
        s.jump({ x });
        this.emit('input', { progress: clamp(x / r, 0, 1) });
      });
      const up = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        if (progress() >= threshold) void confirm();
        else {
          setState('idle');
          s.set({ x: 0 }, { spring: { duration: 520, bounce: 0.35 } });
        }
      };
      this.listen(thumb, 'pointerup', up);
      this.listen(thumb, 'pointercancel', up);

      // keyboard
      let glide: number | null = null;
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (disabled || (state !== 'idle' && state !== 'drag')) return;
        const r = room();
        const at = s.get('x');
        const go = (x: number) => {
          e.preventDefault();
          const nx = clamp(x, 0, r);
          s.set({ x: nx }, { spring: 'snappy' });
          if (nx / r >= threshold) void confirm();
        };
        const fwd = mirror ? 'ArrowLeft' : 'ArrowRight';
        const back = mirror ? 'ArrowRight' : 'ArrowLeft';
        if (e.key === fwd || e.key === 'ArrowUp') go(at + r / 10);
        else if (e.key === back || e.key === 'ArrowDown') go(at - r / 10);
        else if (e.key === 'PageUp') go(at + r / 4);
        else if (e.key === 'PageDown') go(at - r / 4);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(r);
        else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          const t0 = performance.now();
          const from = at;
          const step = () => {
            const x = from + ((performance.now() - t0) / 900) * r;
            s.jump({ x: Math.min(r, x) });
            if (x >= r) {
              glide = null;
              void confirm();
            } else glide = requestAnimationFrame(step);
          };
          glide = requestAnimationFrame(step);
        }
      });
      this.listen(root, 'keyup', (e: KeyboardEvent) => {
        if ((e.key === ' ' || e.key === 'Enter') && glide !== null) {
          cancelAnimationFrame(glide);
          glide = null;
          if (state === 'idle' || state === 'drag') s.set({ x: 0 }, { spring: 'release' });
        }
      });

      // the hint: one nudge per breath while idle and in view
      if (this.getAttribute('hint') !== 'false' && !this.reduced) {
        const nudge = window.setInterval(() => {
          if (state !== 'idle' || drag || document.hidden) return;
          s.impulse({ x: 160 }, { duration: 700, bounce: 0.4 });
        }, 5500);
        this.onCleanup(() => clearInterval(nudge));
      }
      this.onCleanup(() => {
        clearTimeout(timer);
        if (glide !== null) cancelAnimationFrame(glide);
        s.stop();
        glass.dispose();
        root.remove();
        this._confirm = null;
        this._reset = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
