import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { queueAhead, ticketLabel } from './machine-kit-32';
import { machineTone } from './machine-audio-32';
import css from './machine-kit-32.css?raw';

/**
 * A take-a-number machine with its "now serving" sign. Take a number tears a paper ticket off the roll (it slides out of
 * the slot and stays in your hand until the next one); Call next moves the sign on and chimes. The sign and the ticket
 * are live regions: taking a number says your number and how many are ahead of you, calling says the number served.
 * Both are real `button`s; the ticket slides out with travel only when motion is allowed.
 *
 * Attributes: `prefix` (A), `digits` (3), `next` (the next number to give out, 1), `serving` (the number being
 * served, 0), `per` (minutes for each person ahead, 2), `take-label` (Take a number), `call-label` (Call next),
 * `label` (Queue), `sound`, `disabled`, `haptics`. Colours `--usa-ticket-body`, `--usa-ticket-paper`, `--usa-ticket-sign`.
 * Events: `usa:take` ({ number, label, ahead, minutes }), `usa:call` ({ number, label, waiting }).
 * Properties: `serving`, `issued` (the last number given out), `waiting`. Methods: `take()`, `call()`.
 */
export interface UsaTicketDispenserElement extends UsaElement {
  readonly serving: number;
  readonly issued: number;
  readonly waiting: number;
  take(): void;
  call(): void;
}

export function defineTicketDispenser(tag = 'usa-ticket-dispenser'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TicketDispenser extends Base {
    static get observedAttributes(): string[] {
      return ['prefix', 'digits', 'next', 'serving', 'per', 'take-label', 'call-label', 'label', 'sound', 'disabled', 'haptics'];
    }
    private _api: { serving: () => number; issued: () => number; take: () => void; call: () => void } | null = null;
    get serving(): number {
      return this._api?.serving() ?? Math.max(0, Math.round(this.num('serving', 0)));
    }
    get issued(): number {
      return this._api?.issued() ?? Math.max(0, Math.round(this.num('next', 1)) - 1);
    }
    get waiting(): number {
      return Math.max(0, this.issued - this.serving);
    }
    take(): void {
      this._api?.take();
    }
    call(): void {
      this._api?.call();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const sound = this.flag('sound');
      const prefix = this.str('prefix', 'A').slice(0, 3);
      const digits = Math.round(this.num('digits', 3));
      const per = this.num('per', 2);
      let issued = Math.max(0, Math.round(this.num('next', 1)) - 1);
      let serving = Math.max(0, Math.round(this.num('serving', 0)));
      const label = (n: number) => ticketLabel(n, prefix, digits);

      const root = make('div', 'usa-machine usa-ticket');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Queue'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const sign = make('div', 'usa-ticket-sign');
      const signCap = make('span', 'usa-ticket-cap', 'Now serving');
      const signNum = make('output', 'usa-ticket-now usa-machine-mono');
      signNum.setAttribute('aria-live', 'polite');
      signNum.setAttribute('aria-label', 'Now serving');
      sign.append(signCap, signNum);
      const box = make('div', 'usa-ticket-box');
      const slot = make('div', 'usa-ticket-slot');
      const paper = make('output', 'usa-ticket-paper');
      paper.setAttribute('aria-live', 'polite');
      paper.setAttribute('aria-label', 'Your ticket');
      slot.append(paper);
      const takeBtn = make('button', 'usa-ticket-take', this.str('take-label', 'Take a number')) as HTMLButtonElement;
      const callBtn = make('button', 'usa-machine-pill', this.str('call-label', 'Call next')) as HTMLButtonElement;
      [takeBtn, callBtn].forEach((b) => {
        b.type = 'button';
        if (disabled) b.disabled = true;
      });
      box.append(slot, takeBtn);
      const wait = make('span', 'usa-ticket-wait');
      root.append(sign, box, callBtn, wait);
      this.append(root);

      let mine = 0;
      const draw = () => {
        signNum.textContent = serving > 0 ? label(serving) : '—';
        callBtn.disabled = disabled || serving >= issued;
        wait.textContent = `${Math.max(0, issued - serving)} waiting`;
      };
      draw();
      const take = () => {
        if (disabled) return;
        issued += 1;
        mine = issued;
        const { ahead, minutes } = queueAhead(mine, serving, per);
        paper.removeAttribute('data-out');
        void paper.offsetWidth; // restart the slide
        paper.toggleAttribute('data-out', true);
        paper.textContent = label(mine);
        paper.setAttribute('aria-label', `Your ticket ${label(mine)}, ${ahead} ahead`);
        draw();
        tick(this, 10);
        if (sound) machineTone(660, 0.08, 'triangle', 0.08);
        this.emit('take', { number: mine, label: label(mine), ahead, minutes });
      };
      const call = () => {
        if (disabled || serving >= issued) return;
        serving += 1;
        sign.removeAttribute('data-flash');
        void sign.offsetWidth;
        sign.toggleAttribute('data-flash', true);
        draw();
        tick(this, [12, 40, 12]);
        if (sound) {
          machineTone(784, 0.5, 'sine', 0.12);
          window.setTimeout(() => machineTone(659, 0.7, 'sine', 0.12), 220);
        }
        this.emit('call', { number: serving, label: label(serving), waiting: issued - serving });
      };
      this._api = { serving: () => serving, issued: () => issued, take, call };
      this.listen(takeBtn, 'click', take);
      this.listen(callBtn, 'click', call);

      this.onCleanup(() => {
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
