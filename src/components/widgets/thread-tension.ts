import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { IDEAL_TENSION, fabricWeight, lockAt, tensionWord, el, svgOf, liveNote, fieldPress, fieldFollow, fieldDrag, ariaSlider, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * The upper-thread tension dial of a sewing machine, with a cut through the seam under it. Turn the dial from 0 to 9
 * (drag round it, or the arrow keys half a step, Page Up / Down two) and the place where the two threads lock moves on
 * `spring.alive`: in the middle of the cloth when the tension suits the fabric, pulled to the top when it is too tight,
 * hanging below when it is too loose. The right setting depends on the fabric (`fabric`: light, medium or heavy).
 *
 * Attributes: `value` (0–9, 4.5), `fabric` (light | medium | heavy), `label` (Thread tension), `disabled`, `haptics`.
 * Event: `usa:change` ({ value, lock, word }), `lock` from −1 (loops under) to 1 (pulled to the top). Properties:
 * `value`, `lock`, `word`.
 */
export interface UsaThreadTensionElement extends UsaElement {
  value: number;
  readonly lock: number;
  readonly word: string;
}

const MAX = 9;

export function defineThreadTension(tag = 'usa-thread-tension'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ThreadTension extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'fabric', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number, why: boolean) => void; ideal: number } | null = null;
    get value(): number {
      return this._api?.v() ?? fclamp(this.num('value', 4.5), 0, MAX);
    }
    set value(n: number) {
      if (this._api) this._api.set(n, false);
      else this.setAttribute('value', String(n));
    }
    get lock(): number {
      return lockAt(this.value, this._api?.ideal ?? IDEAL_TENSION[fabricWeight(this.str('fabric', 'medium'))]);
    }
    get word(): string {
      return tensionWord(this.lock);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Thread tension');
      const fabric = fabricWeight(this.str('fabric', 'medium'));
      const ideal = IDEAL_TENSION[fabric];
      const half = (n: number) => Math.round(fclamp(n, 0, MAX) * 2) / 2;
      let v = half(this.num('value', 4.5));
      const root = el('div', 'usa-sew usa-thread-tension');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const dial = el('div', 'usa-thread-tension-dial');
      dial.tabIndex = disabled ? -1 : 0;
      if (disabled) dial.setAttribute('aria-disabled', 'true');
      // the numbers 0 to 9 round the dial, 300° of it, starting at the lower left
      let marks = '';
      for (let i = 0; i <= MAX; i++) {
        const a = ((-150 + (i / MAX) * 300) * Math.PI) / 180;
        marks += `<text x="${(60 + 47 * Math.sin(a)).toFixed(1)}" y="${(63 - 47 * Math.cos(a)).toFixed(1)}">${i}</text>`;
      }
      dial.append(svgOf(marks, '', '0 0 120 120'));
      const pointer = el('span', 'usa-thread-tension-pointer');
      pointer.setAttribute('aria-hidden', 'true');
      dial.append(pointer);
      const cut = el('div', 'usa-thread-tension-cut');
      cut.setAttribute('aria-hidden', 'true');
      cut.append(el('i'), el('i'));
      const knot = el('span', 'usa-thread-tension-lock');
      cut.append(knot);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(dial, cut, read, status);
      this.append(root);

      const turn = fieldFollow(this, (x) => pointer.style.setProperty('--a', `${Math.round((-150 + (x / MAX) * 300) * 10) / 10}deg`), v);
      const lockTo = fieldFollow(this, (x) => knot.style.setProperty('--y', String(Math.round(-x * 1000) / 1000)), lockAt(v, ideal));
      const text = () => `${v.toFixed(1)}, ${tensionWord(lockAt(v, ideal))} for ${fabric} fabric`;
      const draw = () => {
        ariaSlider(dial, label, v, 0, MAX, text());
        const w = tensionWord(lockAt(v, ideal));
        read.textContent = w === 'balanced' ? `${v.toFixed(1)} · balanced for ${fabric} fabric` : `${v.toFixed(1)} · ${w} (try about ${ideal})`;
        root.toggleAttribute('data-off', w !== 'balanced');
      };
      const set = (n: number, why: boolean) => {
        if (disabled && why) return;
        const nv = half(n);
        if (nv === v) return;
        v = nv;
        turn.to(v);
        lockTo.to(lockAt(v, ideal));
        draw();
        if (why) tick(this, 4);
        status.textContent = text();
        this.emit('change', { value: v, lock: lockAt(v, ideal), word: tensionWord(lockAt(v, ideal)) });
      };
      this._api = { v: () => v, set, ideal };
      draw();

      fieldPress(this, '.usa-thread-tension-dial', { keys: [] });
      fieldDrag(this, dial, (x, y, phase, r) => {
        if (phase === 'end') return;
        // the angle round the centre, 0 at the top, then the 300° scale
        const a = (Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI;
        set(((fclamp(a, -150, 150) + 150) / 300) * MAX, true);
      }, () => !disabled);
      this.listen(dial, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -0.5 : e.key === 'PageUp' ? 2 : e.key === 'PageDown' ? -2 : null;
        let n: number | null = d === null ? null : v + d;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = MAX;
        if (n === null) return;
        e.preventDefault();
        set(n, true);
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'sew-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
