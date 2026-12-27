'use strict';

var base = require('./base-Gf7P220y.cjs');
var moName = require('./mo-name-CzrokCbG.cjs');
var moments = require('./moments-pX3vrL6a.cjs');
var microKit16 = require('./micro-kit-16-mpI5HSiw.cjs');
var machineAudio32 = require('./machine-audio-32-B7YjNI9N.cjs');

var css = ".usa-cbc{--cc-on:#36d48a;display:inline-flex;flex-direction:column;align-items:center;gap:10px;font:500 14px/1.2 system-ui,sans-serif}.usa-cbc-stage{position:relative;width:min(100%,320px);aspect-ratio:300 / 140}.usa-cbc-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.usa-cbc-cord{fill:none;stroke:var(--cc-cord,#2b2b30);stroke-width:7;stroke-linecap:round}.usa-cbc-glow{fill:none;stroke:var(--cc-on);stroke-width:2;stroke-linecap:round;stroke-dasharray:6 14;opacity:0;transition:opacity .3s;animation:usa-cbc-flow 1.2s linear infinite}.usa-cbc[data-on] .usa-cbc-glow{opacity:.9}.usa-cbc-base{position:absolute;left:0;top:50%;width:9%;height:30%;translate:0 -50%;border-radius:6px;background:linear-gradient(180deg,#3a3a40,#222226)}.usa-cbc-socket{position:absolute;left:87.3%;top:42.8%;width:13%;height:32%;translate:0 -50%;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:10px;background:linear-gradient(180deg,#f6f6f8,#dcdce2);box-shadow:inset 0 0 0 2px rgba(0,0,0,.06),0 6px 14px -8px rgba(0,0,0,.4);transition:box-shadow .3s}.usa-cbc-socket i{width:4px;height:12px;border-radius:2px;background:#222}.usa-cbc[data-near] .usa-cbc-socket,.usa-cbc[data-on] .usa-cbc-socket{box-shadow:inset 0 0 0 2px var(--cc-on),0 0 22px -2px var(--cc-on)}.usa-cbc-plug{all:unset;position:absolute;width:34px;height:26px;translate:-100% -50%;cursor:grab;touch-action:none;border-radius:8px 4px 4px 8px;background:linear-gradient(180deg,#43434a,#26262b);box-shadow:0 6px 12px -6px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent}.usa-cbc-plug:active{cursor:grabbing}.usa-cbc-plug:focus-visible{outline:2px solid var(--cc-on);outline-offset:3px}.usa-cbc-pins{position:absolute;right:-9px;top:50%;width:9px;height:14px;translate:0 -50%;background:linear-gradient(#c9c9d0,#c9c9d0) top / 100% 4px no-repeat,linear-gradient(#c9c9d0,#c9c9d0) bottom / 100% 4px no-repeat}.usa-cbc-status{opacity:.7;transition:color .3s,opacity .3s}.usa-cbc[data-on] .usa-cbc-status{color:var(--cc-on);opacity:1}@keyframes usa-cbc-flow{to{stroke-dashoffset:-20}}@media (prefers-reduced-motion:reduce){.usa-cbc-glow{animation:none}}";

