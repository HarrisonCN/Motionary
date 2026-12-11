'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function definePolaroidPrint(tag = 'usa-polaroid-print') {
    const ctor = base.defineElement(tag, (Base) => class PolaroidPrint extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._api = null;
        }
        static get observedAttributes() {
            return ['develop', 'caption', 'label', 'disabled', 'haptics'];
        }
        get developed() {
            return this._api?.developed() ?? 0;
        }
        snap() {
            this._api?.snap();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            if (!this._source) {
                this._source = [...this.childNodes].filter((n) => n.nodeType === 1 || (n.textContent || '').trim());
                [...this.childNodes].forEach((n) => this.removeChild(n));
            }
            const devMs = Math.max(500, this.num('develop', 6) * 1000);
            const disabled = this.flag('disabled');
            const caption = this.str('caption');
            const root = moments.make('div', 'usa-gadget usa-polaroid');
            const camera = moments.make('button', 'usa-polaroid-camera');
            camera.type = 'button';
            camera.setAttribute('aria-label', this.str('label', 'Take a photo'));
            if (disabled)
                camera.disabled = true;
            camera.append(moments.make('span', 'usa-polaroid-stripe'));
            const flash = moments.make('span', 'usa-polaroid-flash');
            const slot = moments.make('div', 'usa-polaroid-slot');
            const print = moments.make('figure', 'usa-polaroid-print');
            const photo = moments.make('div', 'usa-polaroid-photo');
            this._source.forEach((n) => photo.append(n.cloneNode(true)));
            const fog = moments.make('span', 'usa-polaroid-fog');
            fog.setAttribute('aria-hidden', 'true');
            photo.append(fog);
            const cap = moments.make('figcaption', 'usa-polaroid-caption', caption);
            print.append(photo, cap);
            print.hidden = true;
            slot.append(print);
            const live = moments.make('span', 'usa-gadget-sr');
            live.setAttribute('aria-live', 'polite');
            [flash].forEach((el) => el.setAttribute('aria-hidden', 'true'));
            root.append(flash, camera, slot, live);
            this.append(root);
            let out = 0;
            let dev = 0;
            const draw = () => {
                print.style.setProperty('--out', String(out));
                const l = gadgetKit26.developLook(dev);
                photo.style.setProperty('--fog', String(l.fog));
                photo.style.setProperty('--sat', String(l.sat));
                photo.style.setProperty('--bright', String(l.bright));
                photo.style.setProperty('--warm', String(l.warm));
            };
            draw();
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            let flashTimer = 0;
            const ready = () => {
                dev = 1;
                draw();
                live.textContent = caption || cap.textContent || '';
                microKit16.tick(this, [6, 20, 6]);
                this.emit('developed', { caption });
            };
            // a wave of the print side to side gives the chemistry a nudge
            let boost = 0;
            const snap = () => {
                if (disabled)
                    return;
                stopLoop();
                out = 0;
                dev = 0;
                boost = 0;
                live.textContent = '';
                print.hidden = false;
                print.style.removeProperty('--wig');
                microKit16.tick(this, 12);
                this.emit('snap', {});
                if (this.reduced) {
                    out = 1;
                    return ready();
                }
                root.toggleAttribute('data-flash', false);
                void root.offsetWidth;
                root.toggleAttribute('data-flash', true);
                clearTimeout(flashTimer);
                flashTimer = window.setTimeout(() => root.toggleAttribute('data-flash', false), 400);
                draw();
                let t0 = 0;
                let last = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = last = t;
                    const ms = t - t0;
                    out = gadgetKit26.ejectAt(ms);
                    // it starts developing as it comes out
                    dev = Math.min(1, dev + (t - last) / devMs + boost);
                    boost = 0;
                    last = t;
                    draw();
                    if (out >= 1 && dev >= 1) {
                        stopLoop();
                        ready();
                    }
                }, this);
            };
            const reset = () => {
                stopLoop();
                out = 0;
                dev = 0;
                print.hidden = true;
                live.textContent = '';
                draw();
            };
            this._api = { snap, reset, developed: () => Math.round(dev * 100) / 100 };
            this.listen(camera, 'click', snap);
            let wave = null;
            this.listen(print, 'pointerdown', (e) => {
                if (print.hidden || e.button !== 0)
                    return;
                wave = { x: e.clientX, dir: 0, last: e.clientX };
                print.setPointerCapture?.(e.pointerId);
            });
            this.listen(print, 'pointermove', (e) => {
                if (!wave)
                    return;
                const dx = e.clientX - wave.last;
                if (Math.abs(dx) < 6)
                    return;
                const dir = Math.sign(dx);
                if (wave.dir && dir !== wave.dir && dev < 1)
                    boost += 0.06;
                wave.dir = dir;
                wave.last = e.clientX;
                if (!this.reduced)
                    print.style.setProperty('--wig', `${Math.max(-6, Math.min(6, (e.clientX - wave.x) * 0.08))}deg`);
            });
            const drop = () => {
                wave = null;
                print.style.removeProperty('--wig');
            };
            this.listen(print, 'pointerup', drop);
            this.listen(print, 'pointercancel', drop);
            this.onCleanup(() => {
                stopLoop();
                clearTimeout(flashTimer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePolaroidPrint = definePolaroidPrint;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/polaroid-print.cjs.map