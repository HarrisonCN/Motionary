import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { SEAL_MS, sealAfter, sealWord, el, liveNote, fieldPress, fieldGlow, fieldFollow, fieldHold } from './post-kit-18';
import css from './post-kit-18.css?raw';

/**
 * Sealing an envelope with wax. Hold Press seal (pointer, Space or Enter) and the wax spreads under the seal; after
 * `hold` ms in all it sets and the mark shows. Let go early and it waits where it is: hold again to finish. Break seal
 * cracks a set seal; the next press starts a fresh one. The candle flame breathes in light on the page breath while the
 * seal is on screen. Under reduced motion the wax appears in steps, with no spread.
 *
 * Attributes: `sealed` (start sealed), `hold` (ms, 1200), `label` (Wax seal), `disabled`, `haptics`. Events:
 * `usa:input` ({ progress }) while it is pressed, `usa:seal` when it sets, `usa:break` when it is broken. Properties:
 * `sealed`, `progress`; methods `seal()`, `break()`.
 */
export interface UsaWaxSealElement extends UsaElement {
  readonly sealed: boolean;
  readonly progress: number;
  seal(): void;
  break(): void;
}

export function defineWaxSeal(tag = 'usa-wax-seal'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class WaxSeal extends Base {
    static get observedAttributes(): string[] {
      return ['sealed', 'hold', 'label', 'disabled', 'haptics'];
    }
    private _api: { p: () => number; s: () => boolean; seal: () => void; brk: () => void } | null = null;
    get sealed(): boolean {
      return this._api?.s() ?? this.flag('sealed');
    }
    get progress(): number {
      return this._api?.p() ?? (this.flag('sealed') ? 1 : 0);
    }
    seal(): void {
      this._api?.seal();
    }
    break(): void {
      this._api?.brk();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Wax seal');
      const holdMs = Math.max(200, this.num('hold', SEAL_MS));
      let sealed = this.flag('sealed');
      let broken = false;
      let p = sealed ? 1 : 0;
      const root = el('div', 'usa-post usa-wax-seal');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const desk = el('div', 'usa-wax-seal-desk');
      desk.setAttribute('role', 'img');
      const env = el('div', 'usa-wax-seal-envelope');
      const wax = el('span', 'usa-wax-seal-wax');
      env.append(wax);
      const candle = el('span', 'usa-wax-seal-candle');
      const flame = el('span', 'usa-wax-seal-flame');
      candle.append(flame);
      desk.append(env, candle);
      const row = el('div', 'usa-post-row');
      const press = el('button', 'usa-post-btn usa-wax-seal-press', 'Press seal') as HTMLButtonElement;
      const brk = el('button', 'usa-post-btn usa-wax-seal-break', 'Break seal') as HTMLButtonElement;
      for (const b of [press, brk]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      press.setAttribute('aria-label', `Press seal: hold until the wax sets`);
      row.append(press, brk);
      const read = el('span', 'usa-post-read');
      const status = liveNote();
      root.append(desk, row, read, status);
      this.append(root);

      const spread = fieldFollow(this, (x) => {
        wax.style.setProperty('--s', String(Math.round((0.35 + 0.65 * x) * 1000) / 1000));
        wax.style.setProperty('--o', x > 0 ? '1' : '0');
      }, p);
      const draw = () => {
        const w = sealWord(p, sealed, broken);
        desk.setAttribute('aria-label', `${label}: ${w}`);
        read.textContent = sealed ? 'Sealed' : broken ? 'Seal broken' : p > 0 ? `Setting · ${Math.round(p * 100)}%` : 'Open';
        wax.style.setProperty('--mark', sealed || broken ? '1' : '0');
        root.toggleAttribute('data-sealed', sealed);
        root.toggleAttribute('data-broken', broken);
        brk.disabled = disabled || !sealed;
        // set, not disabled: a held Space would otherwise land on the next button when it comes up
        press.toggleAttribute('aria-disabled', sealed && !disabled);
        if (sealed && !disabled) press.setAttribute('aria-disabled', 'true');
      };
      const step = (ms: number) => {
        if (disabled || sealed) return;
        if (broken) {
          broken = false;
          p = 0;
        }
        p = sealAfter(p, ms, holdMs);
        // reduced motion: the wax shows in quarters, no spring
        spread.to(this.reduced ? Math.ceil(p * 4) / 4 : p);
        this.emit('input', { progress: p });
        if (p >= 1) finish();
        else draw();
      };
      const finish = () => {
        sealed = true;
        p = 1;
        spread.to(1);
        draw();
        tick(this, [10, 30, 14]);
        status.textContent = `${label}: sealed`;
        this.emit('seal', {});
      };
      const breakIt = () => {
        if (disabled || !sealed) return;
        sealed = false;
        broken = true;
        draw();
        tick(this, 12);
        status.textContent = `${label}: broken`;
        this.emit('break', {});
        press.focus();
      };
      this._api = {
        p: () => p,
        s: () => sealed,
        seal: () => {
          if (!disabled && !sealed) {
            broken = false;
            finish();
          }
        },
        brk: breakIt,
      };
      draw();

      fieldPress(this, '.usa-post-btn');
      fieldGlow(this, flame, () => !disabled);
      // held: a slice of wax every 100 ms; the first slice comes at once
      fieldHold(this, press, () => step(100), 100, 100);
      this.listen(brk, 'click', breakIt);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'post-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
