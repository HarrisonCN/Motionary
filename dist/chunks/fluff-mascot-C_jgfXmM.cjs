'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-fm{--fm-size:180px;--fm-coral:#ff7f6e;--fm-ink:#3b2420;display:inline-block;width:var(--fm-size)}.usa-fm svg{display:block;width:100%;height:auto;overflow:visible}.usa-fm-puff{fill:var(--fm-coral)}.usa-fm-fur{fill:none;stroke:var(--fm-coral);stroke-width:4;stroke-linecap:round;transform-origin:60px 62px;animation:usa-fm-stir 5.5s ease-in-out var(--bd,0ms) infinite}.usa-fm-arms path{fill:none;stroke:color-mix(in srgb,var(--fm-coral) 85%,black);stroke-width:5;stroke-linecap:round;transform-box:fill-box;transition:transform .45s cubic-bezier(.3,1.6,.5,1),opacity .3s;opacity:0}.usa-fm-arms .l{transform-origin:100% 0}.usa-fm-arms .r{transform-origin:0 0}.usa-fm-eyes,.usa-fm-mouth{fill:var(--fm-ink)}.usa-fm-eyes{transform-box:fill-box;transform-origin:center;animation:usa-fm-blink 5.5s steps(1) var(--bd,0ms) infinite;transition:transform .3s}.usa-fm-mouth{fill:none;stroke:var(--fm-ink);stroke-width:2.6;stroke-linecap:round;transition:d .3s}.usa-fm-happy{fill:none;stroke:var(--fm-ink);stroke-width:3;stroke-linecap:round;opacity:0}.usa-fm-cheek{fill:#ff4f6d;opacity:.35;transition:opacity .3s}.usa-fm-dots{fill:color-mix(in srgb,var(--fm-coral) 60%,white);opacity:0;transition:opacity .3s}.usa-fm-shadow{fill:rgba(0,0,0,.12);transform-origin:60px 122px;animation:usa-fm-shadow 5.5s ease-in-out var(--bd,0ms) infinite}.usa-fm-body{transform-origin:60px 104px;animation:usa-fm-breathe 5.5s ease-in-out var(--bd,0ms) infinite}.usa-fm[data-mood=\"happy\"] .usa-fm-body{animation:usa-fm-bounce .55s cubic-bezier(.3,1.5,.5,1) 2}.usa-fm[data-mood=\"happy\"] .usa-fm-eyes{opacity:0}.usa-fm[data-mood=\"happy\"] .usa-fm-happy{opacity:1}.usa-fm[data-mood=\"happy\"] .usa-fm-mouth{d:path(\"M52 70q8 9 16 0\")}.usa-fm[data-mood=\"happy\"] .usa-fm-cheek{opacity:.7}.usa-fm[data-mood=\"sad\"] .usa-fm-body{animation:usa-fm-sink 1.2s ease-out both}.usa-fm[data-mood=\"sad\"] .usa-fm-eyes{transform:scaleY(.55) translateY(2px)}.usa-fm[data-mood=\"sad\"] .usa-fm-mouth{d:path(\"M54 76q6 -5 12 0\")}.usa-fm[data-mood=\"sad\"] .usa-fm-fur{animation:none;transform:scaleY(.96)}.usa-fm[data-mood=\"think\"] .usa-fm-body{animation:usa-fm-tilt 2.75s ease-in-out infinite}.usa-fm[data-mood=\"think\"] .usa-fm-eyes{transform:translate(3px,-3px)}.usa-fm[data-mood=\"think\"] .usa-fm-mouth{d:path(\"M56 73q4 0 8 0\")}.usa-fm[data-mood=\"think\"] .usa-fm-dots{opacity:1}.usa-fm[data-mood=\"cheer\"] .usa-fm-body{animation:usa-fm-bounce .5s cubic-bezier(.3,1.5,.5,1) 3}.usa-fm[data-mood=\"cheer\"] .usa-fm-arms path{opacity:1}.usa-fm[data-mood=\"cheer\"] .usa-fm-arms .l{transform:rotate(40deg) translate(-2px,-6px)}.usa-fm[data-mood=\"cheer\"] .usa-fm-arms .r{transform:rotate(-40deg) translate(2px,-6px)}.usa-fm[data-mood=\"cheer\"] .usa-fm-mouth{d:path(\"M52 70q8 10 16 0\");fill:var(--fm-ink)}.usa-fm[data-still] *,.usa-fm[data-still] .usa-fm-body{animation:none !important}@keyframes usa-fm-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.025,.975)}}@keyframes usa-fm-stir{0%,100%{transform:rotate(-1.5deg) scale(1)}50%{transform:rotate(1.5deg) scale(1.02)}}@keyframes usa-fm-blink{0%,93%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}@keyframes usa-fm-shadow{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.05)}}@keyframes usa-fm-bounce{0%{transform:translateY(0) scale(1.08,.9)}45%{transform:translateY(-18px) scale(.95,1.06)}100%{transform:translateY(0) scale(1)}}@keyframes usa-fm-sink{0%{transform:scale(1)}40%{transform:scale(1.06,.88)}100%{transform:scale(1.03,.94)}}@keyframes usa-fm-tilt{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(4deg)}}@media (prefers-reduced-motion:reduce){.usa-fm *,.usa-fm .usa-fm-body{animation:none !important}}";

