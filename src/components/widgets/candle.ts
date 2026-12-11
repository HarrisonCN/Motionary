import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { flameLean, linkQuietBreath, waxAfter } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

/**
 * A candle in a dish. Press it (or the candle itself as a button with the keyboard) to blow it out, and a curl of smoke
 * rises from the wick; press again to light it. While lit the wax burns down over `burn` minutes and the candle goes
 * out by itself when it is gone. A quick pointer move past the flame is a draft: the flame leans away from the air and
 * settles back. The flame's flicker and glow follow the page breath (`motionary/runtime/breath`) on an 18 page and
 * their own lap otherwise; the burn keeps real time. Under reduced motion the flame stands still and nothing smokes.
 *
 * Attributes: `out` (start blown out), `burn` (minutes for a whole candle, 60), `height` (wax at the start, 0–1, 1),
 * `breath` (`auto`, `page` or `own`), `label` (Candle), `disabled`, `haptics`. Colours `--usa-candle-wax`,
 * `--usa-candle-flame`, `--usa-candle-dish`.
 * Events: `usa:light`, `usa:out` ({ reason: 'blown' | 'burnt' }). Properties: `lit`, `wax` (0–1). Methods: `light()`,
 * `blowOut()`.
 */
export interface UsaCandleElement extends UsaElement {
  readonly lit: boolean;
  readonly wax: number;
  light(): void;
  blowOut(): void;
}

export function defineCandle(tag = 'usa-candle'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Candle extends Base {
    static get observedAttributes(): string[] {
      return ['out', 'burn', 'height', 'breath', 'label', 'disabled', 'haptics'];
    }
    private _api: { lit: () => boolean; wax: () => number; set: (on: boolean) => void } | null = null;
    get lit(): boolean {
      return this._api?.lit() ?? !this.flag('out');
    }
    get wax(): number {
      return this._api?.wax() ?? Math.min(1, Math.max(0, this.num('height', 1)));
    }
    light(): void {
      this._api?.set(true);
    }
    blowOut(): void {
      this._api?.set(false);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const burn = Math.max(0.1, this.num('burn', 60));
      const label = this.str('label', 'Candle');
      let wax = Math.min(1, Math.max(0, this.num('height', 1)));
      let lit = !this.flag('out') && wax > 0;
      let last = performance.now();

      const root = make('div', 'usa-quiet usa-candle');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const stage = make('button', 'usa-candle-stage') as HTMLButtonElement;
      stage.type = 'button';
      if (disabled) stage.disabled = true;
      const glow = make('span', 'usa-candle-glow');
      const body = make('span', 'usa-candle-body');
      const wick = make('span', 'usa-candle-wick');
      const flicker = make('span', 'usa-candle-flicker');
      const flame = make('span', 'usa-candle-flame');
      flicker.append(flame);
      body.append(wick, flicker);
      const dish = make('span', 'usa-candle-dish');
      for (const el of [glow, body, dish]) el.setAttribute('aria-hidden', 'true');
      stage.append(glow, body, dish);
      const note = make('span', 'usa-quiet-note');
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'polite');
      root.append(stage, note, status);
      this.append(root);
      linkQuietBreath(this, root, 3000);

      const draw = () => {
        root.toggleAttribute('data-lit', lit);
        root.style.setProperty('--h', String(Math.round(wax * 1000) / 1000));
        stage.setAttribute('aria-label', `${label}, ${lit ? 'lit' : 'out'}. ${lit ? 'Blow out' : 'Light'}`);
        stage.setAttribute('aria-pressed', String(lit));
        note.textContent = wax <= 0 ? 'Burnt down' : `${Math.round(wax * 100)}% wax${lit ? `, about ${Math.ceil((wax * burn))} min left` : ''}`;
      };
      const smoke = () => {
        if (this.reduced) return;
        for (let i = 0; i < 3; i++) {
          const p = make('span', 'usa-candle-smoke');
          p.setAttribute('aria-hidden', 'true');
          p.style.bottom = `${Math.round(wax * 110) + 14 + 26}px`;
          p.style.setProperty('--dx', `${(i - 1) * 8 + 4}px`);
          p.style.animationDelay = `${i * 140}ms`;
          stage.append(p);
          setTimeout(() => p.remove(), 2200 + i * 140);
        }
      };
      const set = (on: boolean, reason: 'blown' | 'burnt' = 'blown') => {
        if (on && wax <= 0) return;
        if (on === lit) return;
        lit = on;
        last = performance.now();
        draw();
        tick(this, 6);
        if (lit) {
          status.textContent = `${label} lit`;
          this.emit('light', {});
        } else {
          smoke();
          status.textContent = reason === 'burnt' ? `${label} burnt down` : `${label} blown out`;
          this.emit('out', { reason });
        }
      };
      this._api = { lit: () => lit, wax: () => wax, set: (on) => set(on) };
      draw();

      const burner = window.setInterval(() => {
        const t = performance.now();
        if (lit) {
          wax = waxAfter(wax, t - last, burn);
          if (wax <= 0) set(false, 'burnt');
          else draw();
        }
        last = t;
      }, 1000);

      this.listen(stage, 'click', () => {
        if (!disabled) set(!lit);
      });
      // a draft: how fast the pointer crosses the stage leans the flame, then it settles
      let px = 0, pt = 0, settle = 0;
      this.listen(stage, 'pointermove', (e: PointerEvent) => {
        const t = e.timeStamp || performance.now();
        if (pt && lit && !this.reduced) {
          const vx = (e.clientX - px) / Math.max(8, t - pt);
          if (Math.abs(vx) > 0.4) {
            flame.style.setProperty('--lean', `${flameLean(vx)}deg`);
            clearTimeout(settle);
            settle = window.setTimeout(() => flame.style.setProperty('--lean', '0deg'), 260);
          }
        }
        px = e.clientX;
        pt = t;
      });
      this.listen(stage, 'pointerleave', () => (pt = 0));

      this.onCleanup(() => {
        clearInterval(burner);
        clearTimeout(settle);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
