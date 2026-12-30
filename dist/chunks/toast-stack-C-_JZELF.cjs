'use strict';

var base = require('./base-Gf7P220y.cjs');
var viewport = require('./viewport-5zWD9mRI.cjs');
var shared = require('./shared-Cy83NvQG.cjs');
var widgets_modal = require('./sheet-DSNgdY--.cjs');

var css = "usa-toast-stack{position:fixed;z-index:2147482000;width:min(360px,calc(100vw - 24px));pointer-events:none;--usa-tstack-bg:rgb(24 26 31/.95);--usa-tstack-fg:#f4f5f7}usa-toast-stack[contained]{position:absolute;width:min(360px,calc(100% - 24px))}usa-toast-stack[data-position^=\"bottom\"]{bottom:calc(12px + var(--usa-kb,0px))}usa-toast-stack[data-position^=\"top\"]{top:12px}usa-toast-stack[data-position$=\"right\"]{right:12px}usa-toast-stack[data-position$=\"left\"]{left:12px}usa-toast-stack[data-position$=\"center\"]{left:50%;transform:translateX(-50%)}.usa-tstack-list{position:relative;list-style:none;margin:0;padding:0;min-height:1px;transition:height .42s cubic-bezier(.3,1.15,.5,1)}.usa-tstack{position:absolute;left:0;right:0;display:flex;align-items:center;gap:11px;box-sizing:border-box;padding:11px 10px 11px 12px;border-radius:14px;overflow:hidden;background:linear-gradient(rgb(255 255 255/.07),rgb(255 255 255/0) 42%),var(--usa-tstack-bg);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);color:var(--usa-tstack-fg);box-shadow:inset 0 0 0 .5px rgb(255 255 255/.1),inset 0 .5px 0 rgb(255 255 255/.14),0 1px 2px rgb(0 0 0/.2),0 14px 34px -12px rgb(0 0 0/.5);font:500 14px/1.38 system-ui,sans-serif;letter-spacing:-.003em;pointer-events:auto;touch-action:pan-y;transition:transform .5s cubic-bezier(.3,1.18,.5,1),opacity .3s;user-select:none}.usa-tstack[data-dragging]{transition:transform .5s cubic-bezier(.3,1.18,.5,1);cursor:grabbing}usa-toast-stack[data-position^=\"bottom\"] .usa-tstack{bottom:0;transform-origin:50% 100%}usa-toast-stack[data-position^=\"top\"] .usa-tstack{top:0;transform-origin:50% 0}.usa-tstack>*{transition:opacity .24s}.usa-tstack[data-behind]>*{opacity:0}.usa-tstack[data-behind]{box-shadow:inset 0 0 0 .5px rgb(255 255 255/.08),0 1px 2px rgb(0 0 0/.18),0 10px 24px -12px rgb(0 0 0/.4)}.usa-tstack-icon{--c:#6f97ff;flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--c) 18%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 34%,transparent);color:var(--c)}.usa-tstack-icon svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.usa-tstack-success .usa-tstack-icon{--c:#45c98a}.usa-tstack-warning .usa-tstack-icon{--c:#f3b84a}.usa-tstack-error .usa-tstack-icon{--c:#f27a72}.usa-tstack-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.usa-tstack-text strong{font-weight:650}.usa-tstack-text strong+span{opacity:.68;font-size:13px}.usa-tstack-action{flex:none;border:0;border-radius:8px;padding:6px 10px;background:rgb(255 255 255/.1);box-shadow:inset 0 0 0 .5px rgb(255 255 255/.12);color:inherit;font:600 13px system-ui,sans-serif;cursor:pointer;transition:background .18s,transform .18s}.usa-tstack-action:hover{background:rgb(255 255 255/.16)}.usa-tstack-action:active{transform:scale(.96)}.usa-tstack-close{flex:none;display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:7px;background:none;color:inherit;opacity:.5;font-size:17px;line-height:1;cursor:pointer;padding:0;transition:opacity .18s,background .18s}.usa-tstack-close:hover{opacity:.95;background:rgb(255 255 255/.08)}.usa-tstack-action:focus-visible,.usa-tstack-close:focus-visible{outline:2px solid #6f97ff;outline-offset:1px}.usa-tstack-time{position:absolute;left:16px;right:16px;bottom:0;height:1.5px;border-radius:1px;background:currentColor;opacity:.22;transform-origin:0 50%;animation:usa-tstack-time var(--usa-tstack-d,4s) linear forwards}usa-toast-stack[data-expanded] .usa-tstack-time{animation-play-state:paused}@keyframes usa-tstack-time{from{transform:scaleX(1)}to{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.usa-tstack,.usa-tstack-list,.usa-tstack>*{transition:none}.usa-tstack-time{animation:none;opacity:0}}";

