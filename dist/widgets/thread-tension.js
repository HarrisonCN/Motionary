import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, C as lockAt, I as IDEAL_TENSION, D as fabricWeight, E as tensionWord } from '../chunks/sew-kit-18-CZPShGcT.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

const MAX = 9;
function defineThreadTension(tag = 'usa-thread-tension') {
    const ctor = defineElement(tag, (Base) => class ThreadTension extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'fabric', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(this.num('value', 4.5), 0, MAX);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get lock() {
            return lockAt(this.value, this._api?.ideal ?? IDEAL_TENSION[fabricWeight(this.str('fabric', 'medium'))]);
        }
        get word() {
            return tensionWord(this.lock);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Thread tension');
            const fabric = fabricWeight(this.str('fabric', 'medium'));
            const ideal = IDEAL_TENSION[fabric];
            const half = (n) => Math.round(fclamp(n, 0, MAX) * 2) / 2;
            let v = half(this.num('value', 4.5));
            const root = el('div', 'usa-sew usa-thread-tension');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const dial = el('div', 'usa-thread-tension-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            // the numbers 0 to 9 round the dial, 300° of it, starting at the lower left
            let marks = '';
            for (let i = 0; i <= MAX; i++) {
                const a = ((-150 + (i / MAX) * 300) * Math.PI) / 180;
                marks += `<text x="${(60 + 47 * Math.sin(a)).toFixed(1)}" y="${(63 - 47 * Math.cos(a)).toFixed(1)}">${i}</text>`;
            }
            dial.append(svgOf(marks, '', '0 0 120 120'));
            const pointer = el('span', 'usa-thread-tension-pointer');
            pointer.setAttribute('aria-hidden', 'true');
            dial.append(pointer);
            const cut = el('div', 'usa-thread-tension-cut');
            cut.setAttribute('aria-hidden', 'true');
            cut.append(el('i'), el('i'));
            const knot = el('span', 'usa-thread-tension-lock');
            cut.append(knot);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(dial, cut, read, status);
            this.append(root);
            const turn = fieldFollow(this, (x) => pointer.style.setProperty('--a', `${Math.round((-150 + (x / MAX) * 300) * 10) / 10}deg`), v);
            const lockTo = fieldFollow(this, (x) => knot.style.setProperty('--y', String(Math.round(-x * 1000) / 1000)), lockAt(v, ideal));
            const text = () => `${v.toFixed(1)}, ${tensionWord(lockAt(v, ideal))} for ${fabric} fabric`;
            const draw = () => {
                ariaSlider(dial, label, v, 0, MAX, text());
                const w = tensionWord(lockAt(v, ideal));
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
                lockTo.to(lockAt(v, ideal));
                draw();
                if (why)
                    tick(this, 4);
                status.textContent = text();
                this.emit('change', { value: v, lock: lockAt(v, ideal), word: tensionWord(lockAt(v, ideal)) });
            };
            this._api = { v: () => v, set, ideal };
            draw();
            fieldPress(this, '.usa-thread-tension-dial', { keys: [] });
            fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                // the angle round the centre, 0 at the top, then the 300° scale
                const a = (Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI;
                set(((fclamp(a, -150, 150) + 150) / 300) * MAX, true);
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
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineThreadTension };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/thread-tension.js.map