'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var postKit18$1 = require('../chunks/post-kit-18-BPo9RfZU.cjs');
var postKit18 = require('../chunks/post-kit-18-Ck0PEk4D.cjs');
var fieldKit18 = require('../chunks/field-kit-18-B5QGOqgW.cjs');

function definePneumaticTube(tag = 'usa-pneumatic-tube') {
    const ctor = base.defineElement(tag, (Base) => class PneumaticTube extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['stations', 'at', 'label', 'disabled', 'haptics'];
        }
        get at() {
            return this._api?.at() ?? 0;
        }
        get busy() {
            return this._api?.busy() ?? false;
        }
        send(to) {
            return this._api?.send(to) ?? false;
        }
        mount() {
            const disabled = this.flag('disabled');
            const label = this.str('label', 'Tube');
            const names = postKit18$1.parseStations(this.str('stations', ''));
            const last = names.length - 1;
            let at = Math.max(0, Math.min(last, Math.round(this.num('at', 0))));
            let pick = at === last ? 0 : last;
            let busy = false;
            let timer = 0;
            const root = fieldKit18.el('div', 'usa-post usa-pneumatic-tube');
            if (disabled)
                root.toggleAttribute('data-disabled', true);
            const line = fieldKit18.el('div', 'usa-pneumatic-tube-line');
            const capsule = fieldKit18.el('span', 'usa-pneumatic-tube-capsule');
            line.append(capsule);
            line.setAttribute('aria-hidden', 'true');
            const stops = fieldKit18.el('div', 'usa-pneumatic-tube-stops');
            stops.setAttribute('role', 'radiogroup');
            stops.setAttribute('aria-label', `${label}: send to`);
            const parts = names.map((n, i) => {
                const b = fieldKit18.el('button', 'usa-pneumatic-tube-stop');
                b.type = 'button';
                b.setAttribute('role', 'radio');
                b.disabled = disabled;
                const lamp = fieldKit18.el('span', 'usa-pneumatic-tube-lamp');
                lamp.setAttribute('aria-hidden', 'true');
                b.append(lamp, fieldKit18.el('span', '', n));
                stops.append(b);
                return { b, lamp };
            });
            const sendBtn = fieldKit18.el('button', 'usa-post-btn usa-pneumatic-tube-send', 'Send');
            sendBtn.type = 'button';
            sendBtn.disabled = disabled;
            const row = fieldKit18.el('div', 'usa-post-row');
            row.append(sendBtn);
            const read = fieldKit18.el('span', 'usa-post-read');
            const status = fieldKit18.liveNote();
            root.append(line, stops, row, read, status);
            this.append(root);
            const pos = (i) => (last ? i / last : 0);
            const run = fieldKit18.fieldFollow(this, (x) => capsule.style.setProperty('--x', String(Math.round(x * 1000) / 1000)), pos(at));
            const glows = parts.map((p, i) => fieldKit18.fieldGlow(this, p.lamp, () => !disabled && !busy && i === at));
            const draw = () => {
                parts.forEach((p, i) => {
                    p.b.setAttribute('aria-checked', String(i === pick));
                    p.b.tabIndex = i === pick && !disabled ? 0 : -1;
                    p.b.toggleAttribute('data-here', !busy && i === at);
                    p.b.setAttribute('aria-label', `${names[i]}${!busy && i === at ? ', capsule here' : ''}`);
                });
                sendBtn.disabled = disabled || busy || pick === at;
                sendBtn.textContent = busy ? 'Sending…' : `Send to ${names[pick]}`;
                read.textContent = busy ? 'In the tube' : `Capsule at ${names[at]}`;
                for (const g of glows)
                    g();
            };
            const send = (to) => {
                const t = Math.round(to);
                if (disabled || busy || t === at || t < 0 || t > last)
                    return false;
                const from = at;
                busy = true;
                run.to(pos(t));
                draw();
                microKit16.tick(this, 8);
                status.textContent = `Sent to ${names[t]}`;
                this.emit('send', { from: names[from], to: names[t] });
                const arrive = () => {
                    timer = 0;
                    busy = false;
                    at = t;
                    if (pick === at)
                        pick = at === last ? 0 : at + 1;
                    draw();
                    microKit16.tick(this, [6, 30, 6]);
                    status.textContent = `Arrived at ${names[at]}`;
                    this.emit('arrive', { at, station: names[at] });
                };
                if (this.reduced)
                    arrive();
                else
                    timer = window.setTimeout(arrive, postKit18$1.tubeMs(from, t));
                return true;
            };
            this._api = { at: () => at, busy: () => busy, send };
            draw();
            fieldKit18.fieldPress(this, '.usa-post-btn');
            fieldKit18.fieldPress(this, '.usa-pneumatic-tube-stop');
            parts.forEach((p, i) => this.listen(p.b, 'click', () => {
                if (disabled || i === pick)
                    return;
                pick = i;
                draw();
            }));
            this.listen(stops, 'keydown', (e) => {
                if (disabled)
                    return;
                const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                if (!d)
                    return;
                e.preventDefault();
                pick = (pick + d + names.length) % names.length;
                draw();
                parts[pick].b.focus();
            });
            this.listen(sendBtn, 'click', () => send(pick));
            this.onCleanup(() => {
                clearTimeout(timer);
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'post-kit-18', text: postKit18.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.definePneumaticTube = definePneumaticTube;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.10.0/dist/widgets/pneumatic-tube.cjs.map