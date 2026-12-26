import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { v as parseTrays, m as mmss, w as bathAfter, x as imageUp } from '../chunks/dark-kit-18-sAJqepk0.js';
import { c as css } from '../chunks/dark-kit-18-Bo-T6-yf.js';
import { f as fclamp, e as el, l as liveNote, j as fieldFollow, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function defineProcessTrays(tag = 'usa-process-trays') {
    const ctor = defineElement(tag, (Base) => class ProcessTrays extends Base {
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
            const trays = parseTrays(this.str('trays', ''));
            const speed = fclamp(this.num('speed', 10), 0.1, 100);
            let at = -1, s = 0, finished = false, timer = 0, last = 0, dev = 0;
            const root = el('div', 'usa-dark usa-process-trays');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const line = el('div', 'usa-process-trays-line');
            line.setAttribute('role', 'list');
            line.setAttribute('aria-label', label);
            const print = el('span', 'usa-process-trays-print');
            print.setAttribute('aria-hidden', 'true');
            const cells = trays.map((t) => {
                const c = el('div', 'usa-process-trays-tray');
                c.setAttribute('role', 'listitem');
                c.append(el('span', '', `${t.name} · ${mmss(t.s)}`));
                line.append(c);
                return c;
            });
            const time = el('div', 'usa-process-trays-time');
            time.setAttribute('aria-hidden', 'true');
            const row = el('div', 'usa-dark-row');
            const moveBtn = el('button', 'usa-dark-btn usa-process-trays-move');
            const resetBtn = el('button', 'usa-dark-btn usa-process-trays-reset', 'Reset');
            for (const b of [moveBtn, resetBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            row.append(moveBtn, resetBtn);
            const read = el('span', 'usa-dark-read');
            const status = liveNote();
            root.append(line, time, row, read, status);
            this.append(root);
            const img = fieldFollow(this, (x) => print.style.setProperty('--img', String(Math.round(x * 1000) / 1000)), 0);
            const ready = () => at >= 0 && s >= trays[at].s;
            const draw = () => {
                cells.forEach((c, i) => {
                    if (i === at)
                        c.setAttribute('aria-current', 'step');
                    else
                        c.removeAttribute('aria-current');
                    c.toggleAttribute('data-done', i < at || (finished && i === trays.length - 1) || (i === at && ready()));
                    c.setAttribute('aria-label', `${trays[i].name}, ${mmss(trays[i].s)}${i < at || finished ? ', done' : i === at ? `, ${mmss(s)} in` : ''}`);
                });
                if (at >= 0 && !finished && print.parentElement !== cells[at])
                    cells[at].append(print);
                if (at < 0)
                    print.remove();
                time.textContent = at < 0 ? '0:00' : finished ? 'Done' : `${mmss(s)} / ${mmss(trays[at].s)}`;
                const last2 = at === trays.length - 1;
                moveBtn.textContent = at < 0 ? 'Put the print in' : last2 ? 'Take it out' : 'Move on';
                const can = !finished && (at < 0 || ready());
                moveBtn.toggleAttribute('aria-disabled', !can && !disabled);
                if (!can && !disabled)
                    moveBtn.setAttribute('aria-disabled', 'true');
                resetBtn.disabled = disabled || (at < 0 && !finished);
                read.textContent = finished ? 'Print finished' : at < 0 ? `${trays.length} trays, ${mmss(trays.reduce((a, t) => a + t.s, 0))} in all` : ready() ? `${trays[at].name}: time is up` : `${trays[at].name}: ${mmss(trays[at].s - s)} to go`;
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
                s = Math.min(trays[at].s, bathAfter(s, now - last, speed));
                last = now;
                if (at === 0) {
                    dev = imageUp(s, trays[0].s);
                    img.to(this.reduced ? Math.floor(dev * 4) / 4 : dev);
                }
                if (!was && ready()) {
                    clear();
                    draw();
                    tick(this, [8, 30, 8]);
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
                    tick(this, [10, 30, 14]);
                    status.textContent = `${label}: print finished`;
                    this.emit('finish', {});
                    return true;
                }
                at++;
                s = 0;
                last = Date.now();
                timer = window.setTimeout(run, 100);
                draw();
                tick(this, 8);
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
            fieldPress(this, '.usa-dark-btn');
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
    }, { id: 'dark-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineProcessTrays };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/process-trays.js.map