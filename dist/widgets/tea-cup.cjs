'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-D9QmeUkb.cjs');

function defineTeaCup(tag = 'usa-tea-cup') {
    const ctor = base.defineElement(tag, (Base) => class TeaCup extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['tea', 'room', 'speed', 'breath', 'label', 'disabled', 'haptics'];
        }
        get temp() {
            return this._api?.temp() ?? this.num('room', 21);
        }
        get level() {
            return this._api?.level() ?? 0;
        }
        get tea() {
            return this._api?.tea() ?? this.str('tea', 'black');
        }
        pour() {
            this._api?.pour();
        }
        sip() {
            this._api?.sip();
        }
        mount() {
            const disabled = this.flag('disabled');
            const room = this.num('room', 21);
            const speed = Math.min(600, Math.max(0.1, this.num('speed', 1)));
            this.str('label', 'Tea');
            const pick = (k) => (k in quietKit34.TEAS ? k : 'black');
            let kind = pick(this.str('tea', 'black').trim().toLowerCase());
            let level = 0;
            let poured = null; // when it was poured (ms), null when the cup is empty
            let steeped = false;
            let cooled = false;
            let temp = room;
            const root = moments.make('div', 'usa-quiet usa-tea');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stage = moments.make('div', 'usa-tea-stage');
            stage.setAttribute('aria-hidden', 'true');
            const steam = moments.make('span', 'usa-tea-steam');
            steam.append(moments.make('i'), moments.make('i'), moments.make('i'));
            const saucer = moments.make('span', 'usa-tea-saucer');
            const handle = moments.make('span', 'usa-tea-handle');
            const cup = moments.make('span', 'usa-tea-cup');
            const liquid = moments.make('span', 'usa-tea-liquid');
            cup.append(liquid);
            stage.append(saucer, handle, cup, steam);
            const teas = moments.make('div', 'usa-quiet-row');
            teas.setAttribute('role', 'radiogroup');
            teas.setAttribute('aria-label', 'Tea');
            const radios = Object.entries(quietKit34.TEAS).map(([k, t]) => {
                const b = moments.make('button', 'usa-quiet-pill', t.name);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.key = k;
                b.setAttribute('aria-label', `${t.name}, ${t.temp} °C, ${Math.round(t.steep / 60 * 10) / 10} min`);
                if (disabled)
                    b.disabled = true;
                teas.append(b);
                return b;
            });
            const read = moments.make('div', 'usa-tea-read');
            const tempEl = moments.make('span', 'usa-tea-temp usa-quiet-mono');
            const word = moments.make('span', 'usa-quiet-note');
            read.append(tempEl, word);
            const acts = moments.make('div', 'usa-quiet-row');
            const pourBtn = moments.make('button', 'usa-quiet-pill', 'Pour');
            const sipBtn = moments.make('button', 'usa-quiet-pill', 'Sip');
            pourBtn.type = sipBtn.type = 'button';
            if (disabled)
                pourBtn.disabled = true;
            acts.append(pourBtn, sipBtn);
            const status = moments.make('output', 'usa-quiet-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(stage, teas, read, acts, status);
            this.append(root);
            quietKit34.linkQuietBreath(this, root, 4000);
            const tea = () => quietKit34.TEAS[kind];
            const minutes = () => (poured === null ? 0 : ((performance.now() - poured) * speed) / 60000);
            const draw = () => {
                const t = tea();
                const m = minutes();
                temp = poured !== null ? quietKit34.teaTemp(t.temp, room, m) : room;
                const shade = poured !== null ? quietKit34.steepShade(m * 60, t.steep) : 0;
                root.style.setProperty('--tea', t.color);
                root.style.setProperty('--shade', String(shade));
                root.style.setProperty('--level', String(level));
                root.style.setProperty('--steam', String(level > 0 ? quietKit34.steamLevel(temp) : 0));
                radios.forEach((b) => {
                    const on = b.dataset.key === kind;
                    b.setAttribute('aria-checked', String(on));
                    b.tabIndex = on ? 0 : -1;
                });
                if (!level) {
                    tempEl.textContent = '—';
                    word.textContent = `${t.name}: ${t.temp} °C, ${Math.round((t.steep / 60) * 10) / 10} min`;
                }
                else {
                    tempEl.textContent = `${Math.round(temp)} °C`;
                    const left = Math.ceil(t.steep - m * 60);
                    word.textContent = !steeped && left > 0 ? `Steeping, ${left} s` : quietKit34.sipWord(temp);
                }
                sipBtn.disabled = disabled || level <= 0;
                pourBtn.textContent = level > 0 ? 'Pour again' : 'Pour';
            };
            const step = () => {
                if (poured === null)
                    return;
                draw();
                const t = tea();
                if (!steeped && minutes() * 60 >= t.steep) {
                    steeped = true;
                    status.textContent = `${t.name} tea is ready`;
                    this.emit('steeped', { tea: kind, seconds: t.steep });
                    microKit16.tick(this, 8);
                }
                if (!cooled && temp < 35) {
                    cooled = true;
                    status.textContent = 'The tea has gone cold';
                    this.emit('cool', { temp: Math.round(temp) });
                }
            };
            const timer = window.setInterval(step, 500);
            const pour = () => {
                if (disabled)
                    return;
                level = 1;
                poured = performance.now();
                steeped = false;
                cooled = false;
                draw();
                microKit16.tick(this, 6);
                status.textContent = `Poured ${tea().name.toLowerCase()} tea at ${tea().temp} °C`;
                this.emit('pour', { tea: kind, temp: tea().temp });
            };
            const sip = () => {
                if (disabled || level <= 0)
                    return;
                temp = quietKit34.teaTemp(tea().temp, room, minutes());
                level = Math.max(0, Math.round((level - 0.2) * 100) / 100);
                if (level === 0)
                    poured = null;
                const w = quietKit34.sipWord(temp);
                const at = Math.round(temp);
                draw();
                microKit16.tick(this, 3);
                status.textContent = level === 0 ? 'All gone' : `Sip: ${w}`;
                this.emit('sip', { temp: at, word: w, level });
            };
            this._api = { temp: () => temp, level: () => level, tea: () => kind, pour, sip };
            draw();
            this.listen(pourBtn, 'click', pour);
            this.listen(sipBtn, 'click', sip);
            const choose = (b) => {
                kind = pick(b.dataset.key || 'black');
                // a new tea needs a fresh cup
                level = 0;
                poured = null;
                draw();
                b.focus();
            };
            radios.forEach((b) => this.listen(b, 'click', () => choose(b)));
            this.listen(teas, 'keydown', (e) => {
                const i = radios.indexOf(e.target);
                if (i < 0)
                    return;
                const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                if (!(e.key in by))
                    return;
                e.preventDefault();
                choose(radios[(i + by[e.key] + radios.length) % radios.length]);
            });
            this.onCleanup(() => {
                clearInterval(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'quiet-kit-34', text: quietKit34.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTeaCup = defineTeaCup;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/tea-cup.cjs.map