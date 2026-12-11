'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var view = require('./view-D8wOgYAh.cjs');
var kit = require('./kit-C_3DI3OU.cjs');
var breath = require('./breath-DqD1yOQB.cjs');

// Switch, ported from Liquid Glass UI (controls/Switch.tsx): an iOS-proportioned switch whose knob swells into a
// clear glass lens while it crosses the track (and while it is held), drawn by the controls' WebGL renderer. Drag the
// knob, or flick it; a tap toggles. Behaviour (role, keyboard, the hidden input a form reads) is UI SDK's switch, as
// the original uses it. Units, springs and optics are the original's. MIT — https://github.com/bilalgursen/liquid-glass
// Design units: a 60-unit-tall track with a 51-unit frosted knob (iOS proportions).
const TRACK = { w: 137, h: 60 };
const KNOB = { w: 81, h: 51 };
const PAD = (TRACK.h - KNOB.h) / 2;
const MARGIN = { x: 60, top: 50, bottom: 130 };
const heights = { sm: 22, md: 28, lg: 36 };
/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
const FLICK = { speed: 0.11, window: 80 };
function glassSwitch({ checked = false, onChange, label = 'Notifications', description, theme, color, size = 'md', labelSide = 'right', disabled = false, name, lensScale = 1.55, refraction = 26, knobBounce = 0.3, } = {}) {
    const id = view.nextId('glass-switch');
    let on = checked;
    const unit = heights[size] / TRACK.h;
    const w = TRACK.w * unit;
    const h0 = TRACK.h * unit;
    const travel = TRACK.w - KNOB.w - PAD * 2;
    const sim = {
        pos: { x: on ? 1 : 0, v: 0 },
        press: { x: 0, v: 0 },
        pressed: false,
        dragPos: null,
    };
    // One pointer at a time (a second finger changes nothing), and where it has been lately: a flick toggles whatever the knob's place.
    let drag = null;
    let pointerToggled = false;
    const canvas = kit.h('canvas', { 'aria-hidden': 'true', class: 'pointer-events-none absolute' });
    kit.css(canvas, { left: -60 * unit, top: -50 * unit, width: (TRACK.w + MARGIN.x * 2) * unit, height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit });
    const control = kit.h('button', { type: 'button', role: 'switch', id, 'data-mo-lg': '', class: `relative shrink-0 cursor-pointer touch-none rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${view.focusRing}` }, canvas);
    kit.css(control, { width: w, height: h0 });
    if (disabled)
        control.disabled = true;
    const input = kit.h('input', { type: 'checkbox', 'aria-hidden': 'true', tabindex: '-1', ...(name ? { name, value: 'on' } : {}), ...(disabled ? { disabled: '' } : {}) });
    input.style.cssText = view.HIDDEN_INPUT;
    const view$1 = view.glassCanvas(canvas, () => ({
        width: (TRACK.w + MARGIN.x * 2) * unit,
        height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
        unit,
        cursorLight: true,
        step(dt, reduced) {
            const s = sim;
            const target = s.dragPos ?? (on ? 1 : 0);
            if (reduced) {
                s.pos = { x: target, v: 0 };
                s.press = { x: s.pressed ? 1 : 0, v: 0 };
                return false;
            }
            // The knob swells into the clear lens while it crosses the track, then settles.
            const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08;
            const a = s.dragPos !== null ? view.stepSpring(s.pos, target, 40, 1, dt) : view.stepSpring(s.pos, target, 15, 1 - knobBounce, dt);
            const b = view.stepSpring(s.press, s.pressed || travelling ? 1 : 0, view.PRESS.omega, view.PRESS.zeta, dt);
            return a || b;
        },
        draw(bg, _fg, tokens) {
            const s = sim;
            view.drawTrack(bg, {
                x: MARGIN.x * unit,
                y: (MARGIN.top + TRACK.h / 2) * unit,
                length: w,
                height: h0,
                fillEnd: (MARGIN.x + TRACK.w) * unit,
                track: tokens.track,
                accent: color ?? tokens.accent,
                fillOpacity: view.saturate(s.pos.x),
            });
            const k = (KNOB.h * lensScale) / 120;
            const o = { ...view.scaleOptics(view.sliderOptics, k), refraction, cornerRadius: 999 };
            const lens = view.pressedLens(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o);
            return {
                ...lens,
                x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
                y: MARGIN.top + TRACK.h / 2,
                stretchX: 1,
                stretchY: 1,
                shiftX: 0,
                // The resting knob stays a white pill in both themes.
                frostCenter: '#ffffff',
                frostEdge: '#e9ebef',
            };
        },
    }));
    const paint = () => {
        control.setAttribute('aria-checked', String(on));
        control.toggleAttribute('data-checked', on);
        control.toggleAttribute('data-unchecked', !on);
        input.checked = on;
        view$1.invalidate();
    };
    const setOn = (next, notify = true) => {
        if (next === on)
            return paint();
        on = next;
        paint();
        if (notify)
            onChange?.(next);
    };
    const localX = (e) => e.clientX - control.getBoundingClientRect().left;
    const onPointerDown = (e) => {
        if (disabled || e.button !== 0 || drag)
            return;
        control.setPointerCapture(e.pointerId);
        sim.pressed = true;
        drag = { id: e.pointerId, startX: localX(e), startPos: on ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] };
        view$1.invalidate();
    };
    const onPointerMove = (e) => {
        const d = drag;
        if (!d || e.pointerId !== d.id)
            return;
        d.trail.push({ x: localX(e), t: e.timeStamp });
        while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window)
            d.trail.shift();
        const dx = localX(e) - d.startX;
        if (!d.moved && Math.abs(dx) < 3)
            return;
        d.moved = true;
        sim.dragPos = view.saturate(d.startPos + dx / (travel * unit));
        view$1.invalidate();
    };
    const onPointerUp = (e) => {
        const d = drag;
        if (d && e.pointerId !== d.id)
            return;
        drag = null;
        const s = sim;
        s.pressed = false;
        view$1.invalidate();
        if (!d)
            return;
        // Taken by the browser (a scroll, a system gesture): nothing is toggled.
        if (e.type === 'pointercancel') {
            s.dragPos = null;
            return;
        }
        const first = d.trail[0];
        const span = e.timeStamp - first.t;
        const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0;
        const next = !d.moved ? !on : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5;
        s.dragPos = null;
        pointerToggled = true;
        setOn(next);
    };
    // Pointer presses toggle on pointerup; keyboard and label clicks only arrive here.
    const onClick = (e) => {
        e.preventDefault();
        if (disabled)
            return;
        if (pointerToggled) {
            pointerToggled = false;
            return;
        }
        setOn(!on);
    };
    const onKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat)
                control.closest('form')?.requestSubmit?.();
        }
    };
    control.addEventListener('pointerdown', onPointerDown);
    control.addEventListener('pointermove', onPointerMove);
    control.addEventListener('pointerup', onPointerUp);
    control.addEventListener('pointercancel', onPointerUp);
    control.addEventListener('click', onClick);
    control.addEventListener('keydown', onKeyDown);
    paint();
    let el;
    if (!label)
        el = kit.h('span', { class: 'inline-flex', 'data-mo-lg': '', ...(theme ? { 'data-theme': theme } : {}) }, control, input);
    else
        el = kit.h('div', { class: `inline-flex items-center gap-3 ${labelSide === 'left' ? 'flex-row-reverse' : ''}`, 'data-mo-lg': '', ...(theme ? { 'data-theme': theme } : {}) }, control, input, kit.h('label', { for: id, class: 'relative flex cursor-pointer flex-col select-none' }, kit.h('span', { class: 'text-[13px] font-medium text-neutral-900 dark:text-white' }, label), description ? kit.h('span', { class: 'text-[12px] text-neutral-500' }, description) : null));
    return {
        el,
        control,
        get checked() {
            return on;
        },
        set: (next) => setOn(next, false),
        destroy() {
            view$1.dispose();
            control.removeEventListener('pointerdown', onPointerDown);
            control.removeEventListener('pointermove', onPointerMove);
            control.removeEventListener('pointerup', onPointerUp);
            control.removeEventListener('pointercancel', onPointerUp);
            control.removeEventListener('click', onClick);
            control.removeEventListener('keydown', onKeyDown);
        },
    };
}

