'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');

var css = ".usa-tg{--tg-accent:#ff7a3d;--tg-dim:rgba(128,128,140,.22);display:inline-flex;flex-direction:column;align-items:center;gap:18px;padding:22px 22px 18px;border-radius:28px;background:var(--tg-bg,#141416);color:var(--tg-ink,#f4f1ec);font:500 13px/1.2 system-ui,sans-serif}.usa-tg-dial{position:relative;width:220px;height:190px}.usa-tg-dial>i{position:absolute;left:50%;top:110px;width:3px;height:14px;margin:-7px 0 0 -1.5px;border-radius:2px;background:var(--tg-dim);transform:rotate(var(--a)) translateY(-94px);transition:background .2s,height .2s}.usa-tg-dial>i[data-on]{background:var(--tg-accent);box-shadow:0 0 8px color-mix(in srgb,var(--tg-accent) 60%,transparent)}.usa-tg-dial>i[data-head]{height:20px;background:#fff}.usa-tg-mid{position:absolute;left:0;right:0;top:70px;display:flex;flex-direction:column;align-items:center;gap:4px}.usa-tg-label,.usa-tg-unit{opacity:.6;letter-spacing:.04em;text-transform:uppercase;font-size:11px}.usa-tg-num{font:700 46px/1 ui-rounded,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}.usa-tg-bars{display:flex;align-items:flex-end;gap:10px;height:92px}.usa-tg-bar{display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}.usa-tg-bar>b{width:14px;height:calc(8px + var(--h) * 62px);border-radius:999px;background:var(--tg-dim);transform-origin:bottom;transform:scaleY(.12);transition:transform .7s cubic-bezier(.3,1.5,.5,1) calc(var(--i) * 60ms),background .3s}.usa-tg-bar[data-now]>b{background:var(--tg-accent)}.usa-tg-bar>small{font-size:10px;opacity:.55}.usa-tg[data-done] .usa-tg-bar>b{transform:scaleY(1)}@media (prefers-reduced-motion:reduce){.usa-tg-bar>b,.usa-tg-dial>i{transition:none}}";

const TICKS = 48;
function defineTickGauge(tag = 'usa-tick-gauge') {
    const ctor = base.defineElement(tag, (Base) => class TickGauge extends Base {
        static get observedAttributes() {
            return ['value', 'max', 'label', 'unit', 'bars', 'days', 'sound', 'duration'];
        }
        mount() {
            const value = Math.max(0, this.num('value', 432));
            const max = Math.max(1, this.num('max', 600));
            const ratio = Math.min(1, value / max);
            const lit = Math.round(ratio * TICKS);
            const bars = this.str('bars', '3.2|4.6|3.9|5.8|5.1|6.7|4.32').split('|').map(Number).filter((n) => Number.isFinite(n) && n >= 0).slice(0, 12);
            const days = this.str('days', 'M|T|W|T|F|S|S').split('|');
            const bMax = Math.max(1e-6, ...bars);
            const root = moments.make('div', 'usa-tg');
            root.setAttribute('role', 'img');
            const label = this.str('label', 'Today');
            const unit = this.str('unit', 'kcal');
            root.setAttribute('aria-label', `${label}: ${value} ${unit}`);
            const dial = moments.make('div', 'usa-tg-dial');
            dial.setAttribute('aria-hidden', 'true');
            const ticks = [];
            for (let i = 0; i < TICKS; i++) {
                const t = moments.make('i', '');
                t.style.setProperty('--a', `${ -120 + (240 * i) / (TICKS - 1)}deg`);
                dial.append(t);
                ticks.push(t);
            }
            const mid = moments.make('div', 'usa-tg-mid');
            const num = moments.make('b', 'usa-tg-num', '0');
            mid.append(moments.make('span', 'usa-tg-label', label), num, moments.make('span', 'usa-tg-unit', unit));
            dial.append(mid);
            const row = moments.make('div', 'usa-tg-bars');
            row.setAttribute('aria-hidden', 'true');
            bars.forEach((v, i) => {
                const c = moments.make('span', 'usa-tg-bar');
                c.style.setProperty('--h', (v / bMax).toFixed(3));
                c.style.setProperty('--i', String(i));
                const fill = moments.make('b', '');
                c.append(fill, moments.make('small', '', days[i % days.length] || ''));
                if (i === bars.length - 1)
                    c.toggleAttribute('data-now', true);
                row.append(c);
            });
            root.append(dial, row);
            this.append(root);
            const sound = this.flag('sound');
            const dur = Math.max(0.3, this.num('duration', 1.6)) * 1000;
            let shown = 0;
            const paint = (k) => {
                const n = Math.round(lit * k);
                for (let i = 0; i < TICKS; i++)
                    ticks[i].toggleAttribute('data-on', i < n);
                if (n > 0 && n < TICKS)
                    ticks[n - 1].toggleAttribute('data-head', true);
                if (sound && n > shown)
                    machineAudio32.machineTone(1400 + n * 14, 0.03, 'square', 0.025);
                shown = n;
                num.textContent = String(Math.round(value * k));
            };
            let stop = null;
            const play = () => {
                stop?.();
                stop = null;
                root.removeAttribute('data-done');
                shown = 0;
                if (this.reduced) {
                    paint(1);
                    root.toggleAttribute('data-done', true);
                    return void this.emit('settle', { value });
                }
                let t0 = -1;
                stop = base.onFrame((t) => {
                    if (t0 < 0)
                        t0 = t;
                    const k = Math.min(1, (t - t0) / dur);
                    ticks.forEach((x) => x.removeAttribute('data-head'));
                    paint(1 - Math.pow(1 - k, 3));
                    if (k >= 1) {
                        stop?.();
                        stop = null;
                        root.toggleAttribute('data-done', true);
                        if (sound)
                            machineAudio32.machineTone(1760, 0.5, 'sine', 0.08);
                        this.emit('settle', { value });
                    }
                }, root);
            };
            let played = false;
            this.inView((on) => {
                if (on && !played) {
                    played = true;
                    play();
                }
            });
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'tick-gauge-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTickGauge = defineTickGauge;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/tick-gauge.cjs.map