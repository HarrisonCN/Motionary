import { defineElement, raf, caf } from '../base.js';
import { pressFeel } from '../physics/press-feel.js';
import css from './switch.css.js';
export const SWITCH_VARIANTS = ['ios', 'daynight', 'bounce', 'liquid'];
/** The thumb's spring (about 4 % overshoot) and the fill's slower one, which trails the thumb. */
export const SWITCH_THUMB = { stiffness: 420, damping: 30 };
export const SWITCH_FILL = { stiffness: 170, damping: 22 };
/** One step of a unit-mass spring toward `to` (semi-implicit Euler in 4 ms slices). Returns `[x, v]`, v per second. */
export function switchSpring(x, v, to, dtMs, s) {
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
export const switchLanding = (p, v) => (Math.abs(v) > 3 ? v > 0 : p >= 0.5);
export function defineSwitch(tag = 'usa-switch') {
    // contract-exempt: attr-unobserved(checked) — state reflected by the element itself (set the property instead); observing it would re-mount on every change
    return defineElement(tag, (Base) => {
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
                        caf(this._frame);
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
                pressFeel(this, () => (this.flag('disabled') ? null : this.querySelector('.usa-sw-track')));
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
                    this._frame = raf(step, this);
                };
                this._frame = raf(step, this);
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
