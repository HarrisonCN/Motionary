'use strict';

var base = require('./base-Gf7P220y.cjs');
var shared = require('./shared-Cy83NvQG.cjs');
var pressFeel = require('./press-feel-z4Rt9gFY.cjs');

var css = "usa-segmented{--usa-seg-c:#2456E8;position:relative;display:inline-flex;align-items:stretch;align-self:center;padding:3px;border-radius:12px;background:color-mix(in srgb,#15171b 7%,transparent);box-shadow:inset 0 1px 2px rgb(18 19 22/.1),inset 0 0 0 .5px rgb(18 19 22/.06);isolation:isolate;max-width:100%;font:600 13px/1 Inter,'SF Pro Text',system-ui,sans-serif;letter-spacing:-.005em;touch-action:pan-y;user-select:none;-webkit-user-select:none}.usa-seg-thumb{position:absolute;top:3px;bottom:3px;left:3px;z-index:-1;border-radius:9px;background:var(--usa-seg-thumb,linear-gradient(#fff,#fbfbfc));box-shadow:0 0 0 .5px rgb(18 19 22/.07),0 1px 1px rgb(18 19 22/.1),0 3px 9px -2px rgb(18 19 22/.18);transform:scaleY(var(--usa-seg-squash,1));transform-origin:50% 50%}usa-segmented[data-variant=\"pill\"]{border-radius:999px}usa-segmented[data-variant=\"pill\"] .usa-seg-thumb{border-radius:999px;background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/0) 60%),var(--usa-seg-c);box-shadow:0 1px 1px rgb(18 19 22/.14),0 4px 10px -3px color-mix(in srgb,var(--usa-seg-c) 60%,transparent)}usa-segmented[data-variant=\"pill\"] .usa-seg-item{border-radius:999px}usa-segmented[data-variant=\"pill\"] .usa-seg-item[data-selected]{color:#fff}usa-segmented[data-variant=\"outline\"]{background:none;box-shadow:inset 0 0 0 1px color-mix(in srgb,#15171b 18%,transparent)}usa-segmented[data-variant=\"outline\"] .usa-seg-thumb{background:color-mix(in srgb,var(--usa-seg-c) 6%,transparent);box-shadow:inset 0 0 0 1.5px var(--usa-seg-c)}usa-segmented[data-variant=\"outline\"] .usa-seg-item[data-selected]{color:var(--usa-seg-c)}.usa-seg-item{flex:1 1 0;min-width:0;padding:8px 14px;border:0;border-radius:9px;background:none;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;opacity:.62;transition:opacity .22s,color .22s}.usa-seg-item:hover:not([data-selected]){opacity:.85}.usa-seg-item[data-selected]{opacity:1}.usa-seg-item:focus-visible{outline:2px solid var(--usa-seg-c);outline-offset:1px}@media (max-width:420px){.usa-seg-item{padding:8px 9px}}@media (prefers-reduced-motion:reduce){.usa-seg-item{transition:none}}";

