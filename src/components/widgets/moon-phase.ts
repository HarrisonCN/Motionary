import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { linkQuietBreath, moonAge, moonLit, moonPhaseName, moonShadePath, nextMoon, qSvg } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

const DAY = 86400000;
const RANGE = 3650;

/**
 * The moon tonight, or on any night you like. It works out the moon's age from the length of the lunar month and a
 * known new moon, draws the lit part with the terminator where it falls, and says the phase, how much is lit and when
 * the next full and new moons are (good to a day or so; it is an average month, not an almanac). Drag across the moon,
 * or use the arrow keys (a day), Page Up and Page Down (a week) and Home (back to today), to move through the days.
 * The soft glow around it follows the page breath (18) or its own lap. Under reduced motion the glow is still.
 *
 * Attributes: `date` (an ISO date or date-time to show, else now), `locale` (for the dates, the page's language),
 * `breath` (`auto`, `page` or `own`), `label` (Moon), `disabled`. Colours `--usa-moon-phase-light`,
 * `--usa-moon-phase-dark`.
 * Events: `usa:change` ({ date, age, lit, phase }) when the day moves. Properties: `date` (a Date, settable), `age`,
 * `lit`, `phase`.
 */
export interface UsaMoonPhaseElement extends UsaElement {
  date: Date;
  readonly age: number;
  readonly lit: number;
  readonly phase: string;
}

export function defineMoonPhase(tag = 'usa-moon-phase'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class MoonPhase extends Base {
    static get observedAttributes(): string[] {
      return ['date', 'locale', 'breath', 'label', 'disabled'];
    }
    private _api: { at: () => number; set: (t: number, emit: boolean) => void } | null = null;
    private _start(): number {
      const d = Date.parse(this.str('date', ''));
      return Number.isFinite(d) ? d : Date.now();
    }
    get date(): Date {
      return new Date(this._api?.at() ?? this._start());
    }
    set date(d: Date) {
      const t = +new Date(d as Date);
      if (!Number.isFinite(t)) return;
      if (this._api) this._api.set(t, false);
      else this.setAttribute('date', new Date(t).toISOString());
    }
    get age(): number {
      return moonAge(this.date);
    }
    get lit(): number {
      return moonLit(this.age);
    }
    get phase(): string {
      return moonPhaseName(this.age);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Moon');
      const locale = this.str('locale', '') || document.documentElement.lang || undefined;
      const today = this._start();
      let at = today;

      const root = make('div', 'usa-quiet usa-moon');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const disc = make('div', 'usa-moon-disc');
      disc.setAttribute('role', 'slider');
      disc.setAttribute('aria-label', label);
      // days from the start date, ten years either way
      disc.setAttribute('aria-valuemin', String(-RANGE));
      disc.setAttribute('aria-valuemax', String(RANGE));
      disc.tabIndex = disabled ? -1 : 0;
      if (disabled) disc.setAttribute('aria-disabled', 'true');
      const halo = make('span', 'usa-moon-halo');
      halo.setAttribute('aria-hidden', 'true');
      const svg = qSvg('svg', { class: 'usa-moon-svg', viewBox: '-54 -54 108 108', 'aria-hidden': 'true' });
      const dark = qSvg('circle', { class: 'usa-moon-dark', r: 50 });
      const lit = qSvg('path', { class: 'usa-moon-lit', d: '' });
      svg.append(dark, lit);
      disc.append(halo, svg);
      const name = make('div', 'usa-moon-name');
      const when = make('div', 'usa-quiet-note');
      const facts = make('dl', 'usa-moon-facts');
      const dd: Record<string, HTMLElement> = {};
      for (const k of ['Lit', 'Age', 'Next full', 'Next new']) {
        facts.append(make('dt', '', k));
        facts.append((dd[k] = make('dd', 'usa-quiet-mono')));
      }
      root.append(disc, name, when, facts);
      this.append(root);
      linkQuietBreath(this, root, 6000);

      const fmt = (t: number) => {
        try {
          return new Date(t).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: new Date(t).getFullYear() === new Date(at).getFullYear() ? undefined : 'numeric' });
        } catch {
          return new Date(t).toISOString().slice(0, 10);
        }
      };
      const draw = () => {
        const age = moonAge(at);
        const pct = Math.round(moonLit(age) * 100);
        const phase = moonPhaseName(age);
        lit.setAttribute('d', moonShadePath(age, 50));
        name.textContent = phase;
        const days = Math.round((at - today) / DAY);
        when.textContent = days === 0 ? 'Today' : `${fmt(at)} (${days > 0 ? '+' : ''}${days} ${Math.abs(days) === 1 ? 'day' : 'days'})`;
        dd['Lit'].textContent = `${pct}%`;
        dd['Age'].textContent = `${age.toFixed(1)} days`;
        dd['Next full'].textContent = fmt(nextMoon(at, 0.5));
        dd['Next new'].textContent = fmt(nextMoon(at, 0));
        disc.setAttribute('aria-valuenow', String(days));
        disc.setAttribute('aria-valuetext', `${days === 0 ? 'Today' : fmt(at)}: ${phase}, ${pct}% lit`);
      };
      const set = (t: number, emit: boolean) => {
        if (!Number.isFinite(t)) return;
        t = Math.min(today + RANGE * DAY, Math.max(today - RANGE * DAY, t));
        if (t === at) return;
        at = t;
        draw();
        if (emit) {
          tick(this, 3);
          const age = moonAge(at);
          this.emit('change', { date: new Date(at).toISOString(), age, lit: moonLit(age), phase: moonPhaseName(age) });
        }
      };
      this._api = { at: () => at, set };
      draw();

      this.listen(disc, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const by: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 };
        let t: number | null = null;
        if (e.key in by) t = at + by[e.key] * DAY;
        else if (e.key === 'Home') t = today;
        if (t === null) return;
        e.preventDefault();
        set(t, true);
      });
      // drag across the moon: 8 px a day
      let down: { x: number; t: number } | null = null;
      this.listen(disc, 'pointerdown', (e: PointerEvent) => {
        if (disabled || e.button > 0) return;
        down = { x: e.clientX, t: at };
        disc.setPointerCapture?.(e.pointerId);
        disc.focus({ preventScroll: true });
      });
      this.listen(disc, 'pointermove', (e: PointerEvent) => {
        if (!down) return;
        set(down.t + Math.round((e.clientX - down.x) / 8) * DAY, true);
      });
      const up = () => (down = null);
      this.listen(disc, 'pointerup', up);
      this.listen(disc, 'pointercancel', up);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
