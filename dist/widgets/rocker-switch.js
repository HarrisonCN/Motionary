import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { c as css } from '../chunks/moments-kit-22-BoDKeEkF.js';

function defineRockerSwitch(tag = 'usa-rocker-switch') {
    const ctor = defineElement(tag, (Base) => class RockerSwitch extends Base {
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
            const btn = make('button', 'usa-umk usa-rocker');
            btn.type = 'button';
            btn.setAttribute('role', 'switch');
            btn.disabled = this.flag('disabled');
            const led = make('span', 'usa-rocker-led');
            const plate = make('span', 'usa-rocker-plate');
            const paddle = make('span', 'usa-rocker-paddle');
            paddle.append(make('span', '', this.str('on-label', 'I')), make('span', '', this.str('off-label', 'O')));
            plate.append(paddle);
            led.setAttribute('aria-hidden', 'true');
            plate.setAttribute('aria-hidden', 'true');
            btn.append(led, plate);
            if (this.flag('hide-label'))
                btn.setAttribute('aria-label', label);
            else
                btn.append(make('span', 'usa-rocker-text', label));
            this.append(btn);
            // t: -1 the "off" half pressed in … 1 the "on" half pressed in
            const group = hostSprings(this, { t: this._checked ? 1 : -1 }, (v) => {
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
                    tick(this, 12);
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
    }, { id: 'moments-kit-22', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineRockerSwitch };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/rocker-switch.js.map