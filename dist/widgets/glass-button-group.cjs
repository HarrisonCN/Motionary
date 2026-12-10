'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var glass33 = require('../chunks/glass-33-DKPMgjZF.cjs');

function defineGlassButtonGroup(tag = 'usa-glass-button-group') {
    const ctor = base.defineElement(tag, (Base) => class GlassButtonGroup extends Base {
        static get observedAttributes() {
            return ['label', 'orientation', 'size', 'material', 'reveal', 'color'];
        }
        mount() {
            this.onCleanup(glass33.tuck(this));
            const vertical = this.getAttribute('orientation') === 'vertical';
            const reveal = this.flag('reveal');
            const bar = moments.make('div', 'usa-lg usa-lg-glass usa-lg-group');
            bar.setAttribute('role', 'toolbar');
            const name = this.getAttribute('label');
            if (name)
                bar.setAttribute('aria-label', name);
            if (vertical) {
                bar.dataset.vertical = '';
                bar.setAttribute('aria-orientation', 'vertical');
            }
            bar.dataset.size = glass33.oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            bar.dataset.material = glass33.oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            const color = this.getAttribute('color');
            if (color)
                bar.style.setProperty('--lg-color', color);
            if (reveal)
                bar.dataset.reveal = '';
            const pairs = [];
            for (const s of glass33.keptElements(this)) {
                if (s.tagName === 'HR') {
                    const d = moments.make('span', 'usa-lg-group-sep');
                    d.setAttribute('role', 'separator');
                    if (!vertical)
                        d.setAttribute('aria-orientation', 'vertical');
                    bar.append(d);
                    continue;
                }
                if (s.tagName !== 'BUTTON' && s.tagName !== 'A')
                    continue;
                const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
                const b = moments.make('button', 'usa-lg-group-btn');
                b.type = 'button';
                b.tabIndex = pairs.length ? -1 : 0;
                b.dataset.value = s.getAttribute('value') ?? text;
                b.dataset.label = text;
                if (s.hasAttribute('disabled'))
                    b.disabled = true;
                if (s.hasAttribute('data-destructive'))
                    b.dataset.destructive = '';
                const ic = glass33.glassIcon(s.dataset.icon, 18);
                if (ic)
                    b.append(ic);
                const lab = moments.make('span', 'usa-lg-group-text', text);
                if (ic && (reveal || s.hasAttribute('data-icon-only'))) {
                    b.setAttribute('aria-label', s.getAttribute('aria-label') || text);
                    lab.setAttribute('aria-hidden', 'true');
                    b.dataset.iconOnly = '';
                }
                if (text)
                    b.append(lab);
                const menu = s.getAttribute('data-menu');
                if (menu) {
                    b.setAttribute('aria-haspopup', 'menu');
                    b.setAttribute('aria-expanded', 'false');
                    b.dataset.menu = menu;
                }
                bar.append(b);
                pairs.push([b, s]);
            }
            this.append(bar);
            const glass = glass33.glassify(bar, { strength: 16, dispersion: 0.1 });
            const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => glass.refresh()) : null;
            ro?.observe(bar);
            glass33.rovingList(bar, '.usa-lg-group-btn', (t, type, fn) => this.listen(t, type, fn), (el) => el.click(), { horizontal: !vertical });
            this.listen(bar, 'pointerdown', (e) => {
                const b = e.target.closest('.usa-lg-group-btn');
                if (b)
                    glass33.pressLight(b, e);
            });
            this.listen(bar, 'click', (e) => {
                const b = e.target.closest('.usa-lg-group-btn');
                if (!b || b.disabled)
                    return;
                const pair = pairs.find(([x]) => x === b);
                microKit16.tick(this, 6);
                if (b.dataset.menu) {
                    let m = null;
                    try {
                        m = document.querySelector(b.dataset.menu);
                    }
                    catch {
                        m = null;
                    }
                    if (m && typeof m.openFrom === 'function')
                        m.openFrom(b);
                    return;
                }
                this.emit('select', { value: b.dataset.value || '', label: b.dataset.label || '' });
                pair?.[1].click();
            });
            this.onCleanup(() => {
                ro?.disconnect();
                glass.dispose();
                bar.remove();
            });
        }
    }, { id: 'glass-33', text: glass33.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGlassButtonGroup = defineGlassButtonGroup;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-button-group.cjs.map