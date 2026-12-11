'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');

var css = ".usa-dg{--p:0;--dg-accent:#9fd8ff;position:relative;display:inline-grid;gap:16px;width:min(100%,320px);padding:20px;border-radius:24px;box-sizing:border-box;color:#eef3f8;font:500 13px/1.3 system-ui,sans-serif;background:linear-gradient(160deg,rgba(40,46,58,.78),rgba(14,16,22,.9));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 30px 60px -30px rgba(0,0,0,.8);overflow:hidden;isolation:isolate}.usa-dg-rim{position:absolute;inset:0;border-radius:inherit;padding:1px;background:conic-gradient(from calc(var(--p) * 360deg - 40deg),transparent 0 70%,var(--dg-accent) 80%,transparent 92%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .4s;z-index:-1}.usa-dg[data-state=\"run\"] .usa-dg-rim{opacity:1}.usa-dg-head{display:flex;align-items:center;gap:12px}.usa-dg-ic{width:40px;height:40px;border-radius:12px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04));position:relative;flex:none}.usa-dg-ic::before{content:'';position:absolute;left:50%;top:10px;width:2px;height:14px;margin-left:-1px;background:currentColor;border-radius:1px}.usa-dg-ic::after{content:'';position:absolute;left:50%;top:17px;width:9px;height:9px;margin-left:-5px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.usa-dg-names{display:grid;gap:2px;min-width:0}.usa-dg-names b{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.usa-dg-names span{opacity:.55}.usa-dg-pct{font:300 56px/1 ui-rounded,system-ui,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.usa-dg-track{position:relative;height:3px;border-radius:2px;background:rgba(255,255,255,.1)}.usa-dg-fill{position:absolute;inset:0 auto 0 0;width:calc(var(--p) * 100%);border-radius:inherit;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--dg-accent) 70%,transparent))}.usa-dg-comet{position:absolute;top:50%;left:calc(var(--p) * 100%);width:70px;height:3px;translate:-100% -50%;border-radius:3px;background:linear-gradient(90deg,transparent,var(--dg-accent) 80%,#fff);opacity:0}.usa-dg-comet::after{content:'';position:absolute;right:-3px;top:50%;width:8px;height:8px;translate:0 -50%;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px var(--dg-accent),0 0 24px 6px color-mix(in srgb,var(--dg-accent) 50%,transparent)}.usa-dg[data-state=\"run\"] .usa-dg-comet{opacity:1}.usa-dg[data-state=\"done\"] .usa-dg-comet{animation:usa-dg-flash .7s ease-out both}.usa-dg-btn{all:unset;justify-self:start;padding:10px 18px;border-radius:999px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);cursor:pointer;font-weight:600;transition:background .2s}.usa-dg-btn:hover:not(:disabled){background:rgba(255,255,255,.18)}.usa-dg-btn:disabled{cursor:progress;opacity:.6}.usa-dg-btn:focus-visible{outline:2px solid var(--dg-accent);outline-offset:3px}.usa-dg[data-state=\"done\"] .usa-dg-btn{background:var(--dg-accent);color:#0b1220}@keyframes usa-dg-flash{0%{opacity:1}30%{opacity:1;filter:brightness(2.4);width:120px}100%{opacity:0;width:0}}@media (prefers-reduced-motion:reduce){.usa-dg-comet{display:none}.usa-dg-rim{display:none}}";

