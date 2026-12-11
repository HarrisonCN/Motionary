'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var machineKit32$1 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var machineKit32 = require('../chunks/machine-kit-32-ClZ7sCQc.cjs');

const ORDER = ['green', 'yellow', 'red'];
function defineTrafficLight(tag = 'usa-traffic-light') {
    const ctor = base.defineElement(tag, (Base) => class TrafficLight extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['times', 'wait', 'auto', 'label', 'push-label', 'disabled', 'haptics'];
        }
        get phase() {
            return this._api?.phase() ?? 'green';
        }
        get walk() {
            return this.phase === 'red';
        }
        get waiting() {
            return this._api?.waiting() ?? false;
        }
        request() {
            this._api?.request();
        }
        mount() {
            const disabled = this.flag('disabled');
            const auto = this.flag('auto');
            const times = machineKit32$1.parseTimes(this.getAttribute('times'));
            const waitMs = Math.max(0, this.num('wait', 1.5)) * 1000;
            let phase = 'green';
            let since = performance.now();
            let waiting = false;
            let timer = 0;
            let count = 0;
            let lastLeft = -1;
            const root = moments.make('div', 'usa-machine usa-traffic');
            root.setAttribute('role', 'group');
            root.setAttribute('aria-label', this.str('label', 'Crossing'));
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const head = moments.make('div', 'usa-traffic-head');
            head.setAttribute('aria-hidden', 'true');
            const lamps = ORDER.slice().reverse().map((p) => {
                const l = moments.make('span', 'usa-traffic-lamp');
                l.dataset.color = p;
                head.append(l);
                return l;
            });
            const ped = moments.make('div', 'usa-traffic-ped');
            const figure = moments.make('span', 'usa-traffic-figure');
            figure.setAttribute('aria-hidden', 'true');
            const counter = moments.make('span', 'usa-traffic-count usa-machine-mono');
            counter.setAttribute('aria-hidden', 'true');
            ped.append(figure, counter);
            const box = moments.make('div', 'usa-traffic-box');
            const waitLamp = moments.make('span', 'usa-traffic-wait', 'WAIT');
            waitLamp.setAttribute('aria-hidden', 'true');
            const push = moments.make('button', 'usa-traffic-push');
            push.type = 'button';
            push.setAttribute('aria-label', this.str('push-label', 'Push to cross'));
            push.setAttribute('aria-pressed', 'false');
            if (disabled)
                push.disabled = true;
            box.append(waitLamp, push);
            const status = moments.make('output', 'usa-machine-sr');
            status.setAttribute('aria-live', 'polite');
            root.append(head, ped, box, status);
            this.append(root);
            const now = () => performance.now();
            const left = () => Math.max(0, Math.ceil((times[ORDER.indexOf(phase)] * 1000 - (now() - since)) / 1000));
            const draw = () => {
                lamps.forEach((l) => l.toggleAttribute('data-on', l.dataset.color === phase));
                root.dataset.phase = phase;
                figure.dataset.walk = String(phase === 'red');
                counter.textContent = phase === 'red' ? String(left()) : '';
                waitLamp.toggleAttribute('data-on', waiting);
                push.setAttribute('aria-pressed', String(waiting));
            };
            const say = () => {
                status.textContent = phase === 'red' ? `Cars stop. Walk, ${times[2]} seconds` : phase === 'yellow' ? 'Cars: yellow. Wait' : waiting ? 'Cars: green. Wait' : 'Cars: green. Do not walk';
            };
            const later = (fn, ms) => {
                clearTimeout(timer);
                timer = window.setTimeout(fn, ms);
            };
            const set = (p) => {
                phase = p;
                since = now();
                if (p === 'red')
                    waiting = false;
                clearInterval(count);
                lastLeft = -1;
                if (p === 'red')
                    count = window.setInterval(() => {
                        const l = left();
                        if (l !== lastLeft) {
                            lastLeft = l;
                            draw();
                            if (l > 0)
                                this.emit('count', { left: l });
                        }
                    }, 200);
                draw();
                say();
                microKit16.tick(this, p === 'red' ? [10, 40, 10] : 6);
                this.emit('change', { phase: p, walk: p === 'red' });
                if (p === 'yellow')
                    later(() => set('red'), times[1] * 1000);
                else if (p === 'red')
                    later(() => set('green'), times[2] * 1000);
                else if (auto || waiting)
                    later(() => set('yellow'), auto && !waiting ? times[0] * 1000 : waitMs);
            };
            const request = () => {
                if (disabled || waiting || phase === 'red')
                    return;
                waiting = true;
                draw();
                say();
                microKit16.tick(this, 8);
                this.emit('request');
                if (phase === 'green') {
                    // a push never stretches the green: go after the wait, or when green would have ended anyway
                    const greenLeft = auto ? times[0] * 1000 - (now() - since) : Infinity;
                    later(() => set('yellow'), Math.min(waitMs, Math.max(0, greenLeft)));
                }
            };
            draw();
            say();
            if (auto)
                later(() => set('yellow'), times[0] * 1000);
            this._api = { phase: () => phase, waiting: () => waiting, request };
            this.listen(push, 'click', request);
            this.onCleanup(() => {
                clearTimeout(timer);
                clearInterval(count);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'machine-kit-32', text: machineKit32.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTrafficLight = defineTrafficLight;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.33.0/dist/widgets/traffic-light.cjs.map