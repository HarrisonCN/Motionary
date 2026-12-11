'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

/**
 * 18.0 pixel status: 12 agent states for `<mo-pixel-status>`, rebuilt from "pixel agent status" shared by 观默
 * (@guanmo_ai) on X: a 7 × 7 pixel glyph that animates beside a shimmering word. Each state is a base bitmap and a
 * small rule that lights pixels frame by frame. Pure functions, no DOM. Original glyphs.
 */
const PIXEL_STATES = /*#__PURE__*/ Object.freeze([
    'thinking', 'searching', 'reading', 'writing', 'coding', 'planning', 'browsing', 'analyzing', 'generating', 'reviewing', 'testing', 'done',
]);
function pixelState(v, fallback = 'thinking') {
    const s = String(v ?? '').trim().toLowerCase();
    const alias = { think: 'thinking', search: 'searching', read: 'reading', write: 'writing', code: 'coding', plan: 'planning', browse: 'browsing', analyse: 'analyzing', analysing: 'analyzing', analyze: 'analyzing', generate: 'generating', review: 'reviewing', test: 'testing', complete: 'done', finished: 'done' };
    return PIXEL_STATES.includes(s) ? s : alias[s] ?? fallback;
}
/** The default word for a state: `Thinking`, `Done`. */
function pixelWord(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}
const B = (rows) => rows.join('').split('').map((c) => (c === '#' ? 1 : c === '+' ? 0.45 : 0));
const BASE = {
    thinking: B(['..+++..', '.+...+.', '+.....+', '+.....+', '+.....+', '.+...+.', '..+++..']),
    searching: B(['.###...', '#...#..', '#...#..', '#...#..', '.###...', '....##.', '.....##']),
    reading: B(['#######', '#.....#', '#.+++.#', '#.....#', '#.+++.#', '#.....#', '#######']),
    writing: B(['.....##', '....###', '...###.', '..###..', '.###...', '##.....', '.......']),
    coding: B(['.......', '.#...#.', '#.....#', '#..#..#', '#.....#', '.#...#.', '.......']),
    planning: B(['##.....', '##.+++.', '.......', '##.+++.', '##.....', '.......', '##.+++.']),
    browsing: B(['..###..', '.#.#.#.', '#..#..#', '#######', '#..#..#', '.#.#.#.', '..###..']),
    analyzing: B(['.......', '.......', '.......', '.......', '.......', '.......', '#######']),
    generating: B(['...#...', '...#...', '..+#+..', '###.###', '..+#+..', '...#...', '...#...']),
    reviewing: B(['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......']),
    testing: B(['..###..', '...#...', '...#...', '..#.#..', '.#...#.', '#.....#', '#######']),
    done: B(['.......', '......#', '.....#.', '#...#..', '.#.#...', '..#....', '.......']),
};
/**
 * The 49 pixel levels (0…1) of `state` at frame `f` (frames tick 10 times a second). Row-major, top left first.
 */
function pixelFrame(state, f) {
    const base = BASE[state] ?? BASE.thinking;
    const out = base.slice();
    const at = (x, y) => y * 7 + x;
    const n = Math.floor(Math.max(0, f));
    switch (state) {
        case 'thinking': {
            const ring = [[2, 0], [3, 0], [4, 0], [5, 1], [6, 2], [6, 3], [6, 4], [5, 5], [4, 6], [3, 6], [2, 6], [1, 5], [0, 4], [0, 3], [0, 2], [1, 1]];
            for (let k = 0; k < 3; k++) {
                const [x, y] = ring[(n + k * 5) % ring.length];
                out[at(x, y)] = 1;
            }
            out[at(3, 3)] = 0.35 + 0.65 * Math.abs(Math.sin(n / 6));
            break;
        }
        case 'searching': {
            const p = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2]][n % 8];
            out[at(p[0], p[1])] = 1;
            break;
        }
        case 'reading': {
            const line = (Math.floor(n / 4) % 2) * 2 + 2;
            for (let x = 2; x <= 4; x++)
                out[at(x, line)] = x - 2 <= n % 4 ? 1 : 0.45;
            break;
        }
        case 'writing': {
            for (let x = 0; x < 7; x++)
                out[at(x, 6)] = x <= n % 9 - 1 ? 0.8 : 0;
            break;
        }
        case 'coding':
            out[at(3, 3)] = n % 8 < 4 ? 1 : 0;
            break;
        case 'planning': {
            const done = Math.floor(n / 6) % 4;
            for (let r = 0; r < 3; r++)
                for (let x = 3; x <= 5; x++)
                    out[at(x, [1, 3, 6][r])] = r < done ? 1 : 0.35;
            break;
        }
        case 'browsing': {
            for (let y = 0; y < 7; y++)
                for (let x = 0; x < 7; x++)
                    if (out[at(x, y)] && x === (n % 7))
                        out[at(x, y)] = 0.35;
            break;
        }
        case 'analyzing': {
            for (let x = 0; x < 7; x++) {
                const h = 1 + Math.round(2.5 + 2.5 * Math.sin(n / 3 + x * 0.9));
                for (let y = 0; y < 6; y++)
                    out[at(x, y)] = 5 - y < h && x % 2 === 0 ? 1 : 0;
            }
            break;
        }
        case 'generating': {
            const s = 0.4 + 0.6 * Math.abs(Math.sin(n / 5));
            for (let i = 0; i < 49; i++)
                out[i] *= s;
            out[at(3, 3)] = 1 - s * 0.6;
            break;
        }
        case 'reviewing': {
            const blink = n % 30 > 26;
            if (blink)
                for (let i = 0; i < 49; i++)
                    out[i] = i >= 21 && i < 28 ? 1 : 0;
            else {
                out[at(3, 3)] = 0;
                out[at(2 + (Math.floor(n / 6) % 3), 3)] = 1;
            }
            break;
        }
        case 'testing': {
            const b = n % 6;
            out[at(3 + (b % 2 ? 1 : -1) * (b > 2 ? 1 : 0), 5 - Math.min(2, Math.floor(b / 2)))] = 1;
            for (let x = 1; x < 6; x++)
                out[at(x, 5)] = Math.max(out[at(x, 5)], 0.45);
            break;
        }
        case 'done': {
            const order = [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]];
            const k = Math.min(order.length, n);
            for (let i = 0; i < 49; i++)
                out[i] = 0;
            for (let i = 0; i < k; i++)
                out[at(order[i][0], order[i][1])] = 1;
            break;
        }
    }
    return out.map((v) => Math.max(0, Math.min(1, v)));
}

