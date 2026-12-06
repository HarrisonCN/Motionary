import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { make } from './moments';
import { tick } from './micro-kit-16';
import { parseTimes } from './machine-kit-32';
import css from './machine-kit-32.css?raw';

type Phase = 'green' | 'yellow' | 'red';

/**
 * A crossing: a traffic light for cars beside a walk signal with its push button. The cars' light rests on green; Push
 * to cross lights Wait, and after a short while the light goes yellow, then red, and the walk signal shows the walking
 * figure with a countdown of the seconds left; then the cars get green again. With `auto` the light keeps cycling, and a
 * push only cuts the green short. The button is a real `button` (`aria-pressed` while waiting); every change of light
 * is read out. Lamps fade between states, without fading under reduced motion.
 *
 * Attributes: `times` (green, yellow and walk seconds, `8 2 6`), `wait` (seconds between the push and yellow, 1.5),
 * `auto`, `label` (Crossing), `push-label` (Push to cross), `disabled`, `haptics`. Colours `--usa-traffic-body`,
 * `--usa-traffic-green`, `--usa-traffic-yellow`, `--usa-traffic-red`.
 * Events: `usa:request` (), `usa:change` ({ phase, walk }), `usa:count` ({ left }) each second of the walk.
 * Properties: `phase` (`green`, `yellow` or `red`), `walk`, `waiting`. Methods: `request()`.
 */
export interface UsaTrafficLightElement extends UsaElement {
  readonly phase: Phase;
  readonly walk: boolean;
  readonly waiting: boolean;
  request(): void;
}

const ORDER: Phase[] = ['green', 'yellow', 'red'];

export function defineTrafficLight(tag = 'usa-traffic-light'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class TrafficLight extends Base {
    static get observedAttributes(): string[] {
      return ['times', 'wait', 'auto', 'label', 'push-label', 'disabled', 'haptics'];
    }
    private _api: { phase: () => Phase; waiting: () => boolean; request: () => void } | null = null;
    get phase(): Phase {
      return this._api?.phase() ?? 'green';
    }
    get walk(): boolean {
      return this.phase === 'red';
    }
    get waiting(): boolean {
      return this._api?.waiting() ?? false;
    }
    request(): void {
      this._api?.request();
    }
    mount(): void {
      const disabled = this.flag('disabled');
      const auto = this.flag('auto');
      const times = parseTimes(this.getAttribute('times'));
      const waitMs = Math.max(0, this.num('wait', 1.5)) * 1000;
      let phase: Phase = 'green';
      let since = performance.now();
      let waiting = false;
      let timer = 0;
      let count = 0;
      let lastLeft = -1;

      const root = make('div', 'usa-machine usa-traffic');
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', this.str('label', 'Crossing'));
      if (disabled) root.toggleAttribute('data-disabled', true);
      const head = make('div', 'usa-traffic-head');
      head.setAttribute('aria-hidden', 'true');
      const lamps = ORDER.slice().reverse().map((p) => {
        const l = make('span', 'usa-traffic-lamp');
        l.dataset.color = p;
        head.append(l);
        return l;
      });
      const ped = make('div', 'usa-traffic-ped');
      const figure = make('span', 'usa-traffic-figure');
      figure.setAttribute('aria-hidden', 'true');
      const counter = make('span', 'usa-traffic-count usa-machine-mono');
      counter.setAttribute('aria-hidden', 'true');
      ped.append(figure, counter);
      const box = make('div', 'usa-traffic-box');
      const waitLamp = make('span', 'usa-traffic-wait', 'WAIT');
      waitLamp.setAttribute('aria-hidden', 'true');
      const push = make('button', 'usa-traffic-push') as HTMLButtonElement;
      push.type = 'button';
      push.setAttribute('aria-label', this.str('push-label', 'Push to cross'));
      push.setAttribute('aria-pressed', 'false');
      if (disabled) push.disabled = true;
      box.append(waitLamp, push);
      const status = make('output', 'usa-machine-sr');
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
      const later = (fn: () => void, ms: number) => {
        clearTimeout(timer);
        timer = window.setTimeout(fn, ms);
      };
      const set = (p: Phase) => {
        phase = p;
        since = now();
        if (p === 'red') waiting = false;
        clearInterval(count);
        lastLeft = -1;
        if (p === 'red')
          count = window.setInterval(() => {
            const l = left();
            if (l !== lastLeft) {
              lastLeft = l;
              draw();
              if (l > 0) this.emit('count', { left: l });
            }
          }, 200);
        draw();
        say();
        tick(this, p === 'red' ? [10, 40, 10] : 6);
        this.emit('change', { phase: p, walk: p === 'red' });
        if (p === 'yellow') later(() => set('red'), times[1] * 1000);
        else if (p === 'red') later(() => set('green'), times[2] * 1000);
        else if (auto || waiting) later(() => set('yellow'), auto && !waiting ? times[0] * 1000 : waitMs);
      };
      const request = () => {
        if (disabled || waiting || phase === 'red') return;
        waiting = true;
        draw();
        say();
        tick(this, 8);
        this.emit('request');
        if (phase === 'green') {
          // a push never stretches the green: go after the wait, or when green would have ended anyway
          const greenLeft = auto ? times[0] * 1000 - (now() - since) : Infinity;
          later(() => set('yellow'), Math.min(waitMs, Math.max(0, greenLeft)));
        }
      };
      draw();
      say();
      if (auto) later(() => set('yellow'), times[0] * 1000);
      this._api = { phase: () => phase, waiting: () => waiting, request };
      this.listen(push, 'click', request);

      this.onCleanup(() => {
        clearTimeout(timer);
        clearInterval(count);
        root.remove();
        this._api = null;
      });
    }
  }, { id: 'machine-kit-32', text: css });
  defineMoName(tag, ctor);
  return ctor;
}
