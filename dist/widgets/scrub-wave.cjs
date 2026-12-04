'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

const media = (host) => {
    const id = host.getAttribute('for');
    const el = id ? host.ownerDocument.getElementById(id) : null;
    return el && typeof el.play === 'function' && 'currentTime' in el ? el : null;
};
function defineScrubWave(tag = 'usa-scrub-wave') {
    const ctor = base.defineElement(tag, (Base) => class ScrubWave extends Base {
        constructor() {
            super(...arguments);
            this._value = 0;
            this._playing = false;
            this._api = null;
        }
        static get observedAttributes() {
            return ['for', 'duration', 'value', 'bars', 'peaks', 'seed', 'label', 'play-label', 'pause-label', 'disabled', 'feel', 'haptics'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            const n = Number(v);
            if (this._api)
                this._api.seek(Number.isFinite(n) ? n : 0, false);
            else
                this._value = Number.isFinite(n) ? Math.max(0, n) : 0;
        }
        get duration() {
            return this._api ? this._api.dur() : Math.max(0, this.num('duration', 30));
        }
        get playing() {
            return this._playing;
        }
        play() {
            this._api?.play(true);
        }
        pause() {
            this._api?.play(false);
        }
        /** `value` seeks in place; the other attributes re-render. */
        changed(name) {
            if (this._api && name === 'value') {
                const v = this.getAttribute('value');
                if (v === this._seen)
                    return;
                this._seen = v;
                return this._api.seek(this.num('value', 0), false);
            }
            super.changed(name);
        }
        mount() {
            const attr = this.getAttribute('value');
            if (attr !== this._seen) {
                this._seen = attr;
                this._value = Math.max(0, this.num('value', 0));
            }
            const disabled = this.flag('disabled');
            const m = media(this);
            const count = Math.min(200, Math.max(8, Math.floor(this.num('bars', 48))));
            const given = momentsKit23.parsePeaks(this.getAttribute('peaks'));
            const peaks = given ?? momentsKit23.wavePeaks(count, this.num('seed', 1));
            const playLabel = this.str('play-label', 'Play');
            const pauseLabel = this.str('pause-label', 'Pause');
            const dur = () => {
                const d = m && Number.isFinite(m.duration) && m.duration > 0 ? m.duration : this.num('duration', 30);
                return Math.max(0.001, d);
            };
            const root = moments.make('div', 'usa-umk usa-scrub');
            const btn = moments.make('button', 'usa-scrub-play');
            btn.type = 'button';
            btn.disabled = disabled;
            btn.setAttribute('aria-label', playLabel);
            btn.append(moments.make('span', 'usa-scrub-icon'));
            const wave = moments.make('div', 'usa-scrub-wave');
            wave.setAttribute('role', 'slider');
            wave.setAttribute('aria-label', this.str('label', 'Seek'));
            wave.setAttribute('aria-valuemin', '0');
            if (disabled)
                wave.setAttribute('aria-disabled', 'true');
            else
                wave.tabIndex = 0;
            const bars = peaks.map((h) => {
                const b = moments.make('span', 'usa-scrub-bar');
                b.style.setProperty('--h', String(h));
                wave.append(b);
                return b;
            });
            const time = moments.make('span', 'usa-scrub-time');
            time.setAttribute('aria-hidden', 'true');
            root.append(btn, wave, time);
            this.append(root);
            // where the pointer is over the wave (0–1), or null; springs make the swell ease in and out
            let at = null;
            const group = microKit16.hostSprings(this, { s: 0, a: 0 }, (v) => {
                const k = this.reduced ? 0 : v.s;
                bars.forEach((b, i) => b.style.setProperty('--s', String(Math.round(momentsKit23.swell(i, bars.length, v.a, 4) * k * 100) / 100)));
            });
            group.jump({ s: 0, a: 0 });
            const paint = () => {
                const d = dur();
                const f = Math.min(1, Math.max(0, this._value / d));
                const played = Math.round(f * bars.length);
                bars.forEach((b, i) => b.toggleAttribute('data-on', i < played));
                root.style.setProperty('--f', String(Math.round(f * 1000) / 1000));
                wave.setAttribute('aria-valuemax', String(Math.round(d * 100) / 100));
                wave.setAttribute('aria-valuenow', String(Math.round(this._value * 100) / 100));
                wave.setAttribute('aria-valuetext', `${momentsKit23.clockTime(this._value)} of ${momentsKit23.clockTime(d)}`);
                time.textContent = `${momentsKit23.clockTime(this._value)} / ${momentsKit23.clockTime(d)}`;
                btn.setAttribute('aria-pressed', String(this._playing));
                btn.setAttribute('aria-label', this._playing ? pauseLabel : playLabel);
                root.toggleAttribute('data-playing', this._playing);
            };
            let stop;
            const halt = () => {
                stop?.();
                stop = undefined;
            };
            const seek = (t, user) => {
                const v = Math.min(dur(), Math.max(0, Number.isFinite(t) ? t : 0));
                this._value = v;
                if (m && Math.abs(m.currentTime - v) > 0.05) {
                    try {
                        m.currentTime = v;
                    }
                    catch {
                        /* not seekable yet */
                    }
                }
                paint();
                if (user)
                    this.emit('seek', { time: Math.round(v * 100) / 100 });
            };
            const run = () => {
                halt();
                let last = 0;
                stop = base.onFrame((t) => {
                    if (m) {
                        this._value = m.currentTime;
                    }
                    else {
                        const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
                        this._value = Math.min(dur(), this._value + dt);
                    }
                    last = t;
                    paint();
                    if (!m && this._value >= dur()) {
                        setPlaying(false, false);
                        this.emit('ended', {});
                    }
                }, this);
            };
            const setPlaying = (on, user) => {
                if (on === this._playing)
                    return;
                if (on && !m && this._value >= dur())
                    this._value = 0;
                this._playing = on;
                if (m) {
                    if (on) {
                        const p = m.play();
                        if (p && typeof p.catch === 'function') {
                            p.catch(() => {
                                if (this._playing)
                                    setPlaying(false, false);
                            });
                        }
                    }
                    else if (!m.paused)
                        m.pause();
                }
                if (on)
                    run();
                else
                    halt();
                paint();
                if (user)
                    microKit16.tick(this, 8);
                this.emit('play', { playing: on });
            };
            this._api = { seek, play: (on) => !disabled && setPlaying(on, false), dur };
            if (m) {
                // the media can be played, paused or seeked by its own controls too
                this.listen(m, 'play', () => setPlaying(true, false));
                this.listen(m, 'pause', () => setPlaying(false, false));
                this.listen(m, 'ended', () => this.emit('ended', {}));
                this.listen(m, 'loadedmetadata', paint);
                this.listen(m, 'timeupdate', () => {
                    if (!this._playing && !drag) {
                        this._value = m.currentTime;
                        paint();
                    }
                });
                if (this._value && Math.abs(m.currentTime - this._value) > 0.05)
                    seek(this._value, false);
                else
                    this._value = m.currentTime || this._value;
            }
            this.listen(btn, 'click', () => setPlaying(!this._playing, true));
            const pos = (e) => {
                const r = wave.getBoundingClientRect();
                return r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0;
            };
            const hover = (f) => {
                at = f;
                if (f === null)
                    group.set({ s: 0 }, { spring: 'smooth' });
                else {
                    if (group.get('s') < 0.05)
                        group.jump({ a: f });
                    group.set({ s: 1, a: f }, { spring: 'snappy' });
                }
            };
            let drag = null;
            this.listen(wave, 'pointerdown', (e) => {
                if (disabled || (e.pointerType === 'mouse' && e.button !== 0))
                    return;
                drag = { id: e.pointerId, was: this._playing };
                try {
                    wave.setPointerCapture?.(e.pointerId);
                }
                catch {
                    /* synthetic event */
                }
                if (this._playing && !m)
                    halt();
                const f = pos(e);
                hover(f);
                seek(f * dur(), false);
                e.preventDefault();
            });
            this.listen(wave, 'pointermove', (e) => {
                if (disabled)
                    return;
                const f = pos(e);
                if (drag && e.pointerId === drag.id)
                    seek(f * dur(), false);
                if (e.pointerType !== 'touch' || drag)
                    hover(f);
            });
            const end = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const d = drag;
                drag = null;
                if (d.was && !m && this._playing)
                    run();
                microKit16.tick(this, 6);
                this.emit('seek', { time: Math.round(this._value * 100) / 100 });
                if (e.pointerType === 'touch')
                    hover(null);
            };
            this.listen(wave, 'pointerup', end);
            this.listen(wave, 'pointercancel', end);
            this.listen(wave, 'pointerleave', () => {
                if (!drag && at !== null)
                    hover(null);
            });
            this.listen(wave, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = dur();
                const to = {
                    ArrowLeft: this._value - 1,
                    ArrowDown: this._value - 1,
                    ArrowRight: this._value + 1,
                    ArrowUp: this._value + 1,
                    PageDown: this._value - d / 10,
                    PageUp: this._value + d / 10,
                    Home: 0,
                    End: d,
                };
                if (!(e.key in to))
                    return;
                e.preventDefault();
                seek(to[e.key], true);
            });
            paint();
            if (this._playing)
                run();
            this.onCleanup(() => {
                halt();
                group.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineScrubWave = defineScrubWave;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/scrub-wave.cjs.map