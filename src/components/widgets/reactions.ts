import { defineElement, type UsaElement } from '../base';
import css from './reactions.css?raw';

/**
 * `<usa-reactions>` (7.4) — an emoji reaction bar (Slack / iMessage style).
 * `emojis` ("👍,❤️,😂,🎉") with optional `counts` ("3,1,0,0"). Clicking a pill
 * toggles your reaction: the count rolls up / down, the emoji pops and a few
 * copies float up. A ＋ button opens a small picker that springs open. Each
 * pill is a `button` with `aria-pressed` and a label ("❤️ 2 reactions").
 * `usa:react` (`{ emoji, on, count }`). Reduced motion: no pop, roll or float.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a reaction that lands. The emoji pops on a spring
 * with a small tilt that settles; the old count rolls out as the new one rolls in, up when you add and down when
 * you take back; a few copies drift up on gentle curves and fade; the picker unfolds from the ＋ button with its
 * emoji coming in one after another, and each grows a little under the pointer.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
export function rxSpring(n = 18, zeta = 0.42): number[] {
  const w = 11;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
const SMILE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="10" r="6.4"/><path d="M6.6 11.6a3 3 0 0 0 4.8 0"/><path d="M15.6 2.6v4.2M13.5 4.7h4.2"/><circle class="usa-rx-eye" cx="7" cy="8.6" r=".6"/><circle class="usa-rx-eye" cx="11" cy="8.6" r=".6"/></svg>';
export interface UsaReactionsElement extends UsaElement {
  /** emoji → count */
  readonly counts: Record<string, number>;
  /** Your active reactions. */
  readonly mine: string[];
  toggle(emoji: string, on?: boolean): void;
}

/** Parse "👍,❤️" + "3,1" into ordered [emoji, count] pairs (7.4). */
export function parseReactions(emojis: string, counts = ''): [string, number][] {
  const c = counts.split(',').map((n) => Math.max(0, parseInt(n, 10) || 0));
  return emojis.split(',').map((e) => e.trim()).filter(Boolean).map((e, i) => [e, c[i] || 0]);
}

