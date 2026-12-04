import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { h as hostSprings, t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { x as seeded } from '../chunks/toy-kit-24-BkEyDllu.js';
import { w as css, i as flakeStart, l as globeShake, j as flakeStep } from '../chunks/desk-kit-25-DSxl0c8P.js';

function defineSnowGlobe(tag = 'usa-snow-globe') {
    const ctor = defineElement(tag, (Base) => class SnowGlobe extends Base {
        constructor() {
            super(...arguments);
            this._source = null;
            this._api = null;
        }
        static get observedAttributes() {
            return ['flakes', 'seed', 'label', 'disabled', 'feel', 'haptics'];
        }
        get settled() {
            return this._api?.settled() ?? true;
        }
        shake(power) {
            this._api?.shake(power);
        }
        mount() {
            if (!this._source) {
                this._source = [...this.childNodes];
                this._source.forEach((n) => this.removeChild(n));
            }
            const count = Math.min(120, Math.max(6, Math.round(this.num('flakes', 40))));
            const seedAttr = this.getAttribute('seed');
            const rnd = seedAttr !== null && seedAttr.trim() !== '' ? seeded(this.num('seed', 1)) : Math.random;
            const disabled = this.flag('disabled');
            const root = make('div', 'usa-desk usa-globe');
            const dome = make('button', 'usa-globe-dome');
            dome.type = 'button';
            dome.setAttribute('aria-label', this.str('label', 'Shake the snow globe'));
            if (disabled)
                dome.disabled = true;
            const scene = make('span', 'usa-globe-scene');
            scene.setAttribute('aria-hidden', 'true');
            this._source.forEach((n) => scene.append(n.cloneNode(true)));
            const ground = make('span', 'usa-globe-ground');
            const snow = make('span', 'usa-globe-snow');
            snow.setAttribute('aria-hidden', 'true');
            const dots = Array.from({ length: count }, (_, i) => {
                const d = make('span', 'usa-globe-flake');
                d.style.setProperty('--s', `${(2.5 + ((i * 7) % 5) * 0.7).toFixed(1)}px`);
                snow.append(d);
                return d;
            });
            dome.append(ground, scene, snow);
            const base = make('span', 'usa-globe-base');
            base.setAttribute('aria-hidden', 'true');
            root.append(dome, base);
            this.append(root);
            let w = 0;
            let h = 0;
            const measure = () => {
                w = dome.clientWidth || w || 180;
                h = dome.clientHeight || h || 180;
            };
            measure();
            let flakes = dots.map((_, i) => flakeStart(i, count, w, h, rnd));
            const draw = () => flakes.forEach((f, i) => (dots[i].style.transform = `translate(${f.x}px, ${f.y}px)`));
            draw();
            // the dome follows a shaking hand a little and springs back
            const tilt = hostSprings(this, { x: 0, a: 0 }, (v) => {
                dome.style.setProperty('--gx', `${Math.round(v.x * 10) / 10}px`);
                dome.style.setProperty('--ga', `${Math.round(v.a * 10) / 10}deg`);
            });
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const run = () => {
                if (loop)
                    return;
                loop = onFrame((_t, dt) => {
                    flakes = flakes.map((f) => flakeStep(f, dt, w, h));
                    draw();
                    if (flakes.every((f) => f.rest)) {
                        stopLoop();
                        this.emit('settle', { flakes: count });
                    }
                }, this);
            };
            const shake = (power) => {
                if (disabled)
                    return;
                const p = Math.round(Math.min(1, Math.max(0.1, power)) * 100) / 100;
                tick(this, p > 0.6 ? [8, 30, 8] : 6);
                this.emit('shake', { power: p });
                if (this.reduced) {
                    this.emit('settle', { flakes: count });
                    return;
                }
                flakes = flakes.map((f) => globeShake(f, p, rnd));
                tilt.impulse({ x: 0, a: (rnd() < 0.5 ? -1 : 1) * 60 * p }, 'jelly');
                run();
            };
            this._api = {
                shake: (p) => shake(typeof p === 'number' && Number.isFinite(p) ? p : 1),
                settled: () => !loop,
            };
            // grab the globe and shake it: every swing of the hand throws the snow up again
            let hold = null;
            let shook = false;
            this.listen(dome, 'pointerdown', (e) => {
                if (disabled || e.button !== 0)
                    return;
                hold = { x: e.clientX, last: e.clientX, dir: 0, moved: 0 };
                shook = false;
                dome.setPointerCapture?.(e.pointerId);
            });
            this.listen(dome, 'pointermove', (e) => {
                if (!hold)
                    return;
                const dx = e.clientX - hold.last;
                hold.last = e.clientX;
                hold.moved += Math.abs(dx);
                const off = Math.max(-14, Math.min(14, (e.clientX - hold.x) * 0.25));
                if (!this.reduced)
                    tilt.set({ x: off, a: off * 0.6 }, { spring: 'drag' });
                const dir = Math.sign(dx);
                if (dir && dir !== hold.dir && hold.moved > 24) {
                    hold.dir = dir;
                    hold.moved = 0;
                    shook = true;
                    shake(0.6);
                }
            });
            const letGo = () => {
                if (!hold)
                    return;
                hold = null;
                if (!this.reduced)
                    tilt.set({ x: 0, a: 0 }, { spring: 'jelly' });
            };
            this.listen(dome, 'pointerup', letGo);
            this.listen(dome, 'pointercancel', letGo);
            this.listen(dome, 'click', () => {
                if (shook) {
                    shook = false;
                    return;
                }
                shake(1);
            });
            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => {
                    const ow = w;
                    measure();
                    if (ow !== w) {
                        flakes = dots.map((_, i) => flakeStart(i, count, w, h, rnd));
                        draw();
                    }
                });
                ro.observe(dome);
                this.onCleanup(() => ro.disconnect());
            }
            this.onCleanup(() => {
                stopLoop();
                tilt.stop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'desk-kit-25', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineSnowGlobe };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/snow-globe.js.map