'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');

var css = ".usa-pb{--pp:0;display:inline-block;position:relative;font:600 16px/1 system-ui,sans-serif}.usa-pb-btn{all:unset;position:relative;display:inline-block;cursor:pointer;border-radius:16px;-webkit-tap-highlight-color:transparent}.usa-pb-btn:focus-visible{outline:2px solid var(--pb-accent,#2f6bff);outline-offset:4px}.usa-pb-face{display:inline-flex;align-items:center;gap:10px;padding:16px 30px;border-radius:16px;background:var(--pb-bg,linear-gradient(180deg,#3b7bff,#2458e8));color:#fff;box-shadow:0 10px 24px -10px rgba(36,88,232,.7),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .2s,filter .3s;filter:saturate(calc(.55 + var(--pp) * .45)) brightness(calc(.92 + var(--pp) * .08))}.usa-pb-btn:active .usa-pb-face{transform:scale(.97)}.usa-pb-ic{width:16px;height:16px;border:2px solid currentColor;border-radius:3px;box-sizing:border-box;position:relative}.usa-pb-ic::after{content:'';position:absolute;left:2px;right:2px;top:-2px;height:5px;border:2px solid currentColor;border-top:0;border-radius:0 0 2px 2px}.usa-pb[data-saved] .usa-pb-ic{border-color:transparent}.usa-pb[data-saved] .usa-pb-ic::after{left:3px;top:1px;width:5px;height:9px;border:solid currentColor;border-width:0 2px 2px 0;border-radius:0;transform:rotate(45deg)}.usa-pb-film{position:absolute;inset:-3px;border-radius:18px;touch-action:none;background:linear-gradient(115deg,rgba(255,255,255,.5),rgba(255,255,255,.14) 40%,rgba(255,255,255,.32) 62%,rgba(255,255,255,.1));box-shadow:inset 0 0 0 1px rgba(255,255,255,.55),0 1px 2px rgba(0,0,0,.08);backdrop-filter:blur(.6px);clip-path:polygon(0 0,calc(100% - 22px - var(--pp) * 140%) 0,100% calc(22px + var(--pp) * 340%),100% 100%,0 100%);opacity:calc(1 - var(--pp) * var(--pp))}.usa-pb-shine{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);background-size:260% 100%;animation:usa-pb-shine 5.5s ease-in-out infinite}.usa-pb-corner{position:absolute;top:0;right:0;width:calc(26px + var(--pp) * 120%);aspect-ratio:1;transform-origin:100% 0;transform:translate(calc(var(--pp) * -60%),calc(var(--pp) * 30%)) rotate(calc(var(--pp) * -24deg));background:linear-gradient(225deg,transparent 49%,rgba(255,255,255,.95) 50%,rgba(226,232,245,.9) 70%,rgba(190,200,222,.85));filter:drop-shadow(-3px 4px 4px rgba(0,0,0,.18));border-radius:0 0 0 30%;cursor:grab}.usa-pb[data-peeled] .usa-pb-film{pointer-events:none}@keyframes usa-pb-shine{0%,100%{background-position:120% 0}50%{background-position:-20% 0}}@media (prefers-reduced-motion:reduce){.usa-pb-shine{animation:none}.usa-pb-corner{transform:none}.usa-pb-film{clip-path:none;opacity:calc(1 - var(--pp))}}";

