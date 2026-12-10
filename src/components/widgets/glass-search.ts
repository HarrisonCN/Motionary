import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { tick } from './micro-kit-16';
import { clamp, completion, numIn, searchLayers, type SearchItem } from './glass-kit-33';
import { glassIcon, glassify, keptElements, tuck, type GlassHandle } from './glass-engine-33';
import { liquidTrace } from './glass-liquid-33';
import css from './glass-33.css?raw';

interface Layer {
  name: string;
  icon?: string;
  items: SearchItem[];
}

function readLayers(host: Element): Layer[] {
  const item = (o: HTMLOptionElement): SearchItem => {
    const label = (o.textContent || '').trim();
    const it: SearchItem = { value: o.getAttribute('value') ?? label, label };
    if (o.dataset.description) it.description = o.dataset.description;
    if (o.dataset.keywords) it.keywords = o.dataset.keywords;
    if (o.dataset.icon) it.icon = o.dataset.icon;
    if (o.hasAttribute('disabled')) it.disabled = true;
    return it;
  };
  const layers: Layer[] = [];
  const loose: SearchItem[] = [];
  for (const el of keptElements(host)) {
    if (el.tagName === 'OPTGROUP') {
      const l: Layer = { name: el.getAttribute('label') || 'Results', items: Array.from(el.querySelectorAll('option')).map(item) };
      const ic = (el as HTMLElement).dataset.icon;
      if (ic) l.icon = ic;
      layers.push(l);
    } else if (el.tagName === 'OPTION') loose.push(item(el as HTMLOptionElement));
  }
  if (loose.length) layers.push({ name: 'Results', items: loose });
  return layers;
}

/**
 * Glass search. A glass field with the rest of the best match written in faintly after what you type (Tab or → takes
 * it). Results grow out under the field, grouped by layer. Leave the field resting for a moment (`layers-after`, 2 s)
 * and up to four glass droplets fall out of it, one per layer — press one to search only that layer.
 *
 * Content: `<optgroup label="Apps" data-icon="grid"><option value="notes" data-description="…">Notes</option></optgroup>`
 * children (or bare `<option>`s). Attributes: `placeholder` (Search), `label`, `layers-after` (ms; 2000; 0 never),
 * `limit` (8), `width` (20rem), `name`. Events `usa:input` ({ query }), `usa:select` ({ value, label, layer }),
 * `usa:layer` ({ layer }). Property `value` (the text).
 */
export interface UsaGlassSearchElement extends UsaElement {
  value: string;
}

