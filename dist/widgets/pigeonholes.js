import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { p as parseLetters, S as SORT_CODES, g as gridMove, h as holeOf } from '../chunks/post-kit-18-ntRVk1RR.js';
import { c as css } from '../chunks/post-kit-18-CXVL_1c9.js';
import { e as el, j as fieldFollow, l as liveNote, a as fieldPress } from '../chunks/field-kit-18-DJyvcqGi.js';

function definePigeonholes(tag = 'usa-pigeonholes') {
    const ctor = defineElement(tag, (Base) => class Pigeonholes extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['letters', 'label', 'disabled', 'haptics'];
        }
        get left() {
            return this._api?.left() ?? parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
        }
        get counts() {
            return this._api?.counts() ?? SORT_CODES.map(() => 0);
        }
        drop(hole) {
            return this._api?.drop(hole) ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Sorting frame');
            const queue = parseLetters(this.str('letters', 'A12, F3, C7, J1, B4'));
            const counts = SORT_CODES.map(() => 0);
            let at = 0;
            const root = el('div', 'usa-post usa-pigeonholes');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const tray = el('div', 'usa-pigeonholes-tray');
            const letter = el('span', 'usa-pigeonholes-letter');
            const trayNote = el('span', 'usa-post-read');
            tray.append(letter, trayNote);
            const grid = el('div', 'usa-pigeonholes-grid');
            grid.setAttribute('role', 'group');
            grid.setAttribute('aria-label', label);
            const holes = SORT_CODES.map((c, i) => {
                const b = el('button', 'usa-pigeonholes-hole', c);
                b.type = 'button';
                b.disabled = disabled;
                b.tabIndex = i === 0 && !disabled ? 0 : -1;
                const stack = el('i');
                stack.setAttribute('aria-hidden', 'true');
                b.append(stack);
                grid.append(b);
                return { b, stack, grow: fieldFollow(this, (x) => stack.style.setProperty('--n', String(Math.round(x * 100) / 100)), 0) };
            });
            const read = el('span', 'usa-post-read');
            const status = liveNote();
            root.append(tray, grid, read, status);
            this.append(root);
            const draw = () => {
                const code = queue[0];
                letter.textContent = code ?? '✓';
                letter.setAttribute('aria-label', code ? `Next letter: ${code}` : 'Tray empty');
                trayNote.textContent = code ? `${queue.length} to sort` : 'All sorted';
                holes.forEach((h, i) => {
                    h.b.setAttribute('aria-label', `Hole ${SORT_CODES[i]}, ${counts[i]} letter${counts[i] === 1 ? '' : 's'}`);
                    h.b.disabled = disabled || !code;
                });
                read.textContent = `${counts.reduce((a, b) => a + b, 0)} sorted`;
            };
            const drop = (i) => {
                const code = queue[0];
                if (disabled || !code || i < 0 || i >= holes.length)
                    return false;
                const correct = holeOf(code) === i;
                if (correct) {
                    queue.shift();
                    counts[i]++;
                    holes[i].grow.to(counts[i]);
                    tick(this, 6);
                    status.textContent = `${code} into ${SORT_CODES[i]}`;
                }
                else {
                    tick(this, [6, 40, 6]);
                    status.textContent = `${code} does not go in ${SORT_CODES[i]}`;
                }
                draw();
                this.emit('sort', { code, hole: SORT_CODES[i], correct });
                if (correct && !queue.length) {
                    status.textContent = 'All sorted';
                    this.emit('done', { sorted: counts.reduce((a, b) => a + b, 0) });
                }
                return correct;
            };
            this._api = { left: () => queue.slice(), counts: () => counts.slice(), drop };
            draw();
            fieldPress(this, '.usa-pigeonholes-hole');
            holes.forEach((h, i) => this.listen(h.b, 'click', () => {
                at = i;
                drop(i);
            }));
            this.listen(grid, 'keydown', (e) => {
                if (disabled)
                    return;
                const n = gridMove(at, e.key);
                if (n === at)
                    return;
                e.preventDefault();
                holes[at].b.tabIndex = -1;
                at = n;
                holes[at].b.tabIndex = 0;
                holes[at].b.focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { definePigeonholes };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/pigeonholes.js.map