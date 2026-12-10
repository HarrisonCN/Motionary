'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

const ROW = 36;
const TURN = 20;
/** Column order for the locale's dates (month · day · year, day · month · year, …). */
function dateOrder(locale) {
    try {
        const parts = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).formatToParts(new Date(2026, 0, 23));
        const o = parts.map((p) => p.type).filter((t) => t === 'month' || t === 'day' || t === 'year');
        if (o.length === 3)
            return o;
    }
    catch {
        /* no Intl */
    }
    return ['month', 'day', 'year'];
}
function uses12h(locale) {
    try {
        const hc = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle;
        return hc === 'h12' || hc === 'h11';
    }
    catch {
        return false;
    }
}
function defineGlassDateReel(tag = 'usa-glass-date-reel') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = base.defineElement(tag, (Base) => class GlassDateReel extends Base {
        constructor() {
            super(...arguments);
            this._v = null;
            this._set = null;
        }
        static get observedAttributes() {
            return ['label', 'mode', 'min', 'max', 'minute-step', 'hour-cycle', 'locale', 'quick', 'name', 'intro'];
        }
        get value() {
            return this._v ?? this.str('value', '');
        }
        set value(v) {
            const p = glass33.parseReel(String(v));
            if (p && this._set)
                this._set(p);
            else
                this._v = String(v);
        }
        mount() {
            const id = moments.uniqueId('usa-lg-reel');
            const mode = glass33.oneOf(this.getAttribute('mode'), ['datetime', 'date', 'time'], 'datetime');
            const locale = this.getAttribute('locale') || undefined;
            const step = glass33.numIn(this.getAttribute('minute-step'), 1, 30, 5);
            const hc = this.getAttribute('hour-cycle');
            const twelve = hc === '12' ? true : hc === '24' ? false : uses12h(locale);
            const min = glass33.parseReel(this.getAttribute('min'));
            const max = glass33.parseReel(this.getAttribute('max'));
            const now = new Date();
            let parts = glass33.parseReel(this.value) || { year: now.getFullYear(), month: now.getMonth(), day: now.getDate(), hour: now.getHours(), minute: now.getMinutes() };
            parts.minute = glass33.snapMinute(parts.minute, step);
            parts = glass33.clampReel(parts, min, max);
            const y0 = min ? min.year : Math.min(1926, parts.year);
            const y1 = max ? max.year : Math.max(2046, parts.year);
            const root = moments.make('div', 'usa-lg usa-lg-glass usa-lg-reel');
            const label = this.str('label', 'Send at');
            const head = moments.make('div', 'usa-lg-reel-head');
            const title = moments.make('span', 'usa-lg-reel-label', label);
            title.id = `${id}-l`;
            const read = moments.make('output', 'usa-lg-reel-read');
            head.append(title, read);
            const drums = moments.make('div', 'usa-lg-reel-drums');
            drums.setAttribute('role', 'group');
            drums.setAttribute('aria-labelledby', title.id);
            const lens = moments.make('div', 'usa-lg-glass usa-lg-reel-lens');
            lens.setAttribute('aria-hidden', 'true');
            drums.append(lens);
            root.append(head, drums);
            let input = null;
            if (this.getAttribute('name')) {
                input = moments.make('input');
                input.type = 'hidden';
                input.name = this.getAttribute('name');
                root.append(input);
            }
            const monthFmt = (() => {
                try {
                    return new Intl.DateTimeFormat(locale, { month: 'short' });
                }
                catch {
                    return null;
                }
            })();
            const monthName = (m) => (monthFmt ? monthFmt.format(new Date(2026, m, 1)) : String(m + 1));
            const names = { month: 'Month', day: 'Day', year: 'Year', hour: 'Hour', minute: 'Minute', ampm: 'AM or PM' };
            const range = (a, b, s = 1) => {
                const out = [];
                for (let v = a; v <= b; v += s)
                    out.push(v);
                return out;
            };
            const pad = (n) => String(n).padStart(2, '0');
            const cols = [];
            if (mode !== 'time')
                cols.push(...dateOrder(locale));
            if (mode !== 'date')
                cols.push('hour', 'minute', ...(twelve ? ['ampm'] : []));
            const glasses = [glass33.glassify(root, { strength: 18 })];
            const wheels = [];
            let settleT = 0;
            const listFor = (c) => {
                if (c === 'month')
                    return [range(0, 11), range(0, 11).map(monthName)];
                if (c === 'day') {
                    const v = range(1, glass33.daysInMonth(parts.year, parts.month));
                    return [v, v.map(String)];
                }
                if (c === 'year') {
                    const v = range(y0, y1);
                    return [v, v.map(String)];
                }
                if (c === 'hour') {
                    const v = twelve ? range(1, 12) : range(0, 23);
                    return [v, v.map((h) => (twelve ? String(h) : pad(h)))];
                }
                if (c === 'minute') {
                    const v = range(0, 59, step);
                    return [v, v.map(pad)];
                }
                return [[0, 1], ['AM', 'PM']];
            };
            const valueOf = (c) => {
                if (c === 'month')
                    return parts.month;
                if (c === 'day')
                    return parts.day;
                if (c === 'year')
                    return parts.year;
                if (c === 'hour')
                    return twelve ? ((parts.hour + 11) % 12) + 1 : parts.hour;
                if (c === 'minute')
                    return parts.minute;
                return parts.hour >= 12 ? 1 : 0;
            };
            const commit = (final) => {
                const v = glass33.formatReel(parts, mode);
                this._v = v;
                if (input)
                    input.value = v;
                const d = new Date(parts.year, parts.month, parts.day, parts.hour, parts.minute);
                try {
                    read.textContent = new Intl.DateTimeFormat(locale, mode === 'date' ? { dateStyle: 'medium' } : mode === 'time' ? { timeStyle: 'short' } : { dateStyle: 'medium', timeStyle: 'short' }).format(d);
                }
                catch {
                    read.textContent = v;
                }
                this.emit('input', { value: v });
                clearTimeout(settleT);
                if (final)
                    settleT = window.setTimeout(() => this.emit('change', { value: v, date: d }), 120);
            };
            const apply = (c, v) => {
                if (c === 'month')
                    parts.month = v;
                else if (c === 'day')
                    parts.day = v;
                else if (c === 'year')
                    parts.year = v;
                else if (c === 'hour')
                    parts.hour = twelve ? (v % 12) + (parts.hour >= 12 ? 12 : 0) : v;
                else if (c === 'minute')
                    parts.minute = v;
                else
                    parts.hour = (parts.hour % 12) + (v ? 12 : 0);
                if (c === 'month' || c === 'year') {
                    const dim = glass33.daysInMonth(parts.year, parts.month);
                    if (parts.day > dim)
                        parts.day = dim;
                    const dw = wheels.find((w) => w.col === 'day');
                    if (dw) {
                        const [vals, labs] = listFor('day');
                        dw.setList(vals, labs);
                        dw.go(vals.indexOf(parts.day), 'spring');
                    }
                }
                const before = glass33.formatReel(parts, 'datetime');
                parts = glass33.clampReel(parts, min, max);
                if (glass33.formatReel(parts, 'datetime') !== before)
                    sync('spring');
            };
            const makeWheel = (c) => {
                const el = moments.make('div', 'usa-lg-reel-drum');
                el.dataset.col = c;
                el.setAttribute('role', 'spinbutton');
                el.setAttribute('aria-label', names[c]);
                el.tabIndex = 0;
                const rail = moments.make('div', 'usa-lg-reel-rail');
                el.append(rail);
                drums.append(el);
                let rows = [];
                const w = {
                    col: c,
                    el,
                    values: [],
                    labels: [],
                    index: 0,
                    setList(values, labels) {
                        w.values = values;
                        w.labels = labels;
                        rail.textContent = '';
                        rows = labels.map((t) => rail.appendChild(moments.make('span', 'usa-lg-reel-row', t)));
                        el.setAttribute('aria-valuemin', String(values[0]));
                        el.setAttribute('aria-valuemax', String(values[values.length - 1]));
                        el.style.setProperty('--chars', String(Math.max(...labels.map((l) => l.length))));
                        paint(sp.get('p'));
                    },
                    go(i, how) {
                        const k = glass33.clamp(Math.round(i), 0, w.values.length - 1);
                        w.index = k;
                        el.setAttribute('aria-valuenow', String(w.values[k]));
                        el.setAttribute('aria-valuetext', w.labels[k]);
                        if (how === 'jump')
                            sp.jump({ p: k });
                        else if (how === 'intro') {
                            sp.jump({ p: k + (c === 'year' ? -8 : 6) });
                            sp.set({ p: k }, { spring: { duration: 900, bounce: 0.15 } });
                        }
                        else
                            sp.set({ p: k }, { spring: 'snappy' });
                    },
                    stop() {
                        sp.stop();
                    },
                };
                const paint = (p) => {
                    const n = rows.length;
                    for (let k = 0; k < n; k++) {
                        const d = k - p;
                        const r = rows[k];
                        if (Math.abs(d) > 3.4) {
                            if (!r.hidden)
                                r.hidden = true;
                            continue;
                        }
                        r.hidden = false;
                        r.style.transform = `translateY(${(d * ROW).toFixed(2)}px) rotateX(${(-d * TURN).toFixed(2)}deg)`;
                        r.style.opacity = (1 - Math.min(1, Math.abs(d) * 0.28)).toFixed(3);
                        r.toggleAttribute('data-on', Math.abs(d) < 0.5);
                    }
                };
                const sp = microKit16.hostSprings(el, { p: 0 }, (v) => paint(v.p), {
                    onRest: () => {
                        const k = glass33.clamp(Math.round(sp.get('p')), 0, w.values.length - 1);
                        if (Math.abs(sp.get('p') - k) > 0.01)
                            sp.set({ p: k }, { spring: 'settle' });
                    },
                });
                const choose = (k, how = 'spring', final = true) => {
                    const kk = glass33.clamp(Math.round(k), 0, w.values.length - 1);
                    const changed = kk !== w.index;
                    w.go(kk, how);
                    if (changed) {
                        microKit16.tick(this, 3);
                        apply(c, w.values[kk]);
                    }
                    commit(final);
                };
                // drag and flick
                let drag = null;
                this.listen(el, 'pointerdown', (e) => {
                    if (e.pointerType === 'mouse' && e.button !== 0)
                        return;
                    drag = { id: e.pointerId, y0: e.clientY, p0: sp.get('p'), t: performance.now(), y: e.clientY, v: 0 };
                    try {
                        el.setPointerCapture(e.pointerId);
                    }
                    catch {
                        /* synthetic */
                    }
                    el.focus({ preventScroll: true });
                    e.preventDefault();
                });
                this.listen(el, 'pointermove', (e) => {
                    if (!drag || e.pointerId !== drag.id)
                        return;
                    const now = performance.now();
                    const dt = Math.max(1, now - drag.t);
                    drag.v = 0.8 * ((drag.y - e.clientY) / ROW / dt) * 1000 + 0.2 * drag.v;
                    drag.t = now;
                    drag.y = e.clientY;
                    let p = drag.p0 + (drag.y0 - e.clientY) / ROW;
                    const last = w.values.length - 1;
                    if (p < 0)
                        p = -glass33.rubber(-p * ROW, ROW * 3) / ROW;
                    else if (p > last)
                        p = last + glass33.rubber((p - last) * ROW, ROW * 3) / ROW;
                    sp.jump({ p });
                    const k = glass33.clamp(Math.round(p), 0, last);
                    if (k !== w.index) {
                        w.index = k;
                        el.setAttribute('aria-valuenow', String(w.values[k]));
                        el.setAttribute('aria-valuetext', w.labels[k]);
                        microKit16.tick(this, 2);
                        apply(c, w.values[k]);
                        commit(false);
                    }
                });
                const up = (e) => {
                    if (!drag || e.pointerId !== drag.id)
                        return;
                    const v = performance.now() - drag.t > 80 ? 0 : drag.v;
                    drag = null;
                    const land = glass33.flickLanding(sp.get('p'), v, 1);
                    choose(land);
                };
                this.listen(el, 'pointerup', up);
                this.listen(el, 'pointercancel', up);
                let wheelAcc = 0;
                let wheelT = 0;
                this.listen(el, 'wheel', (e) => {
                    e.preventDefault();
                    wheelAcc += e.deltaMode === 1 ? e.deltaY * ROW : e.deltaY;
                    clearTimeout(wheelT);
                    const steps = Math.trunc(wheelAcc / ROW);
                    if (steps) {
                        wheelAcc -= steps * ROW;
                        choose(w.index + steps, 'spring', false);
                    }
                    wheelT = window.setTimeout(() => commit(true), 160);
                });
                let typed = '';
                let typedT = 0;
                this.listen(el, 'keydown', (e) => {
                    const k = e.key;
                    const n = w.values.length - 1;
                    const to = k === 'ArrowUp' ? w.index - 1 : k === 'ArrowDown' ? w.index + 1 : k === 'PageUp' ? w.index - 5 : k === 'PageDown' ? w.index + 5 : k === 'Home' ? 0 : k === 'End' ? n : null;
                    if (to !== null) {
                        e.preventDefault();
                        choose(to);
                        return;
                    }
                    if (k.length === 1 && /[0-9a-z]/i.test(k) && !e.metaKey && !e.ctrlKey) {
                        const now = Date.now();
                        typed = now - typedT > 900 ? k : typed + k;
                        typedT = now;
                        const t = typed.toLowerCase();
                        let j = w.labels.findIndex((l) => l.toLowerCase().startsWith(t));
                        if (j < 0 && /^\d+$/.test(t))
                            j = w.values.findIndex((v) => String(v) === String(+t));
                        if (j < 0 && c === 'minute' && /^\d+$/.test(t))
                            j = w.values.indexOf(glass33.snapMinute(+t, step));
                        if (j >= 0) {
                            e.preventDefault();
                            choose(j);
                        }
                    }
                });
                this.onCleanup(() => {
                    clearTimeout(wheelT);
                    sp.stop();
                });
                return w;
            };
            for (const c of cols) {
                const w = makeWheel(c);
                const [vals, labs] = listFor(c);
                w.setList(vals, labs);
                wheels.push(w);
            }
            const sync = (how) => {
                for (const w of wheels) {
                    if (w.col === 'day') {
                        const [vals, labs] = listFor('day');
                        if (vals.length !== w.values.length)
                            w.setList(vals, labs);
                    }
                    w.go(w.values.indexOf(valueOf(w.col)), how);
                }
            };
            this._set = (p) => {
                parts = glass33.clampReel({ ...p, minute: glass33.snapMinute(p.minute, step) }, min, max);
                sync('spring');
                commit(true);
            };
            // quick picks
            const quick = this.getAttribute('quick');
            if (quick !== 'none' && mode !== 'date') {
                const row = moments.make('div', 'usa-lg-reel-quick');
                const timeFmt = (h, m) => {
                    try {
                        return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hourCycle: twelve ? 'h12' : 'h23' }).format(new Date(2026, 0, 1, h, m));
                    }
                    catch {
                        return `${h}:${pad(m)}`;
                    }
                };
                const picks = [
                    { key: 'hour', label: 'In an hour', at: () => new Date(Date.now() + 3600e3) },
                    {
                        key: 'tomorrow',
                        label: `Tomorrow, ${timeFmt(9, 0)}`,
                        at: () => {
                            const d = new Date();
                            d.setDate(d.getDate() + 1);
                            d.setHours(9, 0, 0, 0);
                            return d;
                        },
                    },
                    {
                        key: 'monday',
                        label: `Monday, ${timeFmt(9, 0)}`,
                        at: () => {
                            const d = new Date();
                            d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7));
                            d.setHours(9, 0, 0, 0);
                            return d;
                        },
                    },
                ];
                const want = (quick || 'hour|tomorrow|monday').split('|').map((s) => s.trim());
                for (const p of picks.filter((x) => want.includes(x.key))) {
                    const b = moments.make('button', 'usa-lg-glass usa-lg-reel-pick', p.label);
                    b.type = 'button';
                    this.listen(b, 'click', () => {
                        const d = p.at();
                        microKit16.tick(this, 6);
                        this._set?.({ year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), hour: d.getHours(), minute: Math.ceil(d.getMinutes() / step) * step >= 60 ? 60 - step : Math.ceil(d.getMinutes() / step) * step });
                    });
                    row.append(b);
                    glasses.push(glass33.glassify(b, { strength: 10 }));
                }
                root.append(row);
            }
            this.append(root);
            glasses.push(glass33.glassify(lens, { strength: 12, dispersion: 0.12 }));
            const intro = this.getAttribute('intro') !== 'false' && !this.reduced;
            sync('jump');
            commit(false);
            if (intro) {
                let done = false;
                this.inView((visible) => {
                    if (!visible || done)
                        return;
                    done = true;
                    wheels.forEach((w, i) => window.setTimeout(() => w.go(w.index, 'intro'), i * 70));
                });
            }
            this.onCleanup(() => {
                clearTimeout(settleT);
                wheels.forEach((w) => w.stop());
                glasses.forEach((g) => g.dispose());
                root.remove();
                this._set = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassDateReel = defineGlassDateReel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-date-reel.cjs.map