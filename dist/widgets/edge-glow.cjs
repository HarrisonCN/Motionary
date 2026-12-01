'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var inspiredKit21$1 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-lcIO1POW.cjs');

const STATE_WORDS = { idle: 'idle', listening: 'listening', thinking: 'thinking', speaking: 'speaking' };
function defineEdgeGlow(tag = 'usa-edge-glow') {
    const ctor = base.defineElement(tag, (Base) => class EdgeGlow extends Base {
        constructor() {
            super(...arguments);
            this._state = 'idle';
            this._level = -1;
            this._seen = {};
            this._api = null;
        }
        static get observedAttributes() {
            return ['state', 'level', 'colors', 'fixed', 'label'];
        }
        get state() {
            return this._state;
        }
        set state(v) {
            const s = inspiredKit21$1.parseGlowState(v);
            if (this._api)
                this._api.state(s, true);
            else
                this._state = s;
        }
        get level() {
            return Math.max(0, this._level);
        }
        set level(v) {
            const n = Math.min(1, Math.max(0, Number(v) || 0));
            if (this._api)
                this._api.level(n);
            else
                this._level = n;
        }
        /** `state` and `level` update the running glow in place; the other attributes re-render it. */
        changed(name) {
            if (this._api && name === 'state') {
                this._seen.state = this.getAttribute('state');
                return this._api.state(inspiredKit21$1.parseGlowState(this._seen.state), true);
            }
            if (this._api && name === 'level') {
                this._seen.level = this.getAttribute('level');
                return this._api.level(Math.min(1, Math.max(0, this.num('level', 0))));
            }
            super.changed(name);
        }
        mount() {
            // the attributes win only when they changed: a state or level set as a property survives a re-render
            const sa = this.getAttribute('state');
            if (sa !== this._seen.state) {
                this._seen.state = sa;
                if (sa !== null)
                    this._state = inspiredKit21$1.parseGlowState(this.str('state', 'idle'));
            }
            const la = this.getAttribute('level');
            if (la !== this._seen.level) {
                this._seen.level = la;
                if (la !== null)
                    this._level = Math.min(1, Math.max(0, this.num('level', 0)));
            }
            const colors = inspiredKit21$1.parseColorList(this.getAttribute('colors'), inspiredKit21$1.GLOW_COLORS);
            const label = this.getAttribute('label');
            const root = moments.make('div', 'usa-xk usa-glow');
            root.setAttribute('aria-hidden', 'true');
            root.toggleAttribute('data-fixed', this.flag('fixed'));
            root.style.setProperty('--g-colors', [...colors, colors[0]].join(', '));
            for (const part of ['halo', 'inner', 'ring'])
                root.append(moments.make('span', `usa-glow-${part}`));
            this.append(root);
            let status = null;
            if (label) {
                status = moments.make('span', 'usa-sr');
                status.setAttribute('role', 'status');
                this.append(status);
            }
            let shown = this._level < 0 ? 0 : this._level;
            let stop;
            const rest = () => {
                stop?.();
                stop = undefined;
            };
            const apply = (level) => {
                const look = inspiredKit21$1.glowLook(this._state, level);
                root.dataset.state = this._state;
                root.toggleAttribute('data-level', this._level >= 0);
                root.toggleAttribute('data-still', this.reduced);
                root.style.setProperty('--g-op', String(look.opacity));
                root.style.setProperty('--g-spread', `${look.spread}px`);
                root.style.setProperty('--g-turn', `${look.turn}s`);
                root.style.setProperty('--g-inner', String(look.inner));
                root.style.setProperty('--g-level', String(Math.round(level * 1000) / 1000));
            };
            // the level follows its target like a meter: quick up, slow down
            const follow = () => {
                if (stop)
                    return;
                if (this.reduced) {
                    shown = Math.max(0, this._level);
                    apply(shown);
                    return;
                }
                stop = base.onFrame((_t, dt) => {
                    const target = Math.max(0, this._level);
                    shown = inspiredKit21$1.envelope(shown, target, dt);
                    apply(shown);
                    if (Math.abs(shown - target) < 0.002) {
                        shown = target;
                        apply(shown);
                        rest();
                    }
                }, this);
            };
            const setState = (s, user) => {
                if (s === this._state && root.dataset.state === s)
                    return;
                this._state = s;
                apply(shown);
                if (status)
                    status.textContent = s === 'idle' ? '' : `${label}: ${STATE_WORDS[s]}`;
                if (user)
                    this.emit('change', { state: s });
            };
            this._api = {
                state: setState,
                level: (n) => {
                    this._level = n;
                    follow();
                },
            };
            apply(shown);
            if (status && this._state !== 'idle')
                status.textContent = `${label}: ${STATE_WORDS[this._state]}`;
            this.onCleanup(() => {
                rest();
                root.remove();
                status?.remove();
                this._api = null;
            });
        }
    }, { id: 'inspired-kit-21', text: inspiredKit21.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineEdgeGlow = defineEdgeGlow;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.25.0/dist/widgets/edge-glow.cjs.map