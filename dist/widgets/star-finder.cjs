'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function defineStarFinder(tag = 'usa-star-finder') {
    const ctor = base.defineElement(tag, (Base) => class StarFinder extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'month', 'day', 'lat', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? (((Math.round(this.num('value', 1320) / 15) * 15) % 1440) + 1440) % 1440;
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        get month() {
            return this._api?.m() ?? fieldKit18$1.fclamp(Math.round(this.num('month', new Date().getMonth() + 1)), 1, 12);
        }
        set month(n) {
            if (this._api)
                this._api.month(n);
            else
                this.setAttribute('month', String(n));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Star finder');
            const lat = fieldKit18$1.fclamp(this.num('lat', 50), -89, 89);
            const day = fieldKit18$1.fclamp(Math.round(this.num('day', 15)), 1, 28);
            let v = (((Math.round(this.num('value', 1320) / 15) * 15) % 1440) + 1440) % 1440;
            let month = fieldKit18$1.fclamp(Math.round(this.num('month', new Date().getMonth() + 1)), 1, 12);
            const root = fieldKit18$1.el('div', 'usa-field usa-star-finder');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const wheel = fieldKit18$1.el('div', 'usa-star-finder-wheel');
            wheel.tabIndex = disabled ? -1 : 0;
            if (disabled)
                wheel.setAttribute('aria-disabled', 'true');
            // the star disc: north celestial pole in the middle, declination -40° at the rim, right ascension round it
            const R = 64;
            let hours = '';
            for (let h = 0; h < 24; h++)
                hours += `<line x1="70" y1="${70 - R}" x2="70" y2="${70 - R + (h % 6 ? 3 : 6)}" transform="rotate(${h * 15} 70 70)"/>`;
            const stars = fieldKit18$1.SKY.map((c, i) => {
                const r = ((90 - c.dec) / 130) * R;
                const a = (c.ra * 15 * Math.PI) / 180;
                return `<circle class="star" data-i="${i}" cx="${(70 + r * Math.sin(a)).toFixed(1)}" cy="${(70 - r * Math.cos(a)).toFixed(1)}" r="${i % 3 ? 2.2 : 2.8}"/>`;
            }).join('');
            const disc = fieldKit18$1.svgOf(`<circle class="sky" cx="70" cy="70" r="${R}"/><g class="rim">${hours}</g><g class="stars">${stars}</g><circle class="pole" cx="70" cy="70" r="1.6"/>`, 'usa-star-finder-disc', '0 0 140 140');
            const starsG = disc.querySelector('.stars');
            const horizon = fieldKit18$1.el('span', 'usa-star-finder-horizon');
            horizon.setAttribute('aria-hidden', 'true');
            wheel.append(disc, horizon);
            const monthRow = fieldKit18$1.el('div', 'usa-field-row');
            const prev = fieldKit18$1.el('button', 'usa-field-btn usa-star-finder-prev', '‹');
            const next = fieldKit18$1.el('button', 'usa-field-btn usa-star-finder-next', '›');
            const monthName = fieldKit18$1.el('span', 'usa-star-finder-month');
            for (const b of [prev, next]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            prev.setAttribute('aria-label', 'Previous month');
            next.setAttribute('aria-label', 'Next month');
            monthRow.append(prev, monthName, next);
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const up = fieldKit18$1.el('span', 'usa-star-finder-up');
            const status = fieldKit18$1.liveNote();
            root.append(wheel, monthRow, read, up, status);
            this.append(root);
            const lst = () => fieldKit18$1.siderealHours(fieldKit18$1.dayOfYear(month, day), v / 60);
            // the disc turns so that the hour of right ascension on the meridian (= local sidereal time) points up
            const spin = fieldKit18$1.fieldFollow(this, (x) => disc.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), -lst() * 15, 360);
            const draw = () => {
                const list = fieldKit18$1.upNow(lst(), lat);
                const names = new Set(list.map((c) => c.name));
                starsG.querySelectorAll('.star').forEach((s) => s.classList.toggle('up', names.has(fieldKit18$1.SKY[Number(s.dataset.i)].name)));
                const words = list.length ? list.map((c) => c.name).join(', ') : 'none of the twelve';
                fieldKit18$1.ariaSlider(wheel, label, v, 0, 1425, `${fieldKit18$1.clockText(v)} on ${MONTHS[month - 1]} ${day}: ${words}`);
                monthName.textContent = `${MONTHS[month - 1]} ${day}`;
                read.textContent = `${fieldKit18$1.clockText(v)} · sidereal ${fieldKit18$1.clockText(lst() * 60)}`;
                up.textContent = list.length ? `Up now: ${words}` : 'None of the twelve is up';
                return list;
            };
            const say = (why) => {
                spin.to(-lst() * 15);
                const list = draw();
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input')
                    this.emit('input', { value: v, time: fieldKit18$1.clockText(v), month, up: list.map((c) => c.name) });
                else if (why === 'change')
                    this.emit('change', { value: v, time: fieldKit18$1.clockText(v), month, up: list.map((c) => c.name) });
                if (why === 'change')
                    status.textContent = up.textContent ?? '';
            };
            const set = (n, why = null) => {
                const nv = ((Math.round(n / 15) * 15) % 1440 + 1440) % 1440;
                if (nv === v && why !== 'change')
                    return;
                if (nv % 60 === 0 && nv !== v)
                    microKit16.tick(this, 4);
                v = nv;
                say(why);
            };
            const setMonth = (m, why = null) => {
                if (disabled && why)
                    return;
                month = ((Math.round(m) - 1) % 12 + 12) % 12 + 1;
                microKit16.tick(this, 6);
                say(why);
            };
            this._api = { v: () => v, m: () => month, set: (n) => set(n), month: (m) => setMonth(m) };
            draw();
            fieldKit18$1.fieldPress(this, '.usa-field-btn');
            fieldKit18$1.fieldPress(this, '.usa-star-finder-wheel', { sink: 0.985, keys: [] });
            fieldKit18$1.fieldGlow(this, starsG, () => !disabled);
            this.listen(prev, 'click', () => setMonth(month - 1, 'change'));
            this.listen(next, 'click', () => setMonth(month + 1, 'change'));
            // turning the disc by hand: the angle moved, as hours of the clock (the disc turns once a sidereal day)
            let grab = 0, from = 0;
            fieldKit18$1.fieldDrag(this, wheel, (x, y, phase, r) => {
                const a = fieldKit18$1.angleAt(r.width / 2, r.height / 2, x, y);
                if (phase === 'start') {
                    grab = a;
                    from = v;
                    return;
                }
                if (phase === 'end')
                    return set(v, 'change');
                let d = a - grab;
                if (d > 180)
                    d -= 360;
                if (d < -180)
                    d += 360;
                // the disc follows the hand: a degree of turn is four minutes (clockwise turns the clock back)
                set(from - d * 4, 'input');
                if (Math.abs(d) > 90) {
                    grab = a;
                    from = v;
                }
            }, () => !disabled);
            this.listen(wheel, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 15 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -15 : e.key === 'PageUp' ? 60 : e.key === 'PageDown' ? -60 : 0;
                if (!d)
                    return;
                e.preventDefault();
                set(v + d, 'change');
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

exports.defineStarFinder = defineStarFinder;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/star-finder.cjs.map