const NS = 'http://www.w3.org/2000/svg';
const HOME = { x: 92, y: 96 };
const SOCKET = { x: 262, y: 60 };
const ANCHOR = { x: 22, y: 60 };
function cablePath(a, p, slack = 1) {
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    const sag = Math.max(6, (300 - d) * 0.22 * slack);
    const mx = (a.x + p.x) / 2;
    const my = Math.max(a.y, p.y) + sag;
    return `M${a.x} ${a.y} C${a.x + (mx - a.x) * 0.6} ${my} ${p.x - (p.x - mx) * 0.6 - 18} ${my} ${p.x - 14} ${p.y}`;
}
function defineCableConnect(tag = 'usa-cable-connect') {
    const ctor = base.defineElement(tag, (Base) => class CableConnect extends Base {
        constructor() {
            super(...arguments);
            this._go = null;
        }
        static get observedAttributes() {
            return ['connected', 'label', 'idle-label', 'sound', 'haptics'];
        }
        get connected() {
            return this.flag('connected');
        }
        set connected(v) {
            this.toggleAttribute('connected', !!v);
        }
        changed(name) {
            if (name === 'connected' && this._go)
                return this._go(this.connected, false);
            super.changed(name);
        }
        mount() {
            const root = moments.make('div', 'usa-cbc');
            const svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('viewBox', '0 0 300 140');
            svg.setAttribute('class', 'usa-cbc-svg');
            svg.setAttribute('aria-hidden', 'true');
            const cord = document.createElementNS(NS, 'path');
            cord.setAttribute('class', 'usa-cbc-cord');
            const glow = document.createElementNS(NS, 'path');
            glow.setAttribute('class', 'usa-cbc-glow');
            svg.append(glow, cord);
            const base$1 = moments.make('span', 'usa-cbc-base');
            const socket = moments.make('span', 'usa-cbc-socket');
            socket.append(moments.make('i', ''), moments.make('i', ''));
            const plug = moments.make('button', 'usa-cbc-plug');
            plug.type = 'button';
            plug.append(moments.make('span', 'usa-cbc-pins'));
            const status = moments.make('span', 'usa-cbc-status');
            status.setAttribute('aria-live', 'polite');
            const stage = moments.make('div', 'usa-cbc-stage');
            stage.append(svg, base$1, socket, plug);
            root.append(stage, status);
            this.append(root);
            const on = this.str('label', 'Connected');
            const off = this.str('idle-label', 'Drag to connect');
            let pos = this.connected ? { ...SOCKET } : { ...HOME };
            let vel = { x: 0, y: 0 };
            let target = { ...pos };
            let state = this.connected;
            let stop = null;
            let dragging = false;
            const draw = () => {
                const d = cablePath(ANCHOR, pos, state ? 0.55 : 1);
                cord.setAttribute('d', d);
                glow.setAttribute('d', d);
                plug.style.left = `${(pos.x / 300) * 100}%`;
                plug.style.top = `${(pos.y / 140) * 100}%`;
            };
            const paint = () => {
                root.toggleAttribute('data-on', state);
                status.textContent = state ? on : off;
                plug.setAttribute('aria-label', state ? `Plug: ${on}. Pull out` : 'Plug: press to connect');
                plug.setAttribute('aria-pressed', String(state));
            };
            const settle = () => {
                stop?.();
                stop = null;
                if (this.reduced) {
                    pos = { ...target };
                    return draw();
                }
                stop = base.onFrame((_t, dt) => {
                    const s = Math.min(0.05, (dt || 16) / 1000);
                    vel.x += ((target.x - pos.x) * 180 - vel.x * 14) * s;
                    vel.y += ((target.y - pos.y) * 180 - vel.y * 14) * s;
                    pos = { x: pos.x + vel.x * s, y: pos.y + vel.y * s };
                    draw();
                    if (Math.hypot(target.x - pos.x, target.y - pos.y) < 0.2 && Math.hypot(vel.x, vel.y) < 2) {
                        pos = { ...target };
                        vel = { x: 0, y: 0 };
                        draw();
                        stop?.();
                        stop = null;
                    }
                }, root);
            };
            const go = (v, user) => {
                const was = state;
                state = v;
                target = v ? { ...SOCKET } : { ...HOME };
                paint();
                settle();
                if (was === v)
                    return;
                if (user) {
                    if (v !== this.connected)
                        this.connected = v;
                    microKit16.tick(this, v ? [8, 30, 14] : 10);
                    if (this.flag('sound'))
                        machineAudio32.machineTone(v ? 1320 : 520, 0.12, 'square', 0.05);
                    this.emit('change', { connected: v });
                }
            };
            this._go = go;
            const toLocal = (e) => {
                const r = stage.getBoundingClientRect();
                return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * 300, y: ((e.clientY - r.top) / Math.max(1, r.height)) * 140 };
            };
            let moved = false;
            this.listen(plug, 'pointerdown', (e) => {
                dragging = true;
                moved = false;
                plug.setPointerCapture?.(e.pointerId);
                stop?.();
                stop = null;
                if (state) {
                    state = false;
                    paint();
                }
            });
            this.listen(plug, 'pointermove', (e) => {
                if (!dragging)
                    return;
                const p = toLocal(e);
                moved = moved || Math.hypot(p.x - pos.x, p.y - pos.y) > 3;
                pos = { x: Math.max(30, Math.min(286, p.x)), y: Math.max(14, Math.min(130, p.y)) };
                root.toggleAttribute('data-near', Math.hypot(pos.x - SOCKET.x, pos.y - SOCKET.y) < 40);
                draw();
            });
            const drop = () => {
                if (!dragging)
                    return;
                dragging = false;
                root.removeAttribute('data-near');
                if (!moved) {
                    state = this.connected;
                    return paint();
                }
                const near = Math.hypot(pos.x - SOCKET.x, pos.y - SOCKET.y) < 40;
                state = this.connected;
                go(near, true);
            };
            this.listen(plug, 'pointerup', drop);
            this.listen(plug, 'pointercancel', drop);
            this.listen(plug, 'click', (e) => {
                if (moved) {
                    moved = false;
                    return void e.preventDefault();
                }
                go(!this.connected, true);
            });
            paint();
            draw();
            this.onCleanup(() => {
                stop?.();
                this._go = null;
                root.remove();
            });
        }
    }, { id: 'cable-connect-18', text: css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.cablePath = cablePath;
exports.defineCableConnect = defineCableConnect;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/chunks/cable-connect-ycXmP151.cjs.map