import { defineElement, type UsaElement } from '../base';
import css from './product-gallery.css?raw';

/**
 * `<usa-product-gallery>` (7.3) — a product image gallery from its `<img>`
 * children: a large stage plus a thumbnail strip. Picking a thumbnail (click,
 * ←/→, swipe on touch) cross-slides the stage in the direction of travel; the
 * active thumbnail's ring glides to it. Hovering the stage zooms the photo
 * under the pointer (`zoom`, default 2; `nozoom` turns it off). `index`
 * property / attribute; `usa:change` (`{ index }`). The stage is a labelled
 * `group` whose label says "Image 2 of 4: alt". Reduced motion: images swap
 * instantly and the hover zoom is off.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a photo you can turn over in your hands. Changing
 * photo, the new one slides in over the old from the side of travel on a spring, casting a soft shadow, while the
 * old one drifts back a little and dims, as a page turned over a stack;
 * the ring travels to the picked thumbnail, its front edge leading; the hover zoom eases in and follows the
 * pointer softly instead of snapping; a small "2 / 4" plate on the stage says where you are.
 */
/** A damped spring from 0 to 1 at `n + 1` even steps, ending exactly at 1. */
export function pgSpring(n = 20, zeta = 0.78, w = 9): number[] {
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
export interface UsaProductGalleryElement extends UsaElement {
  index: number;
  readonly count: number;
  go(i: number): void;
  next(): void;
  prev(): void;
}

/** Wrap an index into 0..n-1 (7.3). */
export const wrapIndex = (i: number, n: number): number => (n ? ((i % n) + n) % n : 0);

export function defineProductGallery(tag = 'usa-product-gallery'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaProductGallery extends Base {
        static get observedAttributes(): string[] {
          return ['index', 'nozoom', 'zoom'];
        }
        private _i = 0;
        private _imgs: HTMLImageElement[] = [];
        private _prev = '';

        get count(): number {
          return this._imgs.length;
        }
        get index(): number {
          return this._i;
        }
        set index(v: number) {
          this.go(v);
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          this._imgs = Array.from(this.querySelectorAll<HTMLImageElement>(':scope > img'));
          this._imgs.forEach((im) => (im.hidden = true));
          this.insertAdjacentHTML('beforeend', '<div class="usa-pg2-stage" data-usa-part role="group" tabindex="0"><img class="usa-pg2-main" alt=""><span class="usa-pg2-count" aria-hidden="true"></span></div><div class="usa-pg2-thumbs" data-usa-part role="tablist" aria-label="Product images"></div>');
          const thumbs = this.querySelector('.usa-pg2-thumbs') as HTMLElement;
          this._imgs.forEach((im, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'usa-pg2-thumb';
            b.setAttribute('role', 'tab');
            b.setAttribute('aria-label', im.alt || `Image ${i + 1}`);
            const thumbnail = document.createElement('img');
            thumbnail.alt = '';
            const src = im.getAttribute('src');
            if (src !== null) thumbnail.setAttribute('src', src);
            b.appendChild(thumbnail);
            this.listen(b, 'click', () => this.go(i));
            thumbs.appendChild(b);
          });
          thumbs.insertAdjacentHTML('beforeend', '<i class="usa-pg2-ring" aria-hidden="true"></i>');
          const stage = this.querySelector('.usa-pg2-stage') as HTMLElement;
          const main = this.querySelector('.usa-pg2-main') as HTMLImageElement;
          this.listen(stage, 'keydown', (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') (this.next(), e.preventDefault());
            if (e.key === 'ArrowLeft') (this.prev(), e.preventDefault());
          });
          this.listen(thumbs, 'keydown', (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.key === 'ArrowRight' ? this.next() : this.prev();
              (thumbs.children[this._i] as HTMLElement)?.focus();
              e.preventDefault();
            }
          });
          let sx = 0;
          this.listen(stage, 'pointerdown', (e: PointerEvent) => (sx = e.clientX));
          this.listen(stage, 'pointerup', (e: PointerEvent) => {
            const dx = e.clientX - sx;
            if (e.pointerType !== 'mouse' && Math.abs(dx) > 40) dx < 0 ? this.next() : this.prev();
          });
          this.listen(stage, 'pointermove', (e: PointerEvent) => {
            if (e.pointerType !== 'mouse' || this.reduced || this.flag('nozoom')) return;
            const r = stage.getBoundingClientRect();
            main.style.transformOrigin = `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`;
            main.style.transform = `scale(${this.num('zoom', 2)})`;
          });
          this.listen(stage, 'pointerleave', () => (main.style.transform = ''));
          this._i = wrapIndex(this.num('index', 0), this.count);
          this.paint(0);
        }

        changed(): void {
          if (this.isConnected && this._imgs.length) this.go(this.num('index', 0));
        }

        go(i: number): void {
          const n = wrapIndex(Math.round(i), this.count);
          if (n === this._i) return;
          const dir = n > this._i ? 1 : -1;
          this._i = n;
          this.paint(dir);
          this.emit('change', { index: n });
        }
        next(): void {
          this.go(wrapIndex(this._i + 1, this.count));
        }
        prev(): void {
          this.go(wrapIndex(this._i - 1, this.count));
        }

        private paint(dir: number): void {
          const im = this._imgs[this._i];
          const main = this.querySelector('.usa-pg2-main') as HTMLImageElement | null;
          if (!im || !main) return;
          main.src = im.getAttribute('src') || '';
          main.alt = im.alt;
          this.querySelector('.usa-pg2-stage')!.setAttribute('aria-label', `Image ${this._i + 1} of ${this.count}${im.alt ? `: ${im.alt}` : ''}`);
          const thumbs = Array.from(this.querySelectorAll<HTMLElement>('.usa-pg2-thumb'));
          thumbs.forEach((t, k) => (t.setAttribute('aria-selected', String(k === this._i)), (t.tabIndex = k === this._i ? 0 : -1)));
          const t = thumbs[this._i];
          const ring = this.querySelector('.usa-pg2-ring') as HTMLElement;
          if (t && ring) {
            const x0 = parseFloat((ring.style.transform.match(/translateX\(([-\d.]+)px\)/) || [])[1] || 'NaN');
            const w0 = parseFloat(ring.style.width) || 0;
            const x1 = t.offsetLeft;
            const w1 = t.offsetWidth || 56;
            ring.style.transform = `translateX(${x1}px)`;
            ring.style.width = `${w1}px`;
            // the ring travels to the picked thumbnail, its front edge leading
            if (dir && !this.reduced && Number.isFinite(x0) && x0 !== x1) {
              const lead = pgSpring(18, 0.72, 12);
              const trail = pgSpring(18, 0.8, 8);
              this.motion(ring, lead.map((a, k) => {
                const b = trail[k];
                const l = x1 > x0 ? x0 + (x1 - x0) * b : x0 + (x1 - x0) * a;
                const r = x1 > x0 ? x0 + w0 + (x1 + w1 - x0 - w0) * a : x0 + w0 + (x1 + w1 - x0 - w0) * b;
                return { transform: `translateX(${l.toFixed(2)}px)`, width: `${Math.max(8, r - l).toFixed(2)}px` };
              }), { duration: 460, easing: 'linear' });
            }
          }
          const count = this.querySelector('.usa-pg2-count') as HTMLElement | null;
          if (count) count.textContent = this.count > 1 ? `${this._i + 1} / ${this.count}` : '';
          if (dir && !this.reduced) {
            // the old photo slides away and dims while the new one comes in from the side of travel
            const stage = this.querySelector('.usa-pg2-stage') as HTMLElement;
            const ghost = main.cloneNode() as HTMLImageElement;
            ghost.className = 'usa-pg2-main usa-pg2-ghost';
            ghost.alt = '';
            ghost.setAttribute('aria-hidden', 'true');
            ghost.src = this._prev || '';
            ghost.style.transform = '';
            if (this._prev) {
              stage.insertBefore(ghost, main);
              const out = this.motion(ghost, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `translateX(${-dir * 30}%)`, filter: 'brightness(.72)' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' });
              if (out) out.finished.then(() => ghost.remove(), () => ghost.remove());
              else ghost.remove();
            }
            this.motion(main, pgSpring(24, 0.92, 9).map((v) => ({ transform: `translateX(${(dir * 100 * (1 - Math.min(1, v))).toFixed(2)}%)`, boxShadow: `${(-dir * 18 * (1 - v)).toFixed(1)}px 0 28px rgb(0 0 0/${(0.22 * (1 - v)).toFixed(3)})` })), { duration: 560, easing: 'linear' });
          }
          this._prev = main.getAttribute('src') || '';
        }
      }
      return UsaProductGallery as unknown as CustomElementConstructor;
    },
    { id: 'product-gallery', text: css }
  );
}
