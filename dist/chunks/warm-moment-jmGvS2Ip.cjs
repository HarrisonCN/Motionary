'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-wm{all:unset;--wm-size:150px;--wm-warm:#ffb256;position:relative;display:inline-grid;place-items:center;width:var(--wm-size);aspect-ratio:1;box-sizing:border-box;border-radius:26%;cursor:pointer;overflow:hidden;color:#f1e3d0;background:radial-gradient(130% 100% at 50% 0%,#2b2420,#17130f 70%);box-shadow:inset 0 0 0 1px rgba(255,220,180,.08);font:500 12px/1 system-ui,sans-serif;-webkit-tap-highlight-color:transparent;transition:transform .2s}.usa-wm:active{transform:scale(.97)}.usa-wm:focus-visible{outline:2px solid var(--wm-warm);outline-offset:3px}.usa-wm svg{position:relative;width:62%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.usa-wm .lit{stroke:var(--wm-warm);fill:color-mix(in srgb,var(--wm-warm) 55%,transparent);filter:drop-shadow(0 0 3px var(--wm-warm));transition:fill .6s,stroke .6s,filter .6s}.usa-wm-glow{position:absolute;left:calc(var(--gx) - var(--gr));top:calc(var(--gy) - var(--gr));width:calc(var(--gr) * 2);aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--wm-warm) 60%,transparent),transparent);filter:blur(4px);animation:usa-wm-breathe 5.5s ease-in-out var(--bd,0ms) infinite;transition:opacity .7s}.usa-wm-cap{position:absolute;bottom:10%;opacity:.6}.usa-wm .flame{transform-box:fill-box;transform-origin:50% 100%;animation:usa-wm-flicker 1.1s ease-in-out infinite alternate}.usa-wm .steam{fill:none;stroke-dasharray:3 3;animation:usa-wm-steam 2.75s linear infinite}.usa-wm .fly{animation:usa-wm-fly 5.5s ease-in-out var(--bd,0ms) infinite}.usa-wm .f2{animation-delay:calc(var(--bd,0ms) - 1.8s)}.usa-wm .f3{animation-delay:calc(var(--bd,0ms) - 3.6s)}.usa-wm[data-off] .usa-wm-glow{opacity:0}.usa-wm[data-off] .lit{fill:transparent;stroke:currentColor;filter:none;animation-play-state:paused}.usa-wm[data-still] *,.usa-wm[data-still] .usa-wm-glow{animation:none !important}@keyframes usa-wm-breathe{0%,100%{transform:scale(.9);opacity:.75}50%{transform:scale(1.08);opacity:1}}@keyframes usa-wm-flicker{0%{transform:scale(1,1) rotate(-2deg)}100%{transform:scale(.94,1.08) rotate(2deg)}}@keyframes usa-wm-steam{to{stroke-dashoffset:-12}}@keyframes usa-wm-fly{0%,100%{transform:translate(0,0);opacity:.5}50%{transform:translate(3px,-4px);opacity:1}}@media (prefers-reduced-motion:reduce){.usa-wm *,.usa-wm .usa-wm-glow{animation:none !important}}";

