import { defineElement, raf, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { el, svgOf, liveNote, fieldGlow, springStep, fclamp } from './field-kit-18';
import { scaleMarks, ruleFor, ruleRead, snapReading, readStep, figures } from './drafting-kit-18';
import css from './slide-rule-18.css?raw';

/**
 * Multiplication the way it was done before calculators: by adding lengths. Slide the C scale so its index stands over
 * the first number on D, move the hairline to the second number on C, and read the product on D under the hairline.
 * When the answer would run off the end, the slide is set with its right index instead, as a slide rule is used.
 *
 * Drag the slide along its groove or the cursor along the rule (tap the rule and the hairline comes to your finger);
 * each settles on the nearest mark you could read there. The slide and the cursor are two sliders for the keys. At rest
 * nothing moves; only the reflection on the cursor glass breathes (the 18 rest, ±3 %). The only accent is the hairline.
 *
 * Attributes: `a` (2), `b` (3), `label` (Multiply), `disabled`, `haptics`. Events: `usa:input` ({ a, b, product }) while
 * it moves, `usa:change` ({ a, b, product }) once it settles on a new reading (b and product are null while the hairline
 * is off the slide). Properties: `a`, `b`, `product` (read only). CSS: `--size` (the rule's width, 480px),
 * `--usa-rule-accent`, `--usa-rule-face`, `--usa-rule-ink`.
 */
export interface UsaSlideRuleElement extends UsaElement {
  a: number;
  b: number | null;
  readonly product: number | null;
}

/** A number's place on C or D (0–1), to full precision (drafting-kit-18's logPlace rounds for display). */
const lg = (n: number): number => Math.log10(Math.min(10, Math.max(1, n)));
const L = 360; // the C and D scales, from x = 30 to 390 in a 420-unit drawing
const X0 = 30;
const MARKS = /*#__PURE__*/ scaleMarks(L);
const ticks = (y: number, dir: 1 | -1) =>
  MARKS.map(([x, s]) => `M${(X0 + x).toFixed(2)} ${y}v${(dir * s * 2.3).toFixed(2)}`).join('');
const figs = (y: number, small: number) => {
  let out = '';
  for (let i = 1; i <= 10; i++) out += `<text class="usa-srul-big" x="${(X0 + Math.log10(i) * L).toFixed(2)}" y="${y}">${i === 10 ? 1 : i}</text>`;
  for (let i = 11; i <= 19; i++) out += `<text class="usa-srul-small" x="${(X0 + Math.log10(i / 10) * L).toFixed(2)}" y="${small}">${i % 10}</text>`;
  return out;
};

/* the A and B scales: squares, two decades over the rule's length, more coarsely divided */
const HALF = /*#__PURE__*/ (() => {
  const out: [number, number][] = [];
  for (let d = 0; d < 2; d++) {
    for (let i = 100; i <= 1000; ) {
      if (!(d === 1 && i === 100)) out.push([Math.round((Math.log10(i / 100) + d) * (L / 2) * 1000) / 1000, i % 100 === 0 ? 2.6 : i % 50 === 0 ? 1.8 : 1]);
      i += i < 200 ? 5 : i < 500 ? 10 : 20;
    }
  }
  return out;
})();
const halfTicks = (y: number, dir: 1 | -1) => HALF.map(([x, s]) => `M${(X0 + x).toFixed(2)} ${y}v${(dir * s * 2.1).toFixed(2)}`).join('');
const halfFigs = (y: number) => {
  let out = '';
  for (let d = 0; d < 2; d++) for (let i = d ? 2 : 1; i <= 10; i++) out += `<text class="usa-srul-half" x="${(X0 + (Math.log10(i) + d) * (L / 2)).toFixed(2)}" y="${y}">${i === 10 ? 1 : i}</text>`;
  return out;
};

const BODY = `
<defs>
  <linearGradient id="usa-srul-g-stock" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".08" stop-color="#fbfbf9"/><stop offset=".9" stop-color="#f1f2f0"/><stop offset="1" stop-color="#dfe1e0"/>
  </linearGradient>
  <linearGradient id="usa-srul-g-brace" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#a9afb7"/><stop offset=".4" stop-color="#eef0f2"/><stop offset="1" stop-color="#b9bec5"/>
  </linearGradient>
  <linearGradient id="usa-srul-g-groove" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#aeb3b9"/><stop offset=".3" stop-color="#d3d6da"/><stop offset="1" stop-color="#e2e4e7"/>
  </linearGradient>
</defs>
<rect class="usa-srul-groove" x="12" y="34" width="396" height="52" fill="url(#usa-srul-g-groove)"/>
<rect class="usa-srul-stock" x="6" y="8" width="408" height="26" rx="2.4" fill="url(#usa-srul-g-stock)"/>
<rect class="usa-srul-stock" x="6" y="86" width="408" height="26" rx="2.4" fill="url(#usa-srul-g-stock)"/>
<path class="usa-srul-ticks" d="${ticks(86, 1)}"/>
<g class="usa-srul-figs">${figs(104.4, 99)}</g>
<text class="usa-srul-letter" x="17" y="96.4">D</text>
<text class="usa-srul-maker" x="404" y="15.4">MOTIONARY</text>
<path class="usa-srul-ticks" d="${halfTicks(34, -1)}"/>
<g class="usa-srul-figs">${halfFigs(25.6)}</g>
<text class="usa-srul-letter" x="17" y="29.8">A</text>
<rect class="usa-srul-brace" x="2" y="6" width="9" height="108" rx="2.4" fill="url(#usa-srul-g-brace)"/>
<rect class="usa-srul-brace" x="409" y="6" width="9" height="108" rx="2.4" fill="url(#usa-srul-g-brace)"/>`;

const SLIDE = `
<defs>
  <clipPath id="usa-srul-g-clip"><rect x="11" y="34" width="398" height="52"/></clipPath>
  <linearGradient id="usa-srul-g-slide" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e9eae7"/><stop offset=".14" stop-color="#fafaf8"/><stop offset="1" stop-color="#f3f4f2"/>
  </linearGradient>
</defs>
<g clip-path="url(#usa-srul-g-clip)">
  <g class="usa-srul-slideg">
    <rect class="usa-srul-slideface" x="6" y="35.4" width="408" height="49.2" rx="1.6" fill="url(#usa-srul-g-slide)"/>
    <path class="usa-srul-ticks" d="${ticks(84.6, -1)}"/>
    <g class="usa-srul-figs">${figs(72.2, 75.8)}</g>
    <path class="usa-srul-ticks" d="${halfTicks(35.4, 1)}"/>
    <g class="usa-srul-figs">${halfFigs(47.2)}</g>
    <text class="usa-srul-letter" x="17" y="44.6">B</text>
    <text class="usa-srul-letter" x="17" y="80.2">C</text>
  </g>
  <rect class="usa-srul-lip" x="11" y="34" width="398" height="3.6"/>
</g>`;

const CURSOR = `
<rect class="usa-srul-cshadow" x="-10" y="5" width="24" height="112" rx="3"/>
<rect class="usa-srul-glass" x="-12" y="2" width="24" height="116" rx="3"/>
<rect class="usa-srul-clip" x="-13.4" y="0" width="26.8" height="7.4" rx="2.2"/>
<rect class="usa-srul-clip" x="-13.4" y="112.6" width="26.8" height="7.4" rx="2.2"/>
<path class="usa-srul-hair" d="M0 7.4V112.6"/>`;

const FOLLOW = { stiffness: 320, damping: 30, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 };
let seq = 0;

export function defineSlideRule(tag = 'usa-slide-rule'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class SlideRule extends Base {
    static get observedAttributes(): string[] {
      return ['a', 'b', 'label', 'disabled', 'haptics'];
    }
    private _api: { read: () => { a: number; b: number | null; product: number | null }; set: (a: number, b: number) => void } | null = null;
    get a(): number {
      return this._api ? this._api.read().a : snapReading(this.num('a', 2));
    }
    set a(v: number) {
      if (this._api) this._api.set(v, this.b ?? 1);
      else this.setAttribute('a', String(snapReading(v)));
    }
    get b(): number | null {
      return this._api ? this._api.read().b : snapReading(this.num('b', 3));
    }
    set b(v: number | null) {
      if (this._api) this._api.set(this.a, v ?? 1);
      else this.setAttribute('b', String(snapReading(v ?? 1)));
    }
    get product(): number | null {
      const r = this._api ? this._api.read() : null;
      return r ? r.product : Math.round(snapReading(this.num('a', 2)) * snapReading(this.num('b', 3)) * 1000) / 1000;
    }
    changed(name: string): void {
      if ((name === 'a' || name === 'b') && this._api) {
        const r = this._api.read();
        const a = snapReading(this.num('a', 2)), b = snapReading(this.num('b', 3));
        if (a !== r.a || b !== r.b) this._api.set(a, b);
        return;
      }
      super.changed(name);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Multiply');
      const n = ++seq;
      const ids = (s: string) => s.replace(/usa-srul-g-([a-z]+)/g, `usa-srul-g-$1-${n}`);

      const root = el('div', 'usa-srul');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const rule = el('div', 'usa-srul-rule');
      rule.setAttribute('role', 'group');
      rule.setAttribute('aria-label', label);
      const body = svgOf(ids(BODY), 'usa-srul-body', '0 0 420 120');
      const slideArt = svgOf(ids(SLIDE), 'usa-srul-slide', '0 0 420 120');
      const cursor = el('div', 'usa-srul-cursor');
      const cursorArt = svgOf(CURSOR, 'usa-srul-cart', '-14 0 28 120');
      const sheen = el('div', 'usa-srul-sheen');
      cursor.append(cursorArt, sheen);
      const slideHit = el('div', 'usa-srul-slidehit');
      const slideKey = el('div', 'usa-srul-key');
      const hairKey = el('div', 'usa-srul-key');
      for (const [k, name] of [[slideKey, 'Slide'], [hairKey, 'Hairline']] as const) {
        k.tabIndex = disabled ? -1 : 0;
        k.setAttribute('role', 'slider');
        k.setAttribute('aria-label', `${name}`);
        k.setAttribute('aria-valuemin', '1');
        k.setAttribute('aria-valuemax', '10');
        if (disabled) k.setAttribute('aria-disabled', 'true');
      }
      slideHit.append(slideKey);
      cursor.append(hairKey);
      rule.append(body, slideArt, slideHit, cursor);
      const read = el('div', 'usa-srul-read');
      const cap = el('span', 'usa-srul-label', label);
      const sum = el('span', 'usa-srul-sum');
      const ea = el('span', 'usa-srul-n'), eb = el('span', 'usa-srul-n'), ep = el('span', 'usa-srul-n usa-srul-p');
      sum.append(ea, el('span', 'usa-srul-op', '×'), eb, el('span', 'usa-srul-op', '='), ep);
      read.append(cap, sum);
      const status = liveNote();
      root.append(rule, read, status);
      this.append(root);
      const slideG = slideArt.querySelector('.usa-srul-slideg') as SVGGElement;

      /* state: the slide `s` (decades, -1 to 1) and the hairline `x` (0–1 along D), each with a target */
      const start = ruleFor(snapReading(this.num('a', 2)), snapReading(this.num('b', 3)));
      let sT = start.slide, s = sT, sv = 0;
      let xT = start.cursor, x = xT, xv = 0;
      let sSpring = SETTLE, xSpring = SETTLE;
      let committed = JSON.stringify(ruleRead(sT, xT));
      let frame = 0, last = 0;
      let held: 'slide' | 'cursor' | '' = '';

      const reading = () => ruleRead(s, x);
      const draw = () => {
        slideG.setAttribute('transform', `translate(${Math.round(s * L * 1000) / 1000} 0)`);
        cursor.style.translate = `${Math.round((X0 + x * L) * 1000) / 1000}em 0`;
        const r = reading();
        const ta = figures(snapReading(r.a)), tb = r.b === null ? '—' : figures(snapReading(r.b));
        const tp = r.b === null ? '—' : figures(snapReading(r.a) * snapReading(r.b));
        if (ea.textContent !== ta) ea.textContent = ta;
        if (eb.textContent !== tb) eb.textContent = tb;
        if (ep.textContent !== tp) ep.textContent = tp;
        root.toggleAttribute('data-off', r.b === null);
      };
      const aria = () => {
        const r = ruleRead(sT, xT);
        slideKey.setAttribute('aria-valuenow', String(snapReading(r.a)));
        slideKey.setAttribute('aria-valuetext', `index over ${figures(snapReading(r.a))} on D`);
        hairKey.setAttribute('aria-valuenow', String(r.b === null ? 1 : snapReading(r.b)));
        hairKey.setAttribute('aria-valuetext', r.b === null ? 'off the slide' : `${figures(snapReading(r.b))} on C, ${figures(snapReading(r.a) * snapReading(r.b))}`);
      };
      const detail = () => {
        const r = ruleRead(sT, xT);
        const a = snapReading(r.a), b = r.b === null ? null : snapReading(r.b);
        return { a, b, product: b === null ? null : Math.round(a * b * 1000) / 1000 };
      };
      const commit = () => {
        const d = detail();
        const key = JSON.stringify(d);
        if (key === committed) return;
        committed = key;
        status.textContent = d.b === null ? `${figures(d.a)}, the hairline is off the slide` : `${figures(d.a)} times ${figures(d.b)} is ${figures(d.product ?? 0)}`;
        this.emit('change', { a: d.a, b: d.b, product: d.product });
      };
      const input = () => {
        const d = detail();
        aria();
        this.emit('input', { a: d.a, b: d.b, product: d.product });
      };
      const settled = () => Math.abs(s - sT) < 0.00005 && Math.abs(sv) < 0.0005 && Math.abs(x - xT) < 0.00005 && Math.abs(xv) < 0.0005;
      const step$ = (t: number) => {
        frame = 0;
        const dt = last ? Math.min(48, t - last) : 16;
        last = t;
        [s, sv] = springStep(s, sv, sT, dt, sSpring);
        [x, xv] = springStep(x, xv, xT, dt, xSpring);
        // the ends: the slide stops against its brace, the cursor against the scale ends, with a small knock
        if (x < 0 || x > 1) {
          x = fclamp(x, 0, 1);
          xv = -xv * 0.2;
        }
        if (settled()) {
          s = sT;
          x = xT;
          sv = xv = 0;
          last = 0;
          draw();
          root.toggleAttribute('data-moving', false);
          if (!held) commit();
          return;
        }
        draw();
        frame = raf(step$, this);
      };
      const go = () => {
        if (this.reduced || typeof requestAnimationFrame === 'undefined') {
          s = sT;
          x = xT;
          sv = xv = 0;
          draw();
          root.toggleAttribute('data-moving', false);
          if (!held) commit();
          return;
        }
        root.toggleAttribute('data-moving', true);
        if (!frame) {
          last = 0;
          frame = raf(step$, this);
        }
      };
      this.onCleanup(() => frame && caf(frame));

      /* settling: on the nearest mark you could read, the slide by its index, the hairline by C (or D off the slide) */
      const snapSlide = (v: number) => {
        const ia = v < 0 ? v + 1 : v;
        const a = snapReading(10 ** fclamp(ia, 0, 1));
        return Math.round((lg(a) - (v < 0 ? 1 : 0)) * 100000) / 100000;
      };
      const snapHair = (v: number, sl: number) => {
        const c = v - sl;
        if (c >= -0.0005 && c <= 1.0005) return fclamp(sl + lg(snapReading(10 ** fclamp(c, 0, 1))), 0, 1);
        return lg(snapReading(10 ** fclamp(v, 0, 1)));
      };

      /* pointers */
      const unit = () => (rule.getBoundingClientRect().width || 480) / 420;
      let px0 = 0, from = 0;
      const capture = (part: HTMLElement, e: PointerEvent) => {
        try {
          part.setPointerCapture?.(e.pointerId ?? 1);
        } catch {
          /* synthetic */
        }
        e.preventDefault?.();
      };
      this.listen(slideHit, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.button ?? 0) !== 0) return;
        capture(slideHit, e);
        slideKey.focus?.({ preventScroll: true });
        held = 'slide';
        px0 = e.clientX;
        from = sT;
        sSpring = FOLLOW;
        root.toggleAttribute('data-held', true);
        tick(this, 3);
      });
      this.listen(cursor, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.button ?? 0) !== 0) return;
        e.stopPropagation?.();
        capture(cursor, e);
        hairKey.focus?.({ preventScroll: true });
        held = 'cursor';
        px0 = e.clientX;
        from = xT;
        xSpring = FOLLOW;
        root.toggleAttribute('data-held', true);
        root.toggleAttribute('data-cursor', true);
        tick(this, 3);
      });
      // a tap on the rule's stock brings the hairline to the finger
      this.listen(rule, 'pointerdown', (e: PointerEvent) => {
        if (disabled || held || (e.button ?? 0) !== 0) return;
        const b = rule.getBoundingClientRect();
        const ux = (e.clientX - b.left) / unit();
        capture(rule, e);
        held = 'cursor';
        px0 = e.clientX;
        xT = fclamp((ux - X0) / L, 0, 1);
        from = xT;
        xSpring = SETTLE;
        root.toggleAttribute('data-held', true);
        root.toggleAttribute('data-cursor', true);
        go();
        input();
      });
      const move = (e: PointerEvent) => {
        if (!held) return;
        const d = (e.clientX - px0) / unit() / L;
        if (held === 'slide') {
          sT = fclamp(from + d, -0.985, 0.985);
          // crossing zero the left index takes over from the right one: the same rule, read the other way
        } else {
          xT = fclamp(from + d, 0, 1);
          xSpring = FOLLOW;
        }
        go();
        input();
      };
      const up = () => {
        if (!held) return;
        const was = held;
        held = '';
        root.toggleAttribute('data-held', false);
        root.toggleAttribute('data-cursor', false);
        if (was === 'slide') {
          sT = snapSlide(sT);
          sSpring = SETTLE;
        } else {
          xT = snapHair(xT, sT);
          xSpring = SETTLE;
        }
        tick(this, 2);
        go();
        input();
      };
      for (const part of [slideHit, cursor, rule]) {
        this.listen(part, 'pointermove', move);
        this.listen(part, 'pointerup', up);
        this.listen(part, 'pointercancel', up);
      }

      /* keys: the slide steps its index a readable mark at a time; the hairline steps along C (or D off the slide) */
      const stepped = (v: number, dir: number, big: boolean) => {
        const n0 = snapReading(10 ** fclamp(v, 0, 1));
        const st = readStep(dir > 0 ? n0 : Math.max(1, n0 - 0.001)) * (big ? 10 : 1);
        return snapReading(fclamp(n0 + dir * st, 1, 10));
      };
      this.listen(slideKey, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const k = e.key;
        const dir = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0;
        if (!dir && k !== 'Home') return;
        e.preventDefault();
        const r = ruleRead(sT, xT);
        const b = r.b === null ? 1 : snapReading(r.b);
        const a = k === 'Home' ? 1 : stepped(lg(snapReading(r.a)), dir, k.startsWith('Page') || e.shiftKey);
        // keep the same index unless the hairline would run off the rule
        const idx = sT < 0 ? -1 : 0;
        let ns = lg(a) + idx;
        if (ns + lg(b) > 1 || ns + lg(b) < 0) ns = ruleFor(a, b).slide;
        sT = Math.round(ns * 100000) / 100000;
        sSpring = SETTLE;
        go();
        input();
      });
      this.listen(hairKey, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const k = e.key;
        const dir = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0;
        if (!dir && k !== 'Home' && k !== 'End') return;
        e.preventDefault();
        const r = ruleRead(sT, xT);
        if (k === 'Home') xT = fclamp(sT, 0, 1);
        else if (k === 'End') xT = fclamp(sT + 1, 0, 1);
        else if (r.b === null) xT = lg(stepped(xT, dir, k.startsWith('Page') || e.shiftKey));
        else xT = fclamp(sT + lg(stepped(lg(snapReading(r.b)), dir, k.startsWith('Page') || e.shiftKey)), 0, 1);
        xT = snapHair(xT, sT);
        xSpring = SETTLE;
        go();
        input();
      });
      let wheelTimer = 0;
      this.listen(rule, 'wheel', (e: WheelEvent) => {
        if (disabled) return;
        e.preventDefault();
        const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        xT = fclamp(xT - fclamp(d, -60, 60) / 6000, 0, 1);
        xSpring = FOLLOW;
        held = 'cursor';
        go();
        input();
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => {
          held = '';
          xT = snapHair(xT, sT);
          xSpring = SETTLE;
          go();
        }, 240);
      }, { passive: false });
      this.onCleanup(() => clearTimeout(wheelTimer));

      this._api = {
        read: () => detail(),
        set: (a, b) => {
          const p = ruleFor(snapReading(a), snapReading(b));
          sT = p.slide;
          xT = p.cursor;
          sSpring = xSpring = SETTLE;
          committed = JSON.stringify(detail());
          aria();
          go();
        },
      };

      aria();
      draw();
      fieldGlow(this, sheen, () => !disabled);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'slide-rule-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
