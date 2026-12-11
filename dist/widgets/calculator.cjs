'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

const KEYS = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '⌫', '='];
const SAY = { C: 'Clear', '±': 'Change sign', '%': 'Percent', '÷': 'Divide', '×': 'Times', '-': 'Minus', '+': 'Plus', '.': 'Point', '⌫': 'Delete', '=': 'Equals' };
function defineCalculator(tag = 'usa-calculator') {
    const ctor = base.defineElement(tag, (Base) => class Calculator extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'sound', 'disabled', 'haptics'];
        }
        get display() {
            return this._api?.state().display ?? '0';
        }
        get value() {
            const n = Number(this.display);
            return Number.isFinite(n) ? n : NaN;
        }
        press(key) {
            this._api?.press(key);
        }
        clear() {
            this._api?.press('C');
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const start = machineKit32$1.calcFormat(this.num('value', 0));
            let s = { ...machineKit32$1.calcInit(), display: start === 'Error' ? '0' : start };
            let expr = '';
            const root = moments.make('div', 'usa-machine usa-calc');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Calculator'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const screen = moments.make('output', 'usa-calc-screen usa-machine-mono');
            screen.setAttribute('aria-live', 'polite');
            screen.setAttribute('aria-label', 'Display');
            const memo = moments.make('span', 'usa-calc-memo');
            memo.setAttribute('aria-hidden', 'true');
            const keys = moments.make('div', 'usa-calc-keys');
            const btns = new Map();
            for (const k of KEYS) {
                const b = moments.make('button', 'usa-calc-key', k);
                b.type = 'button';
                b.dataset.key = k;
                if (/[÷×+\-=]/.test(k))
                    b.dataset.kind = k === '=' ? 'eq' : 'op';
                else if (/[C±%⌫]/.test(k))
                    b.dataset.kind = 'fn';
                if (SAY[k])
                    b.setAttribute('aria-label', SAY[k]);
                if (k === '0')
                    b.dataset.wide = '';
                if (disabled)
                    b.disabled = true;
                btns.set(k, b);
                keys.append(b);
            }
            root.append(memo, screen, keys);
            this.append(root);
            const draw = () => {
                screen.textContent = s.display;
                root.toggleAttribute('data-error', s.error);
                memo.textContent = s.op && s.acc !== null ? `${s.acc} ${s.op}` : '';
                for (const op of ['÷', '×', '-', '+'])
                    btns.get(op).setAttribute('aria-pressed', String(s.op === op && s.fresh));
            };
            draw();
            const flash = (k) => {
                const b = btns.get(k);
                if (!b)
                    return;
                b.toggleAttribute('data-down', true);
                window.setTimeout(() => b.removeAttribute('data-down'), 110);
            };
            const press = (raw) => {
                if (disabled)
                    return;
                const k = machineKit32$1.calcKey(raw);
                if (!k)
                    return;
                const before = s;
                s = machineKit32$1.calcStep(s, k);
                if (/[÷×+\-]/.test(k))
                    expr = before.op && !before.fresh ? `${expr} ${before.display} ${k}` : before.op ? expr.replace(/.$/, k) : `${before.display} ${k}`;
                if (k === 'C')
                    expr = '';
                flash(k);
                draw();
                microKit16.tick(this, 6);
                if (sound)
                    machineAudio32.machineTone(k === '=' ? 1320 : 980, 0.04, 'square', 0.05);
                this.emit('input', { key: k, display: s.display });
                if (k === '=' && s !== before) {
                    const expression = before.op ? `${expr} ${before.display}` : before.last ? `${before.display} ${before.last.op} ${before.last.b}` : before.display;
                    expr = '';
                    this.emit('result', { value: s.error ? NaN : Number(s.display), display: s.display, expression: expression.trim() });
                }
            };
            this._api = { state: () => s, press };
            this.listen(keys, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.key)
                    press(b.dataset.key);
            });
            this.listen(root, 'keydown', (e) => {
                if (e.ctrlKey || e.metaKey || e.altKey)
                    return;
                // Enter on a focused key presses that key, as a button does
                if (e.key === 'Enter' && e.target.closest('button'))
                    return;
                if (e.key === ' ')
                    return;
                const k = machineKit32$1.calcKey(e.key);
                if (!k)
                    return;
                e.preventDefault();
                press(k);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCalculator = defineCalculator;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/calculator.cjs.map