/** Download pace: quick start, a slower middle, a burst at the end (0…1 → 0…1). */
function downloadEase(k) {
    const x = Math.max(0, Math.min(1, k));
    // a quick start, a slow middle and a burst at the end: smoothstep bent toward the ends
    const s = x * x * (3 - 2 * x);
    return Math.round((0.55 * x + 0.45 * s + 0.12 * Math.sin(x * Math.PI * 2) * (1 - x)) * 1e4) / 1e4;
}
function defineDownloadGlow(tag = 'usa-download-glow') {
    const ctor = base.defineElement(tag, (Base) => class DownloadGlow extends Base {
        constructor() {
            super(...arguments);
            this._start = null;
            this._reset = null;
        }
        static get observedAttributes() {
            return ['file', 'size', 'duration', 'autoplay', 'label', 'done-label', 'haptics'];
        }
        start() {
            this._start?.();
        }
        reset() {
            this._reset?.();
        }
        mount() {
            const file = this.str('file', 'Glass Hours.mp4');
            const size = this.str('size', '248 MB');
            const label = this.str('label', 'Download');
            const doneLabel = this.str('done-label', 'Open');
            const dur = Math.max(0.5, this.num('duration', 4)) * 1000;
            const root = moments.make('div', 'usa-dg');
            const head = moments.make('div', 'usa-dg-head');
            const ic = moments.make('span', 'usa-dg-ic');
            ic.setAttribute('aria-hidden', 'true');
            const names = moments.make('div', 'usa-dg-names');
            names.append(moments.make('b', '', file), moments.make('span', '', size));
            head.append(ic, names);
            const pct = moments.make('div', 'usa-dg-pct', '0%');
            pct.setAttribute('aria-hidden', 'true');
            const track = moments.make('div', 'usa-dg-track');
            track.setAttribute('role', 'progressbar');
            track.setAttribute('aria-label', `Downloading ${file}`);
            track.setAttribute('aria-valuemin', '0');
            track.setAttribute('aria-valuemax', '100');
            track.append(moments.make('span', 'usa-dg-fill'), moments.make('span', 'usa-dg-comet'));
            const b = moments.make('button', 'usa-dg-btn', label);
            b.type = 'button';
            root.append(moments.make('span', 'usa-dg-rim'), head, pct, track, b);
            this.append(root);
            let stop = null;
            let state = 'idle';
            let lastTen = 0;
            const set = (p) => {
                const v = Math.round(p * 100);
                root.style.setProperty('--p', p.toFixed(4));
                pct.textContent = `${v}%`;
                track.setAttribute('aria-valuenow', String(v));
                const ten = Math.floor(v / 10);
                if (state === 'run' && ten > lastTen && v < 100) {
                    lastTen = ten;
                    this.emit('progress', { percent: ten * 10 });
                }
            };
            const finish = () => {
                stop?.();
                stop = null;
                state = 'done';
                set(1);
                root.dataset.state = 'done';
                b.textContent = doneLabel;
                b.disabled = false;
                microKit16.tick(this, [6, 40, 12]);
                this.emit('done', { file });
            };
            const start = () => {
                if (state === 'run')
                    return;
                stop?.();
                state = 'run';
                lastTen = 0;
                root.dataset.state = 'run';
                b.disabled = true;
                b.textContent = '…';
                set(0);
                let t0 = -1;
                stop = base.onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    const k = Math.min(1, (t - t0) / dur);
                    if (this.reduced)
                        set(Math.floor(k * 10) / 10);
                    else
                        set(downloadEase(k));
                    if (k >= 1)
                        finish();
                }, root);
            };
            const reset = () => {
                stop?.();
                stop = null;
                state = 'idle';
                root.dataset.state = 'idle';
                b.disabled = false;
                b.textContent = label;
                set(0);
            };
            this._start = start;
            this._reset = reset;
            reset();
            this.listen(b, 'click', () => {
                if (state === 'done')
                    return void this.emit('open', { file });
                start();
            });
            if (this.flag('autoplay')) {
                let played = false;
                this.inView((on) => {
                    if (on && !played) {
                        played = true;
                        start();
                    }
                });
            }
            this.onCleanup(() => {
                stop?.();
                this._start = this._reset = null;
                root.remove();
            });
        }
    }, { id: 'download-glow-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDownloadGlow = defineDownloadGlow;
exports.downloadEase = downloadEase;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/chunks/download-glow-7YSw0s2u.cjs.map