'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
function defineElasticString(tag = 'usa-elastic-string') {
    const ctor = base.defineElement(tag, (Base) => class ElasticString extends Base {
        constructor() {
            super(...arguments);
            this._pluck = null;
        }
        static get observedAttributes() {
            return ['label', 'tension', 'max', 'disabled', 'haptics'];
        }
        pluck(strength = 0.7) {
            this._pluck?.(strength);
        }
        mount() {
            const max = Math.min(160, Math.max(10, this.num('max', 60)));
            const freq = momentsKit23.stringFreq(this.num('tension', 1));
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-umk usa-estr');
            root.setAttribute('role', 'button');
            root.setAttribute('aria-label', this.str('label', 'Pluck the string'));
            if (disabled)
                root.setAttribute('aria-disabled', 'true');
            else
                root.tabIndex = 0;
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('class', 'usa-estr-svg');
            const line = document.createElementNS(SVG, 'path');
            line.setAttribute('class', 'usa-estr-line');
            const pins = [0, 1].map(() => {
                const c = document.createElementNS(SVG, 'circle');
                c.setAttribute('class', 'usa-estr-pin');
                c.setAttribute('r', '4');
                return c;
            });
            svg.append(line, ...pins);
            root.append(svg);
            this.append(root);
            let w = 200;
            let h = 120;
            const mid = () => h / 2;
            const layout = () => {
                w = Math.max(40, root.clientWidth || 200);
                h = Math.max(40, root.clientHeight || 120);
                svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
                pins[0].setAttribute('cx', '0');
                pins[1].setAttribute('cx', String(w));
                for (const p of pins)
                    p.setAttribute('cy', String(mid()));
            };
            const flat = () => line.setAttribute('d', momentsKit23.swingPath(w, mid(), 0));
            let stop;
            const still = () => {
                stop?.();
                stop = undefined;
            };
            // let go from `amp` px: swing, dying away; the arch starts where the pull was
            const release = (amp) => {
                still();
                const strength = Math.min(1, Math.abs(amp) / max);
                if (this.reduced || !amp) {
                    flat();
                }
                else {
                    let t0 = 0;
                    stop = base.onFrame((t) => {
                        if (!t0)
                            t0 = t;
                        const a = momentsKit23.stringSwing(amp, t - t0, freq);
                        line.setAttribute('d', momentsKit23.swingPath(w, mid(), a));
                        if (t - t0 > 2200 || (t - t0 > 300 && Math.abs(a) < 0.2 && Math.abs(momentsKit23.stringSwing(amp, t - t0 + 40, freq)) < 0.2)) {
                            still();
                            flat();
                        }
                    }, this);
                }
                if (strength > 0.05)
                    microKit16.tick(this, Math.round(6 + strength * 10));
                this.emit('pluck', { strength: Math.round(strength * 100) / 100 });
            };
            this._pluck = (s) => {
                if (disabled)
                    return;
                const k = Math.min(1, Math.max(0, Number.isFinite(s) ? s : 0.7));
                release(-k * max);
            };
            let drag = null;
            this.listen(root, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                still();
                layout();
                const r = root.getBoundingClientRect();
                drag = { id: e.pointerId, top: r.top, left: r.left, bend: 0, at: 0.5 };
                try {
                    root.setPointerCapture?.(e.pointerId);
                }
                catch {
                    /* not capturable (synthetic event) */
                }
                e.preventDefault();
            });
            this.listen(root, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                drag.at = (e.clientX - drag.left) / w;
                drag.bend = momentsKit23.pluckBend(e.clientY - drag.top - mid(), max);
                line.setAttribute('d', momentsKit23.stringPath(w, mid(), drag.bend, drag.at));
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const { bend } = drag;
                drag = null;
                release(bend);
            };
            this.listen(root, 'pointerup', end);
            this.listen(root, 'pointercancel', end);
            this.listen(root, 'keydown', (e) => {
                if (e.key !== 'Enter' && e.key !== ' ')
                    return;
                e.preventDefault();
                if (!e.repeat)
                    this._pluck?.(0.7);
            });
            layout();
            flat();
            if (typeof ResizeObserver !== 'undefined') {
                // measured on the next frame, so a resize never re-enters the observer's own loop
                let pending = 0;
                const ro = new ResizeObserver(() => {
                    if (pending)
                        return;
                    pending = base.raf(() => {
                        pending = 0;
                        layout();
                        if (!stop && !drag)
                            flat();
                    });
                });
                ro.observe(root);
                this.onCleanup(() => {
                    ro.disconnect();
                    if (pending)
                        base.caf(pending);
                });
            }
            this.onCleanup(() => {
                still();
                root.remove();
                this._pluck = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineElasticString = defineElasticString;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.25.0/dist/widgets/elastic-string.cjs.map