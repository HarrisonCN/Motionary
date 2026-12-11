import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { e as loopDelay } from '../chunks/line-loops-18-COCM0JU6.js';

var css = "@property --fe-a{syntax:'<angle>';inherits:false;initial-value:0deg}.usa-fe{position:relative;display:block;border-radius:var(--fe-r);isolation:isolate}.usa-fe-body{position:relative;z-index:1;border-radius:inherit}.usa-fe-ring,.usa-fe-bloom{position:absolute;inset:calc(var(--fe-w) * -1);border-radius:calc(var(--fe-r) + var(--fe-w));background:conic-gradient(from var(--fe-a),var(--fe-colors));pointer-events:none;transition:opacity .8s;animation:usa-fe-turn 5.5s linear var(--bd,0ms) infinite}.usa-fe-ring{z-index:2;padding:var(--fe-w);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}.usa-fe-bloom{z-index:0;filter:blur(18px);opacity:calc(var(--fe-glow) * .9);animation:usa-fe-turn 5.5s linear var(--bd,0ms) infinite,usa-fe-breathe 5.5s ease-in-out var(--bd,0ms) infinite}.usa-fe[data-idle] .usa-fe-ring,.usa-fe[data-idle] .usa-fe-bloom{opacity:0}.usa-fe[data-still] .usa-fe-ring,.usa-fe[data-still] .usa-fe-bloom{animation:none}@keyframes usa-fe-turn{to{--fe-a:360deg}}@keyframes usa-fe-breathe{0%,100%{opacity:calc(var(--fe-glow) * .55);transform:scale(.995)}50%{opacity:calc(var(--fe-glow) * 1);transform:scale(1.012)}}@media (prefers-reduced-motion:reduce){.usa-fe-ring,.usa-fe-bloom{animation:none !important}}";

function defineFlowEdge(tag = 'usa-flow-edge') {
    const ctor = defineElement(tag, (Base) => class FlowEdge extends Base {
        constructor() {
            super(...arguments);
            this._root = null;
        }
        static get observedAttributes() {
            return ['idle', 'radius', 'width', 'glow', 'colors'];
        }
        changed(name) {
            if (name === 'idle' && this._root)
                return void this._root.toggleAttribute('data-idle', this.flag('idle'));
            super.changed(name);
        }
        mount() {
            const root = make('div', 'usa-fe');
            const own = Array.from(this.childNodes);
            const body = make('div', 'usa-fe-body');
            body.append(...own);
            const colors = this.str('colors', '#a78bfa|#60a5fa|#5eead4|#fdba74|#f472b6').split('|').map((c) => c.trim()).filter(Boolean);
            const stops = [...colors, colors[0]].join(', ');
            root.style.setProperty('--fe-colors', stops);
            root.style.setProperty('--fe-r', `${Math.max(0, this.num('radius', 22))}px`);
            root.style.setProperty('--fe-w', `${Math.max(1, Math.min(8, this.num('width', 2)))}px`);
            root.style.setProperty('--fe-glow', String(Math.max(0, Math.min(1, this.num('glow', 0.6)))));
            root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            root.toggleAttribute('data-idle', this.flag('idle'));
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            const ring = make('span', 'usa-fe-ring');
            const bloom = make('span', 'usa-fe-bloom');
            ring.setAttribute('aria-hidden', 'true');
            bloom.setAttribute('aria-hidden', 'true');
            root.append(bloom, ring, body);
            this.append(root);
            this._root = root;
            this.onCleanup(() => {
                this._root = null;
                // hand the content back so a re-mount (attribute change) keeps it
                this.append(...Array.from(body.childNodes));
                root.remove();
            });
        }
    }, { id: 'flow-edge-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFlowEdge };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/flow-edge.js.map