const SEGMENTED_VARIANTS = ['ios', 'pill', 'outline'];
/** The thumb's spring (position and width; about 3 % overshoot). */
const SEGMENTED_SPRING = { damping: 30 };
/** How much the thumb stretches (extra width, px) at speed `v` px/s: grows with speed, at most a third of its width. */
const segStretch = (v, w) => Math.min(w / 3, Math.abs(v) * 0.045);
/** The segment whose middle is nearest `x` (the thumb's middle). */
function nearestSegment(x, mids) {
    let best = 0;
    mids.forEach((m, i) => {
        if (Math.abs(m - x) < Math.abs(mids[best] - x))
            best = i;
    });
    return best;
}
function defineSegmented(tag = 'usa-segmented') {
    return base.defineElement(tag, (Base) => {
        class UsaSegmented extends Base {
            constructor() {
                super(...arguments);
                this._segs = [];
                this._v = 0;
                this._thumb = null;
                this._x = 0;
                this._xv = 0;
                this._w = 0;
                this._wv = 0;
                this._held = false;
                this._skip = false;
                this._frame = 0;
                this._placed = false;
            }
            static get observedAttributes() {
                return ['variant', 'label', 'value'];
            }
            get segments() {
                return this._segs;
            }
            get value() {
                return this._v;
            }
            set value(v) {
                this.select(v, false);
            }
            mount() {
                const v = this.str('variant', 'ios');
                this.dataset.variant = SEGMENTED_VARIANTS.includes(v) ? v : 'ios';
                this.setAttribute('role', 'radiogroup');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', this.str('label', 'Options'));
                this._segs = shared.ownChildren(this);
                if (!this.querySelector(':scope > .usa-seg-thumb')) {
                    const t = document.createElement('span');
                    t.className = 'usa-seg-thumb';
                    t.setAttribute('aria-hidden', 'true');
                    t.setAttribute('data-usa-part', '');
                    this.prepend(t);
                }
                this._thumb = this.querySelector('.usa-seg-thumb');
                const pre = this._segs.findIndex((s) => s.hasAttribute('selected') || s.getAttribute('aria-checked') === 'true');
                this._v = shared.clampN(pre >= 0 ? pre : this.num('value', 0) | 0, 0, Math.max(0, this._segs.length - 1));
                this._segs.forEach((s, i) => {
                    s.classList.add('usa-seg-item');
                    s.setAttribute('role', 'radio');
                    this.listen(s, 'click', () => !this._skip && this.select(i, true));
                    this.listen(s, 'keydown', (e) => {
                        const j = shared.arrowIndex(e, i, this._segs.length);
                        if (j < 0)
                            return;
                        e.preventDefault();
                        this.select(j, true);
                        this._segs[j].focus();
                    });
                });
                // 18.1 press feel: the pressed segment sinks and settles on spring.alive (not on a 17 page)
                pressFeel.pressFeel(this, (e) => e.target?.closest?.('.usa-seg-item') ?? null);
                this.sync(false);
                this.onCleanup(() => {
                    if (this._frame)
                        base.caf(this._frame);
                    this._frame = 0;
                });
                // 18.11: drag the thumb from the chosen segment; it follows the finger and lands on the nearest segment
                let down = -1, startX = 0, startTx = 0, dragging = false;
                this.listen(this, 'pointerdown', (e) => {
                    const item = e.target?.closest?.('.usa-seg-item');
                    const i = item ? this._segs.indexOf(item) : -1;
                    if (i !== this._v || (e.button ?? 0) !== 0)
                        return;
                    down = i;
                    dragging = false;
                    startX = e.clientX;
                    startTx = this._x;
                });
                this.listen(this, 'pointermove', (e) => {
                    if (down < 0)
                        return;
                    if (!dragging && Math.abs(e.clientX - startX) < 5)
                        return;
                    if (!dragging) {
                        dragging = true;
                        try {
                            this.setPointerCapture?.(e.pointerId ?? 1);
                        }
                        catch {
                            /* synthetic */
                        }
                    }
                    const last = this._segs[this._segs.length - 1];
                    const max = last ? last.offsetLeft + last.offsetWidth - this._w : this._x;
                    const min = this._segs[0]?.offsetLeft ?? 0;
                    this._held = true;
                    this._x = Math.min(max, Math.max(min, startTx + e.clientX - startX));
                    this._xv = 0;
                    this.run();
                });
                const up = () => {
                    if (down < 0)
                        return;
                    down = -1;
                    if (!dragging)
                        return;
                    this._held = false;
                    this._skip = true;
                    const mids = this._segs.map((s) => s.offsetLeft + s.offsetWidth / 2);
                    const j = nearestSegment(this._x + this._w / 2, mids);
                    if (j !== this._v)
                        this.select(j, true);
                    else
                        this.run();
                    setTimeout(() => (this._skip = false), 0);
                };
                this.listen(this, 'pointerup', up);
                this.listen(this, 'pointercancel', up);
                if (typeof ResizeObserver === 'function') {
                    const ro = new ResizeObserver(() => this.place(false));
                    ro.observe(this);
                    this.onCleanup(() => ro.disconnect());
                }
            }
            sync(animate) {
                this._segs.forEach((s, i) => {
                    s.setAttribute('aria-checked', String(i === this._v));
                    s.tabIndex = i === this._v ? 0 : -1;
                    s.toggleAttribute('data-selected', i === this._v);
                });
                this.place(animate);
            }
            /** Draw the thumb at `_x` / `_w`, stretched by its speed (to the side it is going) and a touch flatter. */
            paint() {
                const t = this._thumb;
                if (!t)
                    return;
                const extra = segStretch(this._xv, this._w);
                const x = this._xv < 0 ? this._x - extra * 0.6 : this._x - extra * 0.4;
                t.style.left = `${Math.round(x * 100) / 100}px`;
                t.style.width = `${Math.round((this._w + extra) * 100) / 100}px`;
                t.style.setProperty('--usa-seg-squash', String(Math.round((1 - Math.min(0.08, extra / Math.max(1, this._w) * 0.24)) * 1000) / 1000));
            }
            run() {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    const s = this._segs[this._v];
                    if (s && !this._held) {
                        this._x = s.offsetLeft;
                        this._w = s.offsetWidth;
                    }
                    this._xv = this._wv = 0;
                    this.paint();
                    return;
                }
                if (this._frame)
                    return;
                let last = 0;
                const step = (now) => {
                    this._frame = 0;
                    const dt = Math.min(64, last ? now - last : 16);
                    last = now;
                    const s = this._segs[this._v];
                    if (!s)
                        return;
                    // read each frame: a new pick, a resize or a drag changes where the thumb is going
                    const tx = s.offsetLeft, tw = s.offsetWidth;
                    let left = dt / 1000;
                    while (left > 1e-9) {
                        const h = Math.min(0.004, left);
                        if (!this._held) {
                            this._xv += (-320 * (this._x - tx) - SEGMENTED_SPRING.damping * this._xv) * h;
                            this._x += this._xv * h;
                        }
                        this._wv += (-320 * (this._w - tw) - SEGMENTED_SPRING.damping * this._wv) * h;
                        this._w += this._wv * h;
                        left -= h;
                    }
                    const rest = !this._held && Math.abs(this._x - tx) < 0.2 && Math.abs(this._xv) < 4 && Math.abs(this._w - tw) < 0.2 && Math.abs(this._wv) < 4;
                    if (rest) {
                        this._x = tx;
                        this._w = tw;
                        this._xv = this._wv = 0;
                        this.paint();
                        return;
                    }
                    this.paint();
                    this._frame = base.raf(step, this);
                };
                this._frame = base.raf(step, this);
            }
            place(animate) {
                const s = this._segs[this._v];
                const t = this._thumb;
                if (!s || !t)
                    return;
                if (!animate || !this._placed || !this._w) {
                    if (!this._held) {
                        this._x = s.offsetLeft;
                        this._w = s.offsetWidth;
                        this._xv = this._wv = 0;
                    }
                    this._placed = !!s.offsetWidth;
                    this.paint();
                    return;
                }
                this.run();
            }
            changed(name) {
                // 13.1.0: `value` is observed — setting it selects that segment (a re-mount kept the previous selection)
                if (name === 'value')
                    this.select(this.num('value', 0), false);
                else
                    super.changed(name);
            }
            select(i, user) {
                const v = shared.clampN(i | 0, 0, Math.max(0, this._segs.length - 1));
                if (v === this._v)
                    return;
                this._v = v;
                this.sync(true);
                if (user)
                    this.emit('change', { value: v, label: this._segs[v]?.textContent?.trim() || '' });
            }
        }
        return UsaSegmented;
    }, { id: 'segmented', text: css });
}

exports.SEGMENTED_VARIANTS = SEGMENTED_VARIANTS;
exports.defineSegmented = defineSegmented;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/segmented-lXlu1rUW.cjs.map