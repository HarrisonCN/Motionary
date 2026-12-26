import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, f as cutLength, g as fabricCost, i as fabricArea } from '../chunks/sew-kit-18-CZPShGcT.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress, m as fieldDrag, n as sliderKey, o as ariaSlider } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineFabricBolt(tag = 'usa-fabric-bolt') {
    const ctor = defineElement(tag, (Base) => class FabricBolt extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'bolt', 'width', 'price', 'currency', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.v() ?? cutLength(fclamp(this.num('value', 1), 0, this.num('bolt', 10)));
        }
        set value(n) {
            if (this._api)
                this._api.set(n, false);
            else
                this.setAttribute('value', String(n));
        }
        get cost() {
            return fabricCost(this.value, this.num('price', 12));
        }
        get area() {
            return fabricArea(this.value, this.num('width', 140));
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Fabric bolt');
            const bolt = fclamp(this.num('bolt', 10), 0.5, 100);
            const width = Math.round(fclamp(this.num('width', 140), 30, 320));
            const price = Math.max(0, this.num('price', 12));
            const cur = this.str('currency', '€');
            let v = cutLength(fclamp(this.num('value', 1), 0, bolt));
            const root = el('div', 'usa-sew usa-fabric-bolt');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tbl = el('div', 'usa-fabric-bolt-table');
            const roll = el('span', 'usa-fabric-bolt-roll');
            const cloth = el('span', 'usa-fabric-bolt-cloth');
            roll.setAttribute('aria-hidden', 'true');
            cloth.setAttribute('aria-hidden', 'true');
            const end = el('span', 'usa-fabric-bolt-end');
            end.tabIndex = disabled ? -1 : 0;
            if (disabled)
                end.setAttribute('aria-disabled', 'true');
            tbl.append(cloth, roll, end);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(tbl, read, status);
            this.append(root);
            // the cloth on the table shows the cut against the whole bolt; the roll keeps what is left (its area, so its
            // diameter goes as the square root)
            const run = fieldFollow(this, (x) => {
                tbl.style.setProperty('--u', String(Math.round((x / bolt) * 10000) / 10000));
                tbl.style.setProperty('--r', String(Math.round(Math.sqrt(Math.max(0, 1 - x / bolt)) * 1000) / 1000));
            }, v);
            const money = (n) => `${cur}${n.toFixed(2)}`;
            const text = () => `${v.toFixed(1)} m, ${money(fabricCost(v, price))}, ${fabricArea(v, width)} square metres`;
            const draw = () => {
                ariaSlider(end, label, v, 0, bolt, text());
                read.textContent = v ? `${v.toFixed(1)} m × ${width} cm · ${fabricArea(v, width)} m² · ${money(fabricCost(v, price))}` : `${bolt} m on the bolt · ${money(price)} a metre`;
            };
            const set = (n, why) => {
                if (disabled && why)
                    return;
                const nv = cutLength(fclamp(n, 0, bolt));
                if (nv === v)
                    return;
                v = nv;
                run.to(v);
                draw();
                if (why)
                    tick(this, 3);
                status.textContent = text();
                this.emit('change', { metres: v, cost: fabricCost(v, price), area: fabricArea(v, width) });
            };
            this._api = { v: () => v, set };
            draw();
            fieldPress(this, '.usa-fabric-bolt-end', { keys: [] });
            fieldDrag(this, tbl, (x, _y, phase, r) => {
                if (phase === 'end')
                    return;
                set(((x - 36) / Math.max(1, r.width - 52)) * bolt, true);
            }, () => !disabled);
            this.listen(end, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = sliderKey(v, e.key, 0, bolt, 0.1, 1);
                if (n === null)
                    return;
                e.preventDefault();
                set(Math.round(n * 10) / 10, true);
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineFabricBolt };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/fabric-bolt.js.map