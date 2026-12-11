import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { I as snapAngle, c as angleKind, D as protractorAngle } from '../chunks/bench-kit-31-D7_8eG3h.js';
import { c as css } from '../chunks/bench-kit-31-BHdXacFx.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs))
        el.setAttribute(k, String(v));
    return el;
};
function defineProtractor(tag = 'usa-protractor') {
    const ctor = defineElement(tag, (Base) => class Protractor extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['value', 'step', 'label', 'disabled', 'haptics'];
        }
        get value() {
            return this._api?.get() ?? this.num('value', 45);
        }
        set value(v) {
            this._api?.set(Number(v), true);
        }
        mount() {
            const disabled = this.flag('disabled');
            const step = Math.max(0.1, Math.min(45, this.num('step', 1)));
            let angle = snapAngle(this.num('value', 45), step);
            const root = make('div', 'usa-bench usa-protractor');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const R = 100;
            const pic = svg('svg', { viewBox: '-110 -112 220 122', class: 'usa-protractor-svg' });
            pic.setAttribute('aria-hidden', 'true');
            pic.append(svg('path', { d: `M${-R},0A${R},${R} 0 0 1 ${R},0Z`, class: 'usa-protractor-disc' }));
            const sweep = svg('path', { class: 'usa-protractor-sweep' });
            pic.append(sweep);
            for (let a = 0; a <= 180; a += 5) {
                const long = a % 10 === 0;
                const r1 = R - (a % 30 === 0 ? 14 : long ? 9 : 5);
                const c = Math.cos((a * Math.PI) / 180);
                const s = -Math.sin((a * Math.PI) / 180);
                pic.append(svg('line', { x1: (c * R).toFixed(2), y1: (s * R).toFixed(2), x2: (c * r1).toFixed(2), y2: (s * r1).toFixed(2), class: 'usa-protractor-tick' }));
                if (a % 30 === 0) {
                    const t = svg('text', { x: (c * (R - 24)).toFixed(2), y: (s * (R - 24) + 3).toFixed(2), class: 'usa-protractor-num' });
                    t.textContent = String(a);
                    pic.append(t);
                }
            }
            pic.append(svg('line', { x1: -R, y1: 0, x2: R, y2: 0, class: 'usa-protractor-base' }));
            const arc = svg('path', { class: 'usa-protractor-arc' });
            const arm = svg('line', { x1: 0, y1: 0, x2: R + 6, y2: 0, class: 'usa-protractor-arm' });
            pic.append(arc, arm, svg('circle', { cx: 0, cy: 0, r: 4, class: 'usa-protractor-pin' }));
            const handle = make('span', 'usa-protractor-handle');
            handle.setAttribute('role', 'slider');
            handle.setAttribute('aria-label', this.str('label', 'Angle'));
            handle.setAttribute('aria-valuemin', '0');
            handle.setAttribute('aria-valuemax', '180');
            handle.tabIndex = disabled ? -1 : 0;
            if (disabled)
                handle.setAttribute('aria-disabled', 'true');
            const face = make('div', 'usa-protractor-face');
            face.append(pic, handle);
            const read = make('div', 'usa-protractor-read');
            read.setAttribute('aria-hidden', 'true');
            const num = make('span', 'usa-protractor-deg usa-bench-mono');
            const kind = make('span', 'usa-protractor-kind');
            read.append(num, kind);
            root.append(face, read);
            this.append(root);
            const draw = () => {
                const rad = (angle * Math.PI) / 180;
                const x = Math.cos(rad);
                const y = -Math.sin(rad);
                arm.setAttribute('x2', (x * (R + 6)).toFixed(2));
                arm.setAttribute('y2', (y * (R + 6)).toFixed(2));
                const big = angle > 180 ? 1 : 0;
                sweep.setAttribute('d', angle > 0 ? `M0,0L${R},0A${R},${R} 0 ${big} 0 ${(x * R).toFixed(2)},${(y * R).toFixed(2)}Z` : '');
                const r = 26;
                arc.setAttribute('d', angle > 0 ? `M${r},0A${r},${r} 0 0 0 ${(x * r).toFixed(2)},${(y * r).toFixed(2)}` : '');
                handle.style.setProperty('--hx', `${(50 + (x * (R + 6) * 100) / 220).toFixed(2)}%`);
                handle.style.setProperty('--hy', `${(((y * (R + 6) + 112) / 122) * 100).toFixed(2)}%`);
                const k = angleKind(angle);
                root.dataset.kind = k;
                num.textContent = `${angle}°`;
                kind.textContent = k === 'zero' ? '' : k;
                handle.setAttribute('aria-valuenow', String(angle));
                handle.setAttribute('aria-valuetext', `${angle} degrees${k === 'zero' ? '' : `, ${k}`}`);
            };
            draw();
            const set = (v, final) => {
                const next = snapAngle(Number.isFinite(v) ? v : angle, step);
                if (next !== angle) {
                    if (Math.floor(next / 10) !== Math.floor(angle / 10))
                        tick(this, 3);
                    angle = next;
                    draw();
                    this.emit('input', { angle, kind: angleKind(angle) });
                }
                if (final)
                    this.emit('change', { angle, kind: angleKind(angle) });
            };
            this._api = { get: () => angle, set };
            // the centre of the base line in screen pixels
            const centre = () => {
                const r = pic.getBoundingClientRect();
                return { x: r.left + (r.width * 110) / 220, y: r.top + (r.height * 112) / 122 };
            };
            let dragging = false;
            const follow = (e, final) => {
                const c = centre();
                set(protractorAngle(e.clientX - c.x, e.clientY - c.y), final);
            };
            this.listen(face, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                dragging = true;
                face.setPointerCapture?.(e.pointerId);
                root.toggleAttribute('data-drag', true);
                handle.focus({ preventScroll: true });
                follow(e, false);
                e.preventDefault();
            });
            this.listen(face, 'pointermove', (e) => dragging && follow(e, false));
            const letGo = (e) => {
                if (!dragging)
                    return;
                dragging = false;
                root.removeAttribute('data-drag');
                follow(e, true);
            };
            this.listen(face, 'pointerup', letGo);
            this.listen(face, 'pointercancel', () => {
                dragging = false;
                root.removeAttribute('data-drag');
            });
            this.listen(handle, 'keydown', (e) => {
                if (disabled)
                    return;
                const by = e.shiftKey ? 10 : step;
                if (e.key === 'ArrowUp' || e.key === 'ArrowRight')
                    set(angle + by, true);
                else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft')
                    set(angle - by, true);
                else if (e.key === 'PageUp')
                    set(angle + 15, true);
                else if (e.key === 'PageDown')
                    set(angle - 15, true);
                else if (e.key === 'Home')
                    set(0, true);
                else if (e.key === 'End')
                    set(180, true);
                else
                    return;
                e.preventDefault();
            });
            this.onCleanup(() => {
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'bench-kit-31', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineProtractor };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/widgets/protractor.js.map