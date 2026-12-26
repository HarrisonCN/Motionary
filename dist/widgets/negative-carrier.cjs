'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const DRAWING = '<rect class="shape" x="14" y="44" width="80" height="14" rx="2"/><circle class="shape" cx="30" cy="24" r="10"/><text class="mark" x="84" y="30">R</text>';
function defineNegativeCarrier(tag = 'usa-negative-carrier') {
    const ctor = base.defineElement(tag, (Base) => class NegativeCarrier extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['rotate', 'flip', 'label', 'disabled', 'haptics'];
        }
        get rotate() {
            return this._api?.r() ?? darkKit18$1.turnQuarter(this.num('rotate', 0), 0);
        }
        get flip() {
            return this._api?.f() ?? this.flag('flip');
        }
        turn(dir) {
            this._api?.turn(dir);
        }
        flipOver() {
            this._api?.flip();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Negative carrier');
            let rot = darkKit18$1.turnQuarter(this.num('rotate', 0), 0);
            let flip = this.flag('flip');
            const root = fieldKit18.el('div', 'usa-dark usa-negative-carrier');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const frame = fieldKit18.el('div', 'usa-negative-carrier-frame');
            frame.setAttribute('role', 'img');
            frame.tabIndex = disabled ? -1 : 0;
            const neg = fieldKit18.el('span', 'usa-negative-carrier-neg');
            neg.append(fieldKit18.svgOf(DRAWING, '', '0 0 108 74'));
            frame.append(neg);
            const row = fieldKit18.el('div', 'usa-dark-row');
            const left = fieldKit18.el('button', 'usa-dark-btn usa-negative-carrier-left', 'Turn left');
            const right = fieldKit18.el('button', 'usa-dark-btn usa-negative-carrier-right', 'Turn right');
            const flipBtn = fieldKit18.el('button', 'usa-dark-btn usa-negative-carrier-flip', 'Flip');
            for (const b of [left, right, flipBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            flipBtn.setAttribute('aria-pressed', String(flip));
            row.append(left, right, flipBtn);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(frame, row, read, status);
            this.append(root);
            const turnTo = fieldKit18.fieldFollow(this, (x) => neg.style.setProperty('--r', `${Math.round(x * 10) / 10}deg`), rot, 360);
            const flipTo = fieldKit18.fieldFollow(this, (x) => neg.style.setProperty('--fx', String(Math.round(x * 1000) / 1000)), flip ? -1 : 1);
            const draw = () => {
                const t = darkKit18$1.orientText(rot, flip);
                frame.setAttribute('aria-label', `${label}: ${t}`);
                flipBtn.setAttribute('aria-pressed', String(flip));
                read.textContent = t;
            };
            const changed = () => {
                draw();
                microKit16.tick(this, 6);
                status.textContent = darkKit18$1.orientText(rot, flip);
                this.emit('change', { rotate: rot, flip });
            };
            const turn = (d) => {
                if (disabled || !d)
                    return;
                rot = darkKit18$1.turnQuarter(rot, d);
                turnTo.to(rot);
                changed();
            };
            const flipOver = () => {
                if (disabled)
                    return;
                flip = !flip;
                flipTo.to(flip ? -1 : 1);
                changed();
            };
            this._api = { r: () => rot, f: () => flip, turn, flip: flipOver };
            draw();
            fieldKit18.fieldPress(this, '.usa-dark-btn');
            this.listen(left, 'click', () => turn(-1));
            this.listen(right, 'click', () => turn(1));
            this.listen(flipBtn, 'click', flipOver);
            this.listen(frame, 'keydown', (e) => {
                if (disabled || e.ctrlKey || e.metaKey || e.altKey)
                    return;
                const k = e.key.toLowerCase();
                if (k === 'r')
                    turn(1);
                else if (k === 'l')
                    turn(-1);
                else if (k === 'f')
                    flipOver();
                else
                    return;
                e.preventDefault();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineNegativeCarrier = defineNegativeCarrier;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/negative-carrier.cjs.map