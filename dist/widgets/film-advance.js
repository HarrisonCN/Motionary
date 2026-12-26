import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { g as frameLabel, h as counterAngle } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineFilmAdvance(tag = 'usa-film-advance') {
    const ctor = defineElement(tag, (Base) => class FilmAdvance extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'frames', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(fclamp(this.num('value', 0), 0, 99));
        }
        get frames() {
            return Math.round(fclamp(this.num('frames', 36), 1, 72));
        }
        advance() {
            return this._api?.adv() ?? false;
        }
        rewind() {
            this._api?.rew();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Film advance');
            const max = this.frames;
            let n = Math.round(fclamp(this.num('value', 0), 0, max + 1));
            let back = 0;
            const root = el('div', 'usa-dark usa-film-advance');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = el('div', 'usa-film-advance-body');
            const win = el('span', 'usa-film-advance-window');
            const counter = el('span', 'usa-film-advance-counter');
            win.append(counter);
            win.setAttribute('aria-hidden', 'true');
            const lever = el('button', 'usa-film-advance-lever');
            lever.type = 'button';
            lever.disabled = disabled;
            body.append(win, lever);
            const row = el('div', 'usa-dark-row');
            const rew = el('button', 'usa-dark-btn usa-film-advance-rewind', 'Rewind');
            rew.type = 'button';
            rew.disabled = disabled;
            row.append(rew);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(body, row, read, status);
            this.append(root);
            const swing = fieldFollow(this, (x) => lever.style.setProperty('--l', `${Math.round(x * 10) / 10}deg`), 0);
            const wheel = fieldFollow(this, (x) => counter.style.setProperty('--a', `${Math.round(-x * 10) / 10}deg`), 0);
            const end = () => n > max;
            const draw = () => {
                counter.textContent = frameLabel(n, max);
                lever.setAttribute('aria-label', end() ? `${label}: end of roll` : `${label}: wind on to frame ${n + 1}`);
                lever.toggleAttribute('aria-disabled', end() && !disabled);
                if (end() && !disabled)
                    lever.setAttribute('aria-disabled', 'true');
                rew.disabled = disabled || n === 0;
                read.textContent = end() ? 'End of roll · rewind' : n === 0 ? `Loaded · ${max} frames` : `Frame ${n} of ${max}`;
                root.toggleAttribute('data-end', end());
            };
            const advance = () => {
                if (disabled || end())
                    return false;
                n++;
                if (!this.reduced) {
                    swing.to(-128);
                    clearTimeout(back);
                    back = window.setTimeout(() => swing.to(0), 220);
                }
                // the wheel turns a little and comes back: it only shows the next number, it does not keep spinning
                wheel.set(counterAngle(1));
                wheel.to(0);
                draw();
                tick(this, 10);
                if (end()) {
                    status.textContent = `${label}: end of roll`;
                    this.emit('end', {});
                }
                else {
                    status.textContent = `Frame ${n}`;
                    this.emit('advance', { frame: n });
                }
                return true;
            };
            const rewind = () => {
                if (disabled || n === 0)
                    return;
                const was = Math.min(n, max);
                n = 0;
                draw();
                tick(this, [6, 20, 6]);
                status.textContent = `${label}: rewound`;
                this.emit('rewind', { was });
            };
            this._api = { v: () => n, adv: advance, rew: rewind };
            draw();
            fieldPress(this, '.usa-film-advance-lever, .usa-dark-btn');
            this.listen(lever, 'click', advance);
            this.listen(rew, 'click', () => {
                rewind();
                lever.focus();
            });
            this.onCleanup(() => {
                clearTimeout(back);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFilmAdvance };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/film-advance.js.map