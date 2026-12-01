'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var inspiredKit21$1 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-lcIO1POW.cjs');

function defineAsciiPrint(tag = 'usa-ascii-print') {
    const ctor = base.defineElement(tag, (Base) => class AsciiPrint extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['src', 'scene', 'cols', 'rows', 'ramp', 'invert', 'duration', 'trigger', 'paused', 'label'];
        }
        print() {
            this._api?.print();
        }
        text() {
            return this._api?.text() ?? '';
        }
        mount() {
            const cols = Math.round(Math.min(160, Math.max(16, this.num('cols', 64))));
            const fixedRows = this.getAttribute('rows') !== null ? Math.round(Math.min(200, Math.max(4, this.num('rows', 32)))) : 0;
            const ramp = inspiredKit21$1.parseRamp(this.getAttribute('ramp'));
            const invert = this.flag('invert');
            const duration = Math.min(8000, Math.max(300, this.num('duration', 1800)));
            const trigger = ['view', 'load', 'manual'].includes(this.str('trigger', 'view')) ? this.str('trigger', 'view') : 'view';
            const paused = this.flag('paused');
            const sceneName = inspiredKit21$1.ASCII_SCENES.includes(this.str('scene', 'orb')) ? this.str('scene', 'orb') : 'orb';
            const src = this.str('src').trim();
            const root = moments.make('div', 'usa-xk usa-ascii');
            root.setAttribute('role', 'img');
            root.setAttribute('aria-label', this.str('label', 'ASCII art'));
            root.toggleAttribute('data-invert', invert);
            root.style.setProperty('--usa-ascii-cols', String(cols));
            const pre = moments.make('pre', 'usa-ascii-pre');
            pre.setAttribute('aria-hidden', 'true');
            const head = moments.make('div', 'usa-ascii-head');
            head.setAttribute('aria-hidden', 'true');
            root.append(pre, head);
            this.append(root);
            let rows = fixedRows || inspiredKit21$1.asciiRows(cols, 1);
            // brightness per cell from the image, or null while the built-in scene is shown
            let pixels = null;
            // under reduced motion there is no print: the art is there from the start
            let progress = trigger === 'manual' || this.reduced ? 1 : 0;
            let printing = false;
            let printStart = 0;
            let sceneTime = 0.9;
            let seed = 0;
            let visible = true;
            let last = '';
            let stop;
            const sample = (u, v) => {
                if (pixels) {
                    const x = Math.min(cols - 1, Math.floor(u * cols));
                    const y = Math.min(rows - 1, Math.floor(v * rows));
                    return pixels[y * cols + x] ?? 0;
                }
                // a cell is 0.6 as wide as it is tall: fit the scene's unit square into the grid so the orb stays round
                const w = cols * 0.6;
                const side = Math.min(w, rows);
                return inspiredKit21$1.sceneLuma(sceneName, 0.5 + ((u - 0.5) * w) / side, 0.5 + ((v - 0.5) * rows) / side, sceneTime);
            };
            const draw = () => {
                const frame = inspiredKit21$1.asciiFrame(sample, cols, rows, ramp, progress, seed, invert);
                if (frame !== last)
                    pre.textContent = last = frame;
                const lh = pre.offsetHeight || 0;
                head.style.setProperty('--usa-ascii-head', `${Math.round(inspiredKit21$1.printHead(progress, rows) * lh)}px`);
                root.toggleAttribute('data-printing', printing);
            };
            const moving = () => !pixels && !paused && !this.reduced;
            const rest = () => {
                stop?.();
                stop = undefined;
            };
            const run = () => {
                if (stop || !visible || this.reduced || (!printing && !moving()))
                    return;
                let acc = 0;
                stop = base.onFrame((t, dt) => {
                    if (printing) {
                        if (!printStart)
                            printStart = t;
                        progress = Math.min(1, (t - printStart) / duration);
                        seed = (seed + 1) % 9973;
                        if (progress >= 1) {
                            printing = false;
                            printStart = 0;
                            done();
                        }
                    }
                    if (moving())
                        sceneTime += dt / 1000;
                    // characters change at about 24 frames a second, as a terminal would
                    acc += dt;
                    if (acc >= 41) {
                        acc = 0;
                        draw();
                    }
                    if (!printing && !moving())
                        rest();
                }, this);
            };
            const done = () => {
                progress = 1;
                draw();
                this.emit('complete', { cols, rows });
            };
            const print = () => {
                if (this.reduced) {
                    printing = false;
                    done();
                    return;
                }
                printing = true;
                printStart = 0;
                progress = 0;
                draw();
                rest();
                run();
            };
            let printed = trigger === 'manual';
            // with an image, the print waits for it (or for its failure) so it does not start on the stand-in scene
            let ready = !src || typeof Image === 'undefined';
            let seen = false;
            const begin = () => {
                if (printed || !ready)
                    return;
                printed = true;
                print();
            };
            const settle = () => {
                ready = true;
                if (trigger === 'load' || (trigger === 'view' && seen && visible))
                    begin();
                draw();
                run();
            };
            this.inView((v) => {
                visible = v;
                if (!v)
                    return rest();
                seen = true;
                if (trigger === 'view')
                    begin();
                run();
            });
            const readImage = (img) => {
                const w = img.naturalWidth || img.width;
                const h = img.naturalHeight || img.height;
                if (!w || !h)
                    return false;
                rows = fixedRows || inspiredKit21$1.asciiRows(cols, h / w);
                const canvas = document.createElement('canvas');
                canvas.width = cols;
                canvas.height = rows;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (!ctx)
                    return false;
                try {
                    ctx.drawImage(img, 0, 0, cols, rows);
                    const data = ctx.getImageData(0, 0, cols, rows).data;
                    const out = new Float32Array(cols * rows);
                    for (let i = 0; i < out.length; i++)
                        out[i] = inspiredKit21$1.pixelLuma(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]);
                    pixels = out;
                    return true;
                }
                catch {
                    return false;
                }
            };
            if (src && typeof Image !== 'undefined') {
                const img = new Image();
                img.decoding = 'async';
                if (!/^(data|blob):/.test(src))
                    img.crossOrigin = 'anonymous';
                const onLoad = () => {
                    if (!readImage(img)) {
                        pixels = null;
                        rows = fixedRows || inspiredKit21$1.asciiRows(cols, 1);
                        root.setAttribute('data-fallback', '');
                        console.warn(`[motionary] <${this.localName}>: could not read the pixels of src "${src}" (another origin without CORS, or no canvas); showing scene="${sceneName}" instead.`);
                    }
                    settle();
                };
                const onError = () => {
                    root.setAttribute('data-fallback', '');
                    console.warn(`[motionary] <${this.localName}>: src "${src}" did not load; showing scene="${sceneName}" instead.`);
                    settle();
                };
                this.listen(img, 'load', onLoad, { once: true });
                this.listen(img, 'error', onError, { once: true });
                img.src = src;
            }
            if (trigger === 'load')
                begin();
            this._api = { print, text: () => inspiredKit21$1.asciiFrame(sample, cols, rows, ramp, 1, 0, invert) };
            draw();
            run();
            this.onCleanup(() => {
                rest();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'inspired-kit-21', text: inspiredKit21.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineAsciiPrint = defineAsciiPrint;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/widgets/ascii-print.cjs.map