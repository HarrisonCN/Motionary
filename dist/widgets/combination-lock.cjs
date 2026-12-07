'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

function defineCombinationLock(tag = 'usa-combination-lock') {
    const ctor = base.defineElement(tag, (Base) => class CombinationLock extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['wheels', 'value', 'code', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.get() ?? this.str('value', '');
        }
        set value(v) {
            this._api?.set(String(v ?? ''));
        }
        get open() {
            return this._api?.open() ?? false;
        }
        lock() {
            this._api?.lock();
        }
        mount() {
            const n = Math.min(8, Math.max(3, Math.round(this.num('wheels', 4))));
            const disabled = this.flag('disabled');
            const code = this.getAttribute('code');
            const label = this.str('label', 'Lock');
            const parse = (s) => Array.from({ length: n }, (_, i) => Number((s.replace(/\D/g, '')[i] ?? '0')));
            let digits = parse(this.str('value', ''));
            let open = false;
            const root = moments.make('div', 'usa-bench usa-lock');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const shackle = moments.make('button', 'usa-lock-shackle');
            shackle.type = 'button';
            shackle.setAttribute('aria-label', `${label}: locked`);
            shackle.disabled = true;
            const body = moments.make('div', 'usa-lock-body');
            const wheels = digits.map((_, i) => {
                const w = moments.make('div', 'usa-lock-wheel');
                w.setAttribute('role', 'spinbutton');
                w.setAttribute('aria-valuemin', '0');
                w.setAttribute('aria-valuemax', '9');
                w.setAttribute('aria-label', `Wheel ${i + 1}`);
                w.tabIndex = i === 0 && !disabled ? 0 : -1;
                if (disabled)
                    w.setAttribute('aria-disabled', 'true');
                const strip = moments.make('span', 'usa-lock-strip usa-bench-mono');
                strip.setAttribute('aria-hidden', 'true');
                // three runs of 0–9 so the cells above and below the window always have a number
                for (let k = 0; k < 30; k++)
                    strip.append(moments.make('i', '', String(k % 10)));
                w.append(strip);
                return body.appendChild(w);
            });
            const status = moments.make('span', 'usa-bench-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(shackle, body, status);
            this.append(root);
            const draw = (i, rest = 0) => {
                const w = wheels[i];
                w.setAttribute('aria-valuenow', String(digits[i]));
                w.style.setProperty('--d', String(digits[i]));
                w.style.setProperty('--rest', `${rest}px`);
                w.toggleAttribute('data-drag', rest !== 0);
            };
            digits.forEach((_, i) => draw(i));
            const setOpen = (next, quiet = false) => {
                if (next === open)
                    return;
                open = next;
                root.toggleAttribute('data-open', open);
                shackle.disabled = !open || disabled;
                shackle.setAttribute('aria-label', `${label}: ${open ? 'open, press to lock' : 'locked'}`);
                if (quiet)
                    return;
                status.textContent = open ? 'Unlocked' : 'Locked';
                microKit16.tick(this, open ? [10, 40, 18] : 8);
                this.emit(open ? 'unlock' : 'lock', { value: digits.join('') });
            };
            const check = (quiet = false) => setOpen(benchKit31$1.lockMatch(digits, code), quiet);
            check(true);
            const turn = (i, steps) => {
                if (disabled || !steps)
                    return;
                digits[i] = benchKit31$1.wheelStep(digits[i], steps);
                draw(i);
                microKit16.tick(this, 4);
                this.emit('change', { value: digits.join('') });
                check();
            };
            const lock = () => {
                if (!open)
                    return;
                // turning the first wheel one click is how a real lock is closed: the code no longer shows
                if (benchKit31$1.lockMatch(digits, code)) {
                    digits[0] = benchKit31$1.wheelStep(digits[0], 1);
                    draw(0);
                    this.emit('change', { value: digits.join('') });
                }
                setOpen(false);
            };
            this._api = {
                set: (v) => {
                    digits = parse(v);
                    digits.forEach((_, i) => draw(i));
                    check();
                },
                get: () => digits.join(''),
                open: () => open,
                lock,
            };
            const focusWheel = (i) => {
                const k = Math.max(0, Math.min(n - 1, i));
                wheels.forEach((w, j) => (w.tabIndex = j === k ? 0 : -1));
                wheels[k].focus();
            };
            this.listen(body, 'keydown', (e) => {
                const i = wheels.indexOf(e.target);
                if (i < 0 || disabled)
                    return;
                if (e.key === 'ArrowUp')
                    turn(i, 1);
                else if (e.key === 'ArrowDown')
                    turn(i, -1);
                else if (e.key === 'PageUp')
                    turn(i, 5);
                else if (e.key === 'PageDown')
                    turn(i, -5);
                else if (/^[0-9]$/.test(e.key)) {
                    turn(i, (Number(e.key) - digits[i] + 10) % 10);
                    if (i < n - 1)
                        focusWheel(i + 1);
                }
                else if (e.key === 'ArrowRight')
                    focusWheel(i + 1);
                else if (e.key === 'ArrowLeft')
                    focusWheel(i - 1);
                else if (e.key === 'Home')
                    focusWheel(0);
                else if (e.key === 'End')
                    focusWheel(n - 1);
                else
                    return;
                e.preventDefault();
            });
            let drag = null;
            this.listen(body, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                const w = e.target.closest?.('.usa-lock-wheel');
                const i = w ? wheels.indexOf(w) : -1;
                if (i < 0)
                    return;
                drag = { i, y: e.clientY, cell: (w.getBoundingClientRect().height || 84) / 3, done: 0 };
                w.setPointerCapture?.(e.pointerId);
                focusWheel(i);
                e.preventDefault();
            });
            this.listen(body, 'pointermove', (e) => {
                if (!drag)
                    return;
                const { steps, rest } = benchKit31$1.wheelDrag(e.clientY - drag.y, drag.cell);
                if (steps !== drag.done) {
                    turn(drag.i, steps - drag.done);
                    drag.done = steps;
                }
                draw(drag.i, this.reduced ? 0 : -rest);
            });
            const letGo = () => {
                if (!drag)
                    return;
                draw(drag.i);
                drag = null;
            };
            this.listen(body, 'pointerup', letGo);
            this.listen(body, 'pointercancel', letGo);
            this.listen(body, 'wheel', (e) => {
                const w = e.target.closest?.('.usa-lock-wheel');
                const i = w ? wheels.indexOf(w) : -1;
                if (i < 0 || disabled || !e.deltaY)
                    return;
                turn(i, e.deltaY < 0 ? 1 : -1);
                e.preventDefault();
            }, { passive: false });
            this.listen(shackle, 'click', lock);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCombinationLock = defineCombinationLock;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/combination-lock.cjs.map