import { defineElement, type UsaElement } from '../base';
import { ownChildren, clampN } from './shared';
import css from './stepper.css?raw';

/**
 * `<usa-stepper>` (6.7) — a step indicator / wizard. Each child is a step
 * (its text is the label). `value` is the current step (0-based); finished
 * steps pop a check mark, the connecting rail fills toward the current step
 * and the current step pulses once. `orientation="vertical"` stacks the
 * steps. `next()` / `prev()` / `value`; event `usa:change` (`{ value }`).
 * The list is an ordered list with `aria-current="step"`. Reduced motion: no
 * pop or pulse, the rail jumps.
 *
 * 18.11 redo (to "The bar" in docs/design-spec.md): one idea, ink that runs along the rail and into the next step.
 * The rail fills on a sampled spring (a slight overshoot, then it settles) and the step it reaches lights only when the
 * ink gets there; the finished step's check draws itself as the ink leaves it. Lit dots from the top left, cobalt by
 * default, tabular step numbers. Tags, attributes, events and CSS variables are unchanged.
 */
export interface UsaStepperElement extends UsaElement {
  value: number;
  readonly steps: HTMLElement[];
  next(): void;
  prev(): void;
}

/** Positions of a damped spring from 0 to 1 at `n` even steps (ζ ≈ .78, so it passes 1 by about 2% and settles). */
export function stepperSpring(n = 14, zeta = 0.78): number[] {
  const out: number[] = [];
  const w = 9.5; // rad over the whole run
  const wd = w * Math.sqrt(1 - zeta * zeta);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
  }
  return out;
}
/** When (0..1 of the run) the spring first reaches `p` of the way. */
export function stepperArrival(p = 0.92, n = 60): number {
  const k = stepperSpring(n);
  const i = k.findIndex((v) => v >= p);
  return i < 0 ? 1 : i / n;
}
/** One run of the ink along the rail, ms. */
const RUN = 640;
const C = 'var(--usa-st-c)';
const mix = (p: number) => `color-mix(in srgb,var(--usa-st-c) ${p}%,transparent)`;

export function defineStepper(tag = 'usa-stepper'): CustomElementConstructor | undefined {
  // contract-exempt: attr-unobserved(value) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
  return defineElement(
    tag,
    (Base) => {
      class UsaStepper extends Base {
        static get observedAttributes(): string[] {
          return ['orientation', 'label', 'clickable'];
        }
        private _steps: HTMLElement[] = [];
        private _v = 0;
        private _fill: HTMLElement | null = null;

        get steps(): HTMLElement[] {
          return this._steps;
        }
        get value(): number {
          return this._v;
        }
        set value(v: number) {
          this.go(v);
        }

        mount(): void {
          this.dataset.orientation = this.str('orientation', 'horizontal') === 'vertical' ? 'vertical' : 'horizontal';
          this.setAttribute('role', 'list');
          if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.str('label', 'Progress'));
          this._steps = ownChildren(this);
          if (!this.querySelector(':scope > .usa-st-rail')) {
            const rail = document.createElement('span');
            rail.className = 'usa-st-rail';
            rail.setAttribute('data-usa-part', '');
            rail.setAttribute('aria-hidden', 'true');
            rail.innerHTML = '<span class="usa-st-fill"></span>';
            this.prepend(rail);
          }
          this._fill = this.querySelector('.usa-st-fill');
          this._steps.forEach((s, i) => {
            s.classList.add('usa-st-step');
            s.setAttribute('role', 'listitem');
            s.style.setProperty('--usa-st-i', String(i));
            if (!s.querySelector(':scope > .usa-st-dot')) {
              const d = document.createElement('span');
              d.className = 'usa-st-dot';
              d.setAttribute('aria-hidden', 'true');
              d.setAttribute('data-usa-part', '');
              d.innerHTML = `<span class="usa-st-num">${i + 1}</span><svg class="usa-st-check" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.8"/></svg>`;
              s.prepend(d);
            }
            if (s.hasAttribute('data-clickable') || this.flag('clickable')) {
              this.listen(s, 'click', () => this.go(i));
              // 13.1.0: clickable steps are keyboard reachable — in the tab order, Enter / Space go to the step
              if (!s.hasAttribute('tabindex')) {
                s.tabIndex = 0;
                this.onCleanup(() => s.removeAttribute('tabindex'));
              }
              this.listen(s, 'keydown', (e: KeyboardEvent) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                this.go(i);
              });
            }
          });
          this._v = clampN(this.num('value', 0) | 0, 0, Math.max(0, this._steps.length - 1));
          this.sync(-1);
        }

        private sync(prev: number): void {
          const n = this._steps.length;
          this._steps.forEach((s, i) => {
            s.toggleAttribute('data-done', i < this._v);
            s.toggleAttribute('data-current', i === this._v);
            if (i === this._v) s.setAttribute('aria-current', 'step');
            else s.removeAttribute('aria-current');
          });
          const pct = n > 1 ? (this._v / (n - 1)) * 100 : 0;
          this.style.setProperty('--usa-st-p', pct.toFixed(2) + '%');
          if (prev < 0 || this.reduced) return;
          // the ink runs from the old fill to the new one on a sampled spring
          const from = n > 1 ? prev / (n - 1) : 0;
          const to = n > 1 ? this._v / (n - 1) : 0;
          const vertical = this.dataset.orientation === 'vertical';
          if (this._fill && from !== to) {
            const axis = vertical ? 'scaleY' : 'scaleX';
            this.motion(
              this._fill,
              stepperSpring().map((k) => ({ transform: `${axis}(${(from + (to - from) * k).toFixed(4)})` })),
              { duration: RUN, easing: 'linear' }
            );
          }
          // the step lights when the ink reaches it (going back, at once)
          const arrive = this._v > prev ? Math.round(RUN * stepperArrival()) : 0;
          const cur = this._steps[this._v]?.querySelector('.usa-st-dot');
          if (cur)
            this.motion(
              cur,
              [
                { transform: 'scale(1)', boxShadow: `inset 0 0 0 0 ${C}, 0 0 0 0 ${mix(34)}, 0 2px 6px -2px ${mix(0)}` },
                { transform: 'scale(1.09)', boxShadow: `inset 0 0 0 2px ${C}, 0 0 0 7px ${mix(10)}, 0 2px 6px -2px ${mix(45)}`, offset: 0.3 },
                { transform: 'scale(.98)', offset: 0.62 },
                { transform: 'scale(1)', boxShadow: `inset 0 0 0 2px ${C}, 0 0 0 4px ${mix(12)}, 0 2px 6px -2px ${mix(45)}` },
              ],
              { duration: 560, delay: arrive, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }
            );
          if (this._v > prev) {
            const done = this._steps[prev]?.querySelector('.usa-st-check');
            if (done) this.motion(done, [{ strokeDashoffset: 20, transform: 'scale(.6)' }, { strokeDashoffset: 0, transform: 'scale(1.06)', offset: 0.7 }, { strokeDashoffset: 0, transform: 'scale(1)' }], { duration: 420, delay: 40, easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'backwards' });
          }
        }

        go(i: number): void {
          const v = clampN(Math.round(i), 0, Math.max(0, this._steps.length - 1));
          if (v === this._v) return;
          const prev = this._v;
          this._v = v;
          this.setAttribute('value', String(v));
          this.sync(prev);
          this.emit('change', { value: v });
        }
        next(): void {
          this.go(this._v + 1);
        }
        prev(): void {
          this.go(this._v - 1);
        }
      }
      return UsaStepper as unknown as CustomElementConstructor;
    },
    { id: 'stepper', text: css }
  );
}