const FLUFF_MOODS = /*#__PURE__*/ Object.freeze(['idle', 'happy', 'sad', 'think', 'cheer']);
function fluffMood(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return FLUFF_MOODS.includes(s) ? s : s === 'right' ? 'happy' : s === 'wrong' ? 'sad' : 'idle';
}
/** The fur: `n` short strokes around a circle, each a little longer or shorter (seeded, so it is the same every time). */
function furStrokes(n = 64, r = 44, cx = 60, cy = 62) {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    let d = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd() * 0.08;
        const r0 = r - 6 - rnd() * 4;
        const r1 = r + 2 + rnd() * 6;
        const bend = (rnd() - 0.5) * 0.18;
        d += `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a + bend) * r1).toFixed(1)} ${(cy + Math.sin(a + bend) * r1).toFixed(1)}`;
    }
    return d;
}
const FUR = /*#__PURE__*/ furStrokes();
function defineFluffMascot(tag = 'usa-fluff-mascot') {
    const ctor = base.defineElement(tag, (Base) => class FluffMascot extends Base {
        constructor() {
            super(...arguments);
            this._show = null;
        }
        static get observedAttributes() {
            return ['mood', 'size', 'label'];
        }
        react(mood, ms = 1600) {
            if (!this._show)
                return;
            clearTimeout(this._back);
            this._show(fluffMood(mood));
            this._back = setTimeout(() => this._show?.(fluffMood(this.getAttribute('mood'))), Math.max(200, ms));
        }
        changed(name) {
            if (name === 'mood' && this._show) {
                clearTimeout(this._back);
                return this._show(fluffMood(this.getAttribute('mood')));
            }
            super.changed(name);
        }
        mount() {
            const root = moments.make('div', 'usa-fm');
            root.style.setProperty('--fm-size', `${Math.max(80, Math.min(420, this.num('size', 180)))}px`);
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            root.setAttribute('role', 'img');
            const name = this.str('label', 'Mascot');
            root.innerHTML = `<svg viewBox="0 0 120 130" aria-hidden="true">
<ellipse class="usa-fm-shadow" cx="60" cy="122" rx="30" ry="4"/>
<g class="usa-fm-body">
<g class="usa-fm-arms"><path class="l" d="M22 70c-8-2-12-8-12-14"/><path class="r" d="M98 70c8-2 12-8 12-14"/></g>
<circle class="usa-fm-puff" cx="60" cy="62" r="42"/>
<path class="usa-fm-fur" d="${FUR}"/>
<g class="usa-fm-face">
<g class="usa-fm-eyes"><ellipse cx="47" cy="58" rx="4" ry="5"/><ellipse cx="73" cy="58" rx="4" ry="5"/></g>
<path class="usa-fm-happy" d="M42 59q5-6 10 0M68 59q5-6 10 0"/>
<ellipse class="usa-fm-cheek" cx="38" cy="70" rx="6" ry="3.5"/><ellipse class="usa-fm-cheek" cx="82" cy="70" rx="6" ry="3.5"/>
<path class="usa-fm-mouth" d="M55 72q5 4 10 0"/>
</g>
<g class="usa-fm-dots"><circle cx="96" cy="22" r="2.5"/><circle cx="104" cy="12" r="3.5"/></g>
</g></svg>`;
            this.append(root);
            let shown = null;
            const show = (m) => {
                root.dataset.mood = m;
                root.setAttribute('aria-label', `${name}: ${m}`);
                if (shown !== null && shown !== m)
                    this.emit('mood', { mood: m });
                shown = m;
            };
            this._show = show;
            show(fluffMood(this.getAttribute('mood')));
            this.onCleanup(() => {
                clearTimeout(this._back);
                this._show = null;
                root.remove();
            });
        }
    }, { id: 'fluff-mascot-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.FLUFF_MOODS = FLUFF_MOODS;
exports.defineFluffMascot = defineFluffMascot;
exports.fluffMood = fluffMood;
exports.furStrokes = furStrokes;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/fluff-mascot-C_jgfXmM.cjs.map