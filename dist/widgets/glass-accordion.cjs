'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassAccordion(tag = 'usa-glass-accordion') {
    const ctor = base.defineElement(tag, (Base) => class GlassAccordion extends Base {
        static get observedAttributes() {
            return ['variant', 'multiple', 'tempo'];
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const id = moments.uniqueId('usa-lg-acc');
            const variant = glass33.oneOf(this.getAttribute('variant'), ['list', 'tiles', 'pills'], 'list');
            const multiple = this.flag('multiple') && variant !== 'pills';
            const root = moments.make('div', 'usa-lg usa-lg-acc');
            root.dataset.variant = variant;
            const glasses = [];
            const row = variant === 'pills' ? moments.make('div', 'usa-lg-acc-pills') : null;
            const stage = variant === 'pills' ? moments.make('div', 'usa-lg-glass usa-lg-acc-stage') : null;
            if (variant === 'list')
                root.classList.add('usa-lg-glass');
            const sections = glass33.keptElements(this, 'details');
            const items = sections.map((d, i) => {
                const summary = d.querySelector(':scope > summary');
                const title = (summary?.textContent || `Section ${i + 1}`).trim();
                const btn = moments.make('button', variant === 'pills' ? 'usa-lg-glass usa-lg-acc-pill' : 'usa-lg-acc-head');
                btn.type = 'button';
                btn.id = `${id}-h${i}`;
                btn.setAttribute('aria-controls', `${id}-p${i}`);
                const ic = glass33.glassIcon(summary?.dataset?.icon, 18);
                if (ic)
                    btn.append(ic);
                btn.append(moments.make('span', 'usa-lg-acc-title', title));
                if (variant !== 'pills') {
                    const c = glass33.glassIcon('chevron', 14);
                    if (c)
                        btn.appendChild(moments.make('span', 'usa-lg-acc-chev')).append(c);
                }
                const region = moments.make('div', 'usa-lg-acc-region');
                region.id = `${id}-p${i}`;
                region.setAttribute('role', 'region');
                region.setAttribute('aria-labelledby', btn.id);
                const inner = moments.make('div', 'usa-lg-acc-inner');
                for (const n of Array.from(d.childNodes))
                    if (n !== summary)
                        inner.append(n.cloneNode(true));
                region.append(inner);
                if (variant === 'pills') {
                    row.append(btn);
                    stage.append(region);
                }
                else {
                    const wrap = moments.make('div', variant === 'tiles' ? 'usa-lg-glass usa-lg-acc-tile' : 'usa-lg-acc-item');
                    wrap.appendChild(moments.make('h3', 'usa-lg-acc-h')).append(btn);
                    wrap.append(region);
                    root.append(wrap);
                    if (variant === 'tiles')
                        glasses.push(glass33.glassify(wrap, { strength: 16 }));
                }
                return { btn, region, wrap: btn.closest('.usa-lg-acc-tile,.usa-lg-acc-item'), open: d.open };
            });
            if (row && stage) {
                root.append(row, stage);
                items.forEach((it) => glasses.push(glass33.glassify(it.btn, { strength: 12 })));
                glasses.push(glass33.glassify(stage, { strength: 20, dispersion: 0.1 }));
                // one at a time
                let seen = false;
                items.forEach((it) => {
                    if (it.open && !seen)
                        seen = true;
                    else
                        it.open = false;
                });
            }
            else if (!multiple) {
                let seen = false;
                items.forEach((it) => {
                    if (it.open && !seen)
                        seen = true;
                    else
                        it.open = false;
                });
            }
            if (variant === 'list')
                glasses.push(glass33.glassify(root, { strength: 16 }));
            this.append(root);
            const anims = new Map();
            const paint = (i, animate) => {
                const it = items[i];
                it.btn.setAttribute('aria-expanded', String(it.open));
                it.wrap?.toggleAttribute('data-open', it.open);
                it.btn.toggleAttribute('data-open', it.open);
                const r = it.region;
                anims.get(r)?.cancel();
                const ms = glass33.tempoOf(this) === 'quick' || this.reduced ? (this.reduced ? 0 : 250) : 450;
                if (it.open) {
                    r.hidden = false;
                    if (animate && ms && typeof r.animate === 'function') {
                        const h = r.scrollHeight;
                        const a = r.animate(variant === 'pills'
                            ? [{ height: '0px', opacity: 0, transform: 'scale(.92)' }, { height: `${h}px`, opacity: 1, transform: 'none' }]
                            : [{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: ms, easing: glass33.SPRING_OUT });
                        anims.set(r, a);
                    }
                }
                else if (animate && ms && !r.hidden && typeof r.animate === 'function') {
                    const h = r.scrollHeight;
                    const a = r.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: ms * 0.6, easing: glass33.SOFT_OUT });
                    anims.set(r, a);
                    a.onfinish = () => {
                        if (!it.open)
                            r.hidden = true;
                    };
                }
                else
                    r.hidden = true;
                if (stage)
                    stage.toggleAttribute('data-open', items.some((x) => x.open));
            };
            items.forEach((_, i) => paint(i, false));
            const toggle = (i) => {
                const it = items[i];
                it.open = !it.open;
                if (it.open && !multiple)
                    items.forEach((x, k) => {
                        if (k !== i && x.open) {
                            x.open = false;
                            paint(k, true);
                        }
                    });
                paint(i, true);
                microKit16.tick(this, 6);
                this.emit('toggle', { index: i, open: it.open });
                if (stage)
                    window.setTimeout(() => glasses[glasses.length - 1].refresh(), 480);
            };
            items.forEach((it, i) => this.listen(it.btn, 'click', () => toggle(i)));
            glass33.rovingList(root, variant === 'pills' ? '.usa-lg-acc-pill' : '.usa-lg-acc-head', (t, type, fn) => this.listen(t, type, fn), (el) => el.click(), { horizontal: variant === 'pills' });
            items.forEach((it, i) => (it.btn.tabIndex = i === 0 ? 0 : -1));
            this.onCleanup(() => {
                anims.forEach((a) => a.cancel());
                glasses.forEach((g) => g.dispose());
                root.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassAccordion = defineGlassAccordion;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-accordion.cjs.map