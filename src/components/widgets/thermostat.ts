import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { tempIn, thermoAngle, thermoDrift, thermoMode, thermoValue } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

type Mode = 'heat' | 'cool' | 'idle';

/**
 * A round wall thermostat. Turn the ring to set the target (drag round it, or use the arrow keys: one step per press,
 * Page Up and Page Down a whole degree, Home and End the ends). The room temperature drifts toward the target, and the
 * ring glows warm while heating and cool while cooling, then rests when the room gets there. A button switches between
 * °C and °F. The ring is a `slider` whose value text says the target and what it is doing; the room reading is a live
 * region that speaks when the mode changes. Under reduced motion the glow changes without fading.
 *
 * Attributes: `value` (target in °C, 21), `room` (room temperature at the start in °C, 18), `min` (10), `max` (30),
 * `step` (0.5), `rate` (how fast the room moves, degrees a minute, 3), `unit` (`C` or `F`), `label` (Thermostat),
 * `disabled`, `haptics`. Colours `--usa-thermostat-face`, `--usa-thermostat-heat`, `--usa-thermostat-cool`.
 * Events: `usa:input` ({ value }) while turning, `usa:change` ({ value }) when it settles, `usa:mode` ({ mode, room }).
 * Properties: `value` (target °C, settable), `room` (°C), `mode`, `unit`. Methods: `setUnit(unit)`.
 */
export interface UsaThermostatElement extends UsaElement {
  value: number;
  readonly room: number;
  readonly mode: Mode;
  readonly unit: 'C' | 'F';
  setUnit(unit: 'C' | 'F'): void;
}

