'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var toyKit24$1 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyFace = require('../chunks/toy-face-BvBlrUVE.cjs');
var toyKit24 = require('../chunks/toy-kit-24-qWwuUzPg.cjs');

const LINES = 'Hi there!|Thanks for dropping by.|Make yourself at home.|I was just about to have a snack.';
function defineTalkBuddy(tag = 'usa-talk-buddy') {
    const ctor = base.defineElement(tag, (Base) => class TalkBuddy extends Base {
        constructor() {
            super(...arguments);
            this._index = -1;
            this._say = null;
        }
        static get observedAttributes() {
            return ['lines', 'greeting', 'hint', 'label', 'random', 'disabled', 'feel', 'haptics'];
        }
        get index() {
            return this._index;
        }
        say(index) {
            this._say?.(index);
        }
        mount() {
            const lines = toyKit24$1.parseLines(this.str('lines', LINES));
            if (this._index >= lines.length)
                this._index = -1;
            const disabled = this.flag('disabled');
            const random = this.flag('random');
            const greeting = this.str('greeting', '');
            const root = moments.make('div', 'usa-toy usa-talk');
            const btn = moments.make('button', 'usa-talk-btn');
            btn.type = 'button';
            btn.setAttribute('aria-label', this.str('label', 'Talk'));
            if (disabled)
                btn.disabled = true;
            const face = toyFace.toyFace();
            const hint = moments.make('span', 'usa-talk-hint', this.str('hint', 'Tap me'));
            hint.setAttribute('aria-hidden', 'true');
            btn.append(face.el, hint);
            const bubble = moments.make('span', 'usa-talk-bubble');
            bubble.setAttribute('aria-hidden', 'true');
            const live = base.srText('');
            live.setAttribute('role', 'status');
            live.setAttribute('aria-live', 'polite');
            root.append(btn, bubble, live);
            this.append(root);
            if (this._index >= 0) {
                root.toggleAttribute('data-said', true);
                bubble.textContent = lines[this._index];
            }
            else
                bubble.textContent = greeting;
            // `s` squashes (negative stretches) the body, `pop` scales the bubble in
            const group = microKit16.hostSprings(this, { s: 0, pop: 1 }, (v) => {
                const k = toyKit24$1.squash(v.s);
                face.el.style.transform = v.s ? `scale(${k.sx}, ${k.sy})` : '';
                bubble.style.setProperty('--pop', String(Math.round(Math.max(0, v.pop) * 1000) / 1000));
            });
            let typing;
            const stopTyping = () => {
                typing?.();
                typing = undefined;
            };
            this._say = (i) => {
                if (disabled || !lines.length)
                    return;
                const at = typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < lines.length ? i : toyKit24$1.nextLine(this._index, lines.length, random, Math.random());
                this._index = at;
                const text = lines[at];
                root.toggleAttribute('data-said', true);
                live.textContent = text;
                stopTyping();
                if (this.reduced) {
                    bubble.textContent = text;
                }
                else {
                    const chars = toyKit24$1.splitChars(text);
                    bubble.textContent = '';
                    let t0 = 0;
                    typing = base.onFrame((t) => {
                        if (!t0)
                            t0 = t;
                        const n = toyKit24$1.typedCount(t - t0, chars.length);
                        bubble.textContent = chars.slice(0, Math.max(1, n)).join('');
                        if (n >= chars.length)
                            stopTyping();
                    }, this);
                    group.jump({ s: 0.85, pop: 0.55 });
                    group.set({ s: 0 }, { spring: 'jelly' });
                    group.set({ pop: 1 }, { spring: 'pop' });
                }
                microKit16.tick(this, 8);
                this.emit('say', { index: at, text });
            };
            this.listen(btn, 'click', () => this._say?.());
            // eyes follow the pointer over the buddy
            this.listen(btn, 'pointermove', (e) => {
                const r = btn.getBoundingClientRect();
                face.look(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            });
            this.listen(btn, 'pointerleave', () => face.look(0, 0));
            // a blink every few seconds while it waits
            let timer = 0;
            let blinking;
            const blink = () => {
                timer = 0;
                if (this.reduced || !this.isConnected)
                    return;
                blinking?.();
                let t0 = 0;
                blinking = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    const v = toyKit24$1.lidAt(t - t0);
                    face.lid(v);
                    if (t - t0 >= 160) {
                        face.lid(0);
                        blinking?.();
                        blinking = undefined;
                        timer = window.setTimeout(blink, toyKit24$1.blinkGap(Math.random()));
                    }
                }, this);
            };
            if (!this.reduced)
                timer = window.setTimeout(blink, toyKit24$1.blinkGap(Math.random()));
            this.onCleanup(() => {
                if (timer)
                    clearTimeout(timer);
                blinking?.();
                stopTyping();
                group.stop();
                root.remove();
                this._say = null;
            });
        }
    }, { id: 'toy-kit-24', text: toyKit24.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineTalkBuddy = defineTalkBuddy;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.28.0/dist/widgets/talk-buddy.cjs.map