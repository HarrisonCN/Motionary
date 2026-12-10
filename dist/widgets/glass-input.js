import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make, u as uniqueId } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, o as oneOf, q as glassIcon, y as labelSlot, g as glassify, D as numIn } from '../chunks/glass-33-DDpMW5gB.js';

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
            return ['label', 'placeholder', 'type', 'name', 'required', 'pattern', 'minlength', 'maxlength', 'autocomplete', 'button', 'button-icon', 'missing-message', 'invalid-message', 'hide-after', 'size', 'disabled'];
        }
        get value() {
            return this._input ? this._input.value : this._pending ?? this.str('value', '');
        }
        set value(v) {
            if (this._input)
                this._input.value = String(v);
            else
                this._pending = String(v);
        }
        check() {
            return this._check ? this._check() : true;
        }
        mount() {
            const id = uniqueId('usa-lg-input');
            const disabled = this.flag('disabled');
            const root = make('div', 'usa-lg usa-lg-input');
            root.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const label = this.str('label', '');
            if (label) {
                const l = make('label', 'usa-lg-field-label', label);
                l.htmlFor = `${id}-i`;
                root.append(l);
            }
            const row = make('div', 'usa-lg-input-row');
            const field = make('div', 'usa-lg-glass usa-lg-input-field');
            const input = make('input', 'usa-lg-input-el');
            input.id = `${id}-i`;
            input.type = oneOf(this.getAttribute('type'), ['text', 'email', 'url', 'tel', 'search', 'password', 'number'], 'text');
            input.placeholder = this.str('placeholder', '');
            input.value = this.value;
            input.disabled = disabled;
            for (const a of ['name', 'pattern', 'minlength', 'maxlength', 'autocomplete']) {
                const v = this.getAttribute(a);
                if (v !== null)
                    input.setAttribute(a, v);
            }
            input.required = this.flag('required');
            if (!label && input.placeholder)
                input.setAttribute('aria-label', input.placeholder);
            input.setAttribute('aria-describedby', `${id}-m`);
            this._input = input;
            const clear = make('button', 'usa-lg-glass usa-lg-input-clear');
            clear.type = 'button';
            clear.tabIndex = -1;
            clear.setAttribute('aria-label', 'Clear');
            clear.append(glassIcon('x', 11));
            field.append(input, clear);
            row.append(field);
            let btn = null;
            const btext = this.getAttribute('button');
            if (btext !== null) {
                btn = make('button', 'usa-lg-glass usa-lg-btn usa-lg-input-btn');
                btn.type = 'button';
                btn.dataset.material = 'tinted';
                btn.disabled = disabled;
                const face = make('span', 'usa-lg-face');
                const ic = glassIcon(this.getAttribute('button-icon'), 16);
                if (ic)
                    face.append(ic);
                if (btext)
                    face.append(labelSlot(btext));
                else if (ic)
                    btn.setAttribute('aria-label', 'Submit');
                btn.append(face);
                row.append(btn);
            }
            const pill = make('div', 'usa-lg-glass usa-lg-input-msg');
            pill.id = `${id}-m`;
            pill.setAttribute('role', 'alert');
            root.append(row, pill);
            this.append(root);
            const glasses = [glassify(field, { strength: 14 }), glassify(clear, { strength: 6, dispersion: 0.14 }), glassify(pill, { strength: 10 })];
            if (btn)
                glasses.push(glassify(btn, { strength: 14 }));
            const sync = () => root.toggleAttribute('data-filled', !!input.value);
            sync();
            let hideT = 0;
            const hideMsg = () => {
                clearTimeout(hideT);
                delete root.dataset.msg;
            };
            const message = () => {
                if (input.validity.valid)
                    return '';
                if (input.validity.valueMissing)
                    return this.str('missing-message', 'Fill this in.');
                return this.str('invalid-message', 'Check this.');
            };
            const check = () => {
                const m = message();
                if (!m) {
                    input.removeAttribute('aria-invalid');
                    hideMsg();
                    return true;
                }
                input.setAttribute('aria-invalid', 'true');
                pill.textContent = m;
                root.dataset.msg = '';
                glasses[2].refresh();
                if (!this.reduced)
                    field.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 200, easing: 'linear' });
                tick(this, [6, 30, 6]);
                this.emit('invalid', { value: input.value, message: m });
                clearTimeout(hideT);
                const after = numIn(this.getAttribute('hide-after'), 0, 60000, 2000);
                if (after)
                    hideT = window.setTimeout(hideMsg, after);
                return false;
            };
            this._check = check;
            const submit = () => {
                if (disabled)
                    return;
                if (!check()) {
                    input.focus();
                    return;
                }
                tick(this, 8);
                this.emit('submit', { value: input.value });
            };
            this.listen(input, 'input', () => {
                sync();
                if (input.getAttribute('aria-invalid') && input.validity.valid) {
                    input.removeAttribute('aria-invalid');
                    hideMsg();
                }
                this.emit('input', { value: input.value });
            });
            this.listen(input, 'keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submit();
                }
                else if (e.key === 'Escape' && input.value) {
                    e.preventDefault();
                    input.value = '';
                    sync();
                    this.emit('input', { value: '' });
                }
            });
            this.listen(clear, 'click', () => {
                input.value = '';
                sync();
                hideMsg();
                input.removeAttribute('aria-invalid');
                input.focus();
                this.emit('input', { value: '' });
            });
            if (btn)
                this.listen(btn, 'click', submit);
            this.onCleanup(() => {
                clearTimeout(hideT);
                glasses.forEach((g) => g.dispose());
                this._pending = input.value;
                this._input = null;
                this._check = null;
                root.remove();
            });
        }
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassInput };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-input.js.map