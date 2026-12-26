'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineEnlargerTimer(tag = 'usa-enlarger-timer') {
    const ctor = base.defineElement(tag, (Base) => class EnlargerTimer extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0.5, this.num('value', 12));
        }
        set value(n) {
            this.setAttribute('value', String(n));
        }
        get thirds() {
            return this._api?.t() ?? 0;
        }
        set thirds(n) {
            this._api?.set(n);
        }
        get running() {
            return this._api?.run() ?? false;
        }
        get left() {
            return this._api?.left() ?? 0;
        }
        get count() {
            return this._api?.n() ?? 0;
        }
        expose() {
            return this._api?.go() ?? false;
        }
        stop() {
            this._api?.stop();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Enlarger timer');
            const base = fieldKit18.fclamp(this.num('value', 12), 0.5, 99.9);
            const [lo, hi] = darkKit18$1.thirdsRange(base);
            let thirds = 0, count = 0, left = 0, timer = 0, last = 0;
            const root = fieldKit18.el('div', 'usa-dark usa-enlarger-timer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = fieldKit18.el('div', 'usa-enlarger-timer-body');
            const display = fieldKit18.el('div', 'usa-enlarger-timer-display');
            display.setAttribute('role', 'spinbutton');
            display.tabIndex = disabled ? -1 : 0;
            if (disabled)
                display.setAttribute('aria-disabled', 'true');
            const stopLine = fieldKit18.el('span', 'usa-enlarger-timer-stop');
            const row = fieldKit18.el('div', 'usa-dark-row');
            const lamp = fieldKit18.el('span', 'usa-enlarger-timer-lamp');
            lamp.setAttribute('aria-hidden', 'true');
            const go = fieldKit18.el('button', 'usa-dark-btn usa-enlarger-timer-expose', 'Expose');
            go.type = 'button';
            go.disabled = disabled;
            row.append(lamp, go);
            body.append(display, stopLine, row);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(body, read, status);
            this.append(root);
            const secs = () => darkKit18$1.stopTime(base, thirds);
            const draw = () => {
                const s = secs();
                const shown = timer ? left : s;
                display.textContent = shown.toFixed(1);
                display.setAttribute('aria-label', label);
                display.setAttribute('aria-valuemin', String(darkKit18$1.stopTime(base, lo)));
                display.setAttribute('aria-valuemax', String(darkKit18$1.stopTime(base, hi)));
                display.setAttribute('aria-valuenow', String(s));
                display.setAttribute('aria-valuetext', `${darkKit18$1.secText(s)}, ${darkKit18$1.stopText(thirds)}`);
                stopLine.textContent = darkKit18$1.stopText(thirds).toUpperCase();
                go.textContent = timer ? 'Stop' : 'Expose';
                go.setAttribute('aria-label', timer ? `Stop the exposure, ${darkKit18$1.secText(left)} left` : `Expose for ${darkKit18$1.secText(s)}`);
                read.textContent = timer ? `Exposing · ${darkKit18$1.secText(left)} left` : count ? `${count} exposed · last ${darkKit18$1.secText(s)}` : `Set ${darkKit18$1.secText(s)}`;
                root.toggleAttribute('data-running', !!timer);
            };
            const set = (n) => {
                if (disabled || timer)
                    return;
                const t = Math.round(fieldKit18.fclamp(n, lo, hi));
                if (t === thirds)
                    return;
                thirds = t;
                draw();
                this.emit('change', { value: secs(), thirds });
            };
            const clear = () => {
                if (timer)
                    clearTimeout(timer);
                timer = 0;
            };
            const step = () => {
                const now = Date.now();
                left = Math.max(0, Math.round((left - (now - last) / 1000) * 10) / 10);
                last = now;
                if (left <= 0) {
                    clear();
                    left = 0;
                    count++;
                    draw();
                    microKit16.tick(this, [10, 30, 10]);
                    status.textContent = `${label}: exposure done, ${darkKit18$1.secText(secs())}`;
                    this.emit('done', { seconds: secs(), count });
                    return;
                }
                draw();
                timer = window.setTimeout(step, 100);
            };
            const start = () => {
                if (disabled || timer)
                    return false;
                left = secs();
                last = Date.now();
                timer = window.setTimeout(step, 100);
                draw();
                microKit16.tick(this, 8);
                status.textContent = `${label}: exposing ${darkKit18$1.secText(left)}`;
                this.emit('start', { seconds: left });
                return true;
            };
            const stop = () => {
                if (!timer)
                    return;
                clear();
                const was = left;
                left = 0;
                draw();
                status.textContent = `${label}: stopped with ${darkKit18$1.secText(was)} left`;
                this.emit('cancel', { left: was });
            };
            this._api = { v: secs, t: () => thirds, set, run: () => !!timer, left: () => left, n: () => count, go: start, stop };
            draw();
            fieldKit18.fieldPress(this, '.usa-dark-btn');
            fieldKit18.fieldGlow(this, display, () => !disabled);
            this.listen(display, 'keydown', (e) => {
                if (disabled || timer)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 3 : e.key === 'PageDown' ? -3 : null;
                if (e.key === 'Home') {
                    e.preventDefault();
                    return set(0);
                }
                if (d === null)
                    return;
                e.preventDefault();
                set(thirds + d);
            });
            this.listen(go, 'click', () => (timer ? stop() : start()));
            this.onCleanup(() => {
                clear();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineEnlargerTimer = defineEnlargerTimer;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/enlarger-timer.cjs.map