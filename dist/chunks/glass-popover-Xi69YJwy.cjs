'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glassKit33 = require('./glass-kit-33-C9mm2MTn.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var headless = require('./headless-DnAUj626.cjs');
var popup = require('./popup-D22Oa8DP.cjs');

// GlassPopover (glass-popover.tsx) for plain DOM: a small surface its button unfolds into, right
// where the button is. The popover grows around the button (`over: 'edge'`: from its edge), thrown
// a little way by its own weight and coming up into place from below (`from: 'top'`: down from
// above), then settled; closing, the content fades first, the surface slides back into the button
// and the button's label comes back letter by letter (popup.ts, `opening: 'morph'`). The classes
// are the original's; the behaviour UI SDK's Popover gives it there is headless.ts here.
// MIT — https://github.com/bilalgursen/liquid-glass
const OVER = { center: popup.OVER_CENTER, edge: popup.OVER_EDGE };
const TRIGGER = 'inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0';
function glassPopover(o) {
    const popup$1 = popup.glassPopup({ opening: 'morph', from: o.from ?? 'bottom', tempo: o.tempo });
    const id = headless.uid('glass-popover');
    const over = o.over ?? 'center';
    // One element: the label goes as the glass leaves, and its text comes back letter by letter.
    const face = kit.h('span', { class: 'inline-flex items-center gap-[inherit]' }, ...popup.spellLabel(o.label));
    const trigger = kit.h('button', { type: 'button', id: `${id}-trigger`, 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': `${id}-content`, 'data-glass-host': '', 'data-mo-lg': '', class: `${TRIGGER} ${o.triggerClass ?? ''}` }, face);
    const body = kit.h('div', { 'data-glass-list': '', class: 'flex flex-col gap-3' }, ...(o.children ?? []));
    const content = kit.h('div', {
        id: `${id}-content`,
        role: 'dialog',
        tabindex: '-1',
        'data-glass-popup': '',
        'data-glass-skip': '',
        'data-mo-lg': '',
        class: `group/glass w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${o.sideOffset === undefined ? OVER[over] : ''} ${o.contentClass ?? ''}`,
    }, body);
    // A title and a description inside name and describe it.
    const title = body.querySelector('h2');
    if (title)
        content.setAttribute('aria-labelledby', title.id || (title.id = `${id}-title`));
    const description = body.querySelector('p');
    if (description)
        content.setAttribute('aria-describedby', description.id || (description.id = `${id}-description`));
    const offAnchor = popup.popupAnchor(popup$1, trigger);
    const offSurface = popup.popupSurface(popup$1, content);
    const pop = headless.layer(content, {
        anchor: () => trigger,
        placement: () => ({ side: over === 'center' ? 'bottom' : (o.side ?? 'bottom'), align: o.align ?? 'center', sideOffset: o.sideOffset ?? 0 }),
        inside: () => [trigger],
        onOpenChange(open, reason) {
            trigger.setAttribute('aria-expanded', String(open));
            trigger.toggleAttribute('data-popup-open', open);
            if (open)
                content.focus({ preventScroll: true });
            else if (reason !== 'outside' && reason !== 'focus')
                trigger.focus({ preventScroll: true });
            o.onOpenChange?.(open);
        },
    });
    const offControl = headless.control(trigger, (open) => (open ? pop.show('trigger') : pop.hide('trigger')), () => pop.open);
    // A Close inside closes it, after its own click has run; focus leaving the popover closes it too.
    const onClick = (ev) => {
        if (ev.target instanceof Element && ev.target.closest('[data-glass-close]') && !ev.defaultPrevented)
            queueMicrotask(() => pop.hide('pick'));
    };
    const onFocusOut = (ev) => {
        const next = ev.relatedTarget;
        if (pop.open && next instanceof Node && !content.contains(next) && !trigger.contains(next))
            pop.hide('focus');
    };
    content.addEventListener('click', onClick);
    content.addEventListener('focusout', onFocusOut);
    return {
        trigger,
        content,
        body,
        setLabel(label) {
            face.replaceChildren(...popup.spellLabel(label));
        },
        open: () => pop.show('api'),
        close: () => pop.hide('api'),
        destroy() {
            content.removeEventListener('click', onClick);
            content.removeEventListener('focusout', onFocusOut);
            offControl();
            pop.destroy();
            offSurface();
            offAnchor();
            content.remove();
        },
    };
}
/** Names the popover (an `h2`). */
const popoverTitle = (text, className = '') => kit.h('h2', { class: `px-1 text-base font-semibold tracking-tight ${className}` }, text);
/** Says what the popover is for (a `p`). */
const popoverDescription = (text, className = '') => kit.h('p', { class: `-mt-2 px-1 text-sm leading-relaxed opacity-70 ${className}` }, text);
/** A button that closes the popover; its own click runs first. */
function popoverClose({ variant = 'quiet', className = '', children, onClick }) {
    const look = variant === 'solid'
        ? 'bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200'
        : 'bg-current/10 hover:bg-current/15';
    const button = kit.h('button', {
        type: 'button',
        // A press lights the surface where it lands, as a choice in a menu does.
        'data-glass-pick': '',
        'data-glass-close': '',
        class: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4 [&_svg]:shrink-0 ${look} ${className}`,
    }, ...children);
    if (onClick)
        button.addEventListener('click', onClick);
    return button;
}

function defineGlassPopover(tag = 'usa-glass-popover') {
    const ctor = base.defineElement(tag, (Base) => class GlassPopover extends Base {
        constructor() {
            super(...arguments);
            this._p = null;
        }
        static get observedAttributes() {
            return ['label', 'icon', 'heading', 'description', 'options', 'icons', 'variant', 'show-choice', 'from', 'over', 'width', 'tempo'];
        }
        show() {
            this._p?.open();
        }
        hide() {
            this._p?.close();
        }
        mount() {
            kit.injectLg();
            const kids = kit.keepChildren(this).filter((n) => n.parentNode === this || !n.parentNode);
            const label = this.str('label', 'Remind me');
            const iconName = this.getAttribute('icon');
            const labelOf = (text, icon) => {
                const svg = kit.glassIcon(icon);
                return svg ? [svg, text] : [text];
            };
            const body = [];
            const heading = this.getAttribute('heading');
            if (heading)
                body.push(popoverTitle(heading));
            const description = this.getAttribute('description');
            if (description)
                body.push(popoverDescription(description));
            body.push(...kids);
            let value = null;
            const opts = glassKit33.parseOptions(this.getAttribute('options'));
            const icons = (this.getAttribute('icons') || '').split('|').map((s) => s.trim());
            const variant = kit.oneOf(this.getAttribute('variant'), ['quiet', 'solid'], 'quiet');
            let p;
            if (opts.length)
                body.push(kit.h('div', { class: 'flex flex-col gap-1.5' }, ...opts.map((o, i) => popoverClose({
                    variant,
                    className: 'justify-start px-4',
                    children: labelOf(o.label, icons[i] || o.icon || null),
                    onClick: () => {
                        value = o.value;
                        microKit16.tick(this, 6);
                        if (this.hasAttribute('show-choice'))
                            p.setLabel(labelOf(o.label, iconName));
                    },
                }))));
            const tempo = this.getAttribute('tempo');
            p = glassPopover({
                label: labelOf(label, iconName),
                children: body,
                from: kit.oneOf(this.getAttribute('from'), ['bottom', 'top'], 'bottom'),
                over: kit.oneOf(this.getAttribute('over'), ['center', 'edge'], 'center'),
                tempo: tempo ? kit.oneOf(tempo, ['default', 'quick'], 'default') : undefined,
                triggerClass: kit.ownClass(this),
                onOpenChange: (open) => {
                    if (open) {
                        value = null;
                        this.emit('open');
                    }
                    else
                        this.emit('close', { reason: value === null ? 'dismiss' : 'pick', value });
                },
            });
            const width = this.getAttribute('width');
            if (width)
                p.content.style.width = width;
            // Plain markup with `data-close` closes it as the option buttons do.
            this.listen(p.content, 'click', (e) => {
                const el = e.target instanceof Element ? e.target.closest('[data-close]') : null;
                if (!el || el.closest('[data-glass-close]'))
                    return;
                value = el.getAttribute('value') ?? (el.textContent || '').trim();
                p.close();
            });
            this._p = p;
            this.append(p.trigger, p.content);
            this.onCleanup(() => {
                p.destroy();
                p.trigger.remove();
                for (const k of kids)
                    this.append(k);
                this._p = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassPopover = defineGlassPopover;
exports.glassPopover = glassPopover;
exports.popoverClose = popoverClose;
exports.popoverDescription = popoverDescription;
exports.popoverTitle = popoverTitle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-popover-Xi69YJwy.cjs.map