import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { folderFan, folderTone, FOLDER_PHOTOS } from './scenes-kit-18';
import css from './scenes-18.css?raw';

/**
 * A glass folder (18.7, after a scene in Dario's @dariosolenne clip, 2026-12-19): a pocket of frosted glass with a few
 * papers tucked in behind it. Point at it (or focus it) and the papers lift and fan out like a hand of cards; press it
 * to keep them open. `tone="frost"` blurs the papers, `tone="dark"` is a night folder, `locked` keeps the papers hidden
 * and gives a small shake instead. The round button on the front adds (or, when locked, unlocks).
 *
 * Attributes: `label` (Field notes), `count` (items, 4), `tone` (light | frost | dark), `papers` (1–5, 3), `open`, `locked`.
 * Events: `usa:toggle` ({ open }), `usa:action` ({ action: 'add' | 'unlock' }), `usa:locked` ({}) when a locked folder is pressed.
 * Property: `open`.
 */
export interface UsaGlassFolderElement extends UsaElement {
  open: boolean;
}

const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="11" width="11" height="8" rx="2"/><path d="M9 11V8.6a3 3 0 0 1 6 0V11"/></svg>';

export function defineGlassFolder(tag = 'usa-glass-folder'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassFolder extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'count', 'tone', 'papers', 'open', 'locked'];
    }
    private _set: ((v: boolean, user: boolean) => void) | null = null;
    get open(): boolean {
      return this.flag('open');
    }
    set open(v: boolean) {
      this.toggleAttribute('open', !!v);
    }
    changed(name: string): void {
      if (this._set && name === 'open') return this._set(this.open, false);
      super.changed(name);
    }
    mount(): void {
      const tone = folderTone(this.str('tone', 'light'));
      const locked = this.flag('locked');
      const label = this.str('label', 'Field notes');
      const count = Math.max(0, Math.round(this.num('count', 4)));
      const n = Math.max(1, Math.min(5, Math.round(this.num('papers', 3))));
      const root = make('div', 'usa-scene usa-gf');
      root.dataset.tone = tone;
      if (locked) root.toggleAttribute('data-locked', true);
      const pocket = make('button', 'usa-gf-pocket') as HTMLButtonElement;
      pocket.type = 'button';
      const back = make('span', 'usa-gf-back');
      back.setAttribute('aria-hidden', 'true');
      const papers = make('span', 'usa-gf-papers');
      papers.setAttribute('aria-hidden', 'true');
      const photos = FOLDER_PHOTOS[tone];
      const sheets: HTMLElement[] = [];
      for (let i = 0; i < n; i++) {
        const p = make('i', 'usa-gf-paper');
        p.style.background = photos[i % photos.length];
        p.style.zIndex = String(i + 1);
        papers.append(p);
        sheets.push(p);
      }
      const front = make('span', 'usa-gf-front');
      const name = make('b', 'usa-gf-name', label);
      const sub = make('small', 'usa-gf-sub', locked ? 'Locked' : `${count} ${count === 1 ? 'item' : 'items'}`);
      front.append(name, sub);
      pocket.append(back, papers, front);
      const act = make('button', 'usa-gf-act') as HTMLButtonElement;
      act.type = 'button';
      act.innerHTML = locked ? LOCK : PLUS;
      act.setAttribute('aria-label', locked ? `Unlock ${label}` : `Add to ${label}`);
      root.append(pocket, act);
      this.append(root);

      let open = false;
      let hover = false;
      const place = () => {
        const k = locked ? (hover ? 0.12 : 0) : open ? 1 : hover ? 0.42 : 0;
        folderFan(n, k).forEach((c, i) => sheets[i].style.setProperty('--t', `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg)`));
        root.toggleAttribute('data-open', open && !locked);
      };
      const set = (v: boolean, user: boolean) => {
        if (locked) {
          if (user) {
            root.removeAttribute('data-shake');
            void root.offsetWidth;
            if (!this.reduced) root.toggleAttribute('data-shake', true);
            this.emit('locked', {});
          }
          return;
        }
        if (v === open) return;
        open = v;
        pocket.setAttribute('aria-expanded', String(open));
        place();
        if (user) {
          this.open = open;
          this.emit('toggle', { open });
        }
      };
      pocket.setAttribute('aria-label', `${label}, ${locked ? 'locked' : `${count} ${count === 1 ? 'item' : 'items'}`}`);
      if (!locked) pocket.setAttribute('aria-expanded', 'false');
      this._set = set;
      const near = (v: boolean) => {
        hover = v;
        place();
      };
      this.listen(pocket, 'pointerenter', () => near(true));
      this.listen(pocket, 'pointerleave', () => near(false));
      this.listen(pocket, 'focus', () => near(true));
      this.listen(pocket, 'blur', () => near(false));
      this.listen(pocket, 'click', () => set(!open, true));
      this.listen(root, 'animationend', () => root.removeAttribute('data-shake'));
      this.listen(act, 'click', () => this.emit('action', { action: locked ? 'unlock' : 'add' }));
      place();
      if (this.open) set(true, false);
      this.onCleanup(() => {
        this._set = null;
        root.remove();
      });
    }
  }, { id: 'scenes-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
