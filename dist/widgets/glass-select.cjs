'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

/** Options from `<option>` children (value, text, `disabled`, `data-icon`, `data-description`), else from an attribute. */
function readOptions(host, attr) {
    const kids = glass33.keptElements(host, 'option');
    if (!kids.length)
        return glass33.parseOptions(attr);
    return kids.slice(0, 64).map((o) => {
        const label = (o.textContent || '').trim() || o.getAttribute('value') || '';
        const value = o.getAttribute('value') ?? label;
        const out = { value, label };
        if (o.hasAttribute('disabled'))
            out.disabled = true;
        if (o.dataset.icon)
            out.icon = o.dataset.icon;
        if (o.dataset.description)
            out.description = o.dataset.description;
        return out;
    });
}
function defineGlassSelect(tag = 'usa-glass-select') {
    // contract-exempt: attr-unobserved(value) — the starting value; the element keeps the live value itself (set the property instead), so observing it would re-mount on every change
    const ctor = base.defineElement(tag, (Base) => class GlassSelect extends Base {
        constructor() {
            super(...arguments);
            this._v = null;
            this._pick = null;
            this._pop = null;
        }
        static get observedAttributes() {
            return ['options', 'label', 'placeholder', 'name', 'size', 'side', 'width', 'tempo', 'disabled'];
        }
        get value() {
            return this._v ?? this.str('value', '');
        }
        set value(v) {
            if (this._pick)
                this._pick(String(v), false);
            else
                this._v = String(v);
        }
        open() {
            this._pop?.open();
        }
        close() {
            this._pop?.close('api', false);
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const opts = readOptions(this, this.getAttribute('options'));
            const label = this.str('label', '');
            const placeholder = this.str('placeholder', 'Choose');
            const disabled = this.flag('disabled');
            const id = moments.uniqueId('usa-lg-sel');
            const root = moments.make('div', 'usa-lg usa-lg-select');
            root.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            root.style.setProperty('--lg-w', this.str('width', '16rem'));
            if (label) {
                const l = moments.make('span', 'usa-lg-field-label', label);
                l.id = `${id}-l`;
                root.append(l);
            }
            const trigger = moments.make('button', 'usa-lg-glass usa-lg-select-field');
            trigger.type = 'button';
            trigger.disabled = disabled;
            trigger.setAttribute('aria-haspopup', 'listbox');
            trigger.setAttribute('aria-expanded', 'false');
            trigger.setAttribute('aria-controls', `${id}-list`);
            if (label)
                trigger.setAttribute('aria-labelledby', `${id}-l ${id}-v`);
            const shown = moments.make('span', 'usa-lg-select-value');
            shown.id = `${id}-v`;
            const chev = moments.make('span', 'usa-lg-select-chev');
            const ic = glass33.glassIcon('chevron', 14);
            if (ic)
                chev.append(ic);
            trigger.append(shown, chev);
            const panel = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-list');
            panel.id = `${id}-list`;
            panel.setAttribute('role', 'listbox');
            if (label)
                panel.setAttribute('aria-labelledby', `${id}-l`);
            const rows = opts.map((o, i) => {
                const r = moments.make('div', 'usa-lg-item usa-lg-option');
                r.id = `${id}-o${i}`;
                r.setAttribute('role', 'option');
                r.dataset.value = o.value;
                r.dataset.label = o.label;
                r.tabIndex = -1;
                if (o.disabled)
                    r.setAttribute('aria-disabled', 'true');
                const ico = o.icon ? glass33.glassIcon(o.icon, 18) : null;
                if (ico)
                    r.append(ico);
                const t = moments.make('span', 'usa-lg-item-text');
                t.append(moments.make('span', 'usa-lg-item-label', o.label));
                if (o.description)
                    t.append(moments.make('span', 'usa-lg-item-desc', o.description));
                r.append(t, moments.make('span', 'usa-lg-item-tick'));
                r.querySelector('.usa-lg-item-tick').append(glass33.glassIcon('check', 16));
                panel.append(r);
                return r;
            });
            let input = null;
            if (this.getAttribute('name')) {
                input = moments.make('input');
                input.type = 'hidden';
                input.name = this.getAttribute('name');
                root.append(input);
            }
            root.append(trigger, panel);
            this.append(root);
            const glass = glass33.glassify(trigger, { strength: 14 });
            const pglass = glass33.glassify(panel, { strength: 20, dispersion: 0.1 });
            let cur = opts.findIndex((o) => o.value === this.value && !o.disabled);
            const paint = () => {
                const o = opts[cur];
                shown.textContent = o ? o.label : placeholder;
                root.toggleAttribute('data-empty', !o);
                rows.forEach((r, i) => r.setAttribute('aria-selected', String(i === cur)));
                if (input)
                    input.value = o ? o.value : '';
            };
            paint();
            const pick = (i, emit) => {
                if (i < 0 || opts[i]?.disabled)
                    return;
                const changed = i !== cur;
                cur = i;
                this._v = opts[i].value;
                paint();
                if (changed && emit) {
                    microKit16.tick(this, 6);
                    this.emit('change', { value: opts[i].value, label: opts[i].label });
                }
            };
            this._pick = (v, emit) => pick(opts.findIndex((o) => o.value === v), emit);
            const pop = glass33.createPop({
                trigger,
                panel,
                mode: 'neck',
                side: this.getAttribute('side') === 'top' ? 'top' : 'bottom',
                matchWidth: true,
                tempo: () => glass33.tempoOf(this),
                onOpen: () => {
                    pglass.refresh();
                    const k = cur >= 0 ? cur : opts.findIndex((o) => !o.disabled);
                    if (k >= 0)
                        roving.focus(k);
                    this.emit('open');
                },
                onClose: () => this.emit('close'),
            });
            this._pop = pop;
            const roving = glass33.rovingList(panel, '[role="option"]', (t, type, fn) => this.listen(t, type, fn), (el) => {
                pick(rows.indexOf(el), true);
                pop.close('pick', true);
            });
            this.listen(panel, 'click', (e) => {
                const r = e.target.closest('[role="option"]');
                if (!r || r.getAttribute('aria-disabled') === 'true')
                    return;
                pick(rows.indexOf(r), true);
                pop.close('pick', true);
            });
            this.listen(panel, 'pointermove', (e) => {
                const r = e.target.closest('[role="option"]');
                if (r && r !== document.activeElement && r.getAttribute('aria-disabled') !== 'true')
                    roving.focus(rows.indexOf(r));
            });
            this.listen(panel, 'keydown', (e) => {
                if (e.key === 'Tab')
                    pop.close('tab', false);
            });
            this.listen(trigger, 'click', () => !disabled && pop.toggle());
            this.listen(trigger, 'keydown', (e) => {
                if (disabled || pop.isOpen)
                    return;
                const dis = opts.map((o) => !!o.disabled);
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (e.altKey)
                        return pop.open();
                    let i = cur;
                    const dir = e.key === 'ArrowDown' ? 1 : -1;
                    for (let k = 0; k < opts.length; k++) {
                        i += dir;
                        if (i < 0 || i >= opts.length)
                            return;
                        if (!dis[i])
                            break;
                    }
                    pick(i, true);
                }
                else if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
                    const j = glass33.typeahead(opts.map((o) => o.label), dis, cur, e.key);
                    if (j >= 0) {
                        e.preventDefault();
                        pick(j, true);
                    }
                }
            });
            this.onCleanup(() => {
                pop.dispose();
                glass.dispose();
                pglass.dispose();
                root.remove();
                this._pick = null;
                this._pop = null;
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSelect = defineGlassSelect;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-select.cjs.map