'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('./glass-33-DKPMgjZF.cjs');

const TOASTERS = [];
let seq = 0;
const ICON = { default: 'bell', success: 'success', info: 'info', warning: 'warning', error: 'error', loading: '' };
function target() {
    if (TOASTERS.length)
        return TOASTERS[TOASTERS.length - 1];
    if (typeof document === 'undefined' || !customElements.get('usa-glass-toaster'))
        return null;
    document.body.append(document.createElement('usa-glass-toaster'));
    return TOASTERS[TOASTERS.length - 1] || null;
}
function show(input, type, extra) {
    const o = typeof input === 'string' ? { ...extra, title: input } : { ...input };
    if (type)
        o.type = type;
    const e = { ...o, id: o.id || `toast-${++seq}`, type: o.type || 'default', title: o.title || '', created: Date.now() };
    target()?.add(e);
    return e.id;
}
/**
 * Show a glass toast in the page's glass toaster (one is added to the page when there is none):
 * `glassToast('Saved')`, `glassToast.success('Sent', { description })`, `glassToast.promise(save(), { loading, success,
 * error })`, `glassToast.update(id, {...})`, `glassToast.dismiss(id)`.
 */
const glassToast = /*#__PURE__*/ Object.assign((input, options) => show(input, undefined, options), {
    success: (t, o) => show(t, 'success', o),
    info: (t, o) => show(t, 'info', o),
    warning: (t, o) => show(t, 'warning', o),
    error: (t, o) => show(t, 'error', o),
    loading: (t, o) => show(t, 'loading', o),
    promise(p, msg, o) {
        const id = show(msg.loading, 'loading', o);
        const pr = typeof p === 'function' ? p() : p;
        pr.then((v) => show({ ...o, id, title: typeof msg.success === 'function' ? msg.success(v) : msg.success }, 'success'), (e) => show({ ...o, id, title: typeof msg.error === 'function' ? msg.error(e) : msg.error }, 'error'));
        return pr;
    },
    update: (id, o) => show({ ...o, id }),
    dismiss(id) {
        for (const t of TOASTERS) {
            if (id)
                t.remove(id);
            else
                t.remove('*');
        }
    },
});
function defineGlassToaster(tag = 'usa-glass-toaster') {
    const ctor = base.defineElement(tag, (Base) => class GlassToaster extends Base {
        static get observedAttributes() {
            return ['position', 'max-visible', 'duration', 'gap', 'label', 'hotkey'];
        }
        get toast() {
            return glassToast;
        }
        mount() {
            const pos = glass33.oneOf(this.getAttribute('position'), ['bottom-right', 'bottom-center', 'bottom-left', 'top-right', 'top-center', 'top-left'], 'bottom-right');
            const top = pos.startsWith('top');
            const maxVisible = glass33.numIn(this.getAttribute('max-visible'), 1, 10, 3);
            const life = glass33.numIn(this.getAttribute('duration'), 0, 600000, 5000);
            const gap = glass33.numIn(this.getAttribute('gap'), 0, 40, 10);
            const hotkey = this.str('hotkey', 'F6');
            const label = this.str('label', 'Notifications');
            const region = moments.make('section', 'usa-lg usa-lg-toaster');
            region.dataset.position = pos;
            region.setAttribute('aria-label', `${label} (${hotkey})`);
            region.tabIndex = -1;
            const list = moments.make('ol', 'usa-lg-toast-list');
            list.setAttribute('aria-live', 'polite');
            region.append(list);
            this.append(region);
            const toasts = [];
            let expanded = false;
            let paused = false;
            const layout = () => {
                let off = 0;
                const n = toasts.length;
                for (let i = n - 1, depth = 0; i >= 0; i--, depth++) {
                    const t = toasts[i];
                    const look = glass33.stackLook(depth, maxVisible, expanded, gap);
                    const y = expanded ? off : look.y;
                    t.el.style.setProperty('--y', `${top ? y : -y}px`);
                    t.el.style.setProperty('--s', String(look.scale));
                    t.el.style.setProperty('--o', String(look.opacity));
                    t.el.style.zIndex = String(1000 - depth);
                    t.el.toggleAttribute('data-behind', depth >= maxVisible && !expanded);
                    t.el.setAttribute('aria-hidden', String(depth >= maxVisible && !expanded));
                    if (!expanded && depth > 0)
                        t.el.style.setProperty('--fit', `${toasts[n - 1].h}px`);
                    else
                        t.el.style.removeProperty('--fit');
                    off += t.h + gap;
                }
                region.style.setProperty('--stack-h', `${expanded ? Math.max(0, off - gap) : toasts.length ? toasts[n - 1].h + gap * Math.min(n - 1, maxVisible - 1) : 0}px`);
            };
            const arm = (t) => {
                clearTimeout(t.timer);
                const d = t.e.type === 'loading' ? 0 : t.e.duration ?? life;
                if (!d || !Number.isFinite(d) || paused)
                    return;
                t.started = Date.now();
                t.timer = window.setTimeout(() => remove(t.e.id, 'timeout'), t.left);
            };
            const pauseAll = (p) => {
                if (p === paused)
                    return;
                paused = p;
                for (const t of toasts) {
                    if (p) {
                        clearTimeout(t.timer);
                        if (t.started)
                            t.left = Math.max(400, t.left - (Date.now() - t.started));
                        t.started = 0;
                    }
                    else
                        arm(t);
                }
            };
            const fill = (el, e) => {
                el.textContent = '';
                el.dataset.type = e.type;
                el.setAttribute('role', e.type === 'error' || e.type === 'warning' ? 'alert' : 'status');
                const lead = moments.make('span', 'usa-lg-toast-icon');
                if (e.type === 'loading')
                    lead.append(glass33.spinner());
                else {
                    const ic = glass33.glassIcon(e.icon || ICON[e.type], 18);
                    if (ic)
                        lead.append(ic);
                }
                const text = moments.make('div', 'usa-lg-toast-text');
                text.append(moments.make('span', 'usa-lg-toast-title', e.title));
                if (e.description)
                    text.append(moments.make('span', 'usa-lg-toast-desc', e.description));
                el.append(lead, text);
                if (e.action) {
                    const a = moments.make('button', 'usa-lg-toast-action', e.action.label);
                    a.type = 'button';
                    a.addEventListener('click', () => {
                        e.action?.onClick?.();
                        remove(e.id, 'action');
                    });
                    el.append(a);
                }
                const x = moments.make('button', 'usa-lg-toast-x');
                x.type = 'button';
                x.setAttribute('aria-label', 'Dismiss');
                x.append(glass33.glassIcon('x', 12));
                x.addEventListener('click', () => remove(e.id, 'close'));
                el.append(x);
            };
            const ring = (el) => {
                if (this.reduced)
                    return;
                const r = moments.make('span', 'usa-lg-toast-ring');
                r.setAttribute('aria-hidden', 'true');
                el.append(r);
                const a = r.animate([{ transform: 'scale(.6)', opacity: 0.5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 700, easing: glass33.SOFT_OUT });
                a.onfinish = () => r.remove();
            };
            const add = (e) => {
                const had = toasts.find((t) => t.e.id === e.id);
                if (had) {
                    had.e = { ...had.e, ...e };
                    fill(had.el, had.e);
                    had.h = had.el.offsetHeight || had.h;
                    had.left = had.e.duration ?? life;
                    arm(had);
                    layout();
                    if (e.type === 'success')
                        microKit16.tick(this, 8);
                    return;
                }
                const el = moments.make('li', 'usa-lg-glass usa-lg-toast');
                fill(el, e);
                list.append(el);
                const t = { e, el, glass: glass33.glassify(el, { strength: 18, dispersion: 0.1 }), left: e.duration ?? life, started: 0, timer: 0, h: el.offsetHeight || 64 };
                toasts.push(t);
                layout();
                if (!this.reduced)
                    el.animate([{ translate: `0 ${top ? -24 : 24}px`, scale: '.9', opacity: 0 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: 520, easing: glass33.SPRING_OUT });
                ring(el);
                swipe(t);
                arm(t);
                microKit16.tick(this, 6);
                this.emit('show', { id: e.id });
            };
            const remove = (id, reason = 'dismiss') => {
                const list_ = id === '*' ? toasts.slice() : toasts.filter((t) => t.e.id === id);
                for (const t of list_) {
                    clearTimeout(t.timer);
                    toasts.splice(toasts.indexOf(t), 1);
                    const done = () => {
                        t.glass.dispose();
                        t.el.remove();
                    };
                    if (this.reduced || typeof t.el.animate !== 'function')
                        done();
                    else {
                        const dx = t.el.dataset.swiped ? t.el.dataset.swiped : '0px';
                        const a = t.el.animate([{ translate: '0 0', scale: '1', opacity: 1 }, { translate: `${dx} 0`, scale: '.92', opacity: 0 }], { duration: 220, easing: glass33.SOFT_OUT, fill: 'forwards' });
                        a.onfinish = done;
                    }
                    this.emit('dismiss', { id: t.e.id, reason });
                }
                if (!toasts.length) {
                    expanded = false;
                    paused = false;
                    region.removeAttribute('data-expanded');
                }
                layout();
            };
            const swipe = (t) => {
                let s = null;
                const dir = pos.endsWith('left') ? -1 : 1;
                t.el.addEventListener('pointerdown', (e) => {
                    if (e.target.closest('button'))
                        return;
                    s = { id: e.pointerId, x0: e.clientX, t0: performance.now() };
                    try {
                        t.el.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* synthetic */
                    }
                });
                t.el.addEventListener('pointermove', (e) => {
                    if (!s || e.pointerId !== s.id)
                        return;
                    const dx = e.clientX - s.x0;
                    const along = dx * dir > 0 ? dx : dx * 0.2;
                    t.el.style.setProperty('--dx', `${along}px`);
                });
                const up = (e) => {
                    if (!s || e.pointerId !== s.id)
                        return;
                    const dx = e.clientX - s.x0;
                    const v = dx / Math.max(1, performance.now() - s.t0);
                    s = null;
                    if (dx * dir > 0 && glass33.swipeDismiss(dx, v, t.el.offsetWidth)) {
                        t.el.dataset.swiped = `${dir * (t.el.offsetWidth + 40)}px`;
                        remove(t.e.id, 'swipe');
                    }
                    else
                        t.el.style.removeProperty('--dx');
                };
                t.el.addEventListener('pointerup', up);
                t.el.addEventListener('pointercancel', up);
            };
            const setExpanded = (v) => {
                expanded = v && toasts.length > 0;
                region.toggleAttribute('data-expanded', expanded);
                for (const t of toasts)
                    t.h = t.el.offsetHeight || t.h;
                layout();
                pauseAll(v);
            };
            this.listen(region, 'pointerenter', () => setExpanded(true));
            this.listen(region, 'pointerleave', () => !region.contains(document.activeElement) && setExpanded(false));
            this.listen(region, 'focusin', () => setExpanded(true));
            this.listen(region, 'focusout', (e) => {
                if (!e.relatedTarget || !region.contains(e.relatedTarget))
                    setExpanded(false);
            });
            let back = null;
            this.listen(document, 'keydown', (e) => {
                if (e.key !== hotkey || !toasts.length)
                    return;
                e.preventDefault();
                if (region.contains(document.activeElement)) {
                    back?.focus?.();
                    back = null;
                }
                else {
                    back = document.activeElement;
                    const b = toasts[toasts.length - 1].el.querySelector('button');
                    (b || region).focus();
                }
            });
            this.listen(region, 'keydown', (e) => {
                if (e.key === 'Escape') {
                    const el = document.activeElement?.closest('.usa-lg-toast');
                    const t = toasts.find((x) => x.el === el);
                    if (t)
                        remove(t.e.id, 'escape');
                    back?.focus?.();
                    back = null;
                }
            });
            this.listen(document, 'visibilitychange', () => pauseAll(document.hidden || expanded));
            const api = { add, remove };
            TOASTERS.push(api);
            this.onCleanup(() => {
                TOASTERS.splice(TOASTERS.indexOf(api), 1);
                for (const t of toasts) {
                    clearTimeout(t.timer);
                    t.glass.dispose();
                }
                toasts.length = 0;
                region.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassToaster = defineGlassToaster;
exports.glassToast = glassToast;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-toaster-CylrGAlt.cjs.map