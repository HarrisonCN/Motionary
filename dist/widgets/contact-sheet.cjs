'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var shapeKit28 = require('../chunks/shape-kit-28-DflzS6TI.cjs');

const LONG_PRESS = 360;
function defineContactSheet(tag = 'usa-contact-sheet') {
    const ctor = base.defineElement(tag, (Base) => class ContactSheet extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['frames', 'per-strip', 'start', 'loupe-size', 'zoom', 'label', 'frame-label', 'picked-label', 'rejected-label'];
        }
        get picks() {
            return this._api ? [...this._api.marks].filter(([, m]) => m === 'pick').map(([i]) => i).sort((a, b) => a - b) : [];
        }
        get rejects() {
            return this._api ? [...this._api.marks].filter(([, m]) => m === 'reject').map(([i]) => i).sort((a, b) => a - b) : [];
        }
        mark(index, mark) {
            this._api?.mark(Number(index), mark === 'pick' || mark === 'reject' ? mark : null);
        }
        clear() {
            this._api?.clear();
        }
        mount() {
            const cols = Math.max(1, Math.min(12, Math.round(this.num('per-strip', 6))));
            const start = Math.max(0, Math.round(this.num('start', 1)));
            const loupeSize = Math.max(60, Math.min(400, this.num('loupe-size', 160)));
            const zoom = Math.max(1.2, Math.min(6, this.num('zoom', 2.5)));
            const T = { frame: this.str('frame-label', 'Frame {n}'), picked: this.str('picked-label', 'picked'), rejected: this.str('rejected-label', 'rejected') };
            // pictures: from the JSON, else from the <img> elements inside (kept aside and put back on cleanup)
            let frames = [];
            try {
                const list = JSON.parse(this.str('frames', 'null'));
                if (Array.isArray(list))
                    frames = list.slice(0, 500).map((f) => ({ src: spatialKit27.safeMediaUrl(String(f?.src ?? '')), alt: String(f?.alt ?? '').slice(0, 200) })).filter((f) => f.src);
            }
            catch {
                /* not JSON */
            }
            const kept = [...this.childNodes];
            if (!frames.length)
                frames = kept
                    .filter((n) => n instanceof HTMLImageElement)
                    .map((img) => ({ src: spatialKit27.safeMediaUrl(img.currentSrc || img.getAttribute('src') || ''), alt: img.alt }))
                    .filter((f) => f.src);
            const shelf = moments.make('div');
            shelf.hidden = true;
            shelf.append(...kept);
            const root = moments.make('div', 'usa-sk usa-sheet');
            root.style.setProperty('--cols', String(cols));
            const list = moments.make('div', 'usa-sheet-list');
            list.setAttribute('role', 'listbox');
            list.setAttribute('aria-multiselectable', 'true');
            list.setAttribute('aria-label', this.str('label', 'Contact sheet'));
            list.tabIndex = 0;
            const svgNS = 'http://www.w3.org/2000/svg';
            const cells = frames.map((f, i) => {
                const cell = moments.make('div', 'usa-sheet-frame');
                cell.id = `${list.id || 'usa-sheet'}-${Math.random().toString(36).slice(2, 8)}-${i}`;
                cell.setAttribute('role', 'option');
                cell.dataset.i = String(i);
                if (i % cols === 0)
                    cell.setAttribute('data-strip-start', '');
                const img = moments.make('img', 'usa-sheet-img');
                img.src = f.src;
                img.alt = '';
                img.loading = 'lazy';
                img.decoding = 'async';
                img.draggable = false;
                const mark = document.createElementNS(svgNS, 'svg');
                mark.setAttribute('class', 'usa-sheet-mark');
                mark.setAttribute('viewBox', '0 0 100 66');
                mark.setAttribute('preserveAspectRatio', 'none');
                mark.setAttribute('aria-hidden', 'true');
                const loop = document.createElementNS(svgNS, 'path');
                loop.setAttribute('class', 'usa-sheet-loop');
                loop.setAttribute('d', shapeKit28.pencilLoop(100, 66, i * 7919 + 13));
                loop.setAttribute('pathLength', '1');
                const cross = document.createElementNS(svgNS, 'path');
                cross.setAttribute('class', 'usa-sheet-cross');
                cross.setAttribute('d', 'M14 10L86 56M86 10L14 56');
                cross.setAttribute('pathLength', '1');
                mark.append(loop, cross);
                const edge = moments.make('span', 'usa-sheet-edge usa-sk-mono', shapeKit28.edgeNumber(i, start));
                edge.setAttribute('aria-hidden', 'true');
                cell.append(img, mark, edge);
                list.append(cell);
                return cell;
            });
            const loupe = moments.make('div', 'usa-sheet-loupe');
            loupe.setAttribute('aria-hidden', 'true');
            loupe.style.setProperty('--size', `${loupeSize}px`);
            const live = moments.make('span', 'usa-sk-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(list, loupe, live);
            this.append(shelf, root);
            const marks = new Map();
            let active = 0;
            const nameOf = (i) => {
                const m = marks.get(i);
                const base = frames[i].alt ? `${spatialKit27.fillText(T.frame, { n: shapeKit28.edgeNumber(i, start) })}, ${frames[i].alt}` : spatialKit27.fillText(T.frame, { n: shapeKit28.edgeNumber(i, start) });
                return m ? `${base}, ${m === 'pick' ? T.picked : T.rejected}` : base;
            };
            const paint = (i) => {
                const c = cells[i];
                if (!c)
                    return;
                const m = marks.get(i);
                c.setAttribute('aria-selected', String(m === 'pick'));
                c.setAttribute('aria-label', nameOf(i));
                c.toggleAttribute('data-pick', m === 'pick');
                c.toggleAttribute('data-reject', m === 'reject');
            };
            cells.forEach((_, i) => paint(i));
            const focusCell = (i) => {
                if (!cells.length)
                    return;
                active = Math.max(0, Math.min(cells.length - 1, i));
                cells.forEach((c, j) => c.toggleAttribute('data-active', j === active));
                list.setAttribute('aria-activedescendant', cells[active].id);
                cells[active].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
            };
            const detail = () => ({ picks: this.picks, rejects: this.rejects });
            const setMark = (i, m, toggle = false) => {
                if (i < 0 || i >= cells.length)
                    return;
                const cur = marks.get(i);
                const next = toggle && cur === m ? null : m;
                if (next)
                    marks.set(i, next);
                else
                    marks.delete(i);
                paint(i);
                live.textContent = nameOf(i);
                this.emit('change', detail());
            };
            const open = (i) => frames[i] && this.emit('open', { index: i, src: frames[i].src, alt: frames[i].alt });
            // the loupe glides after the pointer on two springs; its picture is the frame under it, magnified
            let lx = 0;
            let ly = 0;
            let shownOn = -1;
            const place = () => {
                loupe.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
            };
            const sx = spring.createSpring({ value: 0, spring: { stiffness: 420, damping: 32 }, onUpdate: (v) => ((lx = v), place()) });
            const sy = spring.createSpring({ value: 0, spring: { stiffness: 420, damping: 32 }, onUpdate: (v) => ((ly = v), place()) });
            const loupeAt = (clientX, clientY, jump = false) => {
                const r = root.getBoundingClientRect();
                const el = document.elementFromPoint(clientX, clientY)?.closest?.('.usa-sheet-frame');
                const i = el && cells.includes(el) ? Number(el.dataset.i) : -1;
                if (i < 0)
                    return hideLoupe();
                const fr = el.getBoundingClientRect();
                if (i !== shownOn) {
                    shownOn = i;
                    loupe.style.backgroundImage = `url("${frames[i].src.replace(/"/g, '%22')}")`;
                }
                // where the pointer is inside the frame decides what the loupe shows
                const fx = (clientX - fr.left) / fr.width;
                const fy = (clientY - fr.top) / fr.height;
                loupe.style.backgroundSize = `${fr.width * zoom}px ${fr.height * zoom}px`;
                loupe.style.backgroundPosition = `${(-fx * fr.width * zoom + loupeSize / 2).toFixed(1)}px ${(-fy * fr.height * zoom + loupeSize / 2).toFixed(1)}px`;
                const spot = shapeKit28.loupeSpot(clientX - r.left, clientY - r.top, r.width, r.height, loupeSize);
                if (jump || this.reduced || !root.hasAttribute('data-loupe')) {
                    sx.jump(spot.left);
                    sy.jump(spot.top);
                }
                else {
                    sx.set(spot.left);
                    sy.set(spot.top);
                }
                root.setAttribute('data-loupe', '');
            };
            const hideLoupe = () => {
                root.removeAttribute('data-loupe');
                shownOn = -1;
            };
            let press = null;
            this.listen(list, 'pointermove', (e) => {
                if (e.pointerType === 'mouse')
                    loupeAt(e.clientX, e.clientY);
                else if (press && e.pointerId === press.id) {
                    if (press.long) {
                        e.preventDefault();
                        loupeAt(e.clientX, e.clientY);
                    }
                    else if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
                        clearTimeout(press.timer);
                        press = null;
                    }
                }
            });
            this.listen(list, 'pointerleave', (e) => e.pointerType === 'mouse' && hideLoupe());
            this.listen(list, 'pointerdown', (e) => {
                if (e.pointerType === 'mouse' || e.button)
                    return;
                const p = { id: e.pointerId, x: e.clientX, y: e.clientY, long: false, timer: 0 };
                p.timer = window.setTimeout(() => {
                    p.long = true;
                    list.style.touchAction = 'none';
                    loupeAt(p.x, p.y, true);
                }, LONG_PRESS);
                press = p;
            });
            const release = (e) => {
                if (!press || e.pointerId !== press.id)
                    return;
                clearTimeout(press.timer);
                if (press.long) {
                    hideLoupe();
                    list.style.touchAction = '';
                    // a long press that brought up the loupe is not also a click
                    const swallow = (ev) => (ev.stopPropagation(), ev.preventDefault());
                    list.addEventListener('click', swallow, { capture: true, once: true });
                    setTimeout(() => list.removeEventListener('click', swallow, { capture: true }), 400);
                }
                press = null;
            };
            this.listen(list, 'pointerup', release);
            this.listen(list, 'pointercancel', release);
            this.listen(list, 'contextmenu', (e) => press?.long && e.preventDefault());
            this.listen(list, 'click', (e) => {
                const c = e.target.closest('.usa-sheet-frame');
                if (!c)
                    return;
                const i = Number(c.dataset.i);
                focusCell(i);
                list.focus({ preventScroll: true });
                setMark(i, e.shiftKey || e.altKey ? 'reject' : 'pick', true);
            });
            this.listen(list, 'dblclick', (e) => {
                const c = e.target.closest('.usa-sheet-frame');
                if (!c)
                    return;
                // the two clicks before it picked and un-picked the frame, so a double-click leaves its mark as it was
                const i = Number(c.dataset.i);
                open(i);
            });
            this.listen(list, 'focus', () => focusCell(active));
            this.listen(list, 'blur', () => {
                cells.forEach((c) => c.removeAttribute('data-active'));
                if (root.hasAttribute('data-key-loupe'))
                    root.removeAttribute('data-key-loupe'), hideLoupe();
            });
            this.listen(list, 'keydown', (e) => {
                if (!cells.length)
                    return;
                const to = shapeKit28.gridMove(active, e.key, cells.length, cols);
                if (to >= 0) {
                    e.preventDefault();
                    focusCell(to);
                    if (root.hasAttribute('data-key-loupe')) {
                        const r = cells[active].getBoundingClientRect();
                        loupeAt(r.left + r.width / 2, r.top + r.height / 2);
                    }
                    return;
                }
                const k = e.key.toLowerCase();
                if (e.key === ' ' || e.key === 'Spacebar') {
                    e.preventDefault();
                    setMark(active, 'pick', true);
                }
                else if (k === 'x') {
                    e.preventDefault();
                    setMark(active, 'reject', true);
                }
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    open(active);
                }
                else if (k === 'l') {
                    e.preventDefault();
                    if (root.toggleAttribute('data-key-loupe')) {
                        const r = cells[active].getBoundingClientRect();
                        loupeAt(r.left + r.width / 2, r.top + r.height / 2, true);
                    }
                    else
                        hideLoupe();
                }
                else if (e.key === 'Escape')
                    hideLoupe(), root.removeAttribute('data-key-loupe');
            });
            this._api = {
                marks,
                mark: (i, m) => {
                    if (!Number.isInteger(i))
                        return;
                    setMark(i, m);
                },
                clear: () => {
                    marks.clear();
                    cells.forEach((_, i) => paint(i));
                    this.emit('change', detail());
                },
            };
            this.onCleanup(() => {
                sx.stop();
                sy.stop();
                clearTimeout(press?.timer);
                root.remove();
                this.append(...shelf.childNodes);
                shelf.remove();
                this._api = null;
            });
        }
    }, { id: 'shape-kit-28', text: shapeKit28.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineContactSheet = defineContactSheet;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/contact-sheet.cjs.map