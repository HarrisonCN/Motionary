import { defineElement, onFrame, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { hostSprings, tick } from './micro-kit-16';
import { planeFlight, type PlaneState } from './moments-kit-23';
import css from './moments-kit-23.css?raw';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A send button whose paper plane takes off: press it and the plane dips back, then climbs away up and to the right,
 * nose along its path, while the label slides out. Once it has gone the button says it was sent with a tick, and after
 * a while a new plane glides in and the button is ready again. With `manual` the button waits on "Sending…" until
 * `done()` is called, so the real request can finish first. The state is announced to screen readers. Under reduced
 * motion the plane is gone at once instead of flying.
 *
 * Attributes: `label` (Send), `sending-label` (Sending…), `sent-label` (Sent), `reset` (ms before it is ready again;
 * 2400, 0 = stay sent), `manual`, `disabled`, `feel`, `haptics`. Colours: `--usa-plane-color` (button),
 * `--usa-plane-ink` (text and plane).
 * Events: `usa:send` when pressed, `usa:sent` when it shows as sent. Property: `state` (idle, sending, sent). Methods:
 * `send()`, `done()`, `reset()`.
 */
export interface UsaPaperPlaneElement extends UsaElement {
  readonly state: PlaneState;
  send(): void;
  done(): void;
  reset(): void;
}

const FLIGHT = 760;

export function definePaperPlane(tag = 'usa-paper-plane'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class PaperPlane extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'sending-label', 'sent-label', 'reset', 'manual', 'disabled', 'feel', 'haptics'];
    }
    private _state: PlaneState = 'idle';
    private _api: { send(): void; done(): void; reset(): void } | null = null;
    get state(): PlaneState {
      return this._state;
    }
    send(): void {
      this._api?.send();
    }
    done(): void {
      this._api?.done();
    }
    reset(): void {
      this._api?.reset();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const manual = this.flag('manual');
      const wait = Math.max(0, this.num('reset', 2400));
      const labels = { idle: this.str('label', 'Send'), sending: this.str('sending-label', 'Sending…'), sent: this.str('sent-label', 'Sent') };

      const btn = make('button', 'usa-umk usa-plane') as HTMLButtonElement;
      btn.type = 'button';
      if (disabled) btn.disabled = true;
      const fly = make('span', 'usa-plane-fly');
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const body = document.createElementNS(SVG, 'path');
      body.setAttribute('d', 'M2.5 11.2 21 3.2l-5.6 17.4-4.3-6.9z');
      const fold = document.createElementNS(SVG, 'path');
      fold.setAttribute('d', 'M11.1 13.7 21 3.2');
      fold.setAttribute('class', 'usa-plane-fold');
      svg.append(body, fold);
      fly.append(svg);
      const text = make('span', 'usa-plane-text');
      const check = document.createElementNS(SVG, 'svg');
      check.setAttribute('viewBox', '0 0 24 24');
      check.setAttribute('aria-hidden', 'true');
      check.setAttribute('class', 'usa-plane-check');
      const tickPath = document.createElementNS(SVG, 'path');
      tickPath.setAttribute('d', 'M5 12.5 10 17.5 19 7');
      tickPath.setAttribute('pathLength', '1');
      check.append(tickPath);
      const live = make('span', 'usa-plane-live');
      live.setAttribute('aria-live', 'polite');
      btn.append(fly, check, text, live);
      this.append(btn);

      // `in` slides the label and the arriving plane; `c` draws the tick
      const group = hostSprings(this, { in: 1, c: 0 }, (v) => {
        btn.style.setProperty('--in', String(Math.round(v.in * 1000) / 1000));
        btn.style.setProperty('--c', String(Math.round(Math.min(1, Math.max(0, v.c)) * 1000) / 1000));
      });

      let stop: (() => void) | undefined;
      let timer = 0;
      const halt = () => {
        stop?.();
        stop = undefined;
        clearTimeout(timer);
      };
      const place = (t: number) => {
        const p = this.reduced ? { x: 0, y: 0, angle: 0, scale: 1, opacity: 1 - t } : planeFlight(t, Math.max(90, btn.clientWidth * 0.9 || 140));
        fly.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.angle}deg) scale(${p.scale})`;
        fly.style.opacity = String(p.opacity);
      };
      const paint = () => {
        btn.dataset.state = this._state;
        text.textContent = labels[this._state];
        btn.setAttribute('aria-disabled', String(disabled || this._state !== 'idle'));
        btn.setAttribute('aria-label', labels[this._state]);
      };
      const showSent = () => {
        halt();
        this._state = 'sent';
        place(1);
        paint();
        group.jump({ in: 0.6 });
        group.set({ in: 1 }, { spring: 'pop' });
        group.set({ c: 1 }, { spring: 'smooth' });
        live.textContent = labels.sent;
        tick(this, [8, 40, 12]);
        this.emit('sent', {});
        if (wait) timer = setTimeout(() => ready(true), wait) as unknown as number;
      };
      const ready = (glide: boolean) => {
        halt();
        this._state = 'idle';
        paint();
        live.textContent = '';
        group.jump({ c: 0 });
        // at rest the plane's place comes from the style sheet, driven by --in, so a fresh one glides in from the left
        fly.style.transform = '';
        fly.style.opacity = '';
        if (glide && !this.reduced) {
          group.jump({ in: 0 });
          group.set({ in: 1 }, { spring: 'gentle' });
        } else group.jump({ in: 1 });
      };
      const send = () => {
        if (disabled || this._state !== 'idle') return;
        halt();
        this._state = 'sending';
        paint();
        live.textContent = labels.sending;
        group.set({ in: 0 }, { spring: 'snappy' });
        tick(this, 10);
        this.emit('send', {});
        if (this.reduced) {
          // no flight: the plane is simply gone
          place(1);
          if (!manual) showSent();
          return;
        }
        let t0 = 0;
        stop = onFrame((t) => {
          if (!t0) t0 = t;
          const p = Math.min(1, (t - t0) / FLIGHT);
          place(p);
          if (p >= 1) {
            stop?.();
            stop = undefined;
            if (!manual) showSent();
          }
        }, this);
      };
      this._api = {
        send,
        done: () => {
          if (this._state === 'sending') showSent();
        },
        reset: () => ready(false),
      };

      this.listen(btn, 'click', send);
      if (this._state === 'sent') {
        place(1);
        group.jump({ in: 1, c: 1 });
        if (wait) timer = setTimeout(() => ready(true), wait) as unknown as number;
      } else {
        // a remount mid-flight starts over ready to send
        this._state = 'idle';
        group.jump({ in: 1, c: 0 });
      }
      paint();
      this.onCleanup(() => {
        halt();
        group.stop();
        btn.remove();
        this._api = null;
      });
    }
  }, { id: 'moments-kit-23', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
