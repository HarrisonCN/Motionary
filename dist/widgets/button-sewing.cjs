'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var sewKit18 = require('../chunks/sew-kit-18-RQ5Pjujo.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

const XY = [[36, 36], [64, 36], [64, 64], [36, 64]];
function defineButtonSewing(tag = 'usa-button-sewing') {
    const ctor = base.defineElement(tag, (Base) => class ButtonSewing extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['passes', 'label', 'disabled', 'haptics'];
        }
        get pattern() {
            return this._api?.pat() ?? null;
        }
        get done() {
            return this._api?.done() ?? false;
        }
        stitch(a, b) {
            return this._api?.stitch(a, b) ?? false;
        }
        reset() {
            this._api?.reset();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Button');
            const passes = Math.round(Math.min(6, Math.max(1, this.num('passes', 3))));
            const counts = new Map();
            let picked = -1;
            const root = fieldKit18.el('div', 'usa-sew usa-button-sewing');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const cloth = fieldKit18.el('div', 'usa-button-sewing-cloth');
            const button = fieldKit18.el('div', 'usa-button-sewing-button');
            button.setAttribute('role', 'group');
            button.setAttribute('aria-label', label);
            const art = fieldKit18.el('span');
            art.setAttribute('aria-hidden', 'true');
            const holes = sewKit18.HOLES.map((name) => {
                const b = fieldKit18.el('button', 'usa-button-sewing-hole');
                b.type = 'button';
                b.disabled = disabled;
                b.setAttribute('aria-label', `${name} hole`);
                button.append(b);
                return b;
            });
            button.append(art);
            cloth.append(button);
            const row = fieldKit18.el('div', 'usa-sew-row');
            const resetBtn = fieldKit18.el('button', 'usa-sew-btn usa-button-sewing-reset', 'Start over');
            resetBtn.type = 'button';
            resetBtn.disabled = disabled;
            row.append(resetBtn);
            const read = fieldKit18.el('span', 'usa-sew-read');
            const status = fieldKit18.liveNote();
            root.append(cloth, row, read, status);
            this.append(root);
            const pairs = () => [...counts.keys()];
            const pat = () => sewKit18.buttonPattern(pairs());
            const done = () => !!pat() && [...counts.values()].every((c) => c >= passes);
            const draw = () => {
                // the thread between holes, a little thicker for each pass (numbers only, no user text)
                let lines = '';
                for (const [k, c] of counts) {
                    const [a, b] = k.split('-').map(Number);
                    lines += `<line x1="${XY[a][0]}" y1="${XY[a][1]}" x2="${XY[b][0]}" y2="${XY[b][1]}" style="stroke-width:${1.5 + c}"/>`;
                }
                art.replaceChildren(fieldKit18.svgOf(lines, '', '0 0 100 100'));
                holes.forEach((h, i) => h.setAttribute('aria-pressed', String(i === picked)));
                const p = pat();
                read.textContent = done() ? `Sewn on · ${p}` : picked >= 0 ? `From the ${sewKit18.HOLES[picked]} hole: pick where to` : counts.size ? `Passes ${[...counts.values()].map((c) => `${c}/${passes}`).join(' · ')}${counts.size < 2 ? ' · one more pair to go' : ''}` : 'Pick a hole to start';
                resetBtn.disabled = disabled || !counts.size;
                root.toggleAttribute('data-done', done());
            };
            const stitch = (a, b) => {
                if (disabled || done() || a === b || !sewKit18.HOLES[a] || !sewKit18.HOLES[b])
                    return false;
                const k = sewKit18.pairKey(a, b);
                if (!counts.has(k)) {
                    // a new pair: at most two, and two pairs must use all four holes
                    if (counts.size >= 2)
                        return false;
                    if (counts.size === 1 && !sewKit18.buttonPattern([...pairs(), k])) {
                        status.textContent = 'That would leave a hole without thread';
                        return false;
                    }
                }
                if ((counts.get(k) ?? 0) >= passes)
                    return false;
                counts.set(k, (counts.get(k) ?? 0) + 1);
                draw();
                const finished = done();
                microKit16.tick(this, finished ? [10, 30, 14] : 5);
                this.emit('stitch', { from: a, to: b, count: counts.get(k), pattern: pat() });
                if (finished) {
                    status.textContent = `${label}: sewn on, ${pat()}`;
                    this.emit('done', { pattern: pat() });
                }
                return true;
            };
            const reset = () => {
                if (disabled || !counts.size)
                    return;
                counts.clear();
                picked = -1;
                draw();
                status.textContent = `${label}: thread out`;
                this.emit('reset', {});
            };
            this._api = { pat, done, stitch, reset };
            draw();
            fieldKit18.fieldPress(this, '.usa-button-sewing-hole, .usa-sew-btn');
            holes.forEach((h, i) => {
                this.listen(h, 'click', () => {
                    if (disabled || done())
                        return;
                    if (picked < 0)
                        picked = i;
                    else if (picked === i)
                        picked = -1;
                    else {
                        const from = picked;
                        picked = -1;
                        stitch(from, i);
                    }
                    draw();
                });
                this.listen(h, 'keydown', (e) => {
                    if (e.key === 'Escape' && picked >= 0) {
                        picked = -1;
                        draw();
                    }
                });
            });
            this.listen(resetBtn, 'click', () => {
                reset();
                holes[0].focus();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: sewKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineButtonSewing = defineButtonSewing;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/button-sewing.cjs.map