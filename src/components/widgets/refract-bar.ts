import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import css from './refract-bar-18.css?raw';

/**
 * A floating glass tab bar (18.0, after 观默 @guanmo_ai, 2026-12-07): a frosted pill that bends what is behind it, with a
 * violet droplet under the current tab. Pick another tab and the droplet stretches toward it like a drop of liquid,
 * then pulls its tail in and settles with a small bounce; the icon it lands on lifts and turns white. Tabs are real tabs:
 * arrow keys, Home and End move between them.
 * Under reduced motion the droplet moves without stretching.
 *
 * Attributes: `tabs` (`Label:icon|…`; icons: home, search, heart, bell, user, plus, chat, grid; default Home, Search,
 * Saved, Profile), `value` (selected index, 0), `haptics`.
 * Events: `usa:change` ({ index, label }) when the user picks a tab.
 * Properties: `value`.
 */
export interface UsaRefractBarElement extends UsaElement {
  value: number;
}

const ICONS: Record<string, string> = {
  home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  heart: '<path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7.6a3.8 3.8 0 0 1 7 1.9C19 14.6 12 19 12 19z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chat: '<path d="M5 6h14v9H10l-4 3.5V15H5z"/>',
  grid: '<rect x="5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="5" y="13.5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1.5"/>',
};

export function parseTabs(v: unknown): { label: string; icon: string }[] {
  const raw = typeof v === 'string' && v.trim() ? v : 'Home:home|Search:search|Saved:heart|Profile:user';
  const out = raw.split('|').map((s) => {
    const [label, icon] = s.split(':').map((x) => x.trim());
    return { label: label || 'Tab', icon: icon && ICONS[icon] ? icon : 'grid' };
  });
  return out.slice(0, 6);
}

export function defineRefractBar(tag = 'usa-refract-bar'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RefractBar extends Base {
    static get observedAttributes(): string[] {
      return ['tabs', 'value', 'haptics'];
    }
    get value(): number {
      return Math.max(0, Math.round(this.num('value', 0)));
    }
    set value(v: number) {
      this.setAttribute('value', String(v));
    }
    private _pick: ((i: number, user: boolean) => void) | null = null;
    changed(name: string): void {
      if (name === 'value' && this._pick) return this._pick(this.value, false);
      super.changed(name);
    }
    mount(): void {
      const tabs = parseTabs(this.getAttribute('tabs'));
      const root = make('div', 'usa-rfb');
      const bar = make('div', 'usa-rfb-bar');
      bar.setAttribute('role', 'tablist');
      const drop = make('span', 'usa-rfb-drop');
      drop.setAttribute('aria-hidden', 'true');
      bar.append(drop);
      const btns = tabs.map((t, i) => {
        const b = make('button', 'usa-rfb-tab') as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', t.label);
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[t.icon]}</svg>`;
        b.append(make('span', 'usa-rfb-label', t.label));
        this.listen(b, 'click', () => pick(i, true));
        bar.append(b);
        return b;
      });
      root.append(bar);
      this.append(root);
      const n = btns.length;
      let cur = Math.min(n - 1, this.value);
      // droplet as two edges (in tab units) that chase the target at different speeds: the lead runs, the tail follows
      let left = cur;
      let right = cur + 1;
      let vl = 0;
      let vr = 0;
      let stop: (() => void) | null = null;
      const place = () => {
        drop.style.setProperty('--l', String(left / n));
        drop.style.setProperty('--w', String((right - left) / n));
        const stretch = right - left - 1;
        drop.style.setProperty('--s', stretch.toFixed(3));
      };
      const paint = () => btns.forEach((b, i) => {
        const on = i === cur;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        b.toggleAttribute('data-on', on);
      });
      const run = () => {
        stop?.();
        stop = null;
        if (this.reduced) {
          left = cur;
          right = cur + 1;
          return place();
        }
        stop = onFrame((_t: number, dt: number) => {
          const s = Math.min(0.05, (dt || 16) / 1000);
          const goingRight = cur > left;
          const kl = goingRight ? 90 : 320;
          const kr = goingRight ? 320 : 90;
          vl += ((cur - left) * kl - vl * (goingRight ? 16 : 26)) * s;
          vr += ((cur + 1 - right) * kr - vr * (goingRight ? 26 : 16)) * s;
          left += vl * s;
          right += vr * s;
          if (right - left < 0.6) right = left + 0.6;
          place();
          if (Math.abs(cur - left) < 0.002 && Math.abs(cur + 1 - right) < 0.002 && Math.abs(vl) + Math.abs(vr) < 0.02) {
            left = cur;
            right = cur + 1;
            vl = vr = 0;
            place();
            stop?.();
            stop = null;
          }
        }, root);
      };
      const pick = (i: number, user: boolean) => {
        i = Math.max(0, Math.min(n - 1, i));
        if (i === cur) return;
        cur = i;
        paint();
        run();
        if (user) {
          this.value = i;
          tick(this, 8);
          this.emit('change', { index: i, label: tabs[i].label });
        }
      };
      this._pick = pick;
      this.listen(bar, 'keydown', (e: KeyboardEvent) => {
        const k = e.key;
        const to = k === 'ArrowRight' ? cur + 1 : k === 'ArrowLeft' ? cur - 1 : k === 'Home' ? 0 : k === 'End' ? n - 1 : -9;
        if (to === -9) return;
        e.preventDefault();
        pick((to + n) % n, true);
        btns[cur].focus();
      });
      paint();
      place();
      this.onCleanup(() => {
        stop?.();
        this._pick = null;
        root.remove();
      });
    }
  }, { id: 'refract-bar-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
