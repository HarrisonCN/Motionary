'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-Db-ZANlS.cjs');

const SVG = 'http://www.w3.org/2000/svg';
const split = (s) => {
    const t = String(s ?? '');
    return t
        .split(t.includes('|') ? '|' : ',')
        .map((x) => x.trim())
        .filter(Boolean);
};
function defineTristateCheck(tag = 'usa-tristate-check') {
    const ctor = base.defineElement(tag, (Base) => class TristateCheck extends Base {
        constructor() {
            super(...arguments);
            this._on = [];
            this._names = [];
            this._apply = null;
        }
        static get observedAttributes() {
            return ['items', 'checked', 'label', 'disabled', 'feel', 'haptics'];
        }
        get checked() {
            return this._names.filter((_, i) => this._on[i]);
        }
        set checked(v) {
            const want = new Set((Array.isArray(v) ? v : []).map(String));
            const next = this._names.map((n) => want.has(n));
            if (this._apply)
                this._apply(next, false);
            else
                this._on = next;
        }
        get state() {
            return momentsKit23.groupState(this._on);
        }
        mount() {
            const names = split(this.getAttribute('items'));
            if (!names.length)
                names.push('One', 'Two', 'Three');
            const changedNames = names.join('\u0000') !== this._names.join('\u0000');
            this._names = names;
            const attr = this.getAttribute('checked');
            if (attr !== this._seen || changedNames) {
                this._seen = attr;
                const want = split(attr);
                this._on = names.map((n, i) => want.includes(n) || want.includes(String(i + 1)));
            }
            const disabled = this.flag('disabled');
            const box = (cls) => {
                const b = moments.make('span', `usa-tri-box ${cls}`);
                const svg = document.createElementNS(SVG, 'svg');
                svg.setAttribute('viewBox', '0 0 24 24');
                svg.setAttribute('aria-hidden', 'true');
                const line = document.createElementNS(SVG, 'polyline');
                line.setAttribute('points', momentsKit23.markPoints(1));
                line.setAttribute('pathLength', '1');
                svg.append(line);
                b.append(svg);
                return { b, line };
            };
            const root = moments.make('div', 'usa-umk usa-tri');
            root.setAttribute('role', 'group');
            const head = moments.make('button', 'usa-tri-row usa-tri-parent');
            head.type = 'button';
            head.setAttribute('role', 'checkbox');
            head.disabled = disabled;
            const hb = box('usa-tri-pbox');
            const htext = moments.make('span', 'usa-tri-text', this.str('label', 'Select all'));
            head.append(hb.b, htext);
            const listId = microKit16.uid('usa-tri');
            const list = moments.make('ul', 'usa-tri-list');
            list.id = listId;
            head.setAttribute('aria-controls', listId);
            root.setAttribute('aria-label', htext.textContent || 'Select all');
            const rows = names.map((n) => {
                const li = moments.make('li', 'usa-tri-item');
                const row = moments.make('button', 'usa-tri-row');
                row.type = 'button';
                row.setAttribute('role', 'checkbox');
                row.disabled = disabled;
                const cb = box('');
                row.append(cb.b, moments.make('span', 'usa-tri-text', n));
                li.append(row);
                list.append(li);
                return { row, line: cb.line, box: cb.b };
            });
            root.append(head, list);
            this.append(root);
            // per item: d<i> how far its tick is drawn; for the parent: pd (drawn) and pm (bar 0 → tick 1)
            const start = {};
            const target = (on) => {
                const s = momentsKit23.groupState(on);
                const t = { pd: s === 'none' ? 0 : 1, pm: s === 'all' ? 1 : 0 };
                on.forEach((v, i) => (t[`d${i}`] = v ? 1 : 0));
                return t;
            };
            Object.assign(start, target(this._on));
            const group = microKit16.hostSprings(this, start, (v) => {
                rows.forEach((r, i) => {
                    const d = Math.min(1, Math.max(0, v[`d${i}`]));
                    r.box.style.setProperty('--d', String(Math.round(d * 1000) / 1000));
                });
                hb.b.style.setProperty('--d', String(Math.round(Math.min(1, Math.max(0, v.pd)) * 1000) / 1000));
                hb.line.setAttribute('points', momentsKit23.markPoints(v.pm));
            });
            group.jump(start);
            const paint = () => {
                const s = momentsKit23.groupState(this._on);
                head.setAttribute('aria-checked', s === 'all' ? 'true' : s === 'some' ? 'mixed' : 'false');
                root.dataset.state = s;
                rows.forEach((r, i) => r.row.setAttribute('aria-checked', String(!!this._on[i])));
            };
            const timers = [];
            const clear = () => {
                while (timers.length)
                    clearTimeout(timers.pop());
            };
            const emit = () => this.emit('change', { checked: this.checked, state: momentsKit23.groupState(this._on) });
            const apply = (next, user, ripple = false) => {
                clear();
                const was = this._on.slice();
                this._on = names.map((_, i) => !!next[i]);
                paint();
                const t = target(this._on);
                if (this.reduced)
                    group.jump(t);
                else {
                    group.set({ pd: t.pd, pm: t.pm }, { spring: 'snappy' });
                    const changed = rows.map((_, i) => i).filter((i) => was[i] !== this._on[i]);
                    changed.forEach((i, k) => {
                        const go = () => group.set({ [`d${i}`]: t[`d${i}`] }, { spring: t[`d${i}`] ? 'snappy' : 'smooth' });
                        if (ripple && k)
                            timers.push(setTimeout(go, k * 45));
                        else
                            go();
                    });
                }
                if (user)
                    microKit16.tick(this, momentsKit23.groupState(this._on) === 'all' ? [6, 24, 10] : 6);
                emit();
            };
            this._apply = (next, user) => apply(next, user);
            this.listen(head, 'click', () => apply(momentsKit23.pressParent(this._on), true, true));
            rows.forEach((r, i) => this.listen(r.row, 'click', () => {
                const next = this._on.slice();
                next[i] = !next[i];
                apply(next, true);
            }));
            paint();
            this.onCleanup(() => {
                clear();
                group.stop();
                root.remove();
                this._apply = null;
            });
        }
    }, { id: 'moments-kit-23', text: momentsKit23.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTristateCheck = defineTristateCheck;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/tristate-check.cjs.map