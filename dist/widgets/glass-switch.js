import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, t as tuck, x as keepText, o as oneOf, g as glassify, L as clamp } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassSwitch(tag = 'usa-glass-switch') {
    const ctor = defineElement(tag, (Base) => class GlassSwitch extends Base {
        constructor() {
            super(...arguments);
            this._on = null;
            this._flip = null;
        }
        static get observedAttributes() {
            return ['label', 'description', 'size', 'color', 'name', 'value', 'disabled'];
        }
        get checked() {
            return this._on ?? this.hasAttribute('checked');
        }
        set checked(v) {
            if (this._flip)
                this._flip(!!v, false);
            else
                this._on = !!v;
        }
        mount() {
            this.onCleanup(tuck(this));
            const label = this.str('label', keepText(this));
            const desc = this.str('description', '');
            const size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            const disabled = this.flag('disabled');
            const root = make('label', 'usa-lg usa-lg-switch');
            root.dataset.size = size;
            root.style.setProperty('--lg-color', this.str('color', '#34c759'));
            if (disabled)
                root.dataset.disabled = '';
            const text = make('span', 'usa-lg-switch-text');
            if (label)
                text.append(make('span', 'usa-lg-switch-label', label));
            if (desc)
                text.append(make('span', 'usa-lg-switch-desc', desc));
            const btn = make('button', 'usa-lg-switch-track');
            btn.type = 'button';
            btn.setAttribute('role', 'switch');
            if (label)
                btn.setAttribute('aria-label', label);
            btn.disabled = disabled;
            const knob = make('span', 'usa-lg-glass usa-lg-switch-knob');
            btn.append(make('span', 'usa-lg-switch-fill'), knob);
            root.append(text, btn);
            let input = null;
            if (this.getAttribute('name')) {
                input = make('input');
                input.type = 'checkbox';
                input.hidden = true;
                input.name = this.getAttribute('name');
                input.value = this.str('value', 'on');
                root.append(input);
            }
            this.append(root);
            const glass = glassify(knob, { strength: 12, dispersion: 0.12 });
            let on = this.checked;
            const sp = hostSprings(knob, { p: on ? 1 : 0, lens: 0 }, (v) => {
                root.style.setProperty('--p', clamp(v.p, -0.2, 1.2).toFixed(4));
                root.style.setProperty('--lens', clamp(v.lens, 0, 1.2).toFixed(3));
            });
            const paint = () => {
                btn.setAttribute('aria-checked', String(on));
                root.toggleAttribute('data-on', on);
                if (input)
                    input.checked = on;
            };
            paint();
            const flip = (v, emit) => {
                if (v === on)
                    return;
                on = v;
                this._on = v;
                paint();
                // swell while crossing, then settle
                sp.set({ lens: 1 }, { spring: 'pop' });
                sp.set({ p: on ? 1 : 0 }, { spring: 'toggle' });
                window.setTimeout(() => sp.set({ lens: 0 }, { spring: 'settle' }), this.reduced ? 0 : 220);
                if (emit) {
                    tick(this, 8);
                    this.emit('change', { checked: on });
                }
            };
            this._flip = flip;
            let drag = null;
            this.listen(btn, 'pointerdown', (e) => {
                if (disabled)
                    return;
                drag = { id: e.pointerId, x0: e.clientX, p0: on ? 1 : 0, moved: false };
                try {
                    btn.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic */
                }
                sp.set({ lens: 1 }, { spring: 'press' });
            });
            this.listen(btn, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const room = Math.max(1, btn.clientWidth - knob.offsetWidth);
                const dx = e.clientX - drag.x0;
                if (Math.abs(dx) > 3)
                    drag.moved = true;
                if (drag.moved)
                    sp.jump({ p: clamp(drag.p0 + dx / room, -0.1, 1.1) });
            });
            const up = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const d = drag;
                drag = null;
                if (d.moved) {
                    const p = sp.get('p');
                    const next = p > 0.5;
                    if (next !== on)
                        flip(next, true);
                    else {
                        sp.set({ p: on ? 1 : 0 }, { spring: 'release' });
                        sp.set({ lens: 0 }, { spring: 'settle' });
                    }
                    // the click that follows a drag is not a toggle
                    const swallow = (ev) => ev.stopPropagation();
                    btn.addEventListener('click', swallow, { capture: true, once: true });
                    window.setTimeout(() => btn.removeEventListener('click', swallow, { capture: true }), 0);
                }
                else
                    sp.set({ lens: 0 }, { spring: 'settle' });
            };
            this.listen(btn, 'pointerup', up);
            this.listen(btn, 'pointercancel', up);
            this.listen(btn, 'click', (e) => {
                e.preventDefault();
                if (!disabled)
                    flip(!on, true);
            });
            this.onCleanup(() => {
                sp.stop();
                glass.dispose();
                root.remove();
                this._flip = null;
            });
        }
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassSwitch };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-switch.js.map