'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

let uid = 0;
function defineBookshelf(tag = 'usa-bookshelf') {
    const ctor = base.defineElement(tag, (Base) => class Bookshelf extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['open', 'label', 'haptics'];
        }
        get index() {
            return this._api?.index() ?? -1;
        }
        show(index) {
            this._api?.show(Math.round(Number(index)));
        }
        close() {
            this._api?.show(-1);
        }
        mount() {
            const books = Array.from(this.children).filter((c) => !c.classList.contains('usa-shelf'));
            const titles = books.map((b, i) => b.getAttribute('data-title') || b.getAttribute('title') || `Book ${i + 1}`);
            const saved = books.map((b) => ({ hidden: b.hidden, id: b.id, role: b.getAttribute('role'), label: b.getAttribute('aria-labelledby'), title: b.getAttribute('title') }));
            let open = -1;
            const root = moments.make('div', 'usa-bench usa-shelf');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Bookshelf'));
            const row = moments.make('div', 'usa-shelf-row');
            const n = ++uid;
            const spines = titles.map((t, i) => {
                const look = benchKit31$1.spineLook(t);
                const b = moments.make('button', 'usa-shelf-book');
                b.type = 'button';
                b.id = `usa-shelf-${n}-${i}`;
                b.style.setProperty('--h', String(look.height));
                b.style.setProperty('--w', `${look.width}px`);
                b.style.setProperty('--hue', String(look.hue));
                if (look.band)
                    b.toggleAttribute('data-band', true);
                b.setAttribute('aria-expanded', 'false');
                b.tabIndex = i === 0 ? 0 : -1;
                b.append(moments.make('span', 'usa-shelf-title', t));
                const panel = books[i];
                if (!panel.id)
                    panel.id = `usa-shelf-${n}-${i}-p`;
                b.setAttribute('aria-controls', panel.id);
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-labelledby', b.id);
                // the title would show as a tooltip over the whole panel; the spine carries it now
                panel.removeAttribute('title');
                panel.classList.add('usa-shelf-page');
                panel.hidden = true;
                return row.appendChild(b);
            });
            row.append(moments.make('i', 'usa-shelf-end'));
            root.append(row, moments.make('i', 'usa-shelf-board'));
            this.prepend(root);
            const draw = () => {
                spines.forEach((s, i) => {
                    s.setAttribute('aria-expanded', String(i === open));
                    s.toggleAttribute('data-out', i === open);
                    s.style.setProperty('--lean', `${benchKit31$1.spineLean(i, open)}deg`);
                    books[i].hidden = i !== open;
                });
                root.toggleAttribute('data-open', open >= 0);
            };
            const show = (i) => {
                const next = i >= 0 && i < books.length ? i : -1;
                if (next === open)
                    return;
                const was = open;
                open = next;
                draw();
                microKit16.tick(this, 6);
                if (was >= 0)
                    this.emit('close', { index: was, title: titles[was] });
                if (open >= 0)
                    this.emit('open', { index: open, title: titles[open] });
            };
            const start = Math.round(this.num('open', -1));
            if (start >= 0 && start < books.length)
                open = start;
            draw();
            this._api = { index: () => open, show };
            this.listen(row, 'click', (e) => {
                const s = e.target.closest?.('.usa-shelf-book');
                const i = s ? spines.indexOf(s) : -1;
                if (i < 0)
                    return;
                spines.forEach((x, j) => (x.tabIndex = j === i ? 0 : -1));
                show(i === open ? -1 : i);
            });
            this.listen(row, 'keydown', (e) => {
                const i = spines.indexOf(e.target);
                if (i < 0)
                    return;
                const go = (j) => {
                    const k = Math.max(0, Math.min(spines.length - 1, j));
                    spines.forEach((x, m) => (x.tabIndex = m === k ? 0 : -1));
                    spines[k].focus();
                };
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown')
                    go(i + 1);
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
                    go(i - 1);
                else if (e.key === 'Home')
                    go(0);
                else if (e.key === 'End')
                    go(spines.length - 1);
                else if (e.key === 'Escape' && open >= 0)
                    show(-1);
                else
                    return;
                e.preventDefault();
            });
            this.onCleanup(() => {
                books.forEach((b, i) => {
                    const s = saved[i];
                    b.hidden = s.hidden;
                    b.classList.remove('usa-shelf-page');
                    if (!b.classList.length)
                        b.removeAttribute('class');
                    if (!s.id)
                        b.removeAttribute('id');
                    if (s.role === null)
                        b.removeAttribute('role');
                    else
                        b.setAttribute('role', s.role);
                    if (s.label === null)
                        b.removeAttribute('aria-labelledby');
                    else
                        b.setAttribute('aria-labelledby', s.label);
                    if (s.title !== null)
                        b.setAttribute('title', s.title);
                });
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineBookshelf = defineBookshelf;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/bookshelf.cjs.map