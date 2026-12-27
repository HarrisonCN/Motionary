import { f as defineElement, r as raf } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { w as css, n as parseRail, l as parseProjects, x as sclamp, r as railKey } from '../chunks/scenes-18-CQQyaQw9.js';

const ICONS = {
    overview: '<rect x="5" y="5" width="6" height="6" rx="1.5"/><rect x="13" y="5" width="6" height="6" rx="1.5"/><rect x="5" y="13" width="6" height="6" rx="1.5"/><rect x="13" y="13" width="6" height="6" rx="1.5"/>',
    shoots: '<path d="M5 8.5h3l1.5-2h5L16 8.5h3v9.5H5z"/><circle cx="12" cy="13" r="3"/>',
    edits: '<path d="M5 8h14M5 16h14"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/>',
    clients: '<circle cx="9.5" cy="9.5" r="3"/><path d="M4.5 18.5c.8-3 2.8-4.5 5-4.5s4.2 1.5 5 4.5"/><path d="M15 6.8a3 3 0 0 1 0 5.4M17 14.4c1.2.7 2 2 2.4 4"/>',
    invoices: '<path d="M7 4.5h10v15l-2-1.3-1.7 1.3-1.6-1.3-1.7 1.3L8.3 18.2 7 19.5z"/><path d="M9.5 9h5M9.5 12h5"/>',
};
const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] || '<circle cx="12" cy="12" r="4"/>'}</svg>`;
const FOLD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 7l-5 5 5 5"/></svg>';
function defineStudioRail(tag = 'usa-studio-rail') {
    const ctor = defineElement(tag, (Base) => class StudioRail extends Base {
        constructor() {
            super(...arguments);
            this._pick = null;
            this._fold = null;
            this._value = '';
        }
        static get observedAttributes() {
            return ['name', 'role', 'items', 'value', 'projects', 'storage', 'user', 'user-role', 'collapsed', 'backdrop'];
        }
        get value() {
            return this._value;
        }
        set value(v) {
            if (this._pick)
                this._pick(String(v), false);
            else
                this.setAttribute('value', String(v));
        }
        changed(name) {
            if (this._pick && name === 'value')
                return this._pick(this.str('value', ''), false);
            if (this._fold && name === 'collapsed')
                return this._fold(this.flag('collapsed'));
            super.changed(name);
        }
        mount() {
            const items = parseRail(this.str('items', 'overview:Overview|shoots:Shoots|edits:Edits|clients:Clients|invoices:Invoices:2'));
            const projects = parseProjects(this.str('projects', 'Lisbon lookbook:34:amber|Studio Vela:9:green|Night market:41:pink'));
            const storage = Math.round(sclamp(this.num('storage', 64), 0, 100));
            const root = make('div', 'usa-scene usa-srl');
            if (this.str('backdrop', 'bokeh') !== 'none')
                root.dataset.backdrop = 'bokeh';
            const panel = make('nav', 'usa-sr-panel');
            panel.setAttribute('aria-label', this.str('name', 'Northlight'));
            // header
            const head = make('div', 'usa-sr-head');
            const logo = make('span', 'usa-sr-logo');
            logo.setAttribute('aria-hidden', 'true');
            const who = make('span', 'usa-sr-brand');
            who.append(make('b', '', this.str('name', 'Northlight')), make('small', '', this.str('role', 'Photo studio')));
            const fold = make('button', 'usa-sr-fold');
            fold.type = 'button';
            fold.innerHTML = FOLD;
            head.append(logo, who, fold);
            // items
            const list = make('ul', 'usa-sr-items');
            const tab = make('span', 'usa-sr-tab');
            tab.setAttribute('aria-hidden', 'true');
            const buttons = [];
            for (const it of items) {
                const li = make('li', '');
                const b = make('button', 'usa-sr-item');
                b.type = 'button';
                b.dataset.id = it.id;
                b.innerHTML = icon(it.id);
                b.append(make('span', 'usa-sr-label', it.label));
                if (it.badge)
                    b.append(make('span', 'usa-sr-badge', String(it.badge)));
                b.setAttribute('aria-label', it.badge ? `${it.label}, ${it.badge} new` : it.label);
                li.append(b);
                list.append(li);
                buttons.push(b);
            }
            list.append(tab);
            // projects
            const proj = make('div', 'usa-sr-projects');
            if (projects.length) {
                proj.append(make('small', 'usa-sr-k', 'Projects'));
                const ul = make('ul', '');
                for (const p of projects) {
                    const li = make('li', '');
                    const dot = make('i', '');
                    dot.style.background = p.color;
                    li.append(dot, make('span', 'usa-sr-label', p.name), make('span', 'usa-sr-count', String(p.count)));
                    ul.append(li);
                }
                proj.append(ul);
            }
            // storage + user
            const store = make('div', 'usa-sr-store');
            const ring = make('span', 'usa-sr-ring');
            ring.style.setProperty('--k', String(storage / 100));
            ring.setAttribute('role', 'img');
            ring.setAttribute('aria-label', `Storage ${storage}% used`);
            const st = make('span', 'usa-sr-label');
            st.append(make('b', '', 'Storage'), make('small', '', `${storage}% used`));
            const exp = make('button', 'usa-sr-expand', 'Expand');
            exp.type = 'button';
            store.append(ring, st, exp);
            const user = make('div', 'usa-sr-user');
            const face = make('span', 'usa-sr-face', (this.str('user', 'Ada Moreno').trim()[0] || 'A').toUpperCase());
            face.setAttribute('aria-hidden', 'true');
            const un = make('span', 'usa-sr-label');
            un.append(make('b', '', this.str('user', 'Ada Moreno')), make('small', '', this.str('user-role', 'Studio lead')));
            user.append(face, un);
            panel.append(head, list, proj, store, user);
            const rail = make('div', 'usa-sr-rail');
            rail.setAttribute('aria-hidden', 'true');
            for (let i = 0; i < 4; i++)
                rail.append(make('i', ''));
            root.append(panel, rail);
            this.append(root);
            let collapsed = this.flag('collapsed');
            const fold1 = () => {
                root.toggleAttribute('data-collapsed', collapsed);
                fold.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
                fold.setAttribute('aria-expanded', String(!collapsed));
                for (const b of buttons)
                    b.title = collapsed ? b.textContent || '' : '';
            };
            const moveTab = () => {
                const cur = buttons.find((b) => b.dataset.id === this._value);
                if (!cur) {
                    tab.style.opacity = '0';
                    return;
                }
                tab.style.opacity = '';
                tab.style.setProperty('--y', `${cur.parentElement.offsetTop}px`);
                tab.style.setProperty('--h', `${cur.offsetHeight}px`);
            };
            const pick = (id, emit) => {
                const hit = items.find((i) => i.id === id);
                if (!hit || id === this._value)
                    return;
                this._value = id;
                buttons.forEach((b) => {
                    const on = b.dataset.id === id;
                    b.toggleAttribute('data-on', on);
                    if (on)
                        b.setAttribute('aria-current', 'page');
                    else
                        b.removeAttribute('aria-current');
                    b.tabIndex = on ? 0 : -1;
                });
                moveTab();
                if (emit) {
                    this.setAttribute('value', id);
                    this.emit('select', { id });
                }
            };
            this._pick = pick;
            buttons.forEach((b) => this.listen(b, 'click', () => pick(b.dataset.id, true)));
            this.listen(list, 'keydown', (e) => {
                const i = buttons.indexOf(document.activeElement);
                if (i < 0)
                    return;
                const to = railKey(e.key, i, buttons.length);
                if (to < 0)
                    return;
                e.preventDefault();
                buttons[to].focus();
                pick(buttons[to].dataset.id, true);
            });
            this._fold = (on) => {
                if (on === collapsed)
                    return;
                collapsed = on;
                fold1();
            };
            this.listen(fold, 'click', () => {
                collapsed = !collapsed;
                fold1();
                this.toggleAttribute('collapsed', collapsed);
                this.emit('collapse', { collapsed });
            });
            this.listen(exp, 'click', () => this.emit('action', { action: 'expand-storage' }));
            this.listen(panel, 'transitionend', moveTab);
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(moveTab);
                ro.observe(list);
                this.onCleanup(() => ro.disconnect());
            }
            fold1();
            root.toggleAttribute('data-still', true); // the first placement does not slide
            pick(this.str('value', items[Math.min(1, items.length - 1)]?.id || ''), false);
            if (!this._value && items[0])
                pick(items[0].id, false);
            raf(() => {
                moveTab();
                if (!this.reduced)
                    root.removeAttribute('data-still');
            }, root);
            this.onCleanup(() => {
                this._pick = null;
                this._fold = null;
                root.remove();
            });
        }
    }, { id: 'scenes-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineStudioRail };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/studio-rail.js.map