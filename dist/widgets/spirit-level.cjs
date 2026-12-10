'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

function defineSpiritLevel(tag = 'usa-spirit-level') {
    const ctor = base.defineElement(tag, (Base) => class SpiritLevel extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'step', 'range', 'tolerance', 'sensor', 'sensor-label', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.get() ?? this.num('value', 3);
        }
        set value(v) {
            this._api?.set(Number(v));
        }
        get level() {
            return this._api?.level() ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const step = Math.max(0.05, this.num('step', 0.5));
            const range = Math.max(0.5, this.num('range', 10));
            const tol = Math.max(0, this.num('tolerance', 0.5));
            const fix = (v) => Math.round(Math.min(45, Math.max(-45, v)) * 100) / 100 + 0;
            let angle = fix(this.num('value', 3));
            const root = moments.make('div', 'usa-bench usa-level');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const bar = moments.make('div', 'usa-level-bar');
            bar.setAttribute('role', 'slider');
            bar.setAttribute('aria-label', this.str('label', 'Spirit level'));
            bar.setAttribute('aria-valuemin', '-45');
            bar.setAttribute('aria-valuemax', '45');
            bar.tabIndex = disabled ? -1 : 0;
            if (disabled)
                bar.setAttribute('aria-disabled', 'true');
            const vial = moments.make('span', 'usa-level-vial');
            vial.append(moments.make('i', 'usa-level-line'), moments.make('i', 'usa-level-line usa-level-line-r'), moments.make('span', 'usa-level-bubble'));
            bar.append(moments.make('span', 'usa-level-grip'), vial, moments.make('span', 'usa-level-grip usa-level-grip-r'));
            const read = moments.make('div', 'usa-level-read');
            read.setAttribute('aria-hidden', 'true');
            const deg = moments.make('span', 'usa-level-deg usa-bench-mono');
            const word = moments.make('span', 'usa-level-word');
            read.append(deg, word);
            root.append(bar, read);
            const wantSensor = this.flag('sensor') && typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
            const sensorBtn = wantSensor ? moments.make('button', 'usa-bench-pill', this.str('sensor-label', 'Use motion sensor')) : null;
            if (sensorBtn) {
                sensorBtn.type = 'button';
                sensorBtn.setAttribute('aria-pressed', 'false');
                if (disabled)
                    sensorBtn.disabled = true;
                read.removeAttribute('aria-hidden');
                read.append(sensorBtn);
            }
            this.append(root);
            let wasLevel = benchKit31$1.isLevel(angle, tol);
            let sensorOn = false;
            const draw = () => {
                const lvl = benchKit31$1.isLevel(angle, tol);
                root.style.setProperty('--tilt', `${angle}deg`);
                root.style.setProperty('--b', String(benchKit31$1.bubbleAt(angle, range)));
                root.toggleAttribute('data-level', lvl);
                deg.textContent = `${angle > 0 ? '+' : ''}${angle.toFixed(1)}°`;
                word.textContent = lvl ? 'Level' : angle > 0 ? 'Right end low' : 'Left end low';
                bar.setAttribute('aria-valuenow', String(angle));
                bar.setAttribute('aria-valuetext', lvl ? `Level (${angle.toFixed(1)} degrees)` : `${Math.abs(angle).toFixed(1)} degrees, ${angle > 0 ? 'right' : 'left'} end low`);
            };
            draw();
            const set = (v) => {
                const next = fix(Number.isFinite(v) ? v : angle);
                if (next === angle)
                    return;
                angle = next;
                draw();
                const lvl = benchKit31$1.isLevel(angle, tol);
                this.emit('input', { angle, level: lvl });
                if (lvl && !wasLevel) {
                    microKit16.tick(this, [6, 24, 6]);
                    this.emit('level', { angle });
                }
                wasLevel = lvl;
            };
            this._api = { get: () => angle, set, level: () => benchKit31$1.isLevel(angle, tol) };
            // drag an end of the bar: the tilt follows the line from the bar's centre to the pointer
            let drag = null;
            this.listen(bar, 'pointerdown', (e) => {
                if (disabled || e.button !== 0 || sensorOn)
                    return;
                const r = bar.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                drag = { cx, cy: r.top + r.height / 2, side: e.clientX < cx ? -1 : 1 };
                bar.setPointerCapture?.(e.pointerId);
                root.toggleAttribute('data-drag', true);
                e.preventDefault();
            });
            this.listen(bar, 'pointermove', (e) => {
                if (!drag)
                    return;
                const dx = (e.clientX - drag.cx) * drag.side;
                const dy = (e.clientY - drag.cy) * drag.side;
                if (Math.abs(dx) < 4)
                    return;
                set((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI);
            });
            const letGo = () => {
                drag = null;
                root.removeAttribute('data-drag');
            };
            this.listen(bar, 'pointerup', letGo);
            this.listen(bar, 'pointercancel', letGo);
            this.listen(bar, 'keydown', (e) => {
                if (disabled || sensorOn)
                    return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
                    set(angle + step);
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
                    set(angle - step);
                else if (e.key === 'PageUp')
                    set(angle + 5);
                else if (e.key === 'PageDown')
                    set(angle - 5);
                else if (e.key === 'Home')
                    set(0);
                else
                    return;
                e.preventDefault();
            });
            // the motion sensor, only when asked for
            const onTilt = (e) => {
                if (e.beta === null && e.gamma === null)
                    return;
                const turn = (screen.orientation?.angle ?? window.orientation ?? 0);
                set(benchKit31$1.deviceTilt(e.beta ?? 0, e.gamma ?? 0, turn));
            };
            const sensor = (on) => {
                if (on === sensorOn)
                    return;
                sensorOn = on;
                if (on)
                    window.addEventListener('deviceorientation', onTilt);
                else
                    window.removeEventListener('deviceorientation', onTilt);
                sensorBtn?.setAttribute('aria-pressed', String(on));
                root.toggleAttribute('data-sensor', on);
                this.emit('sensor', { on });
            };
            if (sensorBtn) {
                this.listen(sensorBtn, 'click', () => {
                    if (sensorOn)
                        return sensor(false);
                    const ask = window.DeviceOrientationEvent.requestPermission;
                    if (typeof ask !== 'function')
                        return sensor(true);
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
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSpiritLevel = defineSpiritLevel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/spirit-level.cjs.map