'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = "@property --ls-a{syntax:'<angle>';inherits:true;initial-value:0deg}:is(usa-light-study,mo-light-study){display:block}.usa-ls{--ls-hot:var(--usa-light-study-hot,#ff8a4c);--ls-ink:var(--usa-light-study-ink,#f4f1ec);position:relative;display:grid;place-items:center;min-height:220px;padding:28px;border-radius:26px;overflow:hidden;color:var(--ls-ink);background:var(--usa-light-study-bg,radial-gradient(120% 100% at 50% 0%,#17151a,#070608 70%));font:500 13px/1.3 Inter,'SF Pro Text',system-ui,sans-serif;animation:usa-ls-turn 5500ms linear infinite;animation-delay:var(--bd,0ms)}.usa-ls-cap{position:absolute;left:18px;bottom:14px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.45}@keyframes usa-ls-turn{to{--ls-a:360deg}}.usa-ls-rim{position:relative;isolation:isolate}.usa-ls-rim::before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;z-index:-1;background:conic-gradient(from var(--ls-a),transparent 0 62%,var(--ls-hot) 78%,#fff 80%,var(--ls-hot) 82%,transparent 96%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}.usa-ls-rim::after{content:'';position:absolute;inset:-14px;border-radius:inherit;z-index:-2;filter:blur(14px);opacity:.45;background:conic-gradient(from var(--ls-a),transparent 0 66%,var(--ls-hot) 80%,transparent 94%)}.usa-ls-caps{display:grid;gap:14px;justify-items:center}.usa-ls-pill{padding:11px 22px;border-radius:999px;background:rgba(255,255,255,.03);letter-spacing:.02em}.usa-ls-pill:nth-child(2){--ls-a-off:120deg}.usa-ls-pill:nth-child(2)::before,.usa-ls-pill:nth-child(2)::after{background:conic-gradient(from calc(var(--ls-a) + 120deg),transparent 0 62%,var(--ls-hot) 78%,#fff 80%,var(--ls-hot) 82%,transparent 96%)}.usa-ls-pill:nth-child(3)::before,.usa-ls-pill:nth-child(3)::after{background:conic-gradient(from calc(var(--ls-a) + 240deg),transparent 0 62%,var(--ls-hot) 78%,#fff 80%,var(--ls-hot) 82%,transparent 96%)}.usa-ls-bar{display:flex;gap:4px;padding:8px;border-radius:18px;background:rgba(20,19,22,.85)}.usa-ls-bar button{all:unset;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;cursor:pointer;color:color-mix(in srgb,var(--ls-ink) 70%,transparent);transition:background .25s,color .25s}.usa-ls-bar button:hover,.usa-ls-bar button[aria-pressed=\"true\"]{background:rgba(255,255,255,.08);color:var(--ls-ink)}.usa-ls-bar button:focus-visible{outline:2px solid var(--ls-hot);outline-offset:1px}.usa-ls-bar svg{width:18px;height:18px}.usa-ls-route{width:min(100%,320px);height:auto;overflow:visible}.usa-ls-route .bg{stroke:rgba(255,255,255,.14)}.usa-ls-route .go{stroke:var(--ls-hot);stroke-dasharray:.12 .88;animation:usa-ls-run 5500ms linear infinite;animation-delay:var(--bd,0ms);filter:drop-shadow(0 0 6px var(--ls-hot))}.usa-ls-route circle{fill:#070608;stroke:rgba(255,255,255,.5)}.usa-ls-route circle.end{stroke:var(--ls-hot);fill:var(--ls-hot)}@keyframes usa-ls-run{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.usa-ls-type{position:relative;font:700 clamp(34px,9vw,64px)/1 Inter,system-ui,sans-serif;letter-spacing:-.03em;color:rgba(255,255,255,.12)}.usa-ls-type span{position:absolute;inset:0;color:var(--ls-ink);-webkit-mask:linear-gradient(90deg,transparent 0 calc(var(--x) - 18%),#000 var(--x),transparent calc(var(--x) + 18%));mask:linear-gradient(90deg,transparent 0 calc(var(--x) - 18%),#000 var(--x),transparent calc(var(--x) + 18%));text-shadow:0 0 18px var(--ls-hot)}.usa-ls-type i{position:absolute;top:-10%;bottom:-10%;left:var(--x);width:2px;background:var(--ls-hot);box-shadow:0 0 14px 2px var(--ls-hot);translate:-50% 0}.usa-ls-wave{display:flex;align-items:center;gap:4px;height:90px}.usa-ls-wave b{width:4px;border-radius:4px;height:calc(14% + var(--h) * 86%);background:rgba(255,255,255,calc(.18 + var(--l,0) * .82));box-shadow:0 0 calc(var(--l,0) * 12px) var(--ls-hot)}.usa-ls-wave b[data-hot]{background:var(--ls-hot)}@media (prefers-reduced-motion:reduce){.usa-ls,.usa-ls-route .go{animation:none !important}}";

