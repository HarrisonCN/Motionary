import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { PAD_KEYS, padKey, parsePads } from './machine-kit-32';
import { machineDrum } from './machine-audio-32';
import css from './machine-kit-32.css?raw';

/**
 * A grid of rubber drum pads. Hit a pad with a finger or the mouse (it sounds on the press, not the release, so it keeps
 * time), or play from the computer keyboard while the pads have focus: 1 2 3 4 / Q W E R / A S D F / Z X C V, row by
 * row. With `sound` each pad plays a drum made on the spot (kick, snare, hats, toms, clap and so on); without it the
 * pads only light. Each pad is a `button` named after its drum, with its key shown and given as `aria-keyshortcuts`.
 * A hit flashes the pad; under reduced motion it lights without the squash.
 *
 * Attributes: `pads` (`kick|snare|hat|open hat|…`, up to 16 names), `cols` (4), `label` (Drum pad), `sound`,
 * `disabled`, `haptics`. Colours `--usa-drum-body`, `--usa-drum-pad`, `--usa-drum-hit`.
 * Events: `usa:hit` ({ pad, index, key }) with `key` the computer key when played from the keyboard, `''` otherwise.
 * Properties: `pads` (names), `hits` (count since mount). Methods: `hit(index or name)`.
 */
export interface UsaDrumPadElement extends UsaElement {
  readonly pads: string[];
  readonly hits: number;
  hit(pad: number | string): void;
}

export function defineDrumPad(tag = 'usa-drum-pad'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DrumPad extends Base {
    static get observedAttributes(): string[] {
      return ['pads', 'cols', 'label', 'sound', 'disabled', 'haptics'];
    }
    private _api: { pads: string[]; hits: () => number; hit: (i: number, key?: string) => void } | null = null;
    get pads(): string[] {
      return (this._api?.pads ?? parsePads(this.getAttribute('pads'))).slice();
    }
    get hits(): number {
      return this._api?.hits() ?? 0;
    }
    hit(pad: number | string): void {
      const api = this._api;
      if (!api) return;
      const i = typeof pad === 'number' ? pad : api.pads.indexOf(String(pad));
      if (i >= 0 && i < api.pads.length) api.hit(i);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const sound = this.flag('sound');
      const pads = parsePads(this.getAttribute('pads'));
      const cols = Math.min(8, Math.max(1, Math.round(this.num('cols', 4))));
      let hits = 0;
      const timers = new Map<number, number>();

      const root = make('div', 'usa-machine usa-drum');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Drum pad'));
      root.style.setProperty('--cols', String(cols));
      if (disabled) root.toggleAttribute('data-disabled', true);
      // keys follow the 4-wide layout; a wider or narrower grid still numbers its pads in reading order
      const btns = pads.map((name, i) => {
        const b = make('button', 'usa-drum-pad') as HTMLButtonElement;
        b.type = 'button';
        b.dataset.i = String(i);
        const label = make('span', 'usa-drum-name', name);
        const key = make('kbd', 'usa-drum-key', PAD_KEYS[i]?.toUpperCase() ?? '');
        key.setAttribute('aria-hidden', 'true');
        b.append(label, key);
        b.setAttribute('aria-label', name);
        if (PAD_KEYS[i]) b.setAttribute('aria-keyshortcuts', PAD_KEYS[i].toUpperCase());
        b.style.setProperty('--hue', String((i * 47) % 360));
        if (disabled) b.disabled = true;
        root.append(b);
        return b;
      });
      this.append(root);

      const hit = (i: number, key?: string) => {
        if (disabled || i < 0 || i >= pads.length) return;
        hits += 1;
        const b = btns[i];
        b.removeAttribute('data-hit');
        void b.offsetWidth;
        b.toggleAttribute('data-hit', true);
        clearTimeout(timers.get(i));
        timers.set(i, window.setTimeout(() => b.removeAttribute('data-hit'), 140));
        if (sound) machineDrum(pads[i]);
        tick(this, 6);
        this.emit('hit', { pad: pads[i], index: i, key: key ?? '' });
      };
      this._api = { pads, hits: () => hits, hit };

      this.listen(root, 'pointerdown', (e: PointerEvent) => {
        if (e.button > 0) return;
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.i) hit(Number(b.dataset.i));
      });
      // Enter or Space on a focused pad (a click with no pointer behind it)
      this.listen(root, 'click', (e: MouseEvent) => {
        if (e.detail !== 0) return;
        const b = (e.target as HTMLElement).closest('button');
        if (b?.dataset.i) hit(Number(b.dataset.i));
      });
      this.listen(root, 'keydown', (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
        const i = padKey(e.key);
        if (i < 0 || i >= pads.length) return;
        e.preventDefault();
        hit(i, e.key.toLowerCase());
      });

      this.onCleanup(() => {
        timers.forEach((t) => clearTimeout(t));
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
