'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit22$1 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-DEs781gJ.cjs');

function defineLeafTabs(tag = 'usa-leaf-tabs') {
    const ctor = base.defineElement(tag, (Base) => class LeafTabs extends Base {
        constructor() {
            super(...arguments);
            this._index = 0;
            this._count = 0;
            this._go = null;
        }
        static get observedAttributes() {
            return ['index', 'label', 'duration', 'haptics'];
        }
        get index() {
            return this._index;
        }
        set index(v) {
            if (this._go)
                this._go(Math.floor(Number(v)) || 0, false);
            else
                this._index = Math.max(0, Math.floor(Number(v)) || 0);
        }
        get count() {
            return this._count;
        }
        mount() {
            const panels = [...this.children].filter((k) => k.hasAttribute('data-tab'));
            const names = panels.map((p, i) => (p.getAttribute('data-tab') || '').trim() || `Tab ${i + 1}`);
            const n = (this._count = panels.length);
            const attr = this.getAttribute('index');
            if (attr !== this._seen) {
                this._seen = attr;
                this._index = Math.floor(this.num('index', 0)) || 0;
            }
            this._index = Math.min(Math.max(0, n - 1), Math.max(0, this._index));
            const duration = Math.min(1000, Math.max(120, this.num('duration', 240)));
            const list = moments.make('div', 'usa-umk usa-leaf');
            list.setAttribute('role', 'tablist');
            list.setAttribute('aria-label', this.str('label', 'Tabs'));
            const tabs = names.map((name, i) => {
                const tab = moments.make('button', 'usa-leaf-tab', name);
                tab.type = 'button';
                tab.id = microKit16.uid('usa-leaf-tab');
                tab.setAttribute('role', 'tab');
                tab.dataset.index = String(i);
                const p = panels[i];
                if (!p.id) {
                    p.id = microKit16.uid('usa-leaf-panel');
                    p.setAttribute('data-usa-id', '');
                }
                p.setAttribute('role', 'tabpanel');
                p.setAttribute('aria-labelledby', tab.id);
                if (!p.hasAttribute('tabindex')) {
                    p.tabIndex = 0;
                    p.setAttribute('data-usa-tabindex', '');
                }
                tab.setAttribute('aria-controls', p.id);
                list.append(tab);
                return tab;
            });
            this.prepend(list);
            let running = [];
            const stopAll = () => {
                running.forEach((a) => a.cancel());
                running = [];
            };
            const paint = () => {
                tabs.forEach((t, i) => {
                    const on = i === this._index;
                    t.setAttribute('aria-selected', String(on));
                    t.tabIndex = on ? 0 : -1;
                });
            };
            const show = (k) => panels.forEach((p, i) => (p.hidden = i !== k));
            // turn: the leaf folds away about the spine on one side, then the next one swings down from the other
            const turn = (from, to) => {
                stopAll();
                const dir = momentsKit22$1.leafTurn(from, to);
                const out = panels[from];
                const next = panels[to];
                if (this.reduced || !dir || !out || !next)
                    return show(to);
                const origin = dir > 0 ? 'left center' : 'right center';
                const away = this.motion(out, [
                    { transform: 'rotateY(0deg)', transformOrigin: origin, filter: 'brightness(1)' },
                    { transform: `rotateY(${dir > 0 ? -90 : 90}deg)`, transformOrigin: origin, filter: 'brightness(.75)' },
                ], { duration, easing: 'cubic-bezier(.55,0,.75,.4)' });
                const land = () => {
                    show(to);
                    const a = this.motion(next, [
                        { transform: `rotateY(${dir > 0 ? 90 : -90}deg)`, transformOrigin: dir > 0 ? 'right center' : 'left center', filter: 'brightness(.8)' },
                        { transform: `rotateY(${dir > 0 ? -6 : 6}deg)`, transformOrigin: dir > 0 ? 'right center' : 'left center', filter: 'brightness(1)', offset: 0.82 },
                        { transform: 'rotateY(0deg)', transformOrigin: dir > 0 ? 'right center' : 'left center', filter: 'brightness(1)' },
                    ], { duration: duration * 1.25, easing: 'cubic-bezier(.2,.7,.3,1)' });
                    if (a)
                        running.push(a);
                };
                if (!away)
                    return land();
                running.push(away);
                away.finished.then(() => {
                    running = running.filter((x) => x !== away);
                    if (this._index === to)
                        land();
                }, () => undefined);
            };
            const go = (i, user) => {
                if (!n)
                    return;
                const k = Math.min(n - 1, Math.max(0, i));
                const from = this._index;
                if (k === from)
                    return;
                this._index = k;
                paint();
                turn(from, k);
                if (user)
                    microKit16.tick(this, 8);
                this.emit('change', { index: k, label: names[k] });
            };
            this._go = go;
            paint();
            show(this._index);
            this.listen(list, 'click', (e) => {
                const tab = e.target.closest?.('.usa-leaf-tab');
                if (tab)
                    go(Number(tab.dataset.index), true);
            });
            this.listen(list, 'keydown', (e) => {
                const rtl = getComputedStyle(this).direction === 'rtl';
                const map = { ArrowRight: this._index + (rtl ? -1 : 1), ArrowLeft: this._index + (rtl ? 1 : -1), Home: 0, End: n - 1 };
                if (!(e.key in map) || !n)
                    return;
                e.preventDefault();
                const k = (map[e.key] + n) % n;
                go(k, true);
                tabs[k].focus();
            });
            this.onCleanup(() => {
                stopAll();
                list.remove();
                for (const p of panels) {
                    p.removeAttribute('role');
                    p.removeAttribute('aria-labelledby');
                    p.hidden = false;
                    if (p.hasAttribute('data-usa-id')) {
                        p.removeAttribute('id');
                        p.removeAttribute('data-usa-id');
                    }
                    if (p.hasAttribute('data-usa-tabindex')) {
                        p.removeAttribute('tabindex');
                        p.removeAttribute('data-usa-tabindex');
                    }
                }
                this._go = null;
            });
        }
    }, { id: 'moments-kit-22', text: momentsKit22.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLeafTabs = defineLeafTabs;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.23.0/dist/widgets/leaf-tabs.cjs.map