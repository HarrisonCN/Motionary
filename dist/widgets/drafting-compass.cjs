'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18 = require('../chunks/field-kit-18-DiLXT6pW.cjs');
var watchCrownKit18 = require('../chunks/watch-crown-kit-18-1RIidsHm.cjs');
var draftingKit18 = require('../chunks/drafting-kit-18-DO2XB6n3.cjs');

var css = ":is(usa-drafting-compass,mo-drafting-compass){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}.usa-dcmp{--dc-accent:var(--usa-compass-accent,var(--mo-kit-accent,#2456E8));--dc-ink:var(--usa-compass-ink,#17191d);--dc-paper:var(--usa-compass-paper,#F8F9FB);--dc-mute:color-mix(in srgb,currentColor 52%,transparent);position:relative;box-sizing:border-box;display:inline-grid;justify-items:center;gap:12px;font:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.usa-dcmp *,.usa-dcmp *::before,.usa-dcmp *::after{box-sizing:border-box}.usa-dcmp .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-dcmp[data-disabled]{opacity:.55}.usa-dcmp-sheet{--_s:min(var(--size,300px),calc(100vw - 32px));position:relative;width:var(--_s);height:var(--_s);font-size:calc(var(--_s) / 300);outline:none;cursor:crosshair;touch-action:none;border-radius:10em;filter:drop-shadow(0 .6em .7em rgb(18 19 22 / .14)) drop-shadow(0 10em 14em rgb(18 19 22 / .1))}.usa-dcmp[data-held] .usa-dcmp-sheet{cursor:grabbing}.usa-dcmp-sheet:focus-visible{outline:2px solid var(--dc-accent);outline-offset:4px}.usa-dcmp[data-disabled] .usa-dcmp-sheet{cursor:not-allowed}.usa-dcmp-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.usa-dcmp-paper{fill:var(--dc-paper);stroke:color-mix(in srgb,var(--dc-ink) 10%,transparent);stroke-width:.6}.usa-dcmp-grid{fill:none;stroke:color-mix(in srgb,var(--dc-ink) 5.5%,transparent);stroke-width:.5}.usa-dcmp-grid5{fill:none;stroke:color-mix(in srgb,var(--dc-ink) 11%,transparent);stroke-width:.6}.usa-dcmp-mark{fill:none;stroke:color-mix(in srgb,var(--dc-ink) 50%,transparent);stroke-width:.5}.usa-dcmp-arc{fill:none;stroke:#3a3c41;stroke-width:1;stroke-linecap:round;stroke-linejoin:round;opacity:.86}.usa-dcmp-ghost{fill:none;stroke:#3a3c41;stroke-width:.7;opacity:.2}.usa-dcmp[data-closed] .usa-dcmp-arc{animation:usa-dcmp-close 640ms cubic-bezier(.2,.7,.15,1) both}@keyframes usa-dcmp-close{0%{stroke-width:1;opacity:.86}30%{stroke-width:1.5;opacity:1}100%{stroke-width:1;opacity:.86}}.usa-dcmp-shade polygon,.usa-dcmp-shinge{fill:#0b0c0e;opacity:.2}.usa-dcmp-contact polygon{fill:#0b0c0e;opacity:.24}.usa-dcmp-f{fill:#8e959e}.usa-dcmp-lit{fill:#f7f8fa;fill-opacity:.82}.usa-dcmp-clamp{fill:#5b6068;stroke:rgb(255 255 255 / .35);stroke-width:.4}.usa-dcmp-lead{fill:#2b2d31}.usa-dcmp-point{fill:#2b2d31}.usa-dcmp-hrim{fill:none;stroke:rgb(18 19 22 / .32);stroke-width:.45}.usa-dcmp-grip{stroke:rgb(18 19 22 / .25);stroke-width:.35}.usa-dcmp-knurl{fill:none;stroke:rgb(18 19 22 / .28);stroke-width:.7;stroke-dasharray:.55 .55}.usa-dcmp-glow{position:absolute;left:0;top:0;width:18em;height:18em;border-radius:50%;pointer-events:none;transform-origin:50% 50%;background:radial-gradient(circle at 34% 30%,rgb(255 255 255 / .9) 0 9%,rgb(255 255 255 / 0) 34%)}.usa-dcmp [data-mo-rest=\"glow\"]{animation:usa-dcmp-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-dcmp [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-dcmp [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-dcmp-rest{0%,100%{opacity:calc(1 - .06 * var(--mo-rest-depth,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{opacity:1;animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-dcmp-read{display:grid;justify-items:center;gap:2px}.usa-dcmp-label{font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--dc-mute)}.usa-dcmp-line{display:flex;align-items:baseline;gap:5px}.usa-dcmp-num{font-size:28px;font-weight:600;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;transition:color .28s}.usa-dcmp-unit{font-size:12px;font-weight:600;letter-spacing:.08em;color:var(--dc-mute)}.usa-dcmp-dia{margin-left:8px;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums;color:var(--dc-mute)}.usa-dcmp-dia::after{content:\" mm\"}.usa-dcmp[data-held] .usa-dcmp-num{color:var(--dc-accent)}@media (prefers-reduced-motion:reduce){.usa-dcmp-arc{animation:none !important}.usa-dcmp-num{transition:none}}";

