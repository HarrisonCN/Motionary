import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { blurFor, isSharp, focusOf, posOf, fclamp, el, svgOf, liveNote, fieldPress, fieldFollow, fieldDrag, sliderKey, ariaSlider } from './field-kit-18';
import css from './field-kit-18.css?raw';

/**
 * A pair of binoculars with a focus ring. Turn the ring by dragging it sideways (or with the arrow keys; Page Up / Down
 * for big turns) from 2 m to infinity; the view is out of focus by how far the focus stands from the subject in
 * dioptres, the way a lens is, so the last metres matter more than the first. When the subject comes sharp it ticks
 * once and says so. The blur follows the ring on `spring.alive`; under reduced motion it is set at once.
 *
 * Attributes: `value` (focus distance in m, 8), `target` (distance to the subject in m, 40), `label` (Focus),
 * `disabled`, `haptics`. Colours `--usa-binoculars-body`, `--usa-binoculars-sky`.
 * Events: `usa:input` and `usa:change` ({ value, blur, sharp }), `usa:sharp` ({ value }). Property: `value`.
 */
export interface UsaBinocularsElement extends UsaElement {
  value: number;
}

export function defineBinoculars(tag = 'usa-binoculars'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Binoculars extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'target', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (pos: number, why: 'input' | 'change' | null) => void } | null = null;
    get value(): number {
      return this._api?.v() ?? focusOf(posOf(this.num('value', 8)));
    }
    set value(n: number) {
      if (this._api) this._api.set(posOf(n), null);
      else this.setAttribute('value', String(n));
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Focus');
      const target = fclamp(this.num('target', 40), 2, 500);
      let pos = posOf(this.num('value', 8));
      const root = el('div', 'usa-field usa-binoculars');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const view = el('div', 'usa-binoculars-view');
      view.setAttribute('aria-hidden', 'true');
      const scene = svgOf('<rect class="sky" width="200" height="110"/><path class="hill" d="M0 92 C50 70 90 84 130 74 S180 66 200 70 L200 110 L0 110 Z"/>' +
        '<path class="branch" d="M20 62 C70 58 120 66 190 54"/><g class="bird"><ellipse cx="104" cy="50" rx="13" ry="9"/><circle cx="115" cy="43" r="6"/><path d="M120 43 l6 1.5 l-6 1.5 z" class="beak"/>' +
        '<circle cx="117" cy="42" r="1.3" class="eye"/><path d="M92 52 l-10 6 l12 -2 z"/></g>', 'usa-binoculars-scene', '0 0 200 110');
      view.append(scene);
      const ring = el('div', 'usa-binoculars-ring');
      ring.tabIndex = disabled ? -1 : 0;
      if (disabled) ring.setAttribute('aria-disabled', 'true');
      const grip = el('span', 'usa-binoculars-grip');
      grip.setAttribute('aria-hidden', 'true');
      ring.append(grip);
      const read = el('span', 'usa-field-read');
      const status = liveNote();
      root.append(view, ring, read, status);
      this.append(root);

      const focus = () => focusOf(pos);
      const lens = fieldFollow(this, (p) => {
        scene.style.setProperty('--blur', `${blurFor(focusOf(p), target)}px`);
        grip.style.setProperty('--turn', `${Math.round(p * 1000) / 10}%`);
      }, pos);
      let wasSharp = isSharp(focus(), target);
      const words = () => {
        const f = focus();
        return `${f >= 500 ? 'infinity' : `${f} m`}, ${isSharp(f, target) ? 'in focus' : f < target ? 'focused too near' : 'focused too far'}`;
      };
      const draw = () => {
        const f = focus();
        ariaSlider(ring, label, f, 2, 500, words());
        read.textContent = `${f >= 500 ? '∞' : `${f} m`}${isSharp(f, target) ? ' · sharp' : ''}`;
        root.toggleAttribute('data-sharp', isSharp(f, target));
      };
      const set = (p: number, why: 'input' | 'change' | null) => {
        const next = fclamp(Math.round(p * 1000) / 1000, 0, 1);
        const changed = focusOf(next) !== focusOf(pos);
        pos = next;
        lens.to(pos);
        draw();
        const f = focus();
        const sharp = isSharp(f, target);
        if (sharp && !wasSharp) {
          tick(this, 10);
          status.textContent = 'In focus';
          this.emit('sharp', { value: f });
        }
        wasSharp = sharp;
        // literal event names, so the contract audit and the docs can see them
        if (why === 'input' && changed) this.emit('input', { value: f, blur: blurFor(f, target), sharp });
        else if (why === 'change') this.emit('change', { value: f, blur: blurFor(f, target), sharp });
        if (why === 'change' && !sharp) status.textContent = words();
      };
      this._api = { v: focus, set };
      draw();

      fieldPress(this, '.usa-binoculars-ring', { sink: 0.985, keys: [] });
      let x0 = 0, p0 = 0;
      fieldDrag(this, ring, (x, _y, phase, r) => {
        if (phase === 'start') {
          x0 = x;
          p0 = pos;
          return;
        }
        if (phase === 'end') return set(pos, 'change');
        set(p0 + (x - x0) / Math.max(120, r.width * 1.6), 'input');
      }, () => !disabled);
      this.listen(ring, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = sliderKey(Math.round(pos * 100), e.key, 0, 100, 1, 10);
        if (n === null) return;
        e.preventDefault();
        set(n / 100, 'change');
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'field-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
