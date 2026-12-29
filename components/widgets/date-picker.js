import { defineElement } from '../base.js';
import { localeAttr } from './shared.js';
import css from './date-picker.css.js';
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Parse `YYYY-MM-DD` as a local date (or null). */
export function parseISODate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m)
        return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
}
/** The 6×7 day grid of a month (first row starts on `firstDay`). */
export function monthGrid(year, month, firstDay = 1) {
    const first = new Date(year, month, 1);
    const off = (first.getDay() - firstDay + 7) % 7;
    return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - off + i));
}
/** Positions of a damped spring from 0 to 1 at `n` even steps (a small overshoot, then it settles). */
export function dpSpring(n = 16, zeta = 0.68) {
    const w = 9.5;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const out = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push(i === n ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t)));
    }
    return out;
}
export function defineDatePicker(tag = 'usa-date-picker') {
    return defineElement(tag, (Base) => {
        class UsaDatePicker extends Base {
            constructor() {
                super(...arguments);
                this._value = null;
                this._view = new Date();
                this._focus = new Date();
            }
            static get observedAttributes() {
                return ['min', 'max', 'first-day', 'locale'];
            }
            get value() {
                return this._value ? iso(this._value) : '';
            }
            set value(v) {
                const d = parseISODate(v);
                this._value = d;
                if (d)
                    (this._view = new Date(d.getFullYear(), d.getMonth(), 1)), (this._focus = d);
                if (this.isConnected)
                    this.render(0);
            }
            get month() {
                return iso(this._view).slice(0, 7);
            }
            mount() {
                const v = parseISODate(this.getAttribute('value'));
                if (v)
                    (this._value = v), (this._focus = v);
                else
                    this._focus = this._value || new Date();
                this._view = new Date(this._focus.getFullYear(), this._focus.getMonth(), 1);
                this.querySelectorAll(':scope > [data-usa-part]').forEach((n) => n.remove());
                this.insertAdjacentHTML('afterbegin', '<div class="usa-dp-head" data-usa-part><button type="button" class="usa-dp-nav" data-d="-1" aria-label="Previous month">‹</button><span class="usa-dp-title" aria-live="polite"></span><button type="button" class="usa-dp-nav" data-d="1" aria-label="Next month">›</button></div><div class="usa-dp-viewport" data-usa-part><span class="usa-dp-disc" aria-hidden="true" hidden></span><div class="usa-dp-grid" role="grid"></div></div>');
                this.listen(this, 'click', (e) => {
                    const t = e.target;
                    const nav = t.closest?.('.usa-dp-nav');
                    if (nav)
                        return this.showMonth(Number(nav.dataset.d));
                    const day = t.closest?.('[data-date]');
                    if (day && !day.hasAttribute('aria-disabled'))
                        this.pick(parseISODate(day.dataset.date));
                });
                this.listen(this, 'keydown', (e) => this.key(e));
                this.render(0);
                // the disc follows its day when the calendar is resized
                if (typeof ResizeObserver === 'function') {
                    const ro = new ResizeObserver(() => this.placeDisc(null, false));
                    ro.observe(this.querySelector('.usa-dp-viewport'));
                    this.onCleanup(() => ro.disconnect());
                }
            }
            inRange(d) {
                const lo = parseISODate(this.getAttribute('min'));
                const hi = parseISODate(this.getAttribute('max'));
                return (!lo || d >= lo) && (!hi || d <= hi);
            }
            render(dir, focus = false, discFrom = null) {
                const grid = this.querySelector('.usa-dp-grid');
                if (!grid)
                    return;
                const loc = localeAttr(this.str('locale', ''));
                const fd = this.num('first-day', 1);
                const title = this.querySelector('.usa-dp-title');
                title.textContent = this._view.toLocaleDateString(loc, { month: 'long', year: 'numeric' });
                const days = monthGrid(this._view.getFullYear(), this._view.getMonth(), fd);
                const names = days.slice(0, 7).map((d) => d.toLocaleDateString(loc, { weekday: 'narrow' }));
                const today = iso(new Date());
                const sel = this.value;
                const foc = iso(this._focus);
                let html = `<div role="row" class="usa-dp-row usa-dp-dow">${names.map((n) => `<span role="columnheader">${n}</span>`).join('')}</div>`;
                for (let r = 0; r < 6; r++) {
                    html += '<div role="row" class="usa-dp-row">';
                    for (const d of days.slice(r * 7, r * 7 + 7)) {
                        const k = iso(d);
                        const out = d.getMonth() !== this._view.getMonth();
                        const dis = !this.inRange(d);
                        html += `<span role="gridcell" class="usa-dp-day" data-date="${k}"${out ? ' data-out' : ''}${k === today ? ' data-today' : ''} aria-selected="${k === sel}"${dis ? ' aria-disabled="true"' : ''} tabindex="${k === foc ? 0 : -1}" aria-label="${d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })}">${d.getDate()}</span>`;
                    }
                    html += '</div>';
                }
                // the old month slides away while the new one comes in (a copy without roles, ids or focus)
                let ghost = null;
                if (dir && !this.reduced && grid.firstElementChild) {
                    ghost = grid.cloneNode(true);
                    ghost.className = 'usa-dp-grid usa-dp-ghost';
                    ghost.removeAttribute('role');
                    ghost.setAttribute('aria-hidden', 'true');
                    ghost.querySelector('[aria-selected="true"]')?.setAttribute('data-sel', '');
                    ghost.querySelectorAll('[role],[data-date],[tabindex],[aria-selected],[aria-label]').forEach((c) => ['role', 'data-date', 'tabindex', 'aria-selected', 'aria-label'].forEach((a) => c.removeAttribute(a)));
                    grid.after(ghost);
                }
                grid.innerHTML = html;
                if (focus)
                    grid.querySelector(`[data-date="${foc}"]`)?.focus();
                if (dir && !this.reduced) {
                    const k = dpSpring();
                    this.motion(grid, k.map((v, i) => ({ transform: `translateX(${(dir * 34 * (1 - v)).toFixed(2)}%)`, opacity: Math.min(1, (i / (k.length - 1)) * 2) })), { duration: 440, easing: 'linear' });
                    if (ghost) {
                        const g = ghost;
                        const a = this.motion(g, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 30}%)`, opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' });
                        const rm = () => g.remove();
                        if (a)
                            a.finished.then(rm, rm);
                        else
                            rm();
                    }
                    this.motion(title, [{ transform: `translateY(${dir * 6}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.25,.7,.35,1)' });
                }
                this.placeDisc(discFrom, !!dir);
            }
            /** The one disc behind the chosen day. `from` (a cell box) makes it travel there on a spring. */
            placeDisc(from, fade) {
                const disc = this.querySelector('.usa-dp-disc');
                if (!disc)
                    return;
                const cell = this.querySelector('.usa-dp-grid:not(.usa-dp-ghost) [aria-selected="true"]');
                if (!cell) {
                    disc.hidden = true;
                    return;
                }
                // the day's box inside the viewport (its offset parent is the grid, which is positioned)
                const grid = cell.offsetParent;
                const x = (grid?.offsetLeft ?? 0) + cell.offsetLeft, y = (grid?.offsetTop ?? 0) + cell.offsetTop;
                disc.hidden = false;
                disc.style.width = `${cell.offsetWidth}px`;
                disc.style.height = `${cell.offsetHeight}px`;
                disc.style.transform = `translate(${x}px,${y}px)`;
                if (this.reduced)
                    return;
                if (from && (from.x !== x || from.y !== y)) {
                    const dx = x - from.x, dy = y - from.y, len = Math.hypot(dx, dy) || 1;
                    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
                    const k = dpSpring(18, 0.66);
                    this.motion(disc, k.map((v, i) => {
                        // stretch along the way it travels, most in the middle of the move
                        const st = 1 + Math.min(0.22, len / 400) * Math.sin(Math.PI * Math.min(1, (i / (k.length - 1)) * 1.6));
                        return { transform: `translate(${(from.x + dx * v).toFixed(2)}px,${(from.y + dy * v).toFixed(2)}px) rotate(${ang.toFixed(1)}deg) scale(${st.toFixed(3)},${(1 / st).toFixed(3)}) rotate(${(-ang).toFixed(1)}deg)` };
                    }), { duration: 460, easing: 'linear' });
                }
                else if (fade)
                    this.motion(disc, [{ opacity: 0, transform: `translate(${x}px,${y}px) scale(.6)` }, { opacity: 1, transform: `translate(${x}px,${y}px) scale(1.06)`, offset: 0.6 }, { opacity: 1, transform: `translate(${x}px,${y}px)` }], { duration: 360, delay: fade ? 120 : 0, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'backwards' });
            }
            showMonth(delta) {
                this._view = new Date(this._view.getFullYear(), this._view.getMonth() + delta, 1);
                this._focus = new Date(this._view);
                this.render(Math.sign(delta));
            }
            pick(d) {
                if (!this.inRange(d))
                    return;
                const disc = this.querySelector('.usa-dp-disc');
                const m = disc && !disc.hidden ? /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(disc.style.transform) : null;
                const from = m ? { x: +m[1], y: +m[2] } : null;
                this._value = d;
                this._focus = d;
                const dir = d.getMonth() !== this._view.getMonth() || d.getFullYear() !== this._view.getFullYear() ? (d > this._view ? 1 : -1) : 0;
                if (dir)
                    this._view = new Date(d.getFullYear(), d.getMonth(), 1);
                this.setAttribute('value', iso(d));
                // same month: the disc travels from the old day; another month: it comes in with the new grid
                this.render(dir, true, dir ? null : from);
                this.emit('change', { value: iso(d), date: d });
            }
            key(e) {
                if (!e.target.closest?.('[data-date]'))
                    return;
                const f = new Date(this._focus);
                const step = {
                    ArrowLeft: () => f.setDate(f.getDate() - 1),
                    ArrowRight: () => f.setDate(f.getDate() + 1),
                    ArrowUp: () => f.setDate(f.getDate() - 7),
                    ArrowDown: () => f.setDate(f.getDate() + 7),
                    PageUp: () => f.setMonth(f.getMonth() - 1),
                    PageDown: () => f.setMonth(f.getMonth() + 1),
                    Home: () => f.setDate(f.getDate() - ((f.getDay() - this.num('first-day', 1) + 7) % 7)),
                    End: () => f.setDate(f.getDate() + 6 - ((f.getDay() - this.num('first-day', 1) + 7) % 7)),
                };
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    return this.pick(this._focus);
                }
                if (!step[e.key])
                    return;
                e.preventDefault();
                step[e.key]();
                const dir = f.getMonth() !== this._view.getMonth() ? (f > this._view ? 1 : -1) : 0;
                this._focus = f;
                if (dir)
                    this._view = new Date(f.getFullYear(), f.getMonth(), 1);
                this.render(dir, true);
            }
        }
        return UsaDatePicker;
    }, { id: 'date-picker', text: css });
}
