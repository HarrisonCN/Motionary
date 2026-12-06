'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function defineRockerSwitch(tag = 'usa-rocker-switch') {
    const ctor = base.defineElement(tag, (Base) => class RockerSwitch extends Base {
        constructor() {
            super(...arguments);
            this._checked = false;
            this._set = null;
        }
        static get observedAttributes() {
            return ['checked', 'on-label', 'off-label', 'label', 'hide-label', 'disabled', 'feel', 'haptics'];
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
            const label = this.str('label', 'Power');
            const btn = moments.make('button', 'usa-umk usa-rocker');
            btn.type = 'button';
            btn.setAttribute('role', 'switch');
            btn.disabled = this.flag('disabled');
            const led = moments.make('span', 'usa-rocker-led');
            const plate = moments.make('span', 'usa-rocker-plate');
            const paddle = moments.make('span', 'usa-rocker-paddle');
            paddle.append(moments.make('span', '', this.str('on-label', 'I')), moments.make('span', '', this.str('off-label', 'O')));
            plate.append(paddle);
            led.setAttribute('aria-hidden', 'true');
            plate.setAttribute('aria-hidden', 'true');
            btn.append(led, plate);
            if (this.flag('hide-label'))
                btn.setAttribute('aria-label', label);
            else
                btn.append(moments.make('span', 'usa-rocker-text', label));
            this.append(btn);
            // t: -1 the "off" half pressed in … 1 the "on" half pressed in
            const group = microKit16.hostSprings(this, { t: this._checked ? 1 : -1 }, (v) => {
                paddle.style.setProperty('--t', String(Math.round(Math.max(-1.3, Math.min(1.3, v.t)) * 1000) / 1000));
            });
            const paint = () => btn.setAttribute('aria-checked', String(this._checked));
            const set = (on, user) => {
                if (on === this._checked)
                    return;
                this._checked = on;
                paint();
                if (this.reduced)
                    group.jump({ t: on ? 1 : -1 });
                else
                    group.set({ t: on ? 1 : -1 }, { spring: 'snappy' });
                if (user)
                    microKit16.tick(this, 12);
                this.emit('change', { checked: on });
            };
            this._set = set;
            paint();
            group.jump({ t: this._checked ? 1 : -1 });
            this.listen(btn, 'click', (e) => {
                // a press on the half that is already down only nudges it (keyboard and assistive clicks always flip)
                const r = plate.getBoundingClientRect();
                if (e.detail > 0 && r.height && e.clientY) {
                    const top = e.clientY < r.top + r.height / 2;
                    if (top === this._checked) {
                        if (!this.reduced)
                            group.impulse({ t: this._checked ? 6 : -6 });
                        return;
                    }
                }
                set(!this._checked, true);
            });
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

exports.defineRockerSwitch = defineRockerSwitch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/rocker-switch.cjs.map