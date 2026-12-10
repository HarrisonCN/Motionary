import { defineElement, raf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make, uniqueId } from './moments';
import { hostSprings, stretch, tick } from './micro-kit-16';
import { clamp, oneOf, parseOptions, type GlassOption } from './glass-kit-33';
import { glassIcon, glassify, keptElements, tuck } from './glass-engine-33';
import css from './glass-33.css?raw';

/**
 * A segmented control whose selection travels as a glass lens. Between two segments the lens is clear and a little
 * larger, bending the labels it passes over; when it lands it settles into a solid pill. Press and hold anywhere on the
 * control and the lens opens where the press lands and follows the finger; let go to pick the nearest segment. It is a
 * radio group: arrows move the selection (Up / Down when vertical), Home / End jump to the ends.
 *
 * Attributes: `options` (`value:Label|…`; or `<option value="…" data-icon="…">Label</option>` children), `icons`
 * (glass icon names, `|`-separated, in option order), `value`, `size` (sm 28 · md 36 · lg 48 px), `orientation`
 * (horizontal | vertical), `label` (the group's accessible name), `name` (a hidden input for forms), `disabled`.
 * Events: `usa:change` ({ value, index }). Property `value`.
 */
export interface UsaGlassTabsElement extends UsaElement {
  value: string;
}

