import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { F_STOPS, fIndex, sameExposure, fText, secText, el, svgOf, liveNote, fieldPress, fieldFollow } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * The aperture ring of an enlarging lens. Turn it a whole stop at a time (the arrow keys on the ring, Home and End for
 * the ends, or Open up and Stop down) and the iris opens or closes on `spring.alive` while the ring turns to the mark,
 * then both stand still. It also keeps your exposure: give it a time at one stop (`time` at `value`) and it tells you
 * the time that gives the same print at the stop you turn to (each stop halves or doubles it).
 *
 * Attributes: `value` (the f-number, 8), `time` (seconds at that stop, 12), `label` (Lens aperture), `disabled`,
 * `haptics`. Event: `usa:change` ({ f, stops, seconds }), where `stops` is how far it is from where it started.
 * Properties: `value` (the f-number), `seconds`.
 */
export interface UsaLensApertureElement extends UsaElement {
  value: number;
  readonly seconds: number;
}

const STEP = 34;

export function defineLensAperture(tag = 'usa-lens-aperture'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class LensAperture extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'time', 'label', 'disabled', 'haptics'];
    }
    private _api: { i: () => number; set: (i: number, why: boolean) => void; s: () => number } | null = null;
    get value(): number {
      return F_STOPS[this._api?.i() ?? fIndex(this.num('value', 8))];
    }
    set value(f: number) {
      if (this._api) this._api.set(fIndex(f), false);
      else this.setAttribute('value', String(f));
    }
    get seconds(): number {
      return this._api?.s() ?? Math.max(0, this.num('time', 12));
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Lens aperture');
      const from = fIndex(this.num('value', 8));
      const time = Math.max(0.1, this.num('time', 12));
      let i = from;
      const root = el('div', 'usa-dark usa-lens-aperture');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const barrel = el('div', 'usa-lens-aperture-barrel');
      const ring = el('div', 'usa-lens-aperture-ring');
      ring.setAttribute('role', 'spinbutton');
      ring.tabIndex = disabled ? -1 : 0;
      if (disabled) ring.setAttribute('aria-disabled', 'true');
      // the numbers sit round the ring STEP degrees apart; the ring turns so the chosen one is under the red mark
      const marks = F_STOPS.map((f, k) => {
        const a = (k * STEP * Math.PI) / 180;
        return `<text x="${(75 + 62 * Math.sin(a)).toFixed(1)}" y="${(78 - 62 * Math.cos(a)).toFixed(1)}">${f}</text>`;
      }).join('');
      ring.append(svgOf(marks, '', '0 0 150 150'));
      const iris = el('span', 'usa-lens-aperture-iris');
      iris.setAttribute('aria-hidden', 'true');
      barrel.append(ring, iris);
      const fLine = el('span', 'usa-lens-aperture-f');
      const row = el('div', 'usa-dark-row');
      const open = el('button', 'usa-dark-btn usa-lens-aperture-open', 'Open up') as HTMLButtonElement;
      const close = el('button', 'usa-dark-btn usa-lens-aperture-close', 'Stop down') as HTMLButtonElement;
      for (const b of [open, close]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(open, close);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(barrel, fLine, row, read, status);
      this.append(root);

      const turnTo = fieldFollow(this, (x) => ring.style.setProperty('--a', `${Math.round(-x * STEP * 10) / 10}deg`), i);
      // the iris: its diameter goes as 1 / f, against the widest stop
      const irisTo = fieldFollow(this, (x) => iris.style.setProperty('--i', String(Math.round(x * 1000) / 1000)), F_STOPS[0] / F_STOPS[i]);
      const secs = () => sameExposure(time, from, i);
      const draw = () => {
        const s = secs();
        ring.setAttribute('aria-label', label);
        ring.setAttribute('aria-valuemin', String(F_STOPS[0]));
        ring.setAttribute('aria-valuemax', String(F_STOPS[F_STOPS.length - 1]));
        ring.setAttribute('aria-valuenow', String(F_STOPS[i]));
        ring.setAttribute('aria-valuetext', `${fText(i)}, ${secText(s)} for the same print`);
        fLine.textContent = fText(i);
        open.disabled = disabled || i === 0;
        close.disabled = disabled || i === F_STOPS.length - 1;
        read.textContent = i === from ? `${fText(i)} · ${secText(s)}` : `${fText(i)} · ${secText(s)} (${secText(time)} at ${fText(from)})`;
      };
      const set = (k: number, why: boolean) => {
        if (disabled && why) return;
        const n = Math.max(0, Math.min(F_STOPS.length - 1, Math.round(k)));
        if (n === i) return;
        i = n;
        turnTo.to(i);
        irisTo.to(F_STOPS[0] / F_STOPS[i]);
        draw();
        if (why) tick(this, 8);
        status.textContent = `${fText(i)}, ${secText(secs())}`;
        this.emit('change', { f: F_STOPS[i], stops: i - from, seconds: secs() });
      };
      this._api = { i: () => i, set, s: secs };
      draw();

      fieldPress(this, '.usa-dark-btn');
      this.listen(open, 'click', () => {
        set(i - 1, true);
        if (open.disabled) close.focus();
      });
      this.listen(close, 'click', () => {
        set(i + 1, true);
        if (close.disabled) open.focus();
      });
      this.listen(ring, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : null;
        let n: number | null = d === null ? null : i + d;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = F_STOPS.length - 1;
        if (n === null) return;
        e.preventDefault();
        set(n, true);
      });
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
