'use strict';

var base = require('./base-Gf7P220y.cjs');
var pressFeel = require('./press-feel-z4Rt9gFY.cjs');

var css = "@property --usa-sw-g{syntax:'<length>';inherits:true;initial-value:0px}usa-switch{--usa-sw-c:#2456E8;--usa-sw-w:52px;--usa-sw-h:30px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;-webkit-tap-highlight-color:transparent;vertical-align:middle;outline:none;border-radius:999px;touch-action:pan-y;user-select:none;-webkit-user-select:none}usa-switch[disabled]{opacity:.45;cursor:not-allowed}.usa-sw-track{--usa-sw-t:calc(var(--usa-sw-w) - var(--usa-sw-h));--usa-sw-g:0px;transition:--usa-sw-g .24s cubic-bezier(.3,1.35,.5,1);position:relative;flex:none;width:var(--usa-sw-w);height:var(--usa-sw-h);border-radius:999px;background:color-mix(in srgb,#15171b 13%,transparent);box-shadow:inset 0 1px 2px rgb(18 19 22/.16),inset 0 0 0 .5px rgb(18 19 22/.06);overflow:hidden}.usa-sw-fill{position:absolute;inset:0;border-radius:999px;background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/0) 55%),var(--usa-sw-c);box-shadow:inset 0 1px 2px rgb(0 0 0/.18);transform:scale(clamp(0,var(--f,0),1));opacity:clamp(0,calc(var(--f,0)*4),1);transform-origin:calc(var(--usa-sw-h)/2 + var(--p,0)*var(--usa-sw-t)) 50%}.usa-sw-thumb{position:absolute;top:3px;left:calc(3px + var(--p,0)*(var(--usa-sw-t) - var(--usa-sw-g)));width:calc(var(--usa-sw-h) - 6px + var(--usa-sw-g));height:calc(var(--usa-sw-h) - 6px);border-radius:999px;background:linear-gradient(#fff,#f3f4f6);box-shadow:0 0 0 .5px rgb(18 19 22/.08),0 1px 1px rgb(18 19 22/.16),0 3px 8px -1px rgb(18 19 22/.2)}usa-switch[data-variant=\"ios\"][data-press] .usa-sw-track{--usa-sw-g:7px}usa-switch[data-variant=\"daynight\"]{--usa-sw-w:64px;--usa-sw-h:32px}usa-switch[data-variant=\"daynight\"] .usa-sw-track{background:linear-gradient(#d4eaff,#9ccbf5);box-shadow:inset 0 1px 3px rgb(18 19 22/.18)}usa-switch[data-variant=\"daynight\"] .usa-sw-fill{background:linear-gradient(#0f1a3c,#1d2b5e);transform:none;opacity:clamp(0,var(--f,0),1)}usa-switch[data-variant=\"daynight\"] .usa-sw-thumb{background:radial-gradient(circle at 38% 34%,#fffaf0,#ffd27a 62%,#f4b448);box-shadow:0 0 0 3px rgb(255 214 120/calc(.28*(1 - var(--p,0)))),0 1px 1px rgb(18 19 22/.16),0 3px 8px -1px rgb(18 19 22/.2)}usa-switch[data-variant=\"daynight\"] .usa-sw-thumb::before{content:\"\";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 34% 34%,#f4f6fb,#d9dfeb 70%);opacity:clamp(0,var(--p,0),1)}usa-switch[data-variant=\"daynight\"] .usa-sw-thumb::after{content:\"\";position:absolute;width:30%;height:30%;left:54%;top:26%;border-radius:50%;background:rgb(120 132 160/.22);box-shadow:inset 0 1px 1px rgb(90 100 130/.18);opacity:clamp(0,var(--p,0),1)}usa-switch[data-variant=\"daynight\"] .usa-sw-deco{position:absolute;inset:0;background:radial-gradient(circle,#fff 1px,transparent 1.5px) 12px 8px/14px 11px;opacity:calc(clamp(0,var(--f,0),1)*.85);transform:translateY(calc((1 - clamp(0,var(--f,0),1))*6px))}usa-switch[data-variant=\"liquid\"] .usa-sw-fill{right:auto;width:calc(var(--usa-sw-h) + clamp(0,var(--f,0),1.08)*var(--usa-sw-t));transform:none;opacity:clamp(0,calc(var(--f,0)*3),1);background:linear-gradient(rgb(255 255 255/.18),rgb(255 255 255/0) 55%),linear-gradient(90deg,#7CC4FF,#2456E8)}usa-switch:focus-visible .usa-sw-track{box-shadow:inset 0 1px 2px rgb(18 19 22/.16),0 0 0 3px color-mix(in srgb,var(--usa-sw-c) 38%,transparent)}@media (prefers-reduced-motion:reduce){.usa-sw-thumb,.usa-sw-fill,.usa-sw-deco,.usa-sw-track{transition:none!important}}";

