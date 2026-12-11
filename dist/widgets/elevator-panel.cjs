'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineAudio32 = require('../chunks/machine-audio-32-B7YjNI9N.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

function defineElevatorPanel(tag = 'usa-elevator-panel') {
    const ctor = base.defineElement(tag, (Base) => class ElevatorPanel extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['floors', 'floor', 'travel-ms', 'door-ms', 'label', 'sound', 'disabled', 'haptics'];
        }
        get index() {
            return this._api?.at() ?? 0;
        }
        get floor() {
            return this._api?.floors[this.index] ?? '';
        }
        get direction() {
            const d = this._api?.dir() ?? 0;
            return d > 0 ? 'up' : d < 0 ? 'down' : '';
        }
        get doorOpen() {
            return this._api?.door() ?? false;
        }
        get calls() {
            const api = this._api;
            return api ? api.calls().map((i) => api.floors[i]) : [];
        }
        call(floor) {
            const api = this._api;
            if (!api)
                return;
            const i = typeof floor === 'number' ? floor : api.floors.indexOf(String(floor));
            if (i >= 0 && i < api.floors.length)
                api.call(i);
        }
        openDoor() {
            this._api?.open();
        }
        closeDoor() {
            this._api?.close();
        }
        mount() {
            const disabled = this.flag('disabled');
            const sound = this.flag('sound');
            const floors = machineKit32$1.parseFloors(this.getAttribute('floors') ?? 'B1 1 2 3 4 5');
            const travel = Math.max(50, this.num('travel-ms', 900));
            const doorMs = Math.max(200, this.num('door-ms', 1600));
            const startAt = floors.indexOf(this.str('floor', floors.includes('1') ? '1' : floors[0]));
            let at = Math.max(0, startAt);
            let dir = 0;
            let moving = false;
            let door = false;
            const requests = new Set();
            let timer = 0;
            const root = moments.make('div', 'usa-machine usa-lift');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Elevator'));
            root.style.setProperty('--floors', String(floors.length));
            root.style.setProperty('--travel', `${travel}ms`);
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const shaft = moments.make('div', 'usa-lift-shaft');
            shaft.setAttribute('aria-hidden', 'true');
            floors.forEach((f, i) => {
                const tag = moments.make('span', 'usa-lift-level', f);
                tag.style.setProperty('--i', String(i));
                shaft.append(tag);
            });
            const car = moments.make('div', 'usa-lift-car');
            car.append(moments.make('span', 'usa-lift-leaf'), moments.make('span', 'usa-lift-leaf'));
            shaft.append(car);
            const panel = moments.make('div', 'usa-lift-panel');
            const display = moments.make('div', 'usa-lift-display usa-machine-mono');
            display.setAttribute('aria-hidden', 'true');
            const status = moments.make('output', 'usa-machine-sr');
            status.setAttribute('aria-live', 'polite');
            const arrow = moments.make('span', 'usa-lift-arrow');
            arrow.setAttribute('aria-hidden', 'true');
            const num = moments.make('span', 'usa-lift-num');
            display.append(arrow, num);
            const grid = moments.make('div', 'usa-lift-buttons');
            const btns = floors.map((f, i) => {
                const b = moments.make('button', 'usa-lift-btn', f);
                b.type = 'button';
                b.dataset.i = String(i);
                b.setAttribute('aria-label', `Floor ${f}`);
                b.setAttribute('aria-pressed', 'false');
                if (disabled)
                    b.disabled = true;
                return b;
            });
            // highest floors at the top, two to a row, as on most panels
            btns.slice().reverse().forEach((b) => grid.append(b));
            const doors = moments.make('div', 'usa-lift-doors');
            const openBtn = moments.make('button', 'usa-lift-btn usa-lift-door', '◀|▶');
            const closeBtn = moments.make('button', 'usa-lift-btn usa-lift-door', '▶|◀');
            openBtn.setAttribute('aria-label', 'Open doors');
            closeBtn.setAttribute('aria-label', 'Close doors');
            [openBtn, closeBtn].forEach((b) => {
                b.type = 'button';
                if (disabled)
                    b.disabled = true;
            });
            doors.append(openBtn, closeBtn);
            panel.append(display, grid, doors, status);
            root.append(shaft, panel);
            this.append(root);
            const draw = (say = '') => {
                car.style.setProperty('--at', String(at));
                car.toggleAttribute('data-open', door);
                root.toggleAttribute('data-moving', moving);
                arrow.textContent = moving ? (dir > 0 ? '▲' : '▼') : '';
                num.textContent = floors[at];
                btns.forEach((b, i) => {
                    const lit = requests.has(i);
                    b.setAttribute('aria-pressed', String(lit));
                    b.toggleAttribute('data-lit', lit);
                });
                if (say)
                    status.textContent = say;
            };
            draw(`Floor ${floors[at]}`);
            const later = (fn, ms) => {
                clearTimeout(timer);
                timer = window.setTimeout(fn, ms);
            };
            const step = () => {
                const ns = machineKit32$1.nextStop(at, dir, requests);
                if (!ns) {
                    dir = 0;
                    moving = false;
                    draw(`Floor ${floors[at]}`);
                    return;
                }
                if (ns.floor === at)
                    return arrive();
                dir = ns.floor > at ? 1 : -1;
                moving = true;
                draw(`${floors[at]}, going ${dir > 0 ? 'up' : 'down'}`);
                later(() => {
                    at += dir;
                    draw(`${floors[at]}, going ${dir > 0 ? 'up' : 'down'}`);
                    if (requests.has(at))
                        arrive();
                    else
                        step();
                }, travel);
            };
            const openNow = () => {
                door = true;
                draw(`${floors[at]}, doors open`);
                this.emit('door', { open: true, floor: floors[at] });
                later(shut, doorMs);
            };
            const shut = () => {
                if (!door)
                    return;
                door = false;
                draw(`${floors[at]}, doors closing`);
                this.emit('door', { open: false, floor: floors[at] });
                later(step, Math.min(600, doorMs / 3));
            };
            const arrive = () => {
                requests.delete(at);
                moving = false;
                microKit16.tick(this, [10, 50, 10]);
                if (sound)
                    machineAudio32.machineTone(1046.5, 0.6, 'sine', 0.1);
                this.emit('arrive', { floor: floors[at], index: at });
                openNow();
            };
            const call = (i) => {
                if (disabled)
                    return;
                if (i === at && !moving) {
                    // the car is here: open (or keep open) instead of lighting the button
                    openNow();
                    return;
                }
                if (requests.has(i))
                    return;
                requests.add(i);
                microKit16.tick(this, 6);
                draw();
                this.emit('call', { floor: floors[i], index: i });
                if (!moving && !door)
                    step();
            };
            const open = () => {
                if (disabled || moving)
                    return;
                openNow();
            };
            const close = () => {
                if (disabled || !door)
                    return;
                shut();
            };
            this._api = { at: () => at, dir: () => (moving ? dir : 0), door: () => door, calls: () => [...requests].sort((a, b) => a - b), floors, call, open, close };
            this.listen(grid, 'click', (e) => {
                const b = e.target.closest('button');
                if (b?.dataset.i)
                    call(Number(b.dataset.i));
            });
            this.listen(openBtn, 'click', open);
            this.listen(closeBtn, 'click', close);
            this.onCleanup(() => {
                clearTimeout(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineElevatorPanel = defineElevatorPanel;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/elevator-panel.cjs.map