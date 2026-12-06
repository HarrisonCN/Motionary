import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { parseScorePoints, scoreDigits, scoreLead } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

type Side = 'home' | 'away';

/**
 * A two-team scoreboard with flip-card digits. Each team has a button for every point value (`+1 +2 +3` for
 * basketball, `+1` for most games) and a minus to take a point back; the digit that changes flips down to its new
 * number. A period counter steps on with its own button. Each team's score is a live region, so the new score is read
 * out; the leading side is marked. Under reduced motion the cards change without the flip.
 *
 * Attributes: `home-label` (Home), `away-label` (Away), `home-score`, `away-score` (0), `points` (`1 2 3`; the buttons per team),
 * `period` (1), `periods` (4; 0 hides the counter), `width` (digits per score, 2), `label` (Scoreboard), `disabled`,
 * `haptics`. Colours `--usa-scoreboard-body`, `--usa-scoreboard-card`, `--usa-scoreboard-digit`.
 * Events: `usa:score` ({ side, by, home, away, lead }), `usa:period` ({ period }).
 * Properties: `home`, `away` (scores), `period`. Methods: `add(side, points)`, `setScore(home, away)`,
 * `nextPeriod()`, `reset()`.
 */
export interface UsaScoreboardElement extends UsaElement {
  readonly home: number;
  readonly away: number;
  readonly period: number;
  add(side: Side, points: number): void;
  setScore(home: number, away: number): void;
  nextPeriod(): void;
  reset(): void;
}

export function defineScoreboard(tag = 'usa-scoreboard'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class Scoreboard extends Base {
    static get observedAttributes(): string[] {
      return ['home-label', 'away-label', 'home-score', 'away-score', 'points', 'period', 'periods', 'width', 'label', 'disabled', 'haptics'];
    }
    private _api: { score: () => [number, number]; period: () => number; add: (s: Side, p: number) => void; set: (h: number, a: number) => void; next: () => void; reset: () => void } | null = null;
    get home(): number {
      return this._api?.score()[0] ?? Math.max(0, Math.round(this.num('home-score', 0)));
    }
    get away(): number {
      return this._api?.score()[1] ?? Math.max(0, Math.round(this.num('away-score', 0)));
    }
    get period(): number {
      return this._api?.period() ?? Math.max(1, Math.round(this.num('period', 1)));
    }
    add(side: Side, points: number): void {
      this._api?.add(side, points);
    }
    setScore(home: number, away: number): void {
      this._api?.set(home, away);
    }
    nextPeriod(): void {
      this._api?.next();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const names = [this.str('home-label', 'Home'), this.str('away-label', 'Away')];
      const pts = parseScorePoints(this.str('points', '1 2 3'));
      const width = Math.round(this.num('width', 2));
      const periods = Math.max(0, Math.round(this.num('periods', 4)));
      const startScore: [number, number] = [Math.max(0, Math.round(this.num('home-score', 0))), Math.max(0, Math.round(this.num('away-score', 0)))];
      const score: [number, number] = [...startScore];
      const startPeriod = Math.max(1, Math.round(this.num('period', 1)));
      let period = startPeriod;
      const SIDES: Side[] = ['home', 'away'];

      const root = make('div', 'usa-machine usa-score');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Scoreboard'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const board = make('div', 'usa-score-board');
      const teams = SIDES.map((side, i) => {
        const team = make('div', 'usa-score-team');
        team.dataset.side = side;
        const name = make('span', 'usa-score-name', names[i]);
        const cards = make('output', 'usa-score-cards');
        cards.setAttribute('aria-live', 'polite');
        cards.setAttribute('aria-label', names[i]);
        const row = make('div', 'usa-score-buttons');
        const minus = make('button', 'usa-score-btn', '−') as HTMLButtonElement;
        minus.type = 'button';
        minus.dataset.by = '-1';
        minus.setAttribute('aria-label', `${names[i]} minus 1`);
        row.append(minus);
        for (const p of pts) {
          const b = make('button', 'usa-score-btn', `+${p}`) as HTMLButtonElement;
          b.type = 'button';
          b.dataset.by = String(p);
          b.setAttribute('aria-label', `${names[i]} plus ${p}`);
          row.append(b);
        }
        row.querySelectorAll('button').forEach((b) => ((b as HTMLButtonElement).disabled = disabled));
        team.append(name, cards, row);
        board.append(team);
        return { team, cards, row, digits: [] as HTMLElement[], shown: '' };
      });
      const mid = make('div', 'usa-score-mid');
      const periodOut = make('output', 'usa-score-period usa-machine-mono');
      periodOut.setAttribute('aria-label', 'Period');
      const periodBtn = make('button', 'usa-machine-pill', 'Next period') as HTMLButtonElement;
      periodBtn.type = 'button';
      if (disabled) periodBtn.disabled = true;
      if (periods > 0) mid.append(periodOut, periodBtn);
      board.insertBefore(mid, board.children[1]);
      root.append(board);
      this.append(root);

      const drawSide = (i: number, flip: boolean) => {
        const t = teams[i];
        const ds = scoreDigits(score[i], width);
        while (t.digits.length < ds.length) {
          const c = make('span', 'usa-score-card usa-machine-mono');
          c.setAttribute('aria-hidden', 'true');
          t.cards.append(c);
          t.digits.push(c);
        }
        while (t.digits.length > ds.length) t.digits.pop()!.remove();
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
        const lead = scoreLead(score[0], score[1]);
        teams.forEach((t, i) => t.team.toggleAttribute('data-lead', lead === SIDES[i]));
        periodOut.textContent = `P${period}`;
        periodOut.setAttribute('aria-label', `Period ${period} of ${periods}`);
        periodBtn.disabled = disabled || period >= periods;
        teams.forEach((t, i) => ((t.row.firstElementChild as HTMLButtonElement).disabled = disabled || score[i] <= 0));
      };
      // the cards' first paint must not flip
      draw();
      const add = (side: Side, by: number) => {
        if (disabled) return;
        const i = side === 'away' ? 1 : 0;
        const n = Math.max(0, score[i] + Math.round(by));
        if (n === score[i]) return;
        const real = n - score[i];
        score[i] = n;
        draw(true);
        tick(this, real > 0 ? 10 : 6);
        this.emit('score', { side: SIDES[i], by: real, home: score[0], away: score[1], lead: scoreLead(score[0], score[1]) });
      };
      const set = (h: number, a: number) => {
        score[0] = Math.max(0, Math.round(Number(h) || 0));
        score[1] = Math.max(0, Math.round(Number(a) || 0));
        draw(true);
      };
      const next = () => {
        if (disabled || period >= periods) return;
        period += 1;
        draw();
        tick(this, [10, 30, 10]);
        this.emit('period', { period });
      };
      const reset = () => {
        score[0] = startScore[0];
        score[1] = startScore[1];
        period = startPeriod;
        draw(true);
      };
      this._api = { score: () => [score[0], score[1]], period: () => period, add, set, next, reset };

      teams.forEach((t, i) =>
        this.listen(t.row, 'click', (e: MouseEvent) => {
          const b = (e.target as HTMLElement).closest('button');
          if (b?.dataset.by) add(SIDES[i], Number(b.dataset.by));
        }),
      );
      this.listen(periodBtn, 'click', next);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
