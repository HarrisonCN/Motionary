import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { SAFE_FILTERS, PAPER_WORDS, filterIndex, isSafe, paperOf, radioKey, el, liveNote, fieldPress, fieldGlow, fieldFollow } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A darkroom safelight. A switch turns it on and off and a pair of filters (amber or red) sets its colour; the read out
 * says whether that filter is safe with the material you are handling (`paper`: variable-contrast paper, graded paper or
 * ortho film), from a simple guide: amber for paper, red for graded paper and ortho film. Check your own paper's data
 * sheet. While it is on, the lamp gives off light and breathes in light on the page breath; off, it is dark and still.
 *
 * Attributes: `on`, `filter` (amber | red), `paper` (vc | graded | ortho), `label` (Safelight), `disabled`, `haptics`.
 * Event: `usa:change` ({ on, filter, safe }). Properties: `on`, `filter`, `safe`; method `toggle()`.
 */
export interface UsaSafelightElement extends UsaElement {
  on: boolean;
  filter: string;
  readonly safe: boolean;
  toggle(): void;
}

export function defineSafelight(tag = 'usa-safelight'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Safelight extends Base {
    static get observedAttributes(): string[] {
      return ['on', 'filter', 'paper', 'label', 'disabled', 'haptics'];
    }
    private _api: { on: () => boolean; f: () => number; setOn: (b: boolean) => void; setF: (i: number) => void } | null = null;
    get on(): boolean {
      return this._api?.on() ?? this.flag('on');
    }
    set on(b: boolean) {
      if (this._api) this._api.setOn(!!b);
      else this.toggleAttribute('on', !!b);
    }
    get filter(): string {
      return SAFE_FILTERS[this._api?.f() ?? filterIndex(this.str('filter', 'amber'))].id;
    }
    set filter(id: string) {
      if (this._api) this._api.setF(filterIndex(id));
      else this.setAttribute('filter', id);
    }
    get safe(): boolean {
      return isSafe(this._api?.f() ?? filterIndex(this.str('filter', 'amber')), paperOf(this.str('paper', 'vc')));
    }
    toggle(): void {
      if (this._api) this._api.setOn(!this._api.on());
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Safelight');
      const paper = paperOf(this.str('paper', 'vc'));
      let on = this.flag('on');
      let f = filterIndex(this.str('filter', 'amber'));
      const root = el('div', 'usa-dark usa-safelight');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const housing = el('div', 'usa-safelight-housing');
      housing.setAttribute('aria-hidden', 'true');
      const lamp = el('span', 'usa-safelight-lamp');
      housing.append(lamp);
      const row = el('div', 'usa-dark-row');
      const sw = el('button', 'usa-safelight-switch') as HTMLButtonElement;
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.disabled = disabled;
      const group = el('div', 'usa-safelight-filters');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', `${label} filter`);
      const radios = SAFE_FILTERS.map((x) => {
        const b = el('button', 'usa-safelight-filter', x.name) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.disabled = disabled;
        group.append(b);
        return b;
      });
      row.append(sw, group);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(housing, row, read, status);
      this.append(root);

      const knob = fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), on ? 1 : 0);
      let reglow = () => {};
      const draw = () => {
        const safe = isSafe(f, paper);
        sw.setAttribute('aria-checked', String(on));
        sw.setAttribute('aria-label', label);
        radios.forEach((b, i) => {
          b.setAttribute('aria-checked', String(i === f));
          b.tabIndex = i === f && !disabled ? 0 : -1;
        });
        root.toggleAttribute('data-on', on);
        root.dataset.filter = SAFE_FILTERS[f].id;
        root.toggleAttribute('data-unsafe', on && !safe);
        const what = `${SAFE_FILTERS[f].name}, ${safe ? 'safe' : 'not safe'} for ${PAPER_WORDS[paper]}`;
        read.textContent = on ? `On · ${what}` : `Off · ${SAFE_FILTERS[f].name} filter`;
        reglow();
      };
      const changed = () => {
        draw();
        const safe = isSafe(f, paper);
        status.textContent = on ? `${label} on, ${SAFE_FILTERS[f].name}${safe ? '' : `, not safe for ${PAPER_WORDS[paper]}`}` : `${label} off`;
        this.emit('change', { on, filter: SAFE_FILTERS[f].id, safe });
      };
      const setOn = (b: boolean) => {
        if (disabled || b === on) return;
        on = b;
        knob.to(on ? 1 : 0);
        tick(this, 8);
        changed();
      };
      const setF = (i: number) => {
        if (disabled || i === f || !SAFE_FILTERS[i]) return;
        f = i;
        changed();
      };
      this._api = { on: () => on, f: () => f, setOn, setF };
      draw();

      fieldPress(this, '.usa-safelight-switch, .usa-safelight-filter');
      reglow = fieldGlow(this, lamp, () => on && !disabled);
      this.listen(sw, 'click', () => setOn(!on));
      radios.forEach((b, i) => {
        this.listen(b, 'click', () => setF(i));
        this.listen(b, 'keydown', (e: KeyboardEvent) => {
          const n = radioKey(i, e.key, radios.length);
          if (n === null || disabled) return;
          e.preventDefault();
          setF(n);
          radios[n].focus();
        });
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
