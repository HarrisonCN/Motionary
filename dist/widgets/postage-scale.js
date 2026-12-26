import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { q as parseRates, P as POST_BANDS, s as scaleAngle, r as bandOf, m as money } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { f as fclamp, e as el, s as svgOf, l as liveNote, j as fieldFollow, a as fieldPress, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

function definePostageScale(tag = 'usa-postage-scale') {
    const ctor = defineElement(tag, (Base) => class PostageScale extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'rates', 'currency', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, this.num('value', 0));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, null);
            else
                this.setAttribute('value', String(n));
        }
        get band() {
            return this._api?.band()?.name ?? null;
        }
        get price() {
            return this._api?.band()?.price ?? null;
        }
        weigh(g) {
            this._api?.set(g, 'change');
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Letter scale');
            const max = Math.max(100, this.num('max', 2000));
            const cur = this.str('currency', '€');
            const custom = parseRates(this.str('rates', ''));
            const bands = custom.length ? custom : POST_BANDS;
            let g = fclamp(this.num('value', 0), 0, max);
            const root = el('div', 'usa-post usa-postage-scale');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const face = el('div', 'usa-postage-scale-face');
            // band arcs and ticks on a 240° dial (centre 85, 104; radius 74)
            const pt = (a, r) => {
                const t = ((a - 90) * Math.PI) / 180;
                return `${Math.round((85 + r * Math.cos(t)) * 10) / 10} ${Math.round((104 + r * Math.sin(t)) * 10) / 10}`;
            };
            let arcs = '', ticks = '', prev = 0;
            for (const b of bands) {
                if (prev >= max)
                    break;
                const a0 = scaleAngle(prev, max), a1 = scaleAngle(Math.min(b.max, max), max);
                arcs += `<path d="M${pt(a0, 70)} A70 70 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1, 70)}"/>`;
                prev = b.max;
            }
            for (let i = 0; i <= 20; i++) {
                const a = -120 + i * 12;
                ticks += `<line x1="${pt(a, i % 5 ? 62 : 58).replace(' ', '" y1="')}" x2="${pt(a, 66).replace(' ', '" y2="')}"/>`;
            }
            face.append(svgOf(`<path class="arc" d="M${pt(-120, 74)} A74 74 0 1 1 ${pt(120, 74)}"/><g class="bands">${arcs}</g><g class="ticks">${ticks}</g>`, 'usa-postage-scale-dial', '0 0 170 118'));
            const needle = el('span', 'usa-postage-scale-needle');
            needle.setAttribute('aria-hidden', 'true');
            face.append(needle);
            const pan = el('div', 'usa-postage-scale-pan');
            pan.tabIndex = disabled ? -1 : 0;
            if (disabled)
                pan.setAttribute('aria-disabled', 'true');
            const price = el('span', 'usa-postage-scale-price');
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(face, pan, price, read, status);
            this.append(root);
            const follow = fieldFollow(this, (x) => needle.style.setProperty('--a', `${Math.round(x * 10) / 10}deg`), scaleAngle(g, max));
            const sink = fieldFollow(this, (x) => pan.style.setProperty('--sink', `${Math.round(x * 10) / 10}px`), Math.min(6, g / 200));
            const bandNow = () => {
                const i = bandOf(g, bands);
                return i >= 0 ? bands[i] : null;
            };
            const words = () => {
                const b = bandNow();
                return b ? `${Math.round(g)} g, ${b.name}, ${money(b.price, cur)}` : `${Math.round(g)} g, over the last band`;
            };
            const draw = () => {
                const b = bandNow();
                ariaSlider(pan, label, Math.round(g), 0, max, words());
                price.textContent = b ? money(b.price, cur) : 'Too heavy';
                read.textContent = b ? `${Math.round(g)} g · ${b.name}` : `${Math.round(g)} g · over ${bands[bands.length - 1].max} g`;
                root.toggleAttribute('data-over', !b);
            };
            let lastBand = bandOf(g, bands);
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const v = fclamp(Math.round(n), 0, max);
                const changed = v !== g;
                g = v;
                follow.to(scaleAngle(g, max));
                sink.to(Math.min(6, g / 200));
                draw();
                const bi = bandOf(g, bands);
                if (bi !== lastBand)
                    tick(this, 6);
                lastBand = bi;
                const b = bandNow();
                const detail = { value: g, band: b ? b.name : null, price: b ? b.price : null };
                // literal event names, so the contract audit and the docs can see them
                if (why === 'input' && changed)
                    this.emit('input', detail);
                else if (why === 'change')
                    this.emit('change', detail);
                if (why === 'change')
                    status.textContent = words();
            };
            this._api = { v: () => g, set, band: bandNow };
            draw();
            fieldPress(this, '.usa-postage-scale-pan', { keys: [] });
            this.listen(pan, 'keydown', (e) => {
                if (disabled)
                    return;
                const step = e.shiftKey ? 50 : 5;
                const n = e.key === 'Home' ? 0 : sliderKey(g, e.key, 0, max, step, 100);
                if (n === null)
                    return;
                e.preventDefault();
                set(n, 'change');
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePostageScale };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/postage-scale.js.map