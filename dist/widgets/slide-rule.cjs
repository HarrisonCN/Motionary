'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18 = require('../chunks/field-kit-18-DiLXT6pW.cjs');
var draftingKit18 = require('../chunks/drafting-kit-18-DO2XB6n3.cjs');

var css = ":is(usa-slide-rule,mo-slide-rule){display:inline-block;vertical-align:middle;min-width:0;width:min(var(--size,480px),100%);max-width:100%}.usa-srul{--sr-accent:var(--usa-rule-accent,var(--mo-kit-accent,#2456E8));--sr-ink:var(--usa-rule-ink,#17191d);--sr-face:var(--usa-rule-face,#fbfbf9);--sr-mute:color-mix(in srgb,currentColor 52%,transparent);position:relative;box-sizing:border-box;display:grid;width:100%;justify-items:center;gap:12px;container-type:inline-size;font:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.usa-srul *,.usa-srul *::before,.usa-srul *::after{box-sizing:border-box}.usa-srul .usa-field-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}.usa-srul[data-disabled]{opacity:.55}.usa-srul-rule{position:relative;width:100%;height:calc(100cqw * 120 / 420);font-size:calc(100cqw / 420);touch-action:pan-y;cursor:pointer}.usa-srul-body,.usa-srul-slide{position:absolute;left:0;top:0;width:420em;height:120em;overflow:visible;pointer-events:none}.usa-srul-body{filter:drop-shadow(0 .7em .8em rgb(18 19 22 / .18)) drop-shadow(0 9em 12em rgb(18 19 22 / .12))}.usa-srul-slidehit{position:absolute;left:12em;top:36em;width:396em;height:48em;cursor:grab;touch-action:none}.usa-srul[data-held]:not([data-cursor]) .usa-srul-slidehit{cursor:grabbing}.usa-srul-cursor{position:absolute;left:0;top:0;width:28em;height:120em;margin-left:-14em;cursor:ew-resize;touch-action:none;will-change:translate}.usa-srul-cursor::before{content:\"\";position:absolute;inset:0 -8em}.usa-srul-cart{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.usa-srul-key{position:absolute;inset:0;outline:none;border-radius:3em}.usa-srul-key:focus-visible{outline:2px solid var(--sr-accent);outline-offset:2px}.usa-srul[data-disabled] :is(.usa-srul-rule,.usa-srul-slidehit,.usa-srul-cursor){cursor:not-allowed}.usa-srul-stock{stroke:rgb(18 19 22 / .13);stroke-width:.4}.usa-srul-brace{stroke:rgb(18 19 22 / .2);stroke-width:.4}.usa-srul-groove{stroke:none}.usa-srul-slideface{stroke:rgb(18 19 22 / .14);stroke-width:.4}.usa-srul-lip{fill:rgb(18 19 22 / .12)}.usa-srul-ticks{fill:none;stroke:var(--sr-ink);stroke-width:.38}.usa-srul-big{font:600 7px/1 Inter,'SF Pro Text',system-ui,sans-serif;text-anchor:middle;fill:var(--sr-ink);font-variant-numeric:tabular-nums}.usa-srul-small{font:500 3.6px/1 Inter,'SF Pro Text',system-ui,sans-serif;text-anchor:middle;fill:color-mix(in srgb,var(--sr-ink) 72%,transparent)}.usa-srul-half{font:500 4.2px/1 Inter,'SF Pro Text',system-ui,sans-serif;text-anchor:middle;fill:color-mix(in srgb,var(--sr-ink) 80%,transparent);font-variant-numeric:tabular-nums}.usa-srul-letter{font:600 5.2px/1 Inter,'SF Pro Text',system-ui,sans-serif;text-anchor:middle;fill:color-mix(in srgb,var(--sr-ink) 62%,transparent)}.usa-srul-maker{font:600 3.8px/1 Inter,'SF Pro Text',system-ui,sans-serif;letter-spacing:1px;text-anchor:end;fill:color-mix(in srgb,var(--sr-ink) 44%,transparent)}.usa-srul-cshadow{fill:none;stroke:rgb(18 19 22 / .07);stroke-width:2.6}.usa-srul-glass{fill:rgb(255 255 255 / .16);stroke:rgb(18 19 22 / .22);stroke-width:.45}.usa-srul-clip{fill:#c9cdd3;stroke:rgb(18 19 22 / .25);stroke-width:.4}.usa-srul-hair{stroke:var(--sr-accent);stroke-width:.55}.usa-srul[data-off] .usa-srul-hair{stroke:color-mix(in srgb,var(--sr-accent) 45%,transparent)}.usa-srul-sheen{position:absolute;left:3em;top:8em;width:7em;height:104em;border-radius:2em;pointer-events:none;background:linear-gradient(180deg,rgb(255 255 255 / .55),rgb(255 255 255 / .08) 40%,rgb(255 255 255 / .28) 72%,rgb(255 255 255 / 0))}.usa-srul [data-mo-rest=\"glow\"]{animation:usa-srul-rest var(--mo-rest-period,5500ms) var(--mo-rest-delay,0ms) infinite}html[data-mo-breath=\"rest\"] .usa-srul [data-mo-rest]{--mo-rest-depth:.5}html:is([data-mo-breath=\"sleep\"],[data-mo-breath=\"still\"]) .usa-srul [data-mo-rest]{--mo-rest-depth:0;animation-play-state:paused}@keyframes usa-srul-rest{0%,100%{opacity:calc(1 - .06 * var(--mo-rest-depth,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}40%{opacity:1;animation-timing-function:cubic-bezier(.3,.2,.1,1)}}.usa-srul-read{display:grid;justify-items:center;gap:2px}.usa-srul-label{font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--sr-mute)}.usa-srul-sum{display:flex;align-items:baseline;gap:8px;font-size:26px;font-weight:600;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.usa-srul-op{font-size:18px;font-weight:500;color:var(--sr-mute)}.usa-srul-p{transition:color .28s}.usa-srul[data-held] .usa-srul-p{color:var(--sr-accent)}.usa-srul[data-off] .usa-srul-p{color:var(--sr-mute)}@media (prefers-reduced-motion:reduce){.usa-srul-p{transition:none}}";

