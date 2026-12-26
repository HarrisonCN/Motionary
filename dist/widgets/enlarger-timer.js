import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { a as thirdsRange, s as stopTime, b as secText, c as stopText } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, l as liveNote, a as fieldPress, k as fieldGlow } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineEnlargerTimer(tag = 'usa-enlarger-timer') {
    const ctor = defineElement(tag, (Base) => class EnlargerTimer extends Base {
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
            const base = fclamp(this.num('value', 12), 0.5, 99.9);
            const [lo, hi] = thirdsRange(base);
            let thirds = 0, count = 0, left = 0, timer = 0, last = 0;
            const root = el('div', 'usa-dark usa-enlarger-timer');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = el('div', 'usa-enlarger-timer-body');
            const display = el('div', 'usa-enlarger-timer-display');
            display.setAttribute('role', 'spinbutton');
            display.tabIndex = disabled ? -1 : 0;
            if (disabled)
                display.setAttribute('aria-disabled', 'true');
            const stopLine = el('span', 'usa-enlarger-timer-stop');
            const row = el('div', 'usa-dark-row');
            const lamp = el('span', 'usa-enlarger-timer-lamp');
            lamp.setAttribute('aria-hidden', 'true');
            const go = el('button', 'usa-dark-btn usa-enlarger-timer-expose', 'Expose');
            go.type = 'button';
            go.disabled = disabled;
            row.append(lamp, go);
            body.append(display, stopLine, row);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(body, read, status);
            this.append(root);
            const secs = () => stopTime(base, thirds);
            const draw = () => {
                const s = secs();
                const shown = timer ? left : s;
                display.textContent = shown.toFixed(1);
                display.setAttribute('aria-label', label);
                display.setAttribute('aria-valuemin', String(stopTime(base, lo)));
                display.setAttribute('aria-valuemax', String(stopTime(base, hi)));
                display.setAttribute('aria-valuenow', String(s));
                display.setAttribute('aria-valuetext', `${secText(s)}, ${stopText(thirds)}`);
                stopLine.textContent = stopText(thirds).toUpperCase();
                go.textContent = timer ? 'Stop' : 'Expose';
                go.setAttribute('aria-label', timer ? `Stop the exposure, ${secText(left)} left` : `Expose for ${secText(s)}`);
                read.textContent = timer ? `Exposing · ${secText(left)} left` : count ? `${count} exposed · last ${secText(s)}` : `Set ${secText(s)}`;
                root.toggleAttribute('data-running', !!timer);
            };
            const set = (n) => {
                if (disabled || timer)
                    return;
                const t = Math.round(fclamp(n, lo, hi));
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
                    tick(this, [10, 30, 10]);
                    status.textContent = `${label}: exposure done, ${secText(secs())}`;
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
                tick(this, 8);
                status.textContent = `${label}: exposing ${secText(left)}`;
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
                status.textContent = `${label}: stopped with ${secText(was)} left`;
                this.emit('cancel', { left: was });
            };
            this._api = { v: secs, t: () => thirds, set, run: () => !!timer, left: () => left, n: () => count, go: start, stop };
            draw();
            fieldPress(this, '.usa-dark-btn');
            fieldGlow(this, display, () => !disabled);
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineEnlargerTimer };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/enlarger-timer.js.map