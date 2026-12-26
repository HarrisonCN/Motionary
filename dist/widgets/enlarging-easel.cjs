'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var darkKit18$1 = require('../chunks/dark-kit-18-leK6tV8E.cjs');
var darkKit18 = require('../chunks/dark-kit-18-hjXDBQwC.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function defineEnlargingEasel(tag = 'usa-enlarging-easel') {
    const ctor = base.defineElement(tag, (Base) => class EnlargingEasel extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['paper', 'width', 'height', 'min-border', 'label', 'disabled', 'haptics'];
        }
        get width() {
            return this._api?.w() ?? 0;
        }
        get height() {
            return this._api?.h() ?? 0;
        }
        get border() {
            const p = this._api?.p ?? darkKit18$1.paperSize(this.str('paper', '8x10'));
            return [darkKit18$1.borderOf(p[0], this.width), darkKit18$1.borderOf(p[1], this.height)];
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Easel');
            const [pw, ph] = darkKit18$1.paperSize(this.str('paper', '8x10'));
            const minB = fieldKit18.fclamp(this.num('min-border', 5), 0, 40);
            const maxW = darkKit18$1.easelMax(pw, minB), maxH = darkKit18$1.easelMax(ph, minB);
            const MIN = 40;
            let w = Math.round(fieldKit18.fclamp(this.num('width', pw - 30), MIN, maxW));
            let h = Math.round(fieldKit18.fclamp(this.num('height', ph - 30), MIN, maxH));
            const root = fieldKit18.el('div', 'usa-dark usa-enlarging-easel');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const base = fieldKit18.el('div', 'usa-enlarging-easel-base');
            // the drawing keeps the paper's proportions at 180 px wide
            base.style.setProperty('--bh', `${Math.round((180 * ph) / pw)}px`);
            const paper = fieldKit18.el('span', 'usa-enlarging-easel-paper');
            const image = fieldKit18.el('span', 'usa-enlarging-easel-image');
            image.setAttribute('aria-hidden', 'true');
            paper.append(image);
            const bw = fieldKit18.el('span', 'usa-enlarging-easel-blade');
            bw.dataset.axis = 'w';
            const bh = fieldKit18.el('span', 'usa-enlarging-easel-blade');
            bh.dataset.axis = 'h';
            const corner = fieldKit18.el('span', 'usa-enlarging-easel-corner');
            corner.setAttribute('aria-hidden', 'true');
            for (const b of [bw, bh]) {
                b.tabIndex = disabled ? -1 : 0;
                if (disabled)
                    b.setAttribute('aria-disabled', 'true');
            }
            base.append(paper, bw, bh, corner);
            const read = fieldKit18.el('span', 'usa-dark-read usa-dark-mono');
            const status = fieldKit18.liveNote();
            root.append(base, read, status);
            this.append(root);
            const wTo = fieldKit18.fieldFollow(this, (x) => base.style.setProperty('--w', `${Math.round((x / pw) * 10000) / 100}%`), w);
            const hTo = fieldKit18.fieldFollow(this, (x) => base.style.setProperty('--h', `${Math.round((x / ph) * 10000) / 100}%`), h);
            const text = () => `${w} × ${h} mm, borders ${darkKit18$1.borderOf(pw, w)} and ${darkKit18$1.borderOf(ph, h)} mm`;
            const draw = () => {
                fieldKit18.ariaSlider(bw, `${label}: picture width`, w, MIN, maxW, `${w} mm wide, ${darkKit18$1.borderOf(pw, w)} mm each side`);
                fieldKit18.ariaSlider(bh, `${label}: picture height`, h, MIN, maxH, `${h} mm high, ${darkKit18$1.borderOf(ph, h)} mm top and bottom`);
                read.textContent = `${w} × ${h} mm · border ${darkKit18$1.borderOf(pw, w)} / ${darkKit18$1.borderOf(ph, h)} mm`;
            };
            const set = (nw, nh) => {
                if (disabled)
                    return;
                const a = Math.round(fieldKit18.fclamp(nw, MIN, maxW)), b = Math.round(fieldKit18.fclamp(nh, MIN, maxH));
                if (a === w && b === h)
                    return;
                w = a;
                h = b;
                wTo.to(w);
                hTo.to(h);
                draw();
                microKit16.tick(this, 3);
                status.textContent = text();
                this.emit('change', { width: w, height: h, border: [darkKit18$1.borderOf(pw, w), darkKit18$1.borderOf(ph, h)] });
            };
            this._api = { w: () => w, h: () => h, p: [pw, ph] };
            draw();
            fieldKit18.fieldPress(this, '.usa-enlarging-easel-blade', { keys: [] });
            // drag the corner or a blade: the picture is centred, so the blade is half the picture from the middle
            const dragOf = (axis) => (x, y, phase, r) => {
                if (phase === 'end')
                    return;
                const mmX = (Math.abs(x - r.width / 2) * 2 * pw) / Math.max(1, r.width);
                const mmY = (Math.abs(y - r.height / 2) * 2 * ph) / Math.max(1, r.height);
                set(axis === 'h' ? w : mmX, axis === 'w' ? h : mmY);
            };
            // which blade the drag started on decides what it moves (listened before the drag itself, so it is known first)
            let dragAxis = 'both';
            this.listen(base, 'pointerdown', (e) => {
                const t = e.target;
                dragAxis = t === bw ? 'w' : t === bh ? 'h' : 'both';
            });
            fieldKit18.fieldDrag(this, base, (x, y, phase, r) => dragOf(dragAxis)(x, y, phase, r), () => !disabled);
            for (const [b, axis] of [[bw, 'w'], [bh, 'h']]) {
                this.listen(b, 'keydown', (e) => {
                    if (disabled)
                        return;
                    const now = axis === 'w' ? w : h;
                    const n = fieldKit18.sliderKey(now, e.key, MIN, axis === 'w' ? maxW : maxH, 1, 10);
                    if (n === null)
                        return;
                    e.preventDefault();
                    if (axis === 'w')
                        set(n, h);
                    else
                        set(w, n);
                });
            }
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'dark-kit-18', text: darkKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineEnlargingEasel = defineEnlargingEasel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/enlarging-easel.cjs.map