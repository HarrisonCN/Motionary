import { defineElement, raf, caf, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { el, svgOf, liveNote, fieldGlow, springStep, fclamp } from './field-kit-18';
import { facetLight, angleOf, turnBy } from './watch-crown-kit-18';
import { compassPose, snapRadius, radiusText, arcPath, FULL_SWEEP } from './drafting-kit-18';
import css from './drafting-compass-18.css?raw';

/**
 * A size you set the way a draughtsman sets a compass: open the legs to the radius, then swing the pencil round and the
 * circle you draw is the size. Seen from above, on a sheet of drafting paper with a 5 mm grid: the needle stays in its
 * prick at the centre, the pencil leg follows your finger, and the hinge stands higher the closer the legs are, so its
 * shadow falls further. Swing a whole turn and the circle closes; the lead lifts and the radius settles on the step.
 *
 * Opening the legs lifts the pencil, so a new radius starts a new line; the last circle you drew stays on the sheet as a
 * faint construction line. The keys and the wheel open the legs too and swing the circle for you. At rest nothing moves;
 * only the light on the hinge breathes (the 18 rest, ±3 %). Reduced motion draws the circle at once.
 *
 * Attributes: `value` (radius in mm, 5–60, 24), `step` (mm, 1), `label` (Radius), `disabled`, `haptics`. Events:
 * `usa:input` ({ radius, diameter }) while the legs move, `usa:change` ({ radius, diameter }) when the pencil lifts on a
 * new radius, `usa:circle` ({ radius }) each time a whole circle is drawn. Properties: `value` (radius, mm).
 * CSS: `--size` (the sheet, 300px), `--usa-compass-accent`, `--usa-compass-paper`, `--usa-compass-ink`.
 */
export interface UsaDraftingCompassElement extends UsaElement {
  value: number;
}

const MIN = 5, MAX = 60;
const K = 2; // drawing units a millimetre
const C = 150; // the needle's prick, at the centre of a 300-unit sheet

/* the sheet: a 5 mm grid with every fifth line stronger, a centre mark */
const GRID = /*#__PURE__*/ (() => {
  let thin = '', bold = '';
  for (let i = -14; i <= 14; i++) {
    const p = (C + i * 10).toFixed(0);
    const d = `M${p} 6V294M6 ${p}H294`;
    if (i % 5 === 0) bold += d;
    else thin += d;
  }
  return `<path class="usa-dcmp-grid" d="${thin}"/><path class="usa-dcmp-grid5" d="${bold}"/>`;
})();

/* a leg from its point (ax, ay) to the hinge (bx, by), narrowing from w1 at the hinge to w0 at the point, in two facets
   either side of its ridge; returns [left, right] as polygon points (left as you look from the point to the hinge) */
function legFacets(ax: number, ay: number, bx: number, by: number, w0: number, w1: number): [string, string] {
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / len, ny = (bx - ax) / len; // the right-hand normal on a screen whose y grows downwards
  const f = (n: number) => Math.round(n * 100) / 100;
  const side = (k: number) => `${f(ax)} ${f(ay)} ${f(ax + k * nx * w0)} ${f(ay + k * ny * w0)} ${f(bx + k * nx * w1)} ${f(by + k * ny * w1)} ${f(bx)} ${f(by)}`;
  return [side(-1), side(1)];
}

const SHEET = `
<defs>
  <radialGradient id="usa-dcmp-g-hinge" cx=".34" cy=".3" r=".78">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#d9dde2"/><stop offset=".86" stop-color="#9aa1a9"/><stop offset="1" stop-color="#7d848d"/>
  </radialGradient>
  <linearGradient id="usa-dcmp-g-grip" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#e9ecef"/><stop offset=".32" stop-color="#ffffff"/><stop offset=".7" stop-color="#b9bec5"/><stop offset="1" stop-color="#8c939b"/>
  </linearGradient>
  <filter id="usa-dcmp-g-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="usa-dcmp-g-tight" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".7"/></filter>
</defs>
<rect class="usa-dcmp-paper" x="2" y="2" width="296" height="296" rx="10"/>
${GRID}
<path class="usa-dcmp-mark" d="M${C - 6} ${C}H${C - 2}M${C + 2} ${C}H${C + 6}M${C} ${C - 6}V${C - 2}M${C} ${C + 2}V${C + 6}"/>
<path class="usa-dcmp-ghost" d=""/>
<path class="usa-dcmp-arc" d=""/>
<g class="usa-dcmp-shade" filter="url(#usa-dcmp-g-soft)"><polygon class="usa-dcmp-sn" points=""/><polygon class="usa-dcmp-sp" points=""/><polygon class="usa-dcmp-sh" points=""/><circle class="usa-dcmp-shinge" r="9"/></g>
<g class="usa-dcmp-contact" filter="url(#usa-dcmp-g-tight)"><ellipse class="usa-dcmp-cn" rx="2.2" ry="1.4"/><ellipse class="usa-dcmp-cp" rx="2.6" ry="1.6"/></g>
<g class="usa-dcmp-needle"><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-lit" data-side="l" points=""/><polygon class="usa-dcmp-lit" data-side="r" points=""/></g>
<g class="usa-dcmp-pencil"><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-lit" data-side="l" points=""/><polygon class="usa-dcmp-lit" data-side="r" points=""/>
  <polygon class="usa-dcmp-holder" points=""/><polygon class="usa-dcmp-lead" points=""/></g>
<circle class="usa-dcmp-point" cx="${C}" cy="${C}" r="1.1"/>
<g class="usa-dcmp-head">
  <rect class="usa-dcmp-handle" x="-3.6" y="-19" width="7.2" height="19" rx="3.2" fill="url(#usa-dcmp-g-grip)"/>
  <path class="usa-dcmp-knurl" d="M-3.6 -16.5H3.6M-3.6 -14.3H3.6M-3.6 -12.1H3.6M-3.6 -9.9H3.6M-3.6 -7.7H3.6"/>
  <circle class="usa-dcmp-hinge" r="9" fill="url(#usa-dcmp-g-hinge)"/>
  <circle class="usa-dcmp-hrim" r="9"/>
  <circle class="usa-dcmp-pin" r="2.4"/>
</g>`;

/* springs: the legs follow a hand closely and settle on spring.alive */
const FOLLOW = { stiffness: 320, damping: 30, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 };
const SWING_MS = 760; // the swing the keys and the wheel draw for you
let seq = 0;

export function defineDraftingCompass(tag = 'usa-drafting-compass'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class DraftingCompass extends Base {
    static get observedAttributes(): string[] {
      return ['value', 'step', 'label', 'disabled', 'haptics'];
    }
    private _api: { get: () => number; set: (r: number) => void } | null = null;
    get value(): number {
      return this._api ? this._api.get() : snapRadius(this.num('value', 24), this.num('step', 1), MIN, MAX);
    }
    set value(r: number) {
      if (this._api) this._api.set(r);
      else this.setAttribute('value', String(snapRadius(r, this.num('step', 1), MIN, MAX)));
    }
    changed(name: string): void {
      if (name === 'value' && this._api) {
        const r = snapRadius(this.num('value', 24), this.num('step', 1), MIN, MAX);
        if (r !== this._api.get()) this._api.set(r);
        return;
      }
      super.changed(name);
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const label = this.str('label', 'Radius');
      const step = Math.min(10, Math.max(0.5, this.num('step', 1)));
      const n = ++seq;
      const snap = (r: number) => snapRadius(r, step, MIN, MAX);

      const root = el('div', 'usa-dcmp');
      if (disabled) root.toggleAttribute('data-disabled', true);
      const sheet = el('div', 'usa-dcmp-sheet');
      const art = svgOf(SHEET.replace(/usa-dcmp-g-([a-z]+)/g, `usa-dcmp-g-$1-${n}`), 'usa-dcmp-svg', '0 0 300 300');
      const glow = el('div', 'usa-dcmp-glow');
      sheet.append(art, glow);
      sheet.tabIndex = disabled ? -1 : 0;
      sheet.setAttribute('role', 'slider');
      sheet.setAttribute('aria-label', label);
      sheet.setAttribute('aria-valuemin', String(MIN));
      sheet.setAttribute('aria-valuemax', String(MAX));
      if (disabled) sheet.setAttribute('aria-disabled', 'true');
      const read = el('div', 'usa-dcmp-read');
      const cap = el('span', 'usa-dcmp-label', label);
      const line = el('span', 'usa-dcmp-line');
      const num = el('span', 'usa-dcmp-num');
      const unit = el('span', 'usa-dcmp-unit', 'mm');
      const dia = el('span', 'usa-dcmp-dia');
      line.append(num, unit, dia);
      read.append(cap, line);
      const status = liveNote();
      root.append(sheet, read, status);
      this.append(root);

      const q = <T extends Element>(s: string) => art.querySelector(s) as T;
      const arc = q<SVGPathElement>('.usa-dcmp-arc'), ghost = q<SVGPathElement>('.usa-dcmp-ghost');
      const shade = q<SVGGElement>('.usa-dcmp-shade');
      const sn = q<SVGPolygonElement>('.usa-dcmp-sn'), sp = q<SVGPolygonElement>('.usa-dcmp-sp'), sh = q<SVGPolygonElement>('.usa-dcmp-sh');
      const shinge = q<SVGCircleElement>('.usa-dcmp-shinge');
      const cn = q<SVGEllipseElement>('.usa-dcmp-cn'), cp = q<SVGEllipseElement>('.usa-dcmp-cp');
      const needle = [...q<SVGGElement>('.usa-dcmp-needle').querySelectorAll('polygon')];
      const pencil = [...q<SVGGElement>('.usa-dcmp-pencil').querySelectorAll<SVGPolygonElement>('polygon:not(.usa-dcmp-holder):not(.usa-dcmp-lead)')];
      const holder = q<SVGPolygonElement>('.usa-dcmp-holder'), lead = q<SVGPolygonElement>('.usa-dcmp-lead');
      const head = q<SVGGElement>('.usa-dcmp-head');

      /* state: `rT` is where the radius is going (mm) and `r` where the legs are; `aT` / `a` the same for the swing (degrees,
         not wrapped); `lift` is the lead, 0 on the paper and 1 lifted. `swept` is how far this line has been drawn. */
      let rT = snap(this.num('value', 24));
      let r = rT, rv = 0;
      let aT = 135, a = aT, av = 0;
      let lift = 1, lv = 0, liftT = 1;
      let spring = SETTLE;
      // the line being drawn: where it began, at what radius, and how far it reaches back (lo) and on (hi) from there;
      // going back over a line does not undo it
      let start = a, off = 0, lo = 0, hi = 0, lineR = r;
      const swept = () => hi - lo;
      let committed = rT;
      let auto = 0, autoFrom = 0, autoT0 = 0; // a swing the keys asked for
      let frame = 0, last = 0;
      let held = false;

      const facets = (polys: SVGPolygonElement[], lr: [string, string], deg: number) => {
        polys[0].setAttribute('points', lr[0]);
        polys[1].setAttribute('points', lr[1]);
        polys[2].setAttribute('points', lr[0]);
        polys[3].setAttribute('points', lr[1]);
        // the light on each facet is how far it faces the lamp at the top left (as on the watch crown's hands)
        const fl = facetLight(deg);
        polys[2].style.opacity = String(fl.left);
        polys[3].style.opacity = String(fl.right);
      };
      const r2 = (n: number) => Math.round(n * 100) / 100;
      /* the compass stands on the paper, seen from above and a little in front: the hinge rises up the sheet by its height
         (RISE a unit of height) and its shadow falls down and to the right (SHADOW), both from the legs' midpoint */
      const RISE = 0.42, SX = 0.22, SY = 0.32;
      const draw = () => {
        const R = r * K;
        const pose = compassPose(r);
        const deg = ((a % 360) + 360) % 360;
        const at = (deg * Math.PI) / 180;
        const px = C + R * Math.sin(at), py = C - R * Math.cos(at);
        const mx = (C + px) / 2, my = (C + py) / 2;
        const h = (pose.height + 2.5 * lift) * K; // the lead lifts a little off the paper
        const hx = mx, hy = my - h * RISE;
        // shadow: the legs from their points to the hinge's shadow, and the handle's beyond it
        const shx = mx + h * SX, shy = my + h * SY;
        sn.setAttribute('points', legFacets(C, C, shx, shy, 0.8, 3.6).join(' '));
        sp.setAttribute('points', legFacets(px, py, shx, shy, 1.2, 3.6).join(' '));
        sh.setAttribute('points', legFacets(shx, shy, shx + 19 * SX * 1.3, shy + 19 * SY * 1.3, 3.4, 3).join(' '));
        shinge.setAttribute('cx', String(r2(shx)));
        shinge.setAttribute('cy', String(r2(shy)));
        // one shadow, not a stack of them: the parts are opaque and the group carries the darkness
        shade.style.opacity = String(r2(0.17 * (1 - 0.25 * lift)));
        cn.setAttribute('cx', String(C + 0.6));
        cn.setAttribute('cy', String(C + 0.8));
        cp.setAttribute('cx', String(r2(px + 0.6)));
        cp.setAttribute('cy', String(r2(py + 0.8)));
        cp.style.opacity = String(r2(1 - lift));
        // the legs, each lit by its own direction
        facets(needle, legFacets(C, C, hx, hy, 0.7, 3.6), angleOf(C, C, hx, hy));
        const pdeg = angleOf(px, py, hx, hy);
        facets(pencil, legFacets(px, py, hx, hy, 2.6, 3.6), pdeg);
        // the lead holder near the point, and the lead
        const len = Math.hypot(hx - px, hy - py) || 1;
        const ux = (hx - px) / len, uy = (hy - py) / len;
        const quad = (d0: number, d1: number, w0: number, w1: number) => {
          const x0 = px + ux * d0, y0 = py + uy * d0, x1 = px + ux * d1, y1 = py + uy * d1;
          return `${r2(x0 + uy * w0)} ${r2(y0 - ux * w0)} ${r2(x1 + uy * w1)} ${r2(y1 - ux * w1)} ${r2(x1 - uy * w1)} ${r2(y1 + ux * w1)} ${r2(x0 - uy * w0)} ${r2(y0 + ux * w0)}`;
        };
        holder.setAttribute('points', quad(4.2, 14, 3, 3.3));
        lead.setAttribute('points', `${r2(px)} ${r2(py)} ${r2(px + ux * 4.4 - uy * 1.5)} ${r2(py + uy * 4.4 + ux * 1.5)} ${r2(px + ux * 4.4 + uy * 1.5)} ${r2(py + uy * 4.4 - ux * 1.5)}`);
        head.setAttribute('transform', `translate(${r2(hx)} ${r2(hy)}) scale(${pose.scale})`);
        glow.style.left = `${r2(hx - 9)}em`;
        glow.style.top = `${r2(hy - 9)}em`;
        glow.style.scale = String(pose.scale);
        arc.setAttribute('d', arcPath(C, C, lineR * K, start + lo, hi - lo));
        const shownR = Math.round(snap(r) * 10) / 10;
        const t = String(shownR);
        if (num.textContent !== t) num.textContent = t;
        const d = `Ø ${Math.round(shownR * 20) / 10}`;
        if (dia.textContent !== d) dia.textContent = d;
      };
      const aria = (rad: number) => {
        sheet.setAttribute('aria-valuenow', String(rad));
        sheet.setAttribute('aria-valuetext', radiusText(rad));
      };

      /* drawing: the lead is on the paper while the radius holds; opening the legs lifts it and starts a new line */
      const pencilDown = () => {
        if (Math.abs(r - lineR) > 1.2) {
          // a new radius: the last whole circle stays as a construction line, a part-drawn arc is gone
          if (swept() >= FULL_SWEEP) ghost.setAttribute('d', arcPath(C, C, lineR * K, 0, 360));
          lineR = r;
          start = a;
          off = lo = hi = 0;
        }
      };
      const sweep = (d: number) => {
        if (Math.abs(r - lineR) > 1.2) pencilDown();
        const before = swept();
        off += d;
        lo = Math.min(lo, off);
        hi = Math.max(hi, off);
        if (hi - lo > 360) {
          if (off >= hi) lo = hi - 360;
          else hi = lo + 360;
        }
        if (before < FULL_SWEEP && swept() >= FULL_SWEEP) {
          hi = lo + 360;
          tick(this, [5]);
          root.toggleAttribute('data-closed', false);
          void root.offsetWidth;
          if (!this.reduced) root.toggleAttribute('data-closed', true);
          status.textContent = `Circle drawn, ${radiusText(snap(lineR))}`;
          this.emit('circle', { radius: snap(lineR) });
        }
      };

      const settled = () => !auto && Math.abs(r - rT) < 0.002 && Math.abs(rv) < 0.02 && Math.abs(a - aT) < 0.01 && Math.abs(av) < 0.05 && Math.abs(lift - liftT) < 0.002 && Math.abs(lv) < 0.02;
      const commit = () => {
        const v = snap(rT);
        if (v === committed) return;
        committed = v;
        status.textContent = radiusText(v);
        this.emit('change', { radius: v, diameter: Math.round(v * 20) / 10 });
      };
      const step$ = (t: number) => {
        frame = 0;
        const dt = last ? Math.min(48, t - last) : 16;
        last = t;
        if (auto) {
          // the swing the keys asked for: once the legs are open, a whole turn with a soft start and end
          if (Math.abs(r - rT) < 0.05 || autoT0) {
            if (!autoT0) {
              autoT0 = t;
              if (swept() >= FULL_SWEEP && Math.abs(r - lineR) > 0.05) ghost.setAttribute('d', arcPath(C, C, lineR * K, 0, 360));
              lineR = r;
              start = a;
              off = lo = hi = 0;
              liftT = 0;
            }
            const f = Math.min(1, (t - autoT0) / SWING_MS);
            const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
            const na = autoFrom + 360 * e;
            sweep(na - a);
            a = aT = na;
            av = 0;
            if (f >= 1) {
              auto = 0;
              autoT0 = 0;
              liftT = 1;
            }
          }
        }
        const pa = a;
        [r, rv] = springStep(r, rv, rT, dt, spring);
        [a, av] = springStep(a, av, aT, dt, spring);
        [lift, lv] = springStep(lift, lv, liftT, dt, { stiffness: 380, damping: 28, mass: 1 });
        if (seeking && Math.abs(a - aT) < 3) {
          seeking = 0;
          if (!radial) liftT = 0;
        }
        if (held && lift < 0.5 && !auto) sweep(a - pa);
        if (settled()) {
          r = rT;
          rv = 0;
          a = aT;
          av = 0;
          lift = liftT;
          lv = 0;
          last = 0;
          draw();
          if (!held) commit();
          return;
        }
        draw();
        frame = raf(step$, this);
      };
      const go = () => {
        if (this.reduced || typeof requestAnimationFrame === 'undefined') {
          if (auto) {
            if (swept() >= FULL_SWEEP && Math.abs(rT - lineR) > 0.05) ghost.setAttribute('d', arcPath(C, C, lineR * K, 0, 360));
            lineR = rT;
            start = aT;
            off = lo = hi = 0;
            sweep(360);
            auto = 0;
            autoT0 = 0;
            liftT = 1;
          }
          r = rT;
          rv = 0;
          a = aT;
          av = 0;
          lift = liftT;
          lv = 0;
          draw();
          if (!held) commit();
          return;
        }
        if (!frame) {
          last = 0;
          frame = raf(step$, this);
        }
      };
      this.onCleanup(() => frame && caf(frame));
      const input = () => {
        const v = snap(rT);
        aria(v);
        this.emit('input', { radius: v, diameter: Math.round(v * 20) / 10 });
      };

      /* 1. a finger on the sheet: the lead follows it; moving out or in opens the legs, moving round draws */
      const local = (e: PointerEvent) => {
        const b = sheet.getBoundingClientRect();
        const u = (b.width || 300) / 300;
        const x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u;
        return { r: Math.hypot(x - C, y - C) / K, deg: angleOf(C, C, x, y) };
      };
      let grabR = 0, fromR = 0, lastDeg = 0, lastR = 0, radial = 0, seeking = 0;
      this.listen(sheet, 'pointerdown', (e: PointerEvent) => {
        if (disabled || (e.button ?? 0) !== 0) return;
        try {
          sheet.setPointerCapture?.(e.pointerId ?? 1);
        } catch {
          /* synthetic */
        }
        e.preventDefault?.();
        auto = 0;
        autoT0 = 0;
        held = true;
        const p = local(e);
        lastDeg = p.deg;
        lastR = grabR = p.r;
        fromR = rT;
        radial = 0;
        // where you take hold, the pencil comes round to with its lead lifted; it goes down once it is under your finger
        aT = a + turnBy(((a % 360) + 360) % 360, p.deg);
        spring = FOLLOW;
        liftT = 1;
        seeking = 1;
        root.toggleAttribute('data-held', true);
        go();
      });
      this.listen(sheet, 'pointermove', (e: PointerEvent) => {
        if (!held) return;
        const p = local(e);
        const d = turnBy(lastDeg, p.deg);
        const round$ = (Math.abs(d) * Math.PI * p.r) / 180, out$ = Math.abs(p.r - lastR);
        lastDeg = p.deg;
        lastR = p.r;
        aT += d;
        // pulling outwards or inwards opens or closes the legs by the same millimetres; only once it is clearly a pull,
        // so a swing that wobbles does not change the size. Opening the legs lifts the lead.
        const dr = p.r - grabR;
        if (!radial && Math.abs(dr) > 1.6) {
          radial = 1;
          seeking = 0;
          liftT = 1;
        }
        if (radial) {
          const nr = fclamp(fromR + dr, MIN, MAX);
          if (Math.abs(nr - rT) > 0.01) {
            rT = nr;
            input();
          }
          if (round$ > 0.8 && round$ > 3 * out$) {
            // swinging again at the new size: the lead goes back down and a new line begins
            radial = 0;
            grabR = p.r;
            fromR = rT;
            liftT = 0;
          }
        }
        go();
      });
      const up = () => {
        if (!held) return;
        held = false;
        seeking = 0;
        root.toggleAttribute('data-held', false);
        rT = snap(rT);
        aT = a;
        spring = SETTLE;
        liftT = 1;
        input();
        go();
      };
      this.listen(sheet, 'pointerup', up);
      this.listen(sheet, 'pointercancel', up);

      /* 2. the keys and the wheel: open the legs, then the compass swings a circle for you */
      const setTo = (nr: number) => {
        rT = snap(nr);
        spring = SETTLE;
        liftT = 1;
        auto = 1;
        autoT0 = 0;
        autoFrom = aT = a;
        input();
        go();
      };
      this.listen(sheet, 'keydown', (e: KeyboardEvent) => {
        if (disabled) return;
        const k = e.key;
        const m = snap(rT);
        const next =
          k === 'ArrowRight' || k === 'ArrowUp' ? m + (e.shiftKey ? 5 : step) :
          k === 'ArrowLeft' || k === 'ArrowDown' ? m - (e.shiftKey ? 5 : step) :
          k === 'PageUp' ? m + 10 : k === 'PageDown' ? m - 10 : k === 'Home' ? MIN : k === 'End' ? MAX : null;
        if (next === null) {
          if (k === 'Enter' || k === ' ') {
            e.preventDefault();
            setTo(m);
          }
          return;
        }
        e.preventDefault();
        if (snap(next) !== m) setTo(next);
      });
      let wheelTimer = 0;
      this.listen(sheet, 'wheel', (e: WheelEvent) => {
        if (disabled) return;
        e.preventDefault();
        const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        rT = snap(fclamp(rT - Math.sign(d) * step, MIN, MAX));
        spring = SETTLE;
        liftT = 1;
        input();
        go();
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => setTo(rT), 380);
      }, { passive: false });
      this.onCleanup(() => clearTimeout(wheelTimer));
      this.listen(root, 'animationend', (e: AnimationEvent) => e.animationName === 'usa-dcmp-close' && root.toggleAttribute('data-closed', false));

      this._api = {
        get: () => snap(rT),
        set: (nr) => {
          rT = snap(nr);
          committed = rT;
          spring = SETTLE;
          aria(rT);
          go();
        },
      };

      // the sheet starts with its circle drawn
      lineR = r;
      start = a;
      hi = 360;
      aria(rT);
      draw();
      fieldGlow(this, glow, () => !disabled);
      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'drafting-compass-18', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