export function defineThermostat(tag = 'usa-thermostat'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Thermostat extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'room', 'min', 'max', 'step', 'rate', 'unit', 'label', 'disabled', 'haptics'];
    }
    private _api: { value: () => number; set: (v: number, settle: boolean) => void; room: () => number; mode: () => Mode; unit: () => 'C' | 'F'; setUnit: (u: 'C' | 'F') => void } | null = null;
    get value(): number {
      return this._api?.value() ?? this.num('value', 21);
    }
    set value(v: number) {
      if (this._api) this._api.set(Number(v), false);
      else this.setAttribute('value', String(v));
    }
    get room(): number {
      return this._api?.room() ?? this.num('room', 18);
    }
    get mode(): Mode {
      return this._api?.mode() ?? 'idle';
    }
    get unit(): 'C' | 'F' {
      return this._api?.unit() ?? (this.str('unit', 'C').toUpperCase() === 'F' ? 'F' : 'C');
    }
    setUnit(unit: 'C' | 'F'): void {
      this._api?.setUnit(unit);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const min = this.num('min', 10);
      const max = Math.max(min + 1, this.num('max', 30));
      const step = this.num('step', 0.5) > 0 ? this.num('step', 0.5) : 0.5;
      const rate = Math.max(0, this.num('rate', 3));
      const snap = (v: number) => Math.round(Math.min(max, Math.max(min, Math.round(v / step) * step)) * 100) / 100;
      let target = snap(this.num('value', 21));
      let room = this.num('room', 18);
      let unit: 'C' | 'F' = this.str('unit', 'C').toUpperCase() === 'F' ? 'F' : 'C';
      let mode: Mode = thermoMode(room, target);
      let drift = 0;
      let last = performance.now();

      const root = make('div', 'usa-machine usa-thermo');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const dial = make('div', 'usa-thermo-dial');
      dial.setAttribute('role', 'slider');
      dial.setAttribute('aria-label', this.str('label', 'Thermostat'));
      dial.setAttribute('aria-valuemin', String(min));
      dial.setAttribute('aria-valuemax', String(max));
      dial.tabIndex = disabled ? -1 : 0;
      if (disabled) dial.setAttribute('aria-disabled', 'true');
      const ring = make('span', 'usa-thermo-ring');
      ring.setAttribute('aria-hidden', 'true');
      const knob = make('span', 'usa-thermo-knob');
      knob.setAttribute('aria-hidden', 'true');
      const face = make('span', 'usa-thermo-face');
      face.setAttribute('aria-hidden', 'true');
      const big = make('span', 'usa-thermo-target usa-machine-mono');
      const modeEl = make('span', 'usa-thermo-mode');
      face.append(modeEl, big);
      dial.append(ring, knob, face);
      const foot = make('div', 'usa-thermo-foot');
      const roomEl = make('span', 'usa-thermo-room usa-machine-mono');
      const status = make('output', 'usa-machine-sr');
      status.setAttribute('aria-live', 'polite');
      const unitBtn = make('button', 'usa-machine-pill') as HTMLButtonElement;
      unitBtn.type = 'button';
      unitBtn.setAttribute('aria-label', 'Show Fahrenheit');
      if (disabled) unitBtn.disabled = true;
      foot.append(roomEl, unitBtn, status);
      root.append(dial, foot);
      this.append(root);

      const deg = (c: number) => `${tempIn(c, unit)}°${unit}`;
      const words: Record<Mode, string> = { heat: 'heating', cool: 'cooling', idle: 'holding' };
      let spokenMode: Mode | '' = '';
      const draw = () => {
        const a = thermoAngle(target, min, max);
        dial.style.setProperty('--a', `${a}deg`);
        dial.dataset.mode = mode;
        dial.setAttribute('aria-valuenow', String(target));
        dial.setAttribute('aria-valuetext', `${deg(target)}, room ${deg(room)}, ${words[mode]}`);
        big.textContent = `${tempIn(target, unit)}°`;
        modeEl.textContent = mode === 'heat' ? 'Heating' : mode === 'cool' ? 'Cooling' : 'Holding';
        unitBtn.textContent = unit === 'C' ? '°C → °F' : '°F → °C';
        unitBtn.setAttribute('aria-label', unit === 'C' ? 'Show Fahrenheit' : 'Show Celsius');
        roomEl.textContent = `Room ${deg(room)}`;
        // speak only when what the heating does changes, not on every tenth of a degree
        if (spokenMode !== mode) {
          if (spokenMode) status.textContent = `Room ${deg(room)}, ${words[mode]}`;
          spokenMode = mode;
        }
      };
      const updateMode = () => {
        const m = thermoMode(room, target);
        if (m !== mode) {
          mode = m;
          this.emit('mode', { mode, room: Math.round(room * 10) / 10 });
        }
      };
      const run = () => {
        clearInterval(drift);
        last = performance.now();
        drift = window.setInterval(() => {
          const t = performance.now();
          const next = thermoDrift(room, target, t - last, rate);
          last = t;
          if (next === room) return;
          room = next;
          updateMode();
          draw();
        }, 1000);
      };
      draw();
      run();
      const set = (v: number, settle: boolean) => {
        const n = snap(v);
        if (n === target) {
          if (settle) this.emit('change', { value: target });
          return;
        }
        target = n;
        updateMode();
        draw();
        tick(this, 4);
        this.emit('input', { value: target });
        if (settle) this.emit('change', { value: target });
      };
      const setUnit = (u: 'C' | 'F') => {
        unit = u === 'F' ? 'F' : 'C';
        draw();
      };
      this._api = { value: () => target, set, room: () => room, mode: () => mode, unit: () => unit, setUnit };

      let dragging = false;
      const fromPointer = (e: PointerEvent) => {
        const r = dial.getBoundingClientRect();
        return thermoValue(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), min, max, step);
      };
      this.listen(dial, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button > 0) return;
        dragging = true;
        dial.setPointerCapture?.(e.pointerId);
        dial.focus({ preventScroll: true });
        set(fromPointer(e), false);
        e.preventDefault();
      });
      this.listen(dial, 'pointermove', (e: PointerEvent) => {
        if (dragging) set(fromPointer(e), false);
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        this.emit('change', { value: target });
      };
      this.listen(dial, 'pointerup', end);
      this.listen(dial, 'pointercancel', end);
      this.listen(dial, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const by: Record<string, number> = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: 1, PageDown: -1 };
        let v: number | null = null;
        if (e.key in by) v = target + by[e.key];
        else if (e.key === 'Home') v = min;
        else if (e.key === 'End') v = max;
        if (v === null) return;
        e.preventDefault();
        set(v, true);
      });
      this.listen(unitBtn, 'click', () => setUnit(unit === 'C' ? 'F' : 'C'));

      this.onCleanup(() => {
        clearInterval(drift);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
