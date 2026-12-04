import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { spineLean, spineLook } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

let uid = 0;

/**
 * A shelf of books, one for each child element. Every book gets a spine of its own from its title (height, thickness and
 * colour come from the title, so they stay the same on every load); tap one and it slides up off the shelf and tips out
 * while its neighbours lean into the gap, and its content (the child) opens below the shelf. Tap it again, or another
 * book, to put it back. The spines are `button`s with `aria-expanded`; Left and Right move between them, Home and End
 * jump to the ends, Escape puts the open book back. Under reduced motion the books move without the slide.
 *
 * Children: any elements, each with a `title` or `data-title` (the text on its spine). Attributes: `open` (index of the
 * book that starts open), `label` (Bookshelf), `haptics`. Size: `--usa-shelf-height`; colour `--usa-shelf-wood`.
 * Events: `usa:open` ({ index, title }), `usa:close` ({ index, title }).
 * Properties: `index` (the open book, −1 for none). Methods: `show(index)`, `close()`.
 */
export interface UsaBookshelfElement extends UsaElement {
  readonly index: number;
  show(index: number): void;
  close(): void;
}

export function defineBookshelf(tag = 'usa-bookshelf'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Bookshelf extends Base {
    static get observedAttributes(): string[] {
      return ['open', 'label', 'haptics'];
    }
    private _api: { index: () => number; show: (i: number) => void } | null = null;
    get index(): number {
      return this._api?.index() ?? -1;
    }
    show(index: number): void {
      this._api?.show(Math.round(Number(index)));
    }
    close(): void {
      this._api?.show(-1);
    }
    mount(): void {
      const books = Array.from(this.children).filter((c) => !c.classList.contains('usa-shelf')) as HTMLElement[];
      const titles = books.map((b, i) => b.getAttribute('data-title') || b.getAttribute('title') || `Book ${i + 1}`);
      const saved = books.map((b) => ({ hidden: b.hidden, id: b.id, role: b.getAttribute('role'), label: b.getAttribute('aria-labelledby'), title: b.getAttribute('title') }));
      let open = -1;

      const root = make('div', 'usa-bench usa-shelf');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Bookshelf'));
      const row = make('div', 'usa-shelf-row');
      const n = ++uid;
      const spines = titles.map((t, i) => {
        const look = spineLook(t);
        const b = make('button', 'usa-shelf-book') as HTMLButtonElement;
        b.type = 'button';
        b.id = `usa-shelf-${n}-${i}`;
        b.style.setProperty('--h', String(look.height));
        b.style.setProperty('--w', `${look.width}px`);
        b.style.setProperty('--hue', String(look.hue));
        if (look.band) b.toggleAttribute('data-band', true);
        b.setAttribute('aria-expanded', 'false');
        b.tabIndex = i === 0 ? 0 : -1;
        b.append(make('span', 'usa-shelf-title', t));
        const panel = books[i];
        if (!panel.id) panel.id = `usa-shelf-${n}-${i}-p`;
        b.setAttribute('aria-controls', panel.id);
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-labelledby', b.id);
        // the title would show as a tooltip over the whole panel; the spine carries it now
        panel.removeAttribute('title');
        panel.classList.add('usa-shelf-page');
        panel.hidden = true;
        return row.appendChild(b);
      });
      row.append(make('i', 'usa-shelf-end'));
      root.append(row, make('i', 'usa-shelf-board'));
      this.prepend(root);

      const draw = () => {
        spines.forEach((s, i) => {
          s.setAttribute('aria-expanded', String(i === open));
          s.toggleAttribute('data-out', i === open);
          s.style.setProperty('--lean', `${spineLean(i, open)}deg`);
          books[i].hidden = i !== open;
        });
        root.toggleAttribute('data-open', open >= 0);
      };
      const show = (i: number) => {
        const next = i >= 0 && i < books.length ? i : -1;
        if (next === open) return;
        const was = open;
        open = next;
        draw();
        tick(this, 6);
        if (was >= 0) this.emit('close', { index: was, title: titles[was] });
        if (open >= 0) this.emit('open', { index: open, title: titles[open] });
      };
      const start = Math.round(this.num('open', -1));
      if (start >= 0 && start < books.length) open = start;
      draw();
      this._api = { index: () => open, show };

      this.listen(row, 'click', (e: MouseEvent) => {
        const s = (e.target as Element).closest?.('.usa-shelf-book') as HTMLButtonElement | null;
        const i = s ? spines.indexOf(s) : -1;
        if (i < 0) return;
        spines.forEach((x, j) => (x.tabIndex = j === i ? 0 : -1));
        show(i === open ? -1 : i);
      });
      this.listen(row, 'keydown', (e: KeyboardEvent) => {
        const i = spines.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        const go = (j: number) => {
          const k = Math.max(0, Math.min(spines.length - 1, j));
          spines.forEach((x, m) => (x.tabIndex = m === k ? 0 : -1));
          spines[k].focus();
        };
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(i + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(i - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(spines.length - 1);
        else if (e.key === 'Escape' && open >= 0) show(-1);
        else return;
        e.preventDefault();
      });

      this.onCleanup(() => {
        books.forEach((b, i) => {
          const s = saved[i];
          b.hidden = s.hidden;
          b.classList.remove('usa-shelf-page');
          if (!b.classList.length) b.removeAttribute('class');
          if (!s.id) b.removeAttribute('id');
          if (s.role === null) b.removeAttribute('role');
          else b.setAttribute('role', s.role);
          if (s.label === null) b.removeAttribute('aria-labelledby');
          else b.setAttribute('aria-labelledby', s.label);
          if (s.title !== null) b.setAttribute('title', s.title);
        });
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
