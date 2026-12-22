import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { parseTrays, bathAfter, imageUp, mmss, el, liveNote, fieldPress, fieldFollow, fclamp } from './dark-kit-18';
import css from './dark-kit-18.css?raw';

/**
 * A line of processing trays (developer, stop bath, fixer by default). Put the print in starts the clock in the first
 * tray; Move on takes it to the next tray once its time is up, and not before. The picture comes up in the developer on
 * `spring.alive`, quick at first and then slower, and stays. The clock runs at `speed` times real time (10 by default,
 * so a minute of developer takes six seconds). It is a clock, so it keeps running off screen. Reset takes the print
 * out.
 *
 * Attributes: `trays` (`"Developer:60, Stop:15, Fixer:120"`, 2 to 5 baths with their seconds), `speed` (10), `label`
 * (Processing trays), `disabled`, `haptics`. Events: `usa:move` ({ tray, name }), `usa:ready` ({ tray, name }) when a
 * tray's time is up, `usa:finish`, `usa:reset`. Properties: `at` (the tray the print is in, −1 before), `elapsed`
 * (seconds in this tray), `finished`; methods `move()`, `reset()`.
 */
export interface UsaProcessTraysElement extends UsaElement {
  readonly at: number;
  readonly elapsed: number;
  readonly finished: boolean;
  move(): boolean;
  reset(): void;
}

export function defineProcessTrays(tag = 'usa-process-trays'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class ProcessTrays extends Base {
    static get observedAttributes(): string[] {
      return ['trays', 'speed', 'label', 'disabled', 'haptics'];
    }
    private _api: { at: () => number; s: () => number; fin: () => boolean; move: () => boolean; reset: () => void } | null = null;
    get at(): number {
      return this._api?.at() ?? -1;
    }
    get elapsed(): number {
      return this._api?.s() ?? 0;
    }
    get finished(): boolean {
      return this._api?.fin() ?? false;
    }
    move(): boolean {
      return this._api?.move() ?? false;
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Processing trays');
      const trays = parseTrays(this.str('trays', ''));
      const speed = fclamp(this.num('speed', 10), 0.1, 100);
      let at = -1, s = 0, finished = false, timer = 0, last = 0, dev = 0;
      const root = el('div', 'usa-dark usa-process-trays');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const line = el('div', 'usa-process-trays-line');
      line.setAttribute('role', 'list');
      line.setAttribute('aria-label', label);
      const print = el('span', 'usa-process-trays-print');
      print.setAttribute('aria-hidden', 'true');
      const cells = trays.map((t) => {
        const c = el('div', 'usa-process-trays-tray');
        c.setAttribute('role', 'listitem');
        c.append(el('span', '', `${t.name} · ${mmss(t.s)}`));
        line.append(c);
        return c;
      });
      const time = el('div', 'usa-process-trays-time');
      time.setAttribute('aria-hidden', 'true');
      const row = el('div', 'usa-dark-row');
      const moveBtn = el('button', 'usa-dark-btn usa-process-trays-move') as HTMLButtonElement;
      const resetBtn = el('button', 'usa-dark-btn usa-process-trays-reset', 'Reset') as HTMLButtonElement;
      for (const b of [moveBtn, resetBtn]) {
        b.type = 'button';
        b.disabled = disabled;
      }
      row.append(moveBtn, resetBtn);
      const read = el('span', 'usa-dark-read');
      const status = liveNote();
      root.append(line, time, row, read, status);
      this.append(root);

      const img = fieldFollow(this, (x) => print.style.setProperty('--img', String(Math.round(x * 1000) / 1000)), 0);
      const ready = () => at >= 0 && s >= trays[at].s;
      const draw = () => {
        cells.forEach((c, i) => {
          if (i === at) c.setAttribute('aria-current', 'step');
          else c.removeAttribute('aria-current');
          c.toggleAttribute('data-done', i < at || (finished && i === trays.length - 1) || (i === at && ready()));
          c.setAttribute('aria-label', `${trays[i].name}, ${mmss(trays[i].s)}${i < at || finished ? ', done' : i === at ? `, ${mmss(s)} in` : ''}`);
        });
        if (at >= 0 && !finished && print.parentElement !== cells[at]) cells[at].append(print);
        if (at < 0) print.remove();
        time.textContent = at < 0 ? '0:00' : finished ? 'Done' : `${mmss(s)} / ${mmss(trays[at].s)}`;
        const last2 = at === trays.length - 1;
        moveBtn.textContent = at < 0 ? 'Put the print in' : last2 ? 'Take it out' : 'Move on';
        const can = !finished && (at < 0 || ready());
        moveBtn.toggleAttribute('aria-disabled', !can && !disabled);
        if (!can && !disabled) moveBtn.setAttribute('aria-disabled', 'true');
        resetBtn.disabled = disabled || (at < 0 && !finished);
        read.textContent = finished ? 'Print finished' : at < 0 ? `${trays.length} trays, ${mmss(trays.reduce((a, t) => a + t.s, 0))} in all` : ready() ? `${trays[at].name}: time is up` : `${trays[at].name}: ${mmss(trays[at].s - s)} to go`;
        root.toggleAttribute('data-finished', finished);
      };
      const clear = () => {
        if (timer) clearTimeout(timer);
        timer = 0;
      };
      const run = () => {
        const now = Date.now();
        const was = ready();
        s = Math.min(trays[at].s, bathAfter(s, now - last, speed));
        last = now;
        if (at === 0) {
          dev = imageUp(s, trays[0].s);
          img.to(this.reduced ? Math.floor(dev * 4) / 4 : dev);
        }
        if (!was && ready()) {
          clear();
          draw();
          tick(this, [8, 30, 8]);
          status.textContent = `${trays[at].name}: time is up`;
          this.emit('ready', { tray: at, name: trays[at].name });
          return;
        }
        draw();
        timer = window.setTimeout(run, 100);
      };
      const move = (): boolean => {
        if (disabled || finished || (at >= 0 && !ready())) return false;
        clear();
        if (at === trays.length - 1) {
          finished = true;
          draw();
          tick(this, [10, 30, 14]);
          status.textContent = `${label}: print finished`;
          this.emit('finish', {});
          return true;
        }
        at++;
        s = 0;
        last = Date.now();
        timer = window.setTimeout(run, 100);
        draw();
        tick(this, 8);
        status.textContent = `In the ${trays[at].name.toLowerCase()}`;
        this.emit('move', { tray: at, name: trays[at].name });
        return true;
      };
      const reset = () => {
        if (disabled) return;
        clear();
        at = -1;
        s = 0;
        dev = 0;
        finished = false;
        img.set(0);
        draw();
        status.textContent = `${label}: empty`;
        this.emit('reset', {});
      };
      this._api = { at: () => at, s: () => s, fin: () => finished, move, reset };
      draw();

      fieldPress(this, '.usa-dark-btn');
      this.listen(moveBtn, 'click', move);
      this.listen(resetBtn, 'click', () => {
        reset();
        moveBtn.focus();
      });
      this.onCleanup(() => {
        clear();
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'dark-kit-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