export function defineGlassSearch(tag = 'usa-glass-search'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSearch extends Base {
    static get observedAttributes(): string[] {
      return ['placeholder', 'label', 'layers-after', 'limit', 'width', 'name'];
    }
    private _input: HTMLInputElement | null = null;
    private _pending = '';
    get value(): string {
      return this._input ? this._input.value : this._pending;
    }
    set value(v: string) {
      if (this._input) this._input.value = String(v);
      else this._pending = String(v);
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const id = uniqueId('usa-lg-search');
      const layers = readLayers(this);
      const limit = numIn(this.getAttribute('limit'), 1, 50, 8);
      const after = numIn(this.getAttribute('layers-after'), 0, 60000, 2000);
      const root = make('div', 'usa-lg usa-lg-search');
      root.style.setProperty('--lg-w', this.str('width', '20rem'));
      root.setAttribute('role', 'search');
      const field = make('div', 'usa-lg-glass usa-lg-search-field');
      const lead = make('span', 'usa-lg-search-icon');
      lead.append(glassIcon('search', 18)!);
      const box = make('span', 'usa-lg-search-box');
      const input = make('input', 'usa-lg-search-input') as HTMLInputElement;
      input.type = 'search';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.placeholder = this.str('placeholder', 'Search');
      input.setAttribute('aria-label', this.str('label', input.placeholder));
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-autocomplete', 'both');
      input.setAttribute('aria-expanded', 'false');
      input.setAttribute('aria-controls', `${id}-r`);
      if (this.getAttribute('name')) input.name = this.getAttribute('name')!;
      input.value = this._pending;
      this._input = input;
      const ghost = make('span', 'usa-lg-search-ghost');
      ghost.setAttribute('aria-hidden', 'true');
      const typed = make('span', 'usa-lg-search-typed');
      const rest = make('span', 'usa-lg-search-rest');
      ghost.append(typed, rest);
      box.append(ghost, input);
      const chip = make('button', 'usa-lg-search-chip') as HTMLButtonElement;
      chip.type = 'button';
      chip.hidden = true;
      const clear = make('button', 'usa-lg-search-clear') as HTMLButtonElement;
      clear.type = 'button';
      clear.setAttribute('aria-label', 'Clear');
      clear.append(glassIcon('x', 12)!);
      field.append(lead, chip, box, clear);
      const drops = make('div', 'usa-lg-search-drops');
      drops.setAttribute('role', 'group');
      drops.setAttribute('aria-label', 'Search in');
      const dropEls = layers.slice(0, 4).map((l, i) => {
        const d = make('button', 'usa-lg-glass usa-lg-search-drop') as HTMLButtonElement;
        d.type = 'button';
        d.style.setProperty('--i', String(i));
        d.dataset.layer = l.name;
        const ic = glassIcon(l.icon, 16);
        if (ic) d.append(ic);
        d.append(make('span', '', l.name));
        drops.append(d);
        return d;
      });
      const results = make('div', 'usa-lg-glass usa-lg-panel usa-lg-search-results');
      results.id = `${id}-r`;
      results.setAttribute('role', 'listbox');
      results.setAttribute('aria-label', 'Results');
      const status = make('span', 'usa-sr');
      status.setAttribute('role', 'status');
      root.append(field, drops, results, status);
      this.append(root);
      // the layers bud off the field as drops, and run back into it
      const liquid = liquidTrace(root, () => [field, ...dropEls], () => 10, { look: () => field });
      const glasses: GlassHandle[] = [glassify(field, { strength: 16 }), glassify(results, { strength: 20, dispersion: 0.1 }), ...dropEls.map((d) => glassify(d, { strength: 10, dispersion: 0.14 }))];

      let only: string | null = null;
      let rows: { el: HTMLElement; layer: string; item: SearchItem }[] = [];
      let active = -1;
      let idle = 0;
      const setActive = (i: number) => {
        active = rows.length ? clamp(i, 0, rows.length - 1) : -1;
        rows.forEach((r, k) => r.el.setAttribute('aria-selected', String(k === active)));
        if (active >= 0) {
          input.setAttribute('aria-activedescendant', rows[active].el.id);
          rows[active].el.scrollIntoView?.({ block: 'nearest' });
        } else input.removeAttribute('aria-activedescendant');
      };
      const showGhost = () => {
        const q = input.value;
        const best = rows[0]?.item.label || '';
        const restText = document.activeElement === input && input.selectionStart === q.length ? completion(q, best) : '';
        typed.textContent = q;
        rest.textContent = restText;
      };
      const render = () => {
        const q = input.value;
        root.toggleAttribute('data-filled', !!q);
        const found = q.trim() || only ? searchLayers(layers, q, only, limit) : [];
        results.textContent = '';
        rows = [];
        let last = '';
        found.forEach(({ layer, item }, i) => {
          if (layer !== last && (layers.length > 1 || only)) {
            const h = make('div', 'usa-lg-menu-label', layer);
            h.setAttribute('role', 'presentation');
            results.append(h);
            last = layer;
          }
          const el = make('div', 'usa-lg-item usa-lg-option');
          el.id = `${id}-o${i}`;
          el.setAttribute('role', 'option');
          if (item.disabled) el.setAttribute('aria-disabled', 'true');
          const ic = glassIcon(item.icon, 18);
          if (ic) el.append(ic);
          const t = make('span', 'usa-lg-item-text');
          t.append(make('span', 'usa-lg-item-label', item.label));
          if (item.description) t.append(make('span', 'usa-lg-item-desc', item.description));
          el.append(t);
          el.style.setProperty('--glass-i', String(i));
          results.append(el);
          rows.push({ el, layer, item });
        });
        const open = rows.length > 0;
        root.toggleAttribute('data-open', open);
        input.setAttribute('aria-expanded', String(open));
        status.textContent = q.trim() ? (rows.length ? `${rows.length} results` : 'No results') : '';
        setActive(open ? 0 : -1);
        showGhost();
        if (open) glasses[1].refresh();
      };
      const setOnly = (l: string | null) => {
        only = l;
        chip.hidden = !l;
        chip.textContent = l || '';
        chip.setAttribute('aria-label', l ? `Searching ${l}. Press to search everywhere` : '');
        root.toggleAttribute('data-only', !!l);
        dropEls.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.layer === l)));
        this.emit('layer', { layer: l });
        render();
      };
      const rest_ = () => {
        clearTimeout(idle);
        root.removeAttribute('data-drops');
        if (!after || only || !dropEls.length) return;
        idle = window.setTimeout(() => {
          if (root.contains(document.activeElement)) root.dataset.drops = '';
        }, after);
      };
      const pick = (i: number) => {
        const r = rows[i];
        if (!r || r.item.disabled) return;
        input.value = r.item.label;
        tick(this, 6);
        this.emit('select', { value: r.item.value, label: r.item.label, layer: r.layer });
        rows = [];
        results.textContent = '';
        root.removeAttribute('data-open');
        input.setAttribute('aria-expanded', 'false');
        showGhost();
      };
      this.listen(input, 'input', () => {
        render();
        rest_();
        this.emit('input', { query: input.value });
      });
      this.listen(input, 'focus', () => {
        root.dataset.focus = '';
        rest_();
        showGhost();
      });
      this.listen(root, 'focusout', (e: FocusEvent) => {
        if (e.relatedTarget && root.contains(e.relatedTarget as Node)) return;
        delete root.dataset.focus;
        clearTimeout(idle);
        root.removeAttribute('data-drops');
        root.removeAttribute('data-open');
        input.setAttribute('aria-expanded', 'false');
        showGhost();
      });
      this.listen(input, 'keydown', (e: KeyboardEvent) => {
        rest_();
        const accept = () => {
          if (!rest.textContent) return false;
          e.preventDefault();
          input.value += rest.textContent;
          render();
          return true;
        };
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (!rows.length) render();
          setActive(active + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActive(active - 1);
        } else if (e.key === 'Enter') {
          if (active >= 0) {
            e.preventDefault();
            pick(active);
          }
        } else if (e.key === 'Tab' && !e.shiftKey) accept();
        else if (e.key === 'ArrowRight' && input.selectionStart === input.value.length) accept();
        else if (e.key === 'Escape') {
          if (root.hasAttribute('data-open')) {
            e.preventDefault();
            root.removeAttribute('data-open');
            input.setAttribute('aria-expanded', 'false');
          } else if (input.value || only) {
            e.preventDefault();
            input.value = '';
            setOnly(null);
          }
        } else if (e.key === 'Backspace' && !input.value && only) setOnly(null);
      });
      this.listen(input, 'keyup', showGhost);
      this.listen(input, 'click', showGhost);
      this.listen(results, 'pointerdown', (e: PointerEvent) => e.preventDefault());
      this.listen(results, 'click', (e: MouseEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('[role="option"]');
        const i = rows.findIndex((r) => r.el === el);
        if (i >= 0) pick(i);
      });
      this.listen(results, 'pointermove', (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('[role="option"]');
        const i = rows.findIndex((r) => r.el === el);
        if (i >= 0 && i !== active) setActive(i);
      });
      this.listen(drops, 'click', (e: MouseEvent) => {
        const d = (e.target as Element).closest<HTMLElement>('.usa-lg-search-drop');
        if (!d) return;
        tick(this, 6);
        setOnly(only === d.dataset.layer ? null : d.dataset.layer || null);
        input.focus();
      });
      this.listen(chip, 'click', () => {
        setOnly(null);
        input.focus();
      });
      this.listen(clear, 'click', () => {
        input.value = '';
        setOnly(null);
        input.focus();
        this.emit('input', { query: '' });
      });
      render();
      this.onCleanup(() => {
        clearTimeout(idle);
        liquid.dispose();
        glasses.forEach((g) => g.dispose());
        this._pending = input.value;
        this._input = null;
        root.remove();
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