export function defineReactions(tag = 'usa-reactions'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaReactions extends Base {
        static get observedAttributes(): string[] {
          return ['emojis', 'counts', 'picker'];
        }
        private _c = new Map<string, number>();
        private _mine = new Set<string>();
        get counts(): Record<string, number> {
          return Object.fromEntries(this._c);
        }
        get mine(): string[] {
          return Array.from(this._mine);
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          this.setAttribute('role', 'group');
          if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Reactions');
          this._c = new Map(parseReactions(this.str('emojis', '👍,❤️,😂,🎉'), this.str('counts', '')));
          this.insertAdjacentHTML('beforeend', '<span class="usa-rx-row" data-usa-part></span><button type="button" class="usa-rx-add" data-usa-part aria-label="Add reaction" aria-expanded="false">' + SMILE + '</button><span class="usa-rx-picker" data-usa-part hidden></span>');
          const picker = this.querySelector('.usa-rx-picker') as HTMLElement;
          for (const e of this.str('picker', '👍,❤️,😂,🎉,😮,😢,🔥,👀').split(',').map((s) => s.trim()).filter(Boolean)) {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = e;
            b.setAttribute('aria-label', `React ${e}`);
            this.listen(b, 'click', () => (this.toggle(e, true), this.pick(false)));
            picker.appendChild(b);
          }
          this.listen(this.querySelector('.usa-rx-add')!, 'click', () => this.pick(picker.hidden === true));
          this.listen(this, 'keydown', (e: KeyboardEvent) => e.key === 'Escape' && this.pick(false));
          this.render(null);
        }

        private pick(open: boolean): void {
          const p = this.querySelector('.usa-rx-picker') as HTMLElement;
          p.hidden = !open;
          this.querySelector('.usa-rx-add')!.setAttribute('aria-expanded', String(open));
          const add = this.querySelector('.usa-rx-add') as HTMLElement;
          p.style.transformOrigin = `${(add.offsetLeft + add.offsetWidth / 2).toFixed(0)}px 100%`;
          if (open && !this.reduced) {
            // the picker unfolds from the ＋ button; its emoji come in one after another
            const k = rxSpring(16, 0.6);
            this.motion(p, k.map((v, i, a) => ({ transform: `translateY(${(8 * (1 - v)).toFixed(2)}px) scale(${(0.6 + 0.4 * v).toFixed(4)})`, opacity: Math.min(1, (i / (a.length - 1)) * 3) })), { duration: 380, easing: 'linear' });
            Array.from(p.children).forEach((b, i) => this.motion(b as HTMLElement, k.map((v) => ({ transform: `translateY(${(6 * (1 - v)).toFixed(2)}px) scale(${(0.5 + 0.5 * v).toFixed(4)})`, opacity: Math.min(1, v * 1.4) })), { duration: 360, delay: 40 + i * 22, easing: 'linear', fill: 'backwards' }));
          }
        }

        toggle(emoji: string, on?: boolean): void {
          const has = this._mine.has(emoji);
          const want = on ?? !has;
          if (want === has) return;
          const n = Math.max(0, (this._c.get(emoji) || 0) + (want ? 1 : -1));
          this._c.set(emoji, n);
          want ? this._mine.add(emoji) : this._mine.delete(emoji);
          this.render(emoji, want);
          this.emit('react', { emoji, on: want, count: n });
        }

        private render(changed: string | null, up = true): void {
          const row = this.querySelector('.usa-rx-row') as HTMLElement;
          for (const [e, n] of this._c) {
            let b = Array.from(row.children).find((x) => (x as HTMLElement).dataset.e === e) as HTMLElement | undefined;
            if (!b) {
              b = document.createElement('button');
              b.setAttribute('type', 'button');
              b.className = 'usa-rx-pill';
              b.dataset.e = e;
              b.innerHTML = '<span class="usa-rx-emo" aria-hidden="true"></span><span class="usa-rx-n" aria-hidden="true"></span>';
              (b.querySelector('.usa-rx-emo') as HTMLElement).textContent = e;
              this.listen(b, 'click', () => this.toggle(e));
              row.appendChild(b);
            }
            b.hidden = n === 0 && !this._mine.has(e);
            b.setAttribute('aria-pressed', String(this._mine.has(e)));
            b.setAttribute('aria-label', `${e} ${n} reaction${n === 1 ? '' : 's'}`);
            const num = b.querySelector('.usa-rx-n') as HTMLElement;
            num.textContent = String(n);
            if (changed === e && !this.reduced) {
              const k = rxSpring();
              // the emoji pops with a small tilt that settles
              this.motion(b.querySelector('.usa-rx-emo')!, k.map((v, i, a) => {
                const t = i / (a.length - 1);
                const sc = up ? 0.55 + 0.45 * v : 1 - 0.18 * Math.sin(Math.PI * t);
                return { transform: `scale(${sc.toFixed(4)}) rotate(${(up ? -14 * (1 - v) : 0).toFixed(2)}deg)` };
              }), { duration: 520, easing: 'linear' });
              // the old count rolls out while the new one rolls in
              const ghost = document.createElement('span');
              ghost.className = 'usa-rx-n usa-rx-old';
              ghost.setAttribute('aria-hidden', 'true');
              ghost.textContent = String(up ? n - 1 : n + 1);
              num.after(ghost);
              const out = this.motion(ghost, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${up ? -100 : 100}%)`, opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
              if (out) out.finished.then(() => ghost.remove(), () => ghost.remove());
              else ghost.remove();
              this.motion(num, rxSpring(14, 0.7).map((v, i, a) => ({ transform: `translateY(${((up ? 100 : -100) * (1 - v)).toFixed(1)}%)`, opacity: Math.min(1, (i / (a.length - 1)) * 2.5) })), { duration: 340, delay: 40, easing: 'linear', fill: 'backwards' });
              if (up) this.float(b, e);
            }
          }
        }

        private float(b: HTMLElement, e: string): void {
          // a few copies drift up on gentle curves, each its own way, and fade
          const paths = [[-16, -44, 0.9], [4, -54, 1], [18, -40, 0.8]];
          paths.forEach(([dx, dy, sc], i) => {
            const s = document.createElement('span');
            s.className = 'usa-rx-float';
            s.setAttribute('aria-hidden', 'true');
            s.textContent = e;
            b.appendChild(s);
            const n = 20;
            const frames: Keyframe[] = [];
            for (let j = 0; j <= n; j++) {
              const t = j / n;
              const rise = 1 - Math.pow(1 - t, 2.2);
              const x = dx * Math.sin(t * Math.PI * 0.5) + 3 * Math.sin(t * Math.PI * 2 + i);
              frames.push({ transform: `translate(calc(-50% + ${x.toFixed(2)}px), ${(dy * rise).toFixed(2)}px) scale(${(0.5 + (sc - 0.5) * Math.min(1, t * 3)).toFixed(3)})`, opacity: t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45) });
            }
            const a = this.motion(s, frames, { duration: 820 + i * 60, delay: i * 70, easing: 'linear', fill: 'backwards' });
            if (a) a.finished.then(() => s.remove(), () => s.remove());
            else s.remove();
          });
        }
      }
      return UsaReactions as unknown as CustomElementConstructor;
    },
    { id: 'reactions', text: css }
  );
}
