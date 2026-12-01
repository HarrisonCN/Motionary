import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { parseLines } from './toy-kit-24';
import { padFall, padTear } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * A tear-off pad, like a desk calendar or a block of notes. Each child element is a sheet (or each entry of `items`),
 * the first on top. Pull the top sheet down or to the side and it bends away from the binding; pull it far enough and
 * it tears off and flutters down, turning and fading, to show the next. A button tears off the top sheet too, and once
 * the pad is empty it puts the sheets back. Only the top sheet can be reached; each new one is announced. Under reduced
 * motion a torn sheet just goes.
 *
 * Attributes: `items` (sheets as text, split at `|`, when there are no children), `label` (the tear button; Tear off),
 * `again-label` (the button on an empty pad; Start again), `empty-label` (the empty pad; All done), `disabled`, `feel`,
 * `haptics`.
 * Size: `--usa-pad-width`, `--usa-pad-height`; colours `--usa-pad-paper`, `--usa-pad-binding`.
 * Events: `usa:tear` ({ index, left }) as a sheet comes off, `usa:restack` ({ count }).
 * Properties: `index` (sheets torn off), `left`. Methods: `tear(dir?)`, `restack()`.
 */
export interface UsaTearPadElement extends UsaElement {
  readonly index: number;
  readonly left: number;
  tear(dir?: number): void;
  restack(): void;
}

