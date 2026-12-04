import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { beamTilt, panSums, parseWeights } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

/**
 * A pan balance with a tray of weights. Drag a weight onto a pan, or tap it to move it tray → left → right → tray; the
 * beam tips toward the heavier side, overshooting a little before it settles, and the pans hang straight below it. With
 * `mystery` a box of unknown weight sits on the left pan: balance it to find what it weighs, and it shows its number.
 * Each weight is a `button`; with the keyboard Left and Right put it on a pan and Down sends it back to the tray. The
 * reading is announced. Under reduced motion the beam turns without the swing.
 *
 * Attributes: `weights` (`1|2|2|5|10`; at most 12), `unit` (g), `mystery` (a hidden weight on the left pan), `max-tilt`
 * (degrees; 16), `label` (Balance), `disabled`, `haptics`. Colours `--usa-balance-metal`, `--usa-balance-weight`.
 * Events: `usa:change` ({ left, right, tilt, balanced }), `usa:balance` ({ left, right }) when the pans come level with
 * something on them.
 * Properties: `left`, `right`, `balanced`. Methods: `place(index, side)` (side `left`, `right` or `tray`), `reset()`.
 */
export interface UsaBalanceScaleElement extends UsaElement {
  readonly left: number;
  readonly right: number;
  readonly balanced: boolean;
  place(index: number, side: 'left' | 'right' | 'tray'): void;
  reset(): void;
}

const SIDE: Record<string, number> = { tray: 0, left: 1, right: 2 };

