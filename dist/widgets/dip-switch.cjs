'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

function defineDipSwitch(tag = 'usa-dip-switch') {
    const ctor = base.defineElement(tag, (Base) => class DipSwitch extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['bits', 'value', 'label', 'on-label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api ? benchKit31$1.valueOfBits(this._api.get()) : this.num('value', 0);
        }
        set value(v) {
            if (!this._api)
                return;
            this._api.set(benchKit31$1.bitsOf(Number(v) || 0, this._api.get().length));
        }
        get bits() {
            return this._api?.get().slice() ?? [];
        }
        flip(index) {
            if (!this._api)
                return;
            const b = this._api.get().slice();
            const i = Math.round(Number(index));
            if (i < 0 || i >= b.length)
                return;
            b[i] = !b[i];
            this._api.set(b);
        }
        mount() {
            const n = Math.min(16, Math.max(1, Math.round(this.num('bits', 8))));
            const disabled = this.flag('disabled');
            const label = this.str('label', 'DIP switch');
            let bits = benchKit31$1.bitsOf(this.num('value', 0), n);
            const root = moments.make('div', 'usa-bench usa-dip');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const block = moments.make('div', 'usa-dip-block');
            const on = moments.make('span', 'usa-dip-on', this.str('on-label', 'ON'));
            on.setAttribute('aria-hidden', 'true');
            block.append(on);
            const row = moments.make('div', 'usa-dip-row');
            const sws = bits.map((_, i) => {
                const s = moments.make('button', 'usa-dip-sw');
                s.type = 'button';
                s.setAttribute('role', 'switch');
                s.setAttribute('aria-label', `${i + 1} (${Math.pow(2, i)})`);
                s.tabIndex = i === 0 && !disabled ? 0 : -1;
                if (disabled)
                    s.disabled = true;
                s.append(moments.make('i', 'usa-dip-rocker'), moments.make('span', 'usa-dip-num', String(i + 1)));
                return row.appendChild(s);
            });
            block.append(row);
            const read = moments.make('div', 'usa-dip-read usa-bench-mono');
            read.setAttribute('aria-live', 'polite');
            const bin = moments.make('span', 'usa-dip-bin');
            const hex = moments.make('span', 'usa-dip-hex');
            const dec = moments.make('span', 'usa-dip-dec');
            read.append(bin, hex, dec);
            root.append(block, read);
            this.append(root);
            const draw = () => {
                bits.forEach((b, i) => {
                    sws[i].setAttribute('aria-checked', String(b));
                    sws[i].toggleAttribute('data-on', b);
                });
                const t = benchKit31$1.bitText(benchKit31$1.valueOfBits(bits), n);
                bin.textContent = t.bin;
                hex.textContent = t.hex;
                dec.textContent = t.dec;
            };
            draw();
            const set = (next) => {
                if (disabled || next.every((b, i) => b === bits[i]))
                    return;
                bits = next.slice(0, n);
                draw();
                microKit16.tick(this, 5);
                this.emit('change', { value: benchKit31$1.valueOfBits(bits), bits: bits.slice() });
            };
            this._api = { get: () => bits, set };
            const setOne = (i, v) => {
                const b = bits.slice();
                b[i] = v;
                set(b);
            };
            // a stroke along the bank sets every switch it crosses to the state the first one went to
            let stroke = null;
            const swAt = (e) => {
                const hit = (document.elementFromPoint?.(e.clientX, e.clientY) ?? e.target);
                const s = hit?.closest?.('.usa-dip-sw');
                return s ? sws.indexOf(s) : -1;
            };
            this.listen(row, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                const s = e.target.closest?.('.usa-dip-sw');
                const i = s ? sws.indexOf(s) : -1;
                if (i < 0)
                    return;
                stroke = { to: !bits[i], seen: new Set([i]) };
                row.setPointerCapture?.(e.pointerId);
                setOne(i, stroke.to);
                e.preventDefault();
            });
            this.listen(row, 'pointermove', (e) => {
                if (!stroke)
                    return;
                const i = swAt(e);
                if (i < 0 || stroke.seen.has(i))
                    return;
                stroke.seen.add(i);
                setOne(i, stroke.to);
            });
            const end = () => (stroke = null);
            this.listen(row, 'pointerup', end);
            this.listen(row, 'pointercancel', end);
            // keyboard and assistive clicks (no pointer) flip the one switch
            this.listen(row, 'click', (e) => {
                const s = e.target.closest?.('.usa-dip-sw');
                if (!s || e.detail !== 0)
                    return;
                const i = sws.indexOf(s);
                setOne(i, !bits[i]);
            });
            this.listen(row, 'keydown', (e) => {
                const i = sws.indexOf(e.target);
                if (i < 0)
                    return;
                const go = (j) => {
                    const k = Math.max(0, Math.min(n - 1, j));
                    sws.forEach((s, x) => (s.tabIndex = x === k ? 0 : -1));
                    sws[k].focus();
                };
                if (e.key === 'ArrowRight')
                    go(i + 1);
                else if (e.key === 'ArrowLeft')
                    go(i - 1);
                else if (e.key === 'Home')
                    go(0);
                else if (e.key === 'End')
                    go(n - 1);
                else if (e.key === 'ArrowUp')
                    setOne(i, true);
                else if (e.key === 'ArrowDown')
                    setOne(i, false);
                else
                    return;
                e.preventDefault();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDipSwitch = defineDipSwitch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/dip-switch.cjs.map