function defineGlassSwitch(tag = 'usa-glass-switch') {
    const ctor = base.defineElement(tag, (Base) => class GlassSwitch extends Base {
        constructor() {
            super(...arguments);
            this._on = null;
            this._s = null;
        }
        static get observedAttributes() {
            return ['label', 'description', 'size', 'color', 'label-side', 'theme', 'name', 'lens-scale', 'refraction', 'knob-bounce', 'disabled'];
        }
        get checked() {
            return this._on ?? this.hasAttribute('checked');
        }
        set checked(v) {
            this._on = !!v;
            this._s?.set(!!v);
        }
        mount() {
            kit.injectLg();
            this.onCleanup(breath.glassBreath(this));
            const label = this.str('label', kit.keepText(this)) || 'Notifications';
            this.onCleanup(kit.tuck(this));
            const theme = this.getAttribute('theme');
            const s = glassSwitch({
                checked: this.checked,
                label,
                description: this.getAttribute('description') || undefined,
                theme: theme === 'light' || theme === 'dark' ? theme : undefined,
                color: this.getAttribute('color') || undefined,
                size: kit.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md'),
                labelSide: this.getAttribute('label-side') === 'left' ? 'left' : 'right',
                disabled: this.flag('disabled'),
                name: this.getAttribute('name') || undefined,
                lensScale: kit.numIn(this.getAttribute('lens-scale'), 1, 2.5, 1.55),
                refraction: kit.numIn(this.getAttribute('refraction'), 0, 80, 26),
                knobBounce: kit.numIn(this.getAttribute('knob-bounce'), 0, 0.95, 0.3),
                onChange: (checked) => {
                    this._on = checked;
                    microKit16.tick(this, 6);
                    this.emit('change', { checked });
                },
            });
            this._s = s;
            this.append(s.el);
            this.onCleanup(() => {
                s.destroy();
                s.el.remove();
                this._s = null;
            });
        }
    });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSwitch = defineGlassSwitch;
exports.glassSwitch = glassSwitch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/glass-switch-BFnVPm-8.cjs.map