const SWITCH_VARIANTS = ['ios', 'daynight', 'bounce', 'liquid'];
/** The thumb's spring (about 4 % overshoot) and the fill's slower one, which trails the thumb. */
const SWITCH_THUMB = { stiffness: 420, damping: 30 };
const SWITCH_FILL = { stiffness: 170, damping: 22 };
/** One step of a unit-mass spring toward `to` (semi-implicit Euler in 4 ms slices). Returns `[x, v]`, v per second. */
function switchSpring(x, v, to, dtMs, s) {
    let left = Math.min(64, Math.max(0, dtMs)) / 1000;
    while (left > 1e-9) {
        const h = Math.min(0.004, left);
        v += (-s.stiffness * (x - to) - s.damping * v) * h;
        x += v * h;
        left -= h;
    }
    return [x, v];
}
/** Where a released drag lands: past half way, or a flick (|v| over 3 widths a second) toward a side. */
const switchLanding = (p, v) => (Math.abs(v) > 3 ? v > 0 : p >= 0.5);
function defineSwitch(tag = 'usa-switch') {
    // contract-exempt: attr-unobserved(checked) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
    return base.defineElement(tag, (Base) => {
        class UsaSwitch extends Base {
            constructor() {
                super(...arguments);
                this._on = false;
                this._input = null;
                this._track = null;
                this._p = 0;
                this._pv = 0;
                this._f = 0;
                this._fv = 0;
                this._held = false;
                this._skipClick = false;
                this._frame = 0;
                this._last = 0;
            }
            static get observedAttributes() {
                return ['variant', 'label', 'name', 'value', 'disabled'];
            }
            get checked() {
                return this._on;
            }
            set checked(v) {
                this.toggle(!!v, false);
            }
            mount() {
                const v = this.str('variant', 'ios');
                this.dataset.variant = SWITCH_VARIANTS.includes(v) ? v : 'ios';
                if (!this.querySelector(':scope > .usa-sw-track')) {
                    const t = document.createElement('span');
                    t.className = 'usa-sw-track';
                    t.setAttribute('aria-hidden', 'true');
                    t.setAttribute('data-usa-part', '');
                    t.innerHTML = '<span class="usa-sw-fill"></span><span class="usa-sw-deco"></span><span class="usa-sw-thumb"></span>';
                    this.prepend(t);
                }
                this.setAttribute('role', 'switch');
                if (!this.hasAttribute('tabindex'))
                    this.tabIndex = 0;
                // 13.1.0: a disabled switch says so to assistive tech (it already ignored clicks and keys)
                if (this.flag('disabled'))
                    this.setAttribute('aria-disabled', 'true');
                else
                    this.removeAttribute('aria-disabled');
                if (!this.hasAttribute('aria-label') && !this.textContent?.trim())
                    this.setAttribute('aria-label', this.str('label', 'Toggle'));
                this._on = this.flag('checked');
                if (this.str('name', '') && !this._input) {
                    this._input = document.createElement('input');
                    this._input.type = 'hidden';
                    this._input.setAttribute('data-usa-part', '');
                    this.appendChild(this._input);
                }
                const track = this.querySelector('.usa-sw-track');
                this._track = track;
                this._p = this._f = this._on ? 1 : 0;
                this._pv = this._fv = 0;
                this.paint();
                this.sync(false);
                this.onCleanup(() => {
                    if (this._frame)
                        base.caf(this._frame);
                    this._frame = 0;
                });
                // 18.11: drag the thumb; it stays under the finger, and where (or how fast) you let go decides the side
                let startX = 0, startP = 0, dragging = false, lastX = 0, lastT = 0, vel = 0, down = false;
                this.listen(this, 'pointerdown', (e) => {
                    if (this.flag('disabled') || (e.button ?? 0) !== 0)
                        return;
                    down = true;
                    dragging = false;
                    startX = lastX = e.clientX;
                    lastT = e.timeStamp || 0;
                    startP = this._p;
                    vel = 0;
                    if (!this.reduced)
                        this.toggleAttribute('data-press', true);
                    try {
                        this.setPointerCapture?.(e.pointerId ?? 1);
                    }
                    catch {
                        /* synthetic */
                    }
                });
                this.listen(this, 'pointermove', (e) => {
                    if (!down)
                        return;
                    const travel = Math.max(1, track.getBoundingClientRect().width - track.getBoundingClientRect().height);
                    if (!dragging && Math.abs(e.clientX - startX) < 4)
                        return;
                    dragging = true;
                    const t = e.timeStamp || lastT + 16;
                    if (t > lastT)
                        vel = ((e.clientX - lastX) / travel / (t - lastT)) * 1000;
                    lastX = e.clientX;
                    lastT = t;
                    this._held = true;
                    this._p = Math.min(1, Math.max(0, startP + (e.clientX - startX) / travel));
                    this._pv = 0;
                    this.run();
                });
                const up = () => {
                    if (!down)
                        return;
                    down = false;
                    this.removeAttribute('data-press');
                    if (!dragging)
                        return;
                    this._held = false;
                    this._skipClick = true;
                    const on = switchLanding(this._p, vel);
                    this._pv = vel;
                    if (on !== this._on)
                        this.toggle(on, true);
                    else
                        this.run();
                    setTimeout(() => (this._skipClick = false), 0);
                };
                this.listen(this, 'pointerup', up);
                this.listen(this, 'pointercancel', up);
                this.listen(this, 'pointerleave', () => !down && this.removeAttribute('data-press'));
                // 18.1 press feel: the track sinks while pressed and settles on spring.alive (not on a 17 page)
                pressFeel.pressFeel(this, () => (this.flag('disabled') ? null : this.querySelector('.usa-sw-track')));
                this.listen(this, 'click', () => !this._skipClick && this.toggle(undefined, true));
                this.listen(this, 'keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        this.toggle(undefined, true);
                    }
                });
            }
            /** The thumb (--p), the fill (--f) and their speed (--v, for the squash) as CSS variables on the track. */
            paint() {
                const t = this._track;
                if (!t)
                    return;
                t.style.setProperty('--p', String(Math.round(this._p * 1000) / 1000));
                t.style.setProperty('--f', String(Math.round(Math.min(1.08, Math.max(-0.08, this._f)) * 1000) / 1000));
            }
            run() {
                if (this.reduced || typeof requestAnimationFrame === 'undefined') {
                    const to = this._on ? 1 : 0;
                    if (!this._held)
                        this._p = to;
                    this._f = this._held ? this._p : to;
                    this._pv = this._fv = 0;
                    this.paint();
                    return;
                }
                if (this._frame)
                    return;
                this._last = 0;
                const step = (now) => {
                    this._frame = 0;
                    const to = this._on ? 1 : 0; // read each frame: a tap mid-flight turns the thumb round
                    const dt = this._last ? now - this._last : 16;
                    this._last = now;
                    if (!this._held)
                        [this._p, this._pv] = switchSpring(this._p, this._pv, to, dt, SWITCH_THUMB);
                    [this._f, this._fv] = switchSpring(this._f, this._fv, this._held ? this._p : to, dt, SWITCH_FILL);
                    const rest = !this._held && Math.abs(this._p - to) < 0.002 && Math.abs(this._pv) < 0.02 && Math.abs(this._f - to) < 0.002 && Math.abs(this._fv) < 0.02;
                    if (rest) {
                        this._p = this._f = to;
                        this._pv = this._fv = 0;
                        this.paint();
                        return;
                    }
                    this.paint();
                    this._frame = base.raf(step, this);
                };
                this._frame = base.raf(step, this);
            }
            sync(animate) {
                this.setAttribute('aria-checked', String(this._on));
                this.toggleAttribute('data-on', this._on);
                this.toggleAttribute('data-animate', animate && !this.reduced);
                if (this._input) {
                    this._input.name = this.str('name', '');
                    this._input.value = this.str('value', 'on');
                    this._input.disabled = !this._on;
                }
                this.run();
                if (!animate || this.reduced)
                    return;
                const thumb = this.querySelector('.usa-sw-thumb');
                // the squash lands when the thumb arrives (about 40 % into the spring) and rings out like the spring does
                if (thumb && this.dataset.variant === 'bounce')
                    this.motion(thumb, [{ scale: '1 1' }, { scale: '1 1', offset: 0.32 }, { scale: '1.28 .78', offset: 0.46 }, { scale: '.94 1.06', offset: 0.64 }, { scale: '1.02 .98', offset: 0.8 }, { scale: '1 1' }], { duration: 560, easing: 'linear' });
                const fill = this.querySelector('.usa-sw-fill');
                if (fill && this.dataset.variant === 'liquid')
                    this.motion(fill, [{ borderRadius: '999px' }, { borderRadius: '42% 58% 58% 42% / 50% 50% 50% 50%', offset: 0.35 }, { borderRadius: '999px' }], { duration: 620, easing: 'ease-out' });
            }
            toggle(force, user = false) {
                if (this.flag('disabled') && user)
                    return;
                const next = typeof force === 'boolean' ? force : !this._on;
                if (next === this._on)
                    return;
                this._on = next;
                this.toggleAttribute('checked', next);
                this.sync(user);
                if (user)
                    this.emit('change', { checked: next });
            }
        }
        return UsaSwitch;
    }, { id: 'switch', text: css });
}

exports.SWITCH_VARIANTS = SWITCH_VARIANTS;
exports.defineSwitch = defineSwitch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/switch-PiPTXQim.cjs.map