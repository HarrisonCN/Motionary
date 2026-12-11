import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassSearch, type GlassSearchHandle, type GlassSearchItem, type GlassSearchLayer } from './lg/search';
import { glassIcon, injectLg, keptElements, numIn, oneOf, ownClass, tuck } from './lg/kit';

function readLayers(host: Element): GlassSearchLayer[] {
  const item = (o: HTMLOptionElement, icon?: string): GlassSearchItem => {
    const label = (o.textContent || '').trim();
    const it: GlassSearchItem = { value: o.getAttribute('value') ?? label, label };
    if (o.dataset.description) it.description = o.dataset.description;
    if (o.dataset.keywords) it.keywords = o.dataset.keywords.split(/[\s,]+/).filter(Boolean);
    const own = o.dataset.icon ?? icon;
    if (o.dataset.icon && own) it.icon = glassIcon(own);
    if (o.hasAttribute('disabled')) it.disabled = true;
    return it;
  };
  const layers: GlassSearchLayer[] = [];
  const loose: GlassSearchItem[] = [];
  for (const el of keptElements(host)) {
    if (el.tagName === 'OPTGROUP') {
      const label = el.getAttribute('label') || 'Results';
      const icon = (el as HTMLElement).dataset.icon;
      layers.push({ value: (el as HTMLElement).dataset.value || label.toLowerCase(), label, icon: glassIcon(icon || 'search'), items: Array.from(el.querySelectorAll('option')).map((o) => item(o)) });
    } else if (el.tagName === 'OPTION') loose.push(item(el as HTMLOptionElement));
  }
  if (loose.length) layers.push({ value: 'results', label: 'Results', icon: glassIcon('search'), items: loose });
  return layers;
}

// The kit's demo: four layers, Files answering half a second later.
const FILES = ['Friday khutbah notes.md', 'Hajj checklist.pdf', 'Nawawi forty hadith.pdf', 'Ramadan plan.md', 'Sirah reading list.md', 'Zakat sheet.xlsx'];
function demoLayers(): GlassSearchLayer[] {
  return [
    {
      value: 'apps',
      label: 'Apps',
      icon: glassIcon('grid'),
      items: [
        { value: 'calendar', label: 'Calendar', keywords: ['hijri'] },
        { value: 'maps', label: 'Maps' },
        { value: 'notes', label: 'Notes' },
        { value: 'prayer-times', label: 'Prayer times', keywords: ['salah', 'adhan'] },
        { value: 'qibla', label: 'Qibla', keywords: ['compass', 'kaaba'] },
        { value: 'quran', label: 'Quran', keywords: ['mushaf'] },
      ],
    },
    {
      value: 'files',
      label: 'Files',
      icon: glassIcon('folder'),
      search: (query, signal) =>
        new Promise((resolve) => {
          const id = setTimeout(() => resolve(FILES.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => ({ value: name, label: name, description: 'Documents' }))), 500);
          signal.addEventListener('abort', () => clearTimeout(id));
        }),
    },
    {
      value: 'people',
      label: 'People',
      icon: glassIcon('users'),
      items: [
        { value: 'bilal', label: 'Bilal ibn Rabah', description: 'The first muezzin' },
        { value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' },
        { value: 'musab', label: 'Musab ibn Umayr', description: 'Envoy to Medina' },
        { value: 'umar', label: 'Umar ibn al-Khattab', description: 'Al-Faruq' },
      ],
    },
    {
      value: 'actions',
      label: 'Actions',
      icon: glassIcon('zap'),
      items: [
        { value: 'new-note', label: 'New note', keywords: ['create', 'write'] },
        { value: 'sadaqah', label: 'Give sadaqah', keywords: ['charity', 'donate'] },
        { value: 'mute', label: 'Mute for prayer', keywords: ['silence', 'quiet'] },
        { value: 'night', label: 'Night mode', keywords: ['dark'] },
      ],
    },
  ];
}

/**
 * Glass search: Liquid Glass UI's GlassSearch (MIT, github.com/bilalgursen/liquid-glass), drawn by its WebGL renderer.
 * A field that looks in several layers at once and opens into its results, one body of liquid glass throughout. Left
 * empty under focus or the pointer for `layers-after` ms, its layers bud off its end as droplets (up to four, as many as
 * leave room to type); typing melts them back in, the best match completes the text (Tab or → takes it) and the field
 * grows down into the results on a heavy spring, the layers that answered lined up as chips. Press a droplet or a chip
 * to look in that layer alone (Backspace in the empty field lets it go); Enter runs the highlighted result and the
 * field empties. A placeholder too long for the field flows through it.
 *
 * Content: `<optgroup label="Apps" data-icon="grid"><option value="notes" data-description="…">Notes</option></optgroup>`
 * children (or bare `<option>`s); none gives the kit's demo layers. Attributes: `placeholder` (Search), `label`,
 * `layers-after` (ms; 2000), `limit` (50), `width` (CSS length; 20rem), `name`, `arrive`, `tempo` (default | quick),
 * `empty` (No results). Events `usa:input` ({ query }), `usa:select` ({ value, label, layer }), `usa:layer`
 * ({ layer }). Property `value` (the text).
 */
export interface UsaGlassSearchElement extends UsaElement {
  value: string;
}

export function defineGlassSearch(tag = 'usa-glass-search'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSearch extends Base {
    static get observedAttributes(): string[] {
      return ['placeholder', 'label', 'layers-after', 'limit', 'width', 'name', 'arrive', 'tempo', 'empty'];
    }
    private _s: GlassSearchHandle | null = null;
    private _pending = '';
    get value(): string {
      return this._s ? this._s.query() : this._pending;
    }
    set value(v: string) {
      if (this._s) this._s.setQuery(String(v));
      else this._pending = String(v);
    }
    mount(): void {
      injectLg();
      const layers = readLayers(this);
      this.onCleanup(tuck(this));
      const placeholder = this.str('placeholder', 'Search');
      const tempo = this.getAttribute('tempo');
      const s = glassSearch({
        layers: layers.length ? layers : demoLayers(),
        label: this.str('label', placeholder),
        placeholder,
        layersAfter: numIn(this.getAttribute('layers-after'), 0, 60000, 2000),
        limit: numIn(this.getAttribute('limit'), 1, 200, 50),
        arrive: this.flag('arrive'),
        empty: this.str('empty', 'No results'),
        name: this.getAttribute('name') || undefined,
        tempo: tempo ? oneOf(tempo, ['default', 'quick'] as const, 'default') : undefined,
        className: ownClass(this),
        onQueryChange: (query) => this.emit('input', { query }),
        onLayerChange: (layer) => this.emit('layer', { layer }),
        onAction: (item, layer) => {
          tick(this, 6);
          this.emit('select', { value: item.value, label: item.label, layer: layer.value });
        },
      });
      const width = this.getAttribute('width');
      if (width) s.el.style.width = width;
      if (this._pending) s.setQuery(this._pending);
      this._s = s;
      this.append(s.el);
      this.onCleanup(() => {
        this._pending = s.query();
        s.destroy();
        s.el.remove();
        this._s = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
