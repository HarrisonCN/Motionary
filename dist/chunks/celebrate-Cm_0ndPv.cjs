'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');

/**
 * `<mo-celebrate>`: pure helpers for the intensity row, the level words and the confetti physics. Nothing here touches
 * the DOM, so the maths is testable on its own. Original implementation after a celebrate-intensity control shared on X
 * (see docs/celebrate.md); no outside code, art or wording.
 */
/** The default palette: blue, orange, teal, pink, violet, green, yellow and cobalt, as in a paper party popper. */
const CONFETTI_COLORS = ['#2f6fde', '#f28c28', '#14a3c7', '#ef5b7a', '#7c5ce0', '#1f9d6b', '#f2c230', '#1c3fae'];
const DEFAULT_LEVELS = ['Subtle', 'Cheerful', 'Party', 'Wild', 'Maximum'];
const SHAPES = ['strip', 'square', 'dot', 'curl'];
/** A small seeded random generator (mulberry32), so a row of dots looks the same on every render. */
function seeded(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/** The level words from an attribute: `|`-separated, blanks dropped; the defaults when nothing is left. */
function parseLevels(text) {
    const out = String(text ?? '')
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
    return out.length ? out : [...DEFAULT_LEVELS];
}
/** Colours from an attribute (space- or comma-separated); the default palette when none is given. */
function parseColors(text) {
    const out = String(text ?? '')
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 16);
    return out.length ? out : [...CONFETTI_COLORS];
}
/** The number of steps on the row, 5–30 (20 by default). */
function clampSteps(n) {
    return Number.isFinite(n) ? Math.min(30, Math.max(5, Math.round(n))) : 20;
}
/** A value on the row, 1–steps. */
function clampValue(n, steps) {
    return Number.isFinite(n) ? Math.min(steps, Math.max(1, Math.round(n))) : Math.min(steps, 3);
}
/** The word for a value: the row is cut into as many equal bands as there are words, the last word only at the top. */
function levelFor(value, steps, levels) {
    const words = levels.length ? levels : DEFAULT_LEVELS;
    if (words.length === 1)
        return words[0];
    if (value >= steps)
        return words[words.length - 1];
    const f = (Math.max(1, value) - 1) / Math.max(1, steps - 1);
    return words[Math.min(words.length - 2, Math.floor(f * (words.length - 1)))];
}
/** How a dot on the row looks once it is filled: the same shape, colour and tilt every time for that index. */
function dotLook(index, colors) {
    const r = seeded(index * 7919 + 17);
    const shape = index % 3 === 2 ? 'dot' : r() < 0.5 ? 'strip' : 'square';
    const palette = colors.length ? colors : CONFETTI_COLORS;
    return { shape, color: palette[index % palette.length], tilt: Math.round((r() * 60 - 30) * 10) / 10 };
}
/**
 * What one press throws for a value: `burst` pieces from the button, `rain` pieces across the top of the screen (only
 * near the top of the row, so the last steps fill the screen), and the burst's speed and spread.
 */
