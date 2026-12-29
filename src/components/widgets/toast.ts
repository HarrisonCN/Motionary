import { defineElement, type UsaElement } from '../base';
import { watchViewport } from '../viewport';
import { part } from './shared';
import { delegateTriggers } from './overlay';
import css from './toast.css?raw';

/**
 * `<usa-toast-stack>` (6.3) — notifications that pile up into a collapsed
 * stack (newest in front, older ones peeking behind), fan out on hover or
 * focus, auto-dismiss (paused while hovered), and can be swiped away.
 *
 * Attributes: `position` (`bottom-right` · `bottom-left` · `bottom-center` ·
 * `top-right` · `top-left` · `top-center`), `duration` (ms, `0` = sticky),
 * `max` (visible in the stack), `contained` (positioned inside its parent
 * instead of the viewport). API: `show(message | options)` → id,
 * `dismiss(id)`, `clear()`; module helper `stackToast()` uses the first stack on
 * the page (creating one). Any `[data-usa-toast="message"]` element shows a
 * toast on click (`data-usa-toast-type`, `data-usa-target`). Events:
 * `usa:show`, `usa:dismiss` (`{ id, reason }`). Toasts live in a polite live
 * region. Reduced motion: no slide or swipe animation.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, cards that pile up on a desk and leave the way you throw
 * them. A toast arrives on a sampled spring, the ones behind step back and hide their text so only their edges show,
 * a hairline at the foot runs down the time left (and stops while you hover), a swipe follows the finger, a flick
 * sends it off at the speed you threw it, and a short drag springs back. Frosted dark card lit from the top, drawn
 * icons in tinted rings. Tags, attributes, events and CSS variables are unchanged.
 */
export interface StackToastOptions {
  message?: string;
  title?: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  /** ms; 0 = stays until dismissed. Defaults to the stack's `duration`. */
  duration?: number;
  /** An action button. */
  action?: { label: string; onClick?: () => void };
}
export interface UsaToastStackElement extends UsaElement {
  show(input: string | StackToastOptions): string;
  dismiss(id: string, reason?: string): void;
  clear(): void;
  readonly count: number;
}

export const TOAST_POSITIONS = ['bottom-right', 'bottom-left', 'bottom-center', 'top-right', 'top-left', 'top-center'] as const;
const ICONS: Record<string, string> = { info: 'ℹ', success: '✓', warning: '!', error: '✕' };
const svg = (d: string) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
/** Drawn glyphs for each type (the text glyphs above stay as the fallback text of the icon). */
const GLYPHS: Record<string, string> = {
  info: svg('M8 7.2v4.3M8 4.6v.1'),
  success: svg('M4.3 8.4l2.4 2.3 5-5.2'),
  warning: svg('M8 4.4v4.4M8 11.3v.1'),
  error: svg('M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6'),
};

