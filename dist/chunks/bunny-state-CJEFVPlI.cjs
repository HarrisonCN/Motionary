'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-bn{--bn-ink:#8d8e96;--bn-size:160px;display:inline-flex;flex-direction:column;align-items:center;gap:6px;color:var(--bn-ink);font:500 14px/1.3 system-ui,sans-serif}.usa-bn svg{width:var(--bn-size);height:var(--bn-size);overflow:visible;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.usa-bn .t{stroke-width:1.6;opacity:.55}.usa-bn-eyes,.usa-bn-x circle{fill:currentColor;stroke:none}.usa-bn-x,.usa-bn-cloud,.usa-bn-spark{opacity:0}.usa-bn-body{transform-origin:60px 100px;animation:usa-bn-breathe 5.5s ease-in-out var(--bd,0ms) infinite}.usa-bn-ear{transform-box:fill-box;transform-origin:50% 100%;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}.usa-bn-eyes{transform-box:fill-box;transform-origin:center;animation:usa-bn-blink 5.5s steps(1) var(--bd,0ms) infinite}.usa-bn-shadow{stroke-width:2;opacity:.35;transform-origin:62px 102px}.usa-bn-word{opacity:.9}.usa-bn[data-state=\"loading\"] .usa-bn-body{animation:usa-bn-hop .9s cubic-bezier(.4,0,.6,1) infinite}.usa-bn[data-state=\"loading\"] .usa-bn-ear-l{animation:usa-bn-flopl .9s ease-in-out infinite}.usa-bn[data-state=\"loading\"] .usa-bn-ear-r{animation:usa-bn-flopr .9s ease-in-out infinite}.usa-bn[data-state=\"loading\"] .usa-bn-shadow{animation:usa-bn-shadow .9s cubic-bezier(.4,0,.6,1) infinite}.usa-bn[data-state=\"failed\"] .usa-bn-ear-l{transform:rotate(-58deg)}.usa-bn[data-state=\"failed\"] .usa-bn-ear-r{transform:rotate(62deg)}.usa-bn[data-state=\"failed\"] .usa-bn-eyes{opacity:0}.usa-bn[data-state=\"failed\"] .usa-bn-x{opacity:1}.usa-bn[data-state=\"failed\"] .usa-bn-mouth{d:path(\"M57 75q3 -3 6 0\")}.usa-bn[data-state=\"failed\"] .usa-bn-cloud{opacity:1;animation:usa-bn-cloud 5.5s ease-in-out var(--bd,0ms) infinite}.usa-bn[data-state=\"failed\"] .usa-bn-rain{stroke-dasharray:3 4;animation:usa-bn-rain .8s linear infinite}.usa-bn[data-state=\"empty\"] .usa-bn-eyes{animation:usa-bn-look 5.5s ease-in-out var(--bd,0ms) infinite}.usa-bn[data-state=\"empty\"] .usa-bn-ear-r{transform:rotate(18deg)}.usa-bn[data-state=\"success\"] .usa-bn-body{animation:usa-bn-jump .8s cubic-bezier(.3,1.4,.5,1) both,usa-bn-breathe 5.5s ease-in-out .8s infinite}.usa-bn[data-state=\"success\"] .usa-bn-spark{animation:usa-bn-spark .9s ease-out .3s both}.usa-bn[data-state=\"success\"] .usa-bn-mouth{d:path(\"M55 72q5 5 10 0\")}.usa-bn[data-still] *,.usa-bn[data-still] .usa-bn-body{animation:none !important}.usa-bn[data-still][data-state=\"success\"] .usa-bn-spark{opacity:1}@keyframes usa-bn-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.02,.985)}}@keyframes usa-bn-blink{0%,96%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}@keyframes usa-bn-hop{0%,100%{transform:translateY(0) scale(1.04,.94)}15%{transform:translateY(0) scale(.96,1.05)}50%{transform:translateY(-16px) scale(.98,1.02)}85%{transform:translateY(0) scale(1.03,.96)}}@keyframes usa-bn-shadow{0%,100%{transform:scaleX(1);opacity:.35}50%{transform:scaleX(.6);opacity:.15}}@keyframes usa-bn-flopl{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(-22deg)}}@keyframes usa-bn-flopr{0%,100%{transform:rotate(4deg)}50%{transform:rotate(24deg)}}@keyframes usa-bn-cloud{0%,100%{transform:translateX(-2px)}50%{transform:translateX(3px)}}@keyframes usa-bn-rain{to{stroke-dashoffset:-14}}@keyframes usa-bn-look{0%,20%,100%{transform:translateX(0)}30%,45%{transform:translateX(-3px)}55%,75%{transform:translateX(3px)}}@keyframes usa-bn-jump{0%{transform:translateY(0) scale(1.06,.9)}40%{transform:translateY(-22px) scale(.95,1.06)}75%{transform:translateY(0) scale(1.05,.94)}100%{transform:translateY(0) scale(1)}}@keyframes usa-bn-spark{0%{opacity:0;transform:scale(.4) rotate(-20deg);transform-origin:60px 40px}40%{opacity:1}100%{opacity:1;transform:scale(1) rotate(0);transform-origin:60px 40px}}@media (prefers-reduced-motion:reduce){.usa-bn *,.usa-bn .usa-bn-body{animation:none !important}}";

