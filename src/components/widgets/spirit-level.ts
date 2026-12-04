import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { bubbleAt, deviceTilt, isLevel } from './bench-kit-31';
import css from './bench-kit-31.css?raw';

type OrientationCtor = { requestPermission?: () => Promise<'granted' | 'denied'> };

/**
 * A spirit level. Tilt it by dragging either end up or down (or with the arrow keys) and the bubble runs to the high
 * end of the vial, lagging a little as liquid does; when it sits between the two lines the vial lights up and the
 * reading says Level. With `sensor` it can follow the tilt of a phone or tablet instead: a button asks for the motion
 * sensor where the browser needs permission, and the reading falls back to dragging when there is none. The level is a
 * `slider` of its tilt in degrees (−45…45): arrows move it by `step`, Page Up and Page Down by 5, Home levels it.
 * Under reduced motion the bubble moves without the lag.
 *
 * Attributes: `value` (tilt, degrees; 3), `step` (0.5), `range` (degrees that send the bubble to the end; 10),
 * `tolerance` (degrees that still count as level; 0.5), `sensor`, `sensor-label` (Use motion sensor), `label`
 * (Spirit level), `disabled`, `haptics`. Size: `--usa-level-width`; colours `--usa-level-body`, `--usa-level-liquid`.
 * Events: `usa:input` ({ angle, level }), `usa:level` ({ angle }) when it comes level, `usa:sensor` ({ on }).
 * Properties: `value` (read and write), `level`.
 */
export interface UsaSpiritLevelElement extends UsaElement {
  value: number;
  readonly level: boolean;
}

