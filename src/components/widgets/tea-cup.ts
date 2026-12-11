import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { linkQuietBreath, sipWord, steamLevel, steepShade, teaTemp, TEAS } from './quiet-kit-34';
import css from './quiet-kit-34.css?raw';

/**
 * A cup of tea, made properly. Pick the tea and pour: the water goes in at that tea's temperature (80 °C for green,
 * 95 °C for black, from common brewing guides), the cup colours as it steeps and it tells you when the steeping
 * time is up. Then it cools the way a real cup does (Newton's cooling toward the room), the steam thins as it goes, and
 * the read-out says whether it is scalding, hot, just right, warm or cold. Sip takes a fifth of the cup. `speed` runs
 * the clock faster for a demo. The steam drifts on the page breath (18) or its own lap; the tea keeps real time.
 * Under reduced motion the steam is still and fades with the heat.
 *
 * Attributes: `tea` (green, white, oolong, black or herbal; black), `room` (°C, 21), `speed` (1), `breath` (`auto`,
 * `page` or `own`), `label` (Tea), `disabled`, `haptics`. Colours `--usa-tea-cup-china`.
 * Events: `usa:pour` ({ tea, temp }), `usa:steeped` ({ tea, seconds }), `usa:sip` ({ temp, word, level }),
 * `usa:cool` ({ temp }) when it drops below 35 °C. Properties: `temp`, `level` (0–1), `tea`. Methods: `pour()`,
 * `sip()`.
 */
export interface UsaTeaCupElement extends UsaElement {
  readonly temp: number;
  readonly level: number;
  readonly tea: string;
  pour(): void;
  sip(): void;
}

