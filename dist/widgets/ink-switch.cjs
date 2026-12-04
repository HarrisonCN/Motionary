'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function defineInkSwitch(tag = 'usa-ink-switch') {
    const ctor = base.defineElement(tag, (Base) => class InkSwitch extends Base {
        constructor() {
            super(...arguments);
            this._checked = false;
            this._set = null;
        }
        static get observedAttributes() {
            return ['checked', 'label', 'hide-label', 'disabled', 'feel', 'haptics'];
        }
        get checked() {
            return this._checked;
        }
        set checked(v) {
            if (this._set)
                this._set(!!v, false);
            else
                this._checked = !!v;
        }
        mount() {
            const attr = this.getAttribute('checked');
            if (attr !== this._seen) {
                this._seen = attr;
                this._checked = this.flag('checked');
            }
            const label = this.str('label', 'Switch');
            const btn = moments.make('button', 'usa-umk usa-inksw');
            btn.type = 'button';
            btn.setAttribute('role', 'switch');
            btn.disabled = this.flag('disabled');
            const box = moments.make('span', 'usa-inksw-box');
            const track = moments.make('span', 'usa-inksw-track');
            const ink = moments.make('span', 'usa-inksw-ink');
            const thumb = moments.make('span', 'usa-inksw-thumb');
            track.append(ink);
            box.append(track, thumb);
            box.setAttribute('aria-hidden', 'true');
            btn.append(box);
            if (this.flag('hide-label'))
                btn.setAttribute('aria-label', label);
            else
                btn.append(moments.make('span', 'usa-inksw-text', label));
            this.append(btn);
            const size = () => ({ w: box.offsetWidth || 64, h: box.offsetHeight || 34 });
            // x: the thumb, 0 off – 1 on; ink: how far the ink has spread, 0 – 1
            const group = microKit16.hostSprings(this, { x: this._checked ? 1 : 0, ink: this._checked ? 1 : 0 }, (v) => {
                const { w, h } = size();
                const travel = w - h;
                const cx = h / 2 + v.x * travel;
                thumb.style.transform = `translateX(${Math.round(v.x * travel * 10) / 10}px)`;
                ink.style.setProperty('--cx', `${Math.round(cx * 10) / 10}px`);
                ink.style.setProperty('--r', `${Math.round(Math.max(0, v.ink) * momentsKit22$1.coverRadius(cx, h / 2, w, h) * 10) / 10}px`);
            });
            const splash = () => {
                if (this.reduced)
                    return;
                const { w, h } = size();
                for (const s of momentsKit22$1.splashes(4, w)) {
                    const d = moments.make('span', 'usa-inksw-drop');
                    d.style.left = `${w - h / 2}px`;
                    d.style.transform = `scale(${s.size})`;
                    box.append(d);
                    const a = this.motion(d, [
                        { opacity: 1, transform: `translate(0, 0) scale(${s.size})` },
                        { opacity: 0, transform: `translate(${Math.round(s.x * h * 0.9)}px, ${Math.round(s.y * h * 0.9)}px) scale(${s.size * 0.4})` },
                    ], { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' });
                    if (a)
                        a.onfinish = () => d.remove();
                    else
                        d.remove();
                }
            };
            const paint = () => btn.setAttribute('aria-checked', String(this._checked));
            const set = (on, user) => {
                if (on === this._checked)
                    return;
                this._checked = on;
                paint();
                if (this.reduced)
                    group.jump({ x: on ? 1 : 0, ink: on ? 1 : 0 });
                else if (on) {
                    group.set({ x: 1 }, { spring: 'toggle' });
                    group.set({ ink: 1 }, { spring: 'smooth' });
                    splash();
                }
                else {
                    group.set({ x: 0 }, { spring: 'toggle' });
                    group.set({ ink: 0 }, { spring: 'snappy' });
                }
                if (user)
                    microKit16.tick(this, 10);
                this.emit('change', { checked: on });
            };
            this._set = set;
            paint();
            group.jump({ x: this._checked ? 1 : 0, ink: this._checked ? 1 : 0 });
            this.listen(btn, 'click', () => set(!this._checked, true));
            this.onCleanup(() => {
                group.stop();
                btn.remove();
                this._set = null;
            });
        }
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineInkSwitch = defineInkSwitch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.29.0/dist/widgets/ink-switch.cjs.map