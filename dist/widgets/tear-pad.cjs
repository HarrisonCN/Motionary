'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var deskKit25 = require('../chunks/desk-kit-25-BQZKH9Es.cjs');

function defineTearPad(tag = 'usa-tear-pad') {
    const ctor = base.defineElement(tag, (Base) => class TearPad extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._api = null;
        }
        static get observedAttributes() {
            return ['items', 'label', 'again-label', 'empty-label', 'disabled', 'feel', 'haptics'];
        }
        get index() {
            return this._api?.index() ?? 0;
        }
        get left() {
            return this._api?.left() ?? 0;
        }
        tear(dir) {
            this._api?.tear(dir);
        }
        restack() {
            this._api?.restack();
        }
        mount() {
            if (!this._source) {
                this._source = [...this.children];
                [...this.childNodes].forEach((n) => this.removeChild(n));
            }
            const disabled = this.flag('disabled');
            const tearLabel = this.str('label', 'Tear off');
            const againLabel = this.str('again-label', 'Start again');
            const root = moments.make('div', 'usa-desk usa-pad');
            const stack = moments.make('div', 'usa-pad-stack');
            const empty = moments.make('div', 'usa-pad-empty', this.str('empty-label', 'All done'));
            stack.append(empty);
            const texts = toyKit24.parseLines(this.getAttribute('items'));
            const content = this._source.length ? this._source.map((c) => c.cloneNode(true)) : (texts.length ? texts : ['1', '2', '3', '4', '5']).map((t) => document.createTextNode(t));
            const sheets = content.map((c, i) => {
                const s = moments.make('div', 'usa-pad-sheet');
                s.append(c);
                s.style.zIndex = String(content.length - i);
                stack.append(s);
                return s;
            });
            const btn = moments.make('button', 'usa-desk-pill usa-pad-tear', tearLabel);
            btn.type = 'button';
            if (disabled)
                btn.disabled = true;
            const live = moments.make('span', 'usa-desk-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(stack, btn, live);
            this.append(root);
            let torn = 0;
            const sync = () => {
                sheets.forEach((s, i) => {
                    const top = i === torn;
                    s.toggleAttribute('data-top', top);
                    s.toggleAttribute('data-torn', i < torn);
                    s.toggleAttribute('inert', !top);
                    if (top)
                        s.removeAttribute('aria-hidden');
                    else
                        s.setAttribute('aria-hidden', 'true');
                });
                const done = torn >= sheets.length;
                btn.textContent = done ? againLabel : tearLabel;
                empty.toggleAttribute('hidden', !done);
            };
            sync();
            // the top sheet follows a pull; falling sheets run on the frame loop
            const pull = microKit16.hostSprings(this, { x: 0, y: 0, a: 0 }, (v) => {
                const s = sheets[torn];
                if (!s)
                    return;
                s.style.setProperty('--x', `${Math.round(v.x * 10) / 10}px`);
                s.style.setProperty('--y', `${Math.round(v.y * 10) / 10}px`);
                s.style.setProperty('--a', `${Math.round(v.a * 10) / 10}deg`);
            });
            const falls = new Map();
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const clearSheet = (s) => {
                s.removeAttribute('data-falling');
                ['--x', '--y', '--a', '--o'].forEach((p) => s.style.removeProperty(p));
            };
            const fall = (s, dir) => {
                falls.set(s, { t0: 0, dir });
                s.toggleAttribute('data-falling', true);
                if (loop)
                    return;
                loop = base.onFrame((t) => {
                    falls.forEach((f, el) => {
                        if (!f.t0)
                            f.t0 = t;
                        const p = deskKit25.padFall(t - f.t0, f.dir);
                        el.style.setProperty('--x', `${p.x}px`);
                        el.style.setProperty('--y', `${p.y}px`);
                        el.style.setProperty('--a', `${p.a}deg`);
                        el.style.setProperty('--o', String(p.o));
                        if (p.done) {
                            falls.delete(el);
                            clearSheet(el);
                        }
                    });
                    if (!falls.size)
                        stopLoop();
                }, this);
            };
            const tear = (dir = 1) => {
                if (disabled || torn >= sheets.length)
                    return;
                const s = sheets[torn];
                const from = { x: pull.get('x'), y: pull.get('y'), a: pull.get('a') };
                pull.jump({ x: 0, y: 0, a: 0 });
                torn++;
                sync();
                if (!this.reduced) {
                    // it falls from where the pull left it
                    s.style.setProperty('--x', `${from.x}px`);
                    fall(s, dir < 0 ? -1 : 1);
                }
                else
                    clearSheet(s);
                const left = sheets.length - torn;
                live.textContent = left ? (sheets[torn].textContent || '').trim() : empty.textContent || '';
                microKit16.tick(this, [6, 20, 12]);
                this.emit('tear', { index: torn - 1, left });
                if (!left && root.contains(document.activeElement))
                    btn.focus();
            };
            const restack = () => {
                falls.forEach((_, el) => clearSheet(el));
                falls.clear();
                stopLoop();
                torn = 0;
                pull.jump({ x: 0, y: 0, a: 0 });
                sync();
                live.textContent = (sheets[0]?.textContent || '').trim();
                this.emit('restack', { count: sheets.length });
            };
            this._api = {
                tear: (d) => tear(typeof d === 'number' && d < 0 ? -1 : 1),
                restack,
                index: () => torn,
                left: () => sheets.length - torn,
            };
            this.listen(btn, 'click', () => (torn >= sheets.length ? restack() : tear(1)));
            // pull the top sheet: it bends away from the binding and tears once pulled far enough
            let drag = null;
            this.listen(stack, 'pointerdown', (e) => {
                const s = sheets[torn];
                if (disabled || e.button !== 0 || !s || !s.contains(e.target))
                    return;
                drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
                stack.setPointerCapture?.(e.pointerId);
            });
            this.listen(stack, 'pointermove', (e) => {
                if (!drag)
                    return;
                drag.dx = e.clientX - drag.x;
                drag.dy = e.clientY - drag.y;
                if (this.reduced)
                    return;
                const k = deskKit25.padTear(drag.dx, drag.dy, stack.clientHeight || 170);
                pull.set({ x: drag.dx * 0.35, y: Math.max(0, drag.dy) * 0.4, a: drag.dx * 0.08 + k * 4 * Math.sign(drag.dx || 1) }, { spring: 'drag' });
            });
            const letGo = () => {
                if (!drag)
                    return;
                const d = drag;
                drag = null;
                if (deskKit25.padTear(d.dx, d.dy, stack.clientHeight || 170) >= 1)
                    tear(d.dx < 0 ? -1 : 1);
                else if (!this.reduced)
                    pull.set({ x: 0, y: 0, a: 0 }, { spring: 'jelly' });
            };
            this.listen(stack, 'pointerup', letGo);
            this.listen(stack, 'pointercancel', () => {
                drag = null;
                pull.jump({ x: 0, y: 0, a: 0 });
            });
            this.onCleanup(() => {
                stopLoop();
                pull.stop();
                falls.clear();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: deskKit25.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTearPad = defineTearPad;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/tear-pad.cjs.map