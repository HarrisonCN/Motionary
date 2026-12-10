import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { numIn, oneOf, stackLook, swipeDismiss } from './glass-kit-33';
import { glassify, glassIcon, spinner, SOFT_OUT, SPRING_OUT, type GlassHandle } from './glass-engine-33';
import css from './glass-33.css?raw';

export type GlassToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

export interface GlassToastOptions {
  /** Give the same id again to update a toast in place. */
  id?: string;
  type?: GlassToastType;
  title?: string;
  description?: string;
  /** ms before it leaves; 0 or Infinity keeps it (a loading toast stays until updated). */
  duration?: number;
  action?: { label: string; onClick?: () => void };
  icon?: string;
}

interface Entry extends GlassToastOptions {
  id: string;
  type: GlassToastType;
  title: string;
  created: number;
}

interface ToasterApi {
  add(e: Entry): void;
  remove(id: string): void;
}

const TOASTERS: ToasterApi[] = [];
let seq = 0;
const ICON: Record<GlassToastType, string> = { default: 'bell', success: 'success', info: 'info', warning: 'warning', error: 'error', loading: '' };

function target(): ToasterApi | null {
  if (TOASTERS.length) return TOASTERS[TOASTERS.length - 1];
  if (typeof document === 'undefined' || !customElements.get('usa-glass-toaster')) return null;
  document.body.append(document.createElement('usa-glass-toaster'));
  return TOASTERS[TOASTERS.length - 1] || null;
}

function show(input: string | GlassToastOptions, type?: GlassToastType, extra?: GlassToastOptions): string {
  const o: GlassToastOptions = typeof input === 'string' ? { ...extra, title: input } : { ...input };
  if (type) o.type = type;
  const e: Entry = { ...o, id: o.id || `toast-${++seq}`, type: o.type || 'default', title: o.title || '', created: Date.now() };
  target()?.add(e);
  return e.id;
}

export interface GlassToastFn {
  (input: string | GlassToastOptions, options?: GlassToastOptions): string;
  success(title: string, options?: GlassToastOptions): string;
  info(title: string, options?: GlassToastOptions): string;
  warning(title: string, options?: GlassToastOptions): string;
  error(title: string, options?: GlassToastOptions): string;
  loading(title: string, options?: GlassToastOptions): string;
  /** A loading toast that turns into success or error when the promise settles; returns the promise. */
  promise<T>(p: Promise<T> | (() => Promise<T>), msg: { loading: string; success: string | ((v: T) => string); error: string | ((e: unknown) => string) }, options?: GlassToastOptions): Promise<T>;
  update(id: string, options: GlassToastOptions): string;
  dismiss(id?: string): void;
}

/**
 * Show a glass toast in the page's glass toaster (one is added to the page when there is none):
 * `glassToast('Saved')`, `glassToast.success('Sent', { description })`, `glassToast.promise(save(), { loading, success,
 * error })`, `glassToast.update(id, {...})`, `glassToast.dismiss(id)`.
 */
export const glassToast: GlassToastFn = /*#__PURE__*/ Object.assign((input: string | GlassToastOptions, options?: GlassToastOptions) => show(input, undefined, options), {
  success: (t: string, o?: GlassToastOptions) => show(t, 'success', o),
  info: (t: string, o?: GlassToastOptions) => show(t, 'info', o),
  warning: (t: string, o?: GlassToastOptions) => show(t, 'warning', o),
  error: (t: string, o?: GlassToastOptions) => show(t, 'error', o),
  loading: (t: string, o?: GlassToastOptions) => show(t, 'loading', o),
  promise<T>(p: Promise<T> | (() => Promise<T>), msg: { loading: string; success: string | ((v: T) => string); error: string | ((e: unknown) => string) }, o?: GlassToastOptions): Promise<T> {
    const id = show(msg.loading, 'loading', o);
    const pr = typeof p === 'function' ? p() : p;
    pr.then(
      (v) => show({ ...o, id, title: typeof msg.success === 'function' ? msg.success(v) : msg.success }, 'success'),
      (e) => show({ ...o, id, title: typeof msg.error === 'function' ? msg.error(e) : msg.error }, 'error'),
    );
    return pr;
  },
  update: (id: string, o: GlassToastOptions) => show({ ...o, id }),
  dismiss(id?: string) {
    for (const t of TOASTERS) {
      if (id) t.remove(id);
      else t.remove('*');
    }
  },
});

