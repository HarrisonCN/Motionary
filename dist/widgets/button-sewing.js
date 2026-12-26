import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, H as HOLES, a as buttonPattern, p as pairKey } from '../chunks/sew-kit-18-CZPShGcT.js';
import { e as el, l as liveNote, a as fieldPress, s as svgOf } from '../chunks/field-kit-18-DJyvcqGi.js';

const XY = [[36, 36], [64, 36], [64, 64], [36, 64]];
function defineButtonSewing(tag = 'usa-button-sewing') {
    const ctor = defineElement(tag, (Base) => class ButtonSewing extends Base {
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
            const root = el('div', 'usa-sew usa-button-sewing');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const cloth = el('div', 'usa-button-sewing-cloth');
            const button = el('div', 'usa-button-sewing-button');
            button.setAttribute('role', 'group');
            button.setAttribute('aria-label', label);
            const art = el('span');
            art.setAttribute('aria-hidden', 'true');
            const holes = HOLES.map((name) => {
                const b = el('button', 'usa-button-sewing-hole');
                b.type = 'button';
                b.disabled = disabled;
                b.setAttribute('aria-label', `${name} hole`);
                button.append(b);
                return b;
            });
            button.append(art);
            cloth.append(button);
            const row = el('div', 'usa-sew-row');
            const resetBtn = el('button', 'usa-sew-btn usa-button-sewing-reset', 'Start over');
            resetBtn.type = 'button';
            resetBtn.disabled = disabled;
            row.append(resetBtn);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(cloth, row, read, status);
            this.append(root);
            const pairs = () => [...counts.keys()];
            const pat = () => buttonPattern(pairs());
            const done = () => !!pat() && [...counts.values()].every((c) => c >= passes);
            const draw = () => {
                // the thread between holes, a little thicker for each pass (numbers only, no user text)
                let lines = '';
                for (const [k, c] of counts) {
                    const [a, b] = k.split('-').map(Number);
                    lines += `<line x1="${XY[a][0]}" y1="${XY[a][1]}" x2="${XY[b][0]}" y2="${XY[b][1]}" style="stroke-width:${1.5 + c}"/>`;
                }
                art.replaceChildren(svgOf(lines, '', '0 0 100 100'));
                holes.forEach((h, i) => h.setAttribute('aria-pressed', String(i === picked)));
                const p = pat();
                read.textContent = done() ? `Sewn on · ${p}` : picked >= 0 ? `From the ${HOLES[picked]} hole: pick where to` : counts.size ? `Passes ${[...counts.values()].map((c) => `${c}/${passes}`).join(' · ')}${counts.size < 2 ? ' · one more pair to go' : ''}` : 'Pick a hole to start';
                resetBtn.disabled = disabled || !counts.size;
                root.toggleAttribute('data-done', done());
            };
            const stitch = (a, b) => {
                if (disabled || done() || a === b || !HOLES[a] || !HOLES[b])
                    return false;
                const k = pairKey(a, b);
                if (!counts.has(k)) {
                    // a new pair: at most two, and two pairs must use all four holes
                    if (counts.size >= 2)
                        return false;
                    if (counts.size === 1 && !buttonPattern([...pairs(), k])) {
                        status.textContent = 'That would leave a hole without thread';
                        return false;
                    }
                }
                if ((counts.get(k) ?? 0) >= passes)
                    return false;
                counts.set(k, (counts.get(k) ?? 0) + 1);
                draw();
                const finished = done();
                tick(this, finished ? [10, 30, 14] : 5);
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
            fieldPress(this, '.usa-button-sewing-hole, .usa-sew-btn');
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
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineButtonSewing };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/button-sewing.js.map