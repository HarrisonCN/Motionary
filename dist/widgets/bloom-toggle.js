import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { h as petalPose } from '../chunks/moments-kit-22-BVC1weQw.js';
import { c as css } from '../chunks/moments-kit-22-BoDKeEkF.js';

function defineBloomToggle(tag = 'usa-bloom-toggle') {
    const ctor = defineElement(tag, (Base) => class BloomToggle extends Base {
        constructor() {
            super(...arguments);
            this._checked = false;
            this._set = null;
        }
        static get observedAttributes() {
            return ['checked', 'petals', 'label', 'hide-label', 'disabled', 'feel', 'haptics'];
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
            const n = Math.round(Math.min(8, Math.max(5, this.num('petals', 6))));
            const label = this.str('label', 'Toggle');
            const btn = make('button', 'usa-umk usa-bloom-wrap');
            btn.type = 'button';
            btn.setAttribute('role', 'switch');
            btn.disabled = this.flag('disabled');
            const flower = make('span', 'usa-bloom');
            flower.setAttribute('aria-hidden', 'true');
            const petals = Array.from({ length: n }, () => make('span', 'usa-bloom-petal'));
            const bud = make('span', 'usa-bloom-bud');
            flower.append(...petals, bud);
            btn.append(flower);
            if (this.flag('hide-label'))
                btn.setAttribute('aria-label', label);
            else
                btn.append(make('span', 'usa-bloom-text', label));
            this.append(btn);
            const draw = (open) => {
                petals.forEach((p, i) => {
                    const pose = petalPose(i, n, open);
                    p.style.setProperty('--a', `${pose.angle}deg`);
                    p.style.setProperty('--o', String(Math.min(1, pose.open)));
                    p.style.setProperty('--s', String(pose.scale));
                });
                flower.style.setProperty('--bud', String(Math.round((1 + Math.max(0, open) * 0.15) * 100) / 100));
            };
            const group = hostSprings(this, { open: this._checked ? 1 : 0 }, (v) => draw(v.open));
            const paint = () => btn.setAttribute('aria-checked', String(this._checked));
            const set = (on, user) => {
                if (on === this._checked)
                    return;
                this._checked = on;
                paint();
                if (this.reduced)
                    group.jump({ open: on ? 1 : 0 });
                else
                    group.set({ open: on ? 1 : 0 }, { spring: on ? 'pop' : 'settle' });
                if (user)
                    tick(this, on ? [6, 30, 8] : 8);
                this.emit('change', { checked: on });
            };
            this._set = set;
            paint();
            group.jump({ open: this._checked ? 1 : 0 });
            this.listen(btn, 'click', () => set(!this._checked, true));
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

export { defineBloomToggle };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/bloom-toggle.js.map