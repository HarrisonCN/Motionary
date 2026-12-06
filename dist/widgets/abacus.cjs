'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

function defineAbacus(tag = 'usa-abacus') {
    const ctor = base.defineElement(tag, (Base) => class Abacus extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['rods', 'value', 'label', 'clear-label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.get() ?? this.num('value', 0);
        }
        set value(v) {
            this._api?.set(Number(v));
        }
        clear() {
            this._api?.clear();
        }
        mount() {
            const rods = Math.min(13, Math.max(1, Math.round(this.num('rods', 5))));
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Abacus');
            let digits = benchKit31$1.abacusDigits(this.num('value', 0), rods);
            const root = moments.make('div', 'usa-bench usa-abacus');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const frame = moments.make('div', 'usa-abacus-frame');
            frame.style.setProperty('--rods', String(rods));
            const rodEls = digits.map((_, r) => {
                const rod = moments.make('div', 'usa-abacus-rod');
                rod.setAttribute('role', 'slider');
                rod.setAttribute('aria-valuemin', '0');
                rod.setAttribute('aria-valuemax', '9');
                rod.setAttribute('aria-orientation', 'vertical');
                rod.setAttribute('aria-label', `${label} ${Math.pow(10, rods - 1 - r).toLocaleString('en-US')}s`);
                rod.tabIndex = r === rods - 1 && !disabled ? 0 : -1;
                if (disabled)
                    rod.setAttribute('aria-disabled', 'true');
                rod.append(moments.make('i', 'usa-abacus-wire'));
                const heaven = moments.make('span', 'usa-abacus-bead usa-abacus-five');
                heaven.dataset.bead = 'heaven';
                rod.append(heaven);
                for (let k = 0; k < 4; k++) {
                    const b = moments.make('span', 'usa-abacus-bead');
                    b.dataset.bead = String(k);
                    b.style.setProperty('--k', String(k));
                    rod.append(b);
                }
                return frame.appendChild(rod);
            });
            frame.append(moments.make('i', 'usa-abacus-bar'));
            const foot = moments.make('div', 'usa-abacus-foot');
            const read = moments.make('output', 'usa-abacus-read usa-bench-mono');
            read.setAttribute('aria-live', 'polite');
            const clearBtn = moments.make('button', 'usa-bench-pill', this.str('clear-label', 'Clear'));
            clearBtn.type = 'button';
            if (disabled)
                clearBtn.disabled = true;
            foot.append(read, clearBtn);
            root.append(frame, foot);
            this.append(root);
            const draw = () => {
                digits.forEach((d, r) => {
                    const { five, ones } = benchKit31$1.rodBeads(d);
                    const rod = rodEls[r];
                    rod.setAttribute('aria-valuenow', String(d));
                    rod.toggleAttribute('data-five', five);
                    rod.style.setProperty('--ones', String(ones));
                    rod.querySelectorAll('.usa-abacus-bead').forEach((b) => {
                        const k = b.dataset.bead;
                        b.toggleAttribute('data-on', k === 'heaven' ? five : Number(k) < ones);
                    });
                });
                read.textContent = benchKit31$1.abacusValue(digits).toLocaleString('en-US');
            };
            draw();
            const commit = (next) => {
                if (next.join('') === digits.join(''))
                    return;
                digits = next;
                draw();
                microKit16.tick(this, 6);
                this.emit('change', { value: benchKit31$1.abacusValue(digits), digits: digits.slice() });
            };
            const setRod = (r, d) => {
                const next = digits.slice();
                next[r] = Math.max(0, Math.min(9, d));
                commit(next);
            };
            const clear = () => {
                if (disabled)
                    return;
                root.toggleAttribute('data-sweep', true);
                window.setTimeout(() => root.removeAttribute('data-sweep'), 360);
                const had = benchKit31$1.abacusValue(digits);
                commit(digits.map(() => 0));
                if (had)
                    this.emit('clear');
            };
            this._api = { set: (v) => commit(benchKit31$1.abacusDigits(Number.isFinite(v) ? v : 0, rods)), get: () => benchKit31$1.abacusValue(digits), clear };
            this.listen(frame, 'click', (e) => {
                if (disabled)
                    return;
                const b = e.target.closest?.('.usa-abacus-bead');
                if (!b)
                    return;
                const r = rodEls.indexOf(b.parentElement);
                if (r < 0)
                    return;
                const k = b.dataset.bead === 'heaven' ? 'heaven' : Number(b.dataset.bead);
                setRod(r, benchKit31$1.beadTouch(digits[r], k));
                rodEls.forEach((rod, j) => (rod.tabIndex = j === r ? 0 : -1));
            });
            this.listen(frame, 'keydown', (e) => {
                if (disabled)
                    return;
                const r = rodEls.indexOf(e.target);
                if (r < 0)
                    return;
                const move = (j) => {
                    const n = Math.max(0, Math.min(rods - 1, j));
                    rodEls.forEach((rod, i) => (rod.tabIndex = i === n ? 0 : -1));
                    rodEls[n].focus();
                };
                if (e.key === 'ArrowUp' || e.key === 'PageUp')
                    setRod(r, digits[r] + (e.key === 'PageUp' ? 5 : 1));
                else if (e.key === 'ArrowDown' || e.key === 'PageDown')
                    setRod(r, digits[r] - (e.key === 'PageDown' ? 5 : 1));
                else if (e.key === 'Home')
                    setRod(r, 0);
                else if (e.key === 'End')
                    setRod(r, 9);
                else if (/^[0-9]$/.test(e.key))
                    setRod(r, Number(e.key));
                else if (e.key === 'ArrowLeft')
                    move(r - 1);
                else if (e.key === 'ArrowRight')
                    move(r + 1);
                else if (e.key === 'Escape')
                    clear();
                else
                    return;
                e.preventDefault();
            });
            this.listen(clearBtn, 'click', clear);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineAbacus = defineAbacus;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/abacus.cjs.map