function burstPlan(value, steps) {
    const f = steps > 1 ? (Math.min(steps, Math.max(1, value)) - 1) / (steps - 1) : 1;
    const burst = Math.round(10 + 470 * Math.pow(f, 1.8));
    const rain = f > 0.7 ? Math.round(1100 * Math.pow((f - 0.7) / 0.3, 1.6)) : 0;
    return { burst, rain, speed: Math.round((520 + 900 * f) * 10) / 10, spread: Math.round((50 + 80 * f) * 10) / 10 };
}
/** A new piece thrown up from (x, y): spread in degrees around straight up, speed in px/s. */
function launchPiece(rand, x, y, speed, spread, colors) {
    const angle = ((-90 + (rand() - 0.5) * spread) * Math.PI) / 180;
    const v = speed * (0.45 + rand() * 0.75);
    return piece(rand, x + (rand() - 0.5) * 24, y, Math.cos(angle) * v, Math.sin(angle) * v, colors);
}
/** A new piece falling in from above the top edge, somewhere across `width`. */
function rainPiece(rand, width, colors) {
    return piece(rand, rand() * width, -20 - rand() * 260, (rand() - 0.5) * 80, 60 + rand() * 220, colors);
}
function piece(rand, x, y, vx, vy, colors) {
    const palette = colors.length ? colors : CONFETTI_COLORS;
    const shape = SHAPES[Math.floor(rand() * SHAPES.length) % SHAPES.length];
    return {
        x,
        y,
        vx,
        vy,
        rot: rand() * Math.PI * 2,
        spin: (rand() - 0.5) * 14,
        flip: rand() * Math.PI * 2,
        flipSpeed: 4 + rand() * 9,
        sway: rand() * Math.PI * 2,
        swayAmp: 18 + rand() * 40,
        size: shape === 'dot' ? 4 + rand() * 3 : shape === 'curl' ? 12 + rand() * 8 : 7 + rand() * 6,
        shape,
        color: palette[Math.floor(rand() * palette.length) % palette.length],
        age: 0,
        life: 4.5 + rand() * 2.5,
    };
}
const GRAVITY = 1250; // px/s²
const FALL = 210; // the speed paper settles at, px/s
/**
 * Move a piece on by `dt` seconds: gravity, air drag that is strong on the way up and lets paper settle at a slow fall,
 * a flutter from side to side and the spin. Returns the same object.
 */
function stepPiece(p, dt) {
    const t = Math.min(0.05, Math.max(0, dt));
    if (p.still) {
        p.age += t;
        return p;
    }
    const drag = Math.exp(-2.6 * t);
    p.vx *= drag;
    p.vy = p.vy * drag + GRAVITY * t;
    if (p.vy > FALL)
        p.vy = FALL + (p.vy - FALL) * Math.exp(-6 * t);
    p.sway += t * 3.2;
    p.x += (p.vx + Math.cos(p.sway) * p.swayAmp * (p.vy > 0 ? 1 : 0.2)) * t;
    p.y += p.vy * t;
    p.rot += p.spin * t;
    p.flip += p.flipSpeed * t;
    p.age += t;
    return p;
}
/** Opacity over a piece's life: full, then a fade over its last 0.6 s. */
function pieceAlpha(p) {
    const left = p.life - p.age;
    return left >= 0.6 ? 1 : Math.max(0, left / 0.6);
}
/** Whether a piece is gone: past its life, or below the bottom edge. */
function pieceDone(p, height) {
    return p.age >= p.life || p.y > height + 40;
}

