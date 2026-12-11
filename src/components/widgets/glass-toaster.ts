import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { numIn, oneOf } from './glass-kit-33';
import { createToaster, glassToaster, toast as pageToaster, type GlassToasterHandle, type GlassToastRender, type ToastData, type ToastOptions, type Toaster } from './lg/toast';
import { glassButton } from './lg/button';
import { h } from './lg/dom';
import { hugeicon } from './lg/hugeicons';
import { demoGrid, injectLg, ownClass, tuck } from './lg/kit';

export type GlassToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';
export type GlassToastOptions = ToastOptions;

export type GlassToastFn = Toaster;

/** Puts a toaster on the page for the page's own queue, when there is none. */
function ensureToaster(): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector('[data-mo-page-toaster]')) return;
  const tag = customElements.get('usa-glass-toaster') ? 'usa-glass-toaster' : customElements.get('mo-glass-toaster') ? 'mo-glass-toaster' : null;
  if (!tag) return;
  const el = document.createElement(tag);
  el.setAttribute('data-mo-page-toaster', '');
  document.body.append(el);
}

/**
 * Show a glass toast in the page's glass toaster (one is added to the page when there is none):
 * `glassToast('Saved')`, `glassToast.success('Sent', { description })`, `glassToast.promise(save(), { loading, success,
 * error })`, `glassToast.update(id, {...})`, `glassToast.dismiss(id)`.
 */
export const glassToast: GlassToastFn = /*#__PURE__*/ Object.assign((...a: Parameters<Toaster>) => (ensureToaster(), pageToaster(...a)), {
  success: (...a: Parameters<Toaster['success']>) => (ensureToaster(), pageToaster.success(...a)),
  error: (...a: Parameters<Toaster['error']>) => (ensureToaster(), pageToaster.error(...a)),
  info: (...a: Parameters<Toaster['info']>) => (ensureToaster(), pageToaster.info(...a)),
  warning: (...a: Parameters<Toaster['warning']>) => (ensureToaster(), pageToaster.warning(...a)),
  loading: (...a: Parameters<Toaster['loading']>) => (ensureToaster(), pageToaster.loading(...a)),
  promise: ((...a: Parameters<Toaster['promise']>) => (ensureToaster(), pageToaster.promise(...a))) as Toaster['promise'],
  update: pageToaster.update,
  dismiss: pageToaster.dismiss,
  toasts: pageToaster.toasts,
  subscribe: pageToaster.subscribe,
}) as GlassToastFn;

/**
 * Liquid Glass UI's GlassToaster (MIT, github.com/bilalgursen/liquid-glass): news that arrives on the page. The page
 * leans in towards the place the toast is about to stand, the toast comes up out of it, and a ripple runs out as the
 * page lets go. Toasts pile up behind the newest one; press the pile and it opens into a list under a header of two
 * glass buttons (Show less, and a cross that opens into Clear). Each toast is swiped away, closed from its corner, or
 * leaves by itself. F6 moves focus to the toasts.
 *
 * It shows the page's own queue (`glassToast()`), unless it has a `demo`: `basic` (a Notify button), `types` (a
 * button for each type and a promise) or `custom` (messages from people, with their initials) bring the docs demo
 * and a queue of their own.
 *
 * Attributes: `side` (top | bottom), `align` (start | center | end), `position` (`top-right` and the like, read
 * as `side` and `align`), `max-visible` (3), `title` (the open list's name), `label` (the region's name), `expanded`,
 * `gather` ("false" leaves the page still), `offset` (16), `less-label`, `clear-label`, `demo`. Property `toast` (its
 * queue). Events `usa:show` ({ id }) and `usa:dismiss` ({ id }).
 */
export interface UsaGlassToasterElement extends UsaElement {
  readonly toast: Toaster;
}

const NEWS = [
  { title: 'Event created', description: 'Friday, June 12 at 10:00', action: 'Undo' },
  { title: 'Message sent', description: 'To the whole design team', action: 'Undo' },
  { title: 'Hollis joined the board', description: 'They can edit the launch plan', action: 'Open' },
  { title: 'Invoice sent', description: 'Inès Moreau · $240.00', action: 'View' },
];
const MESSAGES = [
  { title: 'Hollis Grant', description: 'Can you review the draft before noon?', data: { initials: 'HG', color: '#2563eb' } },
  { title: 'Inès Moreau', description: 'The invoice went out this morning.', data: { initials: 'IM', color: '#db2777' } },
  { title: 'Tomás Rey', description: 'Lunch at one? The usual place.', data: { initials: 'TR', color: '#059669' } },
];

