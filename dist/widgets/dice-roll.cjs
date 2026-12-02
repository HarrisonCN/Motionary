'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var deskKit25 = require('../chunks/desk-kit-25-BQZKH9Es.cjs');

// where the pips sit on the 3 × 3 grid of each face
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function defineDiceRoll(tag = 'usa-dice-roll') {
    const ctor = base.defineElement(tag, (Base) => class DiceRoll extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['count', 'value', 'seed', 'label', 'total-label', 'disabled', 'haptics'];
        }
        get values() {
            return this._api?.values() ?? [];
        }
        get rolling() {
            return this._api?.rolling() ?? false;
        }
        roll(values) {
            this._api?.roll(values);
        }
        mount() {
            const n = Math.min(4, Math.max(1, Math.round(this.num('count', 2))));
            const seedAttr = this.getAttribute('seed');
            const rnd = seedAttr !== null && seedAttr.trim() !== '' ? toyKit24.seeded(this.num('seed', 1)) : Math.random;
            const disabled = this.flag('disabled');
            const start = this.str('value').split(',').map((s) => Math.round(Number(s)));
            const totalText = (vals) => this.str('total-label', 'Total {total}').replace('{total}', String(vals.reduce((a, b) => a + b, 0))).replace('{values}', vals.join(' + '));
            const root = moments.make('div', 'usa-desk usa-dice');
            const tray = moments.make('button', 'usa-dice-tray');
            tray.type = 'button';
            tray.setAttribute('aria-label', this.str('label', 'Roll the dice'));
            if (disabled)
                tray.disabled = true;
            const dice = Array.from({ length: n }, () => {
                const die = moments.make('span', 'usa-die');
                die.setAttribute('aria-hidden', 'true');
                for (let f = 1; f <= 6; f++) {
                    const face = moments.make('span', 'usa-die-face');
                    face.dataset.f = String(f);
                    for (let c = 0; c < 9; c++)
                        face.append(PIPS[f].includes(c) ? moments.make('span', 'usa-die-pip') : moments.make('span'));
                    die.append(face);
                }
                tray.append(die);
                return die;
            });
            const total = moments.make('span', 'usa-dice-total');
            total.setAttribute('aria-live', 'polite');
            root.append(tray, total);
            this.append(root);
            let vals = dice.map((_, i) => (start[i] >= 1 && start[i] <= 6 ? start[i] : i === 0 ? 5 : 3));
            let turns = vals.map((v) => ({ ...deskKit25.DIE_FACES[v] }));
            const pose = (die, x, y, lift) => {
                die.style.setProperty('--rx', `${x}deg`);
                die.style.setProperty('--ry', `${y}deg`);
                die.style.setProperty('--lift', `${lift}px`);
            };
            dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const land = () => {
                const sum = vals.reduce((a, b) => a + b, 0);
                total.textContent = totalText(vals);
                microKit16.tick(this, [6, 24, 6]);
                this.emit('roll', { values: [...vals], total: sum });
            };
            const roll = (wanted) => {
                if (disabled)
                    return;
                stopLoop();
                const from = turns;
                vals = dice.map((_, i) => {
                    const w = wanted?.[i];
                    return typeof w === 'number' && w >= 1 && w <= 6 ? Math.round(w) : deskKit25.dieValue(rnd());
                });
                const to = vals.map((v, i) => deskKit25.dieTarget(v, from[i], 2 + (i % 2)));
                total.textContent = '';
                if (this.reduced) {
                    turns = vals.map((v) => ({ ...deskKit25.DIE_FACES[v] }));
                    dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));
                    return land();
                }
                let t0 = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    let done = true;
                    dice.forEach((d, i) => {
                        // each die lands a little after the one before it
                        const s = deskKit25.dieRoll(t - t0, from[i], to[i], 820 + i * 140);
                        pose(d, s.x, s.y, s.lift);
                        done && (done = s.done);
                    });
                    if (done) {
                        stopLoop();
                        // keep the angles small so the next roll starts from a plain turn
                        turns = vals.map((v) => ({ ...deskKit25.DIE_FACES[v] }));
                        dice.forEach((d, i) => pose(d, turns[i].x, turns[i].y, 0));
                        land();
                    }
                }, this);
            };
            this._api = {
                roll: (v) => roll(Array.isArray(v) ? v : undefined),
                values: () => [...vals],
                rolling: () => !!loop,
            };
            this.listen(tray, 'click', () => roll());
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

exports.defineDiceRoll = defineDiceRoll;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/dice-roll.cjs.map