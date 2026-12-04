import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { zipperGap, zipperSettle } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A zip that opens onto its content. Pull the tab down and the teeth part above it in a V, the two flaps of fabric
 * spreading to show what is inside; let go past `commit` and it runs to the bottom and the flaps fall open, otherwise it
 * slides back up and closes. The element's own children are the content, and they stay hidden from screen readers until
 * it is open. The pull is a vertical `slider` (0–100%): Down opens, Up closes, Enter or Space opens or closes it fully.
 * Under reduced motion the flaps open and close at once.
 *
 * Attributes: `teeth` (tooth pairs, 8–40; 18), `commit` (0.5–1; 0.85), `open`, `label` (Zip), `disabled`, `haptics`.
 * Size: `--usa-zip-height`; colours `--usa-zip-fabric`, `--usa-zip-teeth`.
 * Events: `usa:input` ({ progress }), `usa:open`, `usa:close`.
 * Properties: `progress` (0–1), `opened`. Methods: `open()`, `close()`.
 */
export interface UsaZipperElement extends UsaElement {
  readonly progress: number;
  readonly opened: boolean;
  open(): void;
  close(): void;
}

export function defineZipper(tag = 'usa-zipper'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Zipper extends Base {
    static get observedAttributes(): string[] {
      return ['teeth', 'commit', 'open', 'label', 'disabled', 'haptics'];
    }
    private _api: { progress: () => number; opened: () => boolean; to: (p: number) => void } | null = null;
    get progress(): number {
      return this._api?.progress() ?? (this.flag('open') ? 1 : 0);
    }
    get opened(): boolean {
      return this._api?.opened() ?? this.flag('open');
    }
    open(): void {
      this._api?.to(1);
    }
    close(): void {
      this._api?.to(0);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const count = Math.min(40, Math.max(8, Math.round(this.num('teeth', 18))));
      const commit = Math.min(1, Math.max(0.5, this.num('commit', 0.85)));
      let progress = this.flag('open') ? 1 : 0;
      let opened = progress === 1;

      const root = make('div', 'usa-bench usa-zip');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const inside = make('div', 'usa-zip-inside');
      // the content moves into the pouch while mounted and back out when unmounted
      const kids = Array.from(this.childNodes);
      inside.append(...kids);
      const flaps = [make('div', 'usa-zip-flap usa-zip-left'), make('div', 'usa-zip-flap usa-zip-right')];
      flaps.forEach((f) => f.setAttribute('aria-hidden', 'true'));
      const track = make('div', 'usa-zip-track');
      track.setAttribute('aria-hidden', 'true');
      const pairs = Array.from({ length: count }, (_, i) => {
        const p = make('span', 'usa-zip-pair');
        p.style.setProperty('--i', String(i));
        p.append(make('i'), make('i'));
        return track.appendChild(p);
      });
      const pull = make('span', 'usa-zip-pull');
      pull.setAttribute('role', 'slider');
      pull.setAttribute('aria-label', this.str('label', 'Zip'));
      pull.setAttribute('aria-orientation', 'vertical');
      pull.setAttribute('aria-valuemin', '0');
      pull.setAttribute('aria-valuemax', '100');
      pull.tabIndex = disabled ? -1 : 0;
      if (disabled) pull.setAttribute('aria-disabled', 'true');
      root.style.setProperty('--teeth', String(count));
      root.append(inside, ...flaps, track, pull);
      this.append(root);

      const draw = () => {
        root.style.setProperty('--p', String(Math.round(progress * 1000) / 1000));
        pairs.forEach((p, i) => p.style.setProperty('--gap', String(zipperGap(progress, i, count))));
        const pct = Math.round(progress * 100);
        pull.setAttribute('aria-valuenow', String(pct));
        pull.setAttribute('aria-valuetext', opened ? 'open' : pct ? `${pct}% open` : 'closed');
        root.toggleAttribute('data-open', opened);
        inside.toggleAttribute('inert', !opened);
        if (opened) inside.removeAttribute('aria-hidden');
        else inside.setAttribute('aria-hidden', 'true');
      };
      draw();
      let tween: (() => void) | undefined;
      const stopTween = () => {
        tween?.();
        tween = undefined;
      };
      const settle = (target: number) => {
        const was = opened;
        opened = target === 1;
        if (opened !== was) {
          tick(this, opened ? [8, 30, 14] : 8);
          this.emit(opened ? 'open' : 'close');
        }
        draw();
      };
      const setP = (p: number) => {
        // rounded so ten presses of 0.1 reach exactly 1
        const next = Math.round(Math.min(1, Math.max(0, p)) * 1000) / 1000;
        if (next === progress) return;
        const before = Math.floor(progress * count);
        progress = next;
        if (Math.floor(progress * count) !== before) tick(this, 2);
        draw();
        this.emit('input', { progress: Math.round(progress * 1000) / 1000 });
      };
      const to = (target: number) => {
        if (disabled) return;
        stopTween();
        if (target === 0 && opened) {
          // closing from open: the flaps come back first, then the slider runs up
          opened = false;
          draw();
          tick(this, 8);
          this.emit('close');
        }
        if (this.reduced || progress === target) {
          setP(target);
          return settle(target);
        }
        const from = progress;
        const t0 = performance.now();
        const ms = 220 + Math.abs(target - from) * 260;
        tween = onFrame(() => {
          const e = Math.min(1, (performance.now() - t0) / ms);
          setP(from + (target - from) * (1 - Math.pow(1 - e, 3)));
          if (e >= 1) {
            stopTween();
            settle(target);
          }
        }, this);
      };
      this._api = { progress: () => progress, opened: () => opened, to };

      let drag: { y: number; p: number; h: number } | null = null;
      this.listen(pull, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        stopTween();
        if (opened) {
          opened = false;
          draw();
          this.emit('close');
        }
        drag = { y: e.clientY, p: progress, h: track.getBoundingClientRect().height || 200 };
        pull.setPointerCapture?.(e.pointerId);
        root.toggleAttribute('data-drag', true);
        e.preventDefault();
      });
      this.listen(pull, 'pointermove', (e: PointerEvent) => {
        if (drag) setP(drag.p + (e.clientY - drag.y) / drag.h);
      });
      const letGo = () => {
        if (!drag) return;
        drag = null;
        root.removeAttribute('data-drag');
        to(zipperSettle(progress, commit));
      };
      this.listen(pull, 'pointerup', letGo);
      this.listen(pull, 'pointercancel', letGo);
      this.listen(pull, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        if (e.key === 'Enter' || e.key === ' ') to(opened ? 0 : 1);
        else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
          stopTween();
          setP(progress + (e.key === 'PageDown' ? 0.25 : 0.1));
          if (progress >= 1) settle(1);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
          stopTween();
          if (opened) {
            opened = false;
            this.emit('close');
          }
          setP(progress - (e.key === 'PageUp' ? 0.25 : 0.1));
          draw();
        } else if (e.key === 'End') to(1);
        else if (e.key === 'Home') to(0);
        else return;
        e.preventDefault();
      });

      this.onCleanup(() => {
        stopTween();
        this.append(...Array.from(inside.childNodes));
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
