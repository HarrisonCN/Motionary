'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineProcessTrays(tag = 'usa-process-trays') {
    const ctor = base.defineElement(tag, (Base) => class ProcessTrays extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['trays', 'speed', 'label', 'disabled', 'haptics'];
        }
        get at() {
            return this._api?.at() ?? -1;
        }
        get elapsed() {
            return this._api?.s() ?? 0;
        }
        get finished() {
            return this._api?.fin() ?? false;
        }
        move() {
            return this._api?.move() ?? false;
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Processing trays');
            const trays = darkKit18$1.parseTrays(this.str('trays', ''));
            const speed = fieldKit18.fclamp(this.num('speed', 10), 0.1, 100);
            let at = -1, s = 0, finished = false, timer = 0, last = 0, dev = 0;
            const root = fieldKit18.el('div', 'usa-dark usa-process-trays');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const line = fieldKit18.el('div', 'usa-process-trays-line');
            line.setAttribute('role', 'list');
            line.setAttribute('aria-label', label);
            const print = fieldKit18.el('span', 'usa-process-trays-print');
            print.setAttribute('aria-hidden', 'true');
            const cells = trays.map((t) => {
                const c = fieldKit18.el('div', 'usa-process-trays-tray');
                c.setAttribute('role', 'listitem');
                c.append(fieldKit18.el('span', '', `${t.name} · ${darkKit18$1.mmss(t.s)}`));
                line.append(c);
                return c;
            });
            const time = fieldKit18.el('div', 'usa-process-trays-time');
            time.setAttribute('aria-hidden', 'true');
            const row = fieldKit18.el('div', 'usa-dark-row');
            const moveBtn = fieldKit18.el('button', 'usa-dark-btn usa-process-trays-move');
            const resetBtn = fieldKit18.el('button', 'usa-dark-btn usa-process-trays-reset', 'Reset');
            for (const b of [moveBtn, resetBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(moveBtn, resetBtn);
            const read = fieldKit18.el('span', 'usa-dark-read');
            const status = fieldKit18.liveNote();
            root.append(line, time, row, read, status);
            this.append(root);
            const img = fieldKit18.fieldFollow(this, (x) => print.style.setProperty('--img', String(Math.round(x * 1000) / 1000)), 0);
            const ready = () => at >= 0 && s >= trays[at].s;
            const draw = () => {
                cells.forEach((c, i) => {
                    if (i === at)
                        c.setAttribute('aria-current', 'step');
                    else
                        c.removeAttribute('aria-current');
                    c.toggleAttribute('data-done', i < at || (finished && i === trays.length - 1) || (i === at && ready()));
                    c.setAttribute('aria-label', `${trays[i].name}, ${darkKit18$1.mmss(trays[i].s)}${i < at || finished ? ', done' : i === at ? `, ${darkKit18$1.mmss(s)} in` : ''}`);
                });
                if (at >= 0 && !finished && print.parentElement !== cells[at])
                    cells[at].append(print);
                if (at < 0)
                    print.remove();
                time.textContent = at < 0 ? '0:00' : finished ? 'Done' : `${darkKit18$1.mmss(s)} / ${darkKit18$1.mmss(trays[at].s)}`;
                const last2 = at === trays.length - 1;
                moveBtn.textContent = at < 0 ? 'Put the print in' : last2 ? 'Take it out' : 'Move on';
                const can = !finished && (at < 0 || ready());
                moveBtn.toggleAttribute('aria-disabled', !can && !disabled);
                if (!can && !disabled)
                    moveBtn.setAttribute('aria-disabled', 'true');
                resetBtn.disabled = disabled || (at < 0 && !finished);
                read.textContent = finished ? 'Print finished' : at < 0 ? `${trays.length} trays, ${darkKit18$1.mmss(trays.reduce((a, t) => a + t.s, 0))} in all` : ready() ? `${trays[at].name}: time is up` : `${trays[at].name}: ${darkKit18$1.mmss(trays[at].s - s)} to go`;
                root.toggleAttribute('data-finished', finished);
            };
            const clear = () => {
                if (timer)
                    clearTimeout(timer);
                timer = 0;
            };
            const run = () => {
                const now = Date.now();
                const was = ready();
                s = Math.min(trays[at].s, darkKit18$1.bathAfter(s, now - last, speed));
                last = now;
                if (at === 0) {
                    dev = darkKit18$1.imageUp(s, trays[0].s);
                    img.to(this.reduced ? Math.floor(dev * 4) / 4 : dev);
                }
                if (!was && ready()) {
                    clear();
                    draw();
                    microKit16.tick(this, [8, 30, 8]);
                    status.textContent = `${trays[at].name}: time is up`;
                    this.emit('ready', { tray: at, name: trays[at].name });
                    return;
                }
                draw();
                timer = window.setTimeout(run, 100);
            };
            const move = () => {
                if (disabled || finished || (at >= 0 && !ready()))
                    return false;
                clear();
                if (at === trays.length - 1) {
                    finished = true;
                    draw();
                    microKit16.tick(this, [10, 30, 14]);
                    status.textContent = `${label}: print finished`;
                    this.emit('finish', {});
                    return true;
                }
                at++;
                s = 0;
                last = Date.now();
                timer = window.setTimeout(run, 100);
                draw();
                microKit16.tick(this, 8);
                status.textContent = `In the ${trays[at].name.toLowerCase()}`;
                this.emit('move', { tray: at, name: trays[at].name });
                return true;
            };
            const reset = () => {
                if (disabled)
                    return;
                clear();
                at = -1;
                s = 0;
                dev = 0;
                finished = false;
                img.set(0);
                draw();
                status.textContent = `${label}: empty`;
                this.emit('reset', {});
            };
            this._api = { at: () => at, s: () => s, fin: () => finished, move, reset };
            draw();
            fieldKit18.fieldPress(this, '.usa-dark-btn');
            this.listen(moveBtn, 'click', move);
            this.listen(resetBtn, 'click', () => {
                reset();
                moveBtn.focus();
            });
            this.onCleanup(() => {
                clear();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineProcessTrays = defineProcessTrays;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/process-trays.cjs.map