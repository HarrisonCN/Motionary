import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { F as thermoMode, C as tempIn, G as thermoValue, D as thermoAngle, E as thermoDrift } from '../chunks/machine-kit-32-DSiMb1KF.js';
import { c as css } from '../chunks/machine-kit-32-iuzmq5xk.js';

function defineThermostat(tag = 'usa-thermostat') {
    const ctor = defineElement(tag, (Base) => class Thermostat extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'room', 'min', 'max', 'step', 'rate', 'unit', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.value() ?? this.num('value', 21);
        }
        set value(v) {
            if (this._api)
                this._api.set(Number(v), false);
            else
                this.setAttribute('value', String(v));
        }
        get room() {
            return this._api?.room() ?? this.num('room', 18);
        }
        get mode() {
            return this._api?.mode() ?? 'idle';
        }
        get unit() {
            return this._api?.unit() ?? (this.str('unit', 'C').toUpperCase() === 'F' ? 'F' : 'C');
        }
        setUnit(unit) {
            this._api?.setUnit(unit);
        }
        mount() {
            const disabled = this.flag('disabled');
            const min = this.num('min', 10);
            const max = Math.max(min + 1, this.num('max', 30));
            const step = this.num('step', 0.5) > 0 ? this.num('step', 0.5) : 0.5;
            const rate = Math.max(0, this.num('rate', 3));
            const snap = (v) => Math.round(Math.min(max, Math.max(min, Math.round(v / step) * step)) * 100) / 100;
            let target = snap(this.num('value', 21));
            let room = this.num('room', 18);
            let unit = this.str('unit', 'C').toUpperCase() === 'F' ? 'F' : 'C';
            let mode = thermoMode(room, target);
            let drift = 0;
            let last = performance.now();
            const root = make('div', 'usa-machine usa-thermo');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = make('div', 'usa-thermo-dial');
            dial.setAttribute('role', 'slider');
            dial.setAttribute('aria-label', this.str('label', 'Thermostat'));
            dial.setAttribute('aria-valuemin', String(min));
            dial.setAttribute('aria-valuemax', String(max));
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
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
            const unitBtn = make('button', 'usa-machine-pill');
            unitBtn.type = 'button';
            unitBtn.setAttribute('aria-label', 'Show Fahrenheit');
            if (disabled)
                unitBtn.disabled = true;
            foot.append(roomEl, unitBtn, status);
            root.append(dial, foot);
            this.append(root);
            const deg = (c) => `${tempIn(c, unit)}°${unit}`;
            const words = { heat: 'heating', cool: 'cooling', idle: 'holding' };
            let spokenMode = '';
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
                    if (spokenMode)
                        status.textContent = `Room ${deg(room)}, ${words[mode]}`;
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
                    if (next === room)
                        return;
                    room = next;
                    updateMode();
                    draw();
                }, 1000);
            };
            draw();
            run();
            const set = (v, settle) => {
                const n = snap(v);
                if (n === target) {
                    if (settle)
                        this.emit('change', { value: target });
                    return;
                }
                target = n;
                updateMode();
                draw();
                tick(this, 4);
                this.emit('input', { value: target });
                if (settle)
                    this.emit('change', { value: target });
            };
            const setUnit = (u) => {
                unit = u === 'F' ? 'F' : 'C';
                draw();
            };
            this._api = { value: () => target, set, room: () => room, mode: () => mode, unit: () => unit, setUnit };
            let dragging = false;
            const fromPointer = (e) => {
                const r = dial.getBoundingClientRect();
                return thermoValue(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), min, max, step);
            };
            this.listen(dial, 'pointerdown', (e) => {
                if (disabled || e.button > 0)
                    return;
                dragging = true;
                dial.setPointerCapture?.(e.pointerId);
                dial.focus({ preventScroll: true });
                set(fromPointer(e), false);
                e.preventDefault();
            });
            this.listen(dial, 'pointermove', (e) => {
                if (dragging)
                    set(fromPointer(e), false);
            });
            const end = () => {
                if (!dragging)
                    return;
                dragging = false;
                this.emit('change', { value: target });
            };
            this.listen(dial, 'pointerup', end);
            this.listen(dial, 'pointercancel', end);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const by = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: 1, PageDown: -1 };
                let v = null;
                if (e.key in by)
                    v = target + by[e.key];
                else if (e.key === 'Home')
                    v = min;
                else if (e.key === 'End')
                    v = max;
                if (v === null)
                    return;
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

export { defineThermostat };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/thermostat.js.map