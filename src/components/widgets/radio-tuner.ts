import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { nextStation, parseStations, tunerSignal, tunerSnap } from './gadget-kit-26';
import css from './gadget-kit-26.css?raw';

/**
 * An old radio's tuning dial. Drag the needle along the glass (or click anywhere on it) and the hiss thins out as you
 * near a station, the signal bars fill and its name lights up; let go close to one and the needle eases onto it. The
 * dial is a `slider`: arrow keys tune in small steps (Shift for whole units), Page Up and Page Down jump to the next or
 * the previous station, Home and End go to the ends. The value text says the frequency and the station. Under reduced
 * motion the needle jumps and the hiss stands still.
 *
 * Attributes: `stations` (`88.1 Jazz|96.5 News|…`, a frequency then a name), `min` (87.5), `max` (108), `step` (0.1),
 * `value`, `unit` (MHz), `label` (the slider's name; Tuning), `disabled`, `feel`, `haptics`.
 * Size: `--usa-radio-height`; colours `--usa-radio-body`, `--usa-radio-glass`.
 * Events: `usa:input` ({ value }) as it moves, `usa:change` ({ value, station }) when it settles (`station` is the name
 * or null), `usa:tune` ({ value, station }) on landing on a station.
 * Properties: `value` (read and write), `station`. Method: `seek(dir?)`.
 */
export interface UsaRadioTunerElement extends UsaElement {
  value: number;
  readonly station: string | null;
  seek(dir?: number): void;
}