var css = ":is(usa-celebrate,mo-celebrate){display:inline-block;vertical-align:middle;min-width:0;max-width:100%}.usa-cel{--cel-ink:var(--usa-celebrate-ink,var(--mo-kit-ink,#121316));--cel-paper:var(--usa-celebrate-paper,var(--mo-kit-paper,#ffffff));--cel-tray:var(--usa-celebrate-tray,color-mix(in srgb,var(--cel-ink) 6%,var(--cel-paper)));--cel-button:var(--usa-celebrate-button,var(--cel-ink));--cel-mute:color-mix(in srgb,var(--cel-ink) 52%,transparent);--cel-off:color-mix(in srgb,var(--cel-ink) 16%,var(--cel-paper));--cel-spring:cubic-bezier(0.34,1.56,0.64,1);box-sizing:border-box;display:grid;gap:6px;width:320px;max-width:100%;padding:6px;border-radius:28px;background:var(--cel-tray);color:var(--cel-ink);font:inherit;-webkit-tap-highlight-color:transparent;transform-origin:50% 60%}.usa-cel *,.usa-cel *::before,.usa-cel *::after{box-sizing:border-box}.usa-cel[data-disabled]{opacity:.55}.usa-cel-panel{display:grid;gap:14px;padding:16px 18px 18px;border-radius:22px;background:var(--cel-paper);box-shadow:0 1px 0 color-mix(in srgb,var(--cel-ink) 5%,transparent),0 8px 22px -16px color-mix(in srgb,var(--cel-ink) 40%,transparent)}.usa-cel-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:15px;line-height:1.2}.usa-cel-label{font-weight:500;letter-spacing:-.01em}.usa-cel-level{color:var(--cel-mute);font-variant-numeric:tabular-nums;white-space:nowrap}.usa-cel-row{position:relative;display:flex;align-items:center;justify-content:space-between;height:22px;margin:0 -4px;padding:0 4px;border-radius:11px;cursor:pointer;touch-action:none;outline:none;user-select:none;-webkit-user-select:none}.usa-cel-row:focus-visible{box-shadow:0 0 0 2px var(--cel-paper),0 0 0 4px var(--mo-kit-accent,#2f6fde)}.usa-cel-row[aria-disabled=\"true\"]{cursor:not-allowed}.usa-cel-dot{display:block;flex:none;width:5px;height:5px;border-radius:50%;background:var(--cel-off);transition:background .18s,width .18s var(--cel-spring),height .18s var(--cel-spring),border-radius .18s,transform .18s var(--cel-spring)}.usa-cel-dot[data-on]{background:var(--c);transform:rotate(var(--tilt))}.usa-cel-dot[data-on][data-shape=\"strip\"]{width:6px;height:13px;border-radius:2px}.usa-cel-dot[data-on][data-shape=\"square\"]{width:9px;height:9px;border-radius:2px}.usa-cel-dot[data-on][data-shape=\"dot\"]{width:11px;height:11px;border-radius:50%}.usa-cel-dot[data-pop]{animation:usa-cel-pop .42s var(--cel-spring)}.usa-cel-dot[data-head]{animation:usa-cel-breath 5.5s cubic-bezier(.45,0,.55,1) infinite}.usa-cel-dot[data-head][data-pop]{animation:usa-cel-pop .42s var(--cel-spring),usa-cel-breath 5.5s cubic-bezier(.45,0,.55,1) .42s infinite}.usa-cel[data-drag] .usa-cel-dot[data-head]{transform:rotate(var(--tilt)) scale(1.25)}@keyframes usa-cel-pop{0%{transform:rotate(calc(var(--tilt) - 60deg)) scale(.2)}60%{transform:rotate(calc(var(--tilt) + 8deg)) scale(1.3)}100%{transform:rotate(var(--tilt)) scale(1)}}@keyframes usa-cel-breath{0%,100%{transform:rotate(var(--tilt)) scale(1)}40%{transform:rotate(calc(var(--tilt) + 6deg)) scale(1.16)}}.usa-cel-go{font:inherit;-webkit-appearance:none;appearance:none;margin:0;border:0;cursor:pointer;display:block;width:100%;height:48px;border-radius:22px;background:var(--cel-button);color:var(--cel-paper);font-size:16px;font-weight:500;letter-spacing:-.005em;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--cel-paper) 14%,transparent),0 6px 16px -10px color-mix(in srgb,var(--cel-ink) 70%,transparent);transition:transform .32s var(--cel-spring),background .15s}.usa-cel-go:hover{background:color-mix(in srgb,var(--cel-button) 88%,var(--cel-paper))}.usa-cel-go:active{transform:scale(.97);transition-duration:.08s}.usa-cel-go:focus-visible{outline:2px solid var(--mo-kit-accent,#2f6fde);outline-offset:3px}.usa-cel-go:disabled{cursor:not-allowed}.usa-cel[data-kick]{animation:usa-cel-kick .5s var(--cel-spring)}@keyframes usa-cel-kick{0%{transform:scale(1)}30%{transform:scale(1.03) translateY(-2px)}100%{transform:scale(1)}}.usa-cel-sky{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000}.usa-cel[data-still] *,.usa-cel[data-still]{animation:none !important;transition:none !important}@media (prefers-reduced-motion:reduce){.usa-cel *,.usa-cel{animation:none !important;transition:none !important}}";

