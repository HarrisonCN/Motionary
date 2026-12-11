'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glassKit33 = require('./glass-kit-33-C9mm2MTn.cjs');
var button = require('./button-kG77zm7m.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var card = require('./card-Cw7e7qof.cjs');
var headless = require('./headless-DnAUj626.cjs');

// GlassDialog (glass-dialog.tsx) for plain DOM: a pane of glass that rises over the whole page.
// The page dims and waits behind it; the pane comes up in the middle of the screen, a little past
// its size, then settled, in Card's glass frosted further, and bends the page it covers. Closing
// lets it sink back, faster than it came. Inside, it is laid out as Apple's alerts are.
// The classes, the glass and the motion are the original's; UI SDK's Dialog (the top layer, the
// inert page, the scroll lock, the focus trap, Escape, the outside press, ARIA) is done here by
// hand, the way its dialog and modal code do it. MIT — https://github.com/bilalgursen/liquid-glass
const DIM = 0.3;
const TINT = 0.6;
const BLUR = 10.25;
const PANE = { borderColor: '#000000', borderAlpha: 0.08, borderWidth: 0.3, frostMix: 0.89, frostEdge: 1.15, bendDepth: 0.7, bendCurve: 12 };
const PANE_DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 };
// (One literal: Tailwind reads class names from the source as they are written.)
const MOTION = '[transition:opacity_.2s_ease-out,scale_.6s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)] data-[starting-style]:scale-[0.92] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:[transition:opacity_.15s_cubic-bezier(0.23,1,0.32,1),scale_.15s_cubic-bezier(0.23,1,0.32,1)] motion-reduce:scale-100!';
const PANE_LAYOUT = 'flex-col gap-4 rounded-[38px] px-[22px] pt-[23px] pb-3.5';
const WIDTH = { dialog: 'w-[min(28rem,calc(100%-2rem))]', alert: 'w-[min(20rem,calc(100%-2rem))]' };
const ACTION = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-40 data-[pending]:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0';
const LOOK = {
    quiet: 'bg-current/10 hover:bg-current/15',
    solid: 'bg-[#0088ff] text-white hover:brightness-95 group-data-[glass-tone=dark]/glass:bg-[#0091ff] group-data-[glass-tone=dark]/glass:hover:brightness-110',
    destructive: 'bg-neutral-900/10 text-[#ff383c] hover:bg-neutral-900/15 group-data-[glass-tone=dark]/glass:bg-white/10 group-data-[glass-tone=dark]/glass:text-[#ff4245] group-data-[glass-tone=dark]/glass:hover:bg-white/15',
};
const TABBABLE = 'a[href],button:not(:disabled),input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
function tabbables(root) {
    return [...root.querySelectorAll(TABBABLE)].filter((el) => !el.closest('[inert],[hidden]') && el.tabIndex >= 0 && el.getClientRects().length > 0);
}
const SELECTABLE = /*#__PURE__*/ new Set(['text', 'search', 'url', 'tel', 'email', 'password']);
// The page goes inert around open modal dialogs (counted, so two can share it), and its scroll stops.
const inertCount = /*#__PURE__*/ new WeakMap();
function inertOutside(keep) {
    const keepSet = new Set();
    for (const el of keep)
        for (let n = el; n; n = n.parentElement)
            keepSet.add(n);
    const changed = [];
    for (const el of keep)
        for (let n = el; n && n !== document.body; n = n.parentElement)
            for (const sib of Array.from(n.parentElement?.children ?? [])) {
                if (keepSet.has(sib) || !(sib instanceof HTMLElement) || changed.includes(sib))
                    continue;
                const count = inertCount.get(sib) ?? (sib.inert ? Infinity : 0);
                if (count === 0)
                    sib.inert = true;
                if (count !== Infinity)
                    inertCount.set(sib, count + 1);
                changed.push(sib);
            }
    return () => {
        for (const el of changed) {
            const count = inertCount.get(el);
            if (count === undefined)
                continue;
            if (count <= 1) {
                el.inert = false;
                inertCount.delete(el);
            }
            else
                inertCount.set(el, count - 1);
        }
    };
}
let locks = 0;
let unlock = null;
function lockScroll() {
    if (locks++ === 0) {
        const root = document.documentElement;
        const gutter = window.innerWidth - root.clientWidth;
        const before = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter, behavior: root.style.scrollBehavior };
        root.style.overflow = 'hidden';
        root.style.scrollBehavior = 'auto';
        if (gutter > 0)
            root.style.scrollbarGutter = 'stable';
        unlock = () => {
            root.style.overflow = before.overflow;
            root.style.scrollbarGutter = before.gutter;
            root.style.scrollBehavior = before.behavior;
        };
    }
    let done = false;
    return () => {
        if (done)
            return;
        done = true;
        if (--locks === 0)
            unlock?.();
    };
}
function glassDialog(o = {}) {
    const alert = !!o.alert;
    const modal = alert ? true : (o.modal ?? true);
    const inline = !!o.inline;
    const dim = o.dim ?? DIM;
    const place = inline ? 'absolute z-50' : 'fixed';
    const within = inline ? 'max-h-[calc(100%-2rem)]' : 'max-h-[calc(100dvh-2rem)]';
    const optics = o.optics;
    const glass = { ...PANE, ...optics, dark: { ...PANE_DARK, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark } };
    const id = headless.uid('glass-dialog');
    const backdrop = modal !== false && dim > 0
        ? kit.h('div', {
            'data-glass-skip': '',
            'data-mo-lg': '',
            'aria-hidden': 'true',
            class: `${place} inset-0 m-0 size-auto border-0 bg-black/(--glass-dialog-dim) p-0 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0`,
            style: { '--glass-dialog-dim': `${Math.min(1, dim) * 100}%` },
        })
        : null;
    const card$1 = card.glassCard({
        tint: o.tint ?? TINT,
        blur: o.blur ?? BLUR,
        optics: glass,
        className: kit.tw(`group/glass ${place} inset-0 m-auto flex h-fit ${within} ${WIDTH[alert ? 'alert' : 'dialog']} ${PANE_LAYOUT} overflow-visible! text-[15px] outline-none ${MOTION} ${o.className ?? ''}`),
    });
    const pane = card$1.el;
    pane.id = id;
    pane.setAttribute('role', alert ? 'alertdialog' : 'dialog');
    if (modal === true)
        pane.setAttribute('aria-modal', 'true');
    pane.setAttribute('data-glass-skip', '');
    pane.tabIndex = -1;
    pane.hidden = true;
    headless.writeOpen(pane, false);
    // A deeper shadow than a card's, under it: the pane stands off the page.
    pane.append(kit.h('span', { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-0 -z-[3] rounded-[inherit] shadow-[0_28px_70px_rgb(0_0_0/0.16)]' }));
    const top = !inline;
    for (const el of [backdrop, pane])
        if (el && top)
            el.setAttribute('popover', 'manual');
    if (backdrop) {
        backdrop.hidden = true;
        headless.writeOpen(backdrop, false);
    }
    let open = false;
    let pendingClose = false;
    let returnTo = null;
    let resolve = null;
    let releaseInert = null;
    let releaseScroll = null;
    const stops = [];
    const triggers = new Set();
    const label = () => {
        const title = pane.querySelector('h2,[data-dialog-title]');
        if (title) {
            if (!title.id)
                title.id = `${id}-t`;
            pane.setAttribute('aria-labelledby', title.id);
        }
        const text = pane.querySelector('[data-dialog-description]');
        if (text) {
            if (!text.id)
                text.id = `${id}-d`;
            pane.setAttribute('aria-describedby', text.id);
        }
    };
    const show = (el) => {
        el.hidden = false;
        if (top)
            try {
                if (!el.matches(':popover-open'))
                    el.showPopover();
            }
            catch {
                /* no top layer */
            }
        headless.writeOpen(el, true);
        stops.push(headless.animateIn(el));
    };
    const hide = (el) => {
        headless.writeOpen(el, false);
        stops.push(headless.animateOut(el, () => {
            if (open)
                return;
            if (top)
                try {
                    el.hidePopover();
                }
                catch {
                    /* not shown */
                }
            el.hidden = true;
        }));
    };
    const focusIn = () => {
        const auto = pane.querySelector('[autofocus],[data-autofocus]');
        const list = tabbables(pane);
        const close = alert ? list.find((el) => el.hasAttribute('data-dialog-close')) : undefined;
        const first = auto && list.includes(auto) ? auto : (close ?? list[0] ?? pane);
        first.focus({ preventScroll: true });
        if (first instanceof HTMLInputElement && SELECTABLE.has(first.type) && first.value)
            first.select();
    };
    const onKey = (ev) => {
        if (!open)
            return;
        // Command-Period cancels, as it does an alert on Apple platforms: it is Escape.
        if ((ev.key === 'Escape' || (ev.metaKey && ev.key === '.')) && !ev.defaultPrevented) {
            ev.preventDefault();
            ev.stopPropagation();
            api.close();
            return;
        }
        if (ev.key === 'Tab' && modal !== false) {
            const list = tabbables(pane);
            if (!list.length) {
                ev.preventDefault();
                return;
            }
            const at = list.indexOf(document.activeElement);
            if (ev.shiftKey && at <= 0) {
                ev.preventDefault();
                list[list.length - 1].focus();
            }
            else if (!ev.shiftKey && at === list.length - 1) {
                ev.preventDefault();
                list[0].focus();
            }
        }
    };
    pane.addEventListener('keydown', onKey);
    // Focus that leaves a trapping dialog (a press on the page beside it) comes back.
    const onFocusIn = (ev) => {
        if (!open || modal === false || !(ev.target instanceof Node) || pane.contains(ev.target))
            return;
        if (ev.target instanceof Element && ev.target.closest('[popover]:popover-open'))
            return;
        focusIn();
    };
    const onDown = (ev) => {
        if (!open || alert || pendingClose)
            return;
        const path = ev.composedPath();
        if (path.includes(pane) || [...triggers].some((t) => path.includes(t)))
            return;
        // A press in a popup opened from the dialog (a select, a menu) is not outside it.
        if (path.some((n) => n instanceof Element && n !== backdrop && n.matches('[popover]:popover-open') && n !== pane))
            return;
        api.close();
    };
    // Close parts: a press closes with their value; a promise from their action keeps it open until it settles.
    pane.addEventListener('click', (ev) => {
        const close = ev.target?.closest('[data-dialog-close]');
        if (!close || !pane.contains(close) || close.getAttribute('type') === 'submit' || close.matches(':disabled'))
            return;
        const action = close.glassAction;
        const result = action?.();
        if (result && typeof result.then === 'function') {
            pendingClose = true;
            close.setAttribute('data-pending', '');
            result.then(() => {
                pendingClose = false;
                close.removeAttribute('data-pending');
                api.close(close.getAttribute('value') ?? undefined);
            }, () => {
                pendingClose = false;
                close.removeAttribute('data-pending');
            });
            return;
        }
        api.close(close.getAttribute('value') ?? undefined);
    });
    // A `<form method="dialog">` closes it once it is valid and submitted.
    pane.addEventListener('submit', (ev) => {
        const form = ev.target;
        if (form.getAttribute('method') !== 'dialog')
            return;
        ev.preventDefault();
        const by = ev.submitter;
        api.close(by?.getAttribute('value') ?? undefined);
    });
    const api = {
        pane,
        backdrop,
        mount(node, inside = false) {
            const parts = backdrop ? [backdrop, pane] : [pane];
            if (inside)
                node.append(...parts);
            else
                node.after(...parts);
        },
        open(from) {
            if (open)
                return new Promise((r) => (resolve = r));
            open = true;
            stops.splice(0).forEach((s) => s());
            returnTo = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
            label();
            if (backdrop)
                show(backdrop);
            show(pane);
            if (modal === true && !inline) {
                releaseInert = inertOutside(backdrop ? [backdrop, pane] : [pane]);
                releaseScroll = lockScroll();
            }
            document.addEventListener('pointerdown', onDown, true);
            document.addEventListener('focusin', onFocusIn);
            for (const t of triggers)
                t.setAttribute('aria-expanded', 'true');
            focusIn();
            o.onOpenChange?.(true);
            return new Promise((r) => (resolve = r));
        },
        close(returnValue) {
            if (!open || pendingClose)
                return;
            open = false;
            stops.splice(0).forEach((s) => s());
            document.removeEventListener('pointerdown', onDown, true);
            document.removeEventListener('focusin', onFocusIn);
            releaseInert?.();
            releaseInert = null;
            releaseScroll?.();
            releaseScroll = null;
            hide(pane);
            if (backdrop)
                hide(backdrop);
            for (const t of triggers)
                t.setAttribute('aria-expanded', 'false');
            if (returnTo?.isConnected)
                returnTo.focus({ preventScroll: true });
            returnTo = null;
            o.onOpenChange?.(false, returnValue);
            const r = resolve;
            resolve = null;
            r?.({ returnValue });
        },
        isOpen: () => open,
        trigger(el) {
            triggers.add(el);
            el.setAttribute('aria-haspopup', 'dialog');
            el.setAttribute('aria-controls', id);
            el.setAttribute('aria-expanded', String(open));
            const onClick = () => {
                if (!open)
                    void api.open(el);
            };
            el.addEventListener('click', onClick);
            return () => {
                triggers.delete(el);
                el.removeEventListener('click', onClick);
            };
        },
        destroy() {
            if (open)
                api.close();
            stops.splice(0).forEach((s) => s());
            pane.removeEventListener('keydown', onKey);
            card$1.destroy();
            backdrop?.remove();
            pane.remove();
        },
    };
    return api;
}
/** An icon over the title, at its leading edge. */
function dialogIcon(icon, className = '') {
    return kit.h('div', { 'aria-hidden': 'true', class: `-mb-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-current/8 [&_svg]:size-6 [&_svg]:shrink-0 ${className}` }, icon);
}
/** Names the dialog (an `h2`). */
function dialogTitle(text, className = '') {
    return kit.h('h2', { 'data-dialog-title': '', class: `text-[17px] leading-[22px] font-semibold text-pretty ${className}` }, text);
}
/** Says what the title cannot (a `p`). */
function dialogDescription(text, className = '') {
    return kit.h('p', { 'data-dialog-description': '', class: `-mt-2.5 text-[15px] leading-5 text-pretty opacity-70 ${className}` }, text);
}
/** The answers, Cancel first, the main action last; three (or `stack`) stack, the main one on top. */
function dialogFooter(children, { stack, className = '' } = {}) {
    const stacked = stack ?? children.length > 2;
    const layout = stacked ? 'flex-col-reverse' : 'flex-wrap-reverse *:grow *:basis-[calc(50%-5px)]';
    return kit.h('div', { class: `-mx-2 mt-2.5 flex gap-2.5 ${layout} ${className}` }, ...children);
}
/** A button that closes the dialog, reporting its `value`; `action` returning a promise keeps it open until it settles. */
function dialogClose({ variant = 'quiet', value, type, action, onClick, className = '', children }) {
    const b = kit.h('button', { type: type ?? 'button', 'data-glass-pick': '', 'data-dialog-close': '', value, class: `${ACTION} ${LOOK[variant]} ${className}` }, ...(Array.isArray(children) ? children : [children]));
    if (action)
        b.glassAction = action;
    if (onClick)
        b.addEventListener('click', onClick);
    return b;
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
function defineGlassDialog(tag = 'usa-glass-dialog') {
    const ctor = base.defineElement(tag, (Base) => class GlassDialog extends Base {
        constructor() {
            super(...arguments);
            this._d = null;
            this._from = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'heading', 'text', 'dialog-icon', 'field', 'actions', 'primary', 'destructive', 'stack', 'variant', 'trigger', 'shortcut', 'dim', 'width'];
        }
        show() {
            void this._d?.open(this._from);
        }
        hide(value) {
            this._d?.close(value);
        }
        async ask() {
            if (!this._d)
                return undefined;
            return (await this._d.open(this._from)).returnValue;
        }
        mount() {
            kit.injectLg();
            const kids = kit.keepChildren(this).filter((n) => n.parentNode === this || !n.parentNode);
            const variant = kit.oneOf(this.getAttribute('variant'), ['default', 'alert', 'inline'], 'default');
            const bare = !this.hasAttribute('heading') && !this.hasAttribute('text') && !kids.length && !this.hasAttribute('actions');
            // With nothing of its own, the kit's demo: rename a board.
            const field = this.getAttribute('field') ?? (bare ? 'Board name' : null);
            let label = this.str('label', bare ? 'Spring launch' : 'Open');
            const dimAttr = Number(this.getAttribute('dim'));
            const d = glassDialog({
                alert: variant === 'alert',
                modal: variant === 'inline' ? 'trap-focus' : true,
                inline: variant === 'inline',
                dim: Number.isFinite(dimAttr) && this.hasAttribute('dim') ? Math.max(0, Math.min(1, dimAttr)) : undefined,
                onOpenChange: (open, value) => {
                    if (open) {
                        microKit16.tick(this, 6);
                        this.emit('open');
                    }
                    else
                        this.emit('close', { value });
                },
            });
            this._d = d;
            const width = this.getAttribute('width');
            if (width)
                d.pane.style.width = `min(${width}, calc(100% - 2rem))`;
            const icon = kit.glassIcon(this.getAttribute('dialog-icon'));
            if (icon)
                d.pane.append(dialogIcon(icon));
            d.pane.append(dialogTitle(this.str('heading', bare ? 'Rename Board' : label)));
            const text = this.getAttribute('text') ?? (bare ? 'Everyone on the team will see the new name.' : null);
            if (text)
                d.pane.append(dialogDescription(text));
            for (const k of kids) {
                if (k instanceof HTMLElement)
                    for (const c of [k, ...k.querySelectorAll('[data-close]')])
                        if (c.hasAttribute('data-close'))
                            c.setAttribute('data-dialog-close', '');
                d.pane.append(k);
            }
            const actions = glassKit33.parseOptions(this.getAttribute('actions') || (variant === 'alert' ? 'cancel:Cancel|confirm:OK' : field ? 'cancel:Cancel|save:Save' : 'cancel:Cancel|ok:OK'));
            const primary = this.getAttribute('primary') ?? actions[actions.length - 1]?.value;
            const destructive = this.getAttribute('destructive');
            const buttons = actions.map((a, i) => {
                const look = a.value === primary && i > 0 ? 'solid' : a.value === destructive ? 'destructive' : 'quiet';
                return dialogClose({ variant: look, value: a.value, type: field && a.value === primary ? 'submit' : 'button', children: a.label });
            });
            const footer = dialogFooter(buttons, { stack: this.hasAttribute('stack') ? this.getAttribute('stack') !== 'false' : undefined });
            let input = null;
            if (field) {
                // A form with method="dialog" closes the dialog when it is submitted, and only if it is valid.
                input = kit.h('input', { name: 'name', 'aria-label': field, required: true, autocomplete: 'off', class: '-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]' });
                const form = kit.h('form', { method: 'dialog', class: 'flex flex-col gap-4' }, input, footer);
                form.addEventListener('submit', () => {
                    const next = input.value.trim();
                    if (next && trigger) {
                        label = next;
                        trigger.setLabel(next);
                    }
                });
                d.pane.append(form);
            }
            else
                d.pane.append(footer);
            const trigger = this.getAttribute('trigger') === 'none' ? null : button.glassButton({ label, size: 'lg', icon: kit.glassIcon(this.getAttribute('icon') ?? (bare ? 'pencil' : null)) ?? undefined, iconPosition: 'start', className: kit.ownClass(this) });
            if (trigger) {
                this.append(trigger.el);
                this._from = trigger.el;
                this.onCleanup(d.trigger(trigger.el));
                // The field shows the current name each time it opens.
                if (input)
                    this.listen(trigger.el, 'click', () => (input.value = label), { capture: true });
                d.mount(trigger.el);
            }
            else
                d.mount(this, true);
            const sc = this.getAttribute('shortcut');
            if (sc) {
                this.listen(document, 'keydown', (e) => {
                    if (!glassKit33.matchesShortcut(e, sc, isMac()))
                        return;
                    e.preventDefault();
                    if (!d.isOpen())
                        void d.open(this._from);
                });
            }
            this.onCleanup(() => {
                d.destroy();
                trigger?.destroy();
                trigger?.el.remove();
                this._d = null;
                this._from = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassDialog = defineGlassDialog;
exports.dialogClose = dialogClose;
exports.dialogDescription = dialogDescription;
exports.dialogFooter = dialogFooter;
exports.dialogIcon = dialogIcon;
exports.dialogTitle = dialogTitle;
exports.glassDialog = glassDialog;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/glass-dialog-Crq5H_IS.cjs.map