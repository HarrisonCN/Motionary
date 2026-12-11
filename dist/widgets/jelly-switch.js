import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { e as loopDelay } from '../chunks/line-loops-18-COCM0JU6.js';

var css = ".usa-js{display:inline-flex;align-items:center;gap:12px;font:500 15px/1.2 system-ui,sans-serif;color:inherit}.usa-js-btn{all:unset;cursor:pointer;border-radius:999px;-webkit-tap-highlight-color:transparent}.usa-js-btn:focus-visible{outline:2px solid var(--js-on,#ff7a59);outline-offset:4px}.usa-js-btn:disabled{cursor:not-allowed;opacity:.45}.usa-js-track{position:relative;display:block;width:64px;height:36px;border-radius:999px;background:var(--js-off,rgba(120,120,128,.22));box-shadow:inset 0 1px 3px rgba(0,0,0,.14);overflow:hidden}.usa-js-fill{position:absolute;inset:0;border-radius:inherit;background:var(--js-on,linear-gradient(135deg,#ffb36b,#ff6a5b));transform:scaleX(0);transform-origin:left center;transition:transform .42s cubic-bezier(.3,1.4,.5,1)}.usa-js-knob{position:absolute;top:3px;left:3px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0 22%,#f6f3f0 48%,#e3ddd8 100%);box-shadow:0 3px 8px rgba(0,0,0,.18),inset 0 -2px 4px rgba(0,0,0,.06);transition:transform .42s cubic-bezier(.3,1.4,.5,1);animation:usa-js-breathe 5.5s ease-in-out var(--bd,0ms) infinite}.usa-js-btn[data-on] .usa-js-fill{transform:scaleX(1)}.usa-js-btn[data-on] .usa-js-knob{transform:translateX(28px)}.usa-js-btn[data-wobble] .usa-js-knob{animation:usa-js-go .62s cubic-bezier(.2,.8,.3,1) both}.usa-js-btn[data-wobble=\"left\"] .usa-js-knob{animation-name:usa-js-back}.usa-js-btn:active:not(:disabled) .usa-js-knob{scale:1.12 .9}@keyframes usa-js-breathe{0%,100%{scale:1}50%{scale:1.035 .97}}@keyframes usa-js-go{0%{transform:translateX(0) scale(1,1)}35%{transform:translateX(14px) scale(1.42,.78)}58%{transform:translateX(28px) scale(.86,1.14)}74%{transform:translateX(28px) scale(1.08,.93)}88%{transform:translateX(28px) scale(.97,1.03)}100%{transform:translateX(28px) scale(1,1)}}@keyframes usa-js-back{0%{transform:translateX(28px) scale(1,1)}35%{transform:translateX(14px) scale(1.42,.78)}58%{transform:translateX(0) scale(.86,1.14)}74%{transform:translateX(0) scale(1.08,.93)}88%{transform:translateX(0) scale(.97,1.03)}100%{transform:translateX(0) scale(1,1)}}@media (prefers-reduced-motion:reduce){.usa-js-knob,.usa-js-fill{transition:none;animation:none !important}}";

function defineJellySwitch(tag = 'usa-jelly-switch') {
    const ctor = defineElement(tag, (Base) => class JellySwitch extends Base {
        constructor() {
            super(...arguments);
            this._btn = null;
        }
        static get observedAttributes() {
            return ['checked', 'disabled', 'label', 'haptics'];
        }
        get checked() {
            return this.flag('checked');
        }
        set checked(v) {
            this.toggleAttribute('checked', !!v);
        }
        changed(name) {
            if (name === 'checked' && this._btn)
                return this.paint(true);
            super.changed(name);
        }
        paint(move) {
            const b = this._btn;
            if (!b)
                return;
            const on = this.checked;
            b.setAttribute('aria-checked', String(on));
            b.toggleAttribute('data-on', on);
            if (move && !this.reduced) {
                b.removeAttribute('data-wobble');
                void b.offsetWidth;
                b.setAttribute('data-wobble', on ? 'right' : 'left');
            }
        }
        mount() {
            const root = make('span', 'usa-js');
            root.style.setProperty('--bd', `${loopDelay(typeof performance !== 'undefined' ? performance.now() : 0)}ms`);
            const b = make('button', 'usa-js-btn');
            b.type = 'button';
            b.setAttribute('role', 'switch');
            b.disabled = this.flag('disabled');
            const label = this.str('label', '');
            b.setAttribute('aria-label', label || 'Toggle');
            const track = make('span', 'usa-js-track');
            track.append(make('span', 'usa-js-fill'), make('span', 'usa-js-knob'));
            b.append(track);
            root.append(b);
            if (label) {
                const l = make('span', 'usa-js-label', label);
                l.setAttribute('aria-hidden', 'true');
                root.append(l);
            }
            this.append(root);
            this._btn = b;
            this.paint(false);
            this.listen(b, 'click', () => {
                this.checked = !this.checked;
                tick(this, 10);
                this.emit('change', { checked: this.checked });
            });
            this.listen(b, 'animationend', () => b.removeAttribute('data-wobble'));
            this.onCleanup(() => {
                this._btn = null;
                root.remove();
            });
        }
    }, { id: 'jelly-switch-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineJellySwitch };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/jelly-switch.js.map