export function defineGlassToaster(tag = 'usa-glass-toaster'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassToaster extends Base {
    static get observedAttributes(): string[] {
      return ['side', 'align', 'position', 'max-visible', 'title', 'label', 'expanded', 'gather', 'offset', 'less-label', 'clear-label', 'demo'];
    }
    private _q: Toaster = pageToaster;
    get toast(): Toaster {
      return this._q;
    }
    mount(): void {
      injectLg();
      this.onCleanup(tuck(this));
      const demo = oneOf(this.getAttribute('demo'), ['', 'basic', 'types', 'custom'] as const, '');
      const pos = this.getAttribute('position');
      let side = oneOf(this.getAttribute('side'), ['top', 'bottom'] as const, demo === 'types' || demo === 'custom' ? 'bottom' : 'top');
      let align = oneOf(this.getAttribute('align'), ['start', 'center', 'end'] as const, demo === 'custom' ? 'center' : 'end');
      if (pos && !this.hasAttribute('side')) side = pos.startsWith('bottom') ? 'bottom' : 'top';
      if (pos && !this.hasAttribute('align')) align = /left$/.test(pos) ? 'start' : /center$/.test(pos) ? 'center' : 'end';
      const q = (this._q = demo ? createToaster(demo === 'custom' ? { duration: 8000 } : {}) : pageToaster);
      let render: GlassToastRender | undefined;
      if (demo === 'custom')
        render = (t: ToastData, parts) => {
          const sender = t.data as { initials: string; color: string };
          return {
            icon: h('span', { 'aria-hidden': 'true', class: 'grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white', style: { background: sender.color } }, sender.initials),
            children: [h('div', { class: 'flex min-w-0 flex-1 flex-col gap-0.5' }, parts.title(), parts.description()), ...[parts.action()].filter((n): n is HTMLElement => !!n)],
          };
        };
      const t: GlassToasterHandle = glassToaster({
        toaster: q,
        side,
        align,
        maxVisible: numIn(this.getAttribute('max-visible'), 1, 20, 3),
        expanded: this.flag('expanded'),
        gather: this.getAttribute('gather') !== 'false',
        offset: numIn(this.getAttribute('offset'), 0, 200, 16),
        title: this.getAttribute('title') ?? (demo === 'basic' ? 'Notifications' : undefined),
        label: this.getAttribute('label') ?? (demo === 'custom' ? 'Messages' : undefined),
        labels: { less: this.getAttribute('less-label') ?? undefined, clear: this.getAttribute('clear-label') ?? undefined },
        className: demo ? '' : ownClass(this),
        render,
      });
      let seen = new Set(q.toasts().map((x) => x.id));
      this.onCleanup(
        q.subscribe(() => {
          const now = new Set(q.toasts().map((x) => x.id));
          for (const id of now) if (!seen.has(id)) this.emit('show', { id });
          for (const id of seen) if (!now.has(id)) this.emit('dismiss', { id });
          seen = now;
        }),
      );
      this.onCleanup(() => t.destroy());
      if (!demo) return;

      // The docs demo: the button (or buttons) on the fine grid.
      const stage = h('div', { 'data-mo-lg': '', class: `relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center ${demo === 'custom' ? 'flex-col gap-4' : ''}` }, demoGrid(13, 7));
      const own = ownClass(this);
      if (own) stage.className += ` ${own}`;
      const buttons: ReturnType<typeof glassButton>[] = [];
      const button = (label: string, run: () => void, icon?: string) => {
        const b = glassButton({ label, size: icon ? 'lg' : 'md', icon: icon ? hugeicon(icon) : null, iconPosition: 'start' });
        b.el.addEventListener('click', run);
        buttons.push(b);
        return b.el;
      };
      if (demo === 'basic') {
        let count = 0;
        stage.append(
          button(
            'Notify',
            () => {
              const news = NEWS[count++ % NEWS.length];
              q(news.title, { description: news.description, action: { label: news.action } });
            },
            'notification01',
          ),
        );
      } else if (demo === 'types') {
        let uploads = 0;
        const upload = () => new Promise<void>((resolve, reject) => setTimeout(++uploads % 2 ? resolve : () => reject(new Error('Network error')), 2000));
        const send = () => {
          q.promise(upload, {
            loading: 'Uploading photos…',
            success: { title: 'Photos uploaded', description: '12 photos added to Summer trip' },
            error: { title: 'Upload failed', description: 'Check your connection and try again.', action: { label: 'Retry', onAction: send } },
          });
        };
        stage.append(
          h(
            'div',
            { class: 'flex max-w-sm flex-wrap justify-center gap-3' },
            button('Success', () => q.success('Changes saved')),
            button('Info', () => q.info('A new version is ready', { description: 'Reload the page to use it.' })),
            button('Warning', () => q.warning('Storage is almost full')),
            button('Error', () => q.error('Changes not saved', { description: 'You are offline. Reconnect, then try again.' })),
            button('Promise', send),
          ),
        );
      } else {
        let count = 0;
        const replied = h('p', { 'aria-live': 'polite', class: 'h-5 text-sm text-neutral-500 dark:text-neutral-400' });
        stage.append(
          button(
            'New message',
            () => {
              const message = MESSAGES[count++ % MESSAGES.length];
              q({ ...message, action: { label: 'Reply', onAction: () => void (replied.textContent = `Replying to ${message.title}`) } });
            },
            'mail01',
          ),
          replied,
        );
      }
      this.append(stage);
      this.onCleanup(() => {
        // The toasts leave with the demo.
        q.dismiss();
        buttons.forEach((b) => b.destroy());
        stage.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
