'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineTrailMap(tag = 'usa-trail-map') {
    const ctor = base.defineElement(tag, (Base) => class TrailMap extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['stops', 'value', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 0)));
        }
        set value(n) {
            if (this._api)
                this._api.go(n, false);
            else
                this.setAttribute('value', String(n));
        }
        next() {
            this._api?.go(this.value + 1, true);
        }
        back() {
            this._api?.go(this.value - 1, true);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Trail');
            const stops = fieldKit18$1.parseStops(this.getAttribute('stops'));
            const n = stops.length;
            let i = fieldKit18$1.fclamp(Math.round(this.num('value', 0)), 0, n - 1);
            const root = fieldKit18$1.el('div', 'usa-field usa-trail-map');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', label);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const map = fieldKit18$1.el('div', 'usa-trail-map-map');
            const d = 'M' + fieldKit18$1.TRAIL.map((p) => p.join(' ')).join(' L');
            const art = fieldKit18$1.svgOf(`<path class="ground" d="M0 140 L0 96 C40 84 70 60 110 70 S190 104 230 60 S290 20 320 18 L320 140 Z"/>` +
                `<path class="trail" d="${d}"/><path class="walked" d="${d}" pathLength="1"/><circle class="walker" r="6"/>`, 'usa-trail-map-art', '0 0 320 140');
            const walked = art.querySelector('.walked');
            const walker = art.querySelector('.walker');
            const list = fieldKit18$1.el('ol', 'usa-trail-map-stops');
            const buttons = stops.map((name, k) => {
                const li = fieldKit18$1.el('li');
                const [x, y] = fieldKit18$1.trailPoint(fieldKit18$1.stopAt(k, n));
                li.style.setProperty('--x', `${(x / 320) * 100}%`);
                li.style.setProperty('--y', `${(y / 140) * 100}%`);
                const b = fieldKit18$1.el('button', 'usa-trail-map-stop');
                b.type = 'button';
                b.disabled = disabled;
                b.append(fieldKit18$1.el('span', 'usa-trail-map-dot'), fieldKit18$1.el('span', 'usa-trail-map-name', name));
                b.setAttribute('aria-label', `${k + 1} of ${n}: ${name}`);
                li.append(b);
                list.append(li);
                return b;
            });
            map.append(art, list);
            const row = fieldKit18$1.el('div', 'usa-field-row');
            const back = fieldKit18$1.el('button', 'usa-field-btn usa-trail-map-back', 'Back');
            const fwd = fieldKit18$1.el('button', 'usa-field-btn usa-trail-map-next', 'Next');
            for (const b of [back, fwd])
                b.type = 'button';
            const read = fieldKit18$1.el('span', 'usa-field-read');
            row.append(back, read, fwd);
            const status = fieldKit18$1.liveNote();
            root.append(map, row, status);
            this.append(root);
            const walk = fieldKit18$1.fieldFollow(this, (f) => {
                const [x, y] = fieldKit18$1.trailPoint(f);
                walker.setAttribute('cx', String(x));
                walker.setAttribute('cy', String(y));
                walked.style.strokeDasharray = `${Math.round(fieldKit18$1.fclamp(f, 0, 1) * 1000) / 1000} 1`;
            }, fieldKit18$1.stopAt(i, n));
            const draw = () => {
                buttons.forEach((b, k) => {
                    if (k === i)
                        b.setAttribute('aria-current', 'step');
                    else
                        b.removeAttribute('aria-current');
                    b.toggleAttribute('data-passed', k < i);
                    b.tabIndex = k === i ? 0 : -1;
                });
                back.disabled = disabled || i <= 0;
                fwd.disabled = disabled || i >= n - 1;
                read.textContent = `${i + 1} / ${n} · ${stops[i]}`;
            };
            const go = (k, emit) => {
                const next = fieldKit18$1.fclamp(Math.round(k), 0, n - 1);
                if (next === i || disabled)
                    return;
                i = next;
                walk.to(fieldKit18$1.stopAt(i, n));
                draw();
                microKit16.tick(this, 6);
                if (!emit)
                    return;
                status.textContent = i === n - 1 ? `Arrived: ${stops[i]}` : `${stops[i]}, stop ${i + 1} of ${n}`;
                this.emit('change', { index: i, stop: stops[i] });
                if (i === n - 1)
                    this.emit('arrive', { stop: stops[i] });
            };
            this._api = { v: () => i, go };
            draw();
            fieldKit18$1.fieldPress(this, '.usa-field-btn, .usa-trail-map-stop');
            this.listen(back, 'click', () => go(i - 1, true));
            this.listen(fwd, 'click', () => go(i + 1, true));
            buttons.forEach((b, k) => this.listen(b, 'click', () => go(k, true)));
            this.listen(list, 'keydown', (e) => {
                const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                const to = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? i + d : null;
                if (to === null)
                    return;
                e.preventDefault();
                go(to, true);
                buttons[i].focus();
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

exports.defineTrailMap = defineTrailMap;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/trail-map.cjs.map