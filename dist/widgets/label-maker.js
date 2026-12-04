import { f as defineElement, o as onFrame } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { m as make } from '../chunks/moments-D6R8lJM9.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { I as css, r as labelText, q as labelFeed, p as labelCut } from '../chunks/gadget-kit-26-aiZwKISY.js';

function defineLabelMaker(tag = 'usa-label-maker') {
    const ctor = defineElement(tag, (Base) => class LabelMaker extends Base {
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
            const root = make('div', 'usa-gadget usa-labeler');
            const row = make('div', 'usa-labeler-row');
            const input = make('input', 'usa-labeler-input');
            input.type = 'text';
            input.maxLength = max;
            input.value = labelText(this.str('text'), max);
            input.setAttribute('aria-label', this.str('label', 'Label text'));
            input.placeholder = this.str('placeholder');
            input.autocomplete = 'off';
            input.spellcheck = false;
            const btn = make('button', 'usa-gadget-pill', this.str('print-label', 'Print'));
            btn.type = 'button';
            if (disabled)
                input.disabled = btn.disabled = true;
            row.append(input, btn);
            const out = make('div', 'usa-labeler-out');
            const gun = make('span', 'usa-labeler-gun');
            gun.setAttribute('aria-hidden', 'true');
            const tape = make('span', 'usa-labeler-tape');
            tape.setAttribute('role', 'img');
            tape.setAttribute('aria-hidden', 'true');
            out.append(gun, tape);
            const live = make('span', 'usa-gadget-sr');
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
                tick(this, [4, 30, 10]);
                this.emit('cut', { text });
            };
            const print = (raw) => {
                if (disabled)
                    return;
                const next = labelText(raw ?? input.value, max);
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
                    const s = make('span', 'usa-labeler-ch', c === ' ' ? ' ' : c);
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
                loop = onFrame((t) => {
                    if (!t0)
                        t0 = t;
                    if (!cutAt) {
                        const f = labelFeed(t - t0, chars.length);
                        while (shown < f.shown) {
                            chars[shown].setAttribute('data-on', 'new');
                            const c = chars[shown];
                            setTimeout(() => c.isConnected && c.getAttribute('data-on') === 'new' && c.setAttribute('data-on', ''), 200);
                            shown++;
                            tick(this, 3);
                        }
                        gun.style.setProperty('--press', String(f.press));
                        if (f.done)
                            cutAt = t;
                        return;
                    }
                    const c = labelCut(t - cutAt);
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
                    const s = make('span', 'usa-labeler-ch', c === ' ' ? ' ' : c);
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
    }, { id: 'gadget-kit-26', text: css });
    defineMoName(tag, ctor);
    return ctor;
}

export { defineLabelMaker };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.31.0/dist/widgets/label-maker.js.map