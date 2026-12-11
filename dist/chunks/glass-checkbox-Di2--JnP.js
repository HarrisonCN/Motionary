import { f as defineElement } from './base-CyfWSCZg.js';
import { d as defineMoName } from './mo-name-BW3k-KHu.js';
import { t as tick } from './micro-kit-16-CRhlGtE0.js';
import { f as focusRing, H as HIDDEN_INPUT, g as glassCanvas, n as nextId, r as roundRect, s as scaleOptics, a as sliderOptics, p as pressedLens, b as stepSpring, c as saturate, P as PRESS } from './view-4fU195sL.js';
import { h, c as css, B as injectLg, J as keepText, D as tuck, N as numIn, E as oneOf } from './kit-CSMalWas.js';
import { g as glassBreath } from './breath-wy0zaqtJ.js';

// Checkbox, ported from Liquid Glass UI (controls/Checkbox.tsx): a glass cap over a recessed box whose mark draws
// itself in beneath it; the cap swells while pressed. Behaviour (role, keyboard, the hidden input a form reads) is UI
// SDK's checkbox, as the original uses it. Units, springs and optics are the original's. MIT —
// https://github.com/bilalgursen/liquid-glass
const boxSizes = { sm: 18, md: 22, lg: 28 };
// A 100-unit glass cap over a recessed box.
const BOX = 100;
const MARGIN = { x: 40, top: 40, bottom: 120 };
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2;
const REST_BEND = 0.55;
/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
function glassCap({ box, radius, on, pressed, swell, color, drawMark, }) {
    const unit = box / BOX;
    const sim = { fill: { x: on() ? 1 : 0, v: 0 }, press: { x: 0, v: 0 } };
    const size = { width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit };
    const canvas = h('canvas', { 'aria-hidden': 'true', class: 'pointer-events-none absolute' });
    css(canvas, { left: -40 * unit, top: -40 * unit, ...size });
    const view = glassCanvas(canvas, () => ({
        ...size,
        unit,
        cursorLight: true,
        step(dt, reduced) {
            const s = sim;
            if (reduced) {
                s.fill = { x: on() ? 1 : 0, v: 0 };
                s.press = { x: pressed() ? 1 : 0, v: 0 };
                return false;
            }
            const a = stepSpring(s.fill, on() ? 1 : 0, 18, 1, dt);
            const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt);
            return a || b;
        },
        draw(bg, _fg, tokens) {
            const s = sim;
            const x = MARGIN.x * unit;
            const y = MARGIN.top * unit;
            const r = (radius / BOX) * box;
            // Recessed box, accent fill, then the mark — all beneath the glass.
            roundRect(bg, x, y, box, box, r);
            bg.fillStyle = tokens.well;
            bg.fill();
            const p = saturate(s.fill.x);
            if (p > 0) {
                bg.save();
                bg.globalAlpha = p;
                roundRect(bg, x, y, box, box, r);
                bg.fillStyle = color ?? tokens.accent;
                bg.fill();
                drawMark(bg, p, x + box / 2, y + box / 2, box, tokens);
                bg.restore();
            }
            const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120);
            const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius * CAP * swell };
            const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o);
            lens.radius = radius * (lens.hy / (BOX / 2));
            return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 };
        },
    }));
    return { canvas, view };
}
function glassCheckbox({ checked = true, onChange, label = 'Remember this device', description, theme, color, shape = 'rounded', size = 'md', disabled = false, name, swell = 1.18, } = {}) {
    const id = nextId('glass-checkbox');
    let on = checked;
    const box = boxSizes[size];
    let pressedNow = false;
    const { canvas, view } = glassCap({
        box,
        radius: shape === 'circle' ? BOX / 2 : 30,
        on: () => on,
        pressed: () => pressedNow,
        swell,
        color,
        drawMark(ctx, progress, cx, cy, b) {
            if (progress <= 0.02)
                return;
            // The check stroke draws itself in as the fill arrives.
            const pts = [
                [-0.27, 0.02],
                [-0.08, 0.2],
                [0.29, -0.2],
            ].map(([px, py]) => [cx + px * b, cy + py * b]);
            const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
            const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
            ctx.save();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = b * 0.13;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.setLineDash([l1 + l2, l1 + l2]);
            ctx.lineDashOffset = (l1 + l2) * (1 - progress);
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
            ctx.lineTo(pts[2][0], pts[2][1]);
            ctx.stroke();
            ctx.restore();
        },
    });
    const control = h('button', { type: 'button', role: 'checkbox', id, 'data-mo-lg': '', class: `relative shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}` }, canvas);
    css(control, { width: box, height: box, borderRadius: shape === 'circle' ? box / 2 : box * 0.3 });
    if (disabled)
        control.disabled = true;
    const input = h('input', { type: 'checkbox', 'aria-hidden': 'true', tabindex: '-1', ...(name ? { name, value: 'on' } : {}), ...(disabled ? { disabled: '' } : {}) });
    input.style.cssText = HIDDEN_INPUT;
    const paint = () => {
        control.setAttribute('aria-checked', String(on));
        control.toggleAttribute('data-checked', on);
        control.toggleAttribute('data-unchecked', !on);
        input.checked = on;
        view.invalidate();
    };
    const setOn = (next, notify = true) => {
        on = next;
        paint();
        if (notify)
            onChange?.(next);
    };
    const press = (v) => () => {
        pressedNow = v;
        view.invalidate();
    };
    const down = press(true);
    const up = press(false);
    const onClick = (e) => {
        e.preventDefault();
        if (!disabled)
            setOn(!on);
    };
    const onKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat)
                control.closest('form')?.requestSubmit?.();
        }
    };
    control.addEventListener('pointerdown', down);
    control.addEventListener('pointerup', up);
    control.addEventListener('pointerleave', up);
    control.addEventListener('pointercancel', up);
    control.addEventListener('click', onClick);
    control.addEventListener('keydown', onKeyDown);
    paint();
    const labelEl = label
        ? h('label', { for: id, class: 'relative flex cursor-pointer flex-col justify-center select-none', style: { minHeight: box } }, h('span', { class: 'text-[13px] leading-5 font-medium text-neutral-900 dark:text-white' }, label), description ? h('span', { class: 'text-[12px] text-neutral-500' }, description) : null)
        : null;
    const el = h('div', { class: 'inline-flex items-start gap-3', 'data-mo-lg': '', ...(theme ? { 'data-theme': theme } : {}) }, control, input, labelEl);
    return {
        el,
        control,
        get checked() {
            return on;
        },
        set: (next) => setOn(next, false),
        destroy() {
            view.dispose();
            control.removeEventListener('pointerdown', down);
            control.removeEventListener('pointerup', up);
            control.removeEventListener('pointerleave', up);
            control.removeEventListener('pointercancel', up);
            control.removeEventListener('click', onClick);
            control.removeEventListener('keydown', onKeyDown);
        },
    };
}

