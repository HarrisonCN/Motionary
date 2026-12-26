import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { HOLES, pairKey, buttonPattern, el, svgOf, liveNote, fieldPress } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * Sewing on a four-hole button. Pick a hole, then another, and the thread goes between them; each pair takes `passes`
 * passes to hold. Two different pairs make the pattern: a cross (the diagonals) or two parallel bars. Once both pairs
 * have their passes the button is on. A third pair, or a pair that would leave a hole unused, is refused. The holes are
 * buttons; Escape lets go of a picked hole. Start over takes the thread out.
 *
 * Attributes: `passes` (per pair, 3), `label` (Button), `disabled`, `haptics`. Events: `usa:stitch` ({ from, to, count,
 * pattern }), `usa:done` ({ pattern }), `usa:reset`. Properties: `pattern` (cross, parallel or null), `done`; methods
 * `stitch(a, b)`, `reset()`.
 */
export interface UsaButtonSewingElement extends UsaElement {
  readonly pattern: 'cross' | 'parallel' | null;
  readonly done: boolean;
  stitch(a: number, b: number): boolean;
  reset(): void;
}

const XY = [[36, 36], [64, 36], [64, 64], [36, 64]] as const;

export function defineButtonSewing(tag = 'usa-button-sewing'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ButtonSewing extends Base {
    static get observedAttributes(): string[] {
      return ['passes', 'label', 'disabled', 'haptics'];
    }
    private _api: { pat: () => 'cross' | 'parallel' | null; done: () => boolean; stitch: (a: number, b: number) => boolean; reset: () => void } | null = null;
    get pattern(): 'cross' | 'parallel' | null {
      return this._api?.pat() ?? null;
    }
    get done(): boolean {
      return this._api?.done() ?? false;
    }
    stitch(a: number, b: number): boolean {
      return this._api?.stitch(a, b) ?? false;
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Button');
      const passes = Math.round(Math.min(6, Math.max(1, this.num('passes', 3))));
      const counts = new Map<string, number>();
      let picked = -1;
      const root = el('div', 'usa-sew usa-button-sewing');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const cloth = el('div', 'usa-button-sewing-cloth');
      const button = el('div', 'usa-button-sewing-button');
      button.setAttribute('role', 'group');
      button.setAttribute('aria-label', label);
      const art = el('span');
      art.setAttribute('aria-hidden', 'true');
      const holes = HOLES.map((name) => {
        const b = el('button', 'usa-button-sewing-hole') as HTMLButtonElement;
        b.type = 'button';
        b.disabled = disabled;
        b.setAttribute('aria-label', `${name} hole`);
        button.append(b);
        return b;
      });
      button.append(art);
      cloth.append(button);
      const row = el('div', 'usa-sew-row');
      const resetBtn = el('button', 'usa-sew-btn usa-button-sewing-reset', 'Start over') as HTMLButtonElement;
      resetBtn.type = 'button';
      resetBtn.disabled = disabled;
      row.append(resetBtn);
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(cloth, row, read, status);
      this.append(root);

      const pairs = () => [...counts.keys()];
      const pat = () => buttonPattern(pairs());
      const done = () => !!pat() && [...counts.values()].every((c) => c >= passes);
      const draw = () => {
        // the thread between holes, a little thicker for each pass (numbers only, no user text)
        let lines = '';
        for (const [k, c] of counts) {
          const [a, b] = k.split('-').map(Number);
          lines += `<line x1="${XY[a][0]}" y1="${XY[a][1]}" x2="${XY[b][0]}" y2="${XY[b][1]}" style="stroke-width:${1.5 + c}"/>`;
        }
        art.replaceChildren(svgOf(lines, '', '0 0 100 100'));
        holes.forEach((h, i) => h.setAttribute('aria-pressed', String(i === picked)));
        const p = pat();
        read.textContent = done() ? `Sewn on · ${p}` : picked >= 0 ? `From the ${HOLES[picked]} hole: pick where to` : counts.size ? `Passes ${[...counts.values()].map((c) => `${c}/${passes}`).join(' · ')}${counts.size < 2 ? ' · one more pair to go' : ''}` : 'Pick a hole to start';
        resetBtn.disabled = disabled || !counts.size;
        root.toggleAttribute('data-done', done());
      };
      const stitch = (a: number, b: number): boolean => {
        if (disabled || done() || a === b || !HOLES[a] || !HOLES[b]) return false;
        const k = pairKey(a, b);
        if (!counts.has(k)) {
          // a new pair: at most two, and two pairs must use all four holes
          if (counts.size >= 2) return false;
          if (counts.size === 1 && !buttonPattern([...pairs(), k])) {
            status.textContent = 'That would leave a hole without thread';
            return false;
          }
        }
        if ((counts.get(k) ?? 0) >= passes) return false;
        counts.set(k, (counts.get(k) ?? 0) + 1);
        draw();
        const finished = done();
        tick(this, finished ? [10, 30, 14] : 5);
        this.emit('stitch', { from: a, to: b, count: counts.get(k), pattern: pat() });
        if (finished) {
          status.textContent = `${label}: sewn on, ${pat()}`;
          this.emit('done', { pattern: pat() });
        }
        return true;
      };
      const reset = () => {
        if (disabled || !counts.size) return;
        counts.clear();
        picked = -1;
        draw();
        status.textContent = `${label}: thread out`;
        this.emit('reset', {});
      };
      this._api = { pat, done, stitch, reset };
      draw();

      fieldPress(this, '.usa-button-sewing-hole, .usa-sew-btn');
      holes.forEach((h, i) => {
        this.listen(h, 'click', () => {
          if (disabled || done()) return;
          if (picked < 0) picked = i;
          else if (picked === i) picked = -1;
          else {
            const from = picked;
            picked = -1;
            stitch(from, i);
          }
          draw();
        });
        this.listen(h, 'keydown', (e: KeyboardEvent) => {
          if (e.key === 'Escape' && picked >= 0) {
            picked = -1;
            draw();
          }
        });
      });
      this.listen(resetBtn, 'click', () => {
        reset();
        holes[0].focus();
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'sew-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
