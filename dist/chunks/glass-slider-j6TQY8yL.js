import { f as defineElement } from './base-CyfWSCZg.js';
import { d as defineMoName } from './mo-name-BW3k-KHu.js';
import { s as scaleOptics, g as glassCanvas, H as HIDDEN_INPUT, P as PRESS, n as nextId, d as drawTrack, b as stepSpring, p as pressedLens, c as saturate, a as sliderOptics } from './view-4fU195sL.js';
import { a as s, h, c as css, B as injectLg, N as numIn, E as oneOf, I as ownClass } from './kit-CSMalWas.js';
import { g as glassBreath } from './breath-D9aLfhqC.js';

// The controls' icon set (controls/Icon.tsx of Liquid Glass UI): 24 × 24 stroke glyphs, as an SVG element. MIT —
// https://github.com/bilalgursen/liquid-glass
const iconNames = [
    'sun',
    'moon',
    'plus',
    'minus',
    'check',
    'close',
    'search',
    'arrow-right',
    'chevron-down',
    'settings',
    'bell',
    'volume',
    'sparkle',
];
// 24 × 24 stroke paths; circles are [cx, cy, r]. Shared with canvas drawing (glass/draw.ts).
const iconShapes = {
    sun: {
        circles: [[12, 12, 4]],
        paths: ['M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4'],
    },
    moon: { paths: ['M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z'] },
    plus: { paths: ['M12 5v14M5 12h14'] },
    minus: { paths: ['M5 12h14'] },
    check: { paths: ['m5 12.5 4.5 4.5L19 7.5'] },
    close: { paths: ['M6 6l12 12M18 6 6 18'] },
    search: { circles: [[11, 11, 6.5]], paths: ['m16 16 4.5 4.5'] },
    'arrow-right': { paths: ['M4.5 12h15M13.5 6l6 6-6 6'] },
    'chevron-down': { paths: ['m6 9 6 6 6-6'] },
    settings: {
        circles: [[12, 12, 3]],
        paths: [
            'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
        ],
    },
    bell: { paths: ['M18 8.5a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5Z', 'M13.7 20.5a2 2 0 0 1-3.4 0'] },
    volume: { paths: ['M11 5 6 9H2.5v6H6l5 4V5Z', 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'] },
    sparkle: { paths: ['M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z'] },
};
/** An icon of the set, as the original's `<Icon>` draws it. */
function controlIcon(name = 'sparkle', size = 15, strokeWidth = 2, className) {
    const shape = iconShapes[name];
    const svg = s('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': strokeWidth, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', ...({ class: className } ) });
    for (const [cx, cy, r] of shape.circles ?? [])
        svg.append(s('circle', { cx, cy, r }));
    for (const d of shape.paths)
        svg.append(s('path', { d }));
    return svg;
}

// RangeSlider, ported from Liquid Glass UI (controls/RangeSlider.tsx): the hero slider. At rest the thumb is a flat
// white pill; held, it turns into a clear glass lens that swells, bends and magnifies the track beneath it, and
// stretches with the speed it is dragged at. Behaviour (keyboard steps, the label, screen-reader gestures, the hidden
// input a form reads) is UI SDK's slider, as the original uses it: a native range input carries focus and keys; the
// drag is the glass's own. Units, springs and optics are the original's. MIT — https://github.com/bilalgursen/liquid-glass
// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32;
const LENS = { w: 245, h: 120 };
const REST = { w: 132, h: 68 };
const PRESS_LEAD = 22;
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h;
const MARGIN = { x: 80, top: 80, bottom: 220 };
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 };
function glassRangeSlider({ value = 50, onChange, min = 0, max = 100, step = 1, label = 'Volume', name, theme, color, size = 'md', startIcon = 'none', endIcon = 'none', showValue = true, restFrost = 1, lensScale = 1, refraction = 37, dispersion = 0.12, rimIntensity = 0.55, magnification = 0, motionStretch = 3, motionSmoothing = 30, pressSpeed = PRESS.omega, pressBounce = 1 - PRESS.zeta, } = {}) {
    const id = nextId('glass-slider');
    let current = value;
    let areaW = 0;
    const unit = trackHeights[size] / TRACK;
    const length = () => Math.max(areaW / unit, 1);
    const areaH = REST.h * unit + 8;
    const fractionOf = () => (max > min ? saturate((current - min) / (max - min)) : 0);
    const sim = { value: { x: fractionOf(), v: 0 }, press: { x: 0, v: 0 }, stretch: 0, pressed: false };
    // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
    let drag = null;
    const scale = Math.min(1, Math.max(MIN_LENS, lensScale)) || 1;
    const full = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification };
    // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
    const optics = scale === 1 ? full : scaleOptics(full, scale);
    const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale };
    const glassCenter = () => {
        const s = sim;
        const lens = pressedLens(s.press.x, REST, held, restFrost, optics);
        const pc = saturate(s.press.x);
        const inset = lens.hx * (1 - 0.44 * pc);
        return { lens, x: Math.min(length() - inset, Math.max(inset, s.value.x * length() - PRESS_LEAD * scale * pc)) };
    };
    const canvas = h('canvas', { 'aria-hidden': 'true', class: 'pointer-events-none absolute' });
    const place = () => css(canvas, { left: -80 * unit, top: areaH / 2 - MARGIN.top * unit, width: areaW + MARGIN.x * 2 * unit, height: (MARGIN.top + MARGIN.bottom) * unit });
    place();
    const view = glassCanvas(canvas, () => {
        const fraction = fractionOf();
        const length_ = length();
        return {
            width: areaW + MARGIN.x * 2 * unit,
            height: (MARGIN.top + MARGIN.bottom) * unit,
            unit,
            cursorLight: true,
            step(dt, reduced) {
                const s = sim;
                const pressTarget = s.pressed ? 1 : 0;
                if (reduced) {
                    s.value = { x: fraction, v: 0 };
                    s.press = { x: pressTarget, v: 0 };
                    s.stretch = 0;
                    return false;
                }
                const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt);
                // Velocity-driven squash & stretch
                const speed = s.value.v * length_;
                const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch));
                s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18);
                const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce));
                const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt);
                return moving || pressing || Math.abs(s.stretch) > 1e-4;
            },
            draw(bg, _fg, tokens) {
                const s = sim;
                drawTrack(bg, {
                    x: MARGIN.x * unit,
                    y: MARGIN.top * unit,
                    length: areaW,
                    height: TRACK * unit,
                    fillEnd: (MARGIN.x + s.value.x * length_) * unit,
                    track: tokens.track,
                    accent: color ?? tokens.accent,
                });
                const { lens, x } = glassCenter();
                return {
                    ...lens,
                    x: MARGIN.x + x,
                    y: MARGIN.top,
                    stretchX: 1 + Math.abs(s.stretch),
                    stretchY: 1 - Math.abs(s.stretch) * 0.45,
                    shiftX: s.stretch * -60,
                    // The resting thumb is a white pill in both themes; it turns to glass only while held.
                    frostCenter: '#ffffff',
                    frostEdge: '#e9ebef',
                };
            },
        };
    });
    // The thumb carries the input that takes focus; the canvas draws the glass.
    const input = h('input', { type: 'range', id, min, max, step, value: current, ...(name ? { name } : {}) });
    input.style.cssText = HIDDEN_INPUT;
    const thumb = h('span', { class: 'pointer-events-none size-px', style: { position: 'absolute', top: '50%' } }, input);
    const area = h('div', {
        class: 'relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]',
        style: { height: areaH },
    }, canvas, thumb);
    const readout = h('span', { class: 'text-neutral-500 tabular-nums' });
    const iconSize = Math.max(14, trackHeights[size] + 4);
    const el = h('div', { class: 'flex w-full max-w-md flex-col gap-2', 'data-mo-lg': '', ...(theme ? { 'data-theme': theme } : {}) }, label || showValue
        ? h('div', { class: 'flex items-center justify-between px-1 text-[13px] font-medium' }, h('label', { for: id, class: 'text-neutral-900 dark:text-white' }, label), showValue ? readout : null)
        : null, h('div', { class: 'flex items-center gap-4 text-neutral-500' }, startIcon !== 'none' ? controlIcon(startIcon, iconSize, 2, 'relative z-10') : null, area, endIcon !== 'none' ? controlIcon(endIcon, iconSize, 2, 'relative z-10') : null));
    const paint = () => {
        readout.textContent = String(Math.round(current));
        input.value = String(current);
        input.setAttribute('aria-valuetext', String(current));
        thumb.style.left = `${fractionOf() * 100}%`;
        view.invalidate();
    };
    const setCurrent = (next, notify = true) => {
        if (next === current)
            return;
        current = next;
        paint();
        if (notify)
            onChange?.(next);
    };
    const setFraction = (f) => {
        const raw = min + saturate(f) * (max - min);
        setCurrent(Math.min(max, Math.max(min, Math.round(raw / step) * step)));
    };
    const localX = (e) => e.clientX - area.getBoundingClientRect().left;
    const onPointerDown = (e) => {
        if (e.button !== 0 || drag)
            return;
        area.setPointerCapture(e.pointerId);
        sim.pressed = true;
        const x = localX(e);
        const { lens, x: gx } = glassCenter();
        let start = fractionOf();
        // Clicked the track rather than the glass: jump there, then drag relative to it.
        if (Math.abs(x / unit - gx) > lens.hx + 8) {
            start = x / areaW;
            setFraction(start);
        }
        drag = { id: e.pointerId, startX: x, startFraction: start, before: current, moved: false };
        e.preventDefault();
        view.invalidate();
    };
    const onPointerMove = (e) => {
        const d = drag;
        if (!d || e.pointerId !== d.id)
            return;
        const dx = localX(e) - d.startX;
        if (Math.abs(dx) > 3)
            d.moved = true;
        setFraction(d.startFraction + dx / areaW);
    };
    const onPointerUp = (e) => {
        const d = drag;
        if (d && e.pointerId !== d.id)
            return;
        // A touch the page took for a scroll leaves the value as it found it.
        if (d && e.type === 'pointercancel' && !d.moved)
            setCurrent(d.before);
        drag = null;
        sim.pressed = false;
        view.invalidate();
    };
    const onInput = () => setCurrent(Number(input.value));
    // UI SDK's largeStep: a tenth of the range for Page Up / Page Down.
    const onKey = (e) => {
        if (e.key !== 'PageUp' && e.key !== 'PageDown')
            return;
        e.preventDefault();
        const big = (max - min) / 10;
        setCurrent(Math.min(max, Math.max(min, current + (e.key === 'PageUp' ? big : -big))));
    };
    area.addEventListener('pointerdown', onPointerDown);
    area.addEventListener('pointermove', onPointerMove);
    area.addEventListener('pointerup', onPointerUp);
    area.addEventListener('pointercancel', onPointerUp);
    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKey);
    // Tracks the area's border-box size, as useElementSize does.
    const ro = new ResizeObserver(() => {
        areaW = area.offsetWidth;
        place();
        view.invalidate();
    });
    ro.observe(area);
    paint();
    return {
        el,
        get value() {
            return current;
        },
        set: (next) => setCurrent(next, false),
        destroy() {
            ro.disconnect();
            view.dispose();
            area.removeEventListener('pointerdown', onPointerDown);
            area.removeEventListener('pointermove', onPointerMove);
            area.removeEventListener('pointerup', onPointerUp);
            area.removeEventListener('pointercancel', onPointerUp);
            input.removeEventListener('input', onInput);
            input.removeEventListener('keydown', onKey);
        },
    };
}