function defineGlassCheckbox(tag = 'usa-glass-checkbox') {
    const ctor = defineElement(tag, (Base) => class GlassCheckbox extends Base {
        constructor() {
            super(...arguments);
            this._on = null;
            this._c = null;
        }
        static get observedAttributes() {
            return ['label', 'description', 'shape', 'size', 'color', 'theme', 'name', 'swell', 'disabled'];
        }
        get checked() {
            return this._on ?? this.hasAttribute('checked');
        }
        set checked(v) {
            this._on = !!v;
            this._c?.set(!!v);
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            const label = this.str('label', keepText(this)) || 'Remember this device';
            this.onCleanup(tuck(this));
            const theme = this.getAttribute('theme');
            const c = glassCheckbox({
                checked: this.checked,
                label,
                description: this.getAttribute('description') || undefined,
                theme: theme === 'light' || theme === 'dark' ? theme : undefined,
                color: this.getAttribute('color') || undefined,
                shape: this.getAttribute('shape') === 'circle' ? 'circle' : 'rounded',
                size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                disabled: this.flag('disabled'),
                name: this.getAttribute('name') || undefined,
                swell: numIn(this.getAttribute('swell'), 1, 1.6, 1.18),
                onChange: (checked) => {
                    this._on = checked;
                    tick(this, 6);
                    this.emit('change', { checked });
                },
            });
            this._c = c;
            this.append(c.el);
            this.onCleanup(() => {
                c.destroy();
                c.el.remove();
                this._c = null;
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassCheckbox as d, glassCheckbox as g };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/glass-checkbox-Di2--JnP.js.map