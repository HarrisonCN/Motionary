'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

function defineScoreboard(tag = 'usa-scoreboard') {
    const ctor = base.defineElement(tag, (Base) => class Scoreboard extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['home-label', 'away-label', 'home-score', 'away-score', 'points', 'period', 'periods', 'width', 'label', 'disabled', 'haptics'];
        }
        get home() {
            return this._api?.score()[0] ?? Math.max(0, Math.round(this.num('home-score', 0)));
        }
        get away() {
            return this._api?.score()[1] ?? Math.max(0, Math.round(this.num('away-score', 0)));
        }
        get period() {
            return this._api?.period() ?? Math.max(1, Math.round(this.num('period', 1)));
        }
        add(side, points) {
            this._api?.add(side, points);
        }
        setScore(home, away) {
            this._api?.set(home, away);
        }
        nextPeriod() {
            this._api?.next();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const names = [this.str('home-label', 'Home'), this.str('away-label', 'Away')];
            const pts = machineKit32$1.parseScorePoints(this.str('points', '1 2 3'));
            const width = Math.round(this.num('width', 2));
            const periods = Math.max(0, Math.round(this.num('periods', 4)));
            const startScore = [Math.max(0, Math.round(this.num('home-score', 0))), Math.max(0, Math.round(this.num('away-score', 0)))];
            const score = [...startScore];
            const startPeriod = Math.max(1, Math.round(this.num('period', 1)));
            let period = startPeriod;
            const SIDES = ['home', 'away'];
            const root = moments.make('div', 'usa-machine usa-score');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Scoreboard'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const board = moments.make('div', 'usa-score-board');
            const teams = SIDES.map((side, i) => {
                const team = moments.make('div', 'usa-score-team');
                team.dataset.side = side;
                const name = moments.make('span', 'usa-score-name', names[i]);
                const cards = moments.make('output', 'usa-score-cards');
                cards.setAttribute('aria-live', 'polite');
                cards.setAttribute('aria-label', names[i]);
                const row = moments.make('div', 'usa-score-buttons');
                const minus = moments.make('button', 'usa-score-btn', '−');
                minus.type = 'button';
                minus.dataset.by = '-1';
                minus.setAttribute('aria-label', `${names[i]} minus 1`);
                row.append(minus);
                for (const p of pts) {
                    const b = moments.make('button', 'usa-score-btn', `+${p}`);
                    b.type = 'button';
                    b.dataset.by = String(p);
                    b.setAttribute('aria-label', `${names[i]} plus ${p}`);
                    row.append(b);
                }
                row.querySelectorAll('button').forEach((b) => (b.disabled = disabled));
                team.append(name, cards, row);
                board.append(team);
                return { team, cards, row, digits: [], shown: '' };
            });
            const mid = moments.make('div', 'usa-score-mid');
            const periodOut = moments.make('output', 'usa-score-period usa-machine-mono');
            periodOut.setAttribute('aria-label', 'Period');
            const periodBtn = moments.make('button', 'usa-machine-pill', 'Next period');
            periodBtn.type = 'button';
            if (disabled)
                periodBtn.disabled = true;
            if (periods > 0)
                mid.append(periodOut, periodBtn);
            board.insertBefore(mid, board.children[1]);
            root.append(board);
            this.append(root);
            const drawSide = (i, flip) => {
                const t = teams[i];
                const ds = machineKit32$1.scoreDigits(score[i], width);
                while (t.digits.length < ds.length) {
                    const c = moments.make('span', 'usa-score-card usa-machine-mono');
                    c.setAttribute('aria-hidden', 'true');
                    t.cards.append(c);
                    t.digits.push(c);
                }
                while (t.digits.length > ds.length)
                    t.digits.pop().remove();
                ds.forEach((d, k) => {
                    const c = t.digits[k];
                    if (c.textContent !== d) {
                        if (flip && !this.reduced) {
                            c.removeAttribute('data-flip');
                            void c.offsetWidth;
                            c.toggleAttribute('data-flip', true);
                        }
                        c.dataset.prev = c.textContent ?? d;
                        c.textContent = d;
                    }
                });
                t.cards.setAttribute('aria-label', `${names[i]} ${score[i]}`);
                t.cards.dataset.score = String(score[i]);
            };
            const draw = (flip = false) => {
                drawSide(0, flip);
                drawSide(1, flip);
                const lead = machineKit32$1.scoreLead(score[0], score[1]);
                teams.forEach((t, i) => t.team.toggleAttribute('data-lead', lead === SIDES[i]));
                periodOut.textContent = `P${period}`;
                periodOut.setAttribute('aria-label', `Period ${period} of ${periods}`);
                periodBtn.disabled = disabled || period >= periods;
                teams.forEach((t, i) => (t.row.firstElementChild.disabled = disabled || score[i] <= 0));
            };
            // the cards' first paint must not flip
            draw();
            const add = (side, by) => {
                if (disabled)
                    return;
                const i = side === 'away' ? 1 : 0;
                const n = Math.max(0, score[i] + Math.round(by));
                if (n === score[i])
                    return;
                const real = n - score[i];
                score[i] = n;
                draw(true);
                microKit16.tick(this, real > 0 ? 10 : 6);
                this.emit('score', { side: SIDES[i], by: real, home: score[0], away: score[1], lead: machineKit32$1.scoreLead(score[0], score[1]) });
            };
            const set = (h, a) => {
                score[0] = Math.max(0, Math.round(Number(h) || 0));
                score[1] = Math.max(0, Math.round(Number(a) || 0));
                draw(true);
            };
            const next = () => {
                if (disabled || period >= periods)
                    return;
                period += 1;
                draw();
                microKit16.tick(this, [10, 30, 10]);
                this.emit('period', { period });
            };
            const reset = () => {
                score[0] = startScore[0];
                score[1] = startScore[1];
                period = startPeriod;
                draw(true);
            };
            this._api = { score: () => [score[0], score[1]], period: () => period, add, set, next, reset };
            teams.forEach((t, i) => this.listen(t.row, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.by)
                    add(SIDES[i], Number(b.dataset.by));
            }));
            this.listen(periodBtn, 'click', next);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineScoreboard = defineScoreboard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/scoreboard.cjs.map