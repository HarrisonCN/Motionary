'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
const FLIGHT = 760;
function definePaperPlane(tag = 'usa-paper-plane') {
    const ctor = base.defineElement(tag, (Base) => class PaperPlane extends Base {
        constructor() {
            super(...arguments);
            this._state = 'idle';
            this._api = null;
        }
        static get observedAttributes() {
            return ['label', 'sending-label', 'sent-label', 'reset', 'manual', 'disabled', 'feel', 'haptics'];
        }
        get state() {
            return this._state;
        }
        send() {
            this._api?.send();
        }
        done() {
            this._api?.done();
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const manual = this.flag('manual');
            const wait = Math.max(0, this.num('reset', 2400));
            const labels = { idle: this.str('label', 'Send'), sending: this.str('sending-label', 'Sending…'), sent: this.str('sent-label', 'Sent') };
            const btn = moments.make('button', 'usa-umk usa-plane');
            btn.type = 'button';
            if (disabled)
                btn.disabled = true;
            const fly = moments.make('span', 'usa-plane-fly');
            const svg = document.createElementNS(SVG, 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('aria-hidden', 'true');
            const body = document.createElementNS(SVG, 'path');
            body.setAttribute('d', 'M2.5 11.2 21 3.2l-5.6 17.4-4.3-6.9z');
            const fold = document.createElementNS(SVG, 'path');
            fold.setAttribute('d', 'M11.1 13.7 21 3.2');
            fold.setAttribute('class', 'usa-plane-fold');
            svg.append(body, fold);
            fly.append(svg);
            const text = moments.make('span', 'usa-plane-text');
            const check = document.createElementNS(SVG, 'svg');
            check.setAttribute('viewBox', '0 0 24 24');
            check.setAttribute('aria-hidden', 'true');
            check.setAttribute('class', 'usa-plane-check');
            const tickPath = document.createElementNS(SVG, 'path');
            tickPath.setAttribute('d', 'M5 12.5 10 17.5 19 7');
            tickPath.setAttribute('pathLength', '1');
            check.append(tickPath);
            const live = moments.make('span', 'usa-plane-live');
            live.setAttribute('aria-live', 'polite');
            btn.append(fly, check, text, live);
            this.append(btn);
            // `in` slides the label and the arriving plane; `c` draws the tick
            const group = microKit16.hostSprings(this, { in: 1, c: 0 }, (v) => {
                btn.style.setProperty('--in', String(Math.round(v.in * 1000) / 1000));
                btn.style.setProperty('--c', String(Math.round(Math.min(1, Math.max(0, v.c)) * 1000) / 1000));
            });
            let stop;
            let timer = 0;
            const halt = () => {
                stop?.();
                stop = undefined;
                clearTimeout(timer);
            };
            const place = (t) => {
                const p = this.reduced ? { x: 0, y: 0, angle: 0, scale: 1, opacity: 1 - t } : momentsKit23.planeFlight(t, Math.max(90, btn.clientWidth * 0.9 || 140));
                fly.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.angle}deg) scale(${p.scale})`;
                fly.style.opacity = String(p.opacity);
            };
            const paint = () => {
                btn.dataset.state = this._state;
                text.textContent = labels[this._state];
                btn.setAttribute('aria-disabled', String(disabled || this._state !== 'idle'));
                btn.setAttribute('aria-label', labels[this._state]);
            };
            const showSent = () => {
                halt();
                this._state = 'sent';
                place(1);
                paint();
                group.jump({ in: 0.6 });
                group.set({ in: 1 }, { spring: 'pop' });
                group.set({ c: 1 }, { spring: 'smooth' });
                live.textContent = labels.sent;
                microKit16.tick(this, [8, 40, 12]);
                this.emit('sent', {});
                if (wait)
                    timer = setTimeout(() => ready(true), wait);
            };
            const ready = (glide) => {
                halt();
                this._state = 'idle';
                paint();
                live.textContent = '';
                group.jump({ c: 0 });
                // at rest the plane's place comes from the style sheet, driven by --in, so a fresh one glides in from the left
                fly.style.transform = '';
                fly.style.opacity = '';
                if (glide && !this.reduced) {
                    group.jump({ in: 0 });
                    group.set({ in: 1 }, { spring: 'gentle' });
                }
                else
                    group.jump({ in: 1 });
            };
            const send = () => {
                if (disabled || this._state !== 'idle')
                    return;
                halt();
                this._state = 'sending';
                paint();
                live.textContent = labels.sending;
                group.set({ in: 0 }, { spring: 'snappy' });
                microKit16.tick(this, 10);
                this.emit('send', {});
                if (this.reduced) {
                    // no flight: the plane is simply gone
                    place(1);
                    if (!manual)
                        showSent();
                    return;
                }
                let t0 = 0;
                stop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const p = Math.min(1, (t - t0) / FLIGHT);
                    place(p);
                    if (p >= 1) {
                        stop?.();
                        stop = undefined;
                        if (!manual)
                            showSent();
                    }
                }, this);
            };
            this._api = {
                send,
                done: () => {
                    if (this._state === 'sending')
                        showSent();
                },
                reset: () => ready(false),
            };
            this.listen(btn, 'click', send);
            if (this._state === 'sent') {
                place(1);
                group.jump({ in: 1, c: 1 });
                if (wait)
                    timer = setTimeout(() => ready(true), wait);
            }
            else {
                // a remount mid-flight starts over ready to send
                this._state = 'idle';
                group.jump({ in: 1, c: 0 });
            }
            paint();
            this.onCleanup(() => {
                halt();
                group.stop();
                btn.remove();
                this._api = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePaperPlane = definePaperPlane;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/paper-plane.cjs.map