'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-gc{--gc-accent:#ff8a1f;--gc-size:168px;position:relative;display:inline-grid;grid-template-rows:auto 1fr auto auto;width:var(--gc-size);aspect-ratio:1;box-sizing:border-box;padding:calc(var(--gc-size) * .1);border-radius:calc(var(--gc-size) * .24);background:var(--gc-bg,#0d0d0f);color:#fff;font:500 calc(var(--gc-size) * .075)/1.15 system-ui,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);overflow:hidden}.usa-gc-label{color:var(--gc-accent);font-weight:600}.usa-gc-fig{display:flex;align-items:center;justify-content:flex-end}.usa-gc-fig svg{height:calc(var(--gc-size) * .26);width:auto;max-width:100%;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round}.usa-gc .bg{stroke:rgba(255,255,255,.14);stroke-width:3.2}.usa-gc .fg{stroke:var(--gc-accent);stroke-width:3.2}.usa-gc rect.bg{fill:rgba(255,255,255,.16);stroke:none}.usa-gc rect.fg{fill:var(--gc-accent);stroke:none}.usa-gc .dot{fill:var(--gc-accent);stroke:none}.usa-gc .hand{stroke:#fff;stroke-width:2.2;transform-origin:20px 20px;transform:rotate(var(--a))}.usa-gc-value{font:600 calc(var(--gc-size) * .2)/1 ui-rounded,system-ui,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.usa-gc-unit{margin-top:3px;opacity:.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.usa-gc[data-kind=\"line\"] .mv{stroke-dasharray:100;animation:usa-gc-trace 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-kind=\"bars\"] .mv{transform-box:fill-box;transform-origin:bottom;animation:usa-gc-grow 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-kind=\"dial\"] .mv{animation:usa-gc-sweep 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-kind=\"wave\"] .mv{animation:usa-gc-wave 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-kind=\"wave\"] .mv2{animation:usa-gc-wave 5.5s ease-in-out calc(var(--bd,0ms) - 2.75s) infinite}.usa-gc[data-kind=\"dot\"] .mv{transform-origin:20px 20px;animation:usa-gc-pulse 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-kind=\"ring\"] .fg{animation:usa-gc-ring 5.5s ease-in-out var(--bd,0ms) infinite}.usa-gc[data-still] *{animation:none !important}@keyframes usa-gc-trace{0%{stroke-dashoffset:100}45%,70%{stroke-dashoffset:0}100%{stroke-dashoffset:-100}}@keyframes usa-gc-grow{0%,100%{transform:scaleY(.8)}50%{transform:scaleY(1)}}@keyframes usa-gc-sweep{0%,100%{transform:rotate(calc(var(--a) - 8deg))}50%{transform:rotate(var(--a))}}@keyframes usa-gc-wave{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}@keyframes usa-gc-pulse{0%,100%{transform:scale(.7);opacity:.7}50%{transform:scale(1.55);opacity:1}}@keyframes usa-gc-ring{0%,100%{opacity:.82}50%{opacity:1}}@media (prefers-reduced-motion:reduce){.usa-gc *{animation:none !important}}";

