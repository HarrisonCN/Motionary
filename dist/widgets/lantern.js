import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, k as fieldGlow, a as fieldPress, m as fieldDrag, K as levelKey, o as ariaSlider, L as lanternLight } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineLantern(tag = 'usa-lantern') {
    const ctor = defineElement(tag, (Base) => class Lantern extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? fclamp(Math.round(this.num('value', 60)), 0, 100);
        }
        set value(n) {
            if (this._api)
                this._api.set(n, null);
            else
                this.setAttribute('value', String(n));
        }
        toggle() {
            this._api?.toggle();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Lantern');
            let v = fclamp(Math.round(this.num('value', 60)), 0, 100);
            let remembered = v || 60;
            const root = el('div', 'usa-field usa-lantern');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const lamp = el('div', 'usa-lantern-lamp');
            lamp.tabIndex = disabled ? -1 : 0;
            if (disabled)
                lamp.setAttribute('aria-disabled', 'true');
            const pool = el('span', 'usa-lantern-pool');
            const handle = el('span', 'usa-lantern-handle');
            const globe = el('span', 'usa-lantern-globe');
            const flame = el('span', 'usa-lantern-flame');
            globe.append(flame);
            const base = el('span', 'usa-lantern-base');
            const key = el('span', 'usa-lantern-key');
            base.append(key);
            for (const p of [pool, handle, globe, base])
                p.setAttribute('aria-hidden', 'true');
            lamp.append(pool, handle, globe, base);
            const read = el('span', 'usa-field-read');
            const status = liveNote();
            root.append(lamp, read, status);
            this.append(root);
            const light = fieldFollow(this, (x) => {
                const l = lanternLight(x);
                root.style.setProperty('--glow', String(l.light));
                root.style.setProperty('--pool', `${l.radius}px`);
            }, v);
            let glow = () => { };
            const draw = () => {
                ariaSlider(lamp, label, v, 0, 100, v ? `${v} percent` : 'off');
                read.textContent = v ? `${v}%` : 'Off';
                root.toggleAttribute('data-lit', v > 0);
                key.style.setProperty('--k', `${Math.round(v * 1.8)}deg`);
                glow();
            };
            const set = (n, why) => {
                const next = fclamp(Math.round(n), 0, 100);
                const changed = next !== v;
                if (changed && (next === 0 || v === 0))
                    tick(this, 8);
                v = next;
                if (v)
                    remembered = v;
                light.to(v);
                draw();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', { value: v, on: v > 0 });
                else if (why === 'change')
                    this.emit('change', { value: v, on: v > 0 });
                if (why === 'change')
                    status.textContent = v ? `${label} at ${v}%` : `${label} off`;
            };
            const toggle = () => !disabled && set(v ? 0 : remembered, 'change');
            this._api = { v: () => v, set, toggle };
            glow = fieldGlow(this, flame, () => v > 0 && !disabled);
            draw();
            fieldPress(this, '.usa-lantern-lamp', { sink: 0.98 });
            let y0 = 0, v0 = 0, moved = false;
            fieldDrag(this, lamp, (_x, y, phase) => {
                if (phase === 'start') {
                    y0 = y;
                    v0 = v;
                    moved = false;
                    return;
                }
                if (phase === 'end') {
                    if (moved)
                        set(v, 'change');
                    return;
                }
                if (Math.abs(y - y0) > 3)
                    moved = true;
                if (moved)
                    set(v0 + (y0 - y) * 0.8, 'input');
            }, () => !disabled);
            // a tap without a drag turns it off or back on
            this.listen(lamp, 'click', () => {
                if (!moved)
                    toggle();
                moved = false;
            });
            this.listen(lamp, 'keydown', (e) => {
                if (disabled)
                    return;
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!e.repeat)
                        toggle();
                    return;
                }
                const n = levelKey(v, e.key);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, 'change');
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineLantern };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/lantern.js.map