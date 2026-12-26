'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const PARTS = ['bust', 'waist', 'hip'];
function defineSizeChart(tag = 'usa-size-chart') {
    const ctor = base.defineElement(tag, (Base) => class SizeChart extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['bust', 'waist', 'hip', 'sizes', 'label', 'disabled', 'haptics'];
        }
        get bust() {
            return this._api?.get('bust') ?? this.num('bust', 88);
        }
        get waist() {
            return this._api?.get('waist') ?? this.num('waist', 70);
        }
        get hip() {
            return this._api?.get('hip') ?? this.num('hip', 94);
        }
        get size() {
            return this._api?.size() ?? '';
        }
        get by() {
            return this._api?.by() ?? 'bust';
        }
        measure(part, cm) {
            this._api?.set(part, cm, false);
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Size chart');
            const sizes = sewKit18.parseSizes(this.str('sizes', ''));
            const at = {
                bust: Math.round(fieldKit18.fclamp(this.num('bust', 88), 50, 200)),
                waist: Math.round(fieldKit18.fclamp(this.num('waist', 70), 40, 200)),
                hip: Math.round(fieldKit18.fclamp(this.num('hip', 94), 50, 200)),
            };
            const root = fieldKit18.el('div', 'usa-sew usa-size-chart');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const inputs = fieldKit18.el('div', 'usa-size-chart-inputs');
            const spins = {};
            for (const p of PARTS) {
                const f = fieldKit18.el('div', 'usa-sew-field');
                const s = fieldKit18.el('div', 'usa-sew-spin usa-size-chart-spin');
                s.setAttribute('role', 'spinbutton');
                s.dataset.part = p;
                s.tabIndex = disabled ? -1 : 0;
                if (disabled)
                    s.setAttribute('aria-disabled', 'true');
                f.append(s, fieldKit18.el('span', 'usa-sew-label', p[0].toUpperCase() + p.slice(1)));
                inputs.append(f);
                spins[p] = s;
            }
            const table = fieldKit18.el('div', 'usa-size-chart-table');
            table.setAttribute('role', 'list');
            table.setAttribute('aria-label', `${label}: sizes`);
            table.style.setProperty('--n', String(sizes.length));
            const cells = sizes.map((z) => {
                const c = fieldKit18.el('span', '', z.name);
                c.setAttribute('role', 'listitem');
                c.setAttribute('aria-label', `Size ${z.name}: bust ${z.bust}, waist ${z.waist}, hip ${z.hip} cm`);
                table.append(c);
                return c;
            });
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(inputs, table, read, status);
            this.append(root);
            const pick = () => sewKit18.pickSize(at.bust, at.waist, at.hip, sizes);
            const draw = () => {
                for (const p of PARTS) {
                    const s = spins[p];
                    s.textContent = `${at[p]}`;
                    s.setAttribute('aria-label', `${label}: ${p} in cm`);
                    s.setAttribute('aria-valuemin', p === 'waist' ? '40' : '50');
                    s.setAttribute('aria-valuemax', '200');
                    s.setAttribute('aria-valuenow', String(at[p]));
                    s.setAttribute('aria-valuetext', `${at[p]} cm`);
                }
                const { size, by } = pick();
                cells.forEach((c, i) => c.setAttribute('aria-current', String(i === size)));
                const z = sizes[size];
                const over = at[by] > z[by];
                read.textContent = over ? `Size ${z.name} · your ${by} is past the chart; grade up` : `Size ${z.name} · set by the ${by}`;
            };
            const set = (p, n, why) => {
                if (disabled)
                    return;
                const v = Math.round(fieldKit18.fclamp(n, p === 'waist' ? 40 : 50, 200));
                if (v === at[p])
                    return;
                const was = pick().size;
                at[p] = v;
                draw();
                const { size, by } = pick();
                if (why)
                    microKit16.tick(this, size !== was ? 8 : 3);
                if (size !== was)
                    status.textContent = `Size ${sizes[size].name}, set by the ${by}`;
                this.emit('change', { bust: at.bust, waist: at.waist, hip: at.hip, size: sizes[size].name, by });
            };
            this._api = { get: (p) => at[p], set, size: () => sizes[pick().size].name, by: () => pick().by };
            draw();
            fieldKit18.fieldPress(this, '.usa-size-chart-spin', { keys: [] });
            for (const p of PARTS) {
                this.listen(spins[p], 'keydown', (e) => {
                    if (disabled)
                        return;
                    const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : e.key === 'PageUp' ? 5 : e.key === 'PageDown' ? -5 : null;
                    if (d === null)
                        return;
                    e.preventDefault();
                    set(p, at[p] + d, true);
                });
            }
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineSizeChart = defineSizeChart;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/size-chart.cjs.map