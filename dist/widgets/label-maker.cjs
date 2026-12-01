'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');
var moName = require('../chunks/mo-name-CzrokCbG.cjs');
var moments = require('../chunks/moments-pX3vrL6a.cjs');
var microKit16 = require('../chunks/micro-kit-16-mpI5HSiw.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-DSNOlUaE.cjs');

function defineLabelMaker(tag = 'usa-label-maker') {
    const ctor = base.defineElement(tag, (Base) => class LabelMaker extends Base {
        constructor() {
            super(...arguments);
            this._api = null;
        }
        static get observedAttributes() {
            return ['text', 'max', 'label', 'print-label', 'placeholder', 'disabled', 'haptics'];
        }
        get text() {
            return this._api?.text() ?? '';
        }
        get printing() {
            return this._api?.printing() ?? false;
        }
        print(text) {
            this._api?.print(text);
        }
        mount() {
            const max = Math.min(40, Math.max(1, Math.round(this.num('max', 24))));
            const disabled = this.flag('disabled');
            const root = moments.make('div', 'usa-gadget usa-labeler');
            const row = moments.make('div', 'usa-labeler-row');
            const input = moments.make('input', 'usa-labeler-input');
            input.type = 'text';
            input.maxLength = max;
            input.value = gadgetKit26.labelText(this.str('text'), max);
            input.setAttribute('aria-label', this.str('label', 'Label text'));
            input.placeholder = this.str('placeholder');
            input.autocomplete = 'off';
            input.spellcheck = false;
            const btn = moments.make('button', 'usa-gadget-pill', this.str('print-label', 'Print'));
            btn.type = 'button';
            if (disabled)
                input.disabled = btn.disabled = true;
            row.append(input, btn);
            const out = moments.make('div', 'usa-labeler-out');
            const gun = moments.make('span', 'usa-labeler-gun');
            gun.setAttribute('aria-hidden', 'true');
            const tape = moments.make('span', 'usa-labeler-tape');
            tape.setAttribute('role', 'img');
            tape.setAttribute('aria-hidden', 'true');
            out.append(gun, tape);
            const live = moments.make('span', 'usa-gadget-sr');
            live.setAttribute('aria-live', 'polite');
            root.append(row, out, live);
            this.append(root);
            let text = '';
            let printing = false;
            let loop;
            const stopLoop = () => {
                loop?.();
                loop = undefined;
            };
            const pose = (y, a, curl) => {
                tape.style.setProperty('--y', `${y}px`);
                tape.style.setProperty('--ta', `${a}deg`);
                tape.style.setProperty('--curl', String(curl));
            };
            const finish = () => {
                printing = false;
                gun.style.removeProperty('--press');
                tape.setAttribute('aria-label', text);
                tape.removeAttribute('aria-hidden');
                live.textContent = text;
                microKit16.tick(this, [4, 30, 10]);
                this.emit('cut', { text });
            };
            const print = (raw) => {
                if (disabled)
                    return;
                const next = gadgetKit26.labelText(raw ?? input.value, max);
                if (!next)
                    return;
                if (raw !== undefined)
                    input.value = next;
                stopLoop();
                text = next;
                printing = true;
                live.textContent = '';
                tape.removeAttribute('aria-label');
                tape.setAttribute('aria-hidden', 'true');
                pose(0, 0, 0);
                const chars = [...next].map((c) => {
                    const s = moments.make('span', 'usa-labeler-ch', c === ' ' ? ' ' : c);
                    s.setAttribute('aria-hidden', 'true');
                    return s;
                });
                tape.replaceChildren(...chars);
                this.emit('print', { text });
                if (this.reduced) {
                    chars.forEach((c) => c.setAttribute('data-on', ''));
                    return finish();
                }
                let t0 = 0;
                let shown = 0;
                let cutAt = 0;
                loop = base.onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    if (!cutAt) {
                        const f = gadgetKit26.labelFeed(t - t0, chars.length);
                        while (shown < f.shown) {
                            chars[shown].setAttribute('data-on', 'new');
                            const c = chars[shown];
                            setTimeout(() => c.isConnected && c.getAttribute('data-on') === 'new' && c.setAttribute('data-on', ''), 200);
                            shown++;
                            microKit16.tick(this, 3);
                        }
                        gun.style.setProperty('--press', String(f.press));
                        if (f.done)
                            cutAt = t;
                        return;
                    }
                    const c = gadgetKit26.labelCut(t - cutAt);
                    pose(c.y, c.a, c.curl);
                    if (c.done) {
                        stopLoop();
                        finish();
                    }
                }, this);
            };
            this._api = { print, text: () => text, printing: () => printing };
            this.listen(btn, 'click', () => print());
            this.listen(input, 'keydown', (e) => {
                if (e.key !== 'Enter' || e.isComposing)
                    return;
                e.preventDefault();
                print();
            });
            // a starting text is printed straight away, with no animation
            if (input.value) {
                text = input.value;
                tape.replaceChildren(...[...text].map((c) => {
                    const s = moments.make('span', 'usa-labeler-ch', c === ' ' ? ' ' : c);
                    s.setAttribute('aria-hidden', 'true');
                    s.setAttribute('data-on', '');
                    return s;
                }));
                tape.setAttribute('aria-label', text);
                tape.removeAttribute('aria-hidden');
            }
            this.onCleanup(() => {
                stopLoop();
                root.remove();
                this._api = null;
            });
        }
    }, { id: 'gadget-kit-26', text: gadgetKit26.css });
    moName.defineMoName(tag, ctor);
    return ctor;
}

exports.defineLabelMaker = defineLabelMaker;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.26.0/dist/widgets/label-maker.cjs.map