var css = ":is(usa-pixel-status,mo-pixel-status){display:inline-block;vertical-align:middle}.usa-px{--px-ink:var(--usa-pixel-status-ink,#f4f1ec);--px-accent:var(--usa-pixel-status-accent,#ff8a4c);--px-dot:3px;display:inline-flex;align-items:center;gap:10px;padding:8px 14px 8px 10px;border-radius:999px;background:var(--usa-pixel-status-bg,#121114);color:var(--px-ink);font:500 13px/1 'JetBrains Mono','SF Mono',ui-monospace,monospace;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}.usa-px[data-bare]{background:none;box-shadow:none;padding:0}.usa-px-grid{display:grid;grid-template-columns:repeat(7,var(--px-dot));gap:1px}.usa-px-grid i{width:var(--px-dot);height:var(--px-dot);border-radius:.5px;background:var(--px-accent);opacity:calc(.12 + var(--v,0) * .88);box-shadow:0 0 calc(var(--v,0) * 4px) color-mix(in srgb,var(--px-accent) 70%,transparent)}.usa-px[data-state=\"done\"] .usa-px-grid i{background:var(--usa-pixel-status-done,#5bd39a);box-shadow:none}.usa-px-word{background:linear-gradient(90deg,color-mix(in srgb,var(--px-ink) 45%,transparent) 0 35%,var(--px-ink) 50%,color-mix(in srgb,var(--px-ink) 45%,transparent) 65% 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:usa-px-shine 2750ms linear infinite;animation-delay:var(--bd,0ms)}.usa-px[data-state=\"done\"] .usa-px-word{animation:none;color:var(--px-ink)}.usa-px-dots{display:inline-flex;gap:2px;margin-left:-6px}.usa-px-dots b{width:3px;height:3px;border-radius:1px;background:var(--px-ink);opacity:.25;animation:usa-px-dot 1375ms infinite}.usa-px-dots b:nth-child(2){animation-delay:.2s}.usa-px-dots b:nth-child(3){animation-delay:.4s}.usa-px[data-state=\"done\"] .usa-px-dots{display:none}@keyframes usa-px-shine{from{background-position:100% 0}to{background-position:-50% 0}}@keyframes usa-px-dot{0%,100%{opacity:.25}30%{opacity:1}}@media (prefers-reduced-motion:reduce){.usa-px-word,.usa-px-dots b{animation:none !important}}";

function definePixelStatus(tag = 'usa-pixel-status') {
    const ctor = base.defineElement(tag, (Base) => class PixelStatus extends Base {
        constructor() {
            super(...arguments);
            this._last = null;
        }
        static get observedAttributes() {
            return ['state', 'label', 'pixel', 'bare'];
        }
        get state() {
            return pixelState(this.getAttribute('state'));
        }
        set state(v) {
            this.setAttribute('state', String(v));
        }
        mount() {
            const state = this.state;
            if (this._last && this._last !== state)
                this.emit('change', { state });
            this._last = state;
            const root = moments.make('div', 'usa-px');
            root.dataset.state = state;
            root.style.setProperty('--px-dot', `${Math.max(1, Math.min(12, this.num('pixel', 3)))}px`);
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0, 2750)}ms`);
            if (this.flag('bare'))
                root.toggleAttribute('data-bare', true);
            const word = this.str('label', pixelWord(state));
            root.setAttribute('role', 'status');
            root.setAttribute('aria-label', word);
            const grid = moments.make('span', 'usa-px-grid');
            grid.setAttribute('aria-hidden', 'true');
            const cells = Array.from({ length: 49 }, () => grid.appendChild(document.createElement('i')));
            const w = moments.make('span', 'usa-px-word', word);
            w.setAttribute('aria-hidden', 'true');
            const dots = moments.make('span', 'usa-px-dots');
            dots.setAttribute('aria-hidden', 'true');
            dots.append(document.createElement('b'), document.createElement('b'), document.createElement('b'));
            root.append(grid, w, dots);
            this.append(root);
            let shown = -1;
            const paint = (f) => {
                if (f === shown)
                    return;
                shown = f;
                const v = pixelFrame(state, f);
                for (let i = 0; i < 49; i++)
                    cells[i].style.setProperty('--v', v[i].toFixed(2));
            };
            const start = typeof performance !== 'undefined' ? performance.now() : 0;
            paint(state === 'done' && this.reduced ? 99 : 0);
            let stop = null;
            if (!this.reduced)
                this.inView((on) => {
                    stop?.();
                    stop = on ? base.onFrame((t) => paint(Math.floor((t - start) / 100)), root) : null;
                });
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'pixel-status-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.PIXEL_STATES = PIXEL_STATES;
exports.definePixelStatus = definePixelStatus;
exports.pixelFrame = pixelFrame;
exports.pixelState = pixelState;
exports.pixelWord = pixelWord;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/chunks/pixel-status-LS9cUAY4.cjs.map