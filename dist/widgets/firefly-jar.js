import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { f as fclamp, e as el, l as liveNote, k as fieldGlow, a as fieldPress, G as fireflyPhase, H as fireflySpot } from '../chunks/field-kit-18-DJyvcqGi.js';
import { c as css } from '../chunks/field-kit-18-I3D_dbqM.js';

function defineFireflyJar(tag = 'usa-firefly-jar') {
    const ctor = defineElement(tag, (Base) => class FireflyJar extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'max', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? Math.max(0, Math.round(this.num('value', 3)));
        }
        set value(n) {
            if (this._api)
                this._api.set(n);
            else
                this.setAttribute('value', String(n));
        }
        catchOne() {
            this._api?.add();
        }
        release() {
            this._api?.release();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Firefly jar');
            const max = fclamp(Math.round(this.num('max', 12)), 1, 40);
            let n = fclamp(Math.round(this.num('value', 3)), 0, max);
            const root = el('div', 'usa-field usa-firefly-jar');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const jar = el('button', 'usa-firefly-jar-jar');
            jar.type = 'button';
            jar.disabled = disabled;
            const lid = el('span', 'usa-firefly-jar-lid');
            const glass = el('span', 'usa-firefly-jar-glass');
            lid.setAttribute('aria-hidden', 'true');
            glass.setAttribute('aria-hidden', 'true');
            jar.append(lid, glass);
            const row = el('div', 'usa-field-row');
            const read = el('span', 'usa-field-read');
            const go = el('button', 'usa-field-btn usa-firefly-jar-release', 'Let them go');
            go.type = 'button';
            row.append(read, go);
            const status = liveNote();
            root.append(jar, row, status);
            this.append(root);
            const fly = (i) => {
                const f = el('i');
                const [x, y] = fireflySpot(i);
                f.style.setProperty('--x', `${x}%`);
                f.style.setProperty('--y', `${y}%`);
                f.style.setProperty('--ph', String(fireflyPhase(i)));
                return f;
            };
            let glow = () => { };
            const draw = () => {
                while (glass.children.length > n)
                    glass.lastElementChild?.remove();
                while (glass.children.length < n)
                    glass.append(fly(glass.children.length));
                read.textContent = `${n} / ${max}`;
                jar.setAttribute('aria-label', n >= max ? `${label}: full, ${n} fireflies` : `Catch a firefly. ${label}: ${n} of ${max}`);
                go.disabled = disabled || n <= 0;
                root.toggleAttribute('data-full', n >= max);
                glow();
            };
            const add = () => {
                if (disabled || n >= max)
                    return;
                n++;
                draw();
                tick(this, 5);
                status.textContent = n >= max ? `The jar is full: ${n}` : `${n} in the jar`;
                this.emit('change', { value: n });
            };
            const release = () => {
                if (disabled || n <= 0)
                    return;
                const count = n;
                if (!this.reduced) {
                    // they fly out of the open jar once, then are gone
                    const out = el('span', 'usa-firefly-jar-away');
                    out.setAttribute('aria-hidden', 'true');
                    for (const f of Array.from(glass.children))
                        out.append(f);
                    jar.append(out);
                    setTimeout(() => out.remove(), 1400);
                }
                n = 0;
                draw();
                tick(this, [6, 40, 6]);
                status.textContent = `Let ${count} go`;
                this.emit('release', { count });
                this.emit('change', { value: 0 });
            };
            this._api = { v: () => n, set: (x) => ((n = fclamp(Math.round(x), 0, max)), draw()), add, release };
            glow = fieldGlow(this, glass, () => n > 0 && !disabled);
            draw();
            fieldPress(this, '.usa-firefly-jar-jar, .usa-field-btn');
            this.listen(jar, 'click', add);
            this.listen(go, 'click', release);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFireflyJar };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/firefly-jar.js.map