const ART = {
    // [label, drawing (line art), glow centre "x y r" in a 64 box]
    lamp: ['Desk lamp', '<path d="M22 52h20M32 52V36l10-12"/><path d="M36 18l14 10-8 6-12-10z"/><circle class="lit" cx="40" cy="36" r="3"/>', '42 40 24'],
    candle: ['Candle', '<rect x="26" y="32" width="12" height="20" rx="2"/><path d="M32 32v-4"/><path class="lit flame" d="M32 27c-4-4-2-9 0-12 2 3 4 8 0 12z"/>', '32 22 20'],
    sunrise: ['Sunrise', '<path d="M8 46h48M14 52h36"/><path class="lit sun" d="M20 46a12 12 0 0 1 24 0"/><path d="M32 26v-4M20 30l-3-3M44 30l3-3"/>', '32 44 26'],
    kettle: ['Kettle', '<path d="M18 50h28l-2-18H20z"/><path d="M46 36c6 0 6 10 0 10M20 32c2-6 22-6 24 0"/><path class="lit steam" d="M28 20c-2-3 2-5 0-8M36 20c-2-3 2-5 0-8"/>', '32 40 22'],
    window: ['Window', '<rect x="16" y="14" width="32" height="38" rx="2"/><path d="M32 14v38M16 33h32"/><rect class="lit pane" x="18" y="16" width="12" height="15"/><rect class="lit pane" x="34" y="35" width="12" height="15"/>', '32 33 26'],
    firefly: ['Fireflies', '<path d="M10 54c10-6 16-2 22-10s14-8 22-4"/><circle class="lit fly" cx="20" cy="26" r="2.4"/><circle class="lit fly f2" cx="40" cy="18" r="2"/><circle class="lit fly f3" cx="46" cy="34" r="2.2"/>', '34 28 26'],
    bulb: ['Bulb', '<path d="M26 44c0-6-6-9-6-17a12 12 0 0 1 24 0c0 8-6 11-6 17z"/><path d="M27 48h10M28 52h8"/><path class="lit fil" d="M29 36l3-6 3 6"/>', '32 28 22'],
    fire: ['Fire', '<path d="M16 52h32M20 48l24-6M20 42l24 6"/><path class="lit flame" d="M32 42c-9-4-8-14-2-20 0 6 4 6 4 2 6 5 7 14-2 18z"/>', '32 36 24'],
};
const WARM_MOMENTS = /*#__PURE__*/ Object.freeze(Object.keys(ART));
function warmName(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return s in ART ? s : s === 'fireflies' ? 'firefly' : s === 'fireplace' ? 'fire' : 'lamp';
}
function defineWarmMoment(tag = 'usa-warm-moment') {
    const ctor = base.defineElement(tag, (Base) => class WarmMoment extends Base {
        constructor() {
            super(...arguments);
            this._b = null;
        }
        static get observedAttributes() {
            return ['name', 'off', 'label', 'size', 'haptics'];
        }
        get on() {
            return !this.flag('off');
        }
        set on(v) {
            this.toggleAttribute('off', !v);
        }
        changed(name) {
            if (name === 'off' && this._b) {
                this._b.setAttribute('aria-pressed', String(this.on));
                return void this._b.toggleAttribute('data-off', !this.on);
            }
            super.changed(name);
        }
        mount() {
            const name = warmName(this.getAttribute('name'));
            const [title, art, glow] = ART[name];
            const [gx, gy, gr] = glow.split(' ');
            const label = this.str('label', title);
            const b = moments.make('button', 'usa-wm');
            b.type = 'button';
            b.dataset.name = name;
            b.style.setProperty('--wm-size', `${Math.max(80, Math.min(360, this.num('size', 150)))}px`);
            b.style.setProperty('--gx', `${(Number(gx) / 64) * 100}%`);
            b.style.setProperty('--gy', `${(Number(gy) / 64) * 100}%`);
            b.style.setProperty('--gr', `${(Number(gr) / 64) * 100}%`);
            b.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            if (this.reduced)
                b.toggleAttribute('data-still', true);
            b.setAttribute('aria-label', label);
            b.setAttribute('aria-pressed', String(this.on));
            b.toggleAttribute('data-off', !this.on);
            b.innerHTML = `<span class="usa-wm-glow" aria-hidden="true"></span><svg viewBox="0 0 64 64" aria-hidden="true">${art}</svg>`;
            const cap = moments.make('span', 'usa-wm-cap', label);
            cap.setAttribute('aria-hidden', 'true');
            b.append(cap);
            this.append(b);
            this._b = b;
            this.listen(b, 'click', () => {
                this.on = !this.on;
                microKit16.tick(this, 8);
                this.emit('change', { name, on: this.on });
            });
            this.onCleanup(() => {
                this._b = null;
                b.remove();
            });
        }
    }, { id: 'warm-moment-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.WARM_MOMENTS = WARM_MOMENTS;
exports.defineWarmMoment = defineWarmMoment;
exports.warmName = warmName;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/warm-moment-jmGvS2Ip.cjs.map