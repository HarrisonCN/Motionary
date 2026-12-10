import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { tick } from './micro-kit-16';
import { oneOf } from './glass-kit-33';
import { glassIcon, glassify, keptElements, rovingList, SOFT_OUT, SPRING_OUT, tempoOf, tuck, type GlassHandle } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A glass accordion, from plain `<details>` children (the `<summary>` is the heading; `open` starts one open; a
 * `data-icon` on the summary adds an icon). Three looks: `list` (one glass card with rows; the default), `tiles`
 * (each section its own glass tile, 10 px apart, 18 px corners) and `pills` (the headings are a row of glass pills;
 * pressing one grows it into a card underneath, up to 400 px wide, in 0.45 s). Opening springs a little past its height
 * and settles. Only one section is open at a time unless `multiple` (pills are always one at a time).
 *
 * Attributes: `variant` (list | tiles | pills), `multiple`, `tempo`. Event `usa:toggle` ({ index, open }).
 */
export type UsaGlassAccordionElement = UsaElement;

export function defineGlassAccordion(tag = 'usa-glass-accordion'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassAccordion extends Base {
    static get observedAttributes(): string[] {
      return ['variant', 'multiple', 'tempo'];
    }
    mount(): void {
      this.onCleanup(tuck(this));
      const id = uniqueId('usa-lg-acc');
      const variant = oneOf(this.getAttribute('variant'), ['list', 'tiles', 'pills'] as const, 'list');
      const multiple = this.flag('multiple') && variant !== 'pills';
      const root = make('div', 'usa-lg usa-lg-acc');
      root.dataset.variant = variant;
      const glasses: GlassHandle[] = [];
      const row = variant === 'pills' ? make('div', 'usa-lg-acc-pills') : null;
      const stage = variant === 'pills' ? make('div', 'usa-lg-glass usa-lg-acc-stage') : null;
      if (variant === 'list') root.classList.add('usa-lg-glass');
      const sections = keptElements<HTMLDetailsElement>(this, 'details');
      const items = sections.map((d, i) => {
        const summary = d.querySelector(':scope > summary');
        const title = (summary?.textContent || `Section ${i + 1}`).trim();
        const btn = make('button', variant === 'pills' ? 'usa-lg-glass usa-lg-acc-pill' : 'usa-lg-acc-head') as HTMLButtonElement;
        btn.type = 'button';
        btn.id = `${id}-h${i}`;
        btn.setAttribute('aria-controls', `${id}-p${i}`);
        const ic = glassIcon((summary as HTMLElement | null)?.dataset?.icon, 18);
        if (ic) btn.append(ic);
        btn.append(make('span', 'usa-lg-acc-title', title));
        if (variant !== 'pills') {
          const c = glassIcon('chevron', 14);
          if (c) btn.appendChild(make('span', 'usa-lg-acc-chev')).append(c);
        }
        const region = make('div', 'usa-lg-acc-region');
        region.id = `${id}-p${i}`;
        region.setAttribute('role', 'region');
        region.setAttribute('aria-labelledby', btn.id);
        const inner = make('div', 'usa-lg-acc-inner');
        for (const n of Array.from(d.childNodes)) if (n !== summary) inner.append(n.cloneNode(true));
        region.append(inner);
        if (variant === 'pills') {
          row!.append(btn);
          stage!.append(region);
        } else {
          const wrap = make('div', variant === 'tiles' ? 'usa-lg-glass usa-lg-acc-tile' : 'usa-lg-acc-item');
          wrap.appendChild(make('h3', 'usa-lg-acc-h')).append(btn);
          wrap.append(region);
          root.append(wrap);
          if (variant === 'tiles') glasses.push(glassify(wrap, { strength: 16 }));
        }
        return { btn, region, wrap: btn.closest<HTMLElement>('.usa-lg-acc-tile,.usa-lg-acc-item'), open: d.open };
      });
      if (row && stage) {
        root.append(row, stage);
        items.forEach((it) => glasses.push(glassify(it.btn, { strength: 12 })));
        glasses.push(glassify(stage, { strength: 20, dispersion: 0.1 }));
        // one at a time
        let seen = false;
        items.forEach((it) => {
          if (it.open && !seen) seen = true;
          else it.open = false;
        });
      } else if (!multiple) {
        let seen = false;
        items.forEach((it) => {
          if (it.open && !seen) seen = true;
          else it.open = false;
        });
      }
      if (variant === 'list') glasses.push(glassify(root, { strength: 16 }));
      this.append(root);

      const anims = new Map<HTMLElement, Animation>();
      const paint = (i: number, animate: boolean) => {
        const it = items[i];
        it.btn.setAttribute('aria-expanded', String(it.open));
        it.wrap?.toggleAttribute('data-open', it.open);
        it.btn.toggleAttribute('data-open', it.open);
        const r = it.region;
        anims.get(r)?.cancel();
        const ms = tempoOf(this) === 'quick' || this.reduced ? (this.reduced ? 0 : 250) : 450;
        if (it.open) {
          r.hidden = false;
          if (animate && ms && typeof r.animate === 'function') {
            const h = r.scrollHeight;
            const a = r.animate(
              variant === 'pills'
                ? [{ height: '0px', opacity: 0, transform: 'scale(.92)' }, { height: `${h}px`, opacity: 1, transform: 'none' }]
                : [{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }],
              { duration: ms, easing: SPRING_OUT },
            );
            anims.set(r, a);
          }
        } else if (animate && ms && !r.hidden && typeof r.animate === 'function') {
          const h = r.scrollHeight;
          const a = r.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: ms * 0.6, easing: SOFT_OUT });
          anims.set(r, a);
          a.onfinish = () => {
            if (!it.open) r.hidden = true;
          };
        } else r.hidden = true;
        if (stage) stage.toggleAttribute('data-open', items.some((x) => x.open));
      };
      items.forEach((_, i) => paint(i, false));
      const toggle = (i: number) => {
        const it = items[i];
        it.open = !it.open;
        if (it.open && !multiple)
          items.forEach((x, k) => {
            if (k !== i && x.open) {
              x.open = false;
              paint(k, true);
            }
          });
        paint(i, true);
        tick(this, 6);
        this.emit('toggle', { index: i, open: it.open });
        if (stage) window.setTimeout(() => glasses[glasses.length - 1].refresh(), 480);
      };
      items.forEach((it, i) => this.listen(it.btn, 'click', () => toggle(i)));
      rovingList(root, variant === 'pills' ? '.usa-lg-acc-pill' : '.usa-lg-acc-head', (t, type, fn) => this.listen(t, type, fn), (el) => el.click(), { horizontal: variant === 'pills' });
      items.forEach((it, i) => (it.btn.tabIndex = i === 0 ? 0 : -1));
      this.onCleanup(() => {
        anims.forEach((a) => a.cancel());
        glasses.forEach((g) => g.dispose());
        root.remove();
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
