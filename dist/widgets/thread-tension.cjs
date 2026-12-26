'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const MAX = 9;
function defineThreadTension(tag = 'usa-thread-tension') {
    const ctor = base.defineElement(tag, (Base) => class ThreadTension extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'fabric', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fieldKit18.fclamp(this.num('value', 4.5), 0, MAX);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get lock() {
            return sewKit18.lockAt(this.value, this._api?.ideal ?? sewKit18.IDEAL_TENSION[sewKit18.fabricWeight(this.str('fabric', 'medium'))]);
        }
        get word() {
            return sewKit18.tensionWord(this.lock);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Thread tension');
            const fabric = sewKit18.fabricWeight(this.str('fabric', 'medium'));
            const ideal = sewKit18.IDEAL_TENSION[fabric];
            const half = (n) => Math.round(fieldKit18.fclamp(n, 0, MAX) * 2) / 2;
            let v = half(this.num('value', 4.5));
            const root = fieldKit18.el('div', 'usa-sew usa-thread-tension');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = fieldKit18.el('div', 'usa-thread-tension-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            // the numbers 0 to 9 round the dial, 300° of it, starting at the lower left
            let marks = '';
            for (let i = 0; i <= MAX; i++) {
                const a = ((-150 + (i / MAX) * 300) * Math.PI) / 180;
                marks += `<text x="${(60 + 47 * Math.sin(a)).toFixed(1)}" y="${(63 - 47 * Math.cos(a)).toFixed(1)}">${i}</text>`;
            }
            dial.append(fieldKit18.svgOf(marks, '', '0 0 120 120'));
            const pointer = fieldKit18.el('span', 'usa-thread-tension-pointer');
            pointer.setAttribute('aria-hidden', 'true');
            dial.append(pointer);
            const cut = fieldKit18.el('div', 'usa-thread-tension-cut');
            cut.setAttribute('aria-hidden', 'true');
            cut.append(fieldKit18.el('i'), fieldKit18.el('i'));
            const knot = fieldKit18.el('span', 'usa-thread-tension-lock');
            cut.append(knot);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(dial, cut, read, status);
            this.append(root);
            const turn = fieldKit18.fieldFollow(this, (x) => pointer.style.setProperty('--a', `${Math.round((-150 + (x / MAX) * 300) * 10) / 10}deg`), v);
            const lockTo = fieldKit18.fieldFollow(this, (x) => knot.style.setProperty('--y', String(Math.round(-x * 1000) / 1000)), sewKit18.lockAt(v, ideal));
            const text = () => `${v.toFixed(1)}, ${sewKit18.tensionWord(sewKit18.lockAt(v, ideal))} for ${fabric} fabric`;
            const draw = () => {
                fieldKit18.ariaSlider(dial, label, v, 0, MAX, text());
                const w = sewKit18.tensionWord(sewKit18.lockAt(v, ideal));
                read.textContent = w === 'balanced' ? `${v.toFixed(1)} · balanced for ${fabric} fabric` : `${v.toFixed(1)} · ${w} (try about ${ideal})`;
                root.toggleAttribute('data-off', w !== 'balanced');
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = half(n);
                if (nv === v)
                    return;
                v = nv;
                turn.to(v);
                lockTo.to(sewKit18.lockAt(v, ideal));
                draw();
                if (why)
                    microKit16.tick(this, 4);
                status.textContent = text();
                this.emit('change', { value: v, lock: sewKit18.lockAt(v, ideal), word: sewKit18.tensionWord(sewKit18.lockAt(v, ideal)) });
            };
            this._api = { v: () => v, set, ideal };
            draw();
            fieldKit18.fieldPress(this, '.usa-thread-tension-dial', { keys: [] });
            fieldKit18.fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the angle round the centre, 0 at the top, then the 300° scale
                const a = (Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI;
                set(((fieldKit18.fclamp(a, -150, 150) + 150) / 300) * MAX, true);
            }, () => !disabled);
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -0.5 : e.key === 'PageUp' ? 2 : e.key === 'PageDown' ? -2 : null;
                let n = d === null ? null : v + d;
                if (e.key === 'Home')
                    n = 0;
                if (e.key === 'End')
                    n = MAX;
                if (n === null)
                    return;
                e.preventDefault();
                set(n, true);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineThreadTension = defineThreadTension;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/thread-tension.cjs.map