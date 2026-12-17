import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { fireflySpot, fireflyPhase, fclamp, el, liveNote, fieldPress, fieldGlow } from './field-kit-18';
import css from './field-kit-18.css?raw';

/**
 * A jar of fireflies used as a counter. Press the jar to catch one more (up to `max`); Let them go opens the lid and
 * they all fly off. Each firefly has its own place in the jar and keeps it: they do not crawl about at rest, they only
 * glow, each at its own point of the same page breath, so the jar flickers softly and never all at once. The glow
 * runs while the jar is on screen and stops under reduced motion; the count is always in words.
 *
 * Attributes: `value` (fireflies in the jar, 3), `max` (12), `label` (Firefly jar), `disabled`, `haptics`. Colours
 * `--usa-firefly-jar-light`, `--usa-firefly-jar-glass`.
 * Events: `usa:change` ({ value }), `usa:release` ({ count }). Property: `value`. Methods: `catchOne()`, `release()`.
 */
export interface UsaFireflyJarElement extends UsaElement {
  value: number;
  catchOne(): void;
  release(): void;
}

export function defineFireflyJar(tag = 'usa-firefly-jar'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FireflyJar extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'max', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; set: (n: number) => void; add: () => void; release: () => void } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 3)));
    }
    set value(n: number) {
      if (this._api) this._api.set(n);
      else this.setAttribute('value', String(n));
    }
    catchOne(): void {
      this._api?.add();
    }
    release(): void {
      this._api?.release();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Firefly jar');
      const max = fclamp(Math.round(this.num('max', 12)), 1, 40);
      let n = fclamp(Math.round(this.num('value', 3)), 0, max);
      const root = el('div', 'usa-field usa-firefly-jar');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const jar = el('button', 'usa-firefly-jar-jar') as HTMLButtonElement;
      jar.type = 'button';
      jar.disabled = disabled;
      const lid = el('span', 'usa-firefly-jar-lid');
      const glass = el('span', 'usa-firefly-jar-glass');
      lid.setAttribute('aria-hidden', 'true');
      glass.setAttribute('aria-hidden', 'true');
      jar.append(lid, glass);
      const row = el('div', 'usa-field-row');
      const read = el('span', 'usa-field-read');
      const go = el('button', 'usa-field-btn usa-firefly-jar-release', 'Let them go') as HTMLButtonElement;
      go.type = 'button';
      row.append(read, go);
      const status = liveNote();
      root.append(jar, row, status);
      this.append(root);

      const fly = (i: number) => {
        const f = el('i');
        const [x, y] = fireflySpot(i);
        f.style.setProperty('--x', `${x}%`);
        f.style.setProperty('--y', `${y}%`);
        f.style.setProperty('--ph', String(fireflyPhase(i)));
        return f;
      };
      let glow = () => {};
      const draw = () => {
        while (glass.children.length > n) glass.lastElementChild?.remove();
        while (glass.children.length < n) glass.append(fly(glass.children.length));
        read.textContent = `${n} / ${max}`;
        jar.setAttribute('aria-label', n >= max ? `${label}: full, ${n} fireflies` : `Catch a firefly. ${label}: ${n} of ${max}`);
        go.disabled = disabled || n <= 0;
        root.toggleAttribute('data-full', n >= max);
        glow();
      };
      const add = () => {
        if (disabled || n >= max) return;
        n++;
        draw();
        tick(this, 5);
        status.textContent = n >= max ? `The jar is full: ${n}` : `${n} in the jar`;
        this.emit('change', { value: n });
      };
      const release = () => {
        if (disabled || n <= 0) return;
        const count = n;
        if (!this.reduced) {
          // they fly out of the open jar once, then are gone
          const out = el('span', 'usa-firefly-jar-away');
          out.setAttribute('aria-hidden', 'true');
          for (const f of Array.from(glass.children)) out.append(f);
          jar.append(out);
          setTimeout(() => out.remove(), 1400);
        }
        n = 0;
        draw();
        tick(this, [6, 40, 6]);
        status.textContent = `Let ${count} go`;
        this.emit('release', { count });
        this.emit('change', { value: 0 });
      };
      this._api = { v: () => n, set: (x) => ((n = fclamp(Math.round(x), 0, max)), draw()), add, release };
      glow = fieldGlow(this, glass, () => n > 0 && !disabled);
      draw();

      fieldPress(this, '.usa-firefly-jar-jar, .usa-field-btn');
      this.listen(jar, 'click', add);
      this.listen(go, 'click', release);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'field-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
