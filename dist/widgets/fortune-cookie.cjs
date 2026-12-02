'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var deskKit25 = require('../chunks/desk-kit-25-BQZKH9Es.cjs');

const FORTUNES = 'A small step today saves a long walk tomorrow.|Good news is on its way.|Take the scenic route.|Your next idea is a good one.|Someone is glad you are here.';
function defineFortuneCookie(tag = 'usa-fortune-cookie') {
    const ctor = base.defineElement(tag, (Base) => class FortuneCookie extends Base {
        constructor() {
            super(...arguments);
            this._at = -1;
            this._api = null;
        }
        static get observedAttributes() {
            return ['fortunes', 'random', 'label', 'again-label', 'disabled', 'haptics'];
        }
        get open() {
            return this._api?.open() ?? false;
        }
        get index() {
            return this._at;
        }
        crack(index) {
            this._api?.crack(index);
        }
        mend() {
            this._api?.mend();
        }
        mount() {
            const list = toyKit24.parseLines(this.getAttribute('fortunes'));
            const lines = list.length ? list : toyKit24.parseLines(FORTUNES);
            const random = this.flag('random');
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-desk usa-cookie');
            const btn = moments.make('button', 'usa-cookie-btn');
            btn.type = 'button';
            btn.setAttribute('aria-label', this.str('label', 'Crack the fortune cookie'));
            if (disabled)
                btn.disabled = true;
            const left = moments.make('span', 'usa-cookie-half');
            left.dataset.l = '';
            const right = moments.make('span', 'usa-cookie-half');
            right.dataset.r = '';
            const slip = moments.make('span', 'usa-cookie-slip');
            [left, right, slip].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            btn.append(slip, left, right);
            const again = moments.make('button', 'usa-desk-pill usa-cookie-again', this.str('again-label', 'Another cookie'));
            again.type = 'button';
            again.hidden = true;
            const live = moments.make('span', 'usa-desk-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(btn, again, live);
            this.append(root);
            const pose = (wob, split, s) => {
                btn.style.setProperty('--wob', `${wob}deg`);
                btn.style.setProperty('--split', String(split));
                btn.style.setProperty('--slip', String(s));
            };
            pose(0, 0, 0);
            let opened = false;
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const reveal = () => {
                const text = lines[this._at];
                live.textContent = text;
                again.hidden = false;
                microKit16.tick(this, [6, 30, 6]);
                this.emit('crack', { index: this._at, text });
            };
            const crack = (want) => {
                if (disabled || opened)
                    return;
                opened = true;
                this._at = typeof want === 'number' && want >= 0 && want < lines.length ? Math.floor(want) : toyKit24.nextLine(this._at, lines.length, random, Math.random());
                slip.textContent = lines[this._at];
                btn.setAttribute('aria-disabled', 'true');
                if (this.reduced) {
                    pose(0, 1, 1);
                    return reveal();
                }
                let t0 = 0;
                let shown = false;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const p = deskKit25.crackPhase(t - t0);
                    pose(p.wobble, p.split, p.slip);
                    if (!shown && p.slip > 0) {
                        shown = true;
                        reveal();
                    }
                    if (p.done)
                        stopLoop();
                }, this);
            };
            const mend = () => {
                if (!opened)
                    return;
                stopLoop();
                opened = false;
                pose(0, 0, 0);
                slip.textContent = '';
                live.textContent = '';
                btn.removeAttribute('aria-disabled');
                const focusBack = again === document.activeElement;
                again.hidden = true;
                if (focusBack)
                    btn.focus();
                this.emit('mend', { index: this._at });
            };
            this._api = {
                crack: (i) => crack(typeof i === 'number' && Number.isFinite(i) ? i : undefined),
                mend,
                open: () => opened,
            };
            this.listen(btn, 'click', () => crack());
            this.listen(again, 'click', mend);
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: deskKit25.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFortuneCookie = defineFortuneCookie;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/fortune-cookie.cjs.map