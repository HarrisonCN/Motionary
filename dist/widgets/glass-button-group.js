import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { k as css, t as tuck, o as oneOf, n as keptElements, q as glassIcon, g as glassify, r as rovingList, C as pressLight } from '../chunks/glass-33-DDpMW5gB.js';

function defineGlassButtonGroup(tag = 'usa-glass-button-group') {
    const ctor = defineElement(tag, (Base) => class GlassButtonGroup extends Base {
        static get observedAttributes() {
            return ['label', 'orientation', 'size', 'material', 'reveal', 'color'];
        }
        mount() {
            this.onCleanup(tuck(this));
            const vertical = this.getAttribute('orientation') === 'vertical';
            const reveal = this.flag('reveal');
            const bar = make('div', 'usa-lg usa-lg-glass usa-lg-group');
            bar.setAttribute('role', 'toolbar');
            const name = this.getAttribute('label');
            if (name)
                bar.setAttribute('aria-label', name);
            if (vertical) {
                bar.dataset.vertical = '';
                bar.setAttribute('aria-orientation', 'vertical');
            }
            bar.dataset.size = oneOf(this.getAttribute('size'), ['sm', 'md', 'lg'], 'md');
            bar.dataset.material = oneOf(this.getAttribute('material'), ['clear', 'frosted', 'tinted'], 'clear');
            const color = this.getAttribute('color');
            if (color)
                bar.style.setProperty('--lg-color', color);
            if (reveal)
                bar.dataset.reveal = '';
            const pairs = [];
            for (const s of keptElements(this)) {
                if (s.tagName === 'HR') {
                    const d = make('span', 'usa-lg-group-sep');
                    d.setAttribute('role', 'separator');
                    if (!vertical)
                        d.setAttribute('aria-orientation', 'vertical');
                    bar.append(d);
                    continue;
                }
                if (s.tagName !== 'BUTTON' && s.tagName !== 'A')
                    continue;
                const text = (s.textContent || '').replace(/\s+/g, ' ').trim();
                const b = make('button', 'usa-lg-group-btn');
                b.type = 'button';
                b.tabIndex = pairs.length ? -1 : 0;
                b.dataset.value = s.getAttribute('value') ?? text;
                b.dataset.label = text;
                if (s.hasAttribute('disabled'))
                    b.disabled = true;
                if (s.hasAttribute('data-destructive'))
                    b.dataset.destructive = '';
                const ic = glassIcon(s.dataset.icon, 18);
                if (ic)
                    b.append(ic);
                const lab = make('span', 'usa-lg-group-text', text);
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
            const glass = glassify(bar, { strength: 16, dispersion: 0.1 });
            const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => glass.refresh()) : null;
            ro?.observe(bar);
            rovingList(bar, '.usa-lg-group-btn', (t, type, fn) => this.listen(t, type, fn), (el) => el.click(), { horizontal: !vertical });
            this.listen(bar, 'pointerdown', (e) => {
                const b = e.target.closest('.usa-lg-group-btn');
                if (b)
                    pressLight(b, e);
            });
            this.listen(bar, 'click', (e) => {
                const b = e.target.closest('.usa-lg-group-btn');
                if (!b || b.disabled)
                    return;
                const pair = pairs.find(([x]) => x === b);
                tick(this, 6);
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
    }, { id: 'glass-33', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineGlassButtonGroup };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-button-group.js.map