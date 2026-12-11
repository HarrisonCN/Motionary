'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var input = require('../chunks/input-CrJUeUTh.cjs');
var button = require('../chunks/button-kG77zm7m.cjs');
var kit = require('../chunks/kit-C_3DI3OU.cjs');
var breath = require('../chunks/breath-DoYKyw8t.cjs');

function defineGlassInput(tag = 'usa-glass-input') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = base.defineElement(tag, (Base) => class GlassInput extends Base {
        constructor() {
            super(...arguments);
            this._input = null;
            this._pending = null;
            this._check = null;
        }
        static get observedAttributes() {
            return ['label', 'placeholder', 'type', 'name', 'required', 'pattern', 'minlength', 'maxlength', 'autocomplete', 'start-icon', 'clearable', 'button', 'done-label', 'missing-message', 'invalid-message', 'hide-after', 'size', 'disabled'];
        }
        get value() {
            return this._input ? this._input.value : this._pending ?? this.str('value', '');
        }
        set value(v) {
            if (this._input) {
                this._input.value = String(v);
                this._input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            else
                this._pending = String(v);
        }
        check() {
            return this._check ? this._check() : true;
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const id = moments.uniqueId('usa-lg-input');
            const disabled = this.flag('disabled');
            const size = kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const type = kit.oneOf(this.getAttribute('type'), ['text', 'email', 'url', 'tel', 'search', 'password', 'number'], 'text');
            const label = this.str('label', '');
            const placeholder = this.str('placeholder', '');
            const btext = this.getAttribute('button');
            const attrs = { id: `${id}-i`, type, placeholder: placeholder || undefined, required: this.flag('required'), 'aria-label': !label && placeholder ? placeholder : undefined };
            for (const a of ['name', 'pattern', 'minlength', 'maxlength', 'autocomplete'])
                attrs[a] = this.getAttribute(a) ?? undefined;
            let button$1 = null;
            let done = false;
            const field = input.glassInput({
                size,
                start: kit.glassIcon(this.getAttribute('start-icon')),
                clearable: this.getAttribute('clearable') !== 'false',
                className: `${kit.ownClass(this)} ${btext !== null ? 'w-full' : ''}`.trim(),
                attrs,
                value: this.value,
                disabled,
                onValueChange: (value) => {
                    if (button$1 && done) {
                        done = false;
                        button$1.setLabel(btext || 'Subscribe');
                    }
                    this.emit('input', { value });
                },
            });
            const input$1 = field.input;
            this._input = input$1;
            // UI SDK's Field: the label above and the messages below are placed off its edges, so the row is laid out by the field alone.
            const box = kit.h('div', { 'data-slot': 'field', class: 'relative' });
            if (label)
                box.append(kit.h('label', { for: `${id}-i`, class: 'absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white' }, label));
            box.append(field.el);
            const after = kit.numIn(this.getAttribute('hide-after'), 0, 60000, 2000);
            // Which message's pill is showing: the button makes room while either is.
            let slot = null;
            let room = false;
            const showing = new Set();
            const onShown = (key) => (on) => {
                if (on)
                    showing.add(key);
                else
                    showing.delete(key);
                if (showing.size > 0 === room || !slot)
                    return;
                room = showing.size > 0;
                slot.classList.toggle(kit.tw('max-sm:translate-y-11'), room);
                kit.followGlass(slot);
            };
            const missing = input.glassInputError({ hideAfter: after, onShownChange: onShown('missing') });
            const mismatch = input.glassInputError({ hideAfter: after, onShownChange: onShown('mismatch') });
            box.append(kit.h('div', { id: `${id}-m`, class: 'absolute inset-x-0 top-full mt-2' }, missing.el, mismatch.el));
            input$1.setAttribute('aria-describedby', `${id}-m`);
            const form = kit.h('form', { novalidate: '', 'data-mo-lg': '', class: btext !== null ? 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center' : 'inline-flex' });
            if (btext !== null) {
                form.append(kit.h('div', { class: 'relative min-w-0 sm:flex-1' }, box));
                button$1 = button.glassButton({ label: btext || 'Subscribe', type: 'submit', size: 'lg', material: 'tinted', disabled, className: kit.tw('bg-[#007AFF] text-white dark:bg-[#0A84FF]') });
                // Moved by a transform, so the field above it stays where it is: down by the message's height and its gaps while one shows, on a phone only.
                slot = kit.h('div', { class: 'max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none' }, button$1.el);
                form.append(slot);
            }
            else
                form.append(box);
            const message = () => {
                if (input$1.validity.valid)
                    return '';
                if (input$1.validity.valueMissing)
                    return this.str('missing-message', 'Fill this in.');
                return this.str('invalid-message', 'Check this.');
            };
            // The Field: a failed check marks the input invalid (the field shakes) and brings in the message for it.
            // (One submit can send `invalid` twice.)
            let born = -Infinity;
            const failed = (ev) => {
                ev?.preventDefault();
                if (performance.now() - born < 100)
                    return;
                born = performance.now();
                const m = message();
                input$1.setAttribute('aria-invalid', 'true');
                box.setAttribute('data-invalid', '');
                if (input$1.validity.valueMissing) {
                    mismatch.hide();
                    missing.show(m);
                }
                else {
                    missing.hide();
                    mismatch.show(m);
                }
                microKit16.tick(this, [6, 30, 6]);
                this.emit('invalid', { value: input$1.value, message: m });
            };
            const check = () => {
                if (!input$1.checkValidity())
                    return false;
                input$1.removeAttribute('aria-invalid');
                box.removeAttribute('data-invalid');
                missing.hide();
                mismatch.hide();
                return true;
            };
            this._check = check;
            this.listen(input$1, 'invalid', failed);
            this.listen(input$1, 'input', () => {
                if (input$1.getAttribute('aria-invalid') && input$1.validity.valid) {
                    input$1.removeAttribute('aria-invalid');
                    box.removeAttribute('data-invalid');
                }
            });
            this.listen(form, 'submit', (e) => {
                e.preventDefault();
                if (disabled || !check()) {
                    input$1.focus();
                    return;
                }
                microKit16.tick(this, 8);
                if (button$1) {
                    done = true;
                    button$1.setLabel(this.str('done-label', 'Subscribed'));
                }
                this.emit('submit', { value: input$1.value });
            });
            this.listen(input$1, 'keydown', (e) => {
                if (e.key === 'Escape' && input$1.value) {
                    e.preventDefault();
                    field.set('');
                    this.emit('input', { value: '' });
                }
            });
            this.append(form);
            this.onCleanup(() => {
                field.destroy();
                missing.destroy();
                mismatch.destroy();
                button$1?.destroy();
                this._pending = input$1.value;
                this._input = null;
                this._check = null;
                form.remove();
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassInput = defineGlassInput;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/glass-input.cjs.map