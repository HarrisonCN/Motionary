'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');

var css = ".usa-rfb{--rb-accent:#8b5cf6;display:inline-block;font:500 11px/1 system-ui,sans-serif}.usa-rfb-bar{position:relative;display:flex;padding:6px;border-radius:999px;background:rgba(255,255,255,.16);backdrop-filter:blur(18px) saturate(1.8) contrast(1.05);-webkit-backdrop-filter:blur(18px) saturate(1.8);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(255,255,255,.12),inset 0 0 0 1px rgba(255,255,255,.22),0 18px 40px -18px rgba(20,10,60,.55)}.usa-rfb-drop{--l:0;--w:.25;--s:0;position:absolute;top:6px;bottom:6px;left:calc(6px + var(--l) * (100% - 12px));width:calc(var(--w) * (100% - 12px));border-radius:999px;background:radial-gradient(120% 90% at 30% 20%,color-mix(in srgb,var(--rb-accent) 55%,white),var(--rb-accent) 55%,color-mix(in srgb,var(--rb-accent) 70%,black));box-shadow:inset 0 2px 4px rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.18),0 8px 18px -6px var(--rb-accent);transform:scaleY(calc(1 - var(--s) * .22))}.usa-rfb-tab{all:unset;position:relative;z-index:1;flex:1 1 0;min-width:64px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 10px 8px;border-radius:999px;cursor:pointer;color:var(--rb-ink,rgba(30,24,48,.62));transition:color .25s,transform .3s cubic-bezier(.3,1.6,.5,1);-webkit-tap-highlight-color:transparent}.usa-rfb-tab svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.usa-rfb-tab[data-on]{color:#fff;transform:translateY(-1px)}.usa-rfb-tab[data-on] svg{fill:rgba(255,255,255,.22)}.usa-rfb-tab:focus-visible{outline:2px solid var(--rb-accent);outline-offset:2px}.usa-rfb-label{white-space:nowrap}@media (prefers-reduced-motion:reduce){.usa-rfb-tab{transition:color .2s}}";

const ICONS = {
    home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    heart: '<path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7.6a3.8 3.8 0 0 1 7 1.9C19 14.6 12 19 12 19z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M5 6h14v9H10l-4 3.5V15H5z"/>',
    grid: '<rect x="5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="5" y="13.5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1.5"/>',
};
function parseTabs(v) {
    const raw = typeof v === 'string' && v.trim() ? v : 'Home:home|Search:search|Saved:heart|Profile:user';
    const out = raw.split('|').map((s) => {
        const [label, icon] = s.split(':').map((x) => x.trim());
        return { label: label || 'Tab', icon: icon && ICONS[icon] ? icon : 'grid' };
    });
    return out.slice(0, 6);
}
function defineRefractBar(tag = 'usa-refract-bar') {
    const ctor = base.defineElement(tag, (Base) => class RefractBar extends Base {
        constructor() {
            super(...arguments);
            this._pick = null;
        }
        static get observedAttributes() {
            return ['tabs', 'value', 'haptics'];
        }
        get value() {
            return Math.max(0, Math.round(this.num('value', 0)));
        }
        set value(v) {
            this.setAttribute('value', String(v));
        }
        changed(name) {
            if (name === 'value' && this._pick)
                return this._pick(this.value, false);
            super.changed(name);
        }
        mount() {
            const tabs = parseTabs(this.getAttribute('tabs'));
            const root = moments.make('div', 'usa-rfb');
            const bar = moments.make('div', 'usa-rfb-bar');
            bar.setAttribute('role', 'tablist');
            const drop = moments.make('span', 'usa-rfb-drop');
            drop.setAttribute('aria-hidden', 'true');
            bar.append(drop);
            const btns = tabs.map((t, i) => {
                const b = moments.make('button', 'usa-rfb-tab');
                b.type = 'button';
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-label', t.label);
                b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[t.icon]}</svg>`;
                b.append(moments.make('span', 'usa-rfb-label', t.label));
                this.listen(b, 'click', () => pick(i, true));
                bar.append(b);
                return b;
            });
            root.append(bar);
            this.append(root);
            const n = btns.length;
            let cur = Math.min(n - 1, this.value);
            // droplet as two edges (in tab units) that chase the target at different speeds: the lead runs, the tail follows
            let left = cur;
            let right = cur + 1;
            let vl = 0;
            let vr = 0;
            let stop = null;
            const place = () => {
                drop.style.setProperty('--l', String(left / n));
                drop.style.setProperty('--w', String((right - left) / n));
                const stretch = right - left - 1;
                drop.style.setProperty('--s', stretch.toFixed(3));
            };
            const paint = () => btns.forEach((b, i) => {
                const on = i === cur;
                b.setAttribute('aria-selected', String(on));
                b.tabIndex = on ? 0 : -1;
                b.toggleAttribute('data-on', on);
            });
            const run = () => {
                stop?.();
                stop = null;
                if (this.reduced) {
                    left = cur;
                    right = cur + 1;
                    return place();
                }
                stop = base.onFrame((_t, dt) => {
                    const s = Math.min(0.05, (dt || 16) / 1000);
                    const goingRight = cur > left;
                    const kl = goingRight ? 90 : 320;
                    const kr = goingRight ? 320 : 90;
                    vl += ((cur - left) * kl - vl * (goingRight ? 16 : 26)) * s;
                    vr += ((cur + 1 - right) * kr - vr * (goingRight ? 26 : 16)) * s;
                    left += vl * s;
                    right += vr * s;
                    if (right - left < 0.6)
                        right = left + 0.6;
                    place();
                    if (Math.abs(cur - left) < 0.002 && Math.abs(cur + 1 - right) < 0.002 && Math.abs(vl) + Math.abs(vr) < 0.02) {
                        left = cur;
                        right = cur + 1;
                        vl = vr = 0;
                        place();
                        stop?.();
                        stop = null;
                    }
                }, root);
            };
            const pick = (i, user) => {
                i = Math.max(0, Math.min(n - 1, i));
                if (i === cur)
                    return;
                cur = i;
                paint();
                run();
                if (user) {
                    this.value = i;
                    microKit16.tick(this, 8);
                    this.emit('change', { index: i, label: tabs[i].label });
                }
            };
            this._pick = pick;
            this.listen(bar, 'keydown', (e) => {
                const k = e.key;
                const to = k === 'ArrowRight' ? cur + 1 : k === 'ArrowLeft' ? cur - 1 : k === 'Home' ? 0 : k === 'End' ? n - 1 : -9;
                if (to === -9)
                    return;
                e.preventDefault();
                pick((to + n) % n, true);
                btns[cur].focus();
            });
            paint();
            place();
            this.onCleanup(() => {
                stop?.();
                this._pick = null;
                root.remove();
            });
        }
    }, { id: 'refract-bar-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineRefractBar = defineRefractBar;
exports.parseTabs = parseTabs;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/refract-bar-CF0MTvv6.cjs.map