/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
export function toastSpring(n = 16, zeta = 0.7): number[] {
  const w = 10;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
/** Does a release with offset `dx` (px) and speed `v` (px/ms) throw the toast away? */
export function toastThrown(dx: number, v: number): boolean {
  return Math.abs(dx) > 80 || (Math.abs(v) > 0.5 && Math.abs(dx) > 12 && Math.sign(v) === Math.sign(dx));
}
let tid = 0;

export function defineToastStack(tag = 'usa-toast-stack'): CustomElementConstructor | undefined {
  installToastTriggers();
  return defineElement(
    tag,
    (Base) => {
      class UsaToastStack extends Base {
        static get observedAttributes(): string[] {
          return ['position', 'duration', 'max'];
        }
        private _list: HTMLOListElement | null = null;
        private _timers = new Map<string, { left: number; start: number; h: ReturnType<typeof setTimeout> | 0 }>();
        private _hover = false;

        get count(): number {
          return this._list ? this._list.querySelectorAll(':scope > .usa-tstack:not([data-leaving])').length : 0;
        }

        mount(): void {
          const pos = this.str('position', 'bottom-right');
          this.dataset.position = (TOAST_POSITIONS as readonly string[]).includes(pos) ? pos : 'bottom-right';
          this.setAttribute('role', 'region');
          if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Notifications');
          this._list = this.querySelector(':scope > .usa-tstack-list') || part('ol', 'usa-tstack-list', { 'aria-live': 'polite', 'aria-relevant': 'additions' });
          if (!this._list.isConnected) this.append(this._list);
          const expand = (on: boolean) => {
            this._hover = on;
            this.toggleAttribute('data-expanded', on);
            this.layout();
            for (const [id, t] of this._timers) on ? this.pause(id, t) : this.resume(id);
          };
          this.listen(this, 'pointerenter', () => expand(true));
          this.listen(this, 'pointerleave', () => expand(false));
          this.listen(this, 'focusin', () => expand(true));
          this.listen(this, 'focusout', (e: FocusEvent) => !this.contains(e.relatedTarget as Node) && expand(false));
          this.onCleanup(() => this._timers.forEach((t) => t.h && clearTimeout(t.h)));
          this.onCleanup(watchViewport()); // 13.3.0: bottom stacks sit above the soft keyboard (--usa-kb)
        }

        private pause(_id: string, t: { left: number; start: number; h: ReturnType<typeof setTimeout> | 0 }): void {
          if (!t.h) return;
          clearTimeout(t.h);
          t.h = 0;
          t.left -= Date.now() - t.start;
        }
        private resume(id: string): void {
          const t = this._timers.get(id);
          if (!t || t.h) return;
          t.start = Date.now();
          t.h = setTimeout(() => this.dismiss(id, 'timeout'), Math.max(400, t.left));
        }

        show(input: string | StackToastOptions): string {
          const o: StackToastOptions = typeof input === 'string' ? { message: input } : input || {};
          const id = `usa-tstack-${++tid}`;
          const type = o.type && ICONS[o.type] ? o.type : 'info';
          const li = part('li', `usa-tstack usa-tstack-${type}`, { id, role: type === 'error' ? 'alert' : 'status' });
          const icon = part('span', 'usa-tstack-icon', { 'aria-hidden': 'true' });
          icon.innerHTML = GLYPHS[type];
          li.append(icon);
          const txt = part('div', 'usa-tstack-text');
          if (o.title) txt.append(Object.assign(document.createElement('strong'), { textContent: o.title }));
          if (o.message) txt.append(Object.assign(document.createElement('span'), { textContent: o.message }));
          li.append(txt);
          if (o.action) {
            const b = part('button', 'usa-tstack-action', { type: 'button' });
            b.textContent = o.action.label;
            b.addEventListener('click', () => {
              o.action?.onClick?.();
              this.dismiss(id, 'action');
            });
            li.append(b);
          }
          const x = part('button', 'usa-tstack-close', { type: 'button', 'aria-label': 'Dismiss' }, '×');
          x.addEventListener('click', () => this.dismiss(id, 'close'));
          li.append(x);
          this.swipe(li, id);
          this._list?.prepend(li);
          const top = this.dataset.position?.startsWith('top');
          const sign = top ? -1 : 1;
          this.motion(
            li,
            this.reduced
              ? [{ opacity: 0 }, { opacity: 1 }]
              : toastSpring().map((k, i, all) => ({ opacity: Math.min(1, (i / (all.length - 1)) * 3), translate: `0 ${(sign * 120 * (1 - k)).toFixed(2)}%`, scale: (0.92 + 0.08 * k).toFixed(4) })),
            { duration: this.reduced ? 150 : 520, easing: 'linear' }
          );
          this.layout();
          const dur = o.duration ?? this.num('duration', 4000);
          if (dur > 0) {
            // the hairline at the foot runs down the time left; it stops with the timer while the stack is open
            const line = part('span', 'usa-tstack-time', { 'aria-hidden': 'true' });
            line.style.setProperty('--usa-tstack-d', `${dur}ms`);
            li.append(line);
            this._timers.set(id, { left: dur, start: Date.now(), h: 0 });
            if (!this._hover) this.resume(id);
          }
          this.emit('show', { id, ...o });
          return id;
        }

        dismiss(id: string, reason = 'api'): void {
          const li = this._list?.querySelector<HTMLElement>(`#${id}`);
          const t = this._timers.get(id);
          if (t?.h) clearTimeout(t.h);
          this._timers.delete(id);
          if (!li || li.hasAttribute('data-leaving')) return;
          li.setAttribute('data-leaving', '');
          const dx = Number(li.dataset.dx || 0);
          const v = Number(li.dataset.v || 0);
          const base = li.style.transform || 'none';
          li.style.translate = '';
          // thrown: off at the speed it was thrown (a slow push still leaves briskly); otherwise a short drift and fade
          const thrown = reason === 'swipe';
          const away = thrown ? Math.sign(dx || v || 1) * Math.max(li.offsetWidth || 360, 360) * 1.15 : 24;
          const ms = thrown ? Math.max(160, Math.min(320, Math.abs(away - dx) / Math.max(1.6, Math.abs(v)))) : 280;
          const a = this.motion(
            li,
            this.reduced
              ? [{ opacity: 1 }, { opacity: 0 }]
              : thrown
                ? [{ opacity: 1, translate: `${dx}px 0` }, { opacity: 0, translate: `${away}px 0` }]
                : [{ opacity: 1, transform: base, filter: 'blur(0px)' }, { opacity: 0, transform: `${base} translateY(${this.dataset.position?.startsWith('top') ? -8 : 8}px) scale(.97)`, filter: 'blur(2px)' }],
            { duration: this.reduced ? 120 : ms, easing: thrown ? 'cubic-bezier(.2,.6,.4,1)' : 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }
          );
          const rm = () => {
            li.remove();
            this.layout();
          };
          if (a) a.finished.then(rm, rm);
          else rm();
          this.emit('dismiss', { id, reason });
        }

        clear(): void {
          this._list?.querySelectorAll<HTMLElement>(':scope > .usa-tstack').forEach((li) => this.dismiss(li.id, 'clear'));
        }

        /** Collapsed: newest in front, older ones scaled down peeking behind. Expanded: a list. */
        private layout(): void {
          if (!this._list) return;
          const items = Array.from(this._list.querySelectorAll<HTMLElement>(':scope > .usa-tstack:not([data-leaving])'));
          const max = Math.max(1, this.num('max', 3));
          const dir = this.dataset.position?.startsWith('top') ? 1 : -1;
          let y = 0;
          items.forEach((li, k) => {
            const h = li.offsetHeight || 56;
            const tf = this._hover ? `translateY(${dir * y}px)` : `translateY(${dir * k * 10}px) scale(${(1 - k * 0.05).toFixed(3)})`;
            li.style.transform = tf;
            li.style.zIndex = String(100 - k);
            li.style.opacity = !this._hover && k >= max ? '0' : '';
            li.toggleAttribute('inert', !this._hover && k > 0);
            li.toggleAttribute('data-behind', !this._hover && k > 0);
            y += h + 10;
          });
          this._list.style.height = this._hover && items.length ? `${y}px` : '';
        }

        private swipe(li: HTMLElement, id: string): void {
          let x0 = NaN;
          let last = { x: 0, t: 0 };
          let v = 0;
          let back: Animation | null = null;
          li.addEventListener('pointerdown', (e) => {
            if ((e.target as Element).closest('button')) return;
            back?.cancel();
            back = null;
            x0 = e.clientX;
            last = { x: e.clientX, t: e.timeStamp || Date.now() };
            v = 0;
            li.setPointerCapture?.(e.pointerId);
          });
          li.addEventListener('pointermove', (e) => {
            if (Number.isNaN(x0)) return;
            const dx = e.clientX - x0;
            const t = e.timeStamp || Date.now();
            const dt = Math.max(1, t - last.t);
            // a light low-pass on the finger's speed (px/ms)
            v = v * 0.4 + ((e.clientX - last.x) / dt) * 0.6;
            last = { x: e.clientX, t };
            li.dataset.dx = String(dx);
            li.dataset.v = String(v);
            li.toggleAttribute('data-dragging', true);
            li.style.translate = `${dx}px 0`;
            li.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 320));
          });
          const up = () => {
            if (Number.isNaN(x0)) return;
            x0 = NaN;
            li.removeAttribute('data-dragging');
            const dx = Number(li.dataset.dx || 0);
            if (toastThrown(dx, v)) {
              li.style.opacity = '';
              this.dismiss(id, 'swipe');
              return;
            }
            li.style.translate = '';
            li.style.opacity = '';
            li.dataset.dx = '0';
            li.dataset.v = '0';
            // a short drag springs back to its place
            if (dx && !this.reduced) back = this.motion(li, toastSpring(14, 0.62).map((k) => ({ translate: `${(dx * (1 - k)).toFixed(2)}px 0` })), { duration: 420, easing: 'linear' });
          };
          li.addEventListener('pointerup', up);
          li.addEventListener('pointercancel', up);
        }
      }
      return UsaToastStack as unknown as CustomElementConstructor;
    },
    { id: 'toast', text: css }
  );
}