/** A number's place on C or D (0–1), to full precision (drafting-kit-18's logPlace rounds for display). */
const lg = (n) => Math.log10(Math.min(10, Math.max(1, n)));
const L = 360; // the C and D scales, from x = 30 to 390 in a 420-unit drawing
const X0 = 30;
const MARKS = /*#__PURE__*/ draftingKit18.scaleMarks(L);
const ticks = (y, dir) => MARKS.map(([x, s]) => `M${(X0 + x).toFixed(2)} ${y}v${(dir * s * 2.3).toFixed(2)}`).join('');
const figs = (y, small) => {
    let out = '';
    for (let i = 1; i <= 10; i++)
        out += `<text class="usa-srul-big" x="${(X0 + Math.log10(i) * L).toFixed(2)}" y="${y}">${i === 10 ? 1 : i}</text>`;
    for (let i = 11; i <= 19; i++)
        out += `<text class="usa-srul-small" x="${(X0 + Math.log10(i / 10) * L).toFixed(2)}" y="${small}">${i % 10}</text>`;
    return out;
};
/* the A and B scales: squares, two decades over the rule's length, more coarsely divided */
const HALF = /*#__PURE__*/ (() => {
    const out = [];
    for (let d = 0; d < 2; d++) {
        for (let i = 100; i <= 1000;) {
            if (!(d === 1 && i === 100))
                out.push([Math.round((Math.log10(i / 100) + d) * (L / 2) * 1000) / 1000, i % 100 === 0 ? 2.6 : i % 50 === 0 ? 1.8 : 1]);
            i += i < 200 ? 5 : i < 500 ? 10 : 20;
        }
    }
    return out;
})();
const halfTicks = (y, dir) => HALF.map(([x, s]) => `M${(X0 + x).toFixed(2)} ${y}v${(dir * s * 2.1).toFixed(2)}`).join('');
const halfFigs = (y) => {
    let out = '';
    for (let d = 0; d < 2; d++)
        for (let i = d ? 2 : 1; i <= 10; i++)
            out += `<text class="usa-srul-half" x="${(X0 + (Math.log10(i) + d) * (L / 2)).toFixed(2)}" y="${y}">${i === 10 ? 1 : i}</text>`;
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
function defineSlideRule(tag = 'usa-slide-rule') {
    const ctor = base.defineElement(tag, (Base) => class SlideRule extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['a', 'b', 'label', 'disabled', 'haptics'];
        }
        get a() {
            return this._api ? this._api.read().a : draftingKit18.snapReading(this.num('a', 2));
        }
        set a(v) {
            if (this._api)
                this._api.set(v, this.b ?? 1);
            else
                this.setAttribute('a', String(draftingKit18.snapReading(v)));
        }
        get b() {
            return this._api ? this._api.read().b : draftingKit18.snapReading(this.num('b', 3));
        }
        set b(v) {
            if (this._api)
                this._api.set(this.a, v ?? 1);
            else
                this.setAttribute('b', String(draftingKit18.snapReading(v ?? 1)));
        }
        get product() {
            const r = this._api ? this._api.read() : null;
            return r ? r.product : Math.round(draftingKit18.snapReading(this.num('a', 2)) * draftingKit18.snapReading(this.num('b', 3)) * 1000) / 1000;
        }
        changed(name) {
            if ((name === 'a' || name === 'b') && this._api) {
                const r = this._api.read();
                const a = draftingKit18.snapReading(this.num('a', 2)), b = draftingKit18.snapReading(this.num('b', 3));
                if (a !== r.a || b !== r.b)
                    this._api.set(a, b);
                return;
            }
            super.changed(name);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Multiply');
            const n = ++seq;
            const ids = (s) => s.replace(/usa-srul-g-([a-z]+)/g, `usa-srul-g-$1-${n}`);
            const root = fieldKit18.el('div', 'usa-srul');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const rule = fieldKit18.el('div', 'usa-srul-rule');
            rule.setAttribute('role', 'group');
            rule.setAttribute('aria-label', label);
            const body = fieldKit18.svgOf(ids(BODY), 'usa-srul-body', '0 0 420 120');
            const slideArt = fieldKit18.svgOf(ids(SLIDE), 'usa-srul-slide', '0 0 420 120');
            const cursor = fieldKit18.el('div', 'usa-srul-cursor');
            const cursorArt = fieldKit18.svgOf(CURSOR, 'usa-srul-cart', '-14 0 28 120');
            const sheen = fieldKit18.el('div', 'usa-srul-sheen');
            cursor.append(cursorArt, sheen);
            const slideHit = fieldKit18.el('div', 'usa-srul-slidehit');
            const slideKey = fieldKit18.el('div', 'usa-srul-key');
            const hairKey = fieldKit18.el('div', 'usa-srul-key');
            for (const [k, name] of [[slideKey, 'Slide'], [hairKey, 'Hairline']]) {
                k.tabIndex = disabled ? -1 : 0;
                k.setAttribute('role', 'slider');
                k.setAttribute('aria-label', `${name}`);
                k.setAttribute('aria-valuemin', '1');
                k.setAttribute('aria-valuemax', '10');
                if (disabled)
                    k.setAttribute('aria-disabled', 'true');
            }
            slideHit.append(slideKey);
            cursor.append(hairKey);
            rule.append(body, slideArt, slideHit, cursor);
            const read = fieldKit18.el('div', 'usa-srul-read');
            const cap = fieldKit18.el('span', 'usa-srul-label', label);
            const sum = fieldKit18.el('span', 'usa-srul-sum');
            const ea = fieldKit18.el('span', 'usa-srul-n'), eb = fieldKit18.el('span', 'usa-srul-n'), ep = fieldKit18.el('span', 'usa-srul-n usa-srul-p');
            sum.append(ea, fieldKit18.el('span', 'usa-srul-op', '×'), eb, fieldKit18.el('span', 'usa-srul-op', '='), ep);
            read.append(cap, sum);
            const status = fieldKit18.liveNote();
            root.append(rule, read, status);
            this.append(root);
            const slideG = slideArt.querySelector('.usa-srul-slideg');
            /* state: the slide `s` (decades, -1 to 1) and the hairline `x` (0–1 along D), each with a target */
            const start = draftingKit18.ruleFor(draftingKit18.snapReading(this.num('a', 2)), draftingKit18.snapReading(this.num('b', 3)));
            let sT = start.slide, s = sT, sv = 0;
            let xT = start.cursor, x = xT, xv = 0;
            let sSpring = SETTLE, xSpring = SETTLE;
            let committed = JSON.stringify(draftingKit18.ruleRead(sT, xT));
            let frame = 0, last = 0;
            let held = '';
            const reading = () => draftingKit18.ruleRead(s, x);
            const draw = () => {
                slideG.setAttribute('transform', `translate(${Math.round(s * L * 1000) / 1000} 0)`);
                cursor.style.translate = `${Math.round((X0 + x * L) * 1000) / 1000}em 0`;
                const r = reading();
                const ta = draftingKit18.figures(draftingKit18.snapReading(r.a)), tb = r.b === null ? '—' : draftingKit18.figures(draftingKit18.snapReading(r.b));
                const tp = r.b === null ? '—' : draftingKit18.figures(draftingKit18.snapReading(r.a) * draftingKit18.snapReading(r.b));
                if (ea.textContent !== ta)
                    ea.textContent = ta;
                if (eb.textContent !== tb)
                    eb.textContent = tb;
                if (ep.textContent !== tp)
                    ep.textContent = tp;
                root.toggleAttribute('data-off', r.b === null);
            };
            const aria = () => {
                const r = draftingKit18.ruleRead(sT, xT);
                slideKey.setAttribute('aria-valuenow', String(draftingKit18.snapReading(r.a)));
                slideKey.setAttribute('aria-valuetext', `index over ${draftingKit18.figures(draftingKit18.snapReading(r.a))} on D`);
                hairKey.setAttribute('aria-valuenow', String(r.b === null ? 1 : draftingKit18.snapReading(r.b)));
                hairKey.setAttribute('aria-valuetext', r.b === null ? 'off the slide' : `${draftingKit18.figures(draftingKit18.snapReading(r.b))} on C, ${draftingKit18.figures(draftingKit18.snapReading(r.a) * draftingKit18.snapReading(r.b))}`);
            };
            const detail = () => {
                const r = draftingKit18.ruleRead(sT, xT);
                const a = draftingKit18.snapReading(r.a), b = r.b === null ? null : draftingKit18.snapReading(r.b);
                return { a, b, product: b === null ? null : Math.round(a * b * 1000) / 1000 };
            };
            const commit = () => {
                const d = detail();
                const key = JSON.stringify(d);
                if (key === committed)
                    return;
                committed = key;
                status.textContent = d.b === null ? `${draftingKit18.figures(d.a)}, the hairline is off the slide` : `${draftingKit18.figures(d.a)} times ${draftingKit18.figures(d.b)} is ${draftingKit18.figures(d.product ?? 0)}`;
                this.emit('change', { a: d.a, b: d.b, product: d.product });
            };
            const input = () => {
                const d = detail();
                aria();
                this.emit('input', { a: d.a, b: d.b, product: d.product });
            };
            const settled = () => Math.abs(s - sT) < 0.00005 && Math.abs(sv) < 0.0005 && Math.abs(x - xT) < 0.00005 && Math.abs(xv) < 0.0005;
            const step$ = (t) => {
                frame = 0;
                const dt = last ? Math.min(48, t - last) : 16;
                last = t;
                [s, sv] = fieldKit18.springStep(s, sv, sT, dt, sSpring);
                [x, xv] = fieldKit18.springStep(x, xv, xT, dt, xSpring);
                // the ends: the slide stops against its brace, the cursor against the scale ends, with a small knock
                if (x < 0 || x > 1) {
                    x = fieldKit18.fclamp(x, 0, 1);
                    xv = -xv * 0.2;
                }
                if (settled()) {
                    s = sT;
                    x = xT;
                    sv = xv = 0;
                    last = 0;
                    draw();
                    root.toggleAttribute('data-moving', false);
                    if (!held)
                        commit();
                    return;
                }
                draw();
                frame = base.raf(step$, this);
            };
            const go = () => {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    s = sT;
                    x = xT;
                    sv = xv = 0;
                    draw();
                    root.toggleAttribute('data-moving', false);
                    if (!held)
                        commit();
                    return;
                }
                root.toggleAttribute('data-moving', true);
                if (!frame) {
                    last = 0;
                    frame = base.raf(step$, this);
                }
            };
            this.onCleanup(() => frame && base.caf(frame));
            /* settling: on the nearest mark you could read, the slide by its index, the hairline by C (or D off the slide) */
            const snapSlide = (v) => {
                const ia = v < 0 ? v + 1 : v;
                const a = draftingKit18.snapReading(10 ** fieldKit18.fclamp(ia, 0, 1));
                return Math.round((lg(a) - (v < 0 ? 1 : 0)) * 100000) / 100000;
            };
            const snapHair = (v, sl) => {
                const c = v - sl;
                if (c >= -5e-4 && c <= 1.0005)
                    return fieldKit18.fclamp(sl + lg(draftingKit18.snapReading(10 ** fieldKit18.fclamp(c, 0, 1))), 0, 1);
                return lg(draftingKit18.snapReading(10 ** fieldKit18.fclamp(v, 0, 1)));
            };
            /* pointers */
            const unit = () => (rule.getBoundingClientRect().width || 480) / 420;
            let px0 = 0, from = 0;
            const capture = (part, e) => {
                try {
                    part.setPointerCapture?.(e.pointerId ?? 1);
                }
                catch {
                    /* synthetic */
                }
                e.preventDefault?.();
            };
            this.listen(slideHit, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                capture(slideHit, e);
                slideKey.focus?.({ preventScroll: true });
                held = 'slide';
                px0 = e.clientX;
                from = sT;
                sSpring = FOLLOW;
                root.toggleAttribute('data-held', true);
                microKit16.tick(this, 3);
            });
            this.listen(cursor, 'pointerdown', (e) => {
                if (disabled || (e.button ?? 0) !== 0)
                    return;
                e.stopPropagation?.();
                capture(cursor, e);
                hairKey.focus?.({ preventScroll: true });
                held = 'cursor';
                px0 = e.clientX;
                from = xT;
                xSpring = FOLLOW;
                root.toggleAttribute('data-held', true);
                root.toggleAttribute('data-cursor', true);
                microKit16.tick(this, 3);
            });
            // a tap on the rule's stock brings the hairline to the finger
            this.listen(rule, 'pointerdown', (e) => {
                if (disabled || held || (e.button ?? 0) !== 0)
                    return;
                const b = rule.getBoundingClientRect();
                const ux = (e.clientX - b.left) / unit();
                capture(rule, e);
                held = 'cursor';
                px0 = e.clientX;
                xT = fieldKit18.fclamp((ux - X0) / L, 0, 1);
                from = xT;
                xSpring = SETTLE;
                root.toggleAttribute('data-held', true);
                root.toggleAttribute('data-cursor', true);
                go();
                input();
            });
            const move = (e) => {
                if (!held)
                    return;
                const d = (e.clientX - px0) / unit() / L;
                if (held === 'slide') {
                    sT = fieldKit18.fclamp(from + d, -0.985, 0.985);
                    // crossing zero the left index takes over from the right one: the same rule, read the other way
                }
                else {
                    xT = fieldKit18.fclamp(from + d, 0, 1);
                    xSpring = FOLLOW;
                }
                go();
                input();
            };
            const up = () => {
                if (!held)
                    return;
                const was = held;
                held = '';
                root.toggleAttribute('data-held', false);
                root.toggleAttribute('data-cursor', false);
                if (was === 'slide') {
                    sT = snapSlide(sT);
                    sSpring = SETTLE;
                }
                else {
                    xT = snapHair(xT, sT);
                    xSpring = SETTLE;
                }
                microKit16.tick(this, 2);
                go();
                input();
            };
            for (const part of [slideHit, cursor, rule]) {
                this.listen(part, 'pointermove', move);
                this.listen(part, 'pointerup', up);
                this.listen(part, 'pointercancel', up);
            }
            /* keys: the slide steps its index a readable mark at a time; the hairline steps along C (or D off the slide) */
            const stepped = (v, dir, big) => {
                const n0 = draftingKit18.snapReading(10 ** fieldKit18.fclamp(v, 0, 1));
                const st = draftingKit18.readStep(dir > 0 ? n0 : Math.max(1, n0 - 0.001)) * (big ? 10 : 1);
                return draftingKit18.snapReading(fieldKit18.fclamp(n0 + dir * st, 1, 10));
            };
            this.listen(slideKey, 'keydown', (e) => {
                if (disabled)
                    return;
                const k = e.key;
                const dir = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0;
                if (!dir && k !== 'Home')
                    return;
                e.preventDefault();
                const r = draftingKit18.ruleRead(sT, xT);
                const b = r.b === null ? 1 : draftingKit18.snapReading(r.b);
                const a = k === 'Home' ? 1 : stepped(lg(draftingKit18.snapReading(r.a)), dir, k.startsWith('Page') || e.shiftKey);
                // keep the same index unless the hairline would run off the rule
                const idx = sT < 0 ? -1 : 0;
                let ns = lg(a) + idx;
                if (ns + lg(b) > 1 || ns + lg(b) < 0)
                    ns = draftingKit18.ruleFor(a, b).slide;
                sT = Math.round(ns * 100000) / 100000;
                sSpring = SETTLE;
                go();
                input();
            });
            this.listen(hairKey, 'keydown', (e) => {
                if (disabled)
                    return;
                const k = e.key;
                const dir = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0;
                if (!dir && k !== 'Home' && k !== 'End')
                    return;
                e.preventDefault();
                const r = draftingKit18.ruleRead(sT, xT);
                if (k === 'Home')
                    xT = fieldKit18.fclamp(sT, 0, 1);
                else if (k === 'End')
                    xT = fieldKit18.fclamp(sT + 1, 0, 1);
                else if (r.b === null)
                    xT = lg(stepped(xT, dir, k.startsWith('Page') || e.shiftKey));
                else
                    xT = fieldKit18.fclamp(sT + lg(stepped(lg(draftingKit18.snapReading(r.b)), dir, k.startsWith('Page') || e.shiftKey)), 0, 1);
                xT = snapHair(xT, sT);
                xSpring = SETTLE;
                go();
                input();
            });
            let wheelTimer = 0;
            this.listen(rule, 'wheel', (e) => {
                if (disabled)
                    return;
                e.preventDefault();
                const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
                xT = fieldKit18.fclamp(xT - fieldKit18.fclamp(d, -60, 60) / 6000, 0, 1);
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
                    const p = draftingKit18.ruleFor(draftingKit18.snapReading(a), draftingKit18.snapReading(b));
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
            fieldKit18.fieldGlow(this, sheen, () => !disabled);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'slide-rule-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSlideRule = defineSlideRule;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/slide-rule.cjs.map