const MIN = 5, MAX = 60;
const K = 2; // drawing units a millimetre
const C = 150; // the needle's prick, at the centre of a 300-unit sheet
/* the sheet: a 5 mm grid with every fifth line stronger, a centre mark */
const GRID = /*#__PURE__*/ (() => {
    let thin = '', bold = '';
    for (let i = -14; i <= 14; i++) {
        const p = (C + i * 10).toFixed(0);
        const d = `M${p} 6V294M6 ${p}H294`;
        if (i % 5 === 0)
            bold += d;
        else
            thin += d;
    }
    return `<path class="usa-dcmp-grid" d="${thin}"/><path class="usa-dcmp-grid5" d="${bold}"/>`;
})();
/* a leg from (0, y0) to (0, y1) that narrows from w0 to w1, in two facets (left and right of its ridge) */
const leg = (y0, y1, w0, w1) => [`0 ${y0} ${-w0} ${y0} ${-w1} ${y1} 0 ${y1}`, `0 ${y0} ${w0} ${y0} ${w1} ${y1} 0 ${y1}`];
const SHEET = `
<defs>
  <radialGradient id="usa-dcmp-g-hinge" cx=".34" cy=".3" r=".78">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#d9dde2"/><stop offset=".86" stop-color="#9aa1a9"/><stop offset="1" stop-color="#7d848d"/>
  </radialGradient>
  <radialGradient id="usa-dcmp-g-grip" cx=".38" cy=".32" r=".7">
    <stop offset="0" stop-color="#f4f5f7"/><stop offset="1" stop-color="#a7adb5"/>
  </radialGradient>
  <filter id="usa-dcmp-g-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="usa-dcmp-g-tight" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".7"/></filter>
</defs>
<rect class="usa-dcmp-paper" x="2" y="2" width="296" height="296" rx="10"/>
${GRID}
<path class="usa-dcmp-mark" d="M${C - 6} ${C}H${C - 2}M${C + 2} ${C}H${C + 6}M${C} ${C - 6}V${C - 2}M${C} ${C + 2}V${C + 6}"/>
<path class="usa-dcmp-ghost" d=""/>
<path class="usa-dcmp-arc" d=""/>
<g class="usa-dcmp-shade" filter="url(#usa-dcmp-g-soft)"><g class="usa-dcmp-sleg"><polygon points=""/><polygon points=""/></g><circle class="usa-dcmp-shinge" r="9"/></g>
<g class="usa-dcmp-contact" filter="url(#usa-dcmp-g-tight)"><g class="usa-dcmp-cleg"><polygon points=""/><polygon points=""/></g></g>
<g class="usa-dcmp-legs">
  <g class="usa-dcmp-needle"><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-lit" data-side="l" points=""/><polygon class="usa-dcmp-lit" data-side="r" points=""/></g>
  <g class="usa-dcmp-pencil"><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-f" points=""/><polygon class="usa-dcmp-lit" data-side="l" points=""/><polygon class="usa-dcmp-lit" data-side="r" points=""/>
    <rect class="usa-dcmp-clamp" x="-3.4" y="0" width="6.8" height="5" rx="1.4"/><path class="usa-dcmp-lead" d=""/></g>
</g>
<circle class="usa-dcmp-point" cx="${C}" cy="${C}" r="1.2"/>
<g class="usa-dcmp-head">
  <circle class="usa-dcmp-hinge" r="9" fill="url(#usa-dcmp-g-hinge)"/>
  <circle class="usa-dcmp-hrim" r="9"/>
  <circle class="usa-dcmp-grip" r="4.2" fill="url(#usa-dcmp-g-grip)"/>
  <circle class="usa-dcmp-knurl" r="3.4"/>
</g>`;
/* springs: the legs follow a hand closely and settle on spring.alive */
const FOLLOW = { stiffness: 320, damping: 30, mass: 1 };
const SETTLE = { stiffness: 140, damping: 18, mass: 1 };
const SWING_MS = 760; // the swing the keys and the wheel draw for you
let seq = 0;
function defineDraftingCompass(tag = 'usa-drafting-compass') {
    const ctor = base.defineElement(tag, (Base) => class DraftingCompass extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'step', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api ? this._api.get() : draftingKit18.snapRadius(this.num('value', 24), this.num('step', 1), MIN, MAX);
        }
        set value(r) {
            if (this._api)
                this._api.set(r);
            else
                this.setAttribute('value', String(draftingKit18.snapRadius(r, this.num('step', 1), MIN, MAX)));
        }
        changed(name) {
            if (name === 'value' && this._api) {
                const r = draftingKit18.snapRadius(this.num('value', 24), this.num('step', 1), MIN, MAX);
                if (r !== this._api.get())
                    this._api.set(r);
                return;
            }
            super.changed(name);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Radius');
            const step = Math.min(10, Math.max(0.5, this.num('step', 1)));
            const n = ++seq;
            const snap = (r) => draftingKit18.snapRadius(r, step, MIN, MAX);
            const root = fieldKit18.el('div', 'usa-dcmp');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const sheet = fieldKit18.el('div', 'usa-dcmp-sheet');
            const art = fieldKit18.svgOf(SHEET.replace(/usa-dcmp-g-([a-z]+)/g, `usa-dcmp-g-$1-${n}`), 'usa-dcmp-svg', '0 0 300 300');
            const glow = fieldKit18.el('div', 'usa-dcmp-glow');
            sheet.append(art, glow);
            sheet.tabIndex = disabled ? -1 : 0;
            sheet.setAttribute('role', 'slider');
            sheet.setAttribute('aria-label', label);
            sheet.setAttribute('aria-valuemin', String(MIN));
            sheet.setAttribute('aria-valuemax', String(MAX));
            if (disabled)
                sheet.setAttribute('aria-disabled', 'true');
            const read = fieldKit18.el('div', 'usa-dcmp-read');
            const cap = fieldKit18.el('span', 'usa-dcmp-label', label);
            const line = fieldKit18.el('span', 'usa-dcmp-line');
            const num = fieldKit18.el('span', 'usa-dcmp-num');
            const unit = fieldKit18.el('span', 'usa-dcmp-unit', 'mm');
            const dia = fieldKit18.el('span', 'usa-dcmp-dia');
            line.append(num, unit, dia);
            read.append(cap, line);
            const status = fieldKit18.liveNote();
            root.append(sheet, read, status);
            this.append(root);
            const q = (s) => art.querySelector(s);
            const arc = q('.usa-dcmp-arc'), ghost = q('.usa-dcmp-ghost');
            const legs = q('.usa-dcmp-legs'), shade = q('.usa-dcmp-shade'), contact = q('.usa-dcmp-contact');
            const sleg = [...shade.querySelectorAll('polygon')], cleg = [...contact.querySelectorAll('polygon')];
            const shinge = q('.usa-dcmp-shinge');
            const needle = [...q('.usa-dcmp-needle').querySelectorAll('polygon')];
            const pencil = [...q('.usa-dcmp-pencil').querySelectorAll('polygon')];
            const clamp = q('.usa-dcmp-clamp'), lead = q('.usa-dcmp-lead');
            const head = q('.usa-dcmp-head');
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
            const setLeg = (polys, y0, y1, w0, w1) => {
                const [l, rr] = leg(y0, y1, w0, w1);
                polys[0].setAttribute('points', l);
                polys[1].setAttribute('points', rr);
                if (polys.length > 2) {
                    polys[2].setAttribute('points', l);
                    polys[3].setAttribute('points', rr);
                }
            };
            const draw = () => {
                const R = r * K;
                const pose = draftingKit18.compassPose(r);
                const deg = ((a % 360) + 360) % 360;
                // legs in local units: the needle at (0, 0), the hinge at (0, -R/2), the lead at (0, -R)
                setLeg(needle, 0, -R / 2, 0.6, 3.1);
                setLeg(pencil, -R / 2, -R + 6, 3.1, 2.3);
                clamp.setAttribute('y', String(Math.round((-R + 4) * 100) / 100));
                lead.setAttribute('d', `M-1.5 ${-R + 4.2}L0 ${-R}L1.5 ${-R + 4.2}Z`);
                legs.setAttribute('transform', `translate(${C} ${C}) rotate(${Math.round(deg * 100) / 100})`);
                const fl = watchCrownKit18.facetLight(deg);
                needle[2].style.opacity = pencil[2].style.opacity = String(fl.left);
                needle[3].style.opacity = pencil[3].style.opacity = String(fl.right);
                // the shadow: a soft one, cast further the higher the hinge stands, and a tight one where the points touch
                const h = pose.shadow + 0.12 * lift;
                const dx = 2 + 9 * h, dy = 3 + 14 * h;
                setLeg(sleg, 0, -R / 2, 0.8, 3.4);
                setLeg(cleg, 0, -R / 2, 0.5, 2.2);
                const at = deg * Math.PI / 180;
                const hx = C + (R / 2) * Math.sin(at), hy = C - (R / 2) * Math.cos(at);
                shade.setAttribute('transform', `translate(${Math.round(dx * 100) / 100} ${Math.round(dy * 100) / 100})`);
                sleg[0].parentElement.setAttribute('transform', `translate(${C} ${C}) rotate(${Math.round(deg * 100) / 100}) scale(1 ${Math.round((1 + h * 0.18) * 1000) / 1000})`);
                shinge.setAttribute('cx', String(Math.round(hx * 100) / 100));
                shinge.setAttribute('cy', String(Math.round(hy * 100) / 100));
                shinge.setAttribute('r', String(Math.round(9 * pose.scale * 100) / 100));
                contact.setAttribute('transform', 'translate(.8 1.2)');
                cleg[0].parentElement.setAttribute('transform', `translate(${C} ${C}) rotate(${Math.round(deg * 100) / 100})`);
                head.setAttribute('transform', `translate(${Math.round(hx * 100) / 100} ${Math.round(hy * 100) / 100}) scale(${pose.scale})`);
                glow.style.left = `${Math.round((hx - 9) * 100) / 100}em`;
                glow.style.top = `${Math.round((hy - 9) * 100) / 100}em`;
                glow.style.scale = String(pose.scale);
                arc.setAttribute('d', draftingKit18.arcPath(C, C, lineR * K, start + lo, hi - lo));
                const shownR = Math.round(snap(r) * 10) / 10;
                const t = String(shownR);
                if (num.textContent !== t)
                    num.textContent = t;
                const d = `Ø ${Math.round(shownR * 20) / 10}`;
                if (dia.textContent !== d)
                    dia.textContent = d;
            };
            const aria = (rad) => {
                sheet.setAttribute('aria-valuenow', String(rad));
                sheet.setAttribute('aria-valuetext', draftingKit18.radiusText(rad));
            };
            /* drawing: the lead is on the paper while the radius holds; opening the legs lifts it and starts a new line */
            const pencilDown = () => {
                if (Math.abs(r - lineR) > 1.2) {
                    // a new radius: the last whole circle stays as a construction line, a part-drawn arc is gone
                    if (swept() >= draftingKit18.FULL_SWEEP)
                        ghost.setAttribute('d', draftingKit18.arcPath(C, C, lineR * K, 0, 360));
                    lineR = r;
                    start = a;
                    off = lo = hi = 0;
                }
            };
            const sweep = (d) => {
                if (Math.abs(r - lineR) > 1.2)
                    pencilDown();
                const before = swept();
                off += d;
                lo = Math.min(lo, off);
                hi = Math.max(hi, off);
                if (hi - lo > 360) {
                    if (off >= hi)
                        lo = hi - 360;
                    else
                        hi = lo + 360;
                }
                if (before < draftingKit18.FULL_SWEEP && swept() >= draftingKit18.FULL_SWEEP) {
                    hi = lo + 360;
                    microKit16.tick(this, [5]);
                    root.toggleAttribute('data-closed', false);
                    void root.offsetWidth;
                    if (!this.reduced)
                        root.toggleAttribute('data-closed', true);
                    status.textContent = `Circle drawn, ${draftingKit18.radiusText(snap(lineR))}`;
                    this.emit('circle', { radius: snap(lineR) });
                }
            };
            const settled = () => !auto && Math.abs(r - rT) < 0.002 && Math.abs(rv) < 0.02 && Math.abs(a - aT) < 0.01 && Math.abs(av) < 0.05 && Math.abs(lift - liftT) < 0.002 && Math.abs(lv) < 0.02;
            const commit = () => {
                const v = snap(rT);
                if (v === committed)
                    return;
                committed = v;
                status.textContent = draftingKit18.radiusText(v);
                this.emit('change', { radius: v, diameter: Math.round(v * 20) / 10 });
            };
            const step$ = (t) => {
                frame = 0;
                const dt = last ? Math.min(48, t - last) : 16;
                last = t;
                if (auto) {
                    // the swing the keys asked for: once the legs are open, a whole turn with a soft start and end
                    if (Math.abs(r - rT) < 0.05 || autoT0) {
                        if (!autoT0) {
                            autoT0 = t;
                            if (swept() >= draftingKit18.FULL_SWEEP && Math.abs(r - lineR) > 0.05)
                                ghost.setAttribute('d', draftingKit18.arcPath(C, C, lineR * K, 0, 360));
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
                [r, rv] = fieldKit18.springStep(r, rv, rT, dt, spring);
                [a, av] = fieldKit18.springStep(a, av, aT, dt, spring);
                [lift, lv] = fieldKit18.springStep(lift, lv, liftT, dt, { stiffness: 380, damping: 28, mass: 1 });
                if (seeking && Math.abs(a - aT) < 3) {
                    seeking = 0;
                    if (!radial)
                        liftT = 0;
                }
                if (held && lift < 0.5 && !auto)
                    sweep(a - pa);
                if (settled()) {
                    r = rT;
                    rv = 0;
                    a = aT;
                    av = 0;
                    lift = liftT;
                    lv = 0;
                    last = 0;
                    draw();
                    if (!held)
                        commit();
                    return;
                }
                draw();
                frame = base.raf(step$, this);
            };
            const go = () => {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    if (auto) {
                        if (swept() >= draftingKit18.FULL_SWEEP && Math.abs(rT - lineR) > 0.05)
                            ghost.setAttribute('d', draftingKit18.arcPath(C, C, lineR * K, 0, 360));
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
                    if (!held)
                        commit();
                    return;
                }
                if (!frame) {
                    last = 0;
                    frame = base.raf(step$, this);
                }
            };
            this.onCleanup(() => frame && base.caf(frame));
            const input = () => {
                const v = snap(rT);
                aria(v);
                this.emit('input', { radius: v, diameter: Math.round(v * 20) / 10 });
            };
            /* 1. a finger on the sheet: the lead follows it; moving out or in opens the legs, moving round draws */
            const local = (e) => {
                const b = sheet.getBoundingClientRect();
                const u = (b.width || 300) / 300;
                const x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u;
                return { r: Math.hypot(x - C, y - C) / K, deg: watchCrownKit18.angleOf(C, C, x, y) };
            };
            let grabR = 0, fromR = 0, lastDeg = 0, lastR = 0, radial = 0, seeking = 0;
            this.listen(sheet, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                try {
                    sheet.setPointerCapture?.(e.pointerId ?? 1);
                }
                catch {
                    /* synthetic */
                }
                e.preventDefault?.();
                sheet.focus?.({ preventScroll: true });
                auto = 0;
                autoT0 = 0;
                held = true;
                const p = local(e);
                lastDeg = p.deg;
                lastR = grabR = p.r;
                fromR = rT;
                radial = 0;
                // where you take hold, the pencil comes round to with its lead lifted; it goes down once it is under your finger
                aT = a + watchCrownKit18.turnBy(((a % 360) + 360) % 360, p.deg);
                spring = FOLLOW;
                liftT = 1;
                seeking = 1;
                root.toggleAttribute('data-held', true);
                go();
            });
            this.listen(sheet, 'pointermove', (e) => {
                if (!held)
                    return;
                const p = local(e);
                const d = watchCrownKit18.turnBy(lastDeg, p.deg);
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
                    const nr = fieldKit18.fclamp(fromR + dr, MIN, MAX);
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
                if (!held)
                    return;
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
            const setTo = (nr) => {
                rT = snap(nr);
                spring = SETTLE;
                liftT = 1;
                auto = 1;
                autoT0 = 0;
                autoFrom = aT = a;
                input();
                go();
            };
            this.listen(sheet, 'keydown', (e) => {
                if (disabled)
                    return;
                const k = e.key;
                const m = snap(rT);
                const next = k === 'ArrowRight' || k === 'ArrowUp' ? m + (e.shiftKey ? 5 : step) :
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
                if (snap(next) !== m)
                    setTo(next);
            });
            let wheelTimer = 0;
            this.listen(sheet, 'wheel', (e) => {
                if (disabled)
                    return;
                e.preventDefault();
                const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
                rT = snap(fieldKit18.fclamp(rT - Math.sign(d) * step, MIN, MAX));
                spring = SETTLE;
                liftT = 1;
                input();
                go();
                clearTimeout(wheelTimer);
                wheelTimer = window.setTimeout(() => setTo(rT), 380);
            }, { passive: false });
            this.onCleanup(() => clearTimeout(wheelTimer));
            this.listen(root, 'animationend', (e) => e.animationName === 'usa-dcmp-close' && root.toggleAttribute('data-closed', false));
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
            fieldKit18.fieldGlow(this, glow, () => !disabled);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'drafting-compass-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDraftingCompass = defineDraftingCompass;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/drafting-compass.cjs.map