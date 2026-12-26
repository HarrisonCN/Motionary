import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-DUFWn9ek.js';
import { c as css, S as STITCH, o as stitchKind, q as perInch, t as seamMm, u as lenText } from '../chunks/sew-kit-18-CZPShGcT.js';
import { e as el, l as liveNote, a as fieldPress, k as fieldGlow, x as fieldHold, s as svgOf, f as fclamp } from '../chunks/field-kit-18-DJyvcqGi.js';

const halves = (n, lo, hi) => Math.round(fclamp(n, lo, hi) * 2) / 2;
function defineSewingMachine(tag = 'usa-sewing-machine') {
    const ctor = defineElement(tag, (Base) => class SewingMachine extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['length', 'width', 'label', 'disabled', 'haptics'];
        }
        get length() {
            return this._api?.l() ?? halves(this.num('length', 2.5), STITCH.minLen, STITCH.maxLen);
        }
        set length(n) {
            if (this._api)
                this._api.set(n, this._api.w());
            else
                this.setAttribute('length', String(n));
        }
        get width() {
            return this._api?.w() ?? halves(this.num('width', 0), 0, STITCH.maxWidth);
        }
        set width(n) {
            if (this._api)
                this._api.set(this._api.l(), n);
            else
                this.setAttribute('width', String(n));
        }
        get stitches() {
            return this._api?.n() ?? 0;
        }
        get seam() {
            return this._api?.s() ?? 0;
        }
        sew(n = 1) {
            return this._api?.sew(n) ?? 0;
        }
        cut() {
            this._api?.cut();
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Sewing machine');
            let len = halves(this.num('length', 2.5), STITCH.minLen, STITCH.maxLen);
            let wid = halves(this.num('width', 0), 0, STITCH.maxWidth);
            // the seam adds up stitch by stitch, so a length changed halfway counts from then on
            let n = 0, seam = 0, down = false, upT = 0;
            const root = el('div', 'usa-sew usa-sewing-machine');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const body = el('div', 'usa-sewing-machine-body');
            body.setAttribute('aria-hidden', 'true');
            const lamp = el('span', 'usa-sewing-machine-lamp');
            const needle = el('span', 'usa-sewing-machine-needle');
            const cloth = el('span', 'usa-sewing-machine-cloth');
            body.append(lamp, needle, cloth);
            const dials = el('div', 'usa-sewing-machine-dials');
            const mk = (name) => {
                const f = el('div', 'usa-sew-field');
                const d = el('div', 'usa-sew-spin usa-sewing-machine-dial');
                d.setAttribute('role', 'spinbutton');
                d.tabIndex = disabled ? -1 : 0;
                if (disabled)
                    d.setAttribute('aria-disabled', 'true');
                f.append(d, el('span', 'usa-sew-label', name));
                dials.append(f);
                return d;
            };
            const dLen = mk('Length');
            const dWid = mk('Width');
            const row = el('div', 'usa-sew-row');
            const sewBtn = el('button', 'usa-sew-btn usa-sewing-machine-sew', 'Sew');
            const cutBtn = el('button', 'usa-sew-btn usa-sewing-machine-cut', 'Cut thread');
            for (const b of [sewBtn, cutBtn]) {
                b.type = 'button';
                b.disabled = disabled;
            }
            sewBtn.setAttribute('aria-label', 'Sew: hold to sew');
            row.append(sewBtn, cutBtn);
            const read = el('span', 'usa-sew-read');
            const status = liveNote();
            root.append(body, dials, row, read, status);
            this.append(root);
            const drawCloth = () => {
                // the last stitches across the cloth, in the pattern that is set (drawn from numbers, no user text)
                const k = Math.min(n, 40);
                const step = 196 / 40;
                let d = '';
                for (let i = 0; i < k; i++) {
                    const x0 = 196 - (k - i) * step, x1 = x0 + step * 0.7;
                    const y0 = wid > 0 ? 10 + (i % 2 ? -1 : 1) * (wid / STITCH.maxWidth) * 7 : 10;
                    const y1 = wid > 0 ? 10 + (i % 2 ? 1 : -1) * (wid / STITCH.maxWidth) * 7 : 10;
                    d += `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`;
                }
                cloth.replaceChildren(svgOf(d ? `<path d="${d}"/>` : '', '', '0 0 196 20'));
            };
            const draw = () => {
                const dial = (d, v, lo, hi, what) => {
                    d.textContent = `${v.toFixed(1)}`;
                    d.setAttribute('aria-label', `${label}: stitch ${what}`);
                    d.setAttribute('aria-valuemin', String(lo));
                    d.setAttribute('aria-valuemax', String(hi));
                    d.setAttribute('aria-valuenow', String(v));
                    d.setAttribute('aria-valuetext', `${v.toFixed(1)} mm`);
                };
                dial(dLen, len, STITCH.minLen, STITCH.maxLen, 'length');
                dial(dWid, wid, 0, STITCH.maxWidth, 'width');
                read.textContent = n ? `${n} stitches · ${lenText(seam)} · ${perInch(len)} per inch` : `${stitchKind(wid) === 'straight' ? 'Straight stitch' : 'Zigzag'} · ${perInch(len)} stitches per inch`;
                cutBtn.disabled = disabled || !n;
                drawCloth();
            };
            const set = (l, w) => {
                if (disabled)
                    return;
                const nl = halves(l, STITCH.minLen, STITCH.maxLen), nw = halves(w, 0, STITCH.maxWidth);
                if (nl === len && nw === wid)
                    return;
                len = nl;
                wid = nw;
                draw();
                this.emit('change', { length: len, width: wid, kind: stitchKind(wid) });
            };
            const sew = (k) => {
                if (disabled)
                    return 0;
                const m = Math.max(1, Math.round(k));
                n += m;
                seam = Math.round((seam + seamMm(m, len)) * 10) / 10;
                if (!this.reduced) {
                    down = !down;
                    needle.style.setProperty('--n', down ? '10px' : '0px');
                    clearTimeout(upT);
                    upT = window.setTimeout(() => needle.style.setProperty('--n', '0px'), 160);
                }
                draw();
                this.emit('sew', { stitches: n, seam });
                return n;
            };
            const cut = () => {
                if (disabled || !n)
                    return;
                const was = { stitches: n, seam };
                n = 0;
                seam = 0;
                draw();
                tick(this, [6, 20, 6]);
                status.textContent = `Seam of ${lenText(was.seam)} done, ${was.stitches} stitches`;
                this.emit('cut', { stitches: was.stitches, seam: was.seam });
            };
            this._api = { l: () => len, w: () => wid, n: () => n, s: () => seam, set, sew, cut };
            draw();
            fieldPress(this, '.usa-sew-btn');
            fieldGlow(this, lamp, () => !disabled);
            fieldHold(this, sewBtn, () => sew(1), 100, 100);
            for (const [d, which] of [[dLen, 'l'], [dWid, 'w']]) {
                this.listen(d, 'keydown', (e) => {
                    if (disabled)
                        return;
                    const step = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -0.5 : null;
                    const now = which === 'l' ? len : wid;
                    let v = step === null ? null : now + step;
                    if (e.key === 'Home')
                        v = which === 'l' ? STITCH.minLen : 0;
                    if (e.key === 'End')
                        v = which === 'l' ? STITCH.maxLen : STITCH.maxWidth;
                    if (v === null)
                        return;
                    e.preventDefault();
                    if (which === 'l')
                        set(v, wid);
                    else
                        set(len, v);
                });
            }
            this.listen(cutBtn, 'click', () => {
                cut();
                sewBtn.focus();
            });
            this.onCleanup(() => {
                clearTimeout(upT);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'sew-kit-18', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSewingMachine };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/sewing-machine.js.map