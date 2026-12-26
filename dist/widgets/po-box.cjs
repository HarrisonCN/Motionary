'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePoBox(tag = 'usa-po-box') {
    const ctor = base.defineElement(tag, (Base) => class PoBox extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['code', 'value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? postKit18$1.dialStep(this.num('value', 0), 0);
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
            const code = postKit18$1.parseCode(this.str('code', '12-30-7'));
            let v = postKit18$1.dialStep(this.num('value', 0), 0);
            let got = [];
            let open = false;
            const root = fieldKit18.el('div', 'usa-post usa-po-box');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const door = fieldKit18.el('div', 'usa-po-box-door');
            const dial = fieldKit18.el('div', 'usa-po-box-dial');
            dial.tabIndex = disabled ? -1 : 0;
            if (disabled)
                dial.setAttribute('aria-disabled', 'true');
            let marks = '';
            for (let i = 0; i < postKit18$1.DIAL; i++) {
                const a = (i / postKit18$1.DIAL) * 360;
                marks += `<line x1="52" y1="${i % 5 ? 6 : 4}" x2="52" y2="11" transform="rotate(${a} 52 52)"/>`;
                if (i % 5 === 0)
                    marks += `<text x="52" y="21" transform="rotate(${a} 52 52)">${i}</text>`;
            }
            const face = fieldKit18.svgOf(marks, 'usa-po-box-face', '0 0 104 104');
            dial.append(face);
            door.append(dial);
            const gotRow = fieldKit18.el('div', 'usa-po-box-got');
            gotRow.setAttribute('aria-hidden', 'true');
            const row = fieldKit18.el('div', 'usa-post-row');
            const setBtn = fieldKit18.el('button', 'usa-post-btn usa-po-box-set', 'Set');
            const clearBtn = fieldKit18.el('button', 'usa-post-btn usa-po-box-clear', 'Close');
            for (const b of [setBtn, clearBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            setBtn.setAttribute('aria-label', 'Set the number under the mark');
            row.append(setBtn, clearBtn);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(door, gotRow, row, read, status);
            this.append(root);
            // the dial turns the other way round: the number under the mark at the top
            const turn = fieldKit18.fieldFollow(this, (x) => face.style.setProperty('--a', `${Math.round(-x * 10) / 10}deg`), postKit18$1.dialAngle(v), 360);
            const draw = () => {
                fieldKit18.ariaSlider(dial, `${label} dial`, v, 0, postKit18$1.DIAL - 1, `${v}${got.length ? `, dialled ${got.join(', ')}` : ''}`);
                gotRow.replaceChildren(...[0, 1, 2].map((i) => fieldKit18.el('span', '', got[i] === undefined ? '·' : String(got[i]))));
                read.textContent = open ? 'Open' : got.length ? `${got.length} of 3 dialled` : 'Locked';
                root.toggleAttribute('data-open', open);
                setBtn.disabled = disabled || open;
                clearBtn.disabled = disabled || (!open && !got.length);
                clearBtn.textContent = open ? 'Close' : 'Clear';
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = postKit18$1.dialStep(n, 0);
                if (nv === v)
                    return;
                v = nv;
                turn.to(postKit18$1.dialAngle(v));
                draw();
                if (why) {
                    microKit16.tick(this, 3);
                    this.emit('input', { value: v });
                }
            };
            const enter = () => {
                if (disabled || open)
                    return;
                got = [...got, v];
                if (!postKit18$1.comboFits(got, code)) {
                    const was = got;
                    got = [];
                    draw();
                    microKit16.tick(this, [6, 40, 6, 40, 6]);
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
                    microKit16.tick(this, [10, 30, 20]);
                    status.textContent = `${label} open`;
                    this.emit('open', {});
                    return;
                }
                microKit16.tick(this, 6);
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
            fieldKit18.fieldPress(this, '.usa-post-btn');
            fieldKit18.fieldPress(this, '.usa-po-box-dial', { sink: 0.985, keys: [] });
            fieldKit18.fieldDrag(this, dial, (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                const a = (Math.atan2(x - r.width / 2, r.height / 2 - y) * 180) / Math.PI;
                set(Math.round((((a % 360) + 360) % 360) / (360 / postKit18$1.DIAL)), true);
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
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePoBox = definePoBox;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/po-box.cjs.map