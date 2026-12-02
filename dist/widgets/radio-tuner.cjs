'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function defineRadioTuner(tag = 'usa-radio-tuner') {
    const ctor = base.defineElement(tag, (Base) => class RadioTuner extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['stations', 'min', 'max', 'step', 'value', 'unit', 'label', 'disabled', 'feel', 'haptics'];
        }
        get value() {
            return this._api?.value() ?? this.num('value', this.num('min', 87.5));
        }
        set value(v) {
            this._api?.set(Number(v));
        }
        get station() {
            return this._api?.station() ?? null;
        }
        seek(dir = 1) {
            this._api?.seek(dir);
        }
        mount() {
            const min = this.num('min', 87.5);
            const max = Math.max(min + 0.1, this.num('max', 108));
            const step = Math.max(0.001, this.num('step', 0.1));
            const unit = this.str('unit', 'MHz');
            const disabled = this.flag('disabled');
            const stations = gadgetKit26.parseStations(this.getAttribute('stations')).filter((s) => s.freq >= min && s.freq <= max);
            const places = (String(step).split('.')[1] || '').length;
            const fix = (v) => Math.round(Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)) * 1e6) / 1e6;
            const fmt = (v) => v.toFixed(places);
            const at = (v) => ((v - min) / (max - min)) * 100;
            const root = moments.make('div', 'usa-gadget usa-radio');
            const dial = moments.make('div', 'usa-radio-dial');
            dial.setAttribute('role', 'slider');
            dial.tabIndex = disabled ? -1 : 0;
            dial.setAttribute('aria-label', this.str('label', 'Tuning'));
            dial.setAttribute('aria-valuemin', String(min));
            dial.setAttribute('aria-valuemax', String(max));
            if (disabled) {
                dial.setAttribute('aria-disabled', 'true');
                root.toggleAttribute('data-disabled', true);
            }
            // a tick every whole unit, a longer one with its number every second unit
            for (let f = Math.ceil(min); f <= max; f++) {
                const t = moments.make('span', 'usa-radio-tick');
                t.style.left = `${at(f)}%`;
                if (f % 2 === 0) {
                    t.toggleAttribute('data-major', true);
                    t.append(moments.make('span', '', String(f)));
                }
                t.setAttribute('aria-hidden', 'true');
                dial.append(t);
            }
            stations.forEach((s) => {
                const m = moments.make('span', 'usa-radio-mark');
                m.style.left = `${at(s.freq)}%`;
                m.setAttribute('aria-hidden', 'true');
                dial.append(m);
            });
            const hiss = moments.make('span', 'usa-radio-static');
            const needle = moments.make('span', 'usa-radio-needle');
            [hiss, needle].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            dial.append(hiss, needle);
            const read = moments.make('div', 'usa-radio-read');
            const freq = moments.make('span', 'usa-radio-freq');
            const name = moments.make('span', 'usa-radio-name');
            const bars = moments.make('span', 'usa-radio-bars');
            bars.setAttribute('aria-hidden', 'true');
            const barEls = Array.from({ length: 5 }, () => bars.appendChild(moments.make('i')));
            read.append(freq, name, bars);
            root.append(dial, read);
            this.append(root);
            let value = fix(this.num('value', stations[0]?.freq ?? min));
            let shown = value;
            const lockOf = (v) => {
                const s = gadgetKit26.tunerSignal(v, stations);
                return { ...s, locked: s.strength >= 0.9 ? stations[s.station] : undefined };
            };
            // draws the needle at `v` (which may sit between steps while it moves)
            const show = (v) => {
                shown = v;
                const s = lockOf(v);
                needle.style.setProperty('--f', `${Math.round(at(v) * 100) / 100}%`);
                dial.style.setProperty('--noise', String(Math.round((1 - s.strength) * 100) / 100));
                const lit = Math.round(s.strength * 5);
                barEls.forEach((b, i) => b.toggleAttribute('data-on', i < lit));
                freq.textContent = `${fmt(fix(v))} ${unit}`;
                name.textContent = s.station >= 0 && s.strength > 0.3 ? stations[s.station].name : '—';
                root.toggleAttribute('data-locked', !!s.locked);
            };
            const aria = () => {
                const s = lockOf(value).locked;
                dial.setAttribute('aria-valuenow', String(value));
                dial.setAttribute('aria-valuetext', `${fmt(value)} ${unit}${s ? `, ${s.name}` : ''}`);
            };
            const move = microKit16.hostSprings(this, { v: value }, (x) => show(x.v));
            show(value);
            aria();
            let tuned = lockOf(value).locked?.name ?? null;
            const commit = (v, animate = true) => {
                const to = fix(v);
                const changed = to !== value;
                value = to;
                if (animate && !this.reduced)
                    move.set({ v: to }, { spring: 'smooth' });
                else {
                    move.jump({ v: to });
                    show(to);
                }
                aria();
                const s = lockOf(to).locked;
                if (changed)
                    this.emit('change', { value: to, station: s?.name ?? null });
                if (s && s.name !== tuned) {
                    microKit16.tick(this, [6, 18, 6]);
                    this.emit('tune', { value: to, station: s.name });
                }
                tuned = s?.name ?? null;
            };
            const seek = (dir) => {
                if (disabled)
                    return;
                const i = gadgetKit26.nextStation(value, stations, dir < 0 ? -1 : 1);
                if (i >= 0)
                    commit(stations[i].freq);
            };
            this._api = {
                set: (v) => Number.isFinite(v) && commit(v, false),
                value: () => value,
                station: () => lockOf(value).locked?.name ?? null,
                seek,
            };
            // a press puts the needle there; a drag carries it; letting go near a station settles on it
            let drag = false;
            const valueAtX = (x) => {
                const r = dial.getBoundingClientRect();
                return min + Math.min(1, Math.max(0, (x - r.left) / (r.width || 1))) * (max - min);
            };
            const follow = (x) => {
                const v = valueAtX(x);
                move.jump({ v });
                show(v);
                this.emit('input', { value: fix(v) });
            };
            this.listen(dial, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                drag = true;
                dial.setPointerCapture?.(e.pointerId);
                dial.focus({ preventScroll: true });
                follow(e.clientX);
            });
            this.listen(dial, 'pointermove', (e) => drag && follow(e.clientX));
            this.listen(dial, 'pointerup', () => {
                if (!drag)
                    return;
                drag = false;
                commit(gadgetKit26.tunerSnap(shown, stations));
            });
            this.listen(dial, 'pointercancel', () => {
                drag = false;
                commit(value, false);
            });
            this.listen(dial, 'keydown', (e) => {
                if (disabled)
                    return;
                const big = e.shiftKey ? Math.max(step, 1) : step;
                const map = {
                    ArrowRight: () => commit(value + big),
                    ArrowUp: () => commit(value + big),
                    ArrowLeft: () => commit(value - big),
                    ArrowDown: () => commit(value - big),
                    PageUp: () => seek(1),
                    PageDown: () => seek(-1),
                    Home: () => commit(min),
                    End: () => commit(max),
                };
                const fn = map[e.key];
                if (!fn)
                    return;
                e.preventDefault();
                fn();
            });
            this.onCleanup(() => {
                move.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineRadioTuner = defineRadioTuner;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/radio-tuner.cjs.map