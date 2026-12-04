'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var spring = require('../chunks/spring-DBfvaO3n.cjs');
var spatialKit27$1 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-vVjmeWcS.cjs');

function defineIridescentSurface(tag = 'usa-iridescent-surface') {
    const ctor = base.defineElement(tag, (Base) => class IridescentSurface extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['thickness', 'strength', 'tilt', 'still', 'label'];
        }
        get tiltX() {
            return this._api?.at().x ?? 0;
        }
        get tiltY() {
            return this._api?.at().y ?? 0;
        }
        tiltTo(x, y) {
            this._api?.to(Number(x), Number(y));
        }
        mount() {
            const nm = Math.min(1200, Math.max(200, this.num('thickness', 420)));
            const strength = Math.min(1, Math.max(0, this.num('strength', 0.7)));
            const maxTilt = Math.min(20, Math.max(0, this.num('tilt', 8)));
            const still = this.flag('still');
            const root = moments.make('div', 'usa-sp usa-iris');
            root.tabIndex = 0;
            root.setAttribute('role', 'group');
            root.setAttribute('aria-roledescription', 'tiltable surface');
            const name = this.str('label');
            if (name)
                root.setAttribute('aria-label', name);
            const film = moments.make('span', 'usa-iris-film');
            const glint = moments.make('span', 'usa-iris-glint');
            const rim = moments.make('span', 'usa-iris-rim');
            for (const n of [film, glint, rim])
                n.setAttribute('aria-hidden', 'true');
            const content = moments.make('div', 'usa-iris-content');
            content.append(...this.childNodes);
            root.append(film, rim, glint, content);
            this.append(root);
            const base$1 = getComputedStyle(this).getPropertyValue('--usa-iris-base').trim();
            const baseHex = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(base$1) ? base$1 : '#f2f2f6';
            let x = 0;
            let y = 0;
            let drift = 0;
            const paint = () => {
                const dx = x + (still || this.reduced ? 0 : Math.sin(drift) * 0.18);
                const dy = y + (still || this.reduced ? 0 : Math.cos(drift * 0.7) * 0.14);
                const stops = spatialKit27$1.filmStops(nm, dx, dy, strength, baseHex, 7);
                const angle = 115 + dx * 40 - dy * 25;
                film.style.backgroundImage = `linear-gradient(${angle.toFixed(1)}deg, ${stops.join(', ')})`;
                // the glint sits where the light would reflect; the rim brightens as the sheet turns away
                const cos = Math.cos((Math.hypot(dx, dy) * maxTilt * Math.PI) / 180);
                root.style.setProperty('--gx', `${(50 + dx * 38).toFixed(1)}%`);
                root.style.setProperty('--gy', `${(40 + dy * 38).toFixed(1)}%`);
                root.style.setProperty('--rim', String(Math.min(1, spatialKit27$1.fresnel(cos, 0.04) * 6 + 0.25 * Math.hypot(dx, dy)).toFixed(3)));
                root.style.setProperty('--rx', `${(-y * maxTilt).toFixed(2)}deg`);
                root.style.setProperty('--ry', `${(x * maxTilt).toFixed(2)}deg`);
            };
            let lastEmit = '0,0';
            const rest = () => {
                const key = `${x.toFixed(2)},${y.toFixed(2)}`;
                if (key === lastEmit)
                    return;
                lastEmit = key;
                this.emit('tilt', { x: +x.toFixed(2), y: +y.toFixed(2) });
            };
            const spring$1 = { stiffness: 170, damping: 18 };
            const sx = spring.createSpring({ value: 0, spring: spring$1, onUpdate: (v) => ((x = v), paint()), onRest: rest });
            const sy = spring.createSpring({ value: 0, spring: spring$1, onUpdate: (v) => ((y = v), paint()), onRest: rest });
            const clampT = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
            const to = (nx, ny) => {
                if (this.reduced) {
                    sx.jump(clampT(nx));
                    sy.jump(clampT(ny));
                    x = clampT(nx);
                    y = clampT(ny);
                    paint();
                    rest();
                    return;
                }
                sx.set(clampT(nx));
                sy.set(clampT(ny));
            };
            this._api = { at: () => ({ x: +x.toFixed(3), y: +y.toFixed(3) }), to };
            // pointer: a mouse tilts on hover, a finger or pen while pressed
            let pressed = -1;
            const aim = (e) => {
                const r = root.getBoundingClientRect();
                if (!r.width || !r.height)
                    return;
                to(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
            };
            this.listen(root, 'pointermove', (e) => {
                if (e.pointerType === 'mouse' || e.pointerId === pressed)
                    aim(e);
            });
            this.listen(root, 'pointerdown', (e) => {
                if (e.pointerType === 'mouse')
                    return;
                pressed = e.pointerId;
                aim(e);
            });
            const leave = (e) => {
                if (e.pointerType === 'mouse' || e.pointerId === pressed) {
                    pressed = -1;
                    to(0, 0);
                }
            };
            this.listen(root, 'pointerleave', leave);
            this.listen(root, 'pointerup', (e) => e.pointerId === pressed && leave(e));
            this.listen(root, 'pointercancel', leave);
            this.listen(root, 'keydown', (e) => {
                if (e.target !== root)
                    return;
                const d = e.shiftKey ? 0.5 : 0.25;
                const step = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                if (e.key === 'Home' || e.key === 'Escape') {
                    e.preventDefault();
                    to(0, 0);
                    return;
                }
                const s = step[e.key];
                if (!s)
                    return;
                e.preventDefault();
                to(sx.target + s[0], sy.target + s[1]);
            });
            this.listen(window, 'blur', () => {
                pressed = -1;
                to(0, 0);
            });
            // idle drift, only while on screen and in a visible tab
            if (!still && !this.reduced) {
                let stop = null;
                const schedule = () => {
                    if (!stop)
                        stop = base.onFrame((_t, dt) => {
                            drift += Math.min(0.1, dt / 1000) * 0.35;
                            if (!sx.animating && !sy.animating)
                                paint();
                        }, root);
                };
                this.inView((on) => {
                    if (on)
                        schedule();
                    else {
                        stop?.();
                        stop = null;
                    }
                });
                this.onCleanup(() => stop?.());
            }
            paint();
            this.onCleanup(() => {
                sx.stop();
                sy.stop();
                this.append(...content.childNodes);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'spatial-kit-27', text: spatialKit27.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineIridescentSurface = defineIridescentSurface;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/iridescent-surface.cjs.map