export function defineGlassTabs(tag = 'usa-glass-tabs'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassTabs extends Base {
    static get observedAttributes(): string[] {
      return ['options', 'icons', 'value', 'size', 'orientation', 'label', 'name', 'disabled'];
    }
    private _value = '';
    private _seen?: string | null;
    private _select: ((v: string, user: boolean) => void) | null = null;
    get value(): string {
      return this._value;
    }
    set value(v: string) {
      if (this._select) this._select(String(v), false);
      else this._value = String(v);
    }
    changed(name: string): void {
      if (name === 'value' && this._select) {
        const v = this.getAttribute('value');
        if (v === this._seen) return;
        this._seen = v;
        return this._select(v || '', false);
      }
      super.changed(name);
    }
    mount(): void {
      this.onCleanup(tuck(this));
      let opts: GlassOption[] = parseOptions(this.getAttribute('options'));
      if (!opts.length)
        opts = keptElements<HTMLOptionElement>(this, 'option').map((o) => ({ value: o.value || o.textContent!.trim(), label: o.textContent!.trim(), disabled: o.disabled, icon: o.getAttribute('data-icon') || undefined }));
      if (!opts.length) opts = parseOptions('day:Day|week:Week|month:Month|year:Year');
      const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
      opts.forEach((o, i) => (o.icon = o.icon || icons[i] || undefined));
      const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'] as const, 'md');
      const vertical = this.getAttribute('orientation') === 'vertical';
      const disabled = this.flag('disabled');
      const attr = this.getAttribute('value');
      if (attr !== this._seen) {
        this._seen = attr;
        if (attr != null) this._value = attr;
      }
      if (!opts.some((o) => o.value === this._value)) this._value = (opts.find((o) => !o.disabled) || opts[0]).value;

      const root = make('div', 'usa-lg usa-lg-glass usa-lg-tabs');
      root.setAttribute('role', 'radiogroup');
      root.setAttribute('aria-label', this.str('label', 'Options'));
      root.dataset.size = size;
      if (vertical) {
        root.dataset.vertical = '';
        root.setAttribute('aria-orientation', 'vertical');
      }
      if (disabled) root.setAttribute('aria-disabled', 'true');
      const lens = make('span', 'usa-lg-glass usa-lg-tabs-lens');
      lens.setAttribute('aria-hidden', 'true');
      root.append(lens);
      const id = uniqueId('usa-lg-tab');
      const segs = opts.map((o, i) => {
        const b = make('button', 'usa-lg-tabs-seg') as HTMLButtonElement;
        b.type = 'button';
        b.id = `${id}-${i}`;
        b.setAttribute('role', 'radio');
        b.dataset.value = o.value;
        if (o.disabled || disabled) b.disabled = true;
        const ic = glassIcon(o.icon, size === 'sm' ? 15 : 17);
        if (ic) b.append(ic);
        const t = make('span', 'usa-lg-tabs-text', o.label);
        b.append(t);
        if (ic && /^\s*$/.test(o.label)) b.setAttribute('aria-label', o.value);
        root.append(b);
        return b;
      });
      const hidden = make('input') as HTMLInputElement;
      hidden.type = 'hidden';
      const nm = this.getAttribute('name');
      if (nm) {
        hidden.name = nm;
        root.append(hidden);
      }
      this.append(root);
      const glass = glassify(lens, { strength: 16, bezel: 14, dispersion: 0.14 });

      // the lens: position, size and how "liquid" it is (0 = settled pill, 1 = clear travelling lens)
      let group: { velocity(n: string): number } | null = null;
      const s = hostSprings(lens, { p: 0, l: 0, q: 0 }, (v) => {
        const k = 1 + v.q * 0.14;
        // liquid in flight: the lens stretches along its travel and thins across it, more the faster it goes
        const st = stretch(group ? group.velocity('p') : 0, 0.26, 2600);
        const along = (k * (1 + st)).toFixed(3);
        const across = (k * (1 - st * 0.45)).toFixed(3);
        lens.style.setProperty('--lens-q', v.q.toFixed(3));
        if (vertical) lens.style.transform = `translateY(${v.p.toFixed(2)}px) scale(${across}, ${along})`;
        else lens.style.transform = `translateX(${v.p.toFixed(2)}px) scale(${along}, ${across})`;
        lens.style[vertical ? 'height' : 'width'] = `${Math.max(8, v.l).toFixed(2)}px`;
      }, { onRest: () => root.removeAttribute('data-travel') });
      group = s;
      const box = (b: HTMLElement) => (vertical ? { p: b.offsetTop, l: b.offsetHeight } : { p: b.offsetLeft, l: b.offsetWidth });
      const indexOf = (v: string) => Math.max(0, opts.findIndex((o) => o.value === v));
      const paint = () => {
        segs.forEach((b, i) => {
          const on = opts[i].value === this._value;
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
        });
        hidden.value = this._value;
      };
      const moveTo = (i: number, jump: boolean) => {
        const b = segs[i];
        if (!b) return;
        const g = box(b);
        if (jump || this.reduced) {
          s.jump({ p: g.p, l: g.l, q: 0 });
          return;
        }
        root.setAttribute('data-travel', '');
        s.set({ p: g.p, l: g.l }, { spring: { duration: 520, bounce: 0.2 } });
        // swell into a clear lens while travelling, then settle
        s.set({ q: 1 }, { spring: 'snappy' });
        setTimeout(() => s.set({ q: 0 }, { spring: { duration: 560, bounce: 0.1 } }), 180);
      };
      const select = (v: string, user: boolean) => {
        const i = indexOf(v);
        const o = opts[i];
        if (!o || o.disabled) return;
        const was = this._value;
        this._value = o.value;
        paint();
        moveTo(i, false);
        if (user && was !== o.value) {
          tick(this, 5);
          this.emit('change', { value: o.value, index: i });
        }
      };
      this._select = select;
      paint();
      raf(() => moveTo(indexOf(this._value), true), this);
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          if (!root.hasAttribute('data-drag')) moveTo(indexOf(this._value), true);
        });
        ro.observe(root);
        this.onCleanup(() => ro.disconnect());
      }

      segs.forEach((b, i) => this.listen(b, 'click', () => {
        if (!root.hasAttribute('data-dragged')) select(opts[i].value, true);
        root.removeAttribute('data-dragged');
      }));
      // press and hold: the lens opens under the press and follows it
      let drag: { id: number; start: number; moved: boolean; timer: number } | null = null;
      const along = (e: PointerEvent) => {
        const r = root.getBoundingClientRect();
        return vertical ? e.clientY - r.top : e.clientX - r.left;
      };
      const nearest = (pos: number) => {
        let best = 0;
        let d = Infinity;
        segs.forEach((b, i) => {
          if (b.disabled) return;
          const g = box(b);
          const c = Math.abs(g.p + g.l / 2 - pos);
          if (c < d) {
            d = c;
            best = i;
          }
        });
        return best;
      };
      const follow = (pos: number) => {
        const g = box(segs[indexOf(this._value)]);
        const total = vertical ? root.offsetHeight : root.offsetWidth;
        s.set({ p: clamp(pos - g.l / 2, 2, total - g.l - 2), l: g.l, q: 1 }, { spring: 'drag' });
      };
      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const pos = along(e);
        drag = {
          id: e.pointerId,
          start: pos,
          moved: false,
          timer: window.setTimeout(() => {
            if (!drag) return;
            drag.moved = true;
            root.setAttribute('data-drag', '');
            root.setAttribute('data-travel', '');
            follow(pos);
          }, 260),
        };
      });
      this.listen(root, 'pointermove', (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        const pos = along(e);
        if (!drag.moved && Math.abs(pos - drag.start) > 6) {
          drag.moved = true;
          root.setAttribute('data-drag', '');
          root.setAttribute('data-travel', '');
          try {
            root.setPointerCapture(e.pointerId);
          } catch {
            /* synthetic */
          }
        }
        if (drag.moved) follow(pos);
      });
      const end = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return;
        clearTimeout(drag.timer);
        const moved = drag.moved;
        drag = null;
        root.removeAttribute('data-drag');
        if (!moved) return;
        root.setAttribute('data-dragged', '');
        setTimeout(() => root.removeAttribute('data-dragged'), 0);
        const i = nearest(along(e));
        const was = this._value;
        select(opts[i].value, true);
        if (was === opts[i].value) moveTo(i, false);
      };
      this.listen(root, 'pointerup', end);
      this.listen(root, 'pointercancel', end);
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const dis = segs.map((b) => b.disabled);
        const i = indexOf(this._value);
        const step = (d: number) => {
          let j = i;
          for (let k = 0; k < segs.length; k++) {
            j = (j + d + segs.length) % segs.length;
            if (!dis[j]) return j;
          }
          return i;
        };
        const keys: Record<string, number> = vertical
          ? { ArrowDown: step(1), ArrowUp: step(-1), ArrowRight: step(1), ArrowLeft: step(-1) }
          : { ArrowRight: step(1), ArrowLeft: step(-1), ArrowDown: step(1), ArrowUp: step(-1) };
        keys.Home = dis.indexOf(false);
        keys.End = dis.lastIndexOf(false);
        if (!(e.key in keys)) return;
        e.preventDefault();
        const j = keys[e.key];
        select(opts[j].value, true);
        segs[j].focus();
      });
      this.onCleanup(() => {
        s.stop();
        glass.dispose();
        root.remove();
        this._select = null;
      });
    }
  }, { id: 'glass-33', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
