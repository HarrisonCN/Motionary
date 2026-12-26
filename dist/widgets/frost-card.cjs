'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var scenes18 = require('../chunks/scenes-18-D075h4ME.cjs');

function defineFrostCard(tag = 'usa-frost-card') {
    const ctor = base.defineElement(tag, (Base) => class FrostCard extends Base {
        static get observedAttributes() {
            return ['temp', 'feels', 'label', 'place', 'series', 'start', 'at', 'scene'];
        }
        mount() {
            const temp = Math.round(this.num('temp', -4));
            const feels = Math.round(this.num('feels', -9));
            const start = this.num('start', 6);
            let values = scenes18.parseSeries(this.str('series', '-6,-6,-5,-4,-3,-1,0,1,2'));
            if (values.length < 2)
                values = [-3, 2];
            const n = values.length;
            const lo = Math.min(...values) - 2;
            const hi = Math.max(...values) + 2;
            let idx = Math.round(scenes18.sclamp(this.num('at', 0), 0, n - 1));
            const root = moments.make('div', 'usa-scene usa-fc');
            if (this.str('scene', 'meadow') !== 'none')
                root.dataset.scene = 'meadow';
            const card = moments.make('div', 'usa-fc-card');
            card.setAttribute('role', 'group');
            card.setAttribute('aria-label', `${this.str('place', 'Valley road')}: ${temp} degrees, ${this.str('label', 'Hard frost')}`);
            const frost = document.createElement('canvas');
            frost.className = 'usa-fc-frost';
            frost.setAttribute('aria-hidden', 'true');
            const head = moments.make('div', 'usa-fc-head');
            head.append(moments.make('b', 'usa-fc-temp', `${temp}°`), moments.make('span', 'usa-fc-label', this.str('label', 'Hard frost')));
            const facts = moments.make('ul', 'usa-fc-facts');
            facts.append(moments.make('li', '', `Feels like ${feels}°`), moments.make('li', '', this.str('place', 'Valley road')));
            const chartK = moments.make('small', 'usa-fc-k', `Road surface · next ${n - 1} h`);
            const NS = 'http://www.w3.org/2000/svg';
            const W = 240, Hh = 64;
            const svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
            svg.setAttribute('class', 'usa-fc-chart');
            svg.setAttribute('aria-hidden', 'true');
            const zero = document.createElementNS(NS, 'line');
            const zy = Hh - ((0 - lo) / (hi - lo)) * Hh;
            zero.setAttribute('x1', '0');
            zero.setAttribute('x2', String(W));
            zero.setAttribute('y1', String(Math.round(zy * 10) / 10));
            zero.setAttribute('y2', String(Math.round(zy * 10) / 10));
            zero.setAttribute('class', 'zero');
            const area = document.createElementNS(NS, 'path');
            area.setAttribute('d', scenes18.seriesPath(values, W, Hh, lo, hi, true));
            area.setAttribute('class', 'area');
            const line = document.createElementNS(NS, 'path');
            line.setAttribute('d', scenes18.seriesPath(values, W, Hh, lo, hi));
            line.setAttribute('class', 'line');
            const cursor = document.createElementNS(NS, 'line');
            cursor.setAttribute('y1', '0');
            cursor.setAttribute('y2', String(Hh));
            cursor.setAttribute('class', 'cursor');
            const dot = document.createElementNS(NS, 'circle');
            dot.setAttribute('r', '3.5');
            dot.setAttribute('class', 'dot');
            svg.append(zero, area, line, cursor, dot);
            const scrub = moments.make('div', 'usa-fc-scrub');
            scrub.tabIndex = 0;
            scrub.setAttribute('role', 'slider');
            scrub.setAttribute('aria-label', 'Hour');
            scrub.setAttribute('aria-valuemin', '0');
            scrub.setAttribute('aria-valuemax', String(n - 1));
            scrub.append(svg);
            const axis = moments.make('div', 'usa-fc-axis');
            axis.append(moments.make('span', '', scenes18.hourLabel(start, 0)), moments.make('span', '', scenes18.hourLabel(start, (n - 1) / 2)), moments.make('span', '', scenes18.hourLabel(start, n - 1)));
            const read = moments.make('div', 'usa-fc-read');
            const when = moments.make('b', 'usa-fc-when');
            const note = moments.make('span', 'usa-fc-note');
            read.append(when, note);
            card.append(frost, head, facts, chartK, scrub, axis, read);
            root.append(card);
            this.append(root);
            const show = (i, emit) => {
                idx = Math.round(scenes18.sclamp(i, 0, n - 1));
                const v = values[idx];
                const x = (idx / (n - 1)) * W;
                const y = Hh - ((scenes18.sclamp(v, lo, hi) - lo) / (hi - lo)) * Hh;
                cursor.setAttribute('x1', String(Math.round(x * 10) / 10));
                cursor.setAttribute('x2', String(Math.round(x * 10) / 10));
                dot.setAttribute('cx', String(Math.round(x * 10) / 10));
                dot.setAttribute('cy', String(Math.round(y * 10) / 10));
                const ice = scenes18.iceWord(v);
                when.textContent = scenes18.hourLabel(start, idx);
                note.textContent = ice === 'ice' ? `Ice on the road, ${v}°` : ice === 'risk' ? `Near freezing, ${v}°: take care` : `Clear road, ${v}°`;
                root.dataset.ice = ice;
                scrub.setAttribute('aria-valuenow', String(idx));
                scrub.setAttribute('aria-valuetext', `${scenes18.hourLabel(start, idx)}, road ${v} degrees, ${ice === 'ice' ? 'icy' : ice === 'risk' ? 'near freezing' : 'clear'}`);
                if (emit)
                    this.emit('scrub', { index: idx, hour: scenes18.hourLabel(start, idx), temp: v, ice });
            };
            const fromX = (clientX) => {
                const b = svg.getBoundingClientRect();
                const k = b.width ? (clientX - b.left) / b.width : 0;
                return Math.round(scenes18.sclamp(k, 0, 1) * (n - 1));
            };
            let drag = false;
            this.listen(scrub, 'pointerdown', (e) => {
                drag = true;
                try {
                    scrub.setPointerCapture(e.pointerId);
                }
                catch { /* old engines */ }
                show(fromX(e.clientX), true);
            });
            this.listen(scrub, 'pointermove', (e) => {
                if (drag) {
                    const i = fromX(e.clientX);
                    if (i !== idx)
                        show(i, true);
                }
            });
            for (const t of ['pointerup', 'pointercancel'])
                this.listen(scrub, t, () => (drag = false));
            this.listen(scrub, 'keydown', (e) => {
                const to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? idx + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? idx - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
                if (to === null)
                    return;
                e.preventDefault();
                show(to, true);
            });
            show(idx, false);
            // ---- the frost
            const ctx = scenes18.ctx2d(frost);
            let segs = [];
            let cw = 0, ch = 0, dpr = 0;
            let grown = 0;
            const warm = { x: 0, y: 0, k: 0 };
            const layout = () => {
                const b = card.getBoundingClientRect();
                if (b.width === cw && b.height === ch)
                    return;
                cw = b.width;
                ch = b.height;
                dpr = scenes18.fitCanvas(frost, cw, ch);
                segs = [];
                let seed = 7;
                const L = Math.max(cw, ch);
                for (let i = 0; i < 14; i++) {
                    const side = i % 4;
                    const u = ((i * 0.37) % 1) * (side % 2 ? ch : cw);
                    const [x, y, a] = side === 0 ? [u, 0, Math.PI / 2] : side === 1 ? [cw, u, Math.PI] : side === 2 ? [u, ch, -Math.PI / 2] : [0, u, 0];
                    segs.push(...scenes18.frostBranch(seed += 31, x, y, a + ((i % 3) - 1) * 0.4, L * (0.18 + ((i * 0.53) % 1) * 0.22), 2));
                }
            };
            const paint = () => {
                layout();
                if (!ctx || !dpr)
                    return;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, cw, ch);
                const upto = Math.floor(segs.length * grown);
                ctx.lineCap = 'round';
                ctx.strokeStyle = 'rgba(235,244,255,.55)';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                for (let i = 0; i < upto; i++) {
                    const s = segs[i];
                    ctx.moveTo(s[0], s[1]);
                    ctx.lineTo(s[2], s[3]);
                }
                ctx.stroke();
                if (warm.k > 0.01) {
                    ctx.globalCompositeOperation = 'destination-out';
                    const r = Math.min(cw, ch) * 0.28;
                    const g = ctx.createRadialGradient(warm.x, warm.y, 0, warm.x, warm.y, r);
                    g.addColorStop(0, `rgba(0,0,0,${warm.k})`);
                    g.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, cw, ch);
                    ctx.globalCompositeOperation = 'source-over';
                }
            };
            let stop = null;
            let hover = false;
            const run = () => {
                if (stop)
                    return;
                let last = -1;
                stop = base.onFrame((t) => {
                    const dt = last < 0 ? 16 : Math.min(64, t - last);
                    last = t;
                    grown = Math.min(1, grown + dt / 2600);
                    warm.k = hover ? Math.min(1, warm.k + dt / 500) : Math.max(0, warm.k - dt / 4000);
                    paint();
                    if (grown >= 1 && !hover && warm.k <= 0) {
                        stop?.();
                        stop = null;
                    }
                }, root);
            };
            if (this.reduced) {
                grown = 1;
                paint();
            }
            else {
                this.inView((v) => v && run());
            }
            this.listen(card, 'pointermove', (e) => {
                if (this.reduced || drag)
                    return;
                const b = card.getBoundingClientRect();
                warm.x = e.clientX - b.left;
                warm.y = e.clientY - b.top;
                hover = true;
                run();
            });
            this.listen(card, 'pointerleave', () => {
                hover = false;
                run();
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => paint());
                ro.observe(card);
                this.onCleanup(() => ro.disconnect());
            }
            paint();
            this.onCleanup(() => {
                stop?.();
                root.remove();
            });
        }
    }, { id: 'scenes-18', text: scenes18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineFrostCard = defineFrostCard;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/frost-card.cjs.map