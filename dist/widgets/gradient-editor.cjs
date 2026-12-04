'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var shapeKit28 = require('../chunks/shape-kit-28-DflzS6TI.cjs');

const KIND_WORDS = 'linear:Linear,radial:Radial,conic:Conic';
function defineGradientEditor(tag = 'usa-gradient-editor') {
    const ctor = base.defineElement(tag, (Base) => class GradientEditor extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['stops', 'kind', 'angle', 'min-stops', 'max-stops', 'label', 'kinds', 'stop-label', 'color-label', 'position-label', 'angle-label', 'add-label', 'remove-label', 'copy-label', 'copied-label', 'removed-label', 'added-label'];
        }
        get value() {
            return this._api?.css() ?? '';
        }
        get stopList() {
            return this._api?.stops() ?? [];
        }
        setStops(stops) {
            this._api?.set(typeof stops === 'string' ? shapeKit28.parseStops(stops) : Array.isArray(stops) ? shapeKit28.parseStops(shapeKit28.stopsText(stops.filter((s) => s && shapeKit28.parseHex(s.color)))) : []);
        }
        addStop(pos, color) {
            this._api?.add(Number(pos), color);
        }
        removeStop(index) {
            this._api?.remove(Number(index));
        }
        mount() {
            const minStops = Math.max(2, Math.round(this.num('min-stops', 2)));
            const maxStops = Math.max(minStops, Math.min(16, Math.round(this.num('max-stops', 8))));
            let stops = shapeKit28.parseStops(this.str('stops', '#ff5f6d 0, #ffc371 100'));
            if (stops.length < 2)
                stops = shapeKit28.parseStops('#ff5f6d 0, #ffc371 100');
            let kind = shapeKit28.GRADIENT_KINDS.includes(this.str('kind')) ? this.str('kind') : 'linear';
            let angle = ((this.num('angle', 90) % 360) + 360) % 360;
            const T = {
                stop: this.str('stop-label', 'Stop {n}, {color} at {pos}%'),
                color: this.str('color-label', 'Colour'),
                pos: this.str('position-label', 'Position'),
                angle: this.str('angle-label', 'Angle'),
                add: this.str('add-label', 'Add stop'),
                remove: this.str('remove-label', 'Remove stop'),
                copy: this.str('copy-label', 'Copy CSS'),
                copied: this.str('copied-label', 'Copied'),
                removed: this.str('removed-label', 'Removed stop {n}'),
                added: this.str('added-label', 'Added a stop at {pos}%'),
            };
            const kinds = this.str('kinds', KIND_WORDS)
                .split(',')
                .map((p) => p.split(':'))
                .filter(([k]) => shapeKit28.GRADIENT_KINDS.includes(k));
            const root = moments.make('div', 'usa-sk usa-grad');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Gradient'));
            const preview = moments.make('div', 'usa-grad-preview');
            preview.setAttribute('aria-hidden', 'true');
            const track = moments.make('div', 'usa-grad-track');
            const trackFill = moments.make('div', 'usa-grad-track-fill');
            track.append(trackFill);
            const controls = moments.make('div', 'usa-grad-controls');
            const seg = moments.make('div', 'usa-grad-kinds');
            seg.setAttribute('role', 'radiogroup');
            seg.setAttribute('aria-label', this.str('label', 'Gradient'));
            const kindBtns = kinds.map(([k, word]) => {
                const b = moments.make('button', 'usa-grad-kind', word || k);
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.dataset.kind = k;
                seg.append(b);
                return b;
            });
            const dial = moments.make('div', 'usa-grad-dial');
            dial.tabIndex = 0;
            dial.setAttribute('role', 'slider');
            dial.setAttribute('aria-label', T.angle);
            dial.setAttribute('aria-valuemin', '0');
            dial.setAttribute('aria-valuemax', '359');
            const needle = moments.make('span', 'usa-grad-needle');
            needle.setAttribute('aria-hidden', 'true');
            dial.append(needle);
            const colorField = moments.make('label', 'usa-grad-field');
            const colorInput = moments.make('input', 'usa-grad-color');
            colorInput.type = 'color';
            colorField.append(moments.make('span', '', T.color), colorInput);
            const posField = moments.make('label', 'usa-grad-field');
            const posInput = moments.make('input', 'usa-grad-pos usa-sk-mono');
            posInput.type = 'number';
            posInput.min = '0';
            posInput.max = '100';
            posInput.step = '1';
            posField.append(moments.make('span', '', T.pos), posInput);
            const addBtn = moments.make('button', 'usa-sk-btn', T.add);
            addBtn.type = 'button';
            const removeBtn = moments.make('button', 'usa-sk-btn', T.remove);
            removeBtn.type = 'button';
            controls.append(seg, dial, colorField, posField, addBtn, removeBtn);
            const out = moments.make('div', 'usa-grad-out');
            const code = moments.make('code', 'usa-grad-code usa-sk-mono');
            const copyBtn = moments.make('button', 'usa-sk-btn', T.copy);
            copyBtn.type = 'button';
            out.append(code, copyBtn);
            const live = moments.make('span', 'usa-sk-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(preview, track, controls, out, live);
            this.append(root);
            let selected = 0;
            let handles = [];
            const cssNow = () => shapeKit28.gradientCss(kind, angle, stops);
            const detail = () => ({ css: cssNow(), stops: stops.map((s) => ({ ...s })), kind, angle: Math.round(angle) });
            const stopName = (i) => spatialKit27.fillText(T.stop, { n: i + 1, color: stops[i].color, pos: Math.round(stops[i].pos) });
            const paint = () => {
                const g = cssNow();
                preview.style.backgroundImage = g;
                trackFill.style.backgroundImage = shapeKit28.gradientCss('linear', 90, stops);
                code.textContent = `background: ${g};`;
                handles.forEach((h, i) => {
                    const s = stops[i];
                    h.style.setProperty('--x', `${s.pos}%`);
                    h.style.setProperty('--c', s.color);
                    h.style.setProperty('--ink', shapeKit28.luminance(s.color) > 0.45 ? '#111' : '#fff');
                    h.setAttribute('aria-valuenow', String(Math.round(s.pos)));
                    h.setAttribute('aria-valuetext', stopName(i));
                    h.setAttribute('aria-label', stopName(i));
                    h.toggleAttribute('data-selected', i === selected);
                });
                const s = stops[selected];
                if (s) {
                    if (document.activeElement !== colorInput)
                        colorInput.value = s.color;
                    if (document.activeElement !== posInput)
                        posInput.value = String(Math.round(s.pos));
                }
                needle.style.transform = `rotate(${angle.toFixed(1)}deg)`;
                dial.setAttribute('aria-valuenow', String(Math.round(angle)));
                dial.setAttribute('aria-valuetext', `${Math.round(angle)}°`);
                dial.toggleAttribute('data-off', kind === 'radial');
                dial.setAttribute('aria-disabled', String(kind === 'radial'));
                kindBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.kind === kind)));
                removeBtn.disabled = stops.length <= minStops;
                addBtn.disabled = stops.length >= maxStops;
            };
            const commit = () => this.emit('change', detail());
            // a new or re-ordered list of stops rebuilds the handles; ordinary moves only repaint
            const build = (focusIndex = -1) => {
                handles.forEach((h) => h.remove());
                handles = stops.map((_, i) => {
                    const h = moments.make('span', 'usa-grad-stop');
                    h.tabIndex = i === selected ? 0 : -1;
                    h.setAttribute('role', 'slider');
                    h.setAttribute('aria-valuemin', '0');
                    h.setAttribute('aria-valuemax', '100');
                    h.dataset.i = String(i);
                    track.append(h);
                    return h;
                });
                handles.forEach((h, i) => (h.tabIndex = i === selected ? 0 : -1));
                paint();
                if (focusIndex >= 0)
                    handles[focusIndex]?.focus();
            };
            const select = (i, focus = false) => {
                selected = Math.max(0, Math.min(stops.length - 1, i));
                handles.forEach((h, j) => (h.tabIndex = j === selected ? 0 : -1));
                paint();
                if (focus)
                    handles[selected]?.focus();
            };
            /** Keep the selection on the same stop object after sorting. */
            const resort = (keep) => {
                stops = shapeKit28.sortStops(stops);
                selected = stops.indexOf(keep);
            };
            const addAt = (pos, color) => {
                if (stops.length >= maxStops || !Number.isFinite(pos))
                    return;
                const p = Math.max(0, Math.min(100, pos));
                const c = color && shapeKit28.parseHex(color) ? shapeKit28.toHex(shapeKit28.parseHex(color)) : shapeKit28.colorAt(stops, p);
                const s = { color: c, pos: p };
                stops.push(s);
                resort(s);
                build(selected);
                // the new handle grows in on a spring
                const h = handles[selected];
                if (h && !this.reduced) {
                    const grow = spring.createSpring({ value: 0.2, spring: { stiffness: 420, damping: 20 }, onUpdate: (v) => h.style.setProperty('--grow', v.toFixed(3)), onRest: () => h.style.removeProperty('--grow') });
                    grow.set(1);
                    this.onCleanup(() => grow.stop());
                }
                live.textContent = spatialKit27.fillText(T.added, { pos: Math.round(p) });
                commit();
            };
            const removeAt = (i) => {
                if (stops.length <= minStops || i < 0 || i >= stops.length)
                    return;
                stops.splice(i, 1);
                selected = Math.max(0, Math.min(stops.length - 1, i - (i > 0 ? 1 : 0)));
                build(selected);
                live.textContent = spatialKit27.fillText(T.removed, { n: i + 1 });
                commit();
            };
            // dragging a stop: along the track it follows the finger; pulled down it resists, then tears off
            let drag = null;
            const posFrom = (clientX) => {
                const r = track.getBoundingClientRect();
                return r.width ? Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)) : 0;
            };
            this.listen(track, 'pointerdown', (e) => {
                if (e.button)
                    return;
                const h = e.target.closest('.usa-grad-stop');
                if (!h) {
                    addAt(posFrom(e.clientX));
                    return;
                }
                e.preventDefault();
                const i = Number(h.dataset.i);
                select(i, true);
                drag = { id: e.pointerId, i, s: stops[i], y0: e.clientY, torn: false, moved: false };
                try {
                    h.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic event */
                }
                h.setAttribute('data-dragging', '');
            });
            this.listen(track, 'pointermove', (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const h = handles[selected];
                drag.moved = true;
                drag.s.pos = posFrom(e.clientX);
                const dy = Math.max(0, e.clientY - drag.y0);
                const canTear = stops.length > minStops;
                drag.torn = canTear && dy > shapeKit28.TEAR_DISTANCE * 1.6;
                h?.style.setProperty('--dy', `${(canTear ? shapeKit28.rubberBand(dy, shapeKit28.TEAR_DISTANCE) : shapeKit28.rubberBand(dy, 8)).toFixed(1)}px`);
                h?.toggleAttribute('data-tearing', drag.torn);
                resort(drag.s);
                if (handles.length)
                    handles.forEach((x, j) => (x.dataset.i = String(j)));
                paint();
                this.emit('input', detail());
            });
            const endDrag = (e) => {
                if (!drag || e.pointerId !== drag.id)
                    return;
                const d = drag;
                drag = null;
                const h = handles[selected];
                h?.removeAttribute('data-dragging');
                h?.removeAttribute('data-tearing');
                if (d.torn && e.type === 'pointerup') {
                    removeAt(stops.indexOf(d.s));
                    return;
                }
                // not torn: the handle springs back up onto the track
                if (h) {
                    const from = parseFloat(h.style.getPropertyValue('--dy')) || 0;
                    if (from && !this.reduced) {
                        const back = spring.createSpring({ value: from, spring: { stiffness: 500, damping: 24 }, onUpdate: (v) => h.style.setProperty('--dy', `${v.toFixed(1)}px`), onRest: () => h.style.removeProperty('--dy') });
                        back.set(0);
                    }
                    else
                        h.style.removeProperty('--dy');
                }
                build(selected);
                if (d.moved)
                    commit();
            };
            this.listen(track, 'pointerup', endDrag);
            this.listen(track, 'pointercancel', endDrag);
            this.listen(track, 'lostpointercapture', endDrag);
            this.listen(track, 'keydown', (e) => {
                const h = e.target.closest('.usa-grad-stop');
                if (!h)
                    return;
                const i = Number(h.dataset.i);
                const s = stops[i];
                if (!s)
                    return;
                const step = e.shiftKey ? 10 : 1;
                let to = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
                    to = s.pos + step;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
                    to = s.pos - step;
                else if (e.key === 'PageUp')
                    to = s.pos + 10;
                else if (e.key === 'PageDown')
                    to = s.pos - 10;
                else if (e.key === 'Home')
                    to = 0;
                else if (e.key === 'End')
                    to = 100;
                else if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                    removeAt(i);
                    return;
                }
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    colorInput.focus();
                    return;
                }
                if (to === null)
                    return;
                e.preventDefault();
                s.pos = Math.max(0, Math.min(100, to));
                resort(s);
                build(selected);
                commit();
            });
            this.listen(track, 'focusin', (e) => {
                const h = e.target.closest('.usa-grad-stop');
                if (h && Number(h.dataset.i) !== selected)
                    select(Number(h.dataset.i));
            });
            this.listen(colorInput, 'input', () => {
                const s = stops[selected];
                const c = shapeKit28.parseHex(colorInput.value);
                if (!s || !c)
                    return;
                s.color = shapeKit28.toHex(c);
                paint();
                this.emit('input', detail());
            });
            this.listen(colorInput, 'change', commit);
            this.listen(posInput, 'change', () => {
                const s = stops[selected];
                const p = Number(posInput.value);
                if (!s || !Number.isFinite(p))
                    return;
                s.pos = Math.max(0, Math.min(100, p));
                resort(s);
                build();
                commit();
            });
            this.listen(addBtn, 'click', () => {
                // the middle of the widest gap
                const s = shapeKit28.sortStops(stops);
                let at = 0;
                let widest = -1;
                for (let i = 0; i + 1 < s.length; i++) {
                    const gap = s[i + 1].pos - s[i].pos;
                    if (gap > widest)
                        (widest = gap), (at = (s[i].pos + s[i + 1].pos) / 2);
                }
                addAt(at);
                handles[selected]?.focus();
            });
            this.listen(removeBtn, 'click', () => {
                removeAt(selected);
                handles[selected]?.focus();
            });
            kindBtns.forEach((b) => this.listen(b, 'click', () => {
                kind = b.dataset.kind;
                paint();
                commit();
            }));
            this.listen(seg, 'keydown', (e) => {
                const i = kindBtns.findIndex((b) => b.dataset.kind === kind);
                const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                if (!d)
                    return;
                e.preventDefault();
                const b = kindBtns[(i + d + kindBtns.length) % kindBtns.length];
                b.focus();
                b.click();
            });
            // the angle dial: drag round it (snaps to 15° with Shift), or arrow keys
            let dialId = -1;
            const aimDial = (e) => {
                const r = dial.getBoundingClientRect();
                let a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
                a = ((a % 360) + 360) % 360;
                if (e.shiftKey)
                    a = Math.round(a / 15) * 15;
                angle = a % 360;
                paint();
                this.emit('input', detail());
            };
            this.listen(dial, 'pointerdown', (e) => {
                if (kind === 'radial' || e.button)
                    return;
                dialId = e.pointerId;
                try {
                    dial.setPointerCapture(e.pointerId);
                }
                catch {
                    /* synthetic */
                }
                aimDial(e);
            });
            this.listen(dial, 'pointermove', (e) => e.pointerId === dialId && aimDial(e));
            const dialUp = (e) => {
                if (e.pointerId !== dialId)
                    return;
                dialId = -1;
                commit();
            };
            this.listen(dial, 'pointerup', dialUp);
            this.listen(dial, 'pointercancel', dialUp);
            this.listen(dial, 'keydown', (e) => {
                if (kind === 'radial')
                    return;
                const step = e.shiftKey ? 15 : 1;
                const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 45, PageDown: -45 };
                if (e.key === 'Home')
                    angle = 0;
                else if (map[e.key] !== undefined)
                    angle = (((angle + map[e.key]) % 360) + 360) % 360;
                else
                    return;
                e.preventDefault();
                paint();
                commit();
            });
            let copiedTimer = 0;
            this.listen(copyBtn, 'click', async () => {
                const text = `background: ${cssNow()};`;
                try {
                    await navigator.clipboard?.writeText(text);
                    copyBtn.textContent = T.copied;
                    live.textContent = T.copied;
                }
                catch {
                    // no clipboard: select the code so the person can copy it
                    const range = document.createRange();
                    range.selectNodeContents(code);
                    const sel = getSelection();
                    sel?.removeAllRanges();
                    sel?.addRange(range);
                }
                clearTimeout(copiedTimer);
                copiedTimer = window.setTimeout(() => (copyBtn.textContent = T.copy), 1600);
            });
            build();
            this._api = {
                css: cssNow,
                stops: () => stops.map((s) => ({ ...s })),
                set: (s) => {
                    if (s.length < 2)
                        return;
                    stops = s.slice(0, maxStops);
                    selected = 0;
                    build();
                    commit();
                },
                add: addAt,
                remove: removeAt,
            };
            this.onCleanup(() => {
                clearTimeout(copiedTimer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'shape-kit-28', text: shapeKit28.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineGradientEditor = defineGradientEditor;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/gradient-editor.cjs.map