function definePeelButton(tag = 'usa-peel-button') {
    const ctor = base.defineElement(tag, (Base) => class PeelButton extends Base {
        constructor() {
            super(...arguments);
            this._reset = null;
        }
        static get observedAttributes() {
            return ['label', 'done-label', 'peeled', 'haptics'];
        }
        reset() {
            this._reset?.();
        }
        mount() {
            const label = this.str('label', 'Save');
            const doneLabel = this.str('done-label', 'Saved');
            const root = moments.make('span', 'usa-pb');
            const b = moments.make('button', 'usa-pb-btn');
            b.type = 'button';
            const face = moments.make('span', 'usa-pb-face');
            const text = moments.make('span', 'usa-pb-text', label);
            face.append(moments.make('span', 'usa-pb-ic'), text);
            const film = moments.make('span', 'usa-pb-film');
            film.setAttribute('aria-hidden', 'true');
            film.append(moments.make('span', 'usa-pb-shine'), moments.make('span', 'usa-pb-corner'));
            b.append(face, film);
            root.append(b);
            this.append(root);
            let peeled = this.flag('peeled');
            let p = peeled ? 1 : 0;
            let stop = null;
            let saved;
            const set = (v) => {
                p = Math.max(0, Math.min(1, v));
                root.style.setProperty('--pp', p.toFixed(3));
            };
            const sync = () => {
                root.toggleAttribute('data-peeled', peeled);
                b.setAttribute('aria-label', peeled ? label : `${label} (in its wrapping, press to unwrap)`);
            };
            set(p);
            sync();
            const finish = () => {
                stop?.();
                stop = null;
                if (this.reduced) {
                    set(1);
                }
                else {
                    const from = p;
                    let t0 = -1;
                    stop = base.onFrame((t) => {
                        if (t0 < 0)
                            t0 = t;
                        const k = Math.min(1, (t - t0) / 520);
                        set(from + (1 - from) * (1 - Math.pow(1 - k, 3)));
                        if (k >= 1) {
                            stop?.();
                            stop = null;
                        }
                    }, root);
                }
                peeled = true;
                sync();
                microKit16.tick(this, [6, 30, 10]);
                this.emit('peel', {});
            };
            const back = () => {
                stop?.();
                stop = null;
                let t0 = -1;
                const from = p;
                if (this.reduced)
                    return set(0);
                stop = base.onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    const k = Math.min(1, (t - t0) / 260);
                    set(from * (1 - k));
                    if (k >= 1) {
                        stop?.();
                        stop = null;
                    }
                }, root);
            };
            // drag the lifted corner
            let skip = false;
            let drag = null;
            this.listen(film, 'pointerdown', (e) => {
                if (peeled)
                    return;
                const r = b.getBoundingClientRect();
                drag = { x: e.clientX, y: e.clientY, w: Math.max(40, r.width), moved: false };
                film.setPointerCapture?.(e.pointerId);
            });
            this.listen(film, 'pointermove', (e) => {
                if (!drag)
                    return;
                const d = (drag.x - e.clientX + (e.clientY - drag.y) * 0.6) / drag.w;
                if (Math.abs(d) > 0.03)
                    drag.moved = true;
                set(Math.max(0, d) * 0.9);
            });
            const release = () => {
                if (!drag)
                    return;
                const moved = drag.moved;
                drag = null;
                if (!moved)
                    return;
                skip = true;
                if (p > 0.32)
                    finish();
                else
                    back();
            };
            this.listen(film, 'pointerup', release);
            this.listen(film, 'pointercancel', release);
            this.listen(b, 'click', (e) => {
                if (skip) {
                    skip = false;
                    return void e.preventDefault();
                }
                if (!peeled)
                    return finish();
                text.textContent = doneLabel;
                root.setAttribute('data-saved', '');
                microKit16.tick(this, 8);
                this.emit('press', { label });
                clearTimeout(saved);
                saved = setTimeout(() => {
                    text.textContent = label;
                    root.removeAttribute('data-saved');
                }, 1600);
            });
            this._reset = () => {
                stop?.();
                stop = null;
                clearTimeout(saved);
                peeled = false;
                text.textContent = label;
                root.removeAttribute('data-saved');
                set(0);
                sync();
            };
            this.onCleanup(() => {
                stop?.();
                clearTimeout(saved);
                this._reset = null;
                root.remove();
            });
        }
    }, { id: 'peel-button-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePeelButton = definePeelButton;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/peel-button.cjs.map