/** Show a toast on the first `<usa-toast-stack>` of the page (one is created when missing). */
export function stackToast(input: string | StackToastOptions, stack?: UsaToastStackElement | null): string {
  defineToastStack();
  let s = stack || document.querySelector<UsaToastStackElement>('mo-toast-stack,usa-toast-stack');
  if (!s) {
    s = document.createElement('usa-toast-stack') as UsaToastStackElement;
    document.body.append(s);
  }
  return s.show(input);
}

let trig = false;
function installToastTriggers(): void {
  delegateTriggers();
  if (trig || typeof document === 'undefined') return;
  trig = true;
  // contract-exempt: lifecycle-global-listener(document click) — one delegated listener for [data-usa-toast] triggers, installed once per page, never per element
  document.addEventListener('click', (e) => {
    const t = (e.target as Element | null)?.closest?.('[data-usa-toast]');
    if (!t) return;
    const target = t.getAttribute('data-usa-target');
    const s = target ? (document.getElementById(target) as UsaToastStackElement | null) : null;
    stackToast({ message: t.getAttribute('data-usa-toast') || '', title: t.getAttribute('data-usa-toast-title') || undefined, type: (t.getAttribute('data-usa-toast-type') as StackToastOptions['type']) || 'info' }, s);
  });
}
