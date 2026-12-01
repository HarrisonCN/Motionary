import { defineElement, onFrame, srText, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { blinkGap, lidAt, nextLine, parseLines, splitChars, squash, typedCount } from './toy-kit-24';
import { toyFace } from './toy-face';
import css from './toy-kit-24.css?raw';

/**
 * A little buddy that talks when you tap it: it squashes like a soft toy, wobbles back, and a speech bubble pops up
 * beside it typing out its next line. A hint over it ("Tap me") fades once it has spoken; while it waits it blinks now and
 * then and its eyes follow the pointer. The buddy is a `button`; each line is read out whole from a polite live region
 * (the typing is only visual). Under reduced motion the line shows at once and nothing squashes or blinks.
 *
 * Attributes: `lines` (what it says, split at `|`), `greeting` (in the bubble before the first tap), `hint` (Tap me),
 * `label` (the button's name; Talk), `random` (any other line instead of the next one), `disabled`, `feel`, `haptics`.
 * Size: `--usa-buddy-size`; colours: `--usa-toy-color`, `--usa-toy-eye`, `--usa-bubble-bg`.
 * Events: `usa:say` ({ index, text }). Property: `index` (the line said last, −1 before the first). Method: `say(index?)`.
 */
export interface UsaTalkBuddyElement extends UsaElement {
  readonly index: number;
  say(index?: number): void;
}

const LINES = 'Hi there!|Thanks for dropping by.|Make yourself at home.|I was just about to have a snack.';

export function defineTalkBuddy(tag = 'usa-talk-buddy'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TalkBuddy extends Base {
    static get observedAttributes(): string[] {
      return ['lines', 'greeting', 'hint', 'label', 'random', 'disabled', 'feel', 'haptics'];
    }
    private _index = -1;
    private _say: ((i?: number) => void) | null = null;
    get index(): number {
      return this._index;
    }
    say(index?: number): void {
      this._say?.(index);
    }
    mount(): void {
      const lines = parseLines(this.str('lines', LINES));
      if (this._index >= lines.length) this._index = -1;
      const disabled = this.flag('disabled');
      const random = this.flag('random');
      const greeting = this.str('greeting', '');

      const root = make('div', 'usa-toy usa-talk');
      const btn = make('button', 'usa-talk-btn') as HTMLButtonElement;
      btn.type = 'button';
      btn.setAttribute('aria-label', this.str('label', 'Talk'));
      if (disabled) btn.disabled = true;
      const face = toyFace();
      const hint = make('span', 'usa-talk-hint', this.str('hint', 'Tap me'));
      hint.setAttribute('aria-hidden', 'true');
      btn.append(face.el, hint);
      const bubble = make('span', 'usa-talk-bubble');
      bubble.setAttribute('aria-hidden', 'true');
      const live = srText('');
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      root.append(btn, bubble, live);
      this.append(root);
      if (this._index >= 0) {
        root.toggleAttribute('data-said', true);
        bubble.textContent = lines[this._index];
      } else bubble.textContent = greeting;

      // `s` squashes (negative stretches) the body, `pop` scales the bubble in
      const group = hostSprings(this, { s: 0, pop: 1 }, (v) => {
        const k = squash(v.s);
        face.el.style.transform = v.s ? `scale(${k.sx}, ${k.sy})` : '';
        bubble.style.setProperty('--pop', String(Math.round(Math.max(0, v.pop) * 1000) / 1000));
      });

      let typing: (() => void) | undefined;
      const stopTyping = () => {
        typing?.();
        typing = undefined;
      };
      this._say = (i?: number) => {
        if (disabled || !lines.length) return;
        const at = typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < lines.length ? i : nextLine(this._index, lines.length, random, Math.random());
        this._index = at;
        const text = lines[at];
        root.toggleAttribute('data-said', true);
        live.textContent = text;
        stopTyping();
        if (this.reduced) {
          bubble.textContent = text;
        } else {
          const chars = splitChars(text);
          bubble.textContent = '';
          let t0 = 0;
          typing = onFrame((t) => {
            if (!t0) t0 = t;
            const n = typedCount(t - t0, chars.length);
            bubble.textContent = chars.slice(0, Math.max(1, n)).join('');
            if (n >= chars.length) stopTyping();
          }, this);
          group.jump({ s: 0.85, pop: 0.55 });
          group.set({ s: 0 }, { spring: 'jelly' });
          group.set({ pop: 1 }, { spring: 'pop' });
        }
        tick(this, 8);
        this.emit('say', { index: at, text });
      };
      this.listen(btn, 'click', () => this._say?.());

      // eyes follow the pointer over the buddy
      this.listen(btn, 'pointermove', (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        face.look(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      });
      this.listen(btn, 'pointerleave', () => face.look(0, 0));

      // a blink every few seconds while it waits
      let timer = 0;
      let blinking: (() => void) | undefined;
      const blink = () => {
        timer = 0;
        if (this.reduced || !this.isConnected) return;
        blinking?.();
        let t0 = 0;
        blinking = onFrame((t) => {
          if (!t0) t0 = t;
          const v = lidAt(t - t0);
          face.lid(v);
          if (t - t0 >= 160) {
            face.lid(0);
            blinking?.();
            blinking = undefined;
            timer = window.setTimeout(blink, blinkGap(Math.random()));
          }
        }, this);
      };
      if (!this.reduced) timer = window.setTimeout(blink, blinkGap(Math.random()));

      this.onCleanup(() => {
        if (timer) clearTimeout(timer);
        blinking?.();
        stopTyping();
        group.stop();
        root.remove();
        this._say = null;
      });
    }
  }, { id: 'toy-kit-24', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