const icon = (v) => (iconNames.includes(v || '') ? v : 'none');
function defineGlassSlider(tag = 'usa-glass-slider') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = defineElement(tag, (Base) => class GlassSlider extends Base {
        constructor() {
            super(...arguments);
            this._v = NaN;
            this._s = null;
        }
        static get observedAttributes() {
            return ['label', 'min', 'max', 'step', 'size', 'color', 'start-icon', 'end-icon', 'show-value', 'theme', 'name', 'rest-frost', 'lens-scale', 'refraction', 'dispersion', 'magnification'];
        }
        get value() {
            return Number.isFinite(this._v) ? this._v : this.num('value', 50);
        }
        set value(v) {
            this._v = Number(v);
            this._s?.set(this._v);
        }
        mount() {
            injectLg();
            this.onCleanup(glassBreath(this));
            const min = this.num('min', 0);
            const max = Math.max(min + 1e-9, this.num('max', 100));
            const theme = this.getAttribute('theme');
            let timer = 0;
            const s = glassRangeSlider({
                value: Math.min(max, Math.max(min, this.value)),
                min,
                max,
                step: numIn(this.getAttribute('step'), 1e-9, Infinity, 1),
                label: this.str('label', 'Volume'),
                name: this.getAttribute('name') || undefined,
                theme: theme === 'light' || theme === 'dark' ? theme : undefined,
                color: this.getAttribute('color') || undefined,
                size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'md'),
                startIcon: icon(this.getAttribute('start-icon')),
                endIcon: icon(this.getAttribute('end-icon')),
                showValue: this.getAttribute('show-value') !== 'false',
                restFrost: numIn(this.getAttribute('rest-frost'), 0, 1, 1),
                lensScale: numIn(this.getAttribute('lens-scale'), 0.57, 1, 1),
                refraction: numIn(this.getAttribute('refraction'), 0, 80, 37),
                dispersion: numIn(this.getAttribute('dispersion'), 0, 1, 0.12),
                magnification: numIn(this.getAttribute('magnification'), 0, 1, 0),
                onChange: (value) => {
                    this._v = value;
                    this.emit('input', { value });
                    clearTimeout(timer);
                    timer = window.setTimeout(() => this.emit('change', { value }), 120);
                },
            });
            const own = ownClass(this);
            if (own)
                s.el.className += ` ${own}`;
            this._s = s;
            this.append(s.el);
            this.onCleanup(() => {
                clearTimeout(timer);
                s.destroy();
                s.el.remove();
                this._s = null;
            });
        }
    });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassSlider as d, glassRangeSlider as g };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/glass-slider-j6TQY8yL.js.map