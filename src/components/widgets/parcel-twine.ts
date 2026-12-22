import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { TWINE_WRAPS, canTie, twineWord, el, liveNote, fieldPress, fieldFollow } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * Tying up a parcel. Wrap takes the twine round the box (twice along, twice across); once it has gone round four times
 * Tie makes the knot, which pulls up on `spring.alive` and stands still. Untie takes it all off again.
 *
 * Attributes: `wraps` (0–4 to start with), `tied`, `label` (Parcel), `disabled`, `haptics`. Events: `usa:wrap`
 * ({ wraps }), `usa:tie`, `usa:untie`. Properties: `wraps`, `tied`; methods `wrap()`, `tie()`, `untie()`.
 */
export interface UsaParcelTwineElement extends UsaElement {
  readonly wraps: number;
  readonly tied: boolean;
  wrap(): boolean;
  tie(): boolean;
  untie(): void;
}

export function defineParcelTwine(tag = 'usa-parcel-twine'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ParcelTwine extends Base {
    static get observedAttributes(): string[] {
      return ['wraps', 'tied', 'label', 'disabled', 'haptics'];
    }
    private _api: { w: () => number; t: () => boolean; wrap: () => boolean; tie: () => boolean; untie: () => void } | null = null;
    get wraps(): number {
      return this._api?.w() ?? 0;
    }
    get tied(): boolean {
      return this._api?.t() ?? this.flag('tied');
    }
    wrap(): boolean {
      return this._api?.wrap() ?? false;
    }
    tie(): boolean {
      return this._api?.tie() ?? false;
    }
    untie(): void {
      this._api?.untie();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Parcel');
      let tied = this.flag('tied');
      let wraps = tied ? TWINE_WRAPS : Math.max(0, Math.min(TWINE_WRAPS, Math.round(this.num('wraps', 0))));
      const root = el('div', 'usa-post usa-parcel-twine');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const box = el('div', 'usa-parcel-twine-box');
      box.setAttribute('role', 'img');
      const strings = Array.from({ length: TWINE_WRAPS }, () => {
        const s = el('i');
        box.append(s);
        return s;
      });
      const knot = el('span', 'usa-parcel-twine-knot');
      box.append(knot);
      const row = el('div', 'usa-post-row');
      const wrapBtn = el('button', 'usa-post-btn usa-parcel-twine-wrap', 'Wrap') as HTMLButtonElement;
      const tieBtn = el('button', 'usa-post-btn usa-parcel-twine-tie', 'Tie') as HTMLButtonElement;
      const untieBtn = el('button', 'usa-post-btn usa-parcel-twine-untie', 'Untie') as HTMLButtonElement;
      for (const b of [wrapBtn, tieBtn, untieBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(wrapBtn, tieBtn, untieBtn);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(box, row, read, status);
      this.append(root);

      const pull = fieldFollow(this, (x) => knot.style.setProperty('--s', String(Math.round(Math.max(0, x) * 1000) / 1000)), tied ? 1 : 0);
      const draw = () => {
        strings.forEach((s, i) => s.toggleAttribute('data-on', i < wraps));
        box.setAttribute('aria-label', `${label}: ${twineWord(wraps, tied)}`);
        read.textContent = twineWord(wraps, tied);
        wrapBtn.disabled = disabled || tied || wraps >= TWINE_WRAPS;
        tieBtn.disabled = disabled || tied || !canTie(wraps);
        untieBtn.disabled = disabled || (!tied && !wraps);
        root.toggleAttribute('data-tied', tied);
      };
      const keepFocus = (from: HTMLButtonElement, to: HTMLButtonElement) => {
        if (document.activeElement === from && from.disabled) to.focus();
      };
      const wrap = (): boolean => {
        if (disabled || tied || wraps >= TWINE_WRAPS) return false;
        wraps++;
        draw();
        keepFocus(wrapBtn, tieBtn);
        tick(this, 4);
        status.textContent = twineWord(wraps, tied);
        this.emit('wrap', { wraps });
        return true;
      };
      const tie = (): boolean => {
        if (disabled || tied || !canTie(wraps)) return false;
        tied = true;
        pull.to(1);
        draw();
        keepFocus(tieBtn, untieBtn);
        tick(this, [10, 30, 16]);
        status.textContent = `${label} tied`;
        this.emit('tie', {});
        return true;
      };
      const untie = () => {
        if (disabled || (!tied && !wraps)) return;
        tied = false;
        wraps = 0;
        pull.set(0);
        draw();
        keepFocus(untieBtn, wrapBtn);
        status.textContent = `${label} untied`;
        this.emit('untie', {});
      };
      this._api = { w: () => wraps, t: () => tied, wrap, tie, untie };
      draw();

      fieldPress(this, '.usa-post-btn');
      this.listen(wrapBtn, 'click', () => wrap());
      this.listen(tieBtn, 'click', () => tie());
      this.listen(untieBtn, 'click', untie);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
