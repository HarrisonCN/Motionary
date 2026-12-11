'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var lineLoops18 = require('../chunks/line-loops-18-Tf8q8dyy.cjs');

var css = ".usa-dc{--lvl:0;--dc-water:#3aa0ff;display:inline-block;font:500 14px/1.2 system-ui,sans-serif}.usa-dc-btn{all:unset;display:inline-flex;flex-direction:column;align-items:center;gap:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:24px}.usa-dc-btn:focus-visible{outline:2px solid var(--dc-water);outline-offset:6px}.usa-dc-glass{position:relative;width:132px;height:132px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.9),rgba(232,242,255,.7));box-shadow:inset 0 0 0 2px rgba(255,255,255,.9),inset 0 -10px 24px rgba(58,160,255,.12),0 14px 30px -14px rgba(30,90,160,.45);transition:transform .2s}.usa-dc-btn:active .usa-dc-glass{transform:scale(.96)}.usa-dc-water{position:absolute;left:-10%;right:-10%;bottom:0;height:calc(6% + var(--lvl) * 86%);transition:height .7s cubic-bezier(.3,1.3,.5,1) .28s}.usa-dc-wave{position:absolute;inset:0;background:linear-gradient(180deg,color-mix(in srgb,var(--dc-water) 75%,white),var(--dc-water));border-radius:46% 54% 0 0 / 14px 14px 0 0;animation:usa-dc-wave 5.5s ease-in-out var(--bd,0ms) infinite}.usa-dc-wave2{opacity:.45;animation-delay:calc(var(--bd,0ms) - 2.75s);border-radius:54% 46% 0 0 / 14px 14px 0 0;top:-4px}.usa-dc-drop{position:absolute;left:50%;top:-18px;width:14px;height:18px;margin-left:-7px;background:var(--dc-water);border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;clip-path:polygon(50% 0,100% 60%,100% 100%,0 100%,0 60%);opacity:0}.usa-dc-ring{position:absolute;left:50%;bottom:calc(6% + var(--lvl) * 86% - 6px);width:30px;height:10px;margin-left:-15px;border-radius:50%;border:2px solid rgba(255,255,255,.9);opacity:0}.usa-dc-splash{position:absolute;left:50%;bottom:calc(6% + var(--lvl) * 86%);width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--dc-water);opacity:0;box-shadow:-12px -6px 0 -1px var(--dc-water),12px -8px 0 -1px var(--dc-water),-6px -14px 0 -1px var(--dc-water),7px -15px 0 0 var(--dc-water)}.usa-dc-gloss{position:absolute;left:18%;top:12%;width:30%;height:18%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.9),transparent);transform:rotate(-24deg);pointer-events:none}.usa-dc[data-drop] .usa-dc-drop{animation:usa-dc-fall .34s cubic-bezier(.55,0,1,.45) both}.usa-dc[data-drop] .usa-dc-ring{animation:usa-dc-ring .7s ease-out .3s both}.usa-dc[data-drop] .usa-dc-splash{animation:usa-dc-splash .5s ease-out .3s both}.usa-dc[data-drain] .usa-dc-water{transition-delay:0s;transition-duration:.9s}.usa-dc[data-drain] .usa-dc-glass{animation:usa-dc-drain .9s ease-in-out}.usa-dc-text{display:flex;flex-direction:column;align-items:center;gap:2px}.usa-dc-text span{opacity:.6;font-size:12px;text-transform:uppercase;letter-spacing:.05em}.usa-dc-text b{font:700 20px/1 ui-rounded,system-ui,sans-serif;font-variant-numeric:tabular-nums}@keyframes usa-dc-wave{0%,100%{transform:translateX(-4%) scaleY(1)}50%{transform:translateX(4%) scaleY(1.08)}}@keyframes usa-dc-fall{0%{opacity:1;transform:translateY(0)}100%{opacity:1;transform:translateY(calc(132px * (.94 - var(--lvl) * .86)))}}@keyframes usa-dc-ring{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(2.4)}}@keyframes usa-dc-splash{0%{opacity:1;transform:translateY(0) scale(.6)}60%{opacity:1;transform:translateY(-10px) scale(1)}100%{opacity:0;transform:translateY(2px) scale(.8)}}@keyframes usa-dc-drain{0%,100%{transform:rotate(0)}30%{transform:rotate(-8deg)}65%{transform:rotate(5deg)}}@media (prefers-reduced-motion:reduce){.usa-dc-wave{animation:none}.usa-dc-water{transition:none}}";

function defineDropControl(tag = 'usa-drop-control') {
    const ctor = base.defineElement(tag, (Base) => class DropControl extends Base {
        constructor() {
            super(...arguments);
            this._paint = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'unit', 'sound', 'haptics'];
        }
        get value() {
            return Math.max(0, Math.min(this.max, Math.round(this.num('value', 0))));
        }
        set value(v) {
            this.setAttribute('value', String(v));
        }
        get max() {
            return Math.max(1, Math.round(this.num('max', 8)));
        }
        changed(name) {
            if (name === 'value' && this._paint)
                return this._paint();
            super.changed(name);
        }
        mount() {
            const root = moments.make('div', 'usa-dc');
            root.style.setProperty('--bd', `${lineLoops18.loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            const b = moments.make('button', 'usa-dc-btn');
            b.type = 'button';
            const glass = moments.make('span', 'usa-dc-glass');
            glass.setAttribute('aria-hidden', 'true');
            const water = moments.make('span', 'usa-dc-water');
            water.append(moments.make('span', 'usa-dc-wave'), moments.make('span', 'usa-dc-wave usa-dc-wave2'));
            glass.append(water, moments.make('span', 'usa-dc-drop'), moments.make('span', 'usa-dc-ring'), moments.make('span', 'usa-dc-splash'), moments.make('span', 'usa-dc-gloss'));
            const label = this.str('label', 'Water');
            const unit = this.str('unit', 'glasses');
            const text = moments.make('span', 'usa-dc-text');
            const count = moments.make('b', '');
            text.append(moments.make('span', '', label), count);
            text.setAttribute('aria-hidden', 'true');
            b.append(glass, text);
            root.append(b);
            this.append(root);
            const paint = () => {
                const v = this.value;
                const max = this.max;
                root.style.setProperty('--lvl', (v / max).toFixed(3));
                count.textContent = `${v} / ${max}`;
                b.setAttribute('aria-label', `${label}: ${v} of ${max} ${unit}. Add one drop`);
            };
            this._paint = paint;
            paint();
            this.listen(b, 'click', () => {
                const full = this.value >= this.max;
                if (!this.reduced) {
                    root.removeAttribute('data-drop');
                    root.removeAttribute('data-drain');
                    void root.offsetWidth;
                    root.setAttribute(full ? 'data-drain' : 'data-drop', '');
                }
                this.value = full ? 0 : this.value + 1;
                microKit16.tick(this, full ? [10, 40, 10] : 8);
                if (this.flag('sound'))
                    machineAudio32.machineTone(full ? 330 : 880 + this.value * 40, full ? 0.4 : 0.18, 'sine', 0.08);
                this.emit('change', { value: this.value, max: this.max });
            });
            this.listen(root, 'animationend', (e) => {
                if (e.animationName === 'usa-dc-ring')
                    root.removeAttribute('data-drop');
                if (e.animationName === 'usa-dc-drain')
                    root.removeAttribute('data-drain');
            });
            this.onCleanup(() => {
                this._paint = null;
                root.remove();
            });
        }
    }, { id: 'drop-control-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineDropControl = defineDropControl;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/drop-control.cjs.map