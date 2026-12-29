import { raf as sraf, caf as scaf } from '../offscreen';
import { defineElement, type UsaElement } from '../base';
import { clampN, part } from './shared';
import css from './meters.css?raw';

/**
 * 6.4 meters: `<usa-progress-ring>` and `<usa-odometer>`.
 *
 * `<usa-progress-ring value="64" max="100">` — a ring, `bar` or `semi`
 * (semicircle gauge) `variant`; the arc eases (with a little overshoot) to
 * each new value while the centre label counts; `gradient="#a,#b"`;
 * no `value` = indeterminate (spinning arc). `role="progressbar"`.
 * Event `usa:complete` when it reaches max.
 *
 * `<usa-odometer value="1234">` — rolling digit wheels: every digit column
 * spins to its new digit (lower digits travel further), columns slide in /
 * out when the length changes; `locale` grouping via Intl.NumberFormat,
 * `decimals`, `prefix` / `suffix`, `duration`. The accessible name is the
 * formatted number.
 *
 * Reduced motion: values switch without animation.
 *
 * 18.11 redo of `<usa-progress-ring>` (to "The bar" in docs/design-spec.md): the arc moves on a spring (about 4 %
 * overshoot) instead of an ease-out-back curve, and a new value caught mid-flight carries on from where the arc is and
 * how fast it is going, so it never jumps. The number counts on the same spring, so it stays with the arc (it never
 * reads past the target), set in tabular figures with a smaller per-cent sign. The default colour is the Motionary
 * cobalt; tags, attributes, events and CSS variables are unchanged.
 */
export interface UsaProgressRingElement extends UsaElement {
  value: number | null;
  max: number;
}
export interface UsaOdometerElement extends UsaElement {
  value: number;
  readonly text: string;
}

export const PROGRESS_VARIANTS = ['ring', 'bar', 'semi'] as const;

/**
 * The arc's spring as a function of time: where a damped spring (damping ratio 0.72) started at 0 with speed `v0`
 * (in units of the whole move per second) is at `t` seconds of a move that takes `dur` seconds, 0 → 1. Settles at 1;
 * a move that is caught mid-flight passes its speed on as `v0`.
 */
export function ringSpring(t: number, dur: number, v0 = 0): number {
  const zeta = 0.72;
  const w = 7.2 / Math.max(0.05, dur); // natural frequency: settled to ~0.1 % by the end of `dur`
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const e = Math.exp(-zeta * w * t);
  // x(t) = 1 - e^(-ζωt) (cos ωd t + ((ζω - v0) / ωd) sin ωd t), from x(0) = 0, x'(0) = v0
  return 1 - e * (Math.cos(wd * t) + ((zeta * w - v0) / wd) * Math.sin(wd * t));
}
/** The spring's speed (same units as `ringSpring`'s `v0`). */
export function ringSpringV(t: number, dur: number, v0 = 0): number {
  const h = 1e-4;
  return (ringSpring(t + h, dur, v0) - ringSpring(Math.max(0, t - h), dur, v0)) / (t > h ? 2 * h : h);
}
const NS = 'http://www.w3.org/2000/svg';

