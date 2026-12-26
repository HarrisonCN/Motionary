import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { j as dialStep, l as parseCode, D as DIAL, n as comboFits, o as dialAngle } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

function definePoBox(tag = 'usa-po-box') {
    const ctor = defineElement(tag, (Base) => class PoBox extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['code', 'value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? dialStep(this.num('value', 0), 0);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get open() {
            return this._api?.open() ?? false;
        }
        enter() {
            this._api?.enter();
        }
        close() {
            this._api?.close();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'PO box');
            const code = parseCode(this.str('code', '12-30-7'));
            let v = dialStep(this.num('value', 0), 0);
            let got = [];
            let open = false;
            const root = el('div', 'usa-post usa-po-box');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const door = el('div', 'usa-po-box-door');
            const dial = el('div', 'usa-po-box-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let marks = '';
            for (let i = 0; i < DIAL; i++) {
                const a = (i / DIAL) * 360;
                marks += `<line x1="52" y1="${i % 5 ? 6 : 4}" x2="52" y2="11" transform="rotate(${a} 52 52)"/>`;
                if (i % 5 === 0)
                    marks += `<text x="52" y="21" transform="rotate(${a} 52 52)">${i}</text>`;
            }
            const face = svgOf(marks, 'usa-po-box-face', '0 0 104 104');
            dial.append(face);
            door.append(dial);
            const gotRow = el('div', 'usa-po-box-got');
            gotRow.setAttribute('aria-hidden', 'true');
            const row = el('div', 'usa-post-row');
            const setBtn = el('button', 'usa-post-btn usa-po-box-set', 'Set');
            const clearBtn = el('button', 'usa-post-btn usa-po-box-clear', 'Close');
            for (const b of [setBtn, clearBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            setBtn.setAttribute('aria-label', 'Set the number under the mark');
            row.append(setBtn, clearBtn);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(door, gotRow, row, read, status);
            this.append(root);
            // the dial turns the other way round: the number under the mark at the top
            const turn = fieldFollow(this, (x) => face.style.setProperty('--a', `${Math.round(-x * 10) / 10}deg`), dialAngle(v), 360);
            const draw = () => {
                ariaSlider(dial, `${label} dial`, v, 0, DIAL - 1, `${v}${got.length ? `, dialled ${got.join(', ')}` : ''}`);
                gotRow.replaceChildren(...[0, 1, 2].map((i) => el('span', '', got[i] === undefined ? '·' : String(got[i]))));
                read.textContent = open ? 'Open' : got.length ? `${got.length} of 3 dialled` : 'Locked';
                root.toggleAttribute('data-open', open);
                setBtn.disabled = disabled || open;
                clearBtn.disabled = disabled || (!open && !got.length);
                clearBtn.textContent = open ? 'Close' : 'Clear';
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = dialStep(n, 0);
                if (nv === v)
                    return;
                v = nv;
                turn.to(dialAngle(v));
                draw();
                if (why) {
                    tick(this, 3);
                    this.emit('input', { value: v });
                }
            };
            const enter = () => {
                if (disabled || open)
                    return;
                got = [...got, v];
                if (!comboFits(got, code)) {
                    const was = got;
                    got = [];
                    draw();
                    tick(this, [6, 40, 6, 40, 6]);
                    status.textContent = 'Wrong number, start again';
                    this.emit('fail', { got: was });
                    return;
                }
                if (got.length === code.length) {
                    open = true;
                    got = [];
                    const had = document.activeElement === setBtn;
                    draw();
                    if (had)
                        clearBtn.focus();
                    tick(this, [10, 30, 20]);
                    status.textContent = `${label} open`;
                    this.emit('open', {});
                    return;
                }
                tick(this, 6);
                draw();
                status.textContent = `${got.length} of 3`;
            };
            const close = () => {
                if (disabled)
                    return;
                open = false;
                got = [];
                draw();
                status.textContent = `${label} locked`;
            };
            this._api = { v: () => v, set, open: () => open, enter, close };
            draw();
            fieldPress(this, '.usa-post-btn');
            fieldPress(this, '.usa-po-box-dial', { sink: 0.985, keys: [] });
            fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                const a = (Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI;
                set(Math.round((((a % 360) + 360) % 360) / (360 / DIAL)), true);
            }, () => !disabled && !open);
            this.listen(dial, 'keydown', (e) => {
                if (disabled || open)
                    return;
                const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
                if (d) {
                    e.preventDefault();
                    set(v + d * (e.shiftKey ? 5 : 1), true);
                }
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    enter();
                }
            });
            this.listen(setBtn, 'click', enter);
            this.listen(clearBtn, 'click', close);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePoBox };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/po-box.js.map