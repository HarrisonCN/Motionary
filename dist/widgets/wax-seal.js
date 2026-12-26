import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { B as SEAL_MS, C as sealWord, E as sealAfter } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, l as liveNote, j as fieldFollow, a as fieldPress, k as fieldGlow, x as fieldHold } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineWaxSeal(tag = 'usa-wax-seal') {
    const ctor = defineElement(tag, (Base) => class WaxSeal extends Base {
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
            const holdMs = Math.max(200, this.num('hold', SEAL_MS));
            let sealed = this.flag('sealed');
            let broken = false;
            let p = sealed ? 1 : 0;
            const root = el('div', 'usa-post usa-wax-seal');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const desk = el('div', 'usa-wax-seal-desk');
            desk.setAttribute('role', 'img');
            const env = el('div', 'usa-wax-seal-envelope');
            const wax = el('span', 'usa-wax-seal-wax');
            env.append(wax);
            const candle = el('span', 'usa-wax-seal-candle');
            const flame = el('span', 'usa-wax-seal-flame');
            candle.append(flame);
            desk.append(env, candle);
            const row = el('div', 'usa-post-row');
            const press = el('button', 'usa-post-btn usa-wax-seal-press', 'Press seal');
            const brk = el('button', 'usa-post-btn usa-wax-seal-break', 'Break seal');
            for (const b of [press, brk]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            press.setAttribute('aria-label', `Press seal: hold until the wax sets`);
            row.append(press, brk);
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(desk, row, read, status);
            this.append(root);
            const spread = fieldFollow(this, (x) => {
                wax.style.setProperty('--s', String(Math.round((0.35 + 0.65 * x) * 1000) / 1000));
                wax.style.setProperty('--o', x > 0 ? '1' : '0');
            }, p);
            const draw = () => {
                const w = sealWord(p, sealed, broken);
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
                p = sealAfter(p, ms, holdMs);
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
                tick(this, [10, 30, 14]);
                status.textContent = `${label}: sealed`;
                this.emit('seal', {});
            };
            const breakIt = () => {
                if (disabled || !sealed)
                    return;
                sealed = false;
                broken = true;
                draw();
                tick(this, 12);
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
            fieldPress(this, '.usa-post-btn');
            fieldGlow(this, flame, () => !disabled);
            // held: a slice of wax every 100 ms; the first slice comes at once
            fieldHold(this, press, () => step(100), 100, 100);
            this.listen(brk, 'click', breakIt);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineWaxSeal };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/wax-seal.js.map