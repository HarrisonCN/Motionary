import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { I as css, x as reelRadius, z as tapeClock, y as reelSpin } from '../chunks/gadget-kit-26-aiZwKISY.js';

function defineCassetteTape(tag = 'usa-cassette-tape') {
    const ctor = defineElement(tag, (Base) => class CassetteTape extends Base {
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
            const root = make('div', 'usa-gadget usa-tape');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Cassette player'));
            const shell = make('div', 'usa-tape-shell');
            shell.setAttribute('aria-hidden', 'true');
            const sticker = make('span', 'usa-tape-sticker');
            const text = make('span', 'usa-tape-text', this.str('text'));
            const side = make('span', 'usa-tape-side', this.str('side', 'A'));
            const win = make('span', 'usa-tape-window');
            const reel = (end) => {
                const r = make('span', 'usa-tape-reel');
                r.setAttribute(`data-${end}`, '');
                const hub = make('span', 'usa-tape-hub');
                r.append(hub);
                win.append(r);
                return { r, hub, spin: 0 };
            };
            const L = reel('l');
            const R = reel('r');
            shell.append(sticker, text, side, win, make('span', 'usa-tape-holes'));
            const bar = make('div', 'usa-tape-bar');
            const rewindBtn = make('button', 'usa-tape-key', '◀◀');
            rewindBtn.type = 'button';
            rewindBtn.setAttribute('aria-label', this.str('rewind-label', 'Rewind'));
            const playBtn = make('button', 'usa-tape-key', '▶');
            playBtn.type = 'button';
            playBtn.setAttribute('aria-label', this.str('play-label', 'Play'));
            playBtn.setAttribute('aria-pressed', 'false');
            const clock = make('span', 'usa-tape-time usa-gadget-mono');
            if (disabled)
                rewindBtn.disabled = playBtn.disabled = true;
            bar.append(rewindBtn, playBtn, clock);
            root.append(shell, bar);
            this.append(root);
            // own time: `base` seconds had played at `since` while `playing`
            let base = 0;
            let since = 0;
            let playing = false;
            let rewinding = false;
            const now = () => (media ? media.currentTime : Math.min(length(), base + (playing ? (performance.now() - since) / 1000 : 0)));
            let shownClock = '';
            const draw = () => {
                const t = now();
                const share = Math.min(1, Math.max(0, t / length()));
                // the window is about a quarter of the shell's width, so a full reel is a little under that
                const w = win.clientWidth || 130;
                const hub = Math.max(8, w * 0.09);
                const full = Math.max(hub + 2, w * 0.2);
                win.style.setProperty('--hub', `${Math.round(hub * 10) / 10}px`);
                L.r.style.setProperty('--r', `${reelRadius(1 - share, hub, full)}px`);
                R.r.style.setProperty('--r', `${reelRadius(share, hub, full)}px`);
                const label = `${tapeClock(t)} / ${tapeClock(length())}`;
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
                loop = onFrame((_t, dt) => {
                    if (!this.reduced) {
                        const s = speed();
                        const step = Math.min(dt, 50);
                        const rl = parseFloat(L.r.style.getPropertyValue('--r')) || 12;
                        const rr = parseFloat(R.r.style.getPropertyValue('--r')) || 12;
                        L.spin = (L.spin + Math.sign(s) * reelSpin(step, rl, Math.abs(s))) % 360;
                        R.spin = (R.spin + Math.sign(s) * reelSpin(step, rr, Math.abs(s))) % 360;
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
                base = t;
                playing = false;
                draw();
                tick(this, [8, 30, 8]);
                this.emit('end', { time: t });
            };
            const play = () => {
                if (disabled || playing)
                    return;
                rewinding = false;
                if (now() >= length() - 0.01) {
                    base = 0;
                    if (media)
                        media.currentTime = 0;
                }
                playing = true;
                since = performance.now();
                if (media)
                    void media.play()?.catch?.(() => undefined);
                else
                    timer = window.setTimeout(end, (length() - base) * 1000);
                spinLoop(() => 40);
                tick(this, 6);
                this.emit('play', { time: Math.round(now() * 100) / 100 });
                draw();
            };
            const pause = () => {
                if (!playing)
                    return;
                base = now();
                playing = false;
                halt();
                if (media && !media.paused)
                    media.pause();
                tick(this, 6);
                this.emit('pause', { time: Math.round(base * 100) / 100 });
                draw();
            };
            const rewind = () => {
                if (disabled)
                    return;
                if (playing)
                    pause();
                rewinding = true;
                const from = now();
                base = from;
                const done = () => {
                    rewinding = false;
                    base = 0;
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
                    base = Math.max(0, base - (Math.min(dt, 50) / 1000) * rate);
                    if (media)
                        media.currentTime = base;
                    if (base <= 0) {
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
    }, { id: 'gadget-kit-26', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineCassetteTape };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.27.0/dist/widgets/cassette-tape.js.map