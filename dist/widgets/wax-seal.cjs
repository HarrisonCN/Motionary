'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineWaxSeal(tag = 'usa-wax-seal') {
    const ctor = base.defineElement(tag, (Base) => class WaxSeal extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['sealed', 'hold', 'label', 'disabled', 'haptics'];
        }
        get sealed() {
            return this._api?.s() ?? this.flag('sealed');
        }
        get progress() {
            return this._api?.p() ?? (this.flag('sealed') ? 1 : 0);
        }
        seal() {
            this._api?.seal();
        }
        break() {
            this._api?.brk();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Wax seal');
            const holdMs = Math.max(200, this.num('hold', postKit18$1.SEAL_MS));
            let sealed = this.flag('sealed');
            let broken = false;
            let p = sealed ? 1 : 0;
            const root = fieldKit18.el('div', 'usa-post usa-wax-seal');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const desk = fieldKit18.el('div', 'usa-wax-seal-desk');
            desk.setAttribute('role', 'img');
            const env = fieldKit18.el('div', 'usa-wax-seal-envelope');
            const wax = fieldKit18.el('span', 'usa-wax-seal-wax');
            env.append(wax);
            const candle = fieldKit18.el('span', 'usa-wax-seal-candle');
            const flame = fieldKit18.el('span', 'usa-wax-seal-flame');
            candle.append(flame);
            desk.append(env, candle);
            const row = fieldKit18.el('div', 'usa-post-row');
            const press = fieldKit18.el('button', 'usa-post-btn usa-wax-seal-press', 'Press seal');
            const brk = fieldKit18.el('button', 'usa-post-btn usa-wax-seal-break', 'Break seal');
            for (const b of [press, brk]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            press.setAttribute('aria-label', `Press seal: hold until the wax sets`);
            row.append(press, brk);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(desk, row, read, status);
            this.append(root);
            const spread = fieldKit18.fieldFollow(this, (x) => {
                wax.style.setProperty('--s', String(Math.round((0.35 + 0.65 * x) * 1000) / 1000));
                wax.style.setProperty('--o', x > 0 ? '1' : '0');
            }, p);
            const draw = () => {
                const w = postKit18$1.sealWord(p, sealed, broken);
                desk.setAttribute('aria-label', `${label}: ${w}`);
                read.textContent = sealed ? 'Sealed' : broken ? 'Seal broken' : p > 0 ? `Setting · ${Math.round(p * 100)}%` : 'Open';
                wax.style.setProperty('--mark', sealed || broken ? '1' : '0');
                root.toggleAttribute('data-sealed', sealed);
                root.toggleAttribute('data-broken', broken);
                brk.disabled = disabled || !sealed;
                // set, not disabled: a held Space would otherwise land on the next button when it comes up
                press.toggleAttribute('aria-disabled', sealed && !disabled);
                if (sealed && !disabled)
                    press.setAttribute('aria-disabled', 'true');
            };
            const step = (ms) => {
                if (disabled || sealed)
                    return;
                if (broken) {
                    broken = false;
                    p = 0;
                }
                p = postKit18$1.sealAfter(p, ms, holdMs);
                // reduced motion: the wax shows in quarters, no spring
                spread.to(this.reduced ? Math.ceil(p * 4) / 4 : p);
                this.emit('input', { progress: p });
                if (p >= 1)
                    finish();
                else
                    draw();
            };
            const finish = () => {
                sealed = true;
                p = 1;
                spread.to(1);
                draw();
                microKit16.tick(this, [10, 30, 14]);
                status.textContent = `${label}: sealed`;
                this.emit('seal', {});
            };
            const breakIt = () => {
                if (disabled || !sealed)
                    return;
                sealed = false;
                broken = true;
                draw();
                microKit16.tick(this, 12);
                status.textContent = `${label}: broken`;
                this.emit('break', {});
                press.focus();
            };
            this._api = {
                p: () => p,
                s: () => sealed,
                seal: () => {
                    if (!disabled && !sealed) {
                        broken = false;
                        finish();
                    }
                },
                brk: breakIt,
            };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            fieldKit18.fieldGlow(this, flame, () => !disabled);
            // held: a slice of wax every 100 ms; the first slice comes at once
            fieldKit18.fieldHold(this, press, () => step(100), 100, 100);
            this.listen(brk, 'click', breakIt);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineWaxSeal = defineWaxSeal;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/wax-seal.cjs.map