import { defineElement, type UsaElement } from '../base';
import css from './file-drop.css?raw';

/**
 * `<usa-file-drop>` (6.9) — a file drop zone. Dragging files over it lights
 * the zone with marching-ants borders and lifts the icon; dropping (or
 * choosing via the built-in file input — click / Enter / Space) flies each
 * file into a list with a progress bar. Progress is yours to report with
 * `setProgress(index, 0–1)`, or `simulate` fakes it for demos; a finished
 * file draws a check. Attributes `accept`, `multiple`, `label`. Event
 * `usa:files` (`{ files }`). Reduced motion: no ants, lift or fly-in.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, a tray that leans in to take the file. While a file is
 * over it the tray lifts, its edge firms up and the arrow bobs toward it; a dropped file is set down in the list on
 * a spring, one after another; when it finishes the bar gives way to a drawn check in a soft green ring. Drawn tray
 * icon, cobalt by default. Tags, attributes, events and CSS variables are unchanged.
 */
export interface UsaFileDropElement extends UsaElement {
  readonly files: File[];
  setProgress(index: number, value: number): void;
  addFiles(files: ArrayLike<File>): void;
  clear(): void;
}

const size = (n: number): string => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
export function dropSpring(n = 14, zeta = 0.62): number[] {
  const w = 9.5;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
const TRAY = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="usa-fd-tray" d="M5 19v5.5A2.5 2.5 0 0 0 7.5 27h17a2.5 2.5 0 0 0 2.5-2.5V19"/><g class="usa-fd-arrow"><path d="M16 20V5.5"/><path d="M10.5 11 16 5.5 21.5 11"/></g></svg>';

export function defineFileDrop(tag = 'usa-file-drop'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaFileDrop extends Base {
        static get observedAttributes(): string[] {
          return ['label', 'accept', 'multiple', 'simulate'];
        }
        private _files: File[] = [];
        private _depth = 0;

        get files(): File[] {
          return this._files.slice();
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          const label = this.str('label', 'Drop files here or browse');
          this.insertAdjacentHTML('afterbegin', `<div class="usa-fd-zone" data-usa-part role="button" tabindex="0"><svg class="usa-fd-ants" aria-hidden="true"><rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" rx="14"/></svg><span class="usa-fd-icon" aria-hidden="true">${TRAY}</span><span class="usa-fd-label"></span><input type="file" hidden></div><ul class="usa-fd-list" data-usa-part aria-live="polite"></ul>`);
          const zone = this.querySelector('.usa-fd-zone') as HTMLElement;
          (zone.querySelector('.usa-fd-label') as HTMLElement).textContent = label;
          zone.setAttribute('aria-label', label);
          const input = zone.querySelector('input') as HTMLInputElement;
          if (this.str('accept', '')) input.accept = this.str('accept', '');
          input.multiple = this.flag('multiple');
          this.listen(zone, 'click', (e: Event) => e.target !== input && input.click());
          this.listen(zone, 'keydown', (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              input.click();
            }
          });
          this.listen(input, 'change', () => input.files && this.addFiles(input.files));
          this.listen(zone, 'dragenter', (e: DragEvent) => {
            e.preventDefault();
            this._depth++;
            this.toggleAttribute('data-over', true);
          });
          this.listen(zone, 'dragover', (e: DragEvent) => e.preventDefault());
          this.listen(zone, 'dragleave', () => {
            this._depth = Math.max(0, this._depth - 1);
            if (!this._depth) this.removeAttribute('data-over');
          });
          this.listen(zone, 'drop', (e: DragEvent) => {
            e.preventDefault();
            this._depth = 0;
            this.removeAttribute('data-over');
            if (e.dataTransfer?.files?.length) this.addFiles(e.dataTransfer.files);
          });
        }

        addFiles(list: ArrayLike<File>): void {
          const ul = this.querySelector('.usa-fd-list') as HTMLElement;
          const files = Array.from(list).slice(0, this.flag('multiple') ? undefined : 1);
          if (!this.flag('multiple')) this.clear();
          const start = this._files.length;
          files.forEach((f, i) => {
            this._files.push(f);
            const li = document.createElement('li');
            li.className = 'usa-fd-item';
            li.innerHTML = '<span class="usa-fd-name"></span><span class="usa-fd-size"></span><span class="usa-fd-bar"><span class="usa-fd-fill"></span></span><svg class="usa-fd-check" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2"/><path d="M4.8 8.3l2.2 2.2 4.3-4.6"/></svg>';
            (li.querySelector('.usa-fd-name') as HTMLElement).textContent = f.name;
            (li.querySelector('.usa-fd-size') as HTMLElement).textContent = size(f.size);
            li.setAttribute('aria-label', `${f.name}, ${size(f.size)}`);
            ul.appendChild(li);
            // set down in the list on a spring, one after another
            if (!this.reduced) this.motion(li, dropSpring().map((k, j, a) => ({ transform: `translateY(${(-18 * (1 - k)).toFixed(2)}px) scale(${(0.96 + 0.04 * k).toFixed(4)})`, opacity: Math.min(1, (j / (a.length - 1)) * 2.5) })), { duration: 440, delay: i * 70, easing: 'linear', fill: 'backwards' });
          });
          this.emit('files', { files });
          if (this.flag('simulate')) files.forEach((_, i) => this.simulate(start + i));
        }

        private simulate(i: number): void {
          let p = 0;
          const tick = () => {
            if (!this.isConnected) return;
            p = Math.min(1, p + 0.12 + Math.random() * 0.15);
            this.setProgress(i, p);
            if (p < 1) setTimeout(tick, 160);
          };
          setTimeout(tick, 200);
        }

        setProgress(index: number, value: number): void {
          const li = this.querySelectorAll('.usa-fd-item')[index] as HTMLElement | undefined;
          if (!li) return;
          const v = Math.max(0, Math.min(1, value));
          li.style.setProperty('--usa-fd-p', String(v));
          li.toggleAttribute('data-done', v >= 1);
          li.setAttribute('aria-label', `${this._files[index]?.name || ''}, ${Math.round(v * 100)}%`);
        }

        clear(): void {
          this._files = [];
          (this.querySelector('.usa-fd-list') as HTMLElement | null)?.replaceChildren();
        }
      }
      return UsaFileDrop as unknown as CustomElementConstructor;
    },
    { id: 'file-drop', text: css }
  );
}