const TOAST_POSITIONS = ['bottom-right', 'bottom-left', 'bottom-center', 'top-right', 'top-left', 'top-center'];
const ICONS = { info: 'ℹ', success: '✓', warning: '!', error: '✕' };
const svg = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
/** Drawn glyphs for each type (the text glyphs above stay as the fallback text of the icon). */
const GLYPHS = {
    info: svg('M8 7.2v4.3M8 4.6v.1'),
    success: svg('M4.3 8.4l2.4 2.3 5-5.2'),
    warning: svg('M8 4.4v4.4M8 11.3v.1'),
    error: svg('M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6'),
};
/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
function toastSpring(n = 16, zeta = 0.7) {
    const w = 10;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
/** Does a release with offset `dx` (px) and speed `v` (px/ms) throw the toast away? */
function toastThrown(dx, v) {
    return Math.abs(dx) > 80 || (Math.abs(v) > 0.5 && Math.abs(dx) > 12 && Math.sign(v) === Math.sign(dx));
}
let tid = 0;
function defineToastStack(tag = 'usa-toast-stack') {
    installToastTriggers();
    return base.defineElement(tag, (Base) => {
        class UsaToastStack extends Base {
            constructor() {
                super(...arguments);
                this._list = null;
                this._timers = new Map();
                this._hover = false;
            }
            static get observedAttributes() {
                return ['position', 'duration', 'max'];
            }
            get count() {
                return this._list ? this._list.querySelectorAll(':scope > .usa-tstack:not([data-leaving])').length : 0;
            }
            mount() {
                const pos = this.str('position', 'bottom-right');
                this.dataset.position = TOAST_POSITIONS.includes(pos) ? pos : 'bottom-right';
                this.setAttribute('role', 'region');
                if (!this.hasAttribute('aria-label'))
                    this.setAttribute('aria-label', 'Notifications');
                this._list = this.querySelector(':scope > .usa-tstack-list') || shared.part('ol', 'usa-tstack-list', { 'aria-live': 'polite', 'aria-relevant': 'additions' });
                if (!this._list.isConnected)
                    this.append(this._list);
                const expand = (on) => {
                    this._hover = on;
                    this.toggleAttribute('data-expanded', on);
                    this.layout();
                    for (const [id, t] of this._timers)
                        on ? this.pause(id, t) : this.resume(id);
                };
                this.listen(this, 'pointerenter', () => expand(true));
                this.listen(this, 'pointerleave', () => expand(false));
                this.listen(this, 'focusin', () => expand(true));
                this.listen(this, 'focusout', (e) => !this.contains(e.relatedTarget) && expand(false));
                this.onCleanup(() => this._timers.forEach((t) => t.h && clearTimeout(t.h)));
                this.onCleanup(viewport.watchViewport()); // 13.3.0: bottom stacks sit above the soft keyboard (--usa-kb)
            }
            pause(_id, t) {
                if (!t.h)
                    return;
                clearTimeout(t.h);
                t.h = 0;
                t.left -= Date.now() - t.start;
            }
            resume(id) {
                const t = this._timers.get(id);
                if (!t || t.h)
                    return;
                t.start = Date.now();
                t.h = setTimeout(() => this.dismiss(id, 'timeout'), Math.max(400, t.left));
            }
            show(input) {
                const o = typeof input === 'string' ? { message: input } : input || {};
                const id = `usa-tstack-${++tid}`;
                const type = o.type && ICONS[o.type] ? o.type : 'info';
                const li = shared.part('li', `usa-tstack usa-tstack-${type}`, { id, role: type === 'error' ? 'alert' : 'status' });
                const icon = shared.part('span', 'usa-tstack-icon', { 'aria-hidden': 'true' });
                icon.innerHTML = GLYPHS[type];
                li.append(icon);
                const txt = shared.part('div', 'usa-tstack-text');
                if (o.title)
                    txt.append(Object.assign(document.createElement('strong'), { textContent: o.title }));
                if (o.message)
                    txt.append(Object.assign(document.createElement('span'), { textContent: o.message }));
                li.append(txt);
                if (o.action) {
                    const b = shared.part('button', 'usa-tstack-action', { type: 'button' });
                    b.textContent = o.action.label;
                    b.addEventListener('click', () => {
                        o.action?.onClick?.();
                        this.dismiss(id, 'action');
                    });
                    li.append(b);
                }
                const x = shared.part('button', 'usa-tstack-close', { type: 'button', 'aria-label': 'Dismiss' }, '×');
                x.addEventListener('click', () => this.dismiss(id, 'close'));
                li.append(x);
                this.swipe(li, id);
                this._list?.prepend(li);
                const top = this.dataset.position?.startsWith('top');
                const sign = top ? -1 : 1;
                this.motion(li, this.reduced
                    ? [{ opacity: 0 }, { opacity: 1 }]
                    : toastSpring().map((k, i, all) => ({ opacity: Math.min(1, (i / (all.length - 1)) * 3), translate: `0 ${(sign * 120 * (1 - k)).toFixed(2)}%`, scale: (0.92 + 0.08 * k).toFixed(4) })), { duration: this.reduced ? 150 : 520, easing: 'linear' });
                this.layout();
                const dur = o.duration ?? this.num('duration', 4000);
                if (dur > 0) {
                    // the hairline at the foot runs down the time left; it stops with the timer while the stack is open
                    const line = shared.part('span', 'usa-tstack-time', { 'aria-hidden': 'true' });
                    line.style.setProperty('--usa-tstack-d', `${dur}ms`);
                    li.append(line);
                    this._timers.set(id, { left: dur, start: Date.now(), h: 0 });
                    if (!this._hover)
                        this.resume(id);
                }
                this.emit('show', { id, ...o });
                return id;
            }
            dismiss(id, reason = 'api') {
                const li = this._list?.querySelector(`#${id}`);
                const t = this._timers.get(id);
                if (t?.h)
                    clearTimeout(t.h);
                this._timers.delete(id);
                if (!li || li.hasAttribute('data-leaving'))
                    return;
                li.setAttribute('data-leaving', '');
                const dx = Number(li.dataset.dx || 0);
                const v = Number(li.dataset.v || 0);
                const base = li.style.transform || 'none';
                li.style.translate = '';
                // thrown: off at the speed it was thrown (a slow push still leaves briskly); otherwise a short drift and fade
                const thrown = reason === 'swipe';
                const away = thrown ? Math.sign(dx || v || 1) * Math.max(li.offsetWidth || 360, 360) * 1.15 : 24;
                const ms = thrown ? Math.max(160, Math.min(320, Math.abs(away - dx) / Math.max(1.6, Math.abs(v)))) : 280;
                const a = this.motion(li, this.reduced
                    ? [{ opacity: 1 }, { opacity: 0 }]
                    : thrown
                        ? [{ opacity: 1, translate: `${dx}px 0` }, { opacity: 0, translate: `${away}px 0` }]
                        : [{ opacity: 1, transform: base, filter: 'blur(0px)' }, { opacity: 0, transform: `${base} translateY(${this.dataset.position?.startsWith('top') ? -8 : 8}px) scale(.97)`, filter: 'blur(2px)' }], { duration: this.reduced ? 120 : ms, easing: thrown ? 'cubic-bezier(.2,.6,.4,1)' : 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' });
                const rm = () => {
                    li.remove();
                    this.layout();
                };
                if (a)
                    a.finished.then(rm, rm);
                else
                    rm();
                this.emit('dismiss', { id, reason });
            }
            clear() {
                this._list?.querySelectorAll(':scope > .usa-tstack').forEach((li) => this.dismiss(li.id, 'clear'));
            }
            /** Collapsed: newest in front, older ones scaled down peeking behind. Expanded: a list. */
            layout() {
                if (!this._list)
                    return;
                const items = Array.from(this._list.querySelectorAll(':scope > .usa-tstack:not([data-leaving])'));
                const max = Math.max(1, this.num('max', 3));
                const dir = this.dataset.position?.startsWith('top') ? 1 : -1;
                let y = 0;
                items.forEach((li, k) => {
                    const h = li.offsetHeight || 56;
                    const tf = this._hover ? `translateY(${dir * y}px)` : `translateY(${dir * k * 10}px) scale(${(1 - k * 0.05).toFixed(3)})`;
                    li.style.transform = tf;
                    li.style.zIndex = String(100 - k);
                    li.style.opacity = !this._hover && k >= max ? '0' : '';
                    li.toggleAttribute('inert', !this._hover && k > 0);
                    li.toggleAttribute('data-behind', !this._hover && k > 0);
                    y += h + 10;
                });
                this._list.style.height = this._hover && items.length ? `${y}px` : '';
            }
            swipe(li, id) {
                let x0 = NaN;
                let last = { x: 0, t: 0 };
                let v = 0;
                let back = null;
                li.addEventListener('pointerdown', (e) => {
                    if (e.target.closest('button'))
                        return;
                    back?.cancel();
                    back = null;
                    x0 = e.clientX;
                    last = { x: e.clientX, t: e.timeStamp || Date.now() };
                    v = 0;
                    li.setPointerCapture?.(e.pointerId);
                });
                li.addEventListener('pointermove', (e) => {
                    if (Number.isNaN(x0))
                        return;
                    const dx = e.clientX - x0;
                    const t = e.timeStamp || Date.now();
                    const dt = Math.max(1, t - last.t);
                    // a light low-pass on the finger's speed (px/ms)
                    v = v * 0.4 + ((e.clientX - last.x) / dt) * 0.6;
                    last = { x: e.clientX, t };
                    li.dataset.dx = String(dx);
                    li.dataset.v = String(v);
                    li.toggleAttribute('data-dragging', true);
                    li.style.translate = `${dx}px 0`;
                    li.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 320));
                });
                const up = () => {
                    if (Number.isNaN(x0))
                        return;
                    x0 = NaN;
                    li.removeAttribute('data-dragging');
                    const dx = Number(li.dataset.dx || 0);
                    if (toastThrown(dx, v)) {
                        li.style.opacity = '';
                        this.dismiss(id, 'swipe');
                        return;
                    }
                    li.style.translate = '';
                    li.style.opacity = '';
                    li.dataset.dx = '0';
                    li.dataset.v = '0';
                    // a short drag springs back to its place
                    if (dx && !this.reduced)
                        back = this.motion(li, toastSpring(14, 0.62).map((k) => ({ translate: `${(dx * (1 - k)).toFixed(2)}px 0` })), { duration: 420, easing: 'linear' });
                };
                li.addEventListener('pointerup', up);
                li.addEventListener('pointercancel', up);
            }
        }
        return UsaToastStack;
    }, { id: 'toast', text: css });
}
/** Show a toast on the first `<usa-toast-stack>` of the page (one is created when missing). */
function stackToast(input, stack) {
    defineToastStack();
    let s = stack || document.querySelector('mo-toast-stack,usa-toast-stack');
    if (!s) {
        s = document.createElement('usa-toast-stack');
        document.body.append(s);
    }
    return s.show(input);
}
let trig = false;
function installToastTriggers() {
    widgets_modal.delegateTriggers();
    if (trig || typeof document === 'undefined')
        return;
    trig = true;
    // contract-exempt: lifecycle-global-listener(document click) — one delegated listener for [data-usa-toast] triggers, installed once per page, never per element
    document.addEventListener('click', (e) => {
        const t = e.target?.closest?.('[data-usa-toast]');
        if (!t)
            return;
        const target = t.getAttribute('data-usa-target');
        const s = target ? document.getElementById(target) : null;
        stackToast({ message: t.getAttribute('data-usa-toast') || '', title: t.getAttribute('data-usa-toast-title') || undefined, type: t.getAttribute('data-usa-toast-type') || 'info' }, s);
    });
}

exports.TOAST_POSITIONS = TOAST_POSITIONS;
exports.defineToastStack = defineToastStack;
exports.stackToast = stackToast;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/chunks/toast-stack-C-_JZELF.cjs.map