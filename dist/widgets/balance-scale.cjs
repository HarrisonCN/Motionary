'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var benchKit31$1 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var benchKit31 = require('../chunks/bench-kit-31-C01TK8vl.cjs');

const SIDE = { tray: 0, left: 1, right: 2 };
function defineBalanceScale(tag = 'usa-balance-scale') {
    const ctor = base.defineElement(tag, (Base) => class BalanceScale extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['weights', 'unit', 'mystery', 'max-tilt', 'label', 'disabled', 'haptics'];
        }
        get left() {
            return this._api?.sums().left ?? 0;
        }
        get right() {
            return this._api?.sums().right ?? 0;
        }
        get balanced() {
            const s = this._api?.sums();
            return !!s && s.left === s.right;
        }
        place(index, side) {
            if (side in SIDE)
                this._api?.place(Math.round(Number(index)), SIDE[side]);
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const unit = this.str('unit', 'g');
            const maxTilt = Math.max(0, Math.min(40, this.num('max-tilt', 16)));
            let weights = benchKit31$1.parseWeights(this.getAttribute('weights'));
            if (!weights.length)
                weights = [1, 2, 2, 5, 10];
            const mysteryRaw = Number.parseFloat(this.getAttribute('mystery') ?? '');
            const mystery = Number.isFinite(mysteryRaw) && mysteryRaw > 0 ? mysteryRaw : 0;
            const where = weights.map(() => 0);
            const fmt = (v) => `${Number(v.toFixed(2))} ${unit}`;
            const root = moments.make('div', 'usa-bench usa-balance');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Balance'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const stand = moments.make('div', 'usa-balance-stand');
            const beam = moments.make('div', 'usa-balance-beam');
            const pans = [1, 2].map((side) => {
                const hang = moments.make('div', 'usa-balance-hang');
                hang.dataset.side = side === 1 ? 'left' : 'right';
                const pan = moments.make('div', 'usa-balance-pan');
                pan.dataset.side = hang.dataset.side;
                hang.append(moments.make('i', 'usa-balance-chain'), pan);
                beam.append(hang);
                return pan;
            });
            const box = mystery ? moments.make('span', 'usa-balance-box', '?') : null;
            if (box) {
                box.setAttribute('aria-hidden', 'true');
                pans[0].append(box);
            }
            stand.append(beam, moments.make('i', 'usa-balance-post'));
            const tray = moments.make('div', 'usa-balance-tray');
            tray.dataset.side = 'tray';
            const chips = weights.map((w) => {
                const b = moments.make('button', 'usa-balance-weight usa-bench-mono', String(w));
                b.type = 'button';
                b.style.setProperty('--w', String(Math.min(1, 0.45 + Math.log10(1 + w) * 0.35)));
                if (disabled)
                    b.disabled = true;
                return tray.appendChild(b);
            });
            const read = moments.make('output', 'usa-balance-read usa-bench-mono');
            read.setAttribute('aria-live', 'polite');
            root.append(stand, tray, read);
            this.append(root);
            let wasLevel = false;
            const sums = () => {
                const s = benchKit31$1.panSums(weights, where);
                return { left: s.left + mystery, right: s.right };
            };
            const name = (i) => `${fmt(weights[i])}, ${['in the tray', 'on the left pan', 'on the right pan'][where[i]]}`;
            const draw = (quiet = false) => {
                const s = sums();
                const tilt = benchKit31$1.beamTilt(s.left, s.right, maxTilt);
                const level = s.left === s.right && s.left > 0;
                root.style.setProperty('--tilt', `${tilt}deg`);
                root.toggleAttribute('data-level', level);
                chips.forEach((c, i) => {
                    const host = where[i] === 0 ? tray : pans[where[i] - 1];
                    if (c.parentElement !== host)
                        host.append(c);
                    c.setAttribute('aria-label', name(i));
                });
                if (box) {
                    box.textContent = level ? String(mystery) : '?';
                    box.toggleAttribute('data-found', level);
                }
                const left = mystery && !level ? `? + ${fmt(s.left - mystery)}` : fmt(s.left);
                read.textContent = level ? `${left} = ${fmt(s.right)}` : `${left} ${s.left > s.right ? '>' : '<'} ${fmt(s.right)}`;
                if (quiet)
                    return;
                this.emit('change', { left: s.left, right: s.right, tilt, balanced: s.left === s.right });
                if (level && !wasLevel) {
                    microKit16.tick(this, [8, 30, 8]);
                    this.emit('balance', { left: s.left, right: s.right });
                }
                wasLevel = level;
            };
            draw(true);
            wasLevel = sums().left === sums().right && sums().left > 0;
            const place = (i, side) => {
                if (disabled || i < 0 || i >= weights.length || where[i] === side)
                    return;
                where[i] = side;
                microKit16.tick(this, 5);
                draw();
            };
            const reset = () => {
                if (where.every((w) => w === 0))
                    return;
                where.fill(0);
                draw();
            };
            this._api = { sums, place, reset };
            // tap cycles tray → left → right → tray; a drag drops it on whatever it is let go over
            let drag = null;
            this.listen(root, 'pointerdown', (e) => {
                const c = e.target.closest?.('.usa-balance-weight');
                if (!c || disabled || e.button !== 0)
                    return;
                drag = { i: chips.indexOf(c), x: e.clientX, y: e.clientY, moved: false };
                c.setPointerCapture?.(e.pointerId);
            });
            this.listen(root, 'pointermove', (e) => {
                if (!drag)
                    return;
                const dx = e.clientX - drag.x;
                const dy = e.clientY - drag.y;
                if (!drag.moved && Math.hypot(dx, dy) < 6)
                    return;
                drag.moved = true;
                const c = chips[drag.i];
                c.toggleAttribute('data-drag', true);
                c.style.translate = `${dx}px ${dy}px`;
            });
            const drop = (e) => {
                if (!drag)
                    return;
                const d = drag;
                drag = null;
                const c = chips[d.i];
                c.removeAttribute('data-drag');
                c.style.translate = '';
                if (!d.moved)
                    return;
                c.style.pointerEvents = 'none';
                const hit = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('[data-side]');
                c.style.pointerEvents = '';
                if (hit && root.contains(hit))
                    place(d.i, SIDE[hit.dataset.side ?? 'tray'] ?? 0);
                // the click that follows a drag must not move it again
                const stop = (ev) => ev.stopPropagation();
                c.addEventListener('click', stop, { capture: true, once: true });
                window.setTimeout(() => c.removeEventListener('click', stop, { capture: true }), 0);
            };
            this.listen(root, 'pointerup', drop);
            this.listen(root, 'pointercancel', () => {
                if (!drag)
                    return;
                chips[drag.i].removeAttribute('data-drag');
                chips[drag.i].style.translate = '';
                drag = null;
            });
            this.listen(root, 'click', (e) => {
                const c = e.target.closest?.('.usa-balance-weight');
                if (!c)
                    return;
                const i = chips.indexOf(c);
                place(i, (where[i] + 1) % 3);
                c.focus();
            });
            this.listen(root, 'keydown', (e) => {
                const c = e.target.closest?.('.usa-balance-weight');
                if (!c)
                    return;
                const i = chips.indexOf(c);
                const to = { ArrowLeft: 1, ArrowRight: 2, ArrowDown: 0, Delete: 0, Backspace: 0 };
                if (!(e.key in to))
                    return;
                place(i, to[e.key]);
                c.focus();
                e.preventDefault();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: benchKit31.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineBalanceScale = defineBalanceScale;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/balance-scale.cjs.map