import { defineElement, type UsaElement } from '../base';
import css from './notification-bell.css?raw';

export interface BellNotice {
  id?: string;
  text: string;
  time?: string;
  read?: boolean;
}

/**
 * `<usa-notification-bell>` (7.4) — a bell button with an unread badge and a
 * dropdown list. `notify(n)` rings the bell (a pendulum swing), bumps the
 * badge and slides the notice in at the top of the list; opening the list and
 * “Mark all read” clears the badge (it shrinks away). Notices from `<li>`
 * children too. Esc / outside click close it. The bell is a `button` with
 * `aria-expanded` and a label including the unread count; the list is a
 * labelled region. `usa:notify`, `usa:read`. Reduced motion: no swing, bump
 * or slide.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a real bell. The body swings from its crown as a damped
 * pendulum and the clapper, a separate part, swings the other way a beat late and strikes, so the ring has weight
 * and overlap; the badge pops on a spring; the list opens out of the bell with the newest notice settling in at the
 * top. Cobalt unread marks, a calmer panel with a hairline edge. Tags, attributes, events and CSS variables are
 * unchanged.
 */
export interface UsaNotificationBellElement extends UsaElement {
  readonly unread: number;
  readonly notices: BellNotice[];
  open: boolean;
  notify(n: BellNotice | string): void;
  markAllRead(): void;
  ring(): void;
}

/** A damped swing in degrees at `n + 1` even steps: `amp` · e^(−ζωt) · sin(ω_d t), ending at 0. */
export function bellSwing(amp: number, n = 24, cycles = 2.6, zeta = 0.16, lag = 0): number[] {
  const w = cycles * 2 * Math.PI;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = Math.max(0, i / n - lag);
    out.push(i === n ? 0 : amp * Math.exp(-zeta * w * t * 1.6) * Math.sin(wd * t) || 0);
  }
  return out;
}
/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
export function bellPop(n = 12, zeta = 0.55): number[] {
  const w = 9;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}

