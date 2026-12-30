import { defineElement, type UsaElement } from '../base';
import css from './xp-bar.css?raw';

/**
 * `<usa-xp-bar>` (7.5) — an experience bar: `level`, `xp`, `per` (XP per
 * level, default 100). `add(n)` fills the bar smoothly; when it overflows the
 * bar fills to the end, the level badge pops (“Level up!”) and the bar restarts
 * with the remainder — several levels in a row if needed. A `progressbar`
 * labelled "Level 3, 40 of 100 XP"; level-ups are announced politely.
 * `usa:xp` (`{ level, xp, gained }`), `usa:levelup` (`{ level }`).
 * Reduced motion: the bar and level change at once, no pop.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, XP poured in. The fill springs to its new length
 * with a soft lit edge and a sheen that runs along it while it moves; on a level-up the bar rushes to the end,
 * a flash sweeps the track, the badge dips and pops on a spring as a gold ring spreads from it, and the bar
 * refills from empty with what is left over.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
export function xpSpring(n = 20, zeta = 0.62): number[] {
  const w = 9;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
export interface UsaXpBarElement extends UsaElement {
  level: number;
  xp: number;
  add(n: number): void;
}

/** Apply `gain` XP to (level, xp) with `per` XP per level (7.5). */
export function levelFor(level: number, xp: number, gain: number, per = 100): { level: number; xp: number; ups: number } {
  const p = Math.max(1, per);
  let total = Math.max(0, xp + gain);
  let ups = 0;
  while (total >= p) {
    total -= p;
    ups++;
  }
  return { level: level + ups, xp: total, ups };
}

export function defineXpBar(tag = 'usa-xp-bar'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaXpBar extends Base {
        static get observedAttributes(): string[] {
          return ['level', 'xp', 'per'];
        }
        private _busy = false;
        get level(): number {
          return Math.max(1, Math.floor(this.num('level', 1)));
        }
        set level(v: number) {
          this.setAttribute('level', String(v));
        }
        get xp(): number {
          return Math.max(0, this.num('xp', 0));
        }
        set xp(v: number) {
          this.setAttribute('xp', String(v));
        }
        private get per(): number {
          return Math.max(1, this.num('per', 100));
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          this.insertAdjacentHTML(
            'beforeend',
            '<b class="usa-xp-lvl" data-usa-part aria-hidden="true"></b><span class="usa-xp-track" data-usa-part><i class="usa-xp-fill"></i><i class="usa-xp-flash"></i></span><span class="usa-xp-num" data-usa-part aria-hidden="true"></span><span class="usa-xp-live" data-usa-part aria-live="polite"></span>'
          );
          this.setAttribute('role', 'progressbar');
          this.setAttribute('aria-valuemin', '0');
          this.paint(false);
        }

        changed(): void {
          if (!this._busy && this.querySelector('.usa-xp-fill')) this.paint(false);
        }

        private paint(animate: boolean, from?: number): void {
          const per = this.per;
          const xp = Math.min(this.xp, per);
          (this.querySelector('.usa-xp-lvl') as HTMLElement).textContent = String(this.level);
          (this.querySelector('.usa-xp-num') as HTMLElement).textContent = `${Math.round(xp)} / ${per} XP`;
          this.setAttribute('aria-valuemax', String(per));
          this.setAttribute('aria-valuenow', String(Math.round(xp)));
          this.setAttribute('aria-label', `Level ${this.level}, ${Math.round(xp)} of ${per} XP`);
          const fill = this.querySelector('.usa-xp-fill') as HTMLElement;
          const to = `scaleX(${(xp / per).toFixed(4)})`;
          if (animate && !this.reduced && from !== undefined) {
            // the fill springs to its new length; a sheen runs along it while it moves
            const k1 = xp / per;
            this.motion(fill, xpSpring().map((v) => ({ transform: `scaleX(${Math.max(0, from + (k1 - from) * v).toFixed(4)})` })), { duration: 700, easing: 'linear' });
            this.dataset.filling = '';
            this.motion(fill, [{ backgroundPosition: '100% 0, 0 0' }, { backgroundPosition: '-60% 0, 0 0' }], { duration: 700, easing: 'cubic-bezier(.3,.6,.4,1)' })?.finished.then(() => delete this.dataset.filling, () => delete this.dataset.filling);
          }
          fill.style.transform = to;
        }

        add(n: number): void {
          const per = this.per;
          const start = this.level;
          const r = levelFor(start, Math.min(this.xp, per), Number(n) || 0, per);
          const fill = this.querySelector('.usa-xp-fill') as HTMLElement | null;
          const fromK = Math.min(this.xp, per) / per;
          this._busy = true;
          this.level = r.level;
          this.xp = r.xp;
          this._busy = false;
          if (!fill) return;
          if (r.ups && !this.reduced) {
            // the bar rushes to the end, a flash sweeps the track, the badge dips and pops as a gold ring spreads
            this.motion(fill, [{ transform: `scaleX(${fromK.toFixed(4)})` }, { transform: 'scaleX(1)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.9,.6)' });
            this.motion(this.querySelector('.usa-xp-flash')!, [{ transform: 'translateX(-100%)', opacity: 0 }, { transform: 'translateX(-30%)', opacity: 1, offset: 0.4 }, { transform: 'translateX(100%)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-out', fill: 'backwards' });
            const lvl = this.querySelector('.usa-xp-lvl') as HTMLElement;
            const k = xpSpring(22, 0.38);
            this.motion(lvl, k.map((v, i, a) => ({ transform: `scale(${(i / (a.length - 1) < 0.12 ? 1 - 1.2 * (i / (a.length - 1)) : 0.86 + 0.14 * v).toFixed(4)})` })), { duration: 640, delay: 320, easing: 'linear' });
            this.motion(lvl, [{ boxShadow: '0 0 0 0 rgb(242 178 62/.6)' }, { boxShadow: '0 0 0 14px rgb(242 178 62/0)' }], { duration: 700, delay: 360, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards', composite: 'add' } as KeyframeAnimationOptions);
            this.dataset.levelup = '';
            setTimeout(() => {
              delete this.dataset.levelup;
            }, 1300);
            setTimeout(() => this.isConnected && this.paint(true, 0), 420);
            this.paint(false);
            fill.style.transform = 'scaleX(1)';
          } else this.paint(true, fromK);
          if (r.ups) {
            (this.querySelector('.usa-xp-live') as HTMLElement).textContent = `Level up! Level ${r.level}`;
            this.emit('levelup', { level: r.level });
          }
          this.emit('xp', { level: r.level, xp: r.xp, gained: n });
        }
      }
      return UsaXpBar as unknown as CustomElementConstructor;
    },
    { id: 'xp-bar', text: css }
  );
}