export function defineRadioTuner(tag = 'usa-radio-tuner'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class RadioTuner extends Base {
    static get observedAttributes(): string[] {
      return ['stations', 'min', 'max', 'step', 'value', 'unit', 'label', 'disabled', 'feel', 'haptics'];
    }
    private _api: { set: (v: number) => void; value: () => number; station: () => string | null; seek: (d: number) => void } | null = null;
    get value(): number {
      return this._api?.value() ?? this.num('value', this.num('min', 87.5));
    }
    set value(v: number) {
      this._api?.set(Number(v));
    }
    get station(): string | null {
      return this._api?.station() ?? null;
    }
    seek(dir = 1): void {
      this._api?.seek(dir);
    }
    mount(): void {
      const min = this.num('min', 87.5);
      const max = Math.max(min + 0.1, this.num('max', 108));
      const step = Math.max(0.001, this.num('step', 0.1));
      const unit = this.str('unit', 'MHz');
      const disabled = this.flag('disabled');
      const stations = parseStations(this.getAttribute('stations')).filter((s) => s.freq >= min && s.freq <= max);
      const places = (String(step).split('.')[1] || '').length;
      const fix = (v: number) => Math.round(Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)) * 1e6) / 1e6;
      const fmt = (v: number) => v.toFixed(places);
      const at = (v: number) => ((v - min) / (max - min)) * 100;

      const root = make('div', 'usa-gadget usa-radio');
      const dial = make('div', 'usa-radio-dial');
      dial.setAttribute('role', 'slider');
      dial.tabIndex = disabled ? -1 : 0;
      dial.setAttribute('aria-label', this.str('label', 'Tuning'));
      dial.setAttribute('aria-valuemin', String(min));
      dial.setAttribute('aria-valuemax', String(max));
      if (disabled) {
        dial.setAttribute('aria-disabled', 'true');
        root.toggleAttribute('data-disabled', true);
      }
      // a tick every whole unit, a longer one with its number every second unit
      for (let f = Math.ceil(min); f <= max; f++) {
        const t = make('span', 'usa-radio-tick');
        t.style.left = `${at(f)}%`;
        if (f % 2 === 0) {
          t.toggleAttribute('data-major', true);
          t.append(make('span', '', String(f)));
        }
        t.setAttribute('aria-hidden', 'true');
        dial.append(t);
      }
      stations.forEach((s) => {
        const m = make('span', 'usa-radio-mark');
        m.style.left = `${at(s.freq)}%`;
        m.setAttribute('aria-hidden', 'true');
        dial.append(m);
      });
      const hiss = make('span', 'usa-radio-static');
      const needle = make('span', 'usa-radio-needle');
      [hiss, needle].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      dial.append(hiss, needle);
      const read = make('div', 'usa-radio-read');
      const freq = make('span', 'usa-radio-freq');
      const name = make('span', 'usa-radio-name');
      const bars = make('span', 'usa-radio-bars');
      bars.setAttribute('aria-hidden', 'true');
      const barEls = Array.from({ length: 5 }, () => bars.appendChild(make('i')));
      read.append(freq, name, bars);
      root.append(dial, read);
      this.append(root);

      let value = fix(this.num('value', stations[0]?.freq ?? min));
      let shown = value;
      const lockOf = (v: number) => {
        const s = tunerSignal(v, stations);
        return { ...s, locked: s.strength >= 0.9 ? stations[s.station] : undefined };
      };
      // draws the needle at `v` (which may sit between steps while it moves)
      const show = (v: number) => {
        shown = v;
        const s = lockOf(v);
        needle.style.setProperty('--f', `${Math.round(at(v) * 100) / 100}%`);
        dial.style.setProperty('--noise', String(Math.round((1 - s.strength) * 100) / 100));
        const lit = Math.round(s.strength * 5);
        barEls.forEach((b, i) => b.toggleAttribute('data-on', i < lit));
        freq.textContent = `${fmt(fix(v))} ${unit}`;
        name.textContent = s.station >= 0 && s.strength > 0.3 ? stations[s.station].name : '—';
        root.toggleAttribute('data-locked', !!s.locked);
      };
      const aria = () => {
        const s = lockOf(value).locked;
        dial.setAttribute('aria-valuenow', String(value));
        dial.setAttribute('aria-valuetext', `${fmt(value)} ${unit}${s ? `, ${s.name}` : ''}`);
      };
      const move = hostSprings(this, { v: value }, (x) => show(x.v));
      show(value);
      aria();

      let tuned: string | null = lockOf(value).locked?.name ?? null;
      const commit = (v: number, animate = true) => {
        const to = fix(v);
        const changed = to !== value;
        value = to;
        if (animate && !this.reduced) move.set({ v: to }, { spring: 'smooth' });
        else {
          move.jump({ v: to });
          show(to);
        }
        aria();
        const s = lockOf(to).locked;
        if (changed) this.emit('change', { value: to, station: s?.name ?? null });
        if (s && s.name !== tuned) {
          tick(this, [6, 18, 6]);
          this.emit('tune', { value: to, station: s.name });
        }
        tuned = s?.name ?? null;
      };
      const seek = (dir: number) => {
        if (disabled) return;
        const i = nextStation(value, stations, dir < 0 ? -1 : 1);
        if (i >= 0) commit(stations[i].freq);
      };

      this._api = {
        set: (v: number) => Number.isFinite(v) && commit(v, false),
        value: () => value,
        station: () => lockOf(value).locked?.name ?? null,
        seek,
      };

      // a press puts the needle there; a drag carries it; letting go near a station settles on it
      let drag = false;
      const valueAtX = (x: number) => {
        const r = dial.getBoundingClientRect();
        return min + Math.min(1, Math.max(0, (x - r.left) / (r.width || 1))) * (max - min);
      };
      const follow = (x: number) => {
        const v = valueAtX(x);
        move.jump({ v });
        show(v);
        this.emit('input', { value: fix(v) });
      };
      this.listen(dial, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0) return;
        drag = true;
        dial.setPointerCapture?.(e.pointerId);
        dial.focus({ preventScroll: true });
        follow(e.clientX);
      });
      this.listen(dial, 'pointermove', (e: PointerEvent) => drag && follow(e.clientX));
      this.listen(dial, 'pointerup', () => {
        if (!drag) return;
        drag = false;
        commit(tunerSnap(shown, stations));
      });
      this.listen(dial, 'pointercancel', () => {
        drag = false;
        commit(value, false);
      });
      this.listen(dial, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const big = e.shiftKey ? Math.max(step, 1) : step;
        const map: Record<string, () => void> = {
          ArrowRight: () => commit(value + big),
          ArrowUp: () => commit(value + big),
          ArrowLeft: () => commit(value - big),
          ArrowDown: () => commit(value - big),
          PageUp: () => seek(1),
          PageDown: () => seek(-1),
          Home: () => commit(min),
          End: () => commit(max),
        };
        const fn = map[e.key];
        if (!fn) return;
        e.preventDefault();
        fn();
      });

      this.onCleanup(() => {
        move.stop();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'gadget-kit-26', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
