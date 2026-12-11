'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DnPNg0In.cjs');

const DAY = 86400000;
const RANGE = 3650;
function defineMoonPhase(tag = 'usa-moon-phase') {
    const ctor = base.defineElement(tag, (Base) => class MoonPhase extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['date', 'locale', 'breath', 'label', 'disabled'];
        }
        _start() {
            const d = Date.parse(this.str('date', ''));
            return Number.isFinite(d) ? d : Date.now();
        }
        get date() {
            return new Date(this._api?.at() ?? this._start());
        }
        set date(d) {
            const t = +new Date(d);
            if (!Number.isFinite(t))
                return;
            if (this._api)
                this._api.set(t, false);
            else
                this.setAttribute('date', new Date(t).toISOString());
        }
        get age() {
            return quietKit34.moonAge(this.date);
        }
        get lit() {
            return quietKit34.moonLit(this.age);
        }
        get phase() {
            return quietKit34.moonPhaseName(this.age);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Moon');
            const locale = this.str('locale', '') || document.documentElement.lang || undefined;
            const today = this._start();
            let at = today;
            const root = moments.make('div', 'usa-quiet usa-moon');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const disc = moments.make('div', 'usa-moon-disc');
            disc.setAttribute('role', 'slider');
            disc.setAttribute('aria-label', label);
            // days from the start date, ten years either way
            disc.setAttribute('aria-valuemin', String(-RANGE));
            disc.setAttribute('aria-valuemax', String(RANGE));
            disc.tabIndex = disabled ? -1 : 0;
            if (disabled)
                disc.setAttribute('aria-disabled', 'true');
            const halo = moments.make('span', 'usa-moon-halo');
            halo.setAttribute('aria-hidden', 'true');
            const svg = quietKit34.qSvg('svg', { class: 'usa-moon-svg', viewBox: '-54 -54 108 108', 'aria-hidden': 'true' });
            const dark = quietKit34.qSvg('circle', { class: 'usa-moon-dark', r: 50 });
            const lit = quietKit34.qSvg('path', { class: 'usa-moon-lit', d: '' });
            svg.append(dark, lit);
            disc.append(halo, svg);
            const name = moments.make('div', 'usa-moon-name');
            const when = moments.make('div', 'usa-quiet-note');
            const facts = moments.make('dl', 'usa-moon-facts');
            const dd = {};
            for (const k of ['Lit', 'Age', 'Next full', 'Next new']) {
                facts.append(moments.make('dt', '', k));
                facts.append((dd[k] = moments.make('dd', 'usa-quiet-mono')));
            }
            root.append(disc, name, when, facts);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 6000);
            const fmt = (t) => {
                try {
                    return new Date(t).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: new Date(t).getFullYear() === new Date(at).getFullYear() ? undefined : 'numeric' });
                }
                catch {
                    return new Date(t).toISOString().slice(0, 10);
                }
            };
            const draw = () => {
                const age = quietKit34.moonAge(at);
                const pct = Math.round(quietKit34.moonLit(age) * 100);
                const phase = quietKit34.moonPhaseName(age);
                lit.setAttribute('d', quietKit34.moonShadePath(age, 50));
                name.textContent = phase;
                const days = Math.round((at - today) / DAY);
                when.textContent = days === 0 ? 'Today' : `${fmt(at)} (${days > 0 ? '+' : ''}${days} ${Math.abs(days) === 1 ? 'day' : 'days'})`;
                dd['Lit'].textContent = `${pct}%`;
                dd['Age'].textContent = `${age.toFixed(1)} days`;
                dd['Next full'].textContent = fmt(quietKit34.nextMoon(at, 0.5));
                dd['Next new'].textContent = fmt(quietKit34.nextMoon(at, 0));
                disc.setAttribute('aria-valuenow', String(days));
                disc.setAttribute('aria-valuetext', `${days === 0 ? 'Today' : fmt(at)}: ${phase}, ${pct}% lit`);
            };
            const set = (t, emit) => {
                if (!Number.isFinite(t))
                    return;
                t = Math.min(today + RANGE * DAY, Math.max(today - RANGE * DAY, t));
                if (t === at)
                    return;
                at = t;
                draw();
                if (emit) {
                    microKit16.tick(this, 3);
                    const age = quietKit34.moonAge(at);
                    this.emit('change', { date: new Date(at).toISOString(), age, lit: quietKit34.moonLit(age), phase: quietKit34.moonPhaseName(age) });
                }
            };
            this._api = { at: () => at, set };
            draw();
            this.listen(disc, 'keydown', (e) => {
                if (disabled)
                    return;
                const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 };
                let t = null;
                if (e.key in by)
                    t = at + by[e.key] * DAY;
                else if (e.key === 'Home')
                    t = today;
                if (t === null)
                    return;
                e.preventDefault();
                set(t, true);
            });
            // drag across the moon: 8 px a day
            let down = null;
            this.listen(disc, 'pointerdown', (e) => {
                if (disabled || e.button > 0)
                    return;
                down = { x: e.clientX, t: at };
                disc.setPointerCapture?.(e.pointerId);
                disc.focus({ preventScroll: true });
            });
            this.listen(disc, 'pointermove', (e) => {
                if (!down)
                    return;
                set(down.t + Math.round((e.clientX - down.x) / 8) * DAY, true);
            });
            const up = () => (down = null);
            this.listen(disc, 'pointerup', up);
            this.listen(disc, 'pointercancel', up);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineMoonPhase = defineMoonPhase;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/moon-phase.cjs.map