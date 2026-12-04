'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var flingKit19 = require('../chunks/fling-kit-19-Dn1Z-N7u.cjs');
var inspiredKit21$1 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-lcIO1POW.cjs');

function defineDitherGradient(tag = 'usa-dither-gradient') {
    const ctor = base.defineElement(tag, (Base) => class DitherGradient extends Base {
        constructor() {
            super(...arguments);
            this._redraw = null;
        }
        static get observedAttributes() {
            return ['colors', 'shape', 'angle', 'pixel', 'matrix', 'speed', 'paused', 'label'];
        }
        redraw() {
            this._redraw?.();
        }
        mount() {
            const colors = inspiredKit21$1.parseColorList(this.getAttribute('colors'));
            const shape = inspiredKit21$1.DITHER_SHAPES.includes(this.str('shape', 'linear')) ? this.str('shape', 'linear') : 'linear';
            const angle = this.num('angle', 160);
            const pixel = Math.round(Math.min(24, Math.max(1, this.num('pixel', 4))));
            const size = this.num('matrix', 4) >= 8 ? 8 : this.num('matrix', 4) >= 4 ? 4 : 2;
            const speed = Math.min(3, Math.max(0, this.num('speed', 0.35)));
            const paused = this.flag('paused');
            const label = this.getAttribute('label');
            const canvas = moments.make('canvas', 'usa-xk usa-dither');
            if (label) {
                canvas.setAttribute('role', 'img');
                canvas.setAttribute('aria-label', label);
            }
            else
                canvas.setAttribute('aria-hidden', 'true');
            this.prepend(canvas);
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                // no canvas (old engines, some test DOMs): the same colours as a smooth gradient
                const stops = colors.join(', ');
                this.style.backgroundImage =
                    shape === 'radial' ? `radial-gradient(circle, ${stops})` : shape === 'conic' ? `conic-gradient(from ${angle}deg, ${stops}, ${colors[0]})` : `linear-gradient(${angle}deg, ${stops})`;
                this.setAttribute('data-fallback', '');
                this._redraw = () => undefined;
                this.onCleanup(() => {
                    canvas.remove();
                    this.style.backgroundImage = '';
                    this.removeAttribute('data-fallback');
                    this._redraw = null;
                });
                return;
            }
            // the browser resolves any CSS colour (names, hsl(), oklch() …) through fillStyle; parseRgb reads the result
            const rgb = colors.map((c) => {
                ctx.fillStyle = '#000';
                ctx.fillStyle = c;
                const hex = String(ctx.fillStyle);
                return inspiredKit21$1.parseRgb(hex) ?? inspiredKit21$1.parseRgb(c) ?? [0, 0, 0];
            });
            const matrix = inspiredKit21$1.bayerMatrix(size);
            let image = null;
            let w = 0;
            let h = 0;
            let phase = 0;
            const paint = () => {
                if (!image)
                    return;
                const d = image.data;
                for (let y = 0; y < h; y++)
                    for (let x = 0; x < w; x++) {
                        const t = inspiredKit21$1.gradientAt(shape, x + 0.5, y + 0.5, w, h, angle, phase);
                        const c = rgb[inspiredKit21$1.ditherPick(t, rgb.length, matrix[(y % size) * size + (x % size)])];
                        const i = (y * w + x) * 4;
                        d[i] = c[0];
                        d[i + 1] = c[1];
                        d[i + 2] = c[2];
                        d[i + 3] = 255;
                    }
                ctx.putImageData(image, 0, 0);
            };
            const fit = () => {
                // at most 320 × 320 dither pixels: a big hero gets bigger pixels instead of a slower frame
                const cw = Math.max(1, Math.ceil((this.clientWidth || 320) / pixel));
                const ch = Math.max(1, Math.ceil((this.clientHeight || 180) / pixel));
                const k = Math.max(1, Math.max(cw, ch) / 320);
                const nw = Math.max(1, Math.round(cw / k));
                const nh = Math.max(1, Math.round(ch / k));
                if (nw === w && nh === h && image)
                    return;
                w = canvas.width = nw;
                h = canvas.height = nh;
                image = ctx.createImageData(w, h);
                paint();
            };
            const resize = flingKit19.frameOnce(fit, this);
            this.onCleanup(resize.cancel);
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => resize.ask());
                ro.observe(this);
                this.onCleanup(() => ro.disconnect());
            }
            fit();
            let stop;
            const rest = () => {
                stop?.();
                stop = undefined;
            };
            const run = () => {
                if (stop || this.reduced || paused || !speed)
                    return;
                let acc = 0;
                stop = base.onFrame((_t, dt) => {
                    phase += (dt / 1000) * speed * 0.25;
                    // a dither field reads as pixel art: about 20 updates a second is plenty and keeps it cheap
                    acc += dt;
                    if (acc < 50)
                        return;
                    acc = 0;
                    paint();
                }, this);
            };
            this.inView((v) => (v ? run() : rest()));
            this._redraw = () => {
                w = h = 0;
                fit();
            };
            this.onCleanup(() => {
                rest();
                canvas.remove();
                this._redraw = null;
            });
        }
    }, { id: 'inspired-kit-21', text: inspiredKit21.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDitherGradient = defineDitherGradient;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/dither-gradient.cjs.map