import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import css from './paw-refresh-18.css?raw';

/**
 * Pull to refresh with a cat's paw (18.0, after 观默 @guanmo_ai, 2026-12-01): wrap a list and pull it down from the top;
 * a soft pink 3D paw reaches down from above, its toe beans spreading as you pull. Let go past the line and the paw pats
 * the list twice while it refreshes, then pulls back up; let go early and it slips away. `done()` ends a refresh you
 * handle yourself; otherwise it ends after `duration`. A Refresh button appears when it has keyboard focus.
 * Under reduced motion the paw appears and leaves without stretching or patting.
 *
 * Attributes: `threshold` (px, 80), `duration` (seconds, 1.6; 0 waits for `done()`), `label` (Refresh), `haptics`.
 * Events: `usa:refresh` ({}) when a refresh starts (cancel it to stop the default end), `usa:done` ({}) when it ends.
 * Methods: `refresh()`, `done()`.
 */
export interface UsaPawRefreshElement extends UsaElement {
  refresh(): void;
  done(): void;
}

const PAW = `<svg viewBox="0 0 120 150" aria-hidden="true">
<defs><radialGradient id="usa-pr-fur" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe4ec"/><stop offset=".55" stop-color="#ffb3c8"/><stop offset="1" stop-color="#f2849f"/></radialGradient>
<radialGradient id="usa-pr-bean" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd0dd"/><stop offset="1" stop-color="#e85d84"/></radialGradient></defs>
<path class="usa-pr-arm" d="M34 0h52v86H34z"/>
<g class="usa-pr-hand"><ellipse cx="60" cy="104" rx="40" ry="36" fill="url(#usa-pr-fur)"/>
<ellipse class="usa-pr-pad" cx="60" cy="114" rx="16" ry="13" fill="url(#usa-pr-bean)"/>
<g class="usa-pr-toes"><ellipse cx="36" cy="94" rx="8" ry="9" fill="url(#usa-pr-bean)"/><ellipse cx="51" cy="86" rx="8" ry="9.5" fill="url(#usa-pr-bean)"/><ellipse cx="69" cy="86" rx="8" ry="9.5" fill="url(#usa-pr-bean)"/><ellipse cx="84" cy="94" rx="8" ry="9" fill="url(#usa-pr-bean)"/></g>
<ellipse cx="46" cy="80" rx="14" ry="6" fill="#fff" opacity=".45"/></g></svg>`;


let seq = 0;

export function definePawRefresh(tag = 'usa-paw-refresh'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PawRefresh extends Base {
    static get observedAttributes(): string[] {
      return ['threshold', 'duration', 'label', 'haptics'];
    }
    private _api: { refresh: () => void; done: () => void } | null = null;
    refresh(): void {
      this._api?.refresh();
    }
    done(): void {
      this._api?.done();
    }
    mount(): void {
      const root = make('div', 'usa-pr');
      const own = Array.from(this.childNodes);
      const head = make('div', 'usa-pr-head');
      head.setAttribute('aria-hidden', 'true');
      const id = ++seq;
      head.innerHTML = PAW.replace(/usa-pr-(fur|bean)/g, `usa-pr-$1-${id}`);
      const btn = make('button', 'usa-pr-btn', this.str('label', 'Refresh')) as HTMLButtonElement;
      btn.type = 'button';
      const live = make('span', 'usa-pr-live');
      live.setAttribute('aria-live', 'polite');
      const list = make('div', 'usa-pr-list');
      list.append(...own);
      root.append(btn, head, list, live);
      this.append(root);
      const threshold = Math.max(40, this.num('threshold', 80));
      const max = threshold * 1.8;
      let pull = 0;
      let state: 'idle' | 'pull' | 'busy' | 'back' = 'idle';
      let start: { y: number; id: number } | null = null;
      let stop: (() => void) | null = null;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const set = (v: number) => {
        pull = Math.max(0, v);
        root.style.setProperty('--pull', `${pull.toFixed(1)}px`);
        root.style.setProperty('--k', Math.min(1.2, pull / threshold).toFixed(3));
        root.toggleAttribute('data-ready', pull >= threshold && state === 'pull');
      };
      const animateTo = (to: number, ms: number, then?: () => void) => {
        stop?.();
        stop = null;
        if (this.reduced) {
          set(to);
          return then?.();
        }
        const from = pull;
        let t0 = -1;
        stop = onFrame((t: number) => {
          if (t0 < 0) t0 = t;
          const k = Math.min(1, (t - t0) / ms);
          set(from + (to - from) * (1 - Math.pow(1 - k, 3)));
          if (k >= 1) {
            stop?.();
            stop = null;
            then?.();
          }
        }, root);
      };
      const end = () => {
        if (state !== 'busy') return;
        clearTimeout(timer);
        state = 'back';
        root.removeAttribute('data-busy');
        live.textContent = '';
        animateTo(0, 380, () => {
          state = 'idle';
          this.emit('done', {});
        });
      };
      const begin = () => {
        if (state === 'busy') return;
        state = 'busy';
        root.toggleAttribute('data-busy', true);
        root.removeAttribute('data-ready');
        live.textContent = 'Refreshing';
        tick(this, [8, 50, 8]);
        animateTo(threshold, 260);
        const go = this.emit('refresh', {});
        const d = this.num('duration', 1.6);
        if (go && d > 0) timer = setTimeout(end, d * 1000);
      };
      this._api = { refresh: begin, done: end };
      this.listen(list, 'pointerdown', (e: PointerEvent) => {
        if (state !== 'idle' || list.scrollTop > 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
        start = { y: e.clientY, id: e.pointerId };
      });
      this.listen(list, 'pointermove', (e: PointerEvent) => {
        if (!start || e.pointerId !== start.id) return;
        const dy = e.clientY - start.y;
        if (state === 'idle' && dy > 6) {
          state = 'pull';
          list.setPointerCapture?.(e.pointerId);
        }
        if (state !== 'pull') return;
        // rubber band: the further you pull, the less it follows
        set(max * (1 - Math.exp(-Math.max(0, dy) / max)));
        e.preventDefault();
      });
      const release = () => {
        if (!start) return;
        start = null;
        if (state !== 'pull') return;
        if (pull >= threshold) begin();
        else {
          state = 'back';
          animateTo(0, 300, () => (state = 'idle'));
        }
      };
      this.listen(list, 'pointerup', release);
      this.listen(list, 'pointercancel', release);
      this.listen(btn, 'click', () => begin());
      set(0);
      this.onCleanup(() => {
        stop?.();
        clearTimeout(timer);
        this._api = null;
        this.append(...Array.from(list.childNodes));
        root.remove();
      });
    }
  }, { id: 'paw-refresh-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
