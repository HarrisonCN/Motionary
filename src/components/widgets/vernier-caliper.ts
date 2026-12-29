import { defineElement, raf, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { el, svgOf, liveNote, fieldGlow, springStep, fclamp } from './field-kit-18';
import { VERNIER, snapCaliper, vernierMiss, caliperText, wheelTurn, caliperRun } from './drafting-kit-18';
import css from './vernier-caliper-18.css?raw';

/**
 * A length you measure the way an engineer does: slide the jaw open, roll the thumbwheel for the last hair, and read the
 * millimetres off the beam and the hundredths off the vernier, where one line of the vernier stands exactly on a line of
 * the beam. That line is lit in the accent colour, and as the jaw moves the light runs along the vernier from line to line.
 *
 * Drag the jaw (it stays under your finger and runs on a little with a push); roll the thumbwheel up or down for 0.05 mm
 * at a time; the wheel and the keys work too. Closing it, the jaws meet with a small knock. The lock screw on the slider
 * holds the jaw where it is. At rest nothing moves; only the polish on the beam breathes (the 18 rest, ±3 %).
 *
 * Attributes: `value` (mm, 0–100, 25), `label` (Width), `locked`, `disabled`, `haptics`. Events: `usa:input` ({ value })
 * while it moves, `usa:change` ({ value }) once it comes to rest on a new reading, `usa:lock` ({ locked }).
 * Properties: `value` (mm), `locked`. CSS: `--size` (the tool's width, 440px), `--usa-caliper-accent`,
 * `--usa-caliper-steel`, `--usa-caliper-ink`.
 */
export interface UsaVernierCaliperElement extends UsaElement {
  value: number;
  locked: boolean;
}

const MAX = 100;
const K = 2.4; // drawing units a millimetre
// the jaws meet at x = 40; both scales start 14 units in from the jaw faces (on the beam and on the slider alike), so the vernier sits on its plate
const S0 = 54;
const PITCH = VERNIER.pitch * K;

/* the beam: main scale ticks rising from its lower edge, centimetre figures, the maker's line */
const MAIN = /*#__PURE__*/ Array.from({ length: MAX + 1 }, (_, i) => {
  const x = (S0 + i * K).toFixed(2), h = i % 10 === 0 ? 7 : i % 5 === 0 ? 5 : 3.2;
  return `M${x} 56V${(56 - h).toFixed(1)}`;
}).join('');
const FIGS = /*#__PURE__*/ Array.from({ length: 11 }, (_, i) => `<text x="${S0 + i * 10 * K}" y="45.6">${i}</text>`).join('');
/* the vernier: 20 divisions over 39 mm, falling from the slider's upper edge, figured in tenths of a millimetre */
const VTICK = /*#__PURE__*/ Array.from({ length: VERNIER.divisions + 1 }, (_, i) => {
  const x = (S0 + i * PITCH).toFixed(2), h = i % 4 === 0 ? 5.2 : i % 2 === 0 ? 4 : 3;
  return `M${x} 57V${(57 + h).toFixed(1)}`;
}).join('');
const VLIT = /*#__PURE__*/ Array.from({ length: VERNIER.divisions + 1 }, (_, i) => {
  const x = (S0 + i * PITCH).toFixed(2), h = i % 4 === 0 ? 5.2 : i % 2 === 0 ? 4 : 3;
  // lit, the line runs up into the beam as far as its main-scale line, so the two read as one line
  return `<path class="usa-vcal-vl" d="M${x} 50.6V${(57.4 + h).toFixed(1)}"/>`;
}).join('');
const VFIGS = /*#__PURE__*/ [0, 2, 4, 6, 8, 10].map((t, j) => `<text x="${(S0 + j * 4 * PITCH).toFixed(2)}" y="68.4">${t}</text>`).join('');
const WHEEL = /*#__PURE__*/ Array.from({ length: 18 }, (_, i) => `<rect x="-0.55" y="-7.2" width="1.1" height="2.6" rx=".5" transform="rotate(${i * 20})"/>`).join('');

const BASE = `
<defs>
  <linearGradient id="usa-vcal-g-beam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbfbfc"/><stop offset=".16" stop-color="#e6e8eb"/><stop offset=".62" stop-color="#cfd3d8"/><stop offset="1" stop-color="#b3b8bf"/>
  </linearGradient>
  <linearGradient id="usa-vcal-g-jaw" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b9bec5"/><stop offset=".45" stop-color="#eef0f2"/><stop offset="1" stop-color="#c3c8ce"/>
  </linearGradient>
</defs>
<path class="usa-vcal-jaw" d="M40 30V8.6L36.4 10.4 31 30ZM22 24H40V118L36.6 118 22 72Z" fill="url(#usa-vcal-g-jaw)"/>
<path class="usa-vcal-edge" d="M40 8.6V118"/>
<rect class="usa-vcal-beam" x="36" y="30" width="356" height="26" rx="1.6" fill="url(#usa-vcal-g-beam)"/>
<path class="usa-vcal-bevel" d="M37.6 30.7H390.4"/>
<path class="usa-vcal-shine" d="${MAIN}" transform="translate(0 .55)"/>
<path class="usa-vcal-ticks" d="${MAIN}"/>
<g class="usa-vcal-figs">${FIGS}</g>
<text class="usa-vcal-maker" x="386" y="39.6">MOTIONARY · 0–100 MM · 0.05</text>`;

const SLIDER = `
<defs>
  <linearGradient id="usa-vcal-g-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f6f7f8"/><stop offset=".5" stop-color="#d9dce0"/><stop offset="1" stop-color="#b6bbc2"/>
  </linearGradient>
  <linearGradient id="usa-vcal-g-plate" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eceef1"/><stop offset="1" stop-color="#c7cbd1"/>
  </linearGradient>
  <radialGradient id="usa-vcal-g-knurl" cx=".36" cy=".3" r=".8">
    <stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#c4c9cf"/><stop offset="1" stop-color="#8e949c"/>
  </radialGradient>
</defs>
<path class="usa-vcal-ijaw" d="M40 30V8.6L43.6 10.4 49 26Z" fill="url(#usa-vcal-g-body)"/>
<path class="usa-vcal-body" d="M40 23.4H149.2Q152 23.4 152 26.2V30H52V56H152V70.2Q152 73 149.2 73H54L51 112 40 118Z" fill="url(#usa-vcal-g-body)"/>
<path class="usa-vcal-plate" d="M52 56.4H151.6V72.4H52Z" fill="url(#usa-vcal-g-plate)"/>
<path class="usa-vcal-chamfer" d="M52 56.6H151.6"/>
<path class="usa-vcal-face" d="M40.2 30V118"/>
<path class="usa-vcal-shine" d="${VTICK}" transform="translate(.5 0)"/>
<path class="usa-vcal-ticks" d="${VTICK}"/>
<g class="usa-vcal-lit">${VLIT}</g>
<g class="usa-vcal-vfigs">${VFIGS}</g>
<g class="usa-vcal-screw" transform="translate(132 26.6)"><circle r="4.6" fill="url(#usa-vcal-g-knurl)"/><circle class="usa-vcal-screwrim" r="4.6"/><path class="usa-vcal-slot" d="M-3 0H3"/></g>
<g class="usa-vcal-wheelg" transform="translate(98 80.4)">
  <circle class="usa-vcal-wshadow" r="7.6" cy="1.2"/>
  <circle r="7.2" fill="url(#usa-vcal-g-knurl)"/>
  <g class="usa-vcal-knurls">${WHEEL}</g>
  <circle class="usa-vcal-hub" r="2.2"/>
</g>`;

/* springs: the jaw follows a hand closely and settles on spring.alive; the screw and the press are quick */
const FOLLOW = { stiffness: 300, damping: 30, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 };
const RUN_TAU = 140;
let seq = 0;

export function defineVernierCaliper(tag = 'usa-vernier-caliper'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class VernierCaliper extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'label', 'locked', 'disabled', 'haptics'];
    }
    private _api: { get: () => number; set: (mm: number) => void; lock: (on: boolean) => void } | null = null;
    get value(): number {
      return this._api ? this._api.get() : snapCaliper(this.num('value', 25), MAX);
    }
    set value(mm: number) {
      if (this._api) this._api.set(mm);
      else this.setAttribute('value', String(snapCaliper(mm, MAX)));
    }
    get locked(): boolean {
      return this.flag('locked');
    }
    set locked(on: boolean) {
      this.toggleAttribute('locked', !!on);
    }
    changed(name: string): void {
      if (name === 'value' && this._api) {
        const v = snapCaliper(this.num('value', 25), MAX);
        if (v !== this._api.get()) this._api.set(v);
        return;
      }
      if (name === 'locked' && this._api) {
        this._api.lock(this.flag('locked'));
        return;
      }
      super.changed(name);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Width');
      const n = ++seq;
      const ids = (s: string) => s.replace(/usa-vcal-g-([a-z]+)/g, `usa-vcal-g-$1-${n}`); // each tool's own gradient ids

      const root = el('div', 'usa-vcal');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const tool = el('div', 'usa-vcal-tool');
      const base = svgOf(ids(BASE), 'usa-vcal-base', '0 0 400 128');
      const sheen = el('div', 'usa-vcal-sheen');
      const slider = el('div', 'usa-vcal-slider');
      const front = svgOf(ids(SLIDER), 'usa-vcal-front', '0 0 400 128');
      const grip = el('div', 'usa-vcal-grip'); // the slider body, for a finger
      const wheel = el('div', 'usa-vcal-wheel'); // the thumbwheel, for a thumb
      const screw = el('button', 'usa-vcal-lock');
      screw.type = 'button';
      slider.append(front, grip, wheel, screw);
      tool.append(base, sheen, slider);
      tool.tabIndex = disabled ? -1 : 0;
      tool.setAttribute('role', 'slider');
      tool.setAttribute('aria-label', label);
      tool.setAttribute('aria-valuemin', '0');
      tool.setAttribute('aria-valuemax', String(MAX));
      if (disabled) tool.setAttribute('aria-disabled', 'true');
      const read = el('div', 'usa-vcal-read');
      const cap = el('span', 'usa-vcal-label', label);
      const line = el('span', 'usa-vcal-line');
      const num = el('span', 'usa-vcal-num');
      const unit = el('span', 'usa-vcal-unit', 'mm');
      line.append(num, unit);
      read.append(cap, line);
      const status = liveNote();
      root.append(tool, read, status);
      this.append(root);

      const lit = [...front.querySelectorAll<SVGPathElement>('.usa-vcal-vl')];
      const knurls = front.querySelector('.usa-vcal-knurls') as SVGGElement;
      const slot = front.querySelector('.usa-vcal-screw') as SVGGElement;

      let target = snapCaliper(this.num('value', 25), MAX);
      let shown = target, sv = 0;
      let committed = target;
      let spring = SETTLE;
      let run = 0, runV = 0; // mm a second still to run after a push
      let locked = this.flag('locked');
      let screwA = locked ? 90 : 0, screwV = 0;
      let frame = 0, last = 0;
      let moving = false; // a hand, the wheel or a key is moving the jaw

      const draw = () => {
        slider.style.translate = `${Math.round(shown * K * 1000) / 1000}em 0`;
        knurls.setAttribute('transform', `rotate(${-wheelTurn(shown)})`);
        slot.setAttribute('transform', `translate(132 26.6) rotate(${Math.round(screwA * 10) / 10})`);
        for (let i = 0; i < lit.length; i++) {
          const w = Math.max(0, 1 - vernierMiss(shown, i) / VERNIER.resolution);
          lit[i].style.opacity = String(Math.round(w * w * 1000) / 1000);
        }
        const t = (Math.round(shown * 100) / 100).toFixed(2);
        if (num.textContent !== t) num.textContent = t;
      };
      const aria = (mm: number) => {
        tool.setAttribute('aria-valuenow', String(mm));
        tool.setAttribute('aria-valuetext', caliperText(mm) + (locked ? ', locked' : ''));
      };
      const settled = () => !run && Math.abs(shown - target) < 0.0015 && Math.abs(sv) < 0.02 && Math.abs(screwA - (locked ? 90 : 0)) < 0.05 && Math.abs(screwV) < 0.05;
      const commit = () => {
        const v = snapCaliper(target, MAX);
        if (v === committed) return;
        committed = v;
        status.textContent = caliperText(v);
        this.emit('change', { value: v });
      };
      const step$ = (t: number) => {
        frame = 0;
        const dt = last ? Math.min(48, t - last) : 16;
        last = t;
        if (run) {
          const k = Math.exp(-dt / RUN_TAU);
          target += (runV * (1 - k) * RUN_TAU) / 1000;
          runV *= k;
          if (target <= 0 || target >= MAX || Math.abs(runV) < 4) {
            run = 0;
            runV = 0;
            target = snapCaliper(target, MAX);
            spring = SETTLE;
          }
        }
        [shown, sv] = springStep(shown, sv, target, dt, spring);
        // the jaws cannot pass through each other: closing, they meet with a small knock
        if (shown < 0) {
          shown = 0;
          if (sv < -8) tick(this, 5);
          sv = Math.abs(sv) > 8 ? -sv * 0.22 : 0;
        }
        if (shown > MAX) {
          shown = MAX;
          sv = Math.abs(sv) > 8 ? -sv * 0.22 : 0;
        }
        [screwA, screwV] = springStep(screwA, screwV, locked ? 90 : 0, dt, { stiffness: 420, damping: 26, mass: 1 });
        if (settled()) {
          shown = target;
          sv = 0;
          screwA = locked ? 90 : 0;
          screwV = 0;
          last = 0;
          draw();
          if (!moving) {
            root.toggleAttribute('data-moving', false);
            commit();
          }
          return;
        }
        draw();
        frame = raf(step$, this);
      };
      const go = () => {
        if (this.reduced || typeof requestAnimationFrame === 'undefined') {
          if (run) target = snapCaliper(target + caliperRun(runV, RUN_TAU), MAX);
          run = 0;
          runV = 0;
          shown = target;
          sv = 0;
          screwA = locked ? 90 : 0;
          screwV = 0;
          draw();
          if (!moving) {
            root.toggleAttribute('data-moving', false);
            commit();
          }
          return;
        }
        if (!frame) {
          last = 0;
          frame = raf(step$, this);
        }
      };
      this.onCleanup(() => frame && caf(frame));

      const input = () => {
        const v = snapCaliper(target, MAX);
        aria(v);
        this.emit('input', { value: v });
      };
      const moveTo = (mm: number, follow: boolean) => {
        target = fclamp(mm, 0, MAX);
        spring = follow ? FOLLOW : SETTLE;
        root.toggleAttribute('data-moving', true);
        go();
        input();
      };
      // locked: the jaw gives a hair against the screw and comes back
      const nudge = (dir: number) => {
        sv += dir * 6;
        tick(this, 3);
        go();
      };

      /* 1. the slider: drag it along the beam */
      const unit$ = () => (tool.getBoundingClientRect().width || 440) / 400; // px a drawing unit
      let dragging = false, px0 = 0, from = 0, samples: [number, number][] = [];
      const hold = (part: HTMLElement, e: PointerEvent) => {
        try {
          part.setPointerCapture?.(e.pointerId ?? 1);
        } catch {
          /* synthetic */
        }
        e.preventDefault?.();
      };
      this.listen(grip, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.button ?? 0) !== 0) return;
        hold(grip, e);
        if (locked) return nudge(1);
        dragging = true;
        moving = true;
        run = 0;
        runV = 0;
        px0 = e.clientX;
        from = target;
        samples = [[e.timeStamp || performance.now(), target]];
        root.toggleAttribute('data-held', true);
      });
      this.listen(grip, 'pointermove', (e: PointerEvent) => {
        if (!dragging) return;
        const mm = fclamp(from + (e.clientX - px0) / unit$() / K, 0, MAX);
        samples.push([e.timeStamp || performance.now(), mm]);
        if (samples.length > 6) samples.shift();
        moveTo(mm, true);
      });
      const gripUp = () => {
        if (!dragging) return;
        dragging = false;
        moving = false;
        root.toggleAttribute('data-held', false);
        const [t0, m0] = samples[0] || [0, target], [t1, m1] = samples[samples.length - 1] || [0, target];
        const v = t1 > t0 ? ((m1 - m0) / (t1 - t0)) * 1000 : 0;
        if (caliperRun(v, RUN_TAU) && !this.reduced) {
          run = 1;
          runV = (caliperRun(v, RUN_TAU) * 1000) / RUN_TAU;
          spring = FOLLOW;
        } else {
          target = snapCaliper(target, MAX);
          spring = SETTLE;
        }
        go();
        input();
      };
      this.listen(grip, 'pointerup', gripUp);
      this.listen(grip, 'pointercancel', gripUp);

      /* 2. the thumbwheel: roll it up to open, down to close, 0.05 mm a notch */
      let rolling = false, py0 = 0, wFrom = 0;
      this.listen(wheel, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.button ?? 0) !== 0) return;
        hold(wheel, e);
        if (locked) return nudge(-1);
        rolling = true;
        moving = true;
        py0 = e.clientY;
        wFrom = target;
        root.toggleAttribute('data-rolling', true);
      });
      this.listen(wheel, 'pointermove', (e: PointerEvent) => {
        if (!rolling) return;
        const notches = Math.round((py0 - e.clientY) / 3);
        const mm = snapCaliper(wFrom + notches * VERNIER.resolution, MAX);
        if (mm !== snapCaliper(target, MAX)) tick(this, 2);
        moveTo(mm, true);
      });
      const wheelUp = () => {
        if (!rolling) return;
        rolling = false;
        moving = false;
        root.toggleAttribute('data-rolling', false);
        target = snapCaliper(target, MAX);
        spring = SETTLE;
        go();
      };
      this.listen(wheel, 'pointerup', wheelUp);
      this.listen(wheel, 'pointercancel', wheelUp);

      /* 3. the lock screw */
      const lock = (on: boolean, emit: boolean) => {
        if (on === locked) return;
        locked = on;
        root.toggleAttribute('data-locked', on);
        screw.setAttribute('aria-pressed', String(on));
        screw.setAttribute('aria-label', on ? 'Unlock the jaw' : 'Lock the jaw');
        aria(snapCaliper(target, MAX));
        screwV = on ? 260 : -260;
        tick(this, on ? [4, 30, 4] : 4);
        go();
        if (emit) {
          if (this.flag('locked') !== on) this.toggleAttribute('locked', on);
          status.textContent = on ? 'Locked' : 'Unlocked';
          this.emit('lock', { locked: on });
        }
      };
      screw.disabled = disabled;
      screw.setAttribute('aria-pressed', String(locked));
      screw.setAttribute('aria-label', locked ? 'Unlock the jaw' : 'Lock the jaw');
      root.toggleAttribute('data-locked', locked);
      this.listen(screw, 'click', () => !disabled && lock(!locked, true));

      /* 4. the wheel and the keys */
      let wheelTimer = 0;
      this.listen(tool, 'wheel', (e: WheelEvent) => {
        if (disabled) return;
        e.preventDefault();
        if (locked) return;
        const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        moving = true;
        moveTo(snapCaliper(target - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 40)) * VERNIER.resolution, MAX), false);
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => {
          moving = false;
          go();
        }, 260);
      }, { passive: false });
      this.onCleanup(() => clearTimeout(wheelTimer));
      this.listen(tool, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const r = VERNIER.resolution;
        const m = snapCaliper(target, MAX);
        const k = e.key;
        const next =
          k === 'ArrowRight' || k === 'ArrowUp' ? m + (e.shiftKey ? 1 : r) :
          k === 'ArrowLeft' || k === 'ArrowDown' ? m - (e.shiftKey ? 1 : r) :
          k === 'PageUp' ? m + 10 : k === 'PageDown' ? m - 10 : k === 'Home' ? 0 : k === 'End' ? MAX : null;
        if (next === null) {
          if (k === 'l' || k === 'L') lock(!locked, true);
          return;
        }
        e.preventDefault();
        if (locked) return nudge(Math.sign(next - m) || 1);
        moving = false;
        moveTo(snapCaliper(next, MAX), false);
      });

      this._api = {
        get: () => snapCaliper(target, MAX),
        set: (mm) => {
          target = snapCaliper(mm, MAX);
          committed = target;
          spring = SETTLE;
          aria(target);
          go();
        },
        lock: (on) => lock(on, false),
      };

      aria(target);
      draw();
      fieldGlow(this, sheen, () => !disabled);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'vernier-caliper-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
