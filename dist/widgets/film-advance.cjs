'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineFilmAdvance(tag = 'usa-film-advance') {
    const ctor = base.defineElement(tag, (Base) => class FilmAdvance extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'frames', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.round(fieldKit18.fclamp(this.num('value', 0), 0, 99));
        }
        get frames() {
            return Math.round(fieldKit18.fclamp(this.num('frames', 36), 1, 72));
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
            let n = Math.round(fieldKit18.fclamp(this.num('value', 0), 0, max + 1));
            let back = 0;
            const root = fieldKit18.el('div', 'usa-dark usa-film-advance');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = fieldKit18.el('div', 'usa-film-advance-body');
            const win = fieldKit18.el('span', 'usa-film-advance-window');
            const counter = fieldKit18.el('span', 'usa-film-advance-counter');
            win.append(counter);
            win.setAttribute('aria-hidden', 'true');
            const lever = fieldKit18.el('button', 'usa-film-advance-lever');
            lever.type = 'button';
            lever.disabled = disabled;
            body.append(win, lever);
            const row = fieldKit18.el('div', 'usa-dark-row');
            const rew = fieldKit18.el('button', 'usa-dark-btn usa-film-advance-rewind', 'Rewind');
            rew.type = 'button';
            rew.disabled = disabled;
            row.append(rew);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(body, row, read, status);
            this.append(root);
            const swing = fieldKit18.fieldFollow(this, (x) => lever.style.setProperty('--l', `${Math.round(x * 10) / 10}deg`), 0);
            const wheel = fieldKit18.fieldFollow(this, (x) => counter.style.setProperty('--a', `${Math.round(-x * 10) / 10}deg`), 0);
            const end = () => n > max;
            const draw = () => {
                counter.textContent = darkKit18$1.frameLabel(n, max);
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
                wheel.set(darkKit18$1.counterAngle(1));
                wheel.to(0);
                draw();
                microKit16.tick(this, 10);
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
                microKit16.tick(this, [6, 20, 6]);
                status.textContent = `${label}: rewound`;
                this.emit('rewind', { was });
            };
            this._api = { v: () => n, adv: advance, rew: rewind };
            draw();
            fieldKit18.fieldPress(this, '.usa-film-advance-lever, .usa-dark-btn');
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
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFilmAdvance = defineFilmAdvance;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/film-advance.cjs.map