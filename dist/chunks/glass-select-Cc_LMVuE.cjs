'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var glassKit33 = require('./glass-kit-33-C9mm2MTn.cjs');
var kit = require('./kit-DLrdJTF_.cjs');
var headless = require('./headless-DnAUj626.cjs');
var popup = require('./popup-CzYZXFEe.cjs');

// GlassSelect (glass-select.tsx) for plain DOM: a select whose list is one body of liquid glass
// with its trigger. It swells out of the whole button, holds on by a neck that thins and snaps,
// and closes by the same motion played backwards (popup.ts). The classes are the original's; the
// behaviour UI SDK gives it there is headless.ts here. MIT — https://github.com/bilalgursen/liquid-glass
const textOf = (label) => (typeof label === 'string' ? label : (label.textContent ?? ''));
function glassSelect({ label, options, value = null, onValueChange, placeholder, disabled, name, tempo, className = '' }) {
    const popup$1 = popup.glassPopup({ matchWidth: true, tempo });
    const id = headless.uid('glass-select');
    let current = value;
    const labelEl = kit.h('div', { id: `${id}-label`, class: 'text-sm font-medium text-neutral-900 dark:text-white' }, label);
    const valueEl = kit.h('span', { id: `${id}-value` });
    const trigger = kit.h('button', {
        type: 'button',
        role: 'combobox',
        'aria-haspopup': 'listbox',
        'aria-expanded': 'false',
        'aria-controls': `${id}-list`,
        'aria-labelledby': `${id}-label ${id}-value`,
        'data-glass-host': '',
        class: 'flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 pr-4 pl-5 text-[15px] font-medium text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    }, valueEl, kit.s('svg', { 'aria-hidden': 'true', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'size-4 shrink-0 opacity-60' }, kit.s('path', { d: 'm6 9 6 6 6-6' })));
    if (disabled)
        trigger.disabled = true;
    const list = kit.h('div', { id: `${id}-list`, role: 'listbox', tabindex: '-1', 'aria-labelledby': `${id}-label`, class: 'max-h-72 overflow-y-auto rounded-[18px] outline-none' });
    const items = options.map((o, i) => kit.h('div', {
        role: 'option',
        id: `${id}-o${i}`,
        tabindex: '-1',
        'data-value': o.value,
        'data-label': textOf(o.label),
        ...(o.disabled ? { 'data-disabled': '', 'aria-disabled': 'true' } : {}),
        style: { '--glass-i': i },
        class: 'relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12',
    }, o.label));
    list.append(...items);
    const content = kit.h('div', {
        'data-glass-popup': '',
        'data-glass-skip': '',
        'data-mo-lg': '',
        class: 'rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    }, list);
    const input = name ? kit.h('input', { type: 'hidden', name }) : null;
    const el = kit.h('div', { class: `flex w-64 flex-col gap-2 ${className}`, 'data-mo-lg': '' }, labelEl, trigger, content, input);
    const paint = () => {
        const chosen = options.find((o) => o.value === current);
        valueEl.replaceChildren(chosen ? (typeof chosen.label === 'string' ? chosen.label : chosen.label.cloneNode(true)) : (placeholder ?? ''));
        valueEl.toggleAttribute('data-placeholder', !chosen);
        items.forEach((item, i) => {
            const on = options[i].value === current;
            item.setAttribute('aria-selected', String(on));
            item.toggleAttribute('data-selected', on);
        });
        if (input)
            input.value = current ?? '';
    };
    paint();
    const offAnchor = popup.popupAnchor(popup$1, trigger);
    const offSurface = popup.popupSurface(popup$1, content);
    const pop = headless.layer(content, {
        anchor: () => trigger,
        placement: () => ({ side: 'bottom', align: 'start', sideOffset: 12 }),
        inside: () => [trigger],
        onOpenChange(open, reason) {
            trigger.setAttribute('aria-expanded', String(open));
            trigger.toggleAttribute('data-popup-open', open);
            if (!open && reason !== 'parent' && (content.contains(document.activeElement) || reason === 'pick' || reason === 'escape'))
                trigger.focus({ preventScroll: true });
        },
    });
    const nav = headless.roving(list, {
        items: () => items,
        pick(item) {
            set(item.getAttribute('data-value'), true);
            pop.hide('pick');
        },
        keys(ev) {
            if (ev.key === 'Tab')
                pop.hide('focus');
            return false;
        },
    });
    const show = (from) => {
        pop.show(from ? 'key' : 'trigger');
        const chosen = items.find((it) => it.getAttribute('data-value') === current && !it.hasAttribute('data-disabled'));
        if (chosen)
            nav.highlight(chosen);
        else if (from === 'ArrowUp')
            nav.last();
        else if (from)
            nav.first();
        else
            nav.highlight(null);
    };
    const offControl = headless.control(trigger, (open, reason) => (open ? show(reason === 'key' ? 'ArrowDown' : undefined) : pop.hide('trigger')), () => pop.open, (key) => (pop.open ? null : show(key)));
    function set(next, notify = false) {
        if (next === current)
            return;
        current = next;
        paint();
        if (notify)
            onValueChange?.(next);
    }
    return {
        el,
        trigger,
        value: () => current,
        set,
        open: () => show(),
        close: () => pop.hide('api'),
        destroy() {
            offControl();
            nav.destroy();
            pop.destroy();
            offSurface();
            offAnchor();
        },
    };
}

/** Options from `<option>` children (value, text, `disabled`, `data-icon`, `data-description`), else from an attribute. */
function readOptions(host, attr) {
    const kids = kit.keptElements(host, 'option');
    if (!kids.length)
        return glassKit33.parseOptions(attr);
    return kids.slice(0, 64).map((o) => {
        const label = (o.textContent || '').trim() || o.getAttribute('value') || '';
        const value = o.getAttribute('value') ?? label;
        const out = { value, label };
        if (o.hasAttribute('disabled'))
            out.disabled = true;
        if (o.dataset.icon)
            out.icon = o.dataset.icon;
        if (o.dataset.description)
            out.description = o.dataset.description;
        return out;
    });
}
function defineGlassSelect(tag = 'usa-glass-select') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = base.defineElement(tag, (Base) => class GlassSelect extends Base {
        constructor() {
            super(...arguments);
            this._v = null;
            this._s = null;
        }
        static get observedAttributes() {
            return ['options', 'label', 'placeholder', 'name', 'width', 'tempo', 'disabled'];
        }
        get value() {
            return this._s?.value() ?? this._v ?? this.str('value', '');
        }
        set value(v) {
            this._v = String(v);
            this._s?.set(this._v);
        }
        open() {
            this._s?.open();
        }
        close() {
            this._s?.close();
        }
        mount() {
            kit.injectLg();
            this.onCleanup(kit.tuck(this));
            let opts = readOptions(this, this.getAttribute('options'));
            if (!opts.length)
                opts = glassKit33.parseOptions('admin:Admin|editor:Editor|viewer:Viewer');
            const start = this.value;
            const s = glassSelect({
                label: this.str('label', 'Role'),
                options: opts.map((o) => ({ value: o.value, label: o.label, disabled: o.disabled })),
                value: opts.some((o) => o.value === start) ? start : null,
                placeholder: this.str('placeholder', 'Pick one'),
                disabled: this.flag('disabled'),
                name: this.getAttribute('name') || undefined,
                tempo: this.getAttribute('tempo') ? kit.oneOf(this.getAttribute('tempo'), ['default', 'quick'], 'default') : undefined,
                className: kit.ownClass(this),
                onValueChange: (v) => {
                    this._v = v;
                    microKit16.tick(this, 6);
                    this.emit('change', { value: v, label: opts.find((o) => o.value === v)?.label ?? '' });
                },
            });
            const width = this.getAttribute('width');
            if (width)
                s.el.style.width = width;
            const mo = new MutationObserver(() => (s.trigger.getAttribute('aria-expanded') === 'true' ? this.emit('open') : this.emit('close')));
            mo.observe(s.trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
            this._s = s;
            this.append(s.el);
            this.onCleanup(() => {
                mo.disconnect();
                s.destroy();
                s.el.remove();
                this._s = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSelect = defineGlassSelect;
exports.glassSelect = glassSelect;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/glass-select-Cc_LMVuE.cjs.map