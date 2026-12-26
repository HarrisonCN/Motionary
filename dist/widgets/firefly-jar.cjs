'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var fieldKit18$1 = require('../chunks/field-kit-18-B5QGOqgW.cjs');
var fieldKit18 = require('../chunks/field-kit-18-CkaqYhqF.cjs');

function defineFireflyJar(tag = 'usa-firefly-jar') {
    const ctor = base.defineElement(tag, (Base) => class FireflyJar extends Base {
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
            const max = fieldKit18$1.fclamp(Math.round(this.num('max', 12)), 1, 40);
            let n = fieldKit18$1.fclamp(Math.round(this.num('value', 3)), 0, max);
            const root = fieldKit18$1.el('div', 'usa-field usa-firefly-jar');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const jar = fieldKit18$1.el('button', 'usa-firefly-jar-jar');
            jar.type = 'button';
            jar.disabled = disabled;
            const lid = fieldKit18$1.el('span', 'usa-firefly-jar-lid');
            const glass = fieldKit18$1.el('span', 'usa-firefly-jar-glass');
            lid.setAttribute('aria-hidden', 'true');
            glass.setAttribute('aria-hidden', 'true');
            jar.append(lid, glass);
            const row = fieldKit18$1.el('div', 'usa-field-row');
            const read = fieldKit18$1.el('span', 'usa-field-read');
            const go = fieldKit18$1.el('button', 'usa-field-btn usa-firefly-jar-release', 'Let them go');
            go.type = 'button';
            row.append(read, go);
            const status = fieldKit18$1.liveNote();
            root.append(jar, row, status);
            this.append(root);
            const fly = (i) => {
                const f = fieldKit18$1.el('i');
                const [x, y] = fieldKit18$1.fireflySpot(i);
                f.style.setProperty('--x', `${x}%`);
                f.style.setProperty('--y', `${y}%`);
                f.style.setProperty('--ph', String(fieldKit18$1.fireflyPhase(i)));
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
                microKit16.tick(this, 5);
                status.textContent = n >= max ? `The jar is full: ${n}` : `${n} in the jar`;
                this.emit('change', { value: n });
            };
            const release = () => {
                if (disabled || n <= 0)
                    return;
                const count = n;
                if (!this.reduced) {
                    // they fly out of the open jar once, then are gone
                    const out = fieldKit18$1.el('span', 'usa-firefly-jar-away');
                    out.setAttribute('aria-hidden', 'true');
                    for (const f of Array.from(glass.children))
                        out.append(f);
                    jar.append(out);
                    setTimeout(() => out.remove(), 1400);
                }
                n = 0;
                draw();
                microKit16.tick(this, [6, 40, 6]);
                status.textContent = `Let ${count} go`;
                this.emit('release', { count });
                this.emit('change', { value: 0 });
            };
            this._api = { v: () => n, set: (x) => ((n = fieldKit18$1.fclamp(Math.round(x), 0, max)), draw()), add, release };
            glow = fieldKit18$1.fieldGlow(this, glass, () => n > 0 && !disabled);
            draw();
            fieldKit18$1.fieldPress(this, '.usa-firefly-jar-jar, .usa-field-btn');
            this.listen(jar, 'click', add);
            this.listen(go, 'click', release);
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'field-kit-18', text: fieldKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFireflyJar = defineFireflyJar;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/firefly-jar.cjs.map