const G = {
    heart: { label: 'Heart', value: '72', unit: 'BPM', kind: 'line', p: 0.6 },
    steps: { label: 'Steps', value: '8,432', unit: 'of 10,000', kind: 'ring', p: 0.84 },
    timer: { label: 'Timer', value: '04:30', unit: 'left', kind: 'dial', p: 0.62 },
    weather: { label: 'Rotterdam', value: '7°', unit: 'Light rain', kind: 'wave', p: 0.4 },
    battery: { label: 'Battery', value: '68%', unit: '1 day left', kind: 'bars', p: 0.68 },
    alarm: { label: 'Alarm', value: '7:15', unit: 'tomorrow', kind: 'dot', p: 0.3 },
    workout: { label: 'Run', value: '5.2', unit: 'km', kind: 'ring', p: 0.52 },
    sleep: { label: 'Sleep', value: '7h 40', unit: 'last night', kind: 'bars', p: 0.77 },
    water: { label: 'Water', value: '6', unit: 'of 8 glasses', kind: 'wave', p: 0.75 },
    focus: { label: 'Focus', value: '25:00', unit: 'session', kind: 'dial', p: 0.25 },
    breathe: { label: 'Breathe', value: '1 min', unit: 'in, out', kind: 'dot', p: 0.5 },
    compass: { label: 'Heading', value: '214°', unit: 'SW', kind: 'dial', p: 0.59 },
    stocks: { label: 'Index', value: '+1.8%', unit: 'today', kind: 'line', p: 0.7 },
    music: { label: 'Now playing', value: '2:14', unit: 'of 3:46', kind: 'bars', p: 0.59 },
    calendar: { label: 'Next', value: '14:00', unit: 'Design review', kind: 'dot', p: 0.2 },
    sunrise: { label: 'Sunrise', value: '8:31', unit: 'in 9h', kind: 'wave', p: 0.35 },
    uv: { label: 'UV', value: '3', unit: 'Moderate', kind: 'ring', p: 0.3 },
    noise: { label: 'Noise', value: '54', unit: 'dB', kind: 'line', p: 0.54 },
    stand: { label: 'Stand', value: '9', unit: 'of 12 h', kind: 'bars', p: 0.75 },
    moon: { label: 'Moon', value: '61%', unit: 'Waxing', kind: 'ring', p: 0.61 },
};
const GLANCE_CARDS = /*#__PURE__*/ Object.freeze(Object.keys(G));
function glanceName(v) {
    const s = String(v ?? '').trim().toLowerCase().replace(/[^a-z]/g, '');
    return s in G ? s : s === 'breath' ? 'breathe' : 'heart';
}
function glanceInfo(name) {
    return { ...G[glanceName(name)] };
}
function figure(kind, p) {
    const q = Math.max(0, Math.min(1, p));
    if (kind === 'ring')
        return `<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle class="fg" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${(q * 100).toFixed(1)} 100" transform="rotate(-90 20 20)"/></svg>`;
    if (kind === 'line')
        return '<svg viewBox="0 0 80 24"><path class="bg" d="M0 12h80"/><path class="fg mv" d="M0 12h18l4-8 5 16 4-12 3 4h46" pathLength="100"/></svg>';
    if (kind === 'bars') {
        const h = [0.45, 0.7, 0.55, 0.9, 0.6, 0.8, q];
        return `<svg viewBox="0 0 70 28">${h.map((v, i) => `<rect class="${i === 6 ? 'fg mv' : 'bg'}" style="--i:${i}" x="${i * 10 + 2}" y="${(28 - v * 26).toFixed(1)}" width="6" height="${(v * 26).toFixed(1)}" rx="3"/>`).join('')}</svg>`;
    }
    if (kind === 'dial') {
        const a = -120 + 240 * q;
        return `<svg viewBox="0 0 40 40"><path class="bg" d="M8.4 31.6a16 16 0 1 1 23.2 0" pathLength="100"/><path class="fg" d="M8.4 31.6a16 16 0 1 1 23.2 0" pathLength="100" stroke-dasharray="${(q * 100).toFixed(1)} 100"/><path class="hand mv" d="M20 20 20 8" style="--a:${a}deg"/></svg>`;
    }
    if (kind === 'wave')
        return '<svg viewBox="0 0 80 24"><path class="fg mv" d="M0 14c10-8 20-8 30 0s20 8 30 0 20-8 30 0"/><path class="bg mv2" d="M0 18c10-6 20-6 30 0s20 6 30 0 20-6 30 0"/></svg>';
    return '<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="14"/><circle class="fg dot mv" cx="20" cy="20" r="6"/></svg>';
}
function defineGlanceCard(tag = 'usa-glance-card') {
    const ctor = base.defineElement(tag, (Base) => class GlanceCard extends Base {
        static get observedAttributes() {
            return ['name', 'value', 'label', 'unit', 'progress', 'size'];
        }
        mount() {
            const name = glanceName(this.getAttribute('name'));
            const g = G[name];
            const value = this.str('value', g.value);
            const label = this.str('label', g.label);
            const unit = this.str('unit', g.unit);
            const p = this.hasAttribute('progress') ? this.num('progress', g.p) : g.p;
            const root = moments.make('div', 'usa-gc');
            root.dataset.name = name;
            root.dataset.kind = g.kind;
            root.style.setProperty('--gc-size', `${Math.max(120, Math.min(360, this.num('size', 168)))}px`);
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', `${label}: ${value} ${unit}`.trim());
            const top = moments.make('span', 'usa-gc-label', label);
            const fig = moments.make('span', 'usa-gc-fig');
            fig.innerHTML = figure(g.kind, p);
            const big = moments.make('b', 'usa-gc-value', value);
            const small = moments.make('span', 'usa-gc-unit', unit);
            for (const el of [top, fig, big, small])
                el.setAttribute('aria-hidden', 'true');
            root.append(top, fig, big, small);
            this.append(root);
            this.onCleanup(() => root.remove());
        }
    }, { id: 'glance-card-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.GLANCE_CARDS = GLANCE_CARDS;
exports.defineGlanceCard = defineGlanceCard;
exports.glanceInfo = glanceInfo;
exports.glanceName = glanceName;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/glance-card-BAKl9FvM.cjs.map