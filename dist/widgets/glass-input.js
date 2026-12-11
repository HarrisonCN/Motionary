import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { u as uniqueId } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { g as glassInput, a as glassInputError } from '../chunks/input-BkpBgXzp.js';
import { g as glassButton } from '../chunks/button-CzOSZDDg.js';
import { B as injectLg, E as oneOf, I as ownClass, R as glassIcon, h, N as numIn, t as tw, A as followGlass } from '../chunks/kit-CSMalWas.js';
import { g as glassBreath } from '../chunks/breath-wy0zaqtJ.js';

function defineGlassInput(tag = 'usa-glass-input') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = defineElement(tag, (Base) => class GlassInput extends Base {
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
            injectLg();
            this.onCleanup(glassBreath(this));
            const id = uniqueId('usa-lg-input');
            const disabled = this.flag('disabled');
            const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const type = oneOf(this.getAttribute('type'), ['text', 'email', 'url', 'tel', 'search', 'password', 'number'], 'text');
            const label = this.str('label', '');
            const placeholder = this.str('placeholder', '');
            const btext = this.getAttribute('button');
            const attrs = { id: `${id}-i`, type, placeholder: placeholder || undefined, required: this.flag('required'), 'aria-label': !label && placeholder ? placeholder : undefined };
            for (const a of ['name', 'pattern', 'minlength', 'maxlength', 'autocomplete'])
                attrs[a] = this.getAttribute(a) ?? undefined;
            let button = null;
            let done = false;
            const field = glassInput({
                size,
                start: glassIcon(this.getAttribute('start-icon')),
                clearable: this.getAttribute('clearable') !== 'false',
                className: `${ownClass(this)} ${btext !== null ? 'w-full' : ''}`.trim(),
                attrs,
                value: this.value,
                disabled,
                onValueChange: (value) => {
                    if (button && done) {
                        done = false;
                        button.setLabel(btext || 'Subscribe');
                    }
                    this.emit('input', { value });
                },
            });
            const input = field.input;
            this._input = input;
            // UI SDK's Field: the label above and the messages below are placed off its edges, so the row is laid out by the field alone.
            const box = h('div', { 'data-slot': 'field', class: 'relative' });
            if (label)
                box.append(h('label', { for: `${id}-i`, class: 'absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white' }, label));
            box.append(field.el);
            const after = numIn(this.getAttribute('hide-after'), 0, 60000, 2000);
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
                slot.classList.toggle(tw('max-sm:translate-y-11'), room);
                followGlass(slot);
            };
            const missing = glassInputError({ hideAfter: after, onShownChange: onShown('missing') });
            const mismatch = glassInputError({ hideAfter: after, onShownChange: onShown('mismatch') });
            box.append(h('div', { id: `${id}-m`, class: 'absolute inset-x-0 top-full mt-2' }, missing.el, mismatch.el));
            input.setAttribute('aria-describedby', `${id}-m`);
            const form = h('form', { novalidate: '', 'data-mo-lg': '', class: btext !== null ? 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center' : 'inline-flex' });
            if (btext !== null) {
                form.append(h('div', { class: 'relative min-w-0 sm:flex-1' }, box));
                button = glassButton({ label: btext || 'Subscribe', type: 'submit', size: 'lg', material: 'tinted', disabled, className: tw('bg-[#007AFF] text-white dark:bg-[#0A84FF]') });
                // Moved by a transform, so the field above it stays where it is: down by the message's height and its gaps while one shows, on a phone only.
                slot = h('div', { class: 'max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none' }, button.el);
                form.append(slot);
            }
            else
                form.append(box);
            const message = () => {
                if (input.validity.valid)
                    return '';
                if (input.validity.valueMissing)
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
                input.setAttribute('aria-invalid', 'true');
                box.setAttribute('data-invalid', '');
                if (input.validity.valueMissing) {
                    mismatch.hide();
                    missing.show(m);
                }
                else {
                    missing.hide();
                    mismatch.show(m);
                }
                tick(this, [6, 30, 6]);
                this.emit('invalid', { value: input.value, message: m });
            };
            const check = () => {
                if (!input.checkValidity())
                    return false;
                input.removeAttribute('aria-invalid');
                box.removeAttribute('data-invalid');
                missing.hide();
                mismatch.hide();
                return true;
            };
            this._check = check;
            this.listen(input, 'invalid', failed);
            this.listen(input, 'input', () => {
                if (input.getAttribute('aria-invalid') && input.validity.valid) {
                    input.removeAttribute('aria-invalid');
                    box.removeAttribute('data-invalid');
                }
            });
            this.listen(form, 'submit', (e) => {
                e.preventDefault();
                if (disabled || !check()) {
                    input.focus();
                    return;
                }
                tick(this, 8);
                if (button) {
                    done = true;
                    button.setLabel(this.str('done-label', 'Subscribed'));
                }
                this.emit('submit', { value: input.value });
            });
            this.listen(input, 'keydown', (e) => {
                if (e.key === 'Escape' && input.value) {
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
                button?.destroy();
                this._pending = input.value;
                this._input = null;
                this._check = null;
                form.remove();
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassInput };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/glass-input.js.map