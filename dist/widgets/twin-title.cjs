'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

function defineTwinTitle(tag = 'usa-twin-title') {
    const ctor = base.defineElement(tag, (Base) => class TwinTitle extends Base {
        constructor() {
            super(...arguments);
            this._own = null;
            this._replay = null;
        }
        static get observedAttributes() {
            return ['text', 'sub', 'level', 'offset', 'stagger', 'from', 'trigger', 'feel'];
        }
        replay() {
            this._replay?.();
        }
        mount() {
            if (this._own === null) {
                this._own = (this.textContent || '').trim();
                this.textContent = '';
            }
            const text = this.str('text', this._own || 'Hello');
            const sub = this.str('sub', '');
            const offset = this.num('offset', 6);
            const stagger = Math.max(0, this.num('stagger', 45));
            const from = this.str('from', 'start');
            const level = Math.round(this.num('level', 0));
            const root = moments.make('div', 'usa-toy usa-twin');
            if (level >= 1 && level <= 6) {
                root.setAttribute('role', 'heading');
                root.setAttribute('aria-level', String(level));
            }
            const row = moments.make('span', 'usa-twin-row');
            row.setAttribute('aria-hidden', 'true');
            const ghost = moments.make('span', 'usa-twin-ghost', text);
            const chars = toyKit24$1.splitChars(text);
            const letters = chars.map((c, i) => {
                const s = moments.make('span', 'usa-twin-ch', c);
                s.style.setProperty('--d', `${toyKit24$1.letterDelay(i, chars.length, stagger, from)}ms`);
                return s;
            });
            row.append(ghost, ...letters);
            root.append(row, base.srText(sub ? `${text}, ${sub}` : text));
            const last = chars.length ? Math.max(...chars.map((_, i) => toyKit24$1.letterDelay(i, chars.length, stagger, from))) : 0;
            if (sub) {
                const cap = moments.make('span', 'usa-twin-sub', sub);
                cap.setAttribute('aria-hidden', 'true');
                cap.style.setProperty('--sub-d', `${last + 300}ms`);
                root.append(cap);
            }
            this.append(root);
            const group = microKit16.hostSprings(this, { p: 0 }, (v) => {
                ghost.style.setProperty('--shift', toyKit24$1.twinShift(v.p, offset));
                ghost.style.opacity = String(Math.round(Math.min(1, Math.max(0, v.p * 1.5)) * 100) / 100);
            });
            const timers = new Set();
            const later = (fn, ms) => {
                const id = window.setTimeout(() => {
                    timers.delete(id);
                    fn();
                }, ms);
                timers.add(id);
            };
            let shown = false;
            const reveal = () => {
                shown = true;
                if (this.reduced) {
                    root.toggleAttribute('data-still', true);
                    root.toggleAttribute('data-in', true);
                    group.jump({ p: 1 });
                    this.emit('reveal', { text });
                    return;
                }
                root.toggleAttribute('data-in', true);
                later(() => {
                    group.set({ p: 1 }, { spring: 'bouncy' });
                    this.emit('reveal', { text });
                }, last + 450);
            };
            this._replay = () => {
                timers.forEach((id) => clearTimeout(id));
                timers.clear();
                root.removeAttribute('data-in');
                root.removeAttribute('data-still');
                group.jump({ p: 0 });
                void root.offsetWidth; // restart the letters' transitions
                reveal();
            };
            if (this.reduced || this.str('trigger', 'view') === 'load')
                reveal();
            else
                this.inView((v) => v && !shown && reveal(), { threshold: 0.4 });
            this.listen(root, 'pointerenter', () => shown && !this.reduced && group.set({ p: 0.3 }, { spring: 'jelly' }));
            this.listen(root, 'pointerleave', () => shown && !this.reduced && group.set({ p: 1 }, { spring: 'bouncy' }));
            this.onCleanup(() => {
                timers.forEach((id) => clearTimeout(id));
                timers.clear();
                group.stop();
                root.remove();
                this._replay = null;
            });
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTwinTitle = defineTwinTitle;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/twin-title.cjs.map