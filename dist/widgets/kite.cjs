'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineKite(tag = 'usa-kite') {
    const ctor = base.defineElement(tag, (Base) => class Kite extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'wind', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 30)));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Kite line');
            const max = Math.max(10, Math.round(this.num('max', 100)));
            const wind = Math.max(0, this.num('wind', 6));
            let v = fieldKit18$1.fclamp(Math.round(this.num('value', 30)), 0, max);
            const root = fieldKit18$1.el('div', 'usa-field usa-kite');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const sky = fieldKit18$1.el('div', 'usa-kite-sky');
            const art = fieldKit18$1.svgOf('<path class="line" d="M24 150 Q120 140 200 60"/><g class="kite"><path class="sail" d="M0 -18 L12 0 L0 22 L-12 0 Z"/><path class="spar" d="M0 -18 L0 22 M-12 0 L12 0"/>' +
                '<path class="tail" d="M0 22 q-6 10 0 18 q6 8 0 16 q-6 8 0 16"/></g><circle class="reel" cx="24" cy="150" r="7"/>', 'usa-kite-art', '0 0 240 170');
            const kite = art.querySelector('.kite');
            const line = art.querySelector('.line');
            sky.append(art);
            const row = fieldKit18$1.el('div', 'usa-field-row');
            const reelIn = fieldKit18$1.el('button', 'usa-field-btn usa-kite-in', 'Reel in');
            const letOut = fieldKit18$1.el('button', 'usa-field-btn usa-kite-out', 'Let out');
            for (const b of [reelIn, letOut]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            const spin = fieldKit18$1.el('span', 'usa-field-read usa-kite-read');
            spin.setAttribute('role', 'spinbutton');
            spin.tabIndex = disabled ? -1 : 0;
            spin.setAttribute('aria-label', label);
            spin.setAttribute('aria-valuemin', '0');
            spin.setAttribute('aria-valuemax', String(max));
            if (disabled)
                spin.setAttribute('aria-disabled', 'true');
            row.append(reelIn, spin, letOut);
            const status = fieldKit18$1.liveNote();
            root.append(sky, row, status);
            this.append(root);
            // where the kite hangs: out along the wind and up by the height, drawn in the 240 × 170 sky
            const place = (h) => {
                const len = Math.max(0, v);
                const up = fieldKit18$1.fclamp(h, 0, max);
                const across = Math.sqrt(Math.max(0, len * len - up * up));
                const x = 24 + (across / max) * 200 + (len ? 10 : 0);
                const y = 150 - (up / max) * 140 - (len ? 6 : 0);
                kite.setAttribute('transform', `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}) rotate(${Math.round(20 - (up / Math.max(1, len)) * 20)})`);
                line.setAttribute('d', `M24 150 Q${Math.round((24 + x) / 2 + 10)} ${Math.round(Math.max(y, 150 - (150 - y) * 0.35))} ${Math.round(x * 10) / 10} ${Math.round((y + 20) * 10) / 10}`);
            };
            const fly = fieldKit18$1.fieldFollow(this, place, fieldKit18$1.kiteHeight(v, wind));
            const draw = () => {
                const h = fieldKit18$1.kiteHeight(v, wind);
                spin.setAttribute('aria-valuenow', String(v));
                spin.setAttribute('aria-valuetext', `${v} metres of line, flying at ${h} metres`);
                spin.textContent = `${v} m · ↑${h} m`;
                reelIn.disabled = disabled || v <= 0;
                letOut.disabled = disabled || v >= max;
                root.toggleAttribute('data-grounded', h <= 0);
            };
            const set = (n, emit) => {
                const next = fieldKit18$1.fclamp(Math.round(n), 0, max);
                if (next === v)
                    return;
                v = next;
                fly.to(fieldKit18$1.kiteHeight(v, wind));
                draw();
                if (v === 0 || v === max)
                    microKit16.tick(this, 8);
                if (emit)
                    this.emit('change', { value: v, height: fieldKit18$1.kiteHeight(v, wind) });
            };
            const tell = () => (status.textContent = `${v} metres of line, flying at ${fieldKit18$1.kiteHeight(v, wind)} metres${wind < 2 ? ': not enough wind' : ''}`);
            this._api = { v: () => v, set };
            draw();
            place(fieldKit18$1.kiteHeight(v, wind));
            fieldKit18$1.fieldPress(this, '.usa-field-btn');
            fieldKit18$1.fieldHold(this, letOut, (n) => set(v + fieldKit18$1.reelStep(n), true), 400, 110);
            fieldKit18$1.fieldHold(this, reelIn, (n) => set(v - fieldKit18$1.reelStep(n), true), 400, 110);
            for (const b of [reelIn, letOut])
                for (const t of ['pointerup', 'keyup'])
                    this.listen(b, t, tell);
            this.listen(spin, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 10 : e.key === 'PageDown' ? -10 : 0;
                const to = e.key === 'Home' ? 0 : e.key === 'End' ? max : d ? v + d : null;
                if (to === null)
                    return;
                e.preventDefault();
                set(to, true);
                tell();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineKite = defineKite;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/kite.cjs.map