'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function readLayers(host) {
    const item = (o) => {
        const label = (o.textContent || '').trim();
        const it = { value: o.getAttribute('value') ?? label, label };
        if (o.dataset.description)
            it.description = o.dataset.description;
        if (o.dataset.keywords)
            it.keywords = o.dataset.keywords;
        if (o.dataset.icon)
            it.icon = o.dataset.icon;
        if (o.hasAttribute('disabled'))
            it.disabled = true;
        return it;
    };
    const layers = [];
    const loose = [];
    for (const el of glass33.keptElements(host)) {
        if (el.tagName === 'OPTGROUP') {
            const l = { name: el.getAttribute('label') || 'Results', items: Array.from(el.querySelectorAll('option')).map(item) };
            const ic = el.dataset.icon;
            if (ic)
                l.icon = ic;
            layers.push(l);
        }
        else if (el.tagName === 'OPTION')
            loose.push(item(el));
    }
    if (loose.length)
        layers.push({ name: 'Results', items: loose });
    return layers;
}
function defineGlassSearch(tag = 'usa-glass-search') {
    const ctor = base.defineElement(tag, (Base) => class GlassSearch extends Base {
        constructor() {
            super(...arguments);
            this._input = null;
            this._pending = '';
        }
        static get observedAttributes() {
            return ['placeholder', 'label', 'layers-after', 'limit', 'width', 'name'];
        }
        get value() {
            return this._input ? this._input.value : this._pending;
        }
        set value(v) {
            if (this._input)
                this._input.value = String(v);
            else
                this._pending = String(v);
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const id = moments.uniqueId('usa-lg-search');
            const layers = readLayers(this);
            const limit = glass33.numIn(this.getAttribute('limit'), 1, 50, 8);
            const after = glass33.numIn(this.getAttribute('layers-after'), 0, 60000, 2000);
            const root = moments.make('div', 'usa-lg usa-lg-search');
            root.style.setProperty('--lg-w', this.str('width', '20rem'));
            root.setAttribute('role', 'search');
            const field = moments.make('div', 'usa-lg-glass usa-lg-search-field');
            const lead = moments.make('span', 'usa-lg-search-icon');
            lead.append(glass33.glassIcon('search', 18));
            const box = moments.make('span', 'usa-lg-search-box');
            const input = moments.make('input', 'usa-lg-search-input');
            input.type = 'search';
            input.autocomplete = 'off';
            input.spellcheck = false;
            input.placeholder = this.str('placeholder', 'Search');
            input.setAttribute('aria-label', this.str('label', input.placeholder));
            input.setAttribute('role', 'combobox');
            input.setAttribute('aria-autocomplete', 'both');
            input.setAttribute('aria-expanded', 'false');
            input.setAttribute('aria-controls', `${id}-r`);
            if (this.getAttribute('name'))
                input.name = this.getAttribute('name');
            input.value = this._pending;
            this._input = input;
            const ghost = moments.make('span', 'usa-lg-search-ghost');
            ghost.setAttribute('aria-hidden', 'true');
            const typed = moments.make('span', 'usa-lg-search-typed');
            const rest = moments.make('span', 'usa-lg-search-rest');
            ghost.append(typed, rest);
            box.append(ghost, input);
            const chip = moments.make('button', 'usa-lg-search-chip');
            chip.type = 'button';
            chip.hidden = true;
            const clear = moments.make('button', 'usa-lg-search-clear');
            clear.type = 'button';
            clear.setAttribute('aria-label', 'Clear');
            clear.append(glass33.glassIcon('x', 12));
            field.append(lead, chip, box, clear);
            const drops = moments.make('div', 'usa-lg-search-drops');
            drops.setAttribute('role', 'group');
            drops.setAttribute('aria-label', 'Search in');
            const dropEls = layers.slice(0, 4).map((l, i) => {
                const d = moments.make('button', 'usa-lg-glass usa-lg-search-drop');
                d.type = 'button';
                d.style.setProperty('--i', String(i));
                d.dataset.layer = l.name;
                const ic = glass33.glassIcon(l.icon, 16);
                if (ic)
                    d.append(ic);
                d.append(moments.make('span', '', l.name));
                drops.append(d);
                return d;
            });
            const results = moments.make('div', 'usa-lg-glass usa-lg-panel usa-lg-search-results');
            results.id = `${id}-r`;
            results.setAttribute('role', 'listbox');
            results.setAttribute('aria-label', 'Results');
            const status = moments.make('span', 'usa-sr');
            status.setAttribute('role', 'status');
            root.append(field, drops, results, status);
            this.append(root);
            const glasses = [glass33.glassify(field, { strength: 16 }), glass33.glassify(results, { strength: 20, dispersion: 0.1 }), ...dropEls.map((d) => glass33.glassify(d, { strength: 10, dispersion: 0.14 }))];
            let only = null;
            let rows = [];
            let active = -1;
            let idle = 0;
            const setActive = (i) => {
                active = rows.length ? glass33.clamp(i, 0, rows.length - 1) : -1;
                rows.forEach((r, k) => r.el.setAttribute('aria-selected', String(k === active)));
                if (active >= 0) {
                    input.setAttribute('aria-activedescendant', rows[active].el.id);
                    rows[active].el.scrollIntoView?.({ block: 'nearest' });
                }
                else
                    input.removeAttribute('aria-activedescendant');
            };
            const showGhost = () => {
                const q = input.value;
                const best = rows[0]?.item.label || '';
                const restText = document.activeElement === input && input.selectionStart === q.length ? glass33.completion(q, best) : '';
                typed.textContent = q;
                rest.textContent = restText;
            };
            const render = () => {
                const q = input.value;
                root.toggleAttribute('data-filled', !!q);
                const found = q.trim() || only ? glass33.searchLayers(layers, q, only, limit) : [];
                results.textContent = '';
                rows = [];
                let last = '';
                found.forEach(({ layer, item }, i) => {
                    if (layer !== last && (layers.length > 1 || only)) {
                        const h = moments.make('div', 'usa-lg-menu-label', layer);
                        h.setAttribute('role', 'presentation');
                        results.append(h);
                        last = layer;
                    }
                    const el = moments.make('div', 'usa-lg-item usa-lg-option');
                    el.id = `${id}-o${i}`;
                    el.setAttribute('role', 'option');
                    if (item.disabled)
                        el.setAttribute('aria-disabled', 'true');
                    const ic = glass33.glassIcon(item.icon, 18);
                    if (ic)
                        el.append(ic);
                    const t = moments.make('span', 'usa-lg-item-text');
                    t.append(moments.make('span', 'usa-lg-item-label', item.label));
                    if (item.description)
                        t.append(moments.make('span', 'usa-lg-item-desc', item.description));
                    el.append(t);
                    el.style.setProperty('--glass-i', String(i));
                    results.append(el);
                    rows.push({ el, layer, item });
                });
                const open = rows.length > 0;
                root.toggleAttribute('data-open', open);
                input.setAttribute('aria-expanded', String(open));
                status.textContent = q.trim() ? (rows.length ? `${rows.length} results` : 'No results') : '';
                setActive(open ? 0 : -1);
                showGhost();
                if (open)
                    glasses[1].refresh();
            };
            const setOnly = (l) => {
                only = l;
                chip.hidden = !l;
                chip.textContent = l || '';
                chip.setAttribute('aria-label', l ? `Searching ${l}. Press to search everywhere` : '');
                root.toggleAttribute('data-only', !!l);
                dropEls.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.layer === l)));
                this.emit('layer', { layer: l });
                render();
            };
            const rest_ = () => {
                clearTimeout(idle);
                root.removeAttribute('data-drops');
                if (!after || only || !dropEls.length)
                    return;
                idle = window.setTimeout(() => {
                    if (root.contains(document.activeElement))
                        root.dataset.drops = '';
                }, after);
            };
            const pick = (i) => {
                const r = rows[i];
                if (!r || r.item.disabled)
                    return;
                input.value = r.item.label;
                microKit16.tick(this, 6);
                this.emit('select', { value: r.item.value, label: r.item.label, layer: r.layer });
                rows = [];
                results.textContent = '';
                root.removeAttribute('data-open');
                input.setAttribute('aria-expanded', 'false');
                showGhost();
            };
            this.listen(input, 'input', () => {
                render();
                rest_();
                this.emit('input', { query: input.value });
            });
            this.listen(input, 'focus', () => {
                root.dataset.focus = '';
                rest_();
                showGhost();
            });
            this.listen(root, 'focusout', (e) => {
                if (e.relatedTarget && root.contains(e.relatedTarget))
                    return;
                delete root.dataset.focus;
                clearTimeout(idle);
                root.removeAttribute('data-drops');
                root.removeAttribute('data-open');
                input.setAttribute('aria-expanded', 'false');
                showGhost();
            });
            this.listen(input, 'keydown', (e) => {
                rest_();
                const accept = () => {
                    if (!rest.textContent)
                        return false;
                    e.preventDefault();
                    input.value += rest.textContent;
                    render();
                    return true;
                };
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (!rows.length)
                        render();
                    setActive(active + 1);
                }
                else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActive(active - 1);
                }
                else if (e.key === 'Enter') {
                    if (active >= 0) {
                        e.preventDefault();
                        pick(active);
                    }
                }
                else if (e.key === 'Tab' && !e.shiftKey)
                    accept();
                else if (e.key === 'ArrowRight' && input.selectionStart === input.value.length)
                    accept();
                else if (e.key === 'Escape') {
                    if (root.hasAttribute('data-open')) {
                        e.preventDefault();
                        root.removeAttribute('data-open');
                        input.setAttribute('aria-expanded', 'false');
                    }
                    else if (input.value || only) {
                        e.preventDefault();
                        input.value = '';
                        setOnly(null);
                    }
                }
                else if (e.key === 'Backspace' && !input.value && only)
                    setOnly(null);
            });
            this.listen(input, 'keyup', showGhost);
            this.listen(input, 'click', showGhost);
            this.listen(results, 'pointerdown', (e) => e.preventDefault());
            this.listen(results, 'click', (e) => {
                const el = e.target.closest('[role="option"]');
                const i = rows.findIndex((r) => r.el === el);
                if (i >= 0)
                    pick(i);
            });
            this.listen(results, 'pointermove', (e) => {
                const el = e.target.closest('[role="option"]');
                const i = rows.findIndex((r) => r.el === el);
                if (i >= 0 && i !== active)
                    setActive(i);
            });
            this.listen(drops, 'click', (e) => {
                const d = e.target.closest('.usa-lg-search-drop');
                if (!d)
                    return;
                microKit16.tick(this, 6);
                setOnly(only === d.dataset.layer ? null : d.dataset.layer || null);
                input.focus();
            });
            this.listen(chip, 'click', () => {
                setOnly(null);
                input.focus();
            });
            this.listen(clear, 'click', () => {
                input.value = '';
                setOnly(null);
                input.focus();
                this.emit('input', { query: '' });
            });
            render();
            this.onCleanup(() => {
                clearTimeout(idle);
                glasses.forEach((g) => g.dispose());
                this._pending = input.value;
                this._input = null;
                root.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassSearch = defineGlassSearch;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-search.cjs.map