export function defineTearPad(tag = 'usa-tear-pad'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TearPad extends Base {
    static get observedAttributes(): string[] {
      return ['items', 'label', 'again-label', 'empty-label', 'disabled', 'feel', 'haptics'];
    }
    private _source: Element[] | null = null;
    private _api: { tear: (dir?: number) => void; restack: () => void; index: () => number; left: () => number } | null = null;
    get index(): number {
      return this._api?.index() ?? 0;
    }
    get left(): number {
      return this._api?.left() ?? 0;
    }
    tear(dir?: number): void {
      this._api?.tear(dir);
    }
    restack(): void {
      this._api?.restack();
    }
    mount(): void {
      if (!this._source) {
        this._source = [...this.children];
        [...this.childNodes].forEach((n) => this.removeChild(n));
      }
      const disabled = this.flag('disabled');
      const tearLabel = this.str('label', 'Tear off');
      const againLabel = this.str('again-label', 'Start again');

      const root = make('div', 'usa-desk usa-pad');
      const stack = make('div', 'usa-pad-stack');
      const empty = make('div', 'usa-pad-empty', this.str('empty-label', 'All done'));
      stack.append(empty);
      const texts = parseLines(this.getAttribute('items'));
      const content: Node[] = this._source.length ? this._source.map((c) => c.cloneNode(true)) : (texts.length ? texts : ['1', '2', '3', '4', '5']).map((t) => document.createTextNode(t));
      const sheets = content.map((c, i) => {
        const s = make('div', 'usa-pad-sheet');
        s.append(c);
        s.style.zIndex = String(content.length - i);
        stack.append(s);
        return s;
      });
      const btn = make('button', 'usa-desk-pill usa-pad-tear', tearLabel) as HTMLButtonElement;
      btn.type = 'button';
      if (disabled) btn.disabled = true;
      const live = make('span', 'usa-desk-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(stack, btn, live);
      this.append(root);

      let torn = 0;
      const sync = () => {
        sheets.forEach((s, i) => {
          const top = i === torn;
          s.toggleAttribute('data-top', top);
          s.toggleAttribute('data-torn', i < torn);
          s.toggleAttribute('inert', !top);
          if (top) s.removeAttribute('aria-hidden');
          else s.setAttribute('aria-hidden', 'true');
        });
        const done = torn >= sheets.length;
        btn.textContent = done ? againLabel : tearLabel;
        empty.toggleAttribute('hidden', !done);
      };
      sync();

      // the top sheet follows a pull; falling sheets run on the frame loop
      const pull = hostSprings(this, { x: 0, y: 0, a: 0 }, (v) => {
        const s = sheets[torn];
        if (!s) return;
        s.style.setProperty('--x', `${Math.round(v.x * 10) / 10}px`);
        s.style.setProperty('--y', `${Math.round(v.y * 10) / 10}px`);
        s.style.setProperty('--a', `${Math.round(v.a * 10) / 10}deg`);
      });
      const falls = new Map<HTMLElement, { t0: number; dir: number }>();
      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const clearSheet = (s: HTMLElement) => {
        s.removeAttribute('data-falling');
        ['--x', '--y', '--a', '--o'].forEach((p) => s.style.removeProperty(p));
      };
      const fall = (s: HTMLElement, dir: number) => {
        falls.set(s, { t0: 0, dir });
        s.toggleAttribute('data-falling', true);
        if (loop) return;
        loop = onFrame((t) => {
          falls.forEach((f, el) => {
            if (!f.t0) f.t0 = t;
            const p = padFall(t - f.t0, f.dir);
            el.style.setProperty('--x', `${p.x}px`);
            el.style.setProperty('--y', `${p.y}px`);
            el.style.setProperty('--a', `${p.a}deg`);
            el.style.setProperty('--o', String(p.o));
            if (p.done) {
              falls.delete(el);
              clearSheet(el);
            }
          });
          if (!falls.size) stopLoop();
        }, this);
      };

      const tear = (dir = 1) => {
        if (disabled || torn >= sheets.length) return;
        const s = sheets[torn];
        const from = { x: pull.get('x'), y: pull.get('y'), a: pull.get('a') };
        pull.jump({ x: 0, y: 0, a: 0 });
        torn++;
        sync();
        if (!this.reduced) {
          // it falls from where the pull left it
          s.style.setProperty('--x', `${from.x}px`);
          fall(s, dir < 0 ? -1 : 1);
        } else clearSheet(s);
        const left = sheets.length - torn;
        live.textContent = left ? (sheets[torn].textContent || '').trim() : empty.textContent || '';
        tick(this, [6, 20, 12]);
        this.emit('tear', { index: torn - 1, left });
        if (!left && root.contains(document.activeElement)) btn.focus();
      };
      const restack = () => {
        falls.forEach((_, el) => clearSheet(el));
        falls.clear();
        stopLoop();
        torn = 0;
        pull.jump({ x: 0, y: 0, a: 0 });
        sync();
        live.textContent = (sheets[0]?.textContent || '').trim();
        this.emit('restack', { count: sheets.length });
      };

      this._api = {
        tear: (d?: number) => tear(typeof d === 'number' && d < 0 ? -1 : 1),
        restack,
        index: () => torn,
        left: () => sheets.length - torn,
      };
      this.listen(btn, 'click', () => (torn >= sheets.length ? restack() : tear(1)));

      // pull the top sheet: it bends away from the binding and tears once pulled far enough
      let drag: { x: number; y: number; dx: number; dy: number } | null = null;
      this.listen(stack, 'pointerdown', (e: PointerEvent) => {
        const s = sheets[torn];
        if (disabled || e.button !== 0 || !s || !s.contains(e.target as Node)) return;
        drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
        stack.setPointerCapture?.(e.pointerId);
      });
      this.listen(stack, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        drag.dx = e.clientX - drag.x;
        drag.dy = e.clientY - drag.y;
        if (this.reduced) return;
        const k = padTear(drag.dx, drag.dy, stack.clientHeight || 170);
        pull.set({ x: drag.dx * 0.35, y: Math.max(0, drag.dy) * 0.4, a: drag.dx * 0.08 + k * 4 * Math.sign(drag.dx || 1) }, { spring: 'drag' });
      });
      const letGo = () => {
        if (!drag) return;
        const d = drag;
        drag = null;
        if (padTear(d.dx, d.dy, stack.clientHeight || 170) >= 1) tear(d.dx < 0 ? -1 : 1);
        else if (!this.reduced) pull.set({ x: 0, y: 0, a: 0 }, { spring: 'jelly' });
      };
      this.listen(stack, 'pointerup', letGo);
      this.listen(stack, 'pointercancel', () => {
        drag = null;
        pull.jump({ x: 0, y: 0, a: 0 });
      });

      this.onCleanup(() => {
        stopLoop();
        pull.stop();
        falls.clear();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
