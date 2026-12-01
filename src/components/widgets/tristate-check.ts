import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick, uid } from './micro-kit-16';
import { groupState, markPoints, pressParent } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A "select all" checkbox over a list. When only some items are ticked the parent shows a bar (mixed); tick the rest
 * and the bar bends into a tick, the same line reshaping instead of being redrawn. Pressing the parent ticks every item
 * in a quick ripple down the list, or clears them all when they already were all ticked. Each box is a real
 * `checkbox` (the parent reports `mixed`). Under reduced motion the marks change at once.
 *
 * Attributes: `items` (names, separated by `|`, or by commas when there is no `|`), `checked` (the names or 1-based
 * numbers ticked, same separators), `label` (the parent's text; Select all), `disabled`, `feel`, `haptics`. Colour:
 * `--usa-tri-color`.
 * Events: `usa:change` ({ checked, state }): the ticked names and all, none or some. Properties: `checked` (names),
 * `state`.
 */
export interface UsaTristateCheckElement extends UsaElement {
  checked: string[];
  readonly state: 'all' | 'none' | 'some';
}

const split = (s: string | null): string[] => {
  const t = String(s ?? '');
  return t
    .split(t.includes('|') ? '|' : ',')
    .map((x) => x.trim())
    .filter(Boolean);
};

export function defineTristateCheck(tag = 'usa-tristate-check'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TristateCheck extends Base {
    static get observedAttributes(): string[] {
      return ['items', 'checked', 'label', 'disabled', 'feel', 'haptics'];
    }
    private _on: boolean[] = [];
    private _names: string[] = [];
    private _seen?: string | null;
    private _apply: ((next: boolean[], user: boolean) => void) | null = null;
    get checked(): string[] {
      return this._names.filter((_, i) => this._on[i]);
    }
    set checked(v: string[]) {
      const want = new Set((Array.isArray(v) ? v : []).map(String));
      const next = this._names.map((n) => want.has(n));
      if (this._apply) this._apply(next, false);
      else this._on = next;
    }
    get state(): 'all' | 'none' | 'some' {
      return groupState(this._on);
    }
    mount(): void {
      const names = split(this.getAttribute('items'));
      if (!names.length) names.push('One', 'Two', 'Three');
      const changedNames = names.join('\u0000') !== this._names.join('\u0000');
      this._names = names;
      const attr = this.getAttribute('checked');
      if (attr !== this._seen || changedNames) {
        this._seen = attr;
        const want = split(attr);
        this._on = names.map((n, i) => want.includes(n) || want.includes(String(i + 1)));
      }
      const disabled = this.flag('disabled');

      const box = (cls: string) => {
        const b = make('span', `usa-tri-box ${cls}`);
        const svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const line = document.createElementNS(SVG, 'polyline');
        line.setAttribute('points', markPoints(1));
        line.setAttribute('pathLength', '1');
        svg.append(line);
        b.append(svg);
        return { b, line };
      };
      const root = make('div', 'usa-umk usa-tri');
      root.setAttribute('role', 'group');
      const head = make('button', 'usa-tri-row usa-tri-parent') as HTMLButtonElement;
      head.type = 'button';
      head.setAttribute('role', 'checkbox');
      head.disabled = disabled;
      const hb = box('usa-tri-pbox');
      const htext = make('span', 'usa-tri-text', this.str('label', 'Select all'));
      head.append(hb.b, htext);
      const listId = uid('usa-tri');
      const list = make('ul', 'usa-tri-list');
      list.id = listId;
      head.setAttribute('aria-controls', listId);
      root.setAttribute('aria-label', htext.textContent || 'Select all');
      const rows = names.map((n) => {
        const li = make('li', 'usa-tri-item');
        const row = make('button', 'usa-tri-row') as HTMLButtonElement;
        row.type = 'button';
        row.setAttribute('role', 'checkbox');
        row.disabled = disabled;
        const cb = box('');
        row.append(cb.b, make('span', 'usa-tri-text', n));
        li.append(row);
        list.append(li);
        return { row, line: cb.line, box: cb.b };
      });
      root.append(head, list);
      this.append(root);

      // per item: d<i> how far its tick is drawn; for the parent: pd (drawn) and pm (bar 0 → tick 1)
      const start: Record<string, number> = {};
      const target = (on: boolean[]) => {
        const s = groupState(on);
        const t: Record<string, number> = { pd: s === 'none' ? 0 : 1, pm: s === 'all' ? 1 : 0 };
        on.forEach((v, i) => (t[`d${i}`] = v ? 1 : 0));
        return t;
      };
      Object.assign(start, target(this._on));
      const group = hostSprings(this, start, (v) => {
        rows.forEach((r, i) => {
          const d = Math.min(1, Math.max(0, v[`d${i}`]));
          r.box.style.setProperty('--d', String(Math.round(d * 1000) / 1000));
        });
        hb.b.style.setProperty('--d', String(Math.round(Math.min(1, Math.max(0, v.pd)) * 1000) / 1000));
        hb.line.setAttribute('points', markPoints(v.pm));
      });
      group.jump(start);

      const paint = () => {
        const s = groupState(this._on);
        head.setAttribute('aria-checked', s === 'all' ? 'true' : s === 'some' ? 'mixed' : 'false');
        root.dataset.state = s;
        rows.forEach((r, i) => r.row.setAttribute('aria-checked', String(!!this._on[i])));
      };
      const timers: number[] = [];
      const clear = () => {
        while (timers.length) clearTimeout(timers.pop());
      };
      const emit = () => this.emit('change', { checked: this.checked, state: groupState(this._on) });
      const apply = (next: boolean[], user: boolean, ripple = false) => {
        clear();
        const was = this._on.slice();
        this._on = names.map((_, i) => !!next[i]);
        paint();
        const t = target(this._on);
        if (this.reduced) group.jump(t);
        else {
          group.set({ pd: t.pd, pm: t.pm }, { spring: 'snappy' });
          const changed = rows.map((_, i) => i).filter((i) => was[i] !== this._on[i]);
          changed.forEach((i, k) => {
            const go = () => group.set({ [`d${i}`]: t[`d${i}`] }, { spring: t[`d${i}`] ? 'snappy' : 'smooth' });
            if (ripple && k) timers.push(setTimeout(go, k * 45) as unknown as number);
            else go();
          });
        }
        if (user) tick(this, groupState(this._on) === 'all' ? [6, 24, 10] : 6);
        emit();
      };
      this._apply = (next, user) => apply(next, user);
      this.listen(head, 'click', () => apply(pressParent(this._on), true, true));
      rows.forEach((r, i) =>
        this.listen(r.row, 'click', () => {
          const next = this._on.slice();
          next[i] = !next[i];
          apply(next, true);
        }),
      );
      paint();
      this.onCleanup(() => {
        clear();
        group.stop();
        root.remove();
        this._apply = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