export function defineProgressRing(tag = 'usa-progress-ring'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaProgressRing extends Base {
        static get observedAttributes(): string[] {
          return ['variant', 'value', 'max', 'gradient', 'no-label', 'duration'];
        }
        private _shown = 0;
        private _now = 0; // where the arc is drawn now (fraction), and how fast it is going (fraction / s)
        private _vel = 0;
        private _arc: SVGPathElement | SVGCircleElement | HTMLElement | null = null;
        private _label: HTMLElement | null = null;
        private _len = 1;
        private _raf = 0;

        get value(): number | null {
          return this.hasAttribute('value') ? this.num('value', 0) : null;
        }
        set value(v: number | null) {
          if (v === null) this.removeAttribute('value');
          else this.setAttribute('value', String(v));
        }
        get max(): number {
          return Math.max(1e-9, this.num('max', 100));
        }
        set max(v: number) {
          this.setAttribute('max', String(v));
        }

        changed(name: string): void {
          if (name === 'value' && this._arc) return this.update();
          super.changed(name);
        }

        mount(): void {
          const v = this.str('variant', 'ring');
          const variant = (PROGRESS_VARIANTS as readonly string[]).includes(v) ? v : 'ring';
          this.dataset.variant = variant;
          this.setAttribute('role', 'progressbar');
          this.setAttribute('aria-valuemin', '0');
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          const stops = this.str('gradient', '').split(',').map((s) => s.trim()).filter(Boolean);
          const gid = `usa-pr-${Math.random().toString(36).slice(2, 8)}`;
          if (variant === 'bar') {
            const track = part('div', 'usa-pr-track');
            const fill = part('div', 'usa-pr-fill');
            if (stops.length) fill.style.background = `linear-gradient(90deg,${stops.join(',')})`;
            track.append(fill);
            this.append(track);
            this._arc = fill;
          } else {
            const svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('data-usa-part', '');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('class', 'usa-pr-svg');
            svg.setAttribute('width', '100%');
            svg.setAttribute('height', '100%');
            const semi = variant === 'semi';
            svg.setAttribute('viewBox', semi ? '0 0 100 56' : '0 0 100 100');
            const d = semi ? 'M 8 50 A 42 42 0 0 1 92 50' : 'M 50 8 A 42 42 0 1 1 49.99 8';
            const grad = stops.length ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${stops.length > 1 ? i / (stops.length - 1) : 0}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` : '';
            svg.innerHTML = `${grad}<path class="usa-pr-track" d="${d}"/><path class="usa-pr-arc" d="${d}"${stops.length ? ` stroke="url(#${gid})"` : ''}/>`;
            this.append(svg);
            this._arc = svg.querySelector('.usa-pr-arc');
            this._len = semi ? Math.PI * 42 : Math.PI * 2 * 42;
            (this._arc as SVGPathElement).style.strokeDasharray = `${this._len}`;
            (this._arc as SVGPathElement).style.strokeDashoffset = `${this._len}`;
          }
          this._label = part('span', 'usa-pr-label', { 'aria-hidden': 'true' });
          if (this.flag('no-label')) this._label.hidden = true;
          this.append(this._label);
          this._shown = 0;
          this._now = 0;
          this._vel = 0;
          this.onCleanup(() => {
            if (this._raf && typeof cancelAnimationFrame === 'function') scaf(this._raf);
          });
          this.update();
        }

        private paint(frac: number): void {
          const f = clampN(frac, 0, 1.08);
          if (this._arc instanceof HTMLElement) this._arc.style.transform = `scaleX(${Math.min(1, f)})`;
          else if (this._arc) (this._arc as SVGPathElement).style.strokeDashoffset = `${(this._len * (1 - Math.min(1, f))).toFixed(2)}`;
        }

        private update(): void {
          const v = this.value;
          const max = this.max;
          this.setAttribute('aria-valuemax', String(max));
          this.toggleAttribute('data-indeterminate', v === null);
          if (v === null) {
            this.removeAttribute('aria-valuenow');
            if (this._label) this._label.textContent = '';
            this.paint(0.28);
            return;
          }
          const target = clampN(v, 0, max) / max;
          this.setAttribute('aria-valuenow', String(clampN(v, 0, max)));
          const prev = this._shown;
          this._shown = target;
          // the number and a smaller per-cent sign (textContent stays "25%")
          const label = (f: number) => {
            const el = this._label;
            if (!el) return;
            const n = String(Math.round(clampN(f, 0, 1) * 100));
            let val = el.firstElementChild as HTMLElement | null;
            if (!val || !val.classList.contains('usa-pr-val') || val.firstChild?.nodeType !== 3) {
              el.textContent = '';
              val = part('span', 'usa-pr-val');
              val.append(document.createTextNode(n), part('span', 'usa-pr-pct', {}, '%'));
              el.append(val);
            } else if (val.firstChild!.textContent !== n) val.firstChild!.textContent = n;
          };
          if (this._raf && typeof cancelAnimationFrame === 'function') scaf(this._raf);
          this._raf = 0;
          if (this.reduced || typeof requestAnimationFrame !== 'function') {
            this._now = target;
            this._vel = 0;
            this.paint(target);
            label(target);
          } else {
            // carry on from where the arc is now and how fast it moves, so a new value mid-flight never jumps
            const from = this._now;
            const span = target - from;
            const dur = Math.max(60, this.num('duration', 900)) / 1000;
            const v0 = Math.abs(span) > 1e-6 ? this._vel / span : 0;
            const t0 = performance.now();
            const step = (now: number) => {
              const t = Math.max(0, (now - t0) / 1000);
              const k = t / dur;
              if (k >= 1 || Math.abs(span) < 1e-6) {
                this._now = target;
                this._vel = 0;
                this.paint(target);
                label(target);
                this._raf = 0;
                return;
              }
              const x = ringSpring(t, dur, v0);
              this._now = from + span * x;
              this._vel = span * ringSpringV(t, dur, v0);
              this.paint(this._now);
              // the number rides the same spring but never reads past where it is going
              label(span >= 0 ? Math.min(target, this._now) : Math.max(target, this._now));
              this._raf = sraf(step, this);
            };
            this._raf = sraf(step, this);
          }
          if (target >= 1 && prev < 1) this.emit('complete', { value: v });
        }
      }
      return UsaProgressRing as unknown as CustomElementConstructor;
    },
    { id: 'meters', text: css }
  );
}

export function defineOdometer(tag = 'usa-odometer'): CustomElementConstructor | undefined {
  return defineElement(
    tag,
    (Base) => {
      class UsaOdometer extends Base {
        static get observedAttributes(): string[] {
          return ['value', 'locale', 'decimals', 'prefix', 'suffix', 'duration'];
        }
        private _row: HTMLElement | null = null;
        private _text = '';

        get value(): number {
          return this.num('value', 0);
        }
        set value(v: number) {
          this.setAttribute('value', String(v));
        }
        get text(): string {
          return this._text;
        }

        changed(name: string): void {
          if (name === 'value' && this._row) return this.render(true);
          super.changed(name);
        }

        mount(): void {
          this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
          this._row = part('span', 'usa-odo-row', { 'aria-hidden': 'true' });
          this.append(this._row);
          this.setAttribute('role', 'img');
          this._text = '';
          this.render(false);
        }

        private format(): string {
          const d = Math.max(0, Math.min(6, Math.round(this.num('decimals', 0))));
          let s: string;
          try {
            s = new Intl.NumberFormat(this.str('locale', '') || undefined, { minimumFractionDigits: d, maximumFractionDigits: d }).format(this.value);
          } catch {
            s = this.value.toFixed(d);
          }
          return `${this.str('prefix', '')}${s}${this.str('suffix', '')}`;
        }

        private column(ch: string): HTMLElement {
          const isDigit = /\d/.test(ch);
          const col = part('span', isDigit ? 'usa-odo-col' : 'usa-odo-sym');
          if (isDigit) {
            const strip = document.createElement('span');
            strip.className = 'usa-odo-strip';
            strip.textContent = '01234567890123456789'.split('').join('\n');
            col.append(strip);
            col.dataset.d = ch;
            strip.style.transform = `translateY(${-Number(ch) * 5}%)`;
          } else col.textContent = ch;
          return col;
        }

        private render(animate: boolean): void {
          const row = this._row;
          if (!row) return;
          const next = this.format();
          this._text = next;
          this.setAttribute('aria-label', next);
          const anim = animate && !this.reduced;
          const dur = this.num('duration', 1100);
          const chars = next.split('');
          const old = Array.from(row.children) as HTMLElement[];
          const off = chars.length - old.length; // right-aligned: digits keep their place value
          const fresh = new Set<HTMLElement>();
          const cols = chars.map((ch, i) => {
            const o = old[i - off];
            const digit = /\d/.test(ch);
            if (o && digit && o.dataset.d !== undefined) return o;
            if (o && !digit && o.dataset.d === undefined) {
              o.textContent = ch;
              return o;
            }
            const c = this.column(ch);
            fresh.add(c);
            return c;
          });
          row.replaceChildren(...cols);
          cols.forEach((c, i) => {
            if (fresh.has(c)) {
              if (anim) this.motion(c, [{ opacity: 0, transform: 'translateY(-60%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
              return;
            }
            if (c.dataset.d === undefined) return;
            const to = Number(chars[i]);
            const from = Number(c.dataset.d);
            c.dataset.d = String(to);
            const strip = c.firstElementChild as HTMLElement;
            strip.style.transform = `translateY(${-to * 5}%)`;
            if (!anim || from === to) return;
            const end = to >= from ? -to * 5 : -(to + 10) * 5; // always roll forward
            const place = cols.length - i;
            this.motion(strip, [{ transform: `translateY(${-from * 5}%)` }, { transform: `translateY(${end}%)` }], { duration: Math.max(400, dur - place * 60), easing: 'cubic-bezier(.2,.9,.25,1.04)' });
          });
        }
      }
      return UsaOdometer as unknown as CustomElementConstructor;
    },
    { id: 'meters', text: css }
  );
}