/* one canvas for every <mo-celebrate> on the page: created on the first throw, removed when the last piece lands */
const sky = {
    canvas: null,
    ctx: null,
    pieces: [],
    stop: null,
    w: 0,
    h: 0,
    dpr: 1,
};
const MAX_PIECES = 2400;
function openSky() {
    if (typeof document === 'undefined')
        return null;
    if (!sky.canvas) {
        const c = document.createElement('canvas');
        c.className = 'usa-cel-sky';
        c.setAttribute('aria-hidden', 'true');
        let ctx = null;
        try {
            ctx = c.getContext('2d');
        }
        catch {
            ctx = null;
        }
        if (!ctx)
            return null;
        document.body.append(c);
        sky.canvas = c;
        sky.ctx = ctx;
    }
    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== sky.w || h !== sky.h || dpr !== sky.dpr) {
        sky.w = w;
        sky.h = h;
        sky.dpr = dpr;
        sky.canvas.width = Math.round(w * dpr);
        sky.canvas.height = Math.round(h * dpr);
    }
    return sky.ctx;
}
function closeSky() {
    sky.stop?.();
    sky.stop = null;
    sky.pieces = [];
    sky.canvas?.remove();
    sky.canvas = null;
    sky.ctx = null;
    sky.w = sky.h = 0;
}
function drawPiece(ctx, p) {
    ctx.save();
    ctx.globalAlpha = pieceAlpha(p);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const s = p.size;
    if (p.shape === 'dot') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (p.shape === 'curl') {
        // a curly ribbon: one and a half waves, turning over as it falls
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip)));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
            const u = i / 12;
            const x = (u - 0.5) * s;
            const y = Math.sin(u * Math.PI * 3) * s * 0.18;
            if (i)
                ctx.lineTo(x, y);
            else
                ctx.moveTo(x, y);
        }
        ctx.stroke();
    }
    else {
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.color;
        if (p.shape === 'strip')
            ctx.fillRect(-s / 2, -s * 0.2, s, s * 0.4);
        else
            ctx.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
    }
    ctx.restore();
}
function frame(_t, dtMs) {
    const ctx = sky.ctx;
    if (!ctx || !sky.pieces.length)
        return closeSky();
    const dt = Math.min(50, Math.max(0, dtMs || 16)) / 1000;
    ctx.setTransform(sky.dpr, 0, 0, sky.dpr, 0, 0);
    ctx.clearRect(0, 0, sky.w, sky.h);
    const keep = [];
    for (const p of sky.pieces) {
        stepPiece(p, dt);
        if (pieceDone(p, sky.h))
            continue;
        drawPiece(ctx, p);
        keep.push(p);
    }
    sky.pieces = keep;
    if (!keep.length)
        closeSky();
}
/** Put pieces in the sky and make sure the loop runs. */
function throwPieces(list) {
    if (!list.length)
        return;
    sky.pieces.push(...list);
    if (sky.pieces.length > MAX_PIECES)
        sky.pieces.splice(0, sky.pieces.length - MAX_PIECES);
    if (!sky.stop)
        sky.stop = base.onFrame(frame);
}
function defineCelebrate(tag = 'usa-celebrate') {
    const ctor = base.defineElement(tag, (Base) => class Celebrate extends Base {
        constructor() {
            super(...arguments);
            this._value = 3;
            this._set = null;
            this._throw = null;
            this._level = '';
        }
        static get observedAttributes() {
            return ['value', 'steps', 'label', 'button-label', 'levels', 'colors', 'disabled', 'haptics'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            const n = Number(v);
            if (!Number.isFinite(n))
                return;
            if (this._set)
                this._set(n, false, true);
            else
                this._value = n;
        }
        get level() {
            return this._level;
        }
        celebrate() {
            return this._throw?.() ?? 0;
        }
        /** `value` moves the row in place; the other attributes re-render. */
        changed(name) {
            if (this._set && name === 'value') {
                const v = this.getAttribute('value');
                if (v === this._seen)
                    return;
                this._seen = v;
                return this._set(this.num('value', this._value), false, true);
            }
            super.changed(name);
        }
        mount() {
            const steps = clampSteps(this.num('steps', 20));
            const levels = parseLevels(this.getAttribute('levels'));
            const colors = parseColors(this.getAttribute('colors'));
            const disabled = this.flag('disabled');
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                this._value = this.num('value', 3);
            }
            this._value = clampValue(this._value, steps);
            this._level = levelFor(this._value, steps, levels);
            const root = moments.make('div', 'usa-cel');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('button-label', 'Celebrate'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const panel = moments.make('div', 'usa-cel-panel');
            const head = moments.make('div', 'usa-cel-head');
            const name = moments.make('span', 'usa-cel-label', this.str('label', 'Intensity'));
            const word = moments.make('span', 'usa-cel-level');
            word.setAttribute('aria-hidden', 'true');
            head.append(name, word);
            const row = moments.make('div', 'usa-cel-row');
            row.setAttribute('role', 'slider');
            row.setAttribute('aria-label', this.str('label', 'Intensity'));
            row.setAttribute('aria-valuemin', '1');
            row.setAttribute('aria-valuemax', String(steps));
            if (disabled)
                row.setAttribute('aria-disabled', 'true');
            else
                row.tabIndex = 0;
            const dots = Array.from({ length: steps }, (_, i) => {
                const d = moments.make('span', 'usa-cel-dot');
                const look = dotLook(i, colors);
                d.dataset.shape = look.shape;
                d.style.setProperty('--c', look.color);
                d.style.setProperty('--tilt', `${look.tilt}deg`);
                row.append(d);
                return d;
            });
            panel.append(head, row);
            const go = moments.make('button', 'usa-cel-go', this.str('button-label', 'Celebrate'));
            go.type = 'button';
            if (disabled)
                go.disabled = true;
            root.append(panel, go);
            this.append(root);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            let shown = 0; // dots filled on screen (lags the value while a drag skips ahead)
            const paint = (v, pop) => {
                dots.forEach((d, i) => {
                    const on = i < v;
                    if (on && i >= shown && pop && !this.reduced) {
                        // restart the pop: off, a reflow, on
                        d.removeAttribute('data-pop');
                        void d.offsetWidth;
                        d.toggleAttribute('data-pop', true);
                    }
                    d.toggleAttribute('data-on', on);
                    d.toggleAttribute('data-head', i === v - 1);
                });
                shown = v;
                const lv = levelFor(v, steps, levels);
                word.textContent = lv;
                row.setAttribute('aria-valuenow', String(v));
                row.setAttribute('aria-valuetext', `${v} of ${steps}, ${lv}`);
            };
            paint(this._value, false);
            const set = (v, user, settle) => {
                const next = clampValue(v, steps);
                const was = this._value;
                this._value = next;
                this._level = levelFor(next, steps, levels);
                if (next !== shown)
                    paint(next, true);
                if (next !== was && user) {
                    microKit16.tick(this, 4);
                    this.emit('input', { value: next, level: this._level });
                }
                if (settle && (next !== was || user))
                    this.emit('change', { value: next, level: this._level });
            };
            this._set = set;
            const at = (e) => {
                const r = row.getBoundingClientRect();
                const f = r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0;
                return 1 + Math.round(f * (steps - 1));
            };
            let drag = null;
            this.listen(row, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: e.pointerId, from: this._value };
                try {
                    row.setPointerCapture?.(e.pointerId);
                }
                catch {
                    /* synthetic event */
                }
                root.toggleAttribute('data-drag', true);
                set(at(e), true, false);
                e.preventDefault();
            });
            this.listen(row, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                set(at(e), true, false);
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const from = drag.from;
                drag = null;
                root.removeAttribute('data-drag');
                if (this._value !== from)
                    this.emit('change', { value: this._value, level: this._level });
            };
            this.listen(row, 'pointerup', end);
            this.listen(row, 'pointercancel', end);
            this.listen(row, 'keydown', (e) => {
                if (disabled)
                    return;
                const page = Math.max(1, Math.round(steps / 4));
                const to = {
                    ArrowLeft: this._value - 1,
                    ArrowDown: this._value - 1,
                    ArrowRight: this._value + 1,
                    ArrowUp: this._value + 1,
                    PageDown: this._value - page,
                    PageUp: this._value + page,
                    Home: 1,
                    End: steps,
                };
                if (!(e.key in to))
                    return;
                e.preventDefault();
                const was = this._value;
                set(to[e.key], true, false);
                if (this._value !== was)
                    this.emit('change', { value: this._value, level: this._level });
            });
            const fire = () => {
                if (disabled)
                    return 0;
                const plan = burstPlan(this._value, steps);
                const box = go.getBoundingClientRect();
                const ox = box.left + box.width / 2;
                const oy = box.top + 4;
                const rand = Math.random;
                const list = [];
                if (this.reduced) {
                    // nothing flies: a sprinkle round the card that fades where it is
                    const card = root.getBoundingClientRect();
                    const n = Math.min(60, 8 + Math.round(plan.burst / 10));
                    for (let i = 0; i < n; i++) {
                        const p = launchPiece(rand, card.left + rand() * card.width, card.top - 8 - rand() * 60, 0, 0, colors);
                        Object.assign(p, { still: true, vx: 0, vy: 0, life: 1.4 });
                        list.push(p);
                    }
                }
                else {
                    for (let i = 0; i < plan.burst; i++)
                        list.push(launchPiece(rand, ox, oy, plan.speed, plan.spread, colors));
                    const w = typeof window !== 'undefined' ? window.innerWidth || 800 : 800;
                    for (let i = 0; i < plan.rain; i++)
                        list.push(rainPiece(rand, w, colors));
                    // the card takes the kick of a big throw
                    if (plan.burst > 120) {
                        root.removeAttribute('data-kick');
                        void root.offsetWidth;
                        root.toggleAttribute('data-kick', true);
                    }
                }
                const ctx = openSky();
                if (ctx)
                    throwPieces(list);
                microKit16.tick(this, plan.rain ? [12, 40, 18] : 10);
                this.emit('celebrate', { value: this._value, level: this._level, pieces: ctx ? list.length : 0 });
                return ctx ? list.length : 0;
            };
            this._throw = fire;
            this.listen(go, 'click', () => fire());
            this.listen(root, 'animationend', (e) => {
                const t = e.target;
                if (e.animationName === 'usa-cel-pop')
                    t.removeAttribute('data-pop');
                if (e.animationName === 'usa-cel-kick')
                    root.removeAttribute('data-kick');
            });
            this.onCleanup(() => {
                root.remove();
                this._set = null;
                this._throw = null;
            });
        }
    }, { id: 'celebrate-33', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.CONFETTI_COLORS = CONFETTI_COLORS;
exports.DEFAULT_LEVELS = DEFAULT_LEVELS;
exports.burstPlan = burstPlan;
exports.clampSteps = clampSteps;
exports.clampValue = clampValue;
exports.defineCelebrate = defineCelebrate;
exports.dotLook = dotLook;
exports.launchPiece = launchPiece;
exports.levelFor = levelFor;
exports.parseColors = parseColors;
exports.parseLevels = parseLevels;
exports.pieceAlpha = pieceAlpha;
exports.pieceDone = pieceDone;
exports.rainPiece = rainPiece;
exports.seeded = seeded;
exports.stepPiece = stepPiece;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/chunks/celebrate-Cm_0ndPv.cjs.map