export function defineSpiritLevel(tag = 'usa-spirit-level'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SpiritLevel extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'step', 'range', 'tolerance', 'sensor', 'sensor-label', 'label', 'disabled', 'haptics'];
    }
    private _api: { get: () => number; set: (v: number) => void; level: () => boolean } | null = null;
    get value(): number {
      return this._api?.get() ?? this.num('value', 3);
    }
    set value(v: number) {
      this._api?.set(Number(v));
    }
    get level(): boolean {
      return this._api?.level() ?? false;
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const step = Math.max(0.05, this.num('step', 0.5));
      const range = Math.max(0.5, this.num('range', 10));
      const tol = Math.max(0, this.num('tolerance', 0.5));
      const fix = (v: number) => Math.round(Math.min(45, Math.max(-45, v)) * 100) / 100 + 0;
      let angle = fix(this.num('value', 3));

      const root = make('div', 'usa-bench usa-level');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const bar = make('div', 'usa-level-bar');
      bar.setAttribute('role', 'slider');
      bar.setAttribute('aria-label', this.str('label', 'Spirit level'));
      bar.setAttribute('aria-valuemin', '-45');
      bar.setAttribute('aria-valuemax', '45');
      bar.tabIndex = disabled ? -1 : 0;
      if (disabled) bar.setAttribute('aria-disabled', 'true');
      const vial = make('span', 'usa-level-vial');
      vial.append(make('i', 'usa-level-line'), make('i', 'usa-level-line usa-level-line-r'), make('span', 'usa-level-bubble'));
      bar.append(make('span', 'usa-level-grip'), vial, make('span', 'usa-level-grip usa-level-grip-r'));
      const read = make('div', 'usa-level-read');
      read.setAttribute('aria-hidden', 'true');
      const deg = make('span', 'usa-level-deg usa-bench-mono');
      const word = make('span', 'usa-level-word');
      read.append(deg, word);
      root.append(bar, read);
      const wantSensor = this.flag('sensor') && typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
      const sensorBtn = wantSensor ? (make('button', 'usa-bench-pill', this.str('sensor-label', 'Use motion sensor')) as HTMLButtonElement) : null;
      if (sensorBtn) {
        sensorBtn.type = 'button';
        sensorBtn.setAttribute('aria-pressed', 'false');
        if (disabled) sensorBtn.disabled = true;
        read.removeAttribute('aria-hidden');
        read.append(sensorBtn);
      }
      this.append(root);

      let wasLevel = isLevel(angle, tol);
      let sensorOn = false;
      const draw = () => {
        const lvl = isLevel(angle, tol);
        root.style.setProperty('--tilt', `${angle}deg`);
        root.style.setProperty('--b', String(bubbleAt(angle, range)));
        root.toggleAttribute('data-level', lvl);
        deg.textContent = `${angle > 0 ? '+' : ''}${angle.toFixed(1)}°`;
        word.textContent = lvl ? 'Level' : angle > 0 ? 'Right end low' : 'Left end low';
        bar.setAttribute('aria-valuenow', String(angle));
        bar.setAttribute('aria-valuetext', lvl ? `Level (${angle.toFixed(1)} degrees)` : `${Math.abs(angle).toFixed(1)} degrees, ${angle > 0 ? 'right' : 'left'} end low`);
      };
      draw();
      const set = (v: number) => {
        const next = fix(Number.isFinite(v) ? v : angle);
        if (next === angle) return;
        angle = next;
        draw();
        const lvl = isLevel(angle, tol);
        this.emit('input', { angle, level: lvl });
        if (lvl && !wasLevel) {
          tick(this, [6, 24, 6]);
          this.emit('level', { angle });
        }
        wasLevel = lvl;
      };
      this._api = { get: () => angle, set, level: () => isLevel(angle, tol) };

      // drag an end of the bar: the tilt follows the line from the bar's centre to the pointer
      let drag: { cx: number; cy: number; side: number } | null = null;
      this.listen(bar, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button !== 0 || sensorOn) return;
        const r = bar.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        drag = { cx, cy: r.top + r.height / 2, side: e.clientX < cx ? -1 : 1 };
        bar.setPointerCapture?.(e.pointerId);
        root.toggleAttribute('data-drag', true);
        e.preventDefault();
      });
      this.listen(bar, 'pointermove', (e: PointerEvent) => {
        if (!drag) return;
        const dx = (e.clientX - drag.cx) * drag.side;
        const dy = (e.clientY - drag.cy) * drag.side;
        if (Math.abs(dx) < 4) return;
        set((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI);
      });
      const letGo = () => {
        drag = null;
        root.removeAttribute('data-drag');
      };
      this.listen(bar, 'pointerup', letGo);
      this.listen(bar, 'pointercancel', letGo);
      this.listen(bar, 'keydown', (e: KeyboardEvent) => {
        if (disabled || sensorOn) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(angle + step);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(angle - step);
        else if (e.key === 'PageUp') set(angle + 5);
        else if (e.key === 'PageDown') set(angle - 5);
        else if (e.key === 'Home') set(0);
        else return;
        e.preventDefault();
      });

      // the motion sensor, only when asked for
      const onTilt = (e: DeviceOrientationEvent) => {
        if (e.beta === null && e.gamma === null) return;
        const turn = (screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0) as number;
        set(deviceTilt(e.beta ?? 0, e.gamma ?? 0, turn));
      };
      const sensor = (on: boolean) => {
        if (on === sensorOn) return;
        sensorOn = on;
        if (on) window.addEventListener('deviceorientation', onTilt);
        else window.removeEventListener('deviceorientation', onTilt);
        sensorBtn?.setAttribute('aria-pressed', String(on));
        root.toggleAttribute('data-sensor', on);
        this.emit('sensor', { on });
      };
      if (sensorBtn) {
        this.listen(sensorBtn, 'click', () => {
          if (sensorOn) return sensor(false);
          const ask = (window.DeviceOrientationEvent as unknown as OrientationCtor).requestPermission;
          if (typeof ask !== 'function') return sensor(true);
          ask()
            .then((r) => sensor(r === 'granted'))
            .catch(() => sensor(false));
        });
      }

      this.onCleanup(() => {
        window.removeEventListener('deviceorientation', onTilt);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'bench-kit-31', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
