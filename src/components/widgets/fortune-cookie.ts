import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { nextLine, parseLines } from './toy-kit-24';
import { crackPhase } from './desk-kit-25';
import css from './desk-kit-25.css?raw';

/**
 * A fortune cookie. Press it and it wobbles, cracks into two halves that fall apart, and a paper slip slides out with a
 * fortune on it, read out whole. A second button puts the cookie back together for another go. The cookie is a
 * `button`. Under reduced motion it opens without moving.
 *
 * Attributes: `fortunes` (split at `|`), `random` (any fortune but the last one, instead of each in turn), `label` (the
 * cookie button's name; Crack the fortune cookie), `again-label` (the second button; Another cookie), `disabled`,
 * `haptics`.
 * Size: `--usa-cookie-size`; colours `--usa-cookie-color`, `--usa-cookie-slip`.
 * Events: `usa:crack` ({ index, text }) as the slip comes out, `usa:mend` ({ index }) when the cookie is whole again.
 * Properties: `open`, `index`. Methods: `crack(index?)`, `mend()`.
 */
export interface UsaFortuneCookieElement extends UsaElement {
  readonly open: boolean;
  readonly index: number;
  crack(index?: number): void;
  mend(): void;
}

const FORTUNES = 'A small step today saves a long walk tomorrow.|Good news is on its way.|Take the scenic route.|Your next idea is a good one.|Someone is glad you are here.';

export function defineFortuneCookie(tag = 'usa-fortune-cookie'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class FortuneCookie extends Base {
    static get observedAttributes(): string[] {
      return ['fortunes', 'random', 'label', 'again-label', 'disabled', 'haptics'];
    }
    private _at = -1;
    private _api: { crack: (i?: number) => void; mend: () => void; open: () => boolean } | null = null;
    get open(): boolean {
      return this._api?.open() ?? false;
    }
    get index(): number {
      return this._at;
    }
    crack(index?: number): void {
      this._api?.crack(index);
    }
    mend(): void {
      this._api?.mend();
    }
    mount(): void {
      const list = parseLines(this.getAttribute('fortunes'));
      const lines = list.length ? list : parseLines(FORTUNES);
      const random = this.flag('random');
      const disabled = this.flag('disabled');

      const root = make('div', 'usa-desk usa-cookie');
      const btn = make('button', 'usa-cookie-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.setAttribute('aria-label', this.str('label', 'Crack the fortune cookie'));
      if (disabled) btn.disabled = true;
      const left = make('span', 'usa-cookie-half');
      left.dataset.l = '';
      const right = make('span', 'usa-cookie-half');
      right.dataset.r = '';
      const slip = make('span', 'usa-cookie-slip');
      [left, right, slip].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      btn.append(slip, left, right);
      const again = make('button', 'usa-desk-pill usa-cookie-again', this.str('again-label', 'Another cookie')) as HTMLButtonElement;
      again.type = 'button';
      again.hidden = true;
      const live = make('span', 'usa-desk-sr');
      live.setAttribute('aria-live', 'polite');
      root.append(btn, again, live);
      this.append(root);

      const pose = (wob: number, split: number, s: number) => {
        btn.style.setProperty('--wob', `${wob}deg`);
        btn.style.setProperty('--split', String(split));
        btn.style.setProperty('--slip', String(s));
      };
      pose(0, 0, 0);

      let opened = false;
      let loop: (() => void) | undefined;
      const stopLoop = () => {
        loop?.();
        loop = undefined;
      };
      const reveal = () => {
        const text = lines[this._at];
        live.textContent = text;
        again.hidden = false;
        tick(this, [6, 30, 6]);
        this.emit('crack', { index: this._at, text });
      };

      const crack = (want?: number) => {
        if (disabled || opened) return;
        opened = true;
        this._at = typeof want === 'number' && want >= 0 && want < lines.length ? Math.floor(want) : nextLine(this._at, lines.length, random, Math.random());
        slip.textContent = lines[this._at];
        btn.setAttribute('aria-disabled', 'true');
        if (this.reduced) {
          pose(0, 1, 1);
          return reveal();
        }
        let t0 = 0;
        let shown = false;
        loop = onFrame((t) => {
          if (!t0) t0 = t;
          const p = crackPhase(t - t0);
          pose(p.wobble, p.split, p.slip);
          if (!shown && p.slip > 0) {
            shown = true;
            reveal();
          }
          if (p.done) stopLoop();
        }, this);
      };
      const mend = () => {
        if (!opened) return;
        stopLoop();
        opened = false;
        pose(0, 0, 0);
        slip.textContent = '';
        live.textContent = '';
        btn.removeAttribute('aria-disabled');
        const focusBack = again === document.activeElement;
        again.hidden = true;
        if (focusBack) btn.focus();
        this.emit('mend', { index: this._at });
      };

      this._api = {
        crack: (i?: number) => crack(typeof i === 'number' && Number.isFinite(i) ? i : undefined),
        mend,
        open: () => opened,
      };
      this.listen(btn, 'click', () => crack());
      this.listen(again, 'click', mend);

      this.onCleanup(() => {
        stopLoop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'desk-kit-25', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