export function defineBalanceScale(tag = 'usa-balance-scale'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class BalanceScale extends Base {
    static get observedAttributes(): string[] {
      return ['weights', 'unit', 'mystery', 'max-tilt', 'label', 'disabled', 'haptics'];
    }
    private _api: { sums: () => { left: number; right: number }; place: (i: number, s: number) => void; reset: () => void } | null = null;
    get left(): number {
      return this._api?.sums().left ?? 0;
    }
    get right(): number {
      return this._api?.sums().right ?? 0;
    }
    get balanced(): boolean {
      const s = this._api?.sums();
      return !!s && s.left === s.right;
    }
    place(index: number, side: 'left' | 'right' | 'tray'): void {
      if (side in SIDE) this._api?.place(Math.round(Number(index)), SIDE[side]);
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const unit = this.str('unit', 'g');
      const maxTilt = Math.max(0, Math.min(40, this.num('max-tilt', 16)));
      let weights = parseWeights(this.getAttribute('weights'));
      if (!weights.length) weights = [1, 2, 2, 5, 10];
      const mysteryRaw = Number.parseFloat(this.getAttribute('mystery') ?? '');
      const mystery = Number.isFinite(mysteryRaw) && mysteryRaw > 0 ? mysteryRaw : 0;
      const where = weights.map(() => 0);
      const fmt = (v: number) => `${Number(v.toFixed(2))} ${unit}`;

      const root = make('div', 'usa-bench usa-balance');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Balance'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const stand = make('div', 'usa-balance-stand');
      const beam = make('div', 'usa-balance-beam');
      const pans = [1, 2].map((side) => {
        const hang = make('div', 'usa-balance-hang');
        hang.dataset.side = side === 1 ? 'left' : 'right';
        const pan = make('div', 'usa-balance-pan');
        pan.dataset.side = hang.dataset.side;
        hang.append(make('i', 'usa-balance-chain'), pan);
        beam.append(hang);
        return pan;
      });
      const box = mystery ? make('span', 'usa-balance-box', '?') : null;
      if (box) {
        box.setAttribute('aria-hidden', 'true');
        pans[0].append(box);
      }
      stand.append(beam, make('i', 'usa-balance-post'));
      const tray = make('div', 'usa-balance-tray');
      tray.dataset.side = 'tray';
      const chips = weights.map((w) => {
        const b = make('button', 'usa-balance-weight usa-bench-mono', String(w)) as HTMLButtonElement;
        b.type = 'button';
        b.style.setProperty('--w', String(Math.min(1, 0.45 + Math.log10(1 + w) * 0.35)));
        if (disabled) b.disabled = true;
        return tray.appendChild(b);
      });
      const read = make('output', 'usa-balance-read usa-bench-mono');
      read.setAttribute('aria-live', 'polite');
      root.append(stand, tray, read);
      this.append(root);

      let wasLevel = false;
      const sums = () => {
        const s = panSums(weights, where);
        return { left: s.left + mystery, right: s.right };
      };
      const name = (i: number) => `${fmt(weights[i])}, ${['in the tray', 'on the left pan', 'on the right pan'][where[i]]}`;
      const draw = (quiet = false) => {
        const s = sums();
        const tilt = beamTilt(s.left, s.right, maxTilt);
        const level = s.left === s.right && s.left > 0;
        root.style.setProperty('--tilt', `${tilt}deg`);
        root.toggleAttribute('data-level', level);
        chips.forEach((c, i) => {
          const host = where[i] === 0 ? tray : pans[where[i] - 1];
          if (c.parentElement !== host) host.append(c);
          c.setAttribute('aria-label', name(i));
        });
        if (box) {
          box.textContent = level ? String(mystery) : '?';
          box.toggleAttribute('data-found', level);
        }
        const left = mystery && !level ? `? + ${fmt(s.left - mystery)}` : fmt(s.left);
        read.textContent = level ? `${left} = ${fmt(s.right)}` : `${left} ${s.left > s.right ? '>' : '<'} ${fmt(s.right)}`;
        if (quiet) return;
        this.emit('change', { left: s.left, right: s.right, tilt, balanced: s.left === s.right });
        if (level && !wasLevel) {
          tick(this, [8, 30, 8]);
          this.emit('balance', { left: s.left, right: s.right });
        }
        wasLevel = level;
      };
      draw(true);
      wasLevel = sums().left === sums().right && sums().left > 0;
      const place = (i: number, side: number) => {
        if (disabled || i < 0 || i >= weights.length || where[i] === side) return;
        where[i] = side;
        tick(this, 5);
        draw();
      };
      const reset = () => {
        if (where.every((w) => w === 0)) return;
        where.fill(0);
        draw();
      };
      this._api = { sums, place, reset };

      // tap cycles tray → left → right → tray; a drag drops it on whatever it is let go over
      let drag: { i: number; x: number; y: number; moved: boolean } | null = null;
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        const c = (e.target as Element).closest?.('.usa-balance-weight') as HTMLButtonElement | null;
        if (!c || disabled || e.button !== 0) return;
        drag = { i: chips.indexOf(c), x: e.clientX, y: e.clientY, moved: false };
        c.setPointerCapture?.(e.pointerId);
      });
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 6) return;
        drag.moved = true;
        const c = chips[drag.i];
        c.toggleAttribute('data-drag', true);
        c.style.translate = `${dx}px ${dy}px`;
      });
      const drop = (e: PointerEvent) => {
        if (!drag) return;
        const d = drag;
        drag = null;
        const c = chips[d.i];
        c.removeAttribute('data-drag');
        c.style.translate = '';
        if (!d.moved) return;
        c.style.pointerEvents = 'none';
        const hit = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('[data-side]') as HTMLElement | null;
        c.style.pointerEvents = '';
        if (hit && root.contains(hit)) place(d.i, SIDE[hit.dataset.side ?? 'tray'] ?? 0);
        // the click that follows a drag must not move it again
        const stop = (ev: Event) => ev.stopPropagation();
        c.addEventListener('click', stop, { capture: true, once: true });
        window.setTimeout(() => c.removeEventListener('click', stop, { capture: true }), 0);
      };
      this.listen(root, 'pointerup', drop);
      this.listen(root, 'pointercancel', () => {
        if (!drag) return;
        chips[drag.i].removeAttribute('data-drag');
        chips[drag.i].style.translate = '';
        drag = null;
      });
      this.listen(root, 'click', (e: MouseEvent) => {
        const c = (e.target as Element).closest?.('.usa-balance-weight') as HTMLButtonElement | null;
        if (!c) return;
        const i = chips.indexOf(c);
        place(i, (where[i] + 1) % 3);
        c.focus();
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        const c = (e.target as Element).closest?.('.usa-balance-weight') as HTMLButtonElement | null;
        if (!c) return;
        const i = chips.indexOf(c);
        const to: Record<string, number> = { ArrowLeft: 1, ArrowRight: 2, ArrowDown: 0, Delete: 0, Backspace: 0 };
        if (!(e.key in to)) return;
        place(i, to[e.key]);
        c.focus();
        e.preventDefault();
      });

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