const BUNNY_STATES = /*#__PURE__*/ Object.freeze(['loading', 'failed', 'empty', 'success']);
const WORDS = { loading: 'Loading…', failed: 'Something went wrong', empty: 'Nothing here yet', success: 'All done' };
function bunnyState(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return BUNNY_STATES.includes(s) ? s : s === 'error' ? 'failed' : s === 'done' ? 'success' : 'loading';
}
const SVG = `<svg viewBox="0 0 120 120" aria-hidden="true">
<g class="usa-bn-cloud"><path d="M36 22a9 9 0 0 1 17-4 8 8 0 0 1 13 6 7 7 0 0 1-1 14H40a8 8 0 0 1-4-16z"/><path class="usa-bn-rain" d="M44 44v6M54 46v6M64 44v6"/></g>
<g class="usa-bn-body">
<g class="usa-bn-ear usa-bn-ear-l"><path d="M50 52c-6-14-6-30 0-34 6 3 7 20 4 33"/><path class="t" d="M51 46c-3-8-3-17 0-21"/></g>
<g class="usa-bn-ear usa-bn-ear-r"><path d="M66 51c2-14 7-29 14-30 4 5-2 21-9 32"/><path class="t" d="M69 46c2-8 5-15 9-18"/></g>
<path d="M40 84c-6-22 6-34 20-34s25 10 21 30"/>
<path d="M36 96c-4-6 0-14 8-14h34c9 0 13 8 9 14z"/>
<g class="usa-bn-eyes"><circle cx="52" cy="66" r="2.3"/><circle cx="68" cy="66" r="2.3"/></g>
<g class="usa-bn-x"><path d="M49 63l6 6M55 63l-6 6M65 63l6 6M71 63l-6 6"/></g>
<path class="usa-bn-mouth" d="M57 73q3 3 6 0"/>
<path d="M80 88c6 0 9 4 7 8"/>
</g>
<path class="usa-bn-shadow" d="M38 102h48"/>
<g class="usa-bn-spark"><path d="M92 30v10M87 35h10M28 40v8M24 44h8"/></g>
</svg>`;
function defineBunnyState(tag = 'usa-bunny-state') {
    const ctor = base.defineElement(tag, (Base) => class BunnyStateEl extends Base {
        constructor() {
            super(...arguments);
            this._last = null;
        }
        static get observedAttributes() {
            return ['state', 'label', 'size'];
        }
        get state() {
            return bunnyState(this.getAttribute('state'));
        }
        set state(v) {
            this.setAttribute('state', String(v));
        }
        mount() {
            const state = this.state;
            if (this._last && this._last !== state)
                this.emit('change', { state });
            this._last = state;
            const root = moments.make('div', 'usa-bn');
            root.dataset.state = state;
            root.style.setProperty('--bn-size', `${Math.max(64, Math.min(400, this.num('size', 160)))}px`);
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            const word = this.hasAttribute('label') ? this.str('label', '') : WORDS[state];
            root.setAttribute('role', 'status');
            root.setAttribute('aria-label', word || WORDS[state]);
            root.innerHTML = SVG;
            if (word) {
                const w = moments.make('span', 'usa-bn-word', word);
                w.setAttribute('aria-hidden', 'true');
                root.append(w);
            }
            this.append(root);
            this.onCleanup(() => root.remove());
        }
    }, { id: 'bunny-state-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.BUNNY_STATES = BUNNY_STATES;
exports.bunnyState = bunnyState;
exports.defineBunnyState = defineBunnyState;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/bunny-state-CJEFVPlI.cjs.map