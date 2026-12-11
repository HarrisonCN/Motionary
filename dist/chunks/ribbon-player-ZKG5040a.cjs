'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var lineLoops18 = require('./line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-gp{position:relative;display:grid;place-items:center;width:min(100%,360px);aspect-ratio:4 / 5;border-radius:32px;overflow:hidden;background:#0c0b14;font:500 13px/1.3 system-ui,sans-serif;color:#fff;isolation:isolate}.usa-gp-ribbon{position:absolute;inset:-20%;filter:blur(26px) saturate(1.3)}.usa-gp-ribbon i{position:absolute;left:10%;width:90%;height:24%;border-radius:50%;background:linear-gradient(90deg,#7c3aed,#ec4899,#f59e0b);transform-origin:50% 50%;animation:usa-gp-flow 11s ease-in-out var(--bd,0ms) infinite;opacity:.85}.usa-gp-ribbon i:nth-child(1){top:22%}.usa-gp-ribbon i:nth-child(2){top:44%;background:linear-gradient(90deg,#22d3ee,#6366f1,#a855f7);animation-delay:calc(var(--bd,0ms) - 3.6s);animation-direction:reverse}.usa-gp-ribbon i:nth-child(3){top:64%;background:linear-gradient(90deg,#f97316,#f43f5e,#8b5cf6);animation-delay:calc(var(--bd,0ms) - 7.3s)}.usa-gp[data-playing] .usa-gp-ribbon i{animation-duration:5.5s}.usa-gp[data-still] .usa-gp-ribbon i{animation:none}.usa-gp-card{position:relative;width:82%;display:grid;gap:12px;padding:18px;box-sizing:border-box;border-radius:26px;background:rgba(255,255,255,.12);backdrop-filter:blur(22px) saturate(1.6);-webkit-backdrop-filter:blur(22px) saturate(1.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 0 0 1px rgba(255,255,255,.16),0 24px 50px -20px rgba(0,0,0,.6)}.usa-gp-art{aspect-ratio:1;border-radius:18px;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.5),transparent 40%),conic-gradient(from 200deg,#7c3aed,#ec4899,#f59e0b,#22d3ee,#7c3aed);box-shadow:0 14px 30px -14px rgba(0,0,0,.6)}.usa-gp-meta{display:grid;gap:2px}.usa-gp-meta b{font-size:16px;font-weight:650}.usa-gp-meta span{opacity:.7}.usa-gp-scrub{--k:0;-webkit-appearance:none;appearance:none;width:100%;height:4px;margin:0;border-radius:2px;background:linear-gradient(90deg,#fff calc(var(--k) * 100%),rgba(255,255,255,.25) 0);cursor:pointer}.usa-gp-scrub::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}.usa-gp-scrub::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#fff}.usa-gp-scrub:focus-visible{outline:2px solid #fff;outline-offset:6px}.usa-gp-times{display:flex;justify-content:space-between;margin-top:-6px;font-size:11px;opacity:.7;font-variant-numeric:tabular-nums}.usa-gp-ctl{display:flex;align-items:center;justify-content:center;gap:22px}.usa-gp-ctl button{all:unset;display:grid;place-items:center;cursor:pointer;border-radius:50%;transition:transform .2s,background .2s}.usa-gp-ctl button:active{transform:scale(.9)}.usa-gp-ctl button:focus-visible{outline:2px solid #fff;outline-offset:3px}.usa-gp-ctl svg{fill:currentColor}.usa-gp-skip svg{width:26px;height:26px}.usa-gp-prev svg{transform:scaleX(-1)}.usa-gp-play{width:54px;height:54px;background:rgba(255,255,255,.92);color:#15121f}.usa-gp-play svg{width:26px;height:26px}@keyframes usa-gp-flow{0%,100%{transform:translateX(-12%) rotate(-8deg) scaleY(.9)}50%{transform:translateX(12%) rotate(8deg) scaleY(1.2)}}@media (prefers-reduced-motion:reduce){.usa-gp-ribbon i{animation:none !important}}";

function formatClock(s) {
    const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>';
const SKIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5v11l8-5.5zM13 6.5v11l8-5.5z"/></svg>';
function defineRibbonPlayer(tag = 'usa-ribbon-player') {
    const ctor = base.defineElement(tag, (Base) => class RibbonPlayer extends Base {
        constructor() {
            super(...arguments);
            this._time = 0;
            this._ctl = null;
        }
        static get observedAttributes() {
            return ['track', 'artist', 'duration', 'time', 'playing'];
        }
        get playing() {
            return this.flag('playing');
        }
        set playing(v) {
            this.toggleAttribute('playing', !!v);
        }
        get time() {
            return this._time;
        }
        set time(v) {
            if (this._ctl)
                this._ctl.seek(Number(v) || 0, false);
            else
                this._time = Math.max(0, Number(v) || 0);
        }
        changed(name) {
            if (this._ctl && name === 'playing')
                return this._ctl.play(this.playing, false);
            if (this._ctl && name === 'time')
                return this._ctl.seek(this.num('time', 0), false);
            super.changed(name);
        }
        mount() {
            const dur = Math.max(1, this.num('duration', 214));
            if (this.hasAttribute('time'))
                this._time = Math.min(dur, Math.max(0, this.num('time', 0)));
            const root = moments.make('div', 'usa-gp');
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            if (this.reduced)
                root.toggleAttribute('data-still', true);
            const ribbon = moments.make('div', 'usa-gp-ribbon');
            ribbon.setAttribute('aria-hidden', 'true');
            ribbon.append(moments.make('i', ''), moments.make('i', ''), moments.make('i', ''));
            const card = moments.make('div', 'usa-gp-card');
            card.setAttribute('role', 'group');
            const trackName = this.str('track', 'Glass Hours');
            card.setAttribute('aria-label', `Player: ${trackName}`);
            const art = moments.make('span', 'usa-gp-art');
            art.setAttribute('aria-hidden', 'true');
            const meta = moments.make('div', 'usa-gp-meta');
            meta.append(moments.make('b', '', trackName), moments.make('span', '', this.str('artist', 'Lumen')));
            const scrub = moments.make('input', 'usa-gp-scrub');
            scrub.type = 'range';
            scrub.min = '0';
            scrub.max = String(dur);
            scrub.step = '1';
            scrub.setAttribute('aria-label', 'Position');
            const times = moments.make('div', 'usa-gp-times');
            const now = moments.make('span', '');
            const left = moments.make('span', '');
            times.append(now, left);
            const ctl = moments.make('div', 'usa-gp-ctl');
            const prev = moments.make('button', 'usa-gp-skip usa-gp-prev');
            const play = moments.make('button', 'usa-gp-play');
            const next = moments.make('button', 'usa-gp-skip');
            for (const b of [prev, play, next])
                b.type = 'button';
            prev.innerHTML = SKIP;
            next.innerHTML = SKIP;
            prev.setAttribute('aria-label', 'Previous');
            next.setAttribute('aria-label', 'Next');
            ctl.append(prev, play, next);
            card.append(art, meta, scrub, times, ctl);
            root.append(ribbon, card);
            this.append(root);
            let on = false;
            let stop = null;
            const paintTime = () => {
                scrub.value = String(Math.round(this._time));
                scrub.style.setProperty('--k', String(this._time / dur));
                now.textContent = formatClock(this._time);
                left.textContent = `-${formatClock(dur - this._time)}`;
                scrub.setAttribute('aria-valuetext', `${formatClock(this._time)} of ${formatClock(dur)}`);
            };
            const paintPlay = () => {
                play.innerHTML = on ? PAUSE : PLAY;
                play.setAttribute('aria-label', on ? 'Pause' : 'Play');
                root.toggleAttribute('data-playing', on);
            };
            const setPlay = (v, user) => {
                if (v === on)
                    return;
                on = v;
                paintPlay();
                stop?.();
                stop = null;
                if (on) {
                    let last = -1;
                    stop = base.onFrame((t) => {
                        if (last < 0)
                            last = t;
                        this._time = Math.min(dur, this._time + (t - last) / 1000);
                        last = t;
                        paintTime();
                        if (this._time >= dur) {
                            setPlay(false, false);
                            this.playing = false;
                            this.emit('ended', {});
                        }
                    }, root);
                }
                if (user) {
                    this.playing = on;
                    this.emit(on ? 'play' : 'pause', { time: Math.round(this._time) });
                }
            };
            const seek = (t, user) => {
                this._time = Math.max(0, Math.min(dur, t));
                paintTime();
                if (user)
                    this.emit('seek', { time: Math.round(this._time) });
            };
            this._ctl = { play: setPlay, seek };
            this.listen(play, 'click', () => setPlay(!on, true));
            this.listen(prev, 'click', () => {
                seek(0, true);
                this.emit('skip', { direction: -1 });
            });
            this.listen(next, 'click', () => this.emit('skip', { direction: 1 }));
            this.listen(scrub, 'input', () => seek(Number(scrub.value), true));
            paintTime();
            paintPlay();
            if (this.playing)
                setPlay(true, false);
            this.onCleanup(() => {
                stop?.();
                this._ctl = null;
                root.remove();
            });
        }
    }, { id: 'ribbon-player-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineRibbonPlayer = defineRibbonPlayer;
exports.formatClock = formatClock;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/ribbon-player-ZKG5040a.cjs.map