export function defineNotificationBell(tag = 'usa-notification-bell'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaNotificationBell extends Base {
        static get observedAttributes(): string[] {
          return ['label'];
        }
        private _n: BellNotice[] = [];
        private _open = false;
        get unread(): number {
          return this._n.filter((n) => !n.read).length;
        }
        get notices(): BellNotice[] {
          return this._n.map((n) => ({ ...n }));
        }
        get open(): boolean {
          return this._open;
        }
        set open(v: boolean) {
          this.toggle(!!v);
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          const seed = Array.from(this.querySelectorAll<HTMLElement>(':scope > li'));
          this._n = seed.map((li, i) => ({ id: `n${i}`, text: li.textContent || '', time: li.dataset.time, read: li.hasAttribute('data-read') }));
          seed.forEach((li) => li.remove());
          this.insertAdjacentHTML('beforeend', '<button type="button" class="usa-nb-btn" data-usa-part aria-expanded="false"><svg class="usa-nb-bell" viewBox="0 0 24 24" aria-hidden="true"><g class="usa-nb-body"><path d="M12 3.2a5.8 5.8 0 0 0-5.8 5.8v3.9L4.4 16h15.2l-1.8-3.1V9A5.8 5.8 0 0 0 12 3.2z"/></g><path class="usa-nb-clapper" d="M10 18.4a2 2 0 0 0 4 0"/></svg><b class="usa-nb-badge"></b></button><div class="usa-nb-panel" data-usa-part role="region" hidden><header><strong>Notifications</strong><button type="button" class="usa-nb-read">Mark all read</button></header><ul class="usa-nb-list"></ul><p class="usa-nb-empty">You’re all caught up</p></div>');
          this.querySelector('.usa-nb-panel')!.setAttribute('aria-label', this.str('label', 'Notifications'));
          this.listen(this.querySelector('.usa-nb-btn')!, 'click', () => this.toggle());
          this.listen(this.querySelector('.usa-nb-read')!, 'click', () => this.markAllRead());
          this.listen(this, 'keydown', (e: KeyboardEvent) => e.key === 'Escape' && this._open && (this.toggle(false), (this.querySelector('.usa-nb-btn') as HTMLElement).focus()));
          this.listen(document, 'pointerdown', (e: Event) => this._open && !this.contains(e.target as Node) && this.toggle(false));
          this.render(null);
        }

        toggle(force?: boolean): void {
          const on = force ?? !this._open;
          this._open = on;
          const p = this.querySelector('.usa-nb-panel') as HTMLElement | null;
          if (!p) return;
          p.hidden = !on;
          this.querySelector('.usa-nb-btn')!.setAttribute('aria-expanded', String(on));
          // the list opens out of the bell, on a spring
          if (on && !this.reduced) this.motion(p, bellPop(14, 0.7).map((k, i, a) => ({ transform: `translateY(${(-10 * (1 - k)).toFixed(2)}px) scale(${(0.94 + 0.06 * k).toFixed(4)})`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 340, easing: 'linear' });
        }

        ring(): void {
          if (this.reduced) return;
          // the body swings from its crown; the clapper swings the other way a beat late and strikes
          this.motion(this.querySelector('.usa-nb-bell')!, bellSwing(16).map((d) => ({ transform: `rotate(${d.toFixed(2)}deg)` })), { duration: 900, easing: 'linear' });
          const clap = this.querySelector('.usa-nb-clapper');
          if (clap) this.motion(clap, bellSwing(-9, 24, 2.6, 0.16, 0.06).map((d) => ({ transform: `translateX(${(d * 0.3).toFixed(2)}px)` })), { duration: 900, easing: 'linear' });
        }

        notify(n: BellNotice | string): void {
          const item: BellNotice = typeof n === 'string' ? { text: n } : { ...n };
          item.id = item.id || `n${Date.now().toString(36)}${this._n.length}`;
          item.read = !!item.read;
          this._n.unshift(item);
          this.ring();
          this.render(item.id);
          this.emit('notify', { notice: { ...item } });
        }

        markAllRead(): void {
          if (!this.unread) return;
          this._n.forEach((n) => (n.read = true));
          this.render(null);
          this.emit('read', {});
        }

        private render(added: string | null): void {
          const list = this.querySelector('.usa-nb-list') as HTMLElement;
          list.textContent = '';
          for (const n of this._n) {
            const li = document.createElement('li');
            li.className = 'usa-nb-item';
            if (!n.read) li.dataset.unread = '';
            li.innerHTML = '<span class="usa-nb-text"></span><time></time>';
            (li.querySelector('.usa-nb-text') as HTMLElement).textContent = n.text;
            (li.querySelector('time') as HTMLElement).textContent = n.time || '';
            list.appendChild(li);
            if (n.id === added && !this.reduced) this.motion(li, bellPop(14, 0.68).map((k, i, a) => ({ transform: `translateY(${(-14 * (1 - k)).toFixed(2)}px)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.2) })), { duration: 380, easing: 'linear' });
          }
          (this.querySelector('.usa-nb-empty') as HTMLElement).hidden = this._n.length > 0;
          const u = this.unread;
          const badge = this.querySelector('.usa-nb-badge') as HTMLElement;
          const had = badge.textContent !== '';
          badge.textContent = u ? (u > 99 ? '99+' : String(u)) : '';
          this.querySelector('.usa-nb-btn')!.setAttribute('aria-label', `${this.str('label', 'Notifications')}${u ? `, ${u} unread` : ''}`);
          if (!this.reduced && added) this.motion(badge, bellPop().map((k) => ({ transform: `scale(${(0.4 + 0.6 * k).toFixed(4)})` })), { duration: 420, delay: 120, easing: 'linear', fill: 'backwards' });
          else if (!this.reduced && had && !u) this.motion(badge, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.8,.4)' });
        }
      }
      return UsaNotificationBell as unknown as CustomElementConstructor;
    },
    { id: 'notification-bell', text: css }
  );
}