/**
 * The glass toaster: where glass toasts appear. New toasts slide in at the edge; older ones step back, each 10 px
 * further and a little smaller, at most `max-visible` (3) in view; hovering or focusing the stack fans it out into a
 * list. A toast leaves after `duration` (5 s; paused while you are reading), when swiped toward the edge, or with its
 * ×. As each toast lands, a soft ring spreads from it. F6 moves focus to the toasts and back.
 *
 * Attributes: `position` (bottom-right | bottom-center | bottom-left | top-right | top-center | top-left),
 * `max-visible`, `duration`, `gap` (10), `label` (Notifications), `hotkey` (F6). Events `usa:show` ({ id }),
 * `usa:dismiss` ({ id, reason }). Use `glassToast(...)` to show one, or the element's `toast` property (the same
 * function), which works with the per-element entry: `toaster.toast.success('Saved')`.
 */
export interface UsaGlassToasterElement extends UsaElement {
  /** `glassToast`: `toast('Saved')`, `toast.success(...)`, `toast.promise(...)`, `toast.dismiss(id)`. */
  readonly toast: GlassToastFn;
}

export function defineGlassToaster(tag = 'usa-glass-toaster'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassToaster extends Base {
    static get observedAttributes(): string[] {
      return ['position', 'max-visible', 'duration', 'gap', 'label', 'hotkey'];
    }
    get toast(): GlassToastFn {
      return glassToast;
    }
    mount(): void {
      const pos = oneOf(this.getAttribute('position'), ['bottom-right', 'bottom-center', 'bottom-left', 'top-right', 'top-center', 'top-left'] as const, 'bottom-right');
      const top = pos.startsWith('top');
      const maxVisible = numIn(this.getAttribute('max-visible'), 1, 10, 3);
      const life = numIn(this.getAttribute('duration'), 0, 600000, 5000);
      const gap = numIn(this.getAttribute('gap'), 0, 40, 10);
      const hotkey = this.str('hotkey', 'F6');
      const label = this.str('label', 'Notifications');
      const region = make('section', 'usa-lg usa-lg-toaster');
      region.dataset.position = pos;
      region.setAttribute('aria-label', `${label} (${hotkey})`);
      region.tabIndex = -1;
      const list = make('ol', 'usa-lg-toast-list');
      list.setAttribute('aria-live', 'polite');
      region.append(list);
      this.append(region);
      const toasts: { e: Entry; el: HTMLElement; glass: GlassHandle; left: number; started: number; timer: number; h: number }[] = [];
      let expanded = false;
      let paused = false;
      const layout = () => {
        let off = 0;
        const n = toasts.length;
        for (let i = n - 1, depth = 0; i >= 0; i--, depth++) {
          const t = toasts[i];
          const look = stackLook(depth, maxVisible, expanded, gap);
          const y = expanded ? off : look.y;
          t.el.style.setProperty('--y', `${top ? y : -y}px`);
          t.el.style.setProperty('--s', String(look.scale));
          t.el.style.setProperty('--o', String(look.opacity));
          t.el.style.zIndex = String(1000 - depth);
          t.el.toggleAttribute('data-behind', depth >= maxVisible && !expanded);
          t.el.setAttribute('aria-hidden', String(depth >= maxVisible && !expanded));
          if (!expanded && depth > 0) t.el.style.setProperty('--fit', `${toasts[n - 1].h}px`);
          else t.el.style.removeProperty('--fit');
          off += t.h + gap;
        }
        region.style.setProperty('--stack-h', `${expanded ? Math.max(0, off - gap) : toasts.length ? toasts[n - 1].h + gap * Math.min(n - 1, maxVisible - 1) : 0}px`);
      };
      const arm = (t: (typeof toasts)[number]) => {
        clearTimeout(t.timer);
        const d = t.e.type === 'loading' ? 0 : t.e.duration ?? life;
        if (!d || !Number.isFinite(d) || paused) return;
        t.started = Date.now();
        t.timer = window.setTimeout(() => remove(t.e.id, 'timeout'), t.left);
      };
      const pauseAll = (p: boolean) => {
        if (p === paused) return;
        paused = p;
        for (const t of toasts) {
          if (p) {
            clearTimeout(t.timer);
            if (t.started) t.left = Math.max(400, t.left - (Date.now() - t.started));
            t.started = 0;
          } else arm(t);
        }
      };
      const fill = (el: HTMLElement, e: Entry) => {
        el.textContent = '';
        el.dataset.type = e.type;
        el.setAttribute('role', e.type === 'error' || e.type === 'warning' ? 'alert' : 'status');
        const lead = make('span', 'usa-lg-toast-icon');
        if (e.type === 'loading') lead.append(spinner());
        else {
          const ic = glassIcon(e.icon || ICON[e.type], 18);
          if (ic) lead.append(ic);
        }
        const text = make('div', 'usa-lg-toast-text');
        text.append(make('span', 'usa-lg-toast-title', e.title));
        if (e.description) text.append(make('span', 'usa-lg-toast-desc', e.description));
        el.append(lead, text);
        if (e.action) {
          const a = make('button', 'usa-lg-toast-action', e.action.label) as HTMLButtonElement;
          a.type = 'button';
          a.addEventListener('click', () => {
            e.action?.onClick?.();
            remove(e.id, 'action');
          });
          el.append(a);
        }
        const x = make('button', 'usa-lg-toast-x') as HTMLButtonElement;
        x.type = 'button';
        x.setAttribute('aria-label', 'Dismiss');
        x.append(glassIcon('x', 12)!);
        x.addEventListener('click', () => remove(e.id, 'close'));
        el.append(x);
      };
      const ring = (el: HTMLElement) => {
        if (this.reduced) return;
        const r = make('span', 'usa-lg-toast-ring');
        r.setAttribute('aria-hidden', 'true');
        el.append(r);
        const a = r.animate([{ transform: 'scale(.6)', opacity: 0.5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 700, easing: SOFT_OUT });
        a.onfinish = () => r.remove();
      };
      const add = (e: Entry) => {
        const had = toasts.find((t) => t.e.id === e.id);
        if (had) {
          had.e = { ...had.e, ...e };
          fill(had.el, had.e);
          had.h = had.el.offsetHeight || had.h;
          had.left = had.e.duration ?? life;
          arm(had);
          layout();
          if (e.type === 'success') tick(this, 8);
          return;
        }
        const el = make('li', 'usa-lg-glass usa-lg-toast');
        fill(el, e);
        list.append(el);
        const t = { e, el, glass: glassify(el, { strength: 18, dispersion: 0.1 }), left: e.duration ?? life, started: 0, timer: 0, h: el.offsetHeight || 64 };
        toasts.push(t);
        layout();
        if (!this.reduced) el.animate([{ translate: `0 ${top ? -24 : 24}px`, scale: '.9', opacity: 0 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: 520, easing: SPRING_OUT });
        ring(el);
        swipe(t);
        arm(t);
        tick(this, 6);
        this.emit('show', { id: e.id });
      };
      const remove = (id: string, reason = 'dismiss') => {
        const list_ = id === '*' ? toasts.slice() : toasts.filter((t) => t.e.id === id);
        for (const t of list_) {
          clearTimeout(t.timer);
          toasts.splice(toasts.indexOf(t), 1);
          const done = () => {
            t.glass.dispose();
            t.el.remove();
          };
          if (this.reduced || typeof t.el.animate !== 'function') done();
          else {
            const dx = t.el.dataset.swiped ? t.el.dataset.swiped : '0px';
            const a = t.el.animate([{ translate: '0 0', scale: '1', opacity: 1 }, { translate: `${dx} 0`, scale: '.92', opacity: 0 }], { duration: 220, easing: SOFT_OUT, fill: 'forwards' });
            a.onfinish = done;
          }
          this.emit('dismiss', { id: t.e.id, reason });
        }
        if (!toasts.length) {
          expanded = false;
          paused = false;
          region.removeAttribute('data-expanded');
        }
        layout();
      };
      const swipe = (t: (typeof toasts)[number]) => {
        let s: { id: number; x0: number; t0: number } | null = null;
        const dir = pos.endsWith('left') ? -1 : 1;
        t.el.addEventListener('pointerdown', (e: PointerEvent) => {
          if ((e.target as Element).closest('button')) return;
          s = { id: e.pointerId, x0: e.clientX, t0: performance.now() };
          try {
            t.el.setPointerCapture(e.pointerId);
          } catch {
            /* synthetic */
          }
        });
        t.el.addEventListener('pointermove', (e: PointerEvent) => {
          if (!s || e.pointerId !== s.id) return;
          const dx = e.clientX - s.x0;
          const along = dx * dir > 0 ? dx : dx * 0.2;
          t.el.style.setProperty('--dx', `${along}px`);
        });
        const up = (e: PointerEvent) => {
          if (!s || e.pointerId !== s.id) return;
          const dx = e.clientX - s.x0;
          const v = dx / Math.max(1, performance.now() - s.t0);
          s = null;
          if (dx * dir > 0 && swipeDismiss(dx, v, t.el.offsetWidth)) {
            t.el.dataset.swiped = `${dir * (t.el.offsetWidth + 40)}px`;
            remove(t.e.id, 'swipe');
          } else t.el.style.removeProperty('--dx');
        };
        t.el.addEventListener('pointerup', up);
        t.el.addEventListener('pointercancel', up);
      };
      const setExpanded = (v: boolean) => {
        expanded = v && toasts.length > 0;
        region.toggleAttribute('data-expanded', expanded);
        for (const t of toasts) t.h = t.el.offsetHeight || t.h;
        layout();
        pauseAll(v);
      };
      this.listen(region, 'pointerenter', () => setExpanded(true));
      this.listen(region, 'pointerleave', () => !region.contains(document.activeElement) && setExpanded(false));
      this.listen(region, 'focusin', () => setExpanded(true));
      this.listen(region, 'focusout', (e: FocusEvent) => {
        if (!e.relatedTarget || !region.contains(e.relatedTarget as Node)) setExpanded(false);
      });
      let back: HTMLElement | null = null;
      this.listen(document, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== hotkey || !toasts.length) return;
        e.preventDefault();
        if (region.contains(document.activeElement)) {
          back?.focus?.();
          back = null;
        } else {
          back = document.activeElement as HTMLElement | null;
          const b = toasts[toasts.length - 1].el.querySelector<HTMLElement>('button');
          (b || region).focus();
        }
      });
      this.listen(region, 'keydown', (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          const el = (document.activeElement as Element | null)?.closest('.usa-lg-toast');
          const t = toasts.find((x) => x.el === el);
          if (t) remove(t.e.id, 'escape');
          back?.focus?.();
          back = null;
        }
      });
      this.listen(document, 'visibilitychange', () => pauseAll(document.hidden || expanded));
      const api: ToasterApi = { add, remove };
      TOASTERS.push(api);
      this.onCleanup(() => {
        TOASTERS.splice(TOASTERS.indexOf(api), 1);
        for (const t of toasts) {
          clearTimeout(t.timer);
          t.glass.dispose();
        }
        toasts.length = 0;
        region.remove();
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