export function defineTeaCup(tag = 'usa-tea-cup'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TeaCup extends Base {
    static get observedAttributes(): string[] {
      return ['tea', 'room', 'speed', 'breath', 'label', 'disabled', 'haptics'];
    }
    private _api: { temp: () => number; level: () => number; tea: () => string; pour: () => void; sip: () => void } | null = null;
    get temp(): number {
      return this._api?.temp() ?? this.num('room', 21);
    }
    get level(): number {
      return this._api?.level() ?? 0;
    }
    get tea(): string {
      return this._api?.tea() ?? this.str('tea', 'black');
    }
    pour(): void {
      this._api?.pour();
    }
    sip(): void {
      this._api?.sip();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const room = this.num('room', 21);
      const speed = Math.min(600, Math.max(0.1, this.num('speed', 1)));
      const label = this.str('label', 'Tea');
      const pick = (k: string) => (k in TEAS ? k : 'black');
      let kind = pick(this.str('tea', 'black').trim().toLowerCase());
      let level = 0;
      let poured: number | null = null; // when it was poured (ms), null when the cup is empty
      let steeped = false;
      let cooled = false;
      let temp = room;

      const root = make('div', 'usa-quiet usa-tea');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const stage = make('div', 'usa-tea-stage');
      stage.setAttribute('aria-hidden', 'true');
      const steam = make('span', 'usa-tea-steam');
      steam.append(make('i'), make('i'), make('i'));
      const saucer = make('span', 'usa-tea-saucer');
      const handle = make('span', 'usa-tea-handle');
      const cup = make('span', 'usa-tea-cup');
      const liquid = make('span', 'usa-tea-liquid');
      cup.append(liquid);
      stage.append(saucer, handle, cup, steam);
      const teas = make('div', 'usa-quiet-row');
      teas.setAttribute('role', 'radiogroup');
      teas.setAttribute('aria-label', 'Tea');
      const radios = Object.entries(TEAS).map(([k, t]) => {
        const b = make('button', 'usa-quiet-pill', t.name) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.key = k;
        b.setAttribute('aria-label', `${t.name}, ${t.temp} °C, ${Math.round(t.steep / 60 * 10) / 10} min`);
        if (disabled) b.disabled = true;
        teas.append(b);
        return b;
      });
      const read = make('div', 'usa-tea-read');
      const tempEl = make('span', 'usa-tea-temp usa-quiet-mono');
      const word = make('span', 'usa-quiet-note');
      read.append(tempEl, word);
      const acts = make('div', 'usa-quiet-row');
      const pourBtn = make('button', 'usa-quiet-pill', 'Pour') as HTMLButtonElement;
      const sipBtn = make('button', 'usa-quiet-pill', 'Sip') as HTMLButtonElement;
      pourBtn.type = sipBtn.type = 'button';
      if (disabled) pourBtn.disabled = true;
      acts.append(pourBtn, sipBtn);
      const status = make('output', 'usa-quiet-sr');
      status.setAttribute('aria-live', 'polite');
      root.append(stage, teas, read, acts, status);
      this.append(root);
      linkQuietBreath(this, root, 4000);

      const tea = () => TEAS[kind];
      const minutes = () => (poured === null ? 0 : ((performance.now() - poured) * speed) / 60000);
      const draw = () => {
        const t = tea();
        const m = minutes();
        temp = poured !== null ? teaTemp(t.temp, room, m) : room;
        const shade = poured !== null ? steepShade(m * 60, t.steep) : 0;
        root.style.setProperty('--tea', t.color);
        root.style.setProperty('--shade', String(shade));
        root.style.setProperty('--level', String(level));
        root.style.setProperty('--steam', String(level > 0 ? steamLevel(temp) : 0));
        radios.forEach((b) => {
          const on = b.dataset.key === kind;
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
        });
        if (!level) {
          tempEl.textContent = '—';
          word.textContent = `${t.name}: ${t.temp} °C, ${Math.round((t.steep / 60) * 10) / 10} min`;
        } else {
          tempEl.textContent = `${Math.round(temp)} °C`;
          const left = Math.ceil(t.steep - m * 60);
          word.textContent = !steeped && left > 0 ? `Steeping, ${left} s` : sipWord(temp);
        }
        sipBtn.disabled = disabled || level <= 0;
        pourBtn.textContent = level > 0 ? 'Pour again' : 'Pour';
      };
      const step = () => {
        if (poured === null) return;
        draw();
        const t = tea();
        if (!steeped && minutes() * 60 >= t.steep) {
          steeped = true;
          status.textContent = `${t.name} tea is ready`;
          this.emit('steeped', { tea: kind, seconds: t.steep });
          tick(this, 8);
        }
        if (!cooled && temp < 35) {
          cooled = true;
          status.textContent = 'The tea has gone cold';
          this.emit('cool', { temp: Math.round(temp) });
        }
      };
      const timer = window.setInterval(step, 500);
      const pour = () => {
        if (disabled) return;
        level = 1;
        poured = performance.now();
        steeped = false;
        cooled = false;
        draw();
        tick(this, 6);
        status.textContent = `Poured ${tea().name.toLowerCase()} tea at ${tea().temp} °C`;
        this.emit('pour', { tea: kind, temp: tea().temp });
      };
      const sip = () => {
        if (disabled || level <= 0) return;
        temp = teaTemp(tea().temp, room, minutes());
        level = Math.max(0, Math.round((level - 0.2) * 100) / 100);
        if (level === 0) poured = null;
        const w = sipWord(temp);
        const at = Math.round(temp);
        draw();
        tick(this, 3);
        status.textContent = level === 0 ? 'All gone' : `Sip: ${w}`;
        this.emit('sip', { temp: at, word: w, level });
      };
      this._api = { temp: () => temp, level: () => level, tea: () => kind, pour, sip };
      draw();

      this.listen(pourBtn, 'click', pour);
      this.listen(sipBtn, 'click', sip);
      const choose = (b: HTMLButtonElement) => {
        kind = pick(b.dataset.key || 'black');
        // a new tea needs a fresh cup
        level = 0;
        poured = null;
        draw();
        b.focus();
      };
      radios.forEach((b) => this.listen(b, 'click', () => choose(b)));
      this.listen(teas, 'keydown', (e: KeyboardEvent) => {
        const i = radios.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        const by: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!(e.key in by)) return;
        e.preventDefault();
        choose(radios[(i + by[e.key] + radios.length) % radios.length]);
      });

      this.onCleanup(() => {
        clearInterval(timer);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'quiet-kit-34', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
