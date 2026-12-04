'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');

function defineCassetteTape(tag = 'usa-cassette-tape') {
    const ctor = base.defineElement(tag, (Base) => class CassetteTape extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['duration', 'for', 'text', 'side', 'label', 'play-label', 'rewind-label', 'disabled', 'haptics'];
        }
        get playing() {
            return this._api?.playing() ?? false;
        }
        get time() {
            return this._api?.time() ?? 0;
        }
        play() {
            this._api?.play();
        }
        pause() {
            this._api?.pause();
        }
        rewind() {
            this._api?.rewind();
        }
        mount() {
            const disabled = this.flag('disabled');
            const forId = this.str('for');
            const found = forId ? document.getElementById(forId) : null;
            const media = found instanceof HTMLMediaElement ? found : null;
            const dur = Math.max(1, this.num('duration', 90));
            const length = () => (media && Number.isFinite(media.duration) && media.duration > 0 ? media.duration : dur);
            const root = moments.make('div', 'usa-gadget usa-tape');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Cassette player'));
            const shell = moments.make('div', 'usa-tape-shell');
            shell.setAttribute('aria-hidden', 'true');
            const sticker = moments.make('span', 'usa-tape-sticker');
            const text = moments.make('span', 'usa-tape-text', this.str('text'));
            const side = moments.make('span', 'usa-tape-side', this.str('side', 'A'));
            const win = moments.make('span', 'usa-tape-window');
            const reel = (end) => {
                const r = moments.make('span', 'usa-tape-reel');
                r.setAttribute(`data-${end}`, '');
                const hub = moments.make('span', 'usa-tape-hub');
                r.append(hub);
                win.append(r);
                return { r, hub, spin: 0 };
            };
            const L = reel('l');
            const R = reel('r');
            shell.append(sticker, text, side, win, moments.make('span', 'usa-tape-holes'));
            const bar = moments.make('div', 'usa-tape-bar');
            const rewindBtn = moments.make('button', 'usa-tape-key', '◀◀');
            rewindBtn.type = 'button';
            rewindBtn.setAttribute('aria-label', this.str('rewind-label', 'Rewind'));
            const playBtn = moments.make('button', 'usa-tape-key', '▶');
            playBtn.type = 'button';
            playBtn.setAttribute('aria-label', this.str('play-label', 'Play'));
            playBtn.setAttribute('aria-pressed', 'false');
            const clock = moments.make('span', 'usa-tape-time usa-gadget-mono');
            if (disabled)
                rewindBtn.disabled = playBtn.disabled = true;
            bar.append(rewindBtn, playBtn, clock);
            root.append(shell, bar);
            this.append(root);
            // own time: `base` seconds had played at `since` while `playing`
            let base$1 = 0;
            let since = 0;
            let playing = false;
            let rewinding = false;
            const now = () => (media ? media.currentTime : Math.min(length(), base$1 + (playing ? (performance.now() - since) / 1000 : 0)));
            let shownClock = '';
            const draw = () => {
                const t = now();
                const share = Math.min(1, Math.max(0, t / length()));
                // the window is about a quarter of the shell's width, so a full reel is a little under that
                const w = win.clientWidth || 130;
                const hub = Math.max(8, w * 0.09);
                const full = Math.max(hub + 2, w * 0.2);
                win.style.setProperty('--hub', `${Math.round(hub * 10) / 10}px`);
                L.r.style.setProperty('--r', `${gadgetKit26.reelRadius(1 - share, hub, full)}px`);
                R.r.style.setProperty('--r', `${gadgetKit26.reelRadius(share, hub, full)}px`);
                const label = `${gadgetKit26.tapeClock(t)} / ${gadgetKit26.tapeClock(length())}`;
                if (label !== shownClock)
                    clock.textContent = shownClock = label;
                playBtn.textContent = playing ? '❚❚' : '▶';
                playBtn.setAttribute('aria-pressed', String(playing));
                root.toggleAttribute('data-playing', playing);
            };
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            // the reels turn with the tape: speed is how fast the tape runs, in px a second (negative winds back)
            const spinLoop = (speed, onFrameDone) => {
                stopLoop();
                loop = base.onFrame((_t, dt) => {
                    if (!this.reduced) {
                        const s = speed();
                        const step = Math.min(dt, 50);
                        const rl = parseFloat(L.r.style.getPropertyValue('--r')) || 12;
                        const rr = parseFloat(R.r.style.getPropertyValue('--r')) || 12;
                        L.spin = (L.spin + Math.sign(s) * gadgetKit26.reelSpin(step, rl, Math.abs(s))) % 360;
                        R.spin = (R.spin + Math.sign(s) * gadgetKit26.reelSpin(step, rr, Math.abs(s))) % 360;
                        L.hub.style.setProperty('--spin', `${Math.round(L.spin)}deg`);
                        R.hub.style.setProperty('--spin', `${Math.round(R.spin)}deg`);
                    }
                    if (onFrameDone?.(dt))
                        stopLoop();
                    draw();
                }, this);
            };
            let timer = 0;
            const halt = () => {
                stopLoop();
                if (timer)
                    clearTimeout(timer);
                timer = 0;
            };
            const end = () => {
                const t = length();
                halt();
                base$1 = t;
                playing = false;
                draw();
                microKit16.tick(this, [8, 30, 8]);
                this.emit('end', { time: t });
            };
            const play = () => {
                if (disabled || playing)
                    return;
                rewinding = false;
                if (now() >= length() - 0.01) {
                    base$1 = 0;
                    if (media)
                        media.currentTime = 0;
                }
                playing = true;
                since = performance.now();
                if (media)
                    void media.play()?.catch?.(() => undefined);
                else
                    timer = window.setTimeout(end, (length() - base$1) * 1000);
                spinLoop(() => 40);
                microKit16.tick(this, 6);
                this.emit('play', { time: Math.round(now() * 100) / 100 });
                draw();
            };
            const pause = () => {
                if (!playing)
                    return;
                base$1 = now();
                playing = false;
                halt();
                if (media && !media.paused)
                    media.pause();
                microKit16.tick(this, 6);
                this.emit('pause', { time: Math.round(base$1 * 100) / 100 });
                draw();
            };
            const rewind = () => {
                if (disabled)
                    return;
                if (playing)
                    pause();
                rewinding = true;
                const from = now();
                base$1 = from;
                const done = () => {
                    rewinding = false;
                    base$1 = 0;
                    if (media)
                        media.currentTime = 0;
                    draw();
                    this.emit('rewind', {});
                };
                if (this.reduced || from <= 0)
                    return done();
                // it winds back fast: never more than about a second and a half
                const rate = Math.max(8, from / 1.5);
                spinLoop(() => -40 * 8, (dt) => {
                    if (!rewinding)
                        return true;
                    base$1 = Math.max(0, base$1 - (Math.min(dt, 50) / 1000) * rate);
                    if (media)
                        media.currentTime = base$1;
                    if (base$1 <= 0) {
                        done();
                        return true;
                    }
                    return false;
                });
            };
            this._api = { play, pause, rewind, playing: () => playing, time: () => Math.round(now() * 100) / 100 };
            this.listen(playBtn, 'click', () => (playing ? pause() : play()));
            this.listen(rewindBtn, 'click', rewind);
            if (media) {
                // the media can be played or paused from elsewhere too
                this.listen(media, 'play', () => !playing && play());
                this.listen(media, 'pause', () => playing && !media.ended && pause());
                this.listen(media, 'ended', () => playing && end());
                this.listen(media, 'loadedmetadata', draw);
                this.listen(media, 'timeupdate', () => !playing && draw());
            }
            draw();
            this.onCleanup(() => {
                halt();
                rewinding = false;
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineCassetteTape = defineCassetteTape;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.30.0/dist/widgets/cassette-tape.cjs.map