import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassAccordion, type GlassAccordionHandle, type GlassAccordionItem } from './lg/accordion';
import { demoGrid, injectLg, keptElements, oneOf, ownClass, tuck } from './lg/kit';
import { glassBreath } from './lg/breath';
import { h } from './lg/dom';

/**
 * Liquid Glass UI's GlassAccordion (MIT, github.com/bilalgursen/liquid-glass), from plain `<details>` children: the
 * `<summary>` is the label, the rest the content, `open` starts it open, `data-value` names it.
 *
 * Two looks. `pills` (the default): a column of glass pills, each as wide as its label; pressing one grows it into a
 * card with its text while the others make room, the arrows beside the list step from card to card and the cross, or
 * Escape, hands the card back to its pill. `tiles`: one block of tiles; the open tile steps away from the block, its
 * corners round and its height springs open a little past its size while the answer clears from a blur.
 *
 * Attributes: `variant` (pills | tiles; `list` reads as tiles), `multiple`, `collapsible` ("false" keeps one open),
 * `bounce` ("false" settles without going past), `tempo` (quick), `label` (the pills list's accessible name),
 * `controls` ("false" leaves out the up, down and close buttons), `backdrop` (grid | none: the docs demo's grid
 * behind it; grid by default). With no `<details>`, it shows the docs demo. Classes on the element go on the
 * accordion. Event `usa:toggle` ({ index, open, value }).
 */
export type UsaGlassAccordionElement = UsaElement;

const PILLARS = [
  { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
  { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
  { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
  { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
  { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
];

const QUESTIONS = [
  { value: 'hours', title: 'When does the fast begin and end?', text: 'It begins at dawn, with the call to the fajr prayer, and ends at sunset, with the call to maghrib.' },
  { value: 'excused', title: 'Who may leave the fast?', text: 'The sick and the traveller may leave it and make up the days later. Those who cannot fast at all feed a person in need for each day.' },
  { value: 'fitr', title: 'What is zakat al-fitr?', text: 'A small charity given for every member of the household before the Eid prayer, so that no one goes without on the day of Eid.' },
  { value: 'zakat', title: 'How is zakat worked out?', text: 'One fortieth of the savings above the nisab that have been held for a lunar year.' },
];

export function defineGlassAccordion(tag = 'usa-glass-accordion'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassAccordion extends Base {
    static get observedAttributes(): string[] {
      return ['variant', 'multiple', 'collapsible', 'bounce', 'tempo', 'label', 'controls', 'backdrop'];
    }
    mount(): void {
      injectLg();
      this.onCleanup(glassBreath(this));
      this.onCleanup(tuck(this));
      const raw = this.getAttribute('variant');
      const variant = raw === 'list' ? 'tiles' : oneOf(raw, ['pills', 'tiles'] as const, 'pills');
      const tiles = variant === 'tiles';
      const sections = keptElements<HTMLDetailsElement>(this, 'details');
      const demo = !sections.length;
      const open: string[] = [];
      const items: GlassAccordionItem[] = demo
        ? (tiles ? QUESTIONS : PILLARS).map((q) => ({
            value: q.value,
            title: q.title,
            content: tiles ? [q.text] : [h('p', {}, h('span', { class: 'font-medium' }, `${q.title}.`), ` ${q.text}`)],
          }))
        : sections.map((d, i) => {
            const summary = d.querySelector(':scope > summary');
            const value = d.getAttribute('data-value') || `item-${i + 1}`;
            if (d.open) open.push(value);
            return {
              value,
              title: (summary?.textContent || `Section ${i + 1}`).trim(),
              content: Array.from(d.childNodes).filter((n) => n !== summary).map((n) => n.cloneNode(true)),
              disabled: d.hasAttribute('data-disabled'),
            };
          });
      if (demo && tiles) open.push('hours');
      const grid = this.getAttribute('backdrop') !== 'none';
      const own = ownClass(this);
      const a: GlassAccordionHandle = glassAccordion({
        variant,
        items,
        defaultValue: open,
        multiple: this.flag('multiple'),
        collapsible: this.getAttribute('collapsible') !== 'false',
        bounce: this.getAttribute('bounce') !== 'false',
        tempo: this.getAttribute('tempo') === 'quick' ? 'quick' : undefined,
        listLabel: this.getAttribute('label') || (demo ? 'The five pillars of Islam' : undefined),
        controls: this.getAttribute('controls') !== 'false',
        labels: demo ? { previous: 'Previous pillar', next: 'Next pillar' } : undefined,
        backdrop: grid && !tiles ? demoGrid(15, 13) : undefined,
        className: tiles ? `max-w-md ${own}` : `flex h-[34rem] max-w-xl items-center gap-4 px-4 sm:gap-6 ${own}`,
        onValueChange: (value) => {
          tick(this, 6);
          items.forEach((it, index) => {
            const was = before.includes(it.value);
            const now = value.includes(it.value);
            if (was !== now) this.emit('toggle', { index, open: now, value: it.value });
          });
          before = value;
        },
      });
      let before = a.value();
      // The tiles sit on the demo's grid, centred, as the docs show them.
      const out = tiles && grid ? h('div', { 'data-mo-lg': '', class: 'relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center' }, demoGrid(13, 11), a.el) : a.el;
      this.append(out);
      this.onCleanup(() => {
        a.destroy();
        out.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
