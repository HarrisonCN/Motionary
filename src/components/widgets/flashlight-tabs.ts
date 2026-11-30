import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick, uid } from './micro-kit-16';
import { frameOnce } from './fling-kit-19';
import css from './inspired-kit-21.css?raw';

/**
 * A dark tab bar lit by a flashlight that follows the pointer: the tab names are dim until the light passes over
 * them, the bar's edge catches the light, and a pill rests under the chosen tab. When the pointer leaves, the light
 * glides back to the chosen tab on a spring; keyboard focus moves it too. A real tab list: the arrow keys, Home and
 * End move between the tabs and show their panels. Under reduced motion the light and the pill jump instead of
 * gliding.
 *
 * Content: each child with `data-tab="Name"` is a panel, its value the tab's name; the panels stay where they are in
 * the light DOM and are only shown or hidden. Without panels, `tabs` ("Home, Docs, Blog") names the tabs.
 * Attributes: `index` (the chosen tab; 0), `tabs`, `label` (the tab list's name; Tabs), `feel`, `haptics`. Colours:
 * `--usa-flash-ground`, `--usa-flash-light`. Events: `usa:change` ({ index, label }).
 */
export interface UsaFlashlightTabsElement extends UsaElement {
  index: number;
  readonly count: number;
}

export function defineFlashlightTabs(tag = 'usa-flashlight-tabs'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FlashlightTabs extends Base {
    static get observedAttributes(): string[] {
      return ['index', 'tabs', 'label', 'feel', 'haptics'];
    }
    private _index = 0;
    private _count = 0;
    private _seen?: string | null;
    private _go: ((i: number, user: boolean) => void) | null = null;
    get index(): number {
      return this._index;
    }
    set index(v: number) {
      if (this._go) this._go(Math.floor(Number(v)) || 0, false);
      else this._index = Math.max(0, Math.floor(Number(v)) || 0);
    }
    get count(): number {
      return this._count;
    }
    mount(): void {
      const panels = [...this.children].filter((k) => k.hasAttribute('data-tab')) as HTMLElement[];
      const names = panels.length
        ? panels.map((p, i) => (p.getAttribute('data-tab') || '').trim() || `Tab ${i + 1}`)
        : this.str('tabs', '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12);
      if (!names.length) names.push('Tab 1');
      const n = (this._count = names.length);
      const attr = this.getAttribute('index');
      if (attr !== this._seen) {
        this._seen = attr;
        this._index = Math.floor(this.num('index', 0)) || 0;
      }
      this._index = Math.min(n - 1, Math.max(0, this._index));

      const root = make('div', 'usa-xk usa-flash');
      const list = make('div', 'usa-flash-list');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', this.str('label', 'Tabs'));
      const pill = make('span', 'usa-flash-pill');
      pill.setAttribute('aria-hidden', 'true');
      list.append(pill);
      const tabs = names.map((name, i) => {
        const tab = make('button', 'usa-flash-tab', name) as HTMLButtonElement;
        tab.type = 'button';
        tab.id = uid('usa-flash-tab');
        tab.setAttribute('role', 'tab');
        tab.dataset.index = String(i);
        const panel = panels[i];
        if (panel) {
          if (!panel.id) {
            panel.id = uid('usa-flash-panel');
            panel.setAttribute('data-usa-id', '');
          }
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tab.id);
          if (!panel.hasAttribute('tabindex')) {
            panel.tabIndex = 0;
            panel.setAttribute('data-usa-tabindex', '');
          }
          tab.setAttribute('aria-controls', panel.id);
        }
        list.append(tab);
        return tab;
      });
      root.append(list);
      this.prepend(root);

      let boxes: { left: number; width: number }[] = [];
      const measure = () => {
        boxes = tabs.map((t) => ({ left: t.offsetLeft, width: t.offsetWidth }));
      };
      measure();
      const centre = (i: number) => (boxes[i] ? boxes[i].left + boxes[i].width / 2 : 0);
      // x: the light's centre in the bar, o: how bright it is (dim over the chosen tab when the pointer is away)
      const group = hostSprings(this, { x: centre(this._index), o: 0, px: boxes[this._index]?.left ?? 0, pw: boxes[this._index]?.width ?? 0 }, (v) => {
        list.style.setProperty('--fx', `${Math.round(v.x)}px`);
        list.style.setProperty('--fo', String(Math.round(Math.max(0, Math.min(1, v.o)) * 1000) / 1000));
        tabs.forEach((t, i) => t.style.setProperty('--tx', `${Math.round(v.x - (boxes[i]?.left ?? 0))}px`));
        if (v.pw > 0) {
          pill.style.width = `${Math.round(v.pw * 10) / 10}px`;
          pill.style.transform = `translateX(${Math.round(v.px * 10) / 10}px)`;
        }
      });
      let pointerIn = false;
      const home = (jump = false) => {
        const to = { x: centre(this._index), o: 0.45, px: boxes[this._index]?.left ?? 0, pw: boxes[this._index]?.width ?? 0 };
        if (jump || this.reduced) group.jump(to);
        else group.set(to, { spring: 'settle' });
      };
      const paint = () => {
        tabs.forEach((t, i) => {
          const on = i === this._index;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach((p, i) => (p.hidden = i !== this._index));
      };
      const go = (i: number, user: boolean) => {
        const k = Math.min(n - 1, Math.max(0, i));
        const changed = k !== this._index;
        this._index = k;
        paint();
        measure();
        if (!pointerIn) home();
        else {
          const to = { px: boxes[k]?.left ?? 0, pw: boxes[k]?.width ?? 0 };
          if (this.reduced) group.jump(to);
          else group.set(to, { spring: 'settle' });
        }
        if (changed) {
          if (user) tick(this, 8);
          this.emit('change', { index: k, label: names[k] });
        }
      };
      this._go = go;
      paint();
      home(true);

      // the flashlight: follows the pointer across the bar
      this.listen(list, 'pointerenter', () => {
        pointerIn = true;
        measure();
      });
      this.listen(list, 'pointermove', (e: PointerEvent) => {
        pointerIn = true;
        const r = list.getBoundingClientRect();
        const x = e.clientX - r.left + list.scrollLeft;
        if (this.reduced) group.jump({ x, o: 1 });
        else group.set({ x, o: 1 }, { spring: 'drag' });
      });
      this.listen(list, 'pointerleave', () => {
        pointerIn = false;
        home();
      });
      this.listen(list, 'click', (e: MouseEvent) => {
        const tab = (e.target as Element).closest?.('.usa-flash-tab') as HTMLElement | null;
        if (tab) go(Number(tab.dataset.index), true);
      });
      // focus by keyboard lights the focused tab
      this.listen(list, 'focusin', (e: FocusEvent) => {
        const tab = (e.target as Element).closest?.('.usa-flash-tab') as HTMLElement | null;
        if (!tab || pointerIn) return;
        const i = Number(tab.dataset.index);
        if (this.reduced) group.jump({ x: centre(i), o: 0.8 });
        else group.set({ x: centre(i), o: 0.8 }, { spring: 'settle' });
      });
      this.listen(list, 'focusout', () => {
        if (!pointerIn) home();
      });
      this.listen(list, 'keydown', (e: KeyboardEvent) => {
        const rtl = getComputedStyle(this).direction === 'rtl';
        const map: Record<string, number> = {
          ArrowRight: this._index + (rtl ? -1 : 1),
          ArrowLeft: this._index + (rtl ? 1 : -1),
          Home: 0,
          End: n - 1,
        };
        if (!(e.key in map)) return;
        e.preventDefault();
        const k = (map[e.key] + n) % n;
        go(k, true);
        tabs[k].focus();
        const t = tabs[k];
        if (t.offsetLeft < list.scrollLeft) list.scrollLeft = t.offsetLeft - 6;
        else if (t.offsetLeft + t.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollLeft = t.offsetLeft + t.offsetWidth - list.clientWidth + 6;
      });
      const refit = frameOnce(() => {
        measure();
        if (!pointerIn) home(true);
      }, this);
      this.onCleanup(refit.cancel);
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => refit.ask());
        ro.observe(list);
        this.onCleanup(() => ro.disconnect());
      }
      this.onCleanup(() => {
        group.stop();
        root.remove();
        for (const p of panels) {
          p.removeAttribute('role');
          p.removeAttribute('aria-labelledby');
          p.hidden = false;
          if (p.hasAttribute('data-usa-id')) {
            p.removeAttribute('id');
            p.removeAttribute('data-usa-id');
          }
          if (p.hasAttribute('data-usa-tabindex')) {
            p.removeAttribute('tabindex');
            p.removeAttribute('data-usa-tabindex');
          }
        }
        this._go = null;
      });
    }
  }, { id: 'inspired-kit-21', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
