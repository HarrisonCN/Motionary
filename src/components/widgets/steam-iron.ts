import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { dotsFor, FABRIC_MAX, fabricOf, canSteam, el, liveNote, fieldPress, fieldGlow, fieldFollow, sliderKey, ariaSlider, fclamp } from './sew-kit-18';
import css from './sew-kit-18.css?raw';

/**
 * A steam iron. Set the temperature (the arrow keys 10 °C, Page Up / Down 50 °C, Home off) and the read out gives the
 * care-label dots it matches (one up to 110 °C, two up to 150 °C, three above); turn the steam on with the switch, which
 * only works from two dots up. It says when the setting is too hot for the fabric you are pressing (`fabric`). The
 * soleplate warms on `spring.alive` and, while it is hot, gives off light and breathes in light on the page breath.
 *
 * Attributes: `value` (°C, 0 = off), `fabric` (silk | synthetic | wool | cotton | linen), `steam`, `label` (Steam
 * iron), `disabled`, `haptics`. Event: `usa:change` ({ temp, dots, steam, safe }). Properties: `value`, `dots`,
 * `steam`, `safe`.
 */
export interface UsaSteamIronElement extends UsaElement {
  value: number;
  steam: boolean;
  readonly dots: number;
  readonly safe: boolean;
}

const MAX = 230;

export function defineSteamIron(tag = 'usa-steam-iron'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SteamIron extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'fabric', 'steam', 'label', 'disabled', 'haptics'];
    }
    private _api: { v: () => number; s: () => boolean; set: (t: number, st: boolean, why: boolean) => void; max: number } | null = null;
    get value(): number {
      return this._api?.v() ?? Math.round(fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
    }
    set value(n: number) {
      if (this._api) this._api.set(n, this._api.s(), false);
      else this.setAttribute('value', String(n));
    }
    get steam(): boolean {
      return this._api?.s() ?? false;
    }
    set steam(b: boolean) {
      if (this._api) this._api.set(this._api.v(), !!b, false);
      else this.toggleAttribute('steam', !!b);
    }
    get dots(): number {
      return dotsFor(this.value);
    }
    get safe(): boolean {
      return this.value <= (this._api?.max ?? FABRIC_MAX[fabricOf(this.str('fabric', 'cotton'))]);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Steam iron');
      const fabric = fabricOf(this.str('fabric', 'cotton'));
      const max = FABRIC_MAX[fabric];
      let t = Math.round(fclamp(this.num('value', 0), 0, MAX) / 10) * 10;
      let steam = this.flag('steam') && canSteam(t);
      const root = el('div', 'usa-sew usa-steam-iron');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const body = el('div', 'usa-steam-iron-body');
      body.setAttribute('aria-hidden', 'true');
      const shell = el('span', 'usa-steam-iron-shell');
      const plate = el('span', 'usa-steam-iron-plate');
      body.append(shell, plate);
      const dots = el('span', 'usa-steam-iron-dots');
      dots.setAttribute('aria-hidden', 'true');
      const row = el('div', 'usa-sew-row');
      const dial = el('div', 'usa-sew-spin usa-steam-iron-dial');
      dial.tabIndex = disabled ? -1 : 0;
      if (disabled) dial.setAttribute('aria-disabled', 'true');
      const sw = el('button', 'usa-steam-iron-switch') as HTMLButtonElement;
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.disabled = disabled;
      row.append(dial, sw, el('span', 'usa-sew-label', 'Steam'));
      const read = el('span', 'usa-sew-read');
      const status = liveNote();
      root.append(body, dots, row, read, status);
      this.append(root);

      const heat = fieldFollow(this, (x) => root.style.setProperty('--h', String(Math.round(x * 1000) / 1000)), t / MAX);
      const knob = fieldFollow(this, (x) => sw.style.setProperty('--k', String(Math.round(x * 1000) / 1000)), steam ? 1 : 0);
      let reglow = () => {};
      const words = () => (t === 0 ? 'off' : `${t} °C, ${dotsFor(t)} ${dotsFor(t) === 1 ? 'dot' : 'dots'}`);
      const draw = () => {
        ariaSlider(dial, `${label}: temperature`, t, 0, MAX, words());
        dial.textContent = t ? `${t} °C` : 'Off';
        dots.textContent = '•'.repeat(dotsFor(t));
        sw.setAttribute('aria-checked', String(steam));
        sw.setAttribute('aria-label', `${label}: steam`);
        sw.toggleAttribute('aria-disabled', !canSteam(t) && !disabled);
        if (!canSteam(t) && !disabled) sw.setAttribute('aria-disabled', 'true');
        root.toggleAttribute('data-hot', t > 0);
        root.toggleAttribute('data-unsafe', t > max);
        read.textContent = t === 0 ? `Off · ${fabric} takes up to ${max} °C` : t > max ? `${t} °C · too hot for ${fabric}` : `${t} °C · fine for ${fabric}${steam ? ' · steam' : ''}`;
        reglow();
      };
      const set = (nt: number, st: boolean, why: boolean) => {
        if (disabled && why) return;
        const t2 = Math.round(fclamp(nt, 0, MAX) / 10) * 10;
        // steam goes off on its own below two dots
        const s2 = st && canSteam(t2);
        if (t2 === t && s2 === steam) return;
        const tooHot = t2 > max && t <= max;
        t = t2;
        if (s2 !== steam) knob.to(s2 ? 1 : 0);
        steam = s2;
        heat.to(t / MAX);
        draw();
        if (why) tick(this, tooHot ? [10, 30, 10] : 4);
        status.textContent = `${label}: ${words()}${steam ? ', steam on' : ''}${t > max ? `, too hot for ${fabric}` : ''}`;
        this.emit('change', { temp: t, dots: dotsFor(t), steam, safe: t <= max });
      };
      this._api = { v: () => t, s: () => steam, set, max };
      draw();

      fieldPress(this, '.usa-steam-iron-switch');
      reglow = fieldGlow(this, plate, () => t > 0 && !disabled);
      this.listen(dial, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const n = sliderKey(t, e.key, 0, MAX, 10, 50);
        if (n === null) return;
        e.preventDefault();
        set(n, steam, true);
      });
      this.listen(sw, 'click', () => {
        if (!canSteam(t)) return;
        set(t, !steam, true);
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