const LIGHT_STUDIES = /*#__PURE__*/ Object.freeze(['capsules', 'toolbar', 'route', 'scan-type', 'waveform']);
const ICONS = [
    ['Select', 'M5 3l13 8-6 1.5L9 19z'],
    ['Pen', 'M4 20l4-1 10-10-3-3L5 16zM14 6l3 3'],
    ['Shapes', 'M4 4h7v7H4zM17.5 7.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M7.5 14l4 6h-8z'],
    ['Text', 'M5 6V4h14v2M12 4v16M9 20h6'],
    ['Comment', 'M4 5h16v11H9l-5 4z'],
];
function defineLightStudy(tag = 'usa-light-study') {
    const ctor = base.defineElement(tag, (Base) => class LightStudy extends Base {
        static get observedAttributes() {
            return ['name', 'text', 'caption'];
        }
        mount() {
            const raw = String(this.getAttribute('name') ?? '').toLowerCase();
            const name = LIGHT_STUDIES.includes(raw) ? raw : 'capsules';
            const root = moments.make('div', 'usa-ls');
            root.dataset.name = name;
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            let stop = null;
            let tickFn = null;
            if (name === 'capsules') {
                const box = moments.make('div', 'usa-ls-caps');
                for (const w of this.str('text', 'Thinking|Listening|Ready').split('|').slice(0, 5))
                    box.append(moments.make('span', 'usa-ls-pill usa-ls-rim', w));
                root.append(box);
            }
            else if (name === 'toolbar') {
                const bar = moments.make('div', 'usa-ls-bar usa-ls-rim');
                bar.setAttribute('role', 'toolbar');
                bar.setAttribute('aria-label', 'Tools');
                const btns = ICONS.map(([label, d], i) => {
                    const b = moments.make('button', '');
                    b.type = 'button';
                    b.setAttribute('aria-label', label);
                    b.setAttribute('aria-pressed', String(i === 0));
                    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
                    this.listen(b, 'click', () => {
                        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
                        this.emit('change', { tool: label });
                    });
                    bar.append(b);
                    return b;
                });
                root.append(bar);
            }
            else if (name === 'route') {
                const d = 'M20 120 C 70 120, 70 40, 130 50 S 200 130, 250 90 S 300 30, 300 30';
                root.insertAdjacentHTML('beforeend', `<svg class="usa-ls-route" viewBox="0 0 320 150" fill="none" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path class="bg" d="${d}"/><path class="go" d="${d}" pathLength="1"/><circle cx="20" cy="120" r="5"/><circle cx="130" cy="50" r="4"/><circle cx="250" cy="90" r="4"/><circle class="end" cx="300" cy="30" r="5"/></svg>`);
            }
            else if (name === 'scan-type') {
                const word = this.str('text', 'Motion');
                const t = moments.make('div', 'usa-ls-type', word);
                const lit = moments.make('span', '', word);
                lit.setAttribute('aria-hidden', 'true');
                t.append(lit, moments.make('i', ''));
                root.append(t);
                tickFn = (ms) => t.style.setProperty('--x', `${(((ms % 5500) / 5500) * 136 - 18).toFixed(1)}%`);
                tickFn(1800);
            }
            else {
                const wave = moments.make('div', 'usa-ls-wave');
                const bars = Array.from({ length: 36 }, (_, i) => {
                    const b = moments.make('b', '');
                    b.style.setProperty('--h', (0.25 + 0.75 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.19))).toFixed(2));
                    wave.append(b);
                    return b;
                });
                root.append(wave);
                tickFn = (ms) => {
                    const x = ((ms % 5500) / 5500) * 46 - 5;
                    bars.forEach((b, i) => {
                        const l = Math.max(0, 1 - Math.abs(i - x) / 5);
                        b.style.setProperty('--l', l.toFixed(2));
                        b.toggleAttribute('data-hot', l > 0.9);
                    });
                };
                tickFn(2000);
            }
            const cap = this.hasAttribute('caption') ? this.str('caption', '') : name.replace('-', ' ');
            if (cap)
                root.append(moments.make('span', 'usa-ls-cap', cap));
            root.setAttribute('role', name === 'toolbar' ? 'group' : 'img');
            root.setAttribute('aria-label', name === 'scan-type' ? this.str('text', 'Motion') : cap || name);
            this.append(root);
            if (tickFn && !this.reduced) {
                const fn = tickFn;
                this.inView((on) => {
                    stop?.();
                    stop = on ? base.onFrame((t) => fn(t), root) : null;
                });
            }
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'light-study-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.LIGHT_STUDIES = LIGHT_STUDIES;
exports.defineLightStudy = defineLightStudy;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/light